import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshReflectorMaterial, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { getProceduralPBRSets } from '../engine/proceduralPBR';

/* ============================================================================
 * SHARED GLSL NOISE & CAUSTICS FUNCTIONS (Technique 1: Procedural Noise, 8: Water Caustics)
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
  // Dual-layer optical water caustic interference field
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
 * 1. CUSTOM SILICA CORE TUNNEL SHADER
 *    Combines: Procedural fBm Noise + Perturbed Normals + Water Caustics + Fresnel Rim + Volumetric Fog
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

    // Procedural noise micro-normal perturbation along glass walls
    float nA = fbm(vec2(z * 26.0, th * 10.0) + vec2(uTime * 0.06, 0.0));
    float nB = fbm(vec2(z * 26.0 + 0.05, th * 10.0 + 0.05));
    vec3 perturbedN = normalize(vNormal + vec3((nA - nB) * 0.65, (nB - 0.5) * 0.35, 0.0));

    // Parabolic refractive-index depth rings & longitudinal optical mode flutes
    float ring = smoothstep(0.032, 0.0, abs(fract(z * 64.0) - 0.5)) * 0.45;
    float rib  = smoothstep(0.028, 0.0, abs(fract(th * 16.0) - 0.5)) * 0.32;

    // Schlick Fresnel grazing rim illumination
    vec3 V = normalize(vViewPos);
    float fres = pow(1.0 - max(abs(dot(perturbedN, V)), 0.0), 2.8) * uFresnelOn;

    // Optical caustics shimmering across the curved silica interior
    float caust = waterCaustic(vec2(z * 4.2, th * 2.2), uTime * 0.7) * uCausticsOn;

    // Traveling 850 nm VCSEL coherent pulse vs. LED 3-wavelength chromatic split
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

    // Exponential volumetric interior fog
    float dist = length(vViewPos);
    float fogF = exp(-dist * 0.032);
    col = mix(vec3(0.014, 0.022, 0.048), col, clamp(fogF, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
  }
`;

/* ============================================================================
 * 2. SUBSURFACE SCATTERING (SSS) + FRESNEL RIM SHADER (Techniques 6 & 9)
 *    Used on translucent Fused Silica Ball Lens & Octagonal Silicon PIN Crystal
 * ============================================================================ */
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

    // Procedural micro-variation in optical crystal density
    float micro = fbm(vUv * 8.0 + vec2(uTime * 0.12, -uTime * 0.08));

    // Diffuse & Blinn-Phong crisp glass specular
    float ndl = max(dot(N, L), 0.0);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 72.0) * 1.4;

    // View-dependent backlit Subsurface Scattering approximation
    vec3 backLightDir = L + N * 0.48;
    float sss = pow(clamp(dot(V, -backLightDir), 0.0, 1.0), 2.6) * (0.65 + 0.55 * micro) * uSssOn;
    float wrap = max(0.0, (dot(N, L) + 0.45) / 1.45) * 0.35 * uSssOn;

    // Grazing Fresnel rim light
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.1) * uFresnelOn;

    vec3 col = uBaseColor * (0.35 + ndl * 0.65)
             + uScatterColor * (sss * 1.85 + wrap)
             + uRimColor * fres * 1.45
             + vec3(1.0) * spec;

    gl_FragColor = vec4(col, 0.90);
  }
`;

/* ============================================================================
 * 3. ANIMATED WATER CAUSTICS POOL SHADER (Techniques 1 & 8)
 * ============================================================================ */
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
    // Soft radial mask so caustics dissolve naturally into the dark floor edges
    float r = length(vUv - 0.5) * 2.0;
    float mask = smoothstep(1.0, 0.25, r);
    vec3 col = mix(uColorA, uColorB, c2) * c * mask * uIntensity;
    gl_FragColor = vec4(col, c * mask * 0.72);
  }
`;

/* ============================================================================
 * 4. VOLUMETRIC GOD-RAY LASER CONE SHADER (Techniques 1, 9 & 10)
 * ============================================================================ */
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
    // Soften silhouette edges so beam feels truly volumetric (inverse Fresnel)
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
 * Sculpted Chamber 01 Launch Assembly + Chamber 02 Tunnel + Chamber 03 Receiver Optical Bench
 */
