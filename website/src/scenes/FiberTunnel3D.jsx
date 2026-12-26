import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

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
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    // vUv.x = longitudinal progress along 1.0 km fiber (0 -> 1)
    // vUv.y = circumference angle around core wall (0 -> 1)
    float zCoord = vUv.x;
    float theta = vUv.y;

    // Deep obsidian silica glass base
    vec3 baseCol = vec3(0.015, 0.032, 0.068);

    // Crisp parabolic refractive-index depth rings along fiber
    float ringWave = abs(fract(zCoord * 68.0) - 0.5);
    float fineRings = smoothstep(0.035, 0.0, ringWave) * 0.48;

    // Crisp longitudinal waveguide mode ribs around circumference
    float ribWave = abs(fract(theta * 16.0) - 0.5);
    float longRibs = smoothstep(0.032, 0.0, ribWave) * 0.34;

    // Subtle hexagonal/optical cladding shimmer
    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPos))), 2.2);
    vec3 glassRim = vec3(0.08, 0.42, 0.72) * fresnel * 0.55;

    // Coherent VCSEL 850 nm data pulse rings vs. LED Chromatic Split (875 / 850 / 825 nm)
    float vcselPulse = pow(max(0.0, sin(zCoord * 95.0 - uTime * 5.2)), 10.0);
    vec3 vcselGlow = vec3(0.96, 0.22, 0.38) * vcselPulse * 0.95;

    // In normal dispersion (D = -97.8 ps/nm*km), longer wavelengths outrun shorter ones as z grows
    float walk = zCoord * 12.0;
    float p875 = pow(max(0.0, sin(zCoord * 65.0 - uTime * 4.8 + walk * 0.55)), 6.0);
    float p850 = pow(max(0.0, sin(zCoord * 65.0 - uTime * 4.4)), 6.0);
    float p825 = pow(max(0.0, sin(zCoord * 65.0 - uTime * 4.0 - walk * 0.55)), 6.0);
    vec3 ledGlow = (vec3(0.98, 0.64, 0.12) * p875 + vec3(0.95, 0.24, 0.40) * p850 + vec3(0.18, 0.76, 0.98) * p825) * 0.72;

    vec3 pulseCol = mix(vcselGlow, ledGlow, uIsLed);
    vec3 structureCol = vec3(0.16, 0.68, 0.94) * (fineRings + longRibs);

    // Distance atmospheric attenuation fog inside the tube
    float dist = length(vViewPos);
    float fogFactor = exp(-dist * 0.036);

    vec3 col = baseCol + structureCol + glassRim + pulseCol;
    col = mix(vec3(0.015, 0.025, 0.055), col, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

function buildFiberCurve() {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0, 4),
      new THREE.Vector3(0, 0, -24),
      new THREE.Vector3(9.5, 3.8, -56),
      new THREE.Vector3(-8.5, 5.2, -92),
      new THREE.Vector3(-5.0, -4.5, -126),
      new THREE.Vector3(4.5, -1.2, -158),
      new THREE.Vector3(0, 0, -186),
    ],
    false,
    'catmullrom',
    0.55
  );
}

/**
 * 3D Optical Tunnel Rig:
 * Camera glides smoothly through the winding 50 um graded-index core driven by scrollProgressRef (0..1)
 */
