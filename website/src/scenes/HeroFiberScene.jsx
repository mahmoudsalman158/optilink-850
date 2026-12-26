import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line, Environment, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

/**
 * Full-Bleed 3D Cutaway of Corning ClearCurve OM3 (50/125 um) Graded-Index MMF:
 * - Sinusoidal meridional ray trajectories in parabolic-index profile n(r)
 * - Chromatic dispersion wavepacket splitting (825 / 850 / 875 nm) in LED mode
 * - Live gliding 3D Optical Z-Probe Scanner Ring controlled by the Hero z-slider (0.00 -> 1.00 km)
 * - Smooth real-time mouse-tracking parallax camera/bench tilt
 */
function GradedIndexOpticalBench({ sourceMode = 'vcsel', probeZ = 0.5 }) {
  const isVcsel = sourceMode === 'vcsel';
  const groupRef = useRef();
  const probeRef = useRef();
  const packetsRef = useRef([]);

  const zStart = -3.8;
  const zEnd = 3.8;
  const fiberLen = zEnd - zStart;

  const rayCurves = useMemo(() => {
    const configs = isVcsel
      ? [
          { amp: 0.08, freq: 1.65, phase: 0.0, rot: 0.0, col: '#fb7185' },
          { amp: 0.13, freq: 1.65, phase: Math.PI / 2, rot: Math.PI / 3, col: '#f43f5e' },
          { amp: 0.11, freq: 1.65, phase: Math.PI, rot: (2 * Math.PI) / 3, col: '#fda4af' },
        ]
      : [
          { amp: 0.29, freq: 2.2, phase: 0.0, rot: 0.0, col: '#38bdf8' },
          { amp: 0.24, freq: 2.0, phase: 0.9, rot: Math.PI / 4, col: '#fb7185' },
          { amp: 0.31, freq: 1.85, phase: 1.9, rot: Math.PI / 2, col: '#f59e0b' },
          { amp: 0.27, freq: 2.3, phase: 2.8, rot: (3 * Math.PI) / 4, col: '#fbbf24' },
        ];

    return configs.map((c) => {
      const pts = [];
      const steps = 110;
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
      return [0, 0.20, 0.40, 0.60, 0.80].map((off) => ({
        offset: off, speed: 0.27, col: '#ff3b6b', yOff: 0, zOff: 0, stretchBase: 1.0, stretchGrow: 0.12
      }));
    }
    const out = [];
    [0.0, 0.34, 0.68].forEach((bitStart) => {
      out.push({ offset: bitStart, speed: 0.31, col: '#f59e0b', yOff: 0.09, zOff: 0.04, stretchBase: 1.2, stretchGrow: 1.45 });
      out.push({ offset: bitStart, speed: 0.27, col: '#fb7185', yOff: 0.0, zOff: 0.0, stretchBase: 1.2, stretchGrow: 1.55 });
      out.push({ offset: bitStart, speed: 0.23, col: '#38bdf8', yOff: -0.09, zOff: -0.04, stretchBase: 1.2, stretchGrow: 1.45 });
    });
    return out;
  }, [isVcsel]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      const targetRotY = state.pointer.x * 0.16;
      const targetRotX = -state.pointer.y * 0.09;
      groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * 0.055;
      groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * 0.055;
    }

    // Smoothly glide 3D z-probe ring along fiber core
    if (probeRef.current) {
      const targetX = zStart + probeZ * fiberLen;
      probeRef.current.position.x += (targetX - probeRef.current.position.x) * 0.14;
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
    <group ref={groupRef} position={[0, -0.68, 0]}>
      {/* Machined Anodized Optical Table Rail */}
      <mesh position={[0, -1.22, 0]}>
        <boxGeometry args={[10.8, 0.14, 2.6]} />
        <meshStandardMaterial color="#0d1628" metalness={0.78} roughness={0.38} />
      </mesh>

      {/* Left ST Transmitter Sub-Assembly */}
      <group position={[-4.45, 0, 0]}>
        <mesh position={[-0.45, -0.60, 0]}>
          <boxGeometry args={[0.44, 1.18, 0.90]} />
          <meshStandardMaterial color="#162135" metalness={0.75} roughness={0.32} />
        </mesh>
        <mesh position={[-0.20, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.44, 0.48, 0.88, 36]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[0.28, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.33, 0.33, 0.26, 30]} />
          <meshStandardMaterial color="#ca8a04" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.15, 0.15, 0.06, 20]} />
          <meshStandardMaterial
            color={isVcsel ? '#ff3b6b' : '#f59e0b'}
            emissive={isVcsel ? '#ff3b6b' : '#f59e0b'}
            emissiveIntensity={2.7}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Cutaway 125 um Cladding + 50 um Parabolic Core */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.58, 0.58, fiberLen, 40, 1, true]} />
        <meshPhysicalMaterial color="#93c5fd" transparent opacity={0.13} roughness={0.08} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.34, 0.34, fiberLen, 36, 1, true]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.14} roughness={0.18} side={THREE.DoubleSide} />
      </mesh>

      {/* Fiber Distance Calibration Rings */}
      {[zStart, zEnd].map((xp, idx) => (
        <group key={idx} position={[xp, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <torusGeometry args={[0.58, 0.015, 10, 36]} />
            <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.34, 0.012, 10, 32]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.85} />
          </mesh>
        </group>
      ))}

      {/* Interactive Gliding 3D Z-Probe Scanner Ring */}
      <group ref={probeRef} position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <torusGeometry args={[0.66, 0.022, 14, 48]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.0} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.38, 0.012, 12, 36]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      </group>

      {rayCurves.map((rc, idx) => (
        <Line key={`${sourceMode}-${idx}`} points={rc.pts} color={rc.col} lineWidth={isVcsel ? 2.2 : 1.9} transparent opacity={0.9} />
      ))}

      {packets.map((pk, idx) => (
        <mesh key={`${sourceMode}-pk-${idx}`} ref={(el) => (packetsRef.current[idx] = el)}>
          <sphereGeometry args={[0.082, 16, 16]} />
          <meshStandardMaterial color="#ffffff" emissive={pk.col} emissiveIntensity={2.9} toneMapped={false} />
        </mesh>
      ))}

      {/* Right OPF432 PIN + OPA857 Receiver */}
      <group position={[4.45, 0, 0]}>
        <mesh position={[0.45, -0.60, 0]}>
          <boxGeometry args={[0.44, 1.18, 0.90]} />
          <meshStandardMaterial color="#162135" metalness={0.75} roughness={0.32} />
        </mesh>
        <mesh position={[0.20, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.44, 0.48, 0.88, 36]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[-0.28, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.33, 0.33, 0.26, 30]} />
          <meshStandardMaterial color="#0284c7" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[-0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.06, 20]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={2.0} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export default function HeroFiberScene({ sourceMode = 'vcsel', probeZ = 0.5 }) {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0.3, 1.15, 7.6], fov: 36 }} dpr={[1, 1.75]}>
        <color attach="background" args={['#050811']} />
        <fog attach="fog" args={['#050811', 12, 24]} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 7, 6]} intensity={1.4} color="#f8fafc" />
        <pointLight position={[-4.5, 1.6, 2.6]} intensity={1.7} color={sourceMode === 'vcsel' ? '#fb7185' : '#fbbf24'} />
        <pointLight position={[4.5, 1.6, 2.6]} intensity={1.6} color="#38bdf8" />

        <Sparkles count={42} scale={[12, 4.5, 4]} size={1.6} speed={0.25} opacity={0.35} color="#7dd3fc" />
        <GradedIndexOpticalBench sourceMode={sourceMode} probeZ={probeZ} />

        <OrbitControls enablePan={false} enableZoom={false} maxPolarAngle={Math.PI / 1.95} minPolarAngle={Math.PI / 4} />
        <Environment preset="studio" />
        <EffectComposer>
          <Bloom luminanceThreshold={1.1} mipmapBlur intensity={0.8} radius={0.48} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