function PhotonicLaboratoryRig({ scrollProgressRef, sourceMode, tiaOverload, renderOpts, inspectMode }) {
  const { camera } = useThree();
  const isLed = sourceMode === 'led';
  const pbr = useMemo(() => getProceduralPBRSets(), []);
  const curve = useMemo(() => buildFiberCurve(), []);
  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 260, 2.95, 40, false), [curve]);

  const pulseRefs = useRef([]);
  const smoothProgRef = useRef(0);

  // Shaders
  const tunnelMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uIsLed: { value: 0 },
          uCausticsOn: { value: 1 },
          uFresnelOn: { value: 1 },
        },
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
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color('#f43f5e') },
          uOpacity: { value: 0.36 },
        },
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

  // Traveling 3D photon spheres inside the winding core
  const photons = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 28; i++) {
      arr.push({
        baseT: i / 28,
        band: i % 3,
        radial: 0.3 + (i % 5) * 0.22,
        angleOff: i * 2.39996,
      });
    }
    return arr;
  }, []);

  // Landmarks along the optical spline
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

    // Sync shader uniforms with interactive Render Pipeline toggles & physics states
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
    causticMatA.uniforms.uIntensity.value = renderOpts.caustics ? 1.05 : 0.0;
    causticMatA.uniforms.uColorB.value.set(tiaOverload ? '#ef4444' : isLed ? '#f59e0b' : '#fb7185');

    volBeamMat.uniforms.uTime.value = elapsed;
    volBeamMat.uniforms.uOpacity.value = renderOpts.volumetric ? 0.36 : 0.0;
    volBeamMat.uniforms.uColor.value.set(tiaOverload ? '#ef4444' : isLed ? '#f59e0b' : '#f43f5e');

    // Animate 3D photon pulses along spline
    photons.forEach((p, idx) => {
      const m = pulseRefs.current[idx];
      if (!m) return;
      const spd = isLed ? (p.band === 0 ? 0.095 : p.band === 1 ? 0.082 : 0.068) : 0.085;
      const pt = (p.baseT + elapsed * spd) % 0.98;
      curve.getPointAt(pt, tmpBit);
      const rad = isLed ? p.radial * 1.55 : p.radial * 0.52;
      const swirl = pt * 18.0 + p.angleOff;
      m.position.set(tmpBit.x + Math.cos(swirl) * rad, tmpBit.y + Math.sin(swirl) * rad, tmpBit.z);
      m.scale.set(1, 1, isLed ? 1.5 + pt * 1.6 : 1.0);
    });

    // When Free-Inspect OrbitControls is unlocked, let user orbit freely
    if (inspectMode) return;

    // Continuous Scroll-Guided Camera Choreography across the ENTIRE website (0.00 -> 1.00)
    const targetP = Math.max(0, Math.min(1, scrollProgressRef.current));
    smoothProgRef.current += (targetP - smoothProgRef.current) * Math.min(1, delta * 5.8);
    const p = smoothProgRef.current;

    const mx = state.pointer.x;
    const my = state.pointer.y;

    if (p < 0.08) {
      // CHAMBER 01: Cinematic 3/4 Macro View of Sculpted VCSEL Launch Bench, Ball Lens SSS, Soft Shadows & Caustics Pool
      const u = p / 0.08;
      const ease = u * u * (3 - 2 * u);
      tmpPos.set(
        THREE.MathUtils.lerp(4.9, 0.0, ease) + mx * 0.7,
        THREE.MathUtils.lerp(2.85, 1.4, ease) + my * 0.4,
        THREE.MathUtils.lerp(6.8, -2.5, ease)
      );
      tmpLook.set(
        THREE.MathUtils.lerp(-0.4, 0.0, ease) + mx * 0.25,
        THREE.MathUtils.lerp(0.85, 1.35, ease) + my * 0.2,
        THREE.MathUtils.lerp(-1.2, -16.0, ease)
      );
    } else if (p < 0.31) {
      // CHAMBER 02: First-Person Fly-Through INSIDE the Winding 1.0 km Graded-Index Silica Core
      const u = (p - 0.08) / 0.23;
      const tCam = 0.01 + u * 0.91;
      curve.getPointAt(tCam, tmpPos);
      curve.getPointAt(Math.min(0.99, tCam + 0.032), tmpLook);
      curve.getTangentAt(tCam, tmpTan).normalize();
      tmpRight.crossVectors(tmpTan, tmpUp).normalize();
      tmpPos.addScaledVector(tmpRight, mx * 0.55);
      tmpPos.y += my * 0.35;
      tmpLook.addScaledVector(tmpRight, mx * 1.0);
      tmpLook.y += my * 0.6;
    } else {
      // CHAMBERS 03 -> 05: Emerge Past Silicon PIN Crystal into the Expansive Reflective Receiver & Hologram Lab
      const u = (p - 0.31) / 0.69;
      const angle = u * Math.PI * 1.25 - 0.35;
      const radius = THREE.MathUtils.lerp(6.8, 10.2, u);
      const centerZ = -182.0;
      tmpPos.set(
        Math.sin(angle) * radius + mx * 0.9,
        THREE.MathUtils.lerp(1.4, 3.6, u) + my * 0.5,
        centerZ + Math.cos(angle) * radius
      );
      tmpLook.set(0, THREE.MathUtils.lerp(0.1, -0.35, u), centerZ - 1.2);
    }

    camera.position.lerp(tmpPos, Math.min(1, delta * 7.5));
    camera.lookAt(tmpLook);
  });

  const normScale = renderOpts.normalMap ? [1.35, 1.35] : [0, 0];
  const aoInt = renderOpts.ao ? 1.25 : 0;

  return (
    <>
      {/* Technique 10: Volumetric Exponential Depth Fog */}
      {renderOpts.volumetric && <fogExp2 attach="fog" args={[tiaOverload ? '#16060b' : '#040710', 0.0145]} />}

      {/* Technique 5: Soft PCF Directional Shadows + Technique 9: Grazing Fresnel Rim Lights */}
      <ambientLight intensity={0.32} />
      <directionalLight
        position={[7, 11, 8]}
        intensity={2.4}
        color="#f1f5f9"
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
      {/* Directional Shadow Caster over Chamber 03-05 Receiver Bench */}
      <directionalLight
        position={[8, 12, -174]}
        intensity={2.3}
        color="#e0f2fe"
        castShadow={renderOpts.shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-radius={4}
      />
      {/* Grazing Rim Lights */}
      <pointLight position={[-6, 3.2, 1.5]} intensity={renderOpts.fresnel ? 4.2 : 1.0} color={isLed ? '#f59e0b' : '#f43f5e'} distance={24} />
      <pointLight position={[6, 3.2, -3.5]} intensity={renderOpts.fresnel ? 4.2 : 1.0} color="#38bdf8" distance={24} />
      <pointLight position={[0, 3.5, -182]} intensity={4.5} color={tiaOverload ? '#ef4444' : '#34d399'} distance={28} />

      {/* =====================================================================
          CHAMBER 01: SCULPTED LAUNCH OPTICAL BENCH (z = +2 to -4)
          Clean spatial separation above planar caustic pool (zero floor intersection)
         ===================================================================== */}
      <group position={[0, 0, 0]}>
        {/* Anodized M6-Tapped Optical Breadboard with Procedural Noise + Normal + Roughness + AO + Soft Shadow Reception */}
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

        {/* Machined OPV314YAT VCSEL TO-46 Laser Housing, Gold Leads & Heat Sink Pedestal */}
        <group position={[0, 1.35, 1.55]}>
          <mesh position={[0, -1.65, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 2.75, 1.25]} />
            <meshStandardMaterial
              color="#1e293b"
              normalMap={renderOpts.normalMap ? pbr.machined.normalMap : null}
              normalScale={[0.28, 0.28]}
              roughnessMap={renderOpts.roughness ? pbr.machined.roughnessMap : null}
              aoMap={pbr.machined.aoMap}
              aoMapIntensity={aoInt}
              metalness={0.78}
              roughness={0.42}
            />
          </mesh>
          {/* Smooth brushed stainless TO-Can barrel */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.74, 0.80, 1.45, 48]} />
            <meshStandardMaterial
              color="#94a3b8"
              normalMap={renderOpts.normalMap ? pbr.machined.normalMap : null}
              normalScale={[0.25, 0.25]}
              roughnessMap={renderOpts.roughness ? pbr.machined.roughnessMap : null}
              aoMap={pbr.machined.aoMap}
              aoMapIntensity={aoInt}
              metalness={0.86}
              roughness={0.38}
            />
          </mesh>
          {/* Rear TO-46 Flange & 3 Gold Electrical Leads (Anode / Cathode / Monitor PD) */}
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
          {/* Machined Brass ST Alignment Collar */}
          <mesh position={[0, 0, -0.82]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.56, 0.60, 0.42, 40]} />
            <meshStandardMaterial
              color="#d4a017"
              normalMap={renderOpts.normalMap ? pbr.machined.normalMap : null}
              normalScale={[0.22, 0.22]}
              roughnessMap={renderOpts.roughness ? pbr.machined.roughnessMap : null}
              metalness={0.88}
              roughness={0.32}
            />
          </mesh>
          {/* HDR Emissive 850 nm VCSEL Aperture Core */}
          <mesh position={[0, 0, -1.04]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.05, 28]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive={isLed ? '#f59e0b' : '#ff2e63'}
              emissiveIntensity={3.2}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Subsurface Scattering + Fresnel Rim: Translucent Fused Silica Coupling Ball Lens */}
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

        {/* Volumetric God-Ray Laser Beam Cone from VCSEL through Ball Lens into OM3 Entry */}
        <mesh position={[0, 1.35, -1.55]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.30, 0.24, 4.2, 32, 1, true]} />
          <primitive object={volBeamMat} attach="material" />
        </mesh>

        {/* Technique 7: Soft Balanced Planar Reflection Pool Below Launch Bench (Zero White Blowout) */}
        <mesh position={[0, -2.18, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[38, 30]} />
          {renderOpts.planarReflection ? (
            <MeshReflectorMaterial
              blur={[360, 140]}
              resolution={512}
              mixBlur={0.95}
              mixStrength={0.95}
              roughness={0.44}
              depthScale={0.7}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.35}
              color="#050b16"
              metalness={0.52}
              mirror={0.58}
            />
          ) : (
            <meshStandardMaterial color="#050a14" roughness={0.68} metalness={0.3} />
          )}
        </mesh>

        {/* Technique 8: Animated Dual-Layer Voronoi Water Caustics Basin Surface */}
        <mesh position={[0, -2.12, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[28, 22]} />
          <primitive object={causticMatA} attach="material" />
        </mesh>
      </group>

      {/* =====================================================================
          CHAMBER 02: WINDING 1.0 KM GRADED-INDEX SILICA CORE TUNNEL (z = -3.5 to -176)
         ===================================================================== */}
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
              <meshStandardMaterial
                color={isLed ? '#fbbf24' : '#fb7185'}
                emissive={isLed ? '#f59e0b' : '#f43f5e'}
                emissiveIntensity={1.5}
                toneMapped={false}
              />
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

      {/* =====================================================================
          CHAMBERS 03-05: RECEIVER SILICON PIN + OPA857 TIA + REFLECTIVE CAUSTIC LAB (z = -182)
         ===================================================================== */}
      <group position={[0, 0, -182]}>
        {/* Receiver Optical Breadboard with Normal/Roughness/AO + Soft Shadows */}
        <mesh position={[0, -1.7, 0]} receiveShadow castShadow>
          <boxGeometry args={[14, 0.36, 10]} />
          <meshStandardMaterial
            map={pbr.breadboard.map}
            normalMap={renderOpts.normalMap ? pbr.breadboard.normalMap : null}
            normalScale={normScale}
            roughnessMap={renderOpts.roughness ? pbr.breadboard.roughnessMap : null}
            aoMap={pbr.breadboard.aoMap}
            aoMapIntensity={aoInt}
            metalness={0.62}
            roughness={0.82}
          />
        </mesh>

        {/* Subsurface-Scattered Octagonal OPF432 Silicon PIN Detector Crystal */}
        <group position={[0, 1.35, 2.2]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[1.65, 1.65, 0.32, 8]} />
            <primitive object={pinSssMat} attach="material" />
          </mesh>
          <mesh castShadow>
            <torusGeometry args={[1.82, 0.1, 20, 32]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.26} />
          </mesh>
          <mesh position={[0, -1.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.9, 2.55, 0.9]} />
            <meshStandardMaterial color="#1e293b" metalness={0.78} roughness={0.38} />
          </mesh>
        </group>

        {/* Coiled 1.0 km Corning ClearCurve OM3 Fiber Drum */}
        <group position={[-3.6, -0.55, -0.4]} rotation={[0.25, 0.4, 0]}>
          {[0, 0.22, -0.22].map((off, k) => (
            <mesh key={k} position={[0, off, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[1.15, 0.11, 18, 48]} />
              <meshStandardMaterial
                color="#0284c7"
                emissive="#0ea5e9"
                emissiveIntensity={0.45}
                roughness={0.25}
                metalness={0.4}
              />
            </mesh>
          ))}
        </group>

        {/* Sculpted TI OPA857 Wideband TIA & RF Shielded PCB Stage */}
        <group position={[3.4, -0.85, -0.6]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.6, 0.18, 2.6]} />
            <meshStandardMaterial color="#0f3d3e" roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.15, 0.26, 1.15]} />
            <meshStandardMaterial
              color="#111827"
              normalMap={renderOpts.normalMap ? pbr.machined.normalMap : null}
              metalness={0.65}
              roughness={0.3}
            />
          </mesh>
          {/* Glowing Status Die Ring */}
          <mesh position={[0, 0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.38, 0.46, 32]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive={tiaOverload ? '#ef4444' : '#34d399'}
              emissiveIntensity={2.6}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Receiver Volumetric Beam Cone */}
        <mesh position={[0, 1.35, 4.4]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.8, 1.65, 4.2, 32, 1, true]} />
          <primitive object={volBeamMat} attach="material" />
        </mesh>

        {/* Receiver Planar Reflection Pool + Water Caustics */}
        <mesh position={[0, -2.18, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[42, 36]} />
          {renderOpts.planarReflection ? (
            <MeshReflectorMaterial
              blur={[360, 140]}
              resolution={512}
              mixBlur={0.95}
              mixStrength={0.92}
              roughness={0.44}
              color="#050b16"
              metalness={0.52}
              mirror={0.58}
            />
          ) : (
            <meshStandardMaterial color="#050a14" roughness={0.68} metalness={0.3} />
          )}
        </mesh>
        <mesh position={[0, -2.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[32, 26]} />
          <primitive object={causticMatA} attach="material" />
        </mesh>
      </group>

      {/* Studio Photonic Softbox Environment Reflections (calibrated intensity prevents floor glare blowout) */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={0.75} color="#38bdf8" scale={[12, 2.5, 1]} position={[0, 10, -2]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="ring" intensity={0.85} color="#fb7185" scale={5} position={[-9, 5, 4]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={0.55} color="#7dd3fc" scale={[8, 3, 1]} position={[10, 6, 3]} target={[0, 1, 0]} />
      </Environment>

      {inspectMode && (
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.07}
          maxPolarAngle={Math.PI / 1.95}
          target={scrollProgressRef.current > 0.31 ? [0, -0.2, -182] : [0, -0.2, -0.5]}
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
  inspectMode = false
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
          toneMappingExposure: 1.08,
        }}
      >
        <color attach="background" args={['#040710']} />
        <PhotonicLaboratoryRig
          scrollProgressRef={scrollProgressRef}
          sourceMode={sourceMode}
          tiaOverload={tiaOverload}
          renderOpts={renderOpts}
          inspectMode={inspectMode}
        />

        {/* Techniques 11 & 12: HDR Emissive Bloom + ACES Filmic Tone Mapping */}
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={1.0} intensity={renderOpts.bloom ? 0.82 : 0.0} radius={0.5} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
