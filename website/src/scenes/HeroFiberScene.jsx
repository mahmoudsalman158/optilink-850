import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line, Environment } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

/**
 * Physically inspired 3D cutaway of a 50/125 um Graded-Index Corning OM3 Fiber
 * showing real sinusoidal meridional ray trajectories (parabolic index profile n(r))
 * AND chromatic dispersion wavelength splitting (825 / 850 / 875 nm group-velocity spread)
 * for LED vs. tight coherent paraxial propagation for VCSEL.
 */
function GradedIndexOpticalBench({ sourceMode = 'vcsel' }) {
  const isVcsel = sourceMode === 'vcsel';
  const groupRef = useRef();
  const packetsRef = useRef([]);

  const zStart = -3.4;
  const zEnd = 3.4;
  const fiberLen = zEnd - zStart;

  // Build sinusoidal graded-index meridional ray curves: y(z) = A * sin(k*z + phi)
  const rayCurves = useMemo(() => {
    const configs = isVcsel
      ? [
          // Restricted VCSEL launch: tight low-order modes near core axis (EMB = 2000 MHz*km)
          { amp: 0.08, freq: 1.55, phase: 0.0, rot: 0.0, col: '#fb7185' },
          { amp: 0.13, freq: 1.55, phase: Math.PI / 2, rot: Math.PI / 3, col: '#e11d48' },
          { amp: 0.11, freq: 1.55, phase: Math.PI, rot: (2 * Math.PI) / 3, col: '#fda4af' },
        ]
      : [
          // Overfilled LED launch: steep high-order modes + 3 spectral bands (825/850/875 nm)
          { amp: 0.28, freq: 2.1, phase: 0.0, rot: 0.0, col: '#38bdf8' },      // 825 nm (blue-shifted)
          { amp: 0.24, freq: 1.95, phase: 0.9, rot: Math.PI / 4, col: '#fb7185' }, // 850 nm (center)
          { amp: 0.30, freq: 1.80, phase: 1.9, rot: Math.PI / 2, col: '#f59e0b' }, // 875 nm (red-shifted)
          { amp: 0.27, freq: 2.25, phase: 2.8, rot: (3 * Math.PI) / 4, col: '#fbbf24' },
        ];

    return configs.map((c) => {
      const pts = [];
      const steps = 96;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = zStart + u * fiberLen;
        const r = c.amp * Math.sin(u * Math.PI * 2 * c.freq + c.phase);
        const y = r * Math.cos(c.rot);
        const z = r * Math.sin(c.rot);
        pts.push(new THREE.Vector3(x, y, z));
      }
      return { ...c, pts };
    });
  }, [isVcsel]);

  // Traveling wavepackets demonstrating Chromatic Dispersion (D = -97.8 ps/(nm*km))
  // In normal dispersion at 850 nm, longer wavelengths (875 nm) travel FASTER than shorter (825 nm)!
  const packets = useMemo(() => {
    if (isVcsel) {
      // Single narrow-linewidth bit train (Δλ = 0.6 nm -> negligible walk-off)
      return [0, 0.22, 0.44, 0.66, 0.88].map((off) => ({
        offset: off,
        speed: 0.28,
        col: '#ff3b6b',
        yOff: 0,
        zOff: 0,
        stretchBase: 1.0,
        stretchGrow: 0.12
      }));
    }
    // LED: each launched bit splits into 3 spectral components traveling at different group velocities!
    const out = [];
    [0.0, 0.36, 0.72].forEach((bitStart) => {
      out.push({ offset: bitStart, speed: 0.31, col: '#f59e0b', yOff: 0.08, zOff: 0.04, stretchBase: 1.2, stretchGrow: 1.4 }); // 875 nm faster
      out.push({ offset: bitStart, speed: 0.27, col: '#fb7185', yOff: 0.0, zOff: 0.0, stretchBase: 1.2, stretchGrow: 1.5 });    // 850 nm center
      out.push({ offset: bitStart, speed: 0.23, col: '#38bdf8', yOff: -0.08, zOff: -0.04, stretchBase: 1.2, stretchGrow: 1.4 }); // 825 nm slower
    });
    return out;
  }, [isVcsel]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    packets.forEach((pk, idx) => {
      const m = packetsRef.current[idx];
      if (!m) return;
      const u = (pk.offset + t * pk.speed) % 1.0;
      const x = zStart + u * fiberLen;
      const osc = Math.sin(u * Math.PI * 4) * (isVcsel ? 0.05 : 0.14);
      m.position.set(x, pk.yOff + osc, pk.zOff);
      const sx = pk.stretchBase + u * pk.stretchGrow;
      m.scale.set(sx, 1, 1);
    });
  });

  return (
    <group ref={groupRef} position={[0, 0.05, 0]}>
      {/* Optical Breadboard Base Rail */}
      <mesh position={[0, -1.18, 0]}>
        <boxGeometry args={[9.4, 0.14, 2.4]} />
        <meshStandardMaterial color="#162033" metalness={0.65} roughness={0.45} />
      </mesh>

      {/* Left: Machined ST Transmitter Sub-Assembly (OPV314YAT VCSEL / OPF372A LED) */}
      <group position={[-4.0, 0, 0]}>
        <mesh position={[-0.45, -0.58, 0]}>
          <boxGeometry args={[0.42, 1.15, 0.85]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[-0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.42, 0.46, 0.85, 32]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Brass alignment collar */}
        <mesh position={[0.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.32, 0.32, 0.24, 28]} />
          <meshStandardMaterial color="#ca8a04" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Optical Aperture */}
        <mesh position={[0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.06, 20]} />
          <meshStandardMaterial
            color={isVcsel ? '#ff3b6b' : '#f59e0b'}
            emissive={isVcsel ? '#ff3b6b' : '#f59e0b'}
            emissiveIntensity={2.4}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Cutaway 125 um Silica Cladding Cylinder (open front half-shell look via transparency) */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.56, 0.56, fiberLen, 36, 1, true]} />
        <meshPhysicalMaterial
          color="#93c5fd"
          transparent
          opacity={0.14}
          roughness={0.1}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner 50 um Parabolic Graded-Index Core Boundary */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.33, 0.33, fiberLen, 32, 1, true]} />
        <meshStandardMaterial
          color="#38bdf8"
          transparent
          opacity={0.14}
          roughness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Reference Core/Cladding End Rings */}
      {[zStart, 0, zEnd].map((xp, idx) => (
        <group key={idx} position={[xp, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <torusGeometry args={[0.56, 0.015, 10, 36]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.33, 0.012, 10, 32]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}

      {/* Graded-Index Sinusoidal Ray Trajectories */}
      {rayCurves.map((rc, idx) => (
        <Line
          key={`${sourceMode}-${idx}`}
          points={rc.pts}
          color={rc.col}
          lineWidth={isVcsel ? 2.0 : 1.7}
          transparent
          opacity={0.85}
        />
      ))}

      {/* Animated Wavepackets (Coherent In-Phase VCSEL vs. Chromatic-Split LED!) */}
      {packets.map((pk, idx) => (
        <mesh key={`${sourceMode}-pk-${idx}`} ref={(el) => (packetsRef.current[idx] = el)}>
          <sphereGeometry args={[0.078, 16, 16]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={pk.col}
            emissiveIntensity={2.8}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Right: OPF432 Si PIN Photodiode + TI OPA857 TIA Receiver Block */}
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
          <meshStandardMaterial color="#0e7490" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[-0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.06, 20]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export default function HeroFiberScene({ sourceMode = 'vcsel' }) {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0.4, 1.35, 7.6], fov: 36 }} dpr={[1, 1.75]}>
        <color attach="background" args={['#0b1220']} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 7, 6]} intensity={1.3} color="#f8fafc" />
        <pointLight position={[-4, 1.5, 2.5]} intensity={1.4} color={sourceMode === 'vcsel' ? '#fb7185' : '#fbbf24'} />
        <pointLight position={[4, 1.5, 2.5]} intensity={1.4} color="#38bdf8" />

        <GradedIndexOpticalBench sourceMode={sourceMode} />

        <OrbitControls enablePan={false} minDistance={4.8} maxDistance={11.5} maxPolarAngle={Math.PI / 1.95} />
        <Environment preset="studio" />
        <EffectComposer>
          <Bloom luminanceThreshold={1.2} mipmapBlur intensity={0.7} radius={0.45} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
