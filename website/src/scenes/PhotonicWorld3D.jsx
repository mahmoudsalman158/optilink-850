import React, { useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshReflectorMaterial, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { getProceduralPBRSets } from '../engine/proceduralPBR';

/* ============================================================================
 * SHARED GLSL NOISE & VORONOI WATER CAUSTICS (Techniques 1 & 8)
 * ============================================================================ */
const GLSL_NOISE = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }
  float waterCaustic(vec2 uv, float t) {
    vec2 p1 = uv * 4.5 + vec2(t * 0.24, -t * 0.18);
    vec2 p2 = uv * 5.2 + vec2(-t * 0.19, t * 0.27);
    float n1 = fbm(p1 + vec2(fbm(p2)));
    float n2 = fbm(p2 - vec2(fbm(p1)));
    float ridge = 1.0 - abs(n1 - n2) * 3.4;
    return pow(clamp(ridge, 0.0, 1.0), 3.6);
  }
`;

/* ============================================================================
 * SHADERS: SILICA CORE TUNNEL, SUBSURFACE SCATTERING, CAUSTICS, VOLUMETRIC CONE
 * ============================================================================ */
const TUNNEL_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const TUNNEL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIsLed;
  uniform float uCausticsOn;
  uniform float uFresnelOn;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  ${GLSL_NOISE}

  void main() {
    float z = vUv.x;
    float th = vUv.y;

    float nA = fbm(vec2(z * 26.0, th * 10.0) + vec2(uTime * 0.06, 0.0));
    float nB = fbm(vec2(z * 26.0 + 0.05, th * 10.0 + 0.05));
    vec3 perturbedN = normalize(vNormal + vec3((nA - nB) * 0.65, (nB - 0.5) * 0.35, 0.0));

    float ring = smoothstep(0.032, 0.0, abs(fract(z * 64.0) - 0.5)) * 0.45;
    float rib  = smoothstep(0.028, 0.0, abs(fract(th * 16.0) - 0.5)) * 0.32;

    vec3 V = normalize(vViewPos);
    float fres = pow(1.0 - max(abs(dot(perturbedN, V)), 0.0), 2.8) * uFresnelOn;
    float caust = waterCaustic(vec2(z * 4.2, th * 2.2), uTime * 0.7) * uCausticsOn;

    float vcselP = pow(max(0.0, sin(z * 90.0 - uTime * 5.0)), 10.0);
    vec3 vcselCol = vec3(0.98, 0.22, 0.40) * vcselP * 1.15;

    float walk = z * 11.5;
    float p875 = pow(max(0.0, sin(z * 62.0 - uTime * 4.7 + walk * 0.52)), 6.0);
    float p850 = pow(max(0.0, sin(z * 62.0 - uTime * 4.3)), 6.0);
    float p825 = pow(max(0.0, sin(z * 62.0 - uTime * 3.9 - walk * 0.52)), 6.0);
    vec3 ledCol = (vec3(0.98, 0.64, 0.12) * p875 + vec3(0.96, 0.24, 0.40) * p850 + vec3(0.18, 0.78, 0.98) * p825) * 0.85;

    vec3 baseCol = vec3(0.012, 0.026, 0.058) + vec3(0.02, 0.05, 0.09) * nA;
    vec3 structCol = vec3(0.16, 0.66, 0.94) * (ring + rib);
    vec3 fresCol = vec3(0.14, 0.58, 0.92) * fres * 0.75;
    vec3 caustCol = mix(vec3(0.18, 0.76, 0.98), vec3(0.96, 0.60, 0.16), uIsLed) * caust * 0.52;

    vec3 col = baseCol + structCol + fresCol + caustCol + mix(vcselCol, ledCol, uIsLed);
    float dist = length(vViewPos);
    float fogF = exp(-dist * 0.032);
    col = mix(vec3(0.014, 0.022, 0.048), col, clamp(fogF, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const SSS_VERT = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SSS_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uScatterColor;
  uniform vec3 uRimColor;
  uniform vec3 uLightPos;
  uniform float uSssOn;
  uniform float uFresnelOn;
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  ${GLSL_NOISE}

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);
    float micro = fbm(vUv * 8.0 + vec2(uTime * 0.12, -uTime * 0.08));

    float ndl = max(dot(N, L), 0.0);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 72.0) * 1.25;

    vec3 backLightDir = L + N * 0.48;
    float sss = pow(clamp(dot(V, -backLightDir), 0.0, 1.0), 2.6) * (0.65 + 0.55 * micro) * uSssOn;
    float wrap = max(0.0, (dot(N, L) + 0.45) / 1.45) * 0.35 * uSssOn;
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.1) * uFresnelOn;

    vec3 col = uBaseColor * (0.38 + ndl * 0.62)
             + uScatterColor * (sss * 1.75 + wrap)
             + uRimColor * fres * 1.35
             + vec3(0.92, 0.98, 1.0) * spec * 0.42;
    gl_FragColor = vec4(col, 0.90);
  }
`;

