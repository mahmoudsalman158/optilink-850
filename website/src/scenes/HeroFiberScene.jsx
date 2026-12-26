import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line, Environment } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

/**
 * Interactive 3D Cutaway of Corning ClearCurve OM3 (50/125 um) Graded-Index MMF
 * - Real sinusoidal meridional ray trajectories in parabolic-index profile n(r)
 * - Chromatic dispersion wavepacket splitting (825 / 850 / 875 nm) in LED mode
 * - Smooth real-time Mouse-Tracking Parallax Tilt so the optical bench responds directly to cursor movement!
 */
function GradedIndexOpticalBench({ sourceMode = 'vcsel' }) {
  const isVcsel = sourceMode === 'vcsel';
  const groupRef = useRef();
  const packetsRef = useRef([]);

  const zStart = -3.4;
  const zEnd = 3.4;
  const fiberLen = zEnd - zStart;

  const rayCurves = useMemo(() => {
    const configs = isVcsel
      ? [
          { amp: 0.08, freq: 1.55, phase: 0.0, rot: 0.0, col: '#fb7185' },
          { amp: 0.13, freq: 1.55, phase: Math.PI / 2, rot: Math.PI / 3, col: '#f43f5e' },
          { amp: 0.11, freq: 1.55, phase: Math.PI, rot: (2 * Math.PI) / 3, col: '#fda4af' },
        ]
      : [
          { amp: 0.28, freq: 2.1, phase: 0.0, rot: 0.0, col: '#38bdf8' },
          { amp: 0.24, freq: 1.95, phase: 0.9, rot: Math.PI / 4, col: '#fb7185' },
          { amp: 0.30, freq: 1.80, phase: 1.9, rot: Math.PI / 2, col: '#f59e0b' },
          { amp: 0.27, freq: 2.25, phase: 2.8, rot: (3 * Math.PI) / 4, col: '#fbbf24' },
        ];

    return configs.map((c) => {
      const pts = [];
      const steps = 96;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = zStart + u * fiberLen;
        const r = c.amp * Math.sin(u * Math.PI * 2 * c.freq + c.phase);
        pts.push(new THREE.Vector3(x, r * Math.cos(c.rot), r * Math.sin(c.rot)));
      }
      return { ...c, pts };
    });
  }, [isVcsel]);

  const packets = useMemo(() => {
    if (isVcsel) {
      return [0, 0.22, 0.44, 0.66, 0.88].map((off) => ({
        offset: off, speed: 0.28, col: '#ff3b6b', yOff: 0, zOff: 0, stretchBase: 1.0, stretchGrow: 0.12
      }));
    }
    const out = [];
    [0.0, 0.36, 0.72].forEach((bitStart) => {
      out.push({ offset: bitStart, speed: 0.31, col: '#f59e0b', yOff: 0.08, zOff: 0.04, stretchBase: 1.2, stretchGrow: 1.4 });
      out.push({ offset: bitStart, speed: 0.27, col: '#fb7185', yOff: 0.0, zOff: 0.0, stretchBase: 1.2, stretchGrow: 1.5 });
      out.push({ offset: bitStart, speed: 0.23, col: '#38bdf8', yOff: -0.08, zOff: -0.04, stretchBase: 1.2, stretchGrow: 1.4 });
    });
    return out;
  }, [isVcsel]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // Subtle, silky mouse-interactive parallax tilt of the 3D optical bench!
    if (groupRef.current) {
      const targetRotY = state.pointer.x * 0.18;
      const targetRotX = -state.pointer.y * 0.10;
      groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * 0.06;
      groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * 0.06;
    }

    packets.forEach((pk, idx) => {
      const m = packetsRef.current[idx];
      if (!m) return;
      const u = (pk.offset + t * pk.speed) % 1.0;
      const x = zStart + u * fiberLen;
      const osc = Math.sin(u * Math.PI * 4) * (isVcsel ? 0.05 : 0.14);
      m.position.set(x, pk.yOff + osc, pk.zOff);
      m.scale.set(pk.stretchBase + u * pk.stretchGrow, 1, 1);
    });
  });

  return (
    <group ref={groupRef} position={[0, 0.05, 0]}>
      <mesh position={[0, -1.18, 0]}>
        <boxGeometry args={[9.4, 0.14, 2.4]} />
        <meshStandardMaterial color="#111a2e" metalness={0.7} roughness={0.4} />
      </mesh>

      {/* Left ST Transmitter */}
      <group position={[-4.0, 0, 0]}>
        <mesh position={[-0.45, -0.58, 0]}>
          <boxGeometry args={[0.42, 1.15, 0.85]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[-0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.42, 0.46, 0.85, 32]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.32, 0.32, 0.24, 28]} />
          <meshStandardMaterial color="#ca8a04" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.06, 20]} />
          <meshStandardMaterial
            color={isVcsel ? '#ff3b6b' : '#f59e0b'}
            emissive={isVcsel ? '#ff3b6b' : '#f59e0b'}
            emissiveIntensity={2.5}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Cutaway 125 um Cladding + 50 um Core */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.56, 0.56, fiberLen, 36, 1, true]} />
        <meshPhysicalMaterial color="#93c5fd" transparent opacity={0.14} roughness={0.1} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.33, 0.33, fiberLen, 32, 1, true]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.15} roughness={0.2} side={THREE.DoubleSide} />
      </mesh>

      {[zStart, 0, zEnd].map((xp, idx) => (
        <group key={idx} position={[xp, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <torusGeometry args={[0.56, 0.015, 10, 36]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.33, 0.012, 10, 32]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.85} />
          </mesh>
        </group>
      ))}

      {rayCurves.map((rc, idx) => (
        <Line key={`${sourceMode}-${idx}`} points={rc.pts} color={rc.col} lineWidth={isVcsel ? 2.1 : 1.8} transparent opacity={0.88} />
      ))}

      {packets.map((pk, idx) => (
        <mesh key={`${sourceMode}-pk-${idx}`} ref={(el) => (packetsRef.current[idx] = el)}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#ffffff" emissive={pk.col} emissiveIntensity={2.8} toneMapped={false} />
        </mesh>
      ))}

      {/* Right OPF432 PIN + OPA857 Receiver */}
      <group position={[4.0, 0, 0]}>
        <mesh position={[0.45, -0.58, 0]}>
          <boxGeometry args={[0.42, 1.15, 0.85]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.42, 0.46, 0.85, 32]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[-0.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.32, 0.32, 0.24, 28]} />
          <meshStandardMaterial color="#0284c7" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[-0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.06, 20]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.9} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export default function HeroFiberScene({ sourceMode = 'vcsel' }) {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0.35, 1.3, 7.5], fov: 36 }} dpr={[1, 1.75]}>
        <color attach="background" args={['#060a14']} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 7, 6]} intensity={1.35} color="#f8fafc" />
        <pointLight position={[-4, 1.5, 2.5]} intensity={1.5} color={sourceMode === 'vcsel' ? '#fb7185' : '#fbbf24'} />
        <pointLight position={[4, 1.5, 2.5]} intensity={1.5} color="#38bdf8" />

        <GradedIndexOpticalBench sourceMode={sourceMode} />

        <OrbitControls enablePan={false} minDistance={4.8} maxDistance={11.5} maxPolarAngle={Math.PI / 1.95} />
        <Environment preset="studio" />
        <EffectComposer>
          <Bloom luminanceThreshold={1.15} mipmapBlur intensity={0.75} radius={0.45} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