function OpticalTunnelRig({ scrollProgressRef, sourceMode }) {
  const { camera } = useThree();
  const isLed = sourceMode === 'led';
  const smoothTRef = useRef(0.015);
  const pulseRefs = useRef([]);

  const curve = useMemo(() => buildFiberCurve(), []);
  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 280, 3.65, 40, false), [curve]);

  const shaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uIsLed: { value: 0 },
        },
        vertexShader: TUNNEL_VERT,
        fragmentShader: TUNNEL_FRAG,
        side: THREE.BackSide,
      }),
    []
  );

  // Landmarks placed accurately along spline tangents
  const landmarks = useMemo(() => {
    const fracs = [0.045, 0.18, 0.34, 0.50, 0.66, 0.82, 0.94];
    return fracs.map((t, idx) => {
      const pos = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      return { t, pos, quat, idx };
    });
  }, [curve]);

  // Glowing 3D photon pulses traveling forward through the winding core
  const photons = useMemo(() => {
    const list = [];
    for (let i = 0; i < 30; i++) {
      const band = i % 3; // 0 = 875 nm amber, 1 = 850 nm ruby, 2 = 825 nm cyan
      list.push({
        baseT: (i / 30),
        band,
        radial: 0.32 + (i % 5) * 0.22,
        angleOff: (i * 2.39996),
      });
    }
    return list;
  }, []);

  // Detector target positioned at tunnel exit (t = 0.985)
  const detectorTransform = useMemo(() => {
    const pos = curve.getPointAt(0.985);
    const tan = curve.getTangentAt(0.985).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
    return { pos, quat };
  }, [curve]);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
      shaderMat.dispose();
    };
  }, [tubeGeo, shaderMat]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
  const tmpTan = useMemo(() => new THREE.Vector3(), []);
  const tmpRight = useMemo(() => new THREE.Vector3(), []);
  const tmpUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tmpBitPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const elapsed = state.clock.getElapsedTime();
    shaderMat.uniforms.uTime.value = elapsed;
    shaderMat.uniforms.uIsLed.value += ((isLed ? 1 : 0) - shaderMat.uniforms.uIsLed.value) * Math.min(1, delta * 5);

    // Map scroll progress (0..1) cleanly into safe camera path [0.012 .. 0.915]
    const rawTarget = 0.012 + Math.max(0, Math.min(1, scrollProgressRef.current)) * 0.903;
    smoothTRef.current += (rawTarget - smoothTRef.current) * Math.min(1, delta * 6.5);
    const tCam = smoothTRef.current;

    curve.getPointAt(tCam, tmpPos);
    curve.getPointAt(Math.min(0.992, tCam + 0.032), tmpLook);
    curve.getTangentAt(tCam, tmpTan).normalize();
    tmpRight.crossVectors(tmpTan, tmpUp).normalize();

    // Subtle organic mouse look-around banking inside the core
    const mx = state.pointer.x;
    const my = state.pointer.y;
    camera.position.copy(tmpPos).addScaledVector(tmpRight, mx * 0.65);
    camera.position.y += my * 0.45;

    tmpLook.addScaledVector(tmpRight, mx * 1.15);
    tmpLook.y += my * 0.7;
    camera.lookAt(tmpLook);

    // Animate 3D photon pulses along exact spline curve
    photons.forEach((p, idx) => {
      const m = pulseRefs.current[idx];
      if (!m) return;
      const bandSpeed = isLed ? (p.band === 0 ? 0.095 : p.band === 1 ? 0.082 : 0.069) : 0.085;
      const pt = (p.baseT + elapsed * bandSpeed) % 0.975;
      curve.getPointAt(pt, tmpBitPos);
      const rad = isLed ? p.radial * 1.65 : p.radial * 0.55;
      const swirl = pt * 18.0 + p.angleOff;
      m.position.set(
        tmpBitPos.x + Math.cos(swirl) * rad,
        tmpBitPos.y + Math.sin(swirl) * rad,
        tmpBitPos.z
      );
      const stretch = isLed ? 1.5 + pt * 1.8 : 1.0;
      m.scale.set(1, 1, stretch);
    });
  });

  return (
    <>
      {/* Main Winding 50/125 um Graded-Index Silica Core Tunnel */}
      <mesh geometry={tubeGeo} material={shaderMat} />

      {/* Physical ST Ferrule Entry Portal & Calibrated Core/Cladding Depth Rings */}
      {landmarks.map((lm) => {
        const isEntry = lm.idx === 0;
        const isExit = lm.idx === landmarks.length - 1;
        return (
          <group key={lm.idx} position={lm.pos} quaternion={lm.quat}>
            {/* Outer Cladding Calibration Ring */}
            <mesh>
              <torusGeometry args={[3.46, isEntry ? 0.075 : 0.04, 24, 64]} />
              <meshStandardMaterial
                color={isEntry ? '#d4a017' : isExit ? '#10b981' : '#38bdf8'}
                emissive={isEntry ? '#b45309' : isExit ? '#10b981' : '#0284c7'}
                emissiveIntensity={isEntry ? 0.45 : isExit ? 1.2 : 0.75}
                metalness={0.9}
                roughness={0.18}
              />
            </mesh>
            {/* Inner 50 um Core Aperture Accent */}
            <mesh>
              <torusGeometry args={[2.35, 0.025, 12, 40]} />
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

      {/* Glowing 3D Traveling Optical Photon Pulses */}
      {photons.map((p, idx) => {
        const col = isLed
          ? (p.band === 0 ? '#f59e0b' : p.band === 1 ? '#f43f5e' : '#38bdf8')
          : '#ff3b6b';
        return (
          <mesh key={idx} ref={(el) => (pulseRefs.current[idx] = el)}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color="#ffffff" emissive={col} emissiveIntensity={3.0} toneMapped={false} />
          </mesh>
        );
      })}

      {/* OPF432 Silicon PIN Photodiode Receiver Face at z = 1.00 km */}
      <group position={detectorTransform.pos} quaternion={detectorTransform.quat}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[2.1, 2.1, 0.25, 8]} />
          <meshStandardMaterial color="#064e3b" emissive="#10b981" emissiveIntensity={1.6} metalness={0.6} roughness={0.2} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[2.45, 0.09, 14, 32]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
    </>
  );
}

export default function FiberTunnel3D({ scrollProgressRef, sourceMode = 'vcsel' }) {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        camera={{ fov: 62, near: 0.1, far: 140, position: [0, 0, 4] }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#040710']} />
        <ambientLight intensity={0.45} />
        <pointLight position={[0, 0, 6]} intensity={2.0} color="#38bdf8" />
        <OpticalTunnelRig scrollProgressRef={scrollProgressRef} sourceMode={sourceMode} />
        <EffectComposer>
          <Bloom luminanceThreshold={1.0} mipmapBlur intensity={0.75} radius={0.45} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