const CAUSTIC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CAUSTIC_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uIntensity;
  varying vec2 vUv;
  ${GLSL_NOISE}

  void main() {
    float c1 = waterCaustic(vUv * 3.4, uTime * 0.72);
    float c2 = waterCaustic(vUv * 5.1 + vec2(1.7, -0.9), -uTime * 0.52);
    float c = clamp(c1 * 0.75 + c2 * 0.55, 0.0, 1.0);
    float r = length(vUv - 0.5) * 2.0;
    float mask = smoothstep(1.0, 0.22, r);
    vec3 col = mix(uColorA, uColorB, c2) * c * mask * uIntensity;
    gl_FragColor = vec4(col, c * mask * 0.72);
  }
`;

const VOL_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const VOL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  ${GLSL_NOISE}

  void main() {
    vec3 V = normalize(vViewPos);
    float edgeFade = pow(abs(dot(normalize(vNormal), V)), 1.65);
    float axialFade = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
    float dust = 0.55 + 0.65 * fbm(vec2(vUv.x * 5.0, vUv.y * 8.0 - uTime * 0.9));
    float alpha = edgeFade * axialFade * dust * uOpacity;
    gl_FragColor = vec4(uColor * (1.2 + 0.6 * dust), alpha);
  }
`;

function buildFiberCurve() {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 1.35, -3.5),
      new THREE.Vector3(0, 1.35, -26),
      new THREE.Vector3(9.0, 4.1, -58),
      new THREE.Vector3(-8.5, 5.2, -94),
      new THREE.Vector3(-4.5, -1.8, -130),
      new THREE.Vector3(2.8, 0.8, -158),
      new THREE.Vector3(0, 1.35, -176),
    ],
    false,
    'catmullrom',
    0.55
  );
}

/**
 * Real Procedural 3D Floating MATLAB Hologram Surface Pedestal (Chamber 06)
 * Sculpted directly from the BER/Q-Factor and 5 kOhm vs 20 kOhm TIA Linearity cliff surface.
 */
function HologramSurfacePedestal({ position, isLed, tiaOverload, onClick }) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);

  const surfaceGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(3.8, 3.8, 44, 44);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = [];
    const cLow = new THREE.Color('#0284c7');
    const cMid = new THREE.Color('#34d399');
    const cHigh = new THREE.Color('#f43f5e');
    const tmpC = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / 1.9; // -1..1 (Power P_r)
      const z = pos.getZ(i) / 1.9; // -1..1 (Temp / Length)
      // Smooth sigmoidal Q-factor rise + dramatic 20 kOhm overload cliff on high-power edge
      const sigmoid = 1.0 / (1.0 + Math.exp(-(x + 0.35) * 4.5));
      const cliff = x > 0.45 ? Math.exp(-(x - 0.45) * 4.2) : 1.0;
      const thermalRipple = 0.08 * Math.cos(z * Math.PI * 1.4) + 0.06 * Math.sin(x * 5.0);
      const h = (sigmoid * (0.45 + 0.55 * cliff) + thermalRipple) * 1.35;
      pos.setY(i, h);

      if (x > 0.45) {
        tmpC.lerpColors(cMid, cHigh, Math.min(1, (x - 0.45) * 2.2));
      } else {
        tmpC.lerpColors(cLow, cMid, sigmoid);
      }
      colors.push(tmpC.r, tmpC.g, tmpC.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => () => surfaceGeo.dispose(), [surfaceGeo]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.22;
    groupRef.current.position.y = Math.sin(t * 1.5) * 0.08;
  });

  return (
    <group
      position={position}
      onClick={(e) => { e.stopPropagation(); onClick?.('matlab3d'); }}
      onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
    >
      {/* Machined Hologram Optical Projector Plinth */}
      <mesh position={[0, -1.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.15, 2.35, 0.42, 36]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.32} />
      </mesh>
      <mesh position={[0, -1.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.65, 1.98, 48]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={tiaOverload ? '#ef4444' : isLed ? '#f59e0b' : '#38bdf8'}
          emissiveIntensity={hovered ? 3.2 : 2.0}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Slowly Orbiting 3D Vertex-Colored Holographic Surface */}
      <group ref={groupRef}>
        <mesh geometry={surfaceGeo} position={[0, -0.35, 0]}>
          <meshStandardMaterial
            vertexColors
            transparent
            opacity={0.78}
            roughness={0.25}
            metalness={0.2}
            side={THREE.DoubleSide}
            emissive="#0ea5e9"
            emissiveIntensity={hovered ? 0.55 : 0.28}
          />
        </mesh>
        <mesh geometry={surfaceGeo} position={[0, -0.34, 0]}>
          <meshBasicMaterial color="#7dd3fc" wireframe transparent opacity={0.35} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Full-Site Continuous 7-Station Photonic World
 * Unobstructed spline camera transitions between every chamber.
 */
function PhotonicLaboratoryRig({
  scrollProgressRef,
  sourceMode,
  tiaOverload,
  renderOpts,
  inspectMode,
  onSelectLab
}) {
  const { camera } = useThree();
  const isLed = sourceMode === 'led';
  const pbr = useMemo(() => getProceduralPBRSets(), []);
  const curve = useMemo(() => buildFiberCurve(), []);
  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 260, 2.95, 40, false), [curve]);

  const pulseRefs = useRef([]);
  const smoothProgRef = useRef(0);
  const [hoverPart, setHoverPart] = useState(null);

  // Smooth 5-Stop Receiver-Hall Spline Camera Tour across Stations 03 -> 07 (scroll 0.37 -> 1.00)
  // Using getPoint(u) so u = 0.00, 0.25, 0.50, 0.75, 1.00 lands EXACTLY on each station keyframe
  const hallCamCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(3.3, 1.80, -175.4),   // u=0.00: Station 03 - Emerald Silicon PIN Crystal (right of center; card on left)
          new THREE.Vector3(-5.6, 1.55, -176.2),  // u=0.25: Station 04 - Coiled OM3 Fiber Drum (full drum left-center; card on right)
          new THREE.Vector3(6.4, 1.65, -177.2),   // u=0.50: Station 05 - Sculpted TI OPA857 TIA Chip (QFN chip right-center; card on left)
          new THREE.Vector3(-4.2, 2.35, -189.2),  // u=0.75: Station 06 - Live Floating 3D Hologram Pedestal (right-center; card on left)
          new THREE.Vector3(0.4, 4.95, -169.5),   // u=1.00: Station 07 - Grand Panoramic Receiver Lab Overview (archive dock at bottom)
        ],
        false,
        'catmullrom',
        0.5
      ),
    []
  );

  const hallLookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-0.85, 1.15, -179.8), // Framing Emerald PIN Crystal + volumetric beam
          new THREE.Vector3(-2.8, -0.35, -182.6), // Framing full glowing Coiled OM3 Fiber Drum on left-center
          new THREE.Vector3(2.9, -0.75, -182.8),  // Framing sculpted TI OPA857 TIA PCB & glowing status ring on right-center
          new THREE.Vector3(-1.0, 0.25, -195.5),  // Framing Live 3D Floating Hologram Surface on right-center
          new THREE.Vector3(0.0, 0.15, -186.5),   // Framing entire Receiver Hall panorama
        ],
        false,
        'catmullrom',
        0.5
      ),
    []
  );

  // Shaders
  const tunnelMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uIsLed: { value: 0 }, uCausticsOn: { value: 1 }, uFresnelOn: { value: 1 } },
        vertexShader: TUNNEL_VERT,
        fragmentShader: TUNNEL_FRAG,
        side: THREE.BackSide,
      }),
    []
  );

  const lensSssMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uBaseColor: { value: new THREE.Color('#0c2842') },
          uScatterColor: { value: new THREE.Color('#ff3b6b') },
          uRimColor: { value: new THREE.Color('#38bdf8') },
          uLightPos: { value: new THREE.Vector3(0, 1.35, 2.5) },
          uSssOn: { value: 1 },
          uFresnelOn: { value: 1 },
        },
        vertexShader: SSS_VERT,
        fragmentShader: SSS_FRAG,
        transparent: true,
      }),
    []
  );

  const pinSssMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uBaseColor: { value: new THREE.Color('#064e3b') },
          uScatterColor: { value: new THREE.Color('#34d399') },
          uRimColor: { value: new THREE.Color('#38bdf8') },
          uLightPos: { value: new THREE.Vector3(0, 1.35, -172) },
          uSssOn: { value: 1 },
          uFresnelOn: { value: 1 },
        },
        vertexShader: SSS_VERT,
        fragmentShader: SSS_FRAG,
        transparent: true,
      }),
    []
  );

  const causticMatA = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColorA: { value: new THREE.Color('#0ea5e9') },
          uColorB: { value: new THREE.Color('#fb7185') },
          uIntensity: { value: 0.95 },
        },
        vertexShader: CAUSTIC_VERT,
        fragmentShader: CAUSTIC_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const volBeamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color('#f43f5e') }, uOpacity: { value: 0.35 } },
        vertexShader: VOL_VERT,
        fragmentShader: VOL_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
      tunnelMat.dispose();
      lensSssMat.dispose();
      pinSssMat.dispose();
      causticMatA.dispose();
      volBeamMat.dispose();
    };
  }, [tubeGeo, tunnelMat, lensSssMat, pinSssMat, causticMatA, volBeamMat]);

  const photons = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 28; i++) {
      arr.push({ baseT: i / 28, band: i % 3, radial: 0.28 + (i % 5) * 0.2, angleOff: i * 2.39996 });
    }
    return arr;
  }, []);

  const landmarks = useMemo(() => {
    return [0.02, 0.20, 0.40, 0.60, 0.80, 0.97].map((t, idx) => {
      const pos = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      return { pos, quat, idx };
    });
  }, [curve]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
  const tmpTan = useMemo(() => new THREE.Vector3(), []);
  const tmpRight = useMemo(() => new THREE.Vector3(), []);
  const tmpUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tmpBit = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const elapsed = state.clock.getElapsedTime();

    tunnelMat.uniforms.uTime.value = elapsed;
    tunnelMat.uniforms.uIsLed.value += ((isLed ? 1 : 0) - tunnelMat.uniforms.uIsLed.value) * Math.min(1, delta * 5);
    tunnelMat.uniforms.uCausticsOn.value = renderOpts.caustics ? 1 : 0;
    tunnelMat.uniforms.uFresnelOn.value = renderOpts.fresnel ? 1 : 0;

    lensSssMat.uniforms.uTime.value = elapsed;
    lensSssMat.uniforms.uSssOn.value = renderOpts.sss ? 1 : 0;
    lensSssMat.uniforms.uFresnelOn.value = renderOpts.fresnel ? 1 : 0;
    lensSssMat.uniforms.uScatterColor.value.set(isLed ? '#f59e0b' : '#ff3b6b');

    pinSssMat.uniforms.uTime.value = elapsed;
    pinSssMat.uniforms.uSssOn.value = renderOpts.sss ? 1 : 0;
    pinSssMat.uniforms.uFresnelOn.value = renderOpts.fresnel ? 1 : 0;
    pinSssMat.uniforms.uScatterColor.value.set(tiaOverload ? '#ef4444' : '#34d399');

    causticMatA.uniforms.uTime.value = elapsed;
    causticMatA.uniforms.uIntensity.value = renderOpts.caustics ? 1.0 : 0.0;
    causticMatA.uniforms.uColorB.value.set(tiaOverload ? '#ef4444' : isLed ? '#f59e0b' : '#fb7185');

    volBeamMat.uniforms.uTime.value = elapsed;
    volBeamMat.uniforms.uOpacity.value = renderOpts.volumetric ? 0.35 : 0.0;
    volBeamMat.uniforms.uColor.value.set(tiaOverload ? '#ef4444' : isLed ? '#f59e0b' : '#f43f5e');

    photons.forEach((p, idx) => {
      const m = pulseRefs.current[idx];
      if (!m) return;
      const spd = isLed ? (p.band === 0 ? 0.095 : p.band === 1 ? 0.082 : 0.068) : 0.085;
      const pt = (p.baseT + elapsed * spd) % 0.98;
      curve.getPointAt(pt, tmpBit);
      const rad = isLed ? p.radial * 1.45 : p.radial * 0.48;
      const swirl = pt * 18.0 + p.angleOff;
      m.position.set(tmpBit.x + Math.cos(swirl) * rad, tmpBit.y + Math.sin(swirl) * rad, tmpBit.z);
      m.scale.set(1, 1, isLed ? 1.5 + pt * 1.6 : 1.0);
    });

    if (inspectMode) return;

    const targetP = Math.max(0, Math.min(1, scrollProgressRef.current));
    smoothProgRef.current += (targetP - smoothProgRef.current) * Math.min(1, delta * 5.2);
    const p = smoothProgRef.current;

    const mx = state.pointer.x;
    const my = state.pointer.y;

    if (p < 0.145) {
      // STATION 01 -> ENTRY: Sculpted Launch Bench gliding into the Ball Lens & ST Aperture
      const u = p / 0.145;
      const ease = u * u * (3 - 2 * u);
      tmpPos.set(
        THREE.MathUtils.lerp(4.9, 0.0, ease) + mx * 0.65,
        THREE.MathUtils.lerp(2.85, 1.38, ease) + my * 0.35,
        THREE.MathUtils.lerp(6.8, -3.0, ease)
      );
      tmpLook.set(
        THREE.MathUtils.lerp(-0.4, 0.0, ease) + mx * 0.25,
        THREE.MathUtils.lerp(0.95, 1.35, ease) + my * 0.18,
        THREE.MathUtils.lerp(-1.2, -18.0, ease)
      );
    } else if (p < 0.37) {
      // STATION 02: First-Person Fly-Through INSIDE the Winding 1.0 km Silica Core Tunnel
      const u = (p - 0.145) / 0.225;
      const tCam = 0.01 + u * 0.96;
      curve.getPointAt(tCam, tmpPos);
      curve.getPointAt(Math.min(0.995, tCam + 0.03), tmpLook);
      curve.getTangentAt(tCam, tmpTan).normalize();
      tmpRight.crossVectors(tmpTan, tmpUp).normalize();
      tmpPos.addScaledVector(tmpRight, mx * 0.5);
      tmpPos.y += my * 0.32;
      tmpLook.addScaledVector(tmpRight, mx * 0.9);
      tmpLook.y += my * 0.55;
    } else {
      // STATIONS 03 -> 07: Silky Spline Camera Dolly Tour across Receiver Hall Objects
      // Uses getPoint(u) so u = 0, 0.25, 0.50, 0.75, 1.00 hits every hardware hero keyframe dead-on
      const u = Math.max(0, Math.min(1, (p - 0.37) / 0.63));
      hallCamCurve.getPoint(u, tmpPos);
      hallLookCurve.getPoint(u, tmpLook);
      tmpPos.x += mx * 0.50;
      tmpPos.y += my * 0.28;
    }

    camera.position.lerp(tmpPos, Math.min(1, delta * 6.5));
    camera.lookAt(tmpLook);
  });

  const normScale = renderOpts.normalMap ? [1.3, 1.3] : [0, 0];
  const aoInt = renderOpts.ao ? 1.25 : 0;

  return (
    <>
      {renderOpts.volumetric && <fogExp2 attach="fog" args={[tiaOverload ? '#16060b' : '#040710', 0.014]} />}

      <ambientLight intensity={0.34} />
      <directionalLight
        position={[7, 11, 8]}
        intensity={2.2}
        color="#e2e8f0"
        castShadow={renderOpts.shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={42}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      <directionalLight
        position={[8, 12, -172]}
        intensity={2.1}
        color="#e0f2fe"
        castShadow={renderOpts.shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-radius={4}
      />
      <pointLight position={[-6, 3.2, 1.5]} intensity={renderOpts.fresnel ? 3.8 : 0.9} color={isLed ? '#f59e0b' : '#f43f5e'} distance={24} />
      <pointLight position={[6, 3.2, -3.5]} intensity={renderOpts.fresnel ? 3.8 : 0.9} color="#38bdf8" distance={24} />
      <pointLight position={[0, 3.6, -184]} intensity={4.0} color={tiaOverload ? '#ef4444' : '#34d399'} distance={34} />
      <pointLight position={[-4.2, 2.2, -181.2]} intensity={2.6} color="#38bdf8" distance={14} />
      <pointLight position={[4.2, 1.9, -181.2]} intensity={2.8} color={tiaOverload ? '#ef4444' : '#34d399'} distance={14} />
      <pointLight position={[0, 3.0, -196]} intensity={3.5} color="#38bdf8" distance={24} />

      {/* ==================== STATION 01: SCULPTED LAUNCH BENCH ==================== */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, -1.85, 0.4]} receiveShadow castShadow>
          <boxGeometry args={[12.2, 0.36, 7.2]} />
          <meshStandardMaterial
            map={pbr.breadboard.map}
            normalMap={renderOpts.normalMap ? pbr.breadboard.normalMap : null}
            normalScale={normScale}
            roughnessMap={renderOpts.roughness ? pbr.breadboard.roughnessMap : null}
            roughness={renderOpts.roughness ? 0.85 : 0.48}
            aoMap={pbr.breadboard.aoMap}
            aoMapIntensity={aoInt}
            metalness={0.58}
          />
        </mesh>

        {/* Machined OPV314YAT VCSEL TO-46 Housing + 3 Gold Leads */}
        <group position={[0, 1.35, 1.55]}>
          <mesh position={[0, -1.65, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 2.75, 1.25]} />
            <meshStandardMaterial
              color="#1e293b"
              normalMap={renderOpts.normalMap ? pbr.machined.normalMap : null}
              normalScale={[0.25, 0.25]}
              roughnessMap={renderOpts.roughness ? pbr.machined.roughnessMap : null}
              aoMap={pbr.machined.aoMap}
              aoMapIntensity={aoInt}
              metalness={0.78}
              roughness={0.42}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.74, 0.80, 1.45, 48]} />
            <meshStandardMaterial
              color="#94a3b8"
              normalMap={renderOpts.normalMap ? pbr.machined.normalMap : null}
              normalScale={[0.22, 0.22]}
              roughnessMap={renderOpts.roughness ? pbr.machined.roughnessMap : null}
              aoMap={pbr.machined.aoMap}
              aoMapIntensity={aoInt}
              metalness={0.86}
              roughness={0.38}
            />
          </mesh>
          <mesh position={[0, 0, 0.76]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.88, 0.88, 0.14, 48]} />
            <meshStandardMaterial color="#64748b" metalness={0.88} roughness={0.32} />
          </mesh>
          {[[-0.28, 0.22], [0.28, 0.22], [0, -0.28]].map(([px, py], k) => (
            <mesh key={k} position={[px, py, 1.18]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.045, 0.78, 16]} />
              <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.22} />
            </mesh>
          ))}
          <mesh position={[0, 0, -0.82]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.56, 0.60, 0.42, 40]} />
            <meshStandardMaterial color="#d4a017" metalness={0.88} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0, -1.04]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.05, 28]} />
            <meshStandardMaterial color="#ffffff" emissive={isLed ? '#f59e0b' : '#ff2e63'} emissiveIntensity={3.2} toneMapped={false} />
          </mesh>
        </group>

        {/* Subsurface-Scattered Fused Silica Coupling Ball Lens */}
        <group position={[0, 1.35, -0.95]}>
          <mesh castShadow>
            <sphereGeometry args={[0.72, 48, 48]} />
            <primitive object={lensSssMat} attach="material" />
          </mesh>
          <mesh castShadow>
            <torusGeometry args={[0.88, 0.075, 20, 48]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.3} />
          </mesh>
          <mesh position={[0, -1.95, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.14, 0.24, 2.15, 20]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.38} />
          </mesh>
        </group>

        <mesh position={[0, 1.35, -1.55]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.30, 0.24, 4.2, 32, 1, true]} />
          <primitive object={volBeamMat} attach="material" />
        </mesh>

        {/* Wide Obsidian Planar Reflection Pool (high roughness eliminates GGX directional glare while mirror keeps crisp reflections; radius 65 fades cleanly into fog) */}
        <mesh position={[0, -2.18, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[65, 64]} />
          {renderOpts.planarReflection ? (
            <MeshReflectorMaterial
              blur={[360, 140]}
              resolution={512}
              mixBlur={0.92}
              mixStrength={1.25}
              roughness={0.97}
              envMapIntensity={0.0}
              depthScale={0.95}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.35}
              color="#02050c"
              metalness={0.04}
              mirror={0.62}
            />
          ) : (
            <meshStandardMaterial color="#02050c" roughness={0.97} metalness={0.04} />
          )}
        </mesh>
        <mesh position={[0, -2.12, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[14, 64]} />
          <primitive object={causticMatA} attach="material" />
        </mesh>
      </group>

      {/* ==================== STATION 02: WINDING 1.0 KM SILICA CORE TUNNEL ==================== */}
      <mesh geometry={tubeGeo} material={tunnelMat} />

      {landmarks.map((lm) => {
        const isEntry = lm.idx === 0;
        const isExit = lm.idx === landmarks.length - 1;
        return (
          <group key={lm.idx} position={lm.pos} quaternion={lm.quat}>
            <mesh>
              <torusGeometry args={[2.82, isEntry ? 0.08 : 0.038, 24, 60]} />
              <meshStandardMaterial
                color={isEntry ? '#d4a017' : isExit ? '#10b981' : '#38bdf8'}
                emissive={isEntry ? '#b45309' : isExit ? '#10b981' : '#0284c7'}
                emissiveIntensity={isEntry ? 0.45 : isExit ? 1.2 : 0.65}
                metalness={0.88}
                roughness={0.24}
              />
            </mesh>
            <mesh>
              <torusGeometry args={[1.92, 0.024, 12, 40]} />
              <meshStandardMaterial color={isLed ? '#fbbf24' : '#fb7185'} emissive={isLed ? '#f59e0b' : '#f43f5e'} emissiveIntensity={1.5} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {photons.map((p, idx) => {
        const col = isLed ? (p.band === 0 ? '#f59e0b' : p.band === 1 ? '#f43f5e' : '#38bdf8') : '#ff3b6b';
        return (
          <mesh key={idx} ref={(el) => (pulseRefs.current[idx] = el)}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color="#ffffff" emissive={col} emissiveIntensity={3.1} toneMapped={false} />
          </mesh>
        );
      })}

      {/* ==================== STATIONS 03-07: EXPANSIVE RECEIVER & HOLOGRAM LAB ==================== */}
      <group position={[0, 0, -182]}>
        {/* Main Receiver Anodized Optical Breadboard */}
        <mesh position={[0, -1.85, -3.5]} receiveShadow castShadow>
          <boxGeometry args={[16, 0.36, 18]} />
          <meshStandardMaterial
            map={pbr.breadboard.map}
            normalMap={renderOpts.normalMap ? pbr.breadboard.normalMap : null}
            normalScale={normScale}
            roughnessMap={renderOpts.roughness ? pbr.breadboard.roughnessMap : null}
            aoMap={pbr.breadboard.aoMap}
            aoMapIntensity={aoInt}
            metalness={0.58}
            roughness={0.84}
          />
        </mesh>

        {/* STATION 03 OBJECT: Clickable Subsurface-Scattered Octagonal OPF432 Silicon PIN Crystal */}
        <group
          position={[0, 1.35, 2.2]}
          onClick={(e) => { e.stopPropagation(); onSelectLab?.('cinema'); }}
          onPointerOver={() => { setHoverPart('pin'); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHoverPart(null); document.body.style.cursor = 'default'; }}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[1.65, 1.65, 0.32, 8]} />
            <primitive object={pinSssMat} attach="material" />
          </mesh>
          <mesh castShadow>
            <torusGeometry args={[1.82, 0.1, 20, 32]} />
            <meshStandardMaterial color={hoverPart === 'pin' ? '#38bdf8' : '#94a3b8'} metalness={0.88} roughness={0.26} />
          </mesh>
          <mesh position={[0, -1.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.9, 2.85, 0.9]} />
            <meshStandardMaterial color="#1e293b" metalness={0.78} roughness={0.38} />
          </mesh>
        </group>

        {/* STATION 04 OBJECT: Clickable Coiled 1.0 km Corning ClearCurve OM3 Fiber Drum */}
        <group
          position={[-4.2, -0.35, -0.6]}
          rotation={[0.22, 0.45, 0]}
          onClick={(e) => { e.stopPropagation(); onSelectLab?.('optisystem'); }}
          onPointerOver={() => { setHoverPart('drum'); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHoverPart(null); document.body.style.cursor = 'default'; }}
        >
          {[0, 0.28, -0.28, 0.56].map((off, k) => (
            <mesh key={k} position={[0, off, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[1.28, 0.11, 20, 56]} />
              <meshStandardMaterial
                color="#0284c7"
                emissive={hoverPart === 'drum' ? '#38bdf8' : '#0ea5e9'}
                emissiveIntensity={hoverPart === 'drum' ? 1.15 : 0.55}
                roughness={0.25}
                metalness={0.45}
              />
            </mesh>
          ))}
          <mesh position={[0, -0.65, 0]} castShadow>
            <cylinderGeometry args={[1.45, 1.45, 0.12, 36]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.35} />
          </mesh>
        </group>

        {/* STATION 05 OBJECT: Clickable Sculpted TI OPA857 TIA QFN & Shielded RF Stage */}
        <group
          position={[4.0, -1.05, -0.8]}
          onClick={(e) => { e.stopPropagation(); onSelectLab?.('simulator'); }}
          onPointerOver={() => { setHoverPart('tia'); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHoverPart(null); document.body.style.cursor = 'default'; }}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.1, 0.22, 3.1]} />
            <meshStandardMaterial color="#0f3d3e" roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.35, 0.30, 1.35]} />
            <meshStandardMaterial color="#111827" metalness={0.68} roughness={0.32} />
          </mesh>
          {/* Gold QFN lead pads */}
          {[-0.45, -0.15, 0.15, 0.45].map((off, i) => (
            <React.Fragment key={i}>
              <mesh position={[off, 0.14, 0.78]}><boxGeometry args={[0.1, 0.06, 0.22]} /><meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.2} /></mesh>
              <mesh position={[off, 0.14, -0.78]}><boxGeometry args={[0.1, 0.06, 0.22]} /><meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.2} /></mesh>
            </React.Fragment>
          ))}
          <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.42, 0.52, 32]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive={tiaOverload ? '#ef4444' : hoverPart === 'tia' ? '#38bdf8' : '#34d399'}
              emissiveIntensity={2.8}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* STATION 06 OBJECT: Live Floating 3D MATLAB Hologram Surface Pedestal */}
        <HologramSurfacePedestal
          position={[0, 0, -13.5]}
          isLed={isLed}
          tiaOverload={tiaOverload}
          onClick={onSelectLab}
        />

        {/* Receiver Volumetric Beam Cone */}
        <mesh position={[0, 1.35, 4.4]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.8, 1.65, 4.2, 32, 1, true]} />
          <primitive object={volBeamMat} attach="material" />
        </mesh>

        {/* Wide Obsidian Planar Reflection Pool + Water Caustics Under Receiver Hall */}
        <mesh position={[0, -2.18, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[68, 64]} />
          {renderOpts.planarReflection ? (
            <MeshReflectorMaterial
              blur={[360, 140]}
              resolution={512}
              mixBlur={0.92}
              mixStrength={1.25}
              roughness={0.97}
              envMapIntensity={0.0}
              depthScale={0.95}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.35}
              color="#02050c"
              metalness={0.04}
              mirror={0.62}
            />
          ) : (
            <meshStandardMaterial color="#02050c" roughness={0.97} metalness={0.04} />
          )}
        </mesh>
        <mesh position={[0, -2.12, -4]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[18, 64]} />
          <primitive object={causticMatA} attach="material" />
        </mesh>
      </group>

      {/* Subtle Overhead Studio Softbox (zero white floor mirror blowout) */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={0.45} color="#38bdf8" scale={[10, 2, 1]} position={[0, 14, -4]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="ring" intensity={0.65} color="#fb7185" scale={4} position={[-11, 7, 5]} target={[0, 1, 0]} />
      </Environment>

      {inspectMode && (
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.07}
          maxPolarAngle={Math.PI / 1.95}
          target={scrollProgressRef.current > 0.36 ? [0, 0.2, -184] : [0, 0.6, 0]}
        />
      )}
    </>
  );
}

export default function PhotonicWorld3D({
  scrollProgressRef,
  sourceMode = 'vcsel',
  tiaOverload = false,
  renderOpts,
  inspectMode = false,
  onSelectLab
}) {
  return (
    <div style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', zIndex: 0 }}>
      <Canvas
        shadows="soft"
        camera={{ fov: 54, near: 0.1, far: 165, position: [4.9, 2.85, 6.8] }}
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <color attach="background" args={['#040710']} />
        <PhotonicLaboratoryRig
          scrollProgressRef={scrollProgressRef}
          sourceMode={sourceMode}
          tiaOverload={tiaOverload}
          renderOpts={renderOpts}
          inspectMode={inspectMode}
          onSelectLab={onSelectLab}
        />

        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={1.05} intensity={renderOpts.bloom ? 0.78 : 0.0} radius={0.48} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
