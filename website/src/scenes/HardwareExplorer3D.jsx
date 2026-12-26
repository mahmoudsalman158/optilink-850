import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Environment } from '@react-three/drei';
import { soundEngine } from '../audio/soundEngine';

export const HARDWARE_MODULES = [
  {
    id: 'driver',
    pos: [-4.4, 0, 0],
    color: '#2563eb',
    nameEn: 'Laser / LED Current Driver',
    nameAr: 'دائرة قيادة الليزر / الـ LED',
    part: 'Microchip SY88922V (Design B)  |  ADI MAX3967A (Design A)',
    price: '$16.50 / $10.13 USD',
    rows: [
      ['Data Rate Rating', '2.5 Gbps (SY88922V) / 270 Mbps (MAX3967A)'],
      ['Operating Drive', 'I_bias = 3.2 mA (> max I_th 3.0 mA), I_mod = 7.6 mA'],
      ['Transition Time', 't_r = 74 ps (20–80%) ≈ 110 ps (10–90%)'],
      ['Supply Rail', '+3.3 V single supply (low dissipation)']
    ],
    whyEn: 'Pre-biasing slightly above maximum threshold eliminates carrier turn-on delay jitter while preserving a 10 dB extinction ratio.',
    whyAr: 'التحيز المسبق أعلى بقليل من أقصى تيار عتبة يلغي تأخر التشغيل (Turn-on Delay) ويحافظ على Extinction Ratio = 10 dB.'
  },
  {
    id: 'vcsel',
    pos: [-2.6, 0, 0],
    color: '#c81e4b',
    nameEn: '850 nm Optical Transmitter',
    nameAr: 'المرسل الضوئي 850 nm',
    part: 'TT Electronics OPV314YAT (VCSEL) vs. OPF372A (LED)',
    price: '$38.00 / $22.00 USD',
    rows: [
      ['Coupled Power (50/125 µm)', '≥ 600 µW avg (−2.22 dBm) vs. LED 14.96 µW (−18.25 dBm)'],
      ['Spectral Width (Δλ)', '0.60 nm RMS (VCSEL) vs. 50 nm FWHM (LED)'],
      ['Rise Time (10%–90%)', '133 ps (VCSEL) vs. 6.0 ns (LED)'],
      ['Package & Safety', 'ST receptacle + monitor PD (APC) · IEC Class 1 eye-safe']
    ],
    whyEn: 'Couples +16 dB more power at 1/7th the drive current and cuts fiber chromatic dispersion from 4.89 ns down to 0.059 ns.',
    whyAr: 'يحقن قدرة أعلى بـ 16 dB بتيار أقل 7 مرات ويخفض التشتت اللوني في 1 كم من 4.89 ns إلى 0.059 ns فقط.'
  },
  {
    id: 'connector',
    pos: [-0.9, 0, 0],
    color: '#0e7490',
    nameEn: 'ST Connectors & Splices',
    nameAr: 'موصلات ST واللحامات البصرية',
    part: 'Amphenol ST-MM-50-C Ceramic Ferrule + 2× Fusion Splices',
    price: '$4.50 USD each',
    rows: [
      ['Connector Loss', '2 × 0.50 dB (conservative field-mated ST pairs) = 1.00 dB'],
      ['Splice Loss', '2 × 0.15 dB (patch-panel fusion pigtails) = 0.30 dB'],
      ['Aging Allowance', '2.00 dB (lifetime drift, temp, alignment buffer)'],
      ['Mechanical Interface', 'Direct bayonet mate to OPV314YAT & OPF432 ST ports']
    ],
    whyEn: 'Eliminates custom optical bench alignment while budgeting realistic end-of-life connector and temperature losses.',
    whyAr: 'توافق ميكانيكي مباشر مع منافذ الـ ST في المرسل والمستقبل مع هامش واقعي للتقادم والحرارة 2.0 dB.'
  },
  {
    id: 'fiber',
    pos: [0.9, 0, 0],
    color: '#0284c7',
    nameEn: '1.0 km Graded-Index MMF',
    nameAr: 'كابل الألياف الضوئية OM3 (1 كم)',
    part: 'Corning ClearCurve® OM3 (50/125 µm, NA = 0.200)',
    price: '$240.00 USD (1 km bulk)',
    rows: [
      ['Attenuation @ 850 nm', '≤ 2.30 dB/km (2.30 dB total across L = 1.0 km)'],
      ['Modal Bandwidth', 'EMB ≥ 2,000 MHz·km (VCSEL) | OFL ≥ 1,500 MHz·km (LED)'],
      ['Chromatic Dispersion', 'D(850 nm) = −97.78 ps/(nm·km) (λ₀ = 1305 nm)'],
      ['Bend Performance', 'ClearCurve trench-assisted low macrobending loss']
    ],
    whyEn: 'Provides 10× higher modal bandwidth than legacy OM1 (200 MHz·km) and matches the 50/125 µm test core of Tx & Rx.',
    whyAr: 'يوفر باندويدث مودال أعلى 10 مرات من OM1 القديم (200 MHz·km) ومطابق لقلب 50/125 µm في الداتاشيت.'
  },
  {
    id: 'pin',
    pos: [2.7, 0, 0],
    color: '#059669',
    nameEn: 'Silicon PIN Photodiode',
    nameAr: 'الكاشف الضوئي Si PIN',
    part: 'TT Electronics OPF432 (ST Receptacle), BPW34 Rejected',
    price: '$32.00 USD',
    rows: [
      ['Responsivity @ 850 nm', 'R = 0.55 A/W typ. (Quantum Efficiency η = 80.2%)'],
      ['Junction Capacitance', 'C_T = 1.5 pF @ V_R = 5 V (matches OPA857 test spec)'],
      ['Speed / Dark Current', 't_r = 2.0 ns (175 MHz)  |  I_d = 0.1 nA @ 25 °C'],
      ['Rejected Alternative', 'BPW34 (40 to 70 pF, t_r > 20 ns, BW < 15 MHz, fails 100 Mbps)']
    ],
    whyEn: 'Low 1.5 pF capacitance directly matches TI OPA857 closed-loop bandwidth ratings while delivering high 850 nm responsivity.',
    whyAr: 'سعته المنخفضة 1.5 pF مطابقة لمواصفات OPA857 بعكس BPW34 (سعة 40–70 pF) الذي يفشل تماماً عند 100 Mbps.'
  },
  {
    id: 'tia',
    pos: [4.4, 0, 0],
    color: '#d97706',
    nameEn: 'TIA, Bessel LPF & Decision',
    nameAr: 'مكبر TIA وفلتر Bessel والقرار',
    part: 'TI OPA857 (5/20 kΩ) + ADI MAX3969 + TI TLV3501',
    price: '$15.10 USD combined',
    rows: [
      ['Selectable TIA Gain', '5 kΩ (125 MHz, Design B) / 20 kΩ (105 MHz, Design A)'],
      ['Input Noise Calibration', '15 nA_rms / 135 MHz @ 20 kΩ → 0.916 pA/√Hz excess'],
      ['Overload Protection', '5 kΩ keeps V₁ = 826 mV < 1.50 V (20 kΩ clips at −11.25 dBm)'],
      ['Post-Filter & Recovery', '75 MHz 4th-order Bessel LPF + MAX3969 LA + TLV3501']
    ],
    whyEn: 'Selecting 5 kΩ mode prevents hard clipping at −7.82 dBm while keeping −36.53 dBm sensitivity (+28.71 dB margin).',
    whyAr: 'اختيار مقاومة 5 kΩ يمنع تشبع المكبر عند -7.82 dBm ويحافظ على حساسية -36.53 dBm وهامش +28.71 dB.'
  }
];

function BenchItem({ mod, selected, onSelect }) {
  const ref = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (!ref.current) return;
    const ty = selected ? 0.24 : hovered ? 0.12 : 0;
    ref.current.position.y += (ty - ref.current.position.y) * 0.14;
  });

  const body = () => {
    if (mod.id === 'vcsel' || mod.id === 'pin') {
      return (
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.35, 0.39, 0.92, 28]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.06, 20]} />
            <meshStandardMaterial color={mod.color} emissive={mod.color} emissiveIntensity={1.6} />
          </mesh>
        </group>
      );
    }
    if (mod.id === 'fiber') {
      return (
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.25, 0.25, 1.32, 28]} />
            <meshPhysicalMaterial color="#7dd3fc" transparent opacity={0.34} roughness={0.1} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.08, 0.08, 1.35, 20]} />
            <meshStandardMaterial color="#e11d48" emissive="#e11d48" emissiveIntensity={1.3} />
          </mesh>
        </group>
      );
    }
    if (mod.id === 'connector') {
      return (
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.30, 0.30, 0.72, 24]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.32, 0.035, 12, 24]} />
            <meshStandardMaterial color="#0e7490" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      );
    }
    return (
      <group>
        <mesh>
          <boxGeometry args={[0.92, 0.16, 1.04]} />
          <meshStandardMaterial color="#134e4a" metalness={0.35} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.46, 0.12, 0.46]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.35} />
        </mesh>
      </group>
    );
  };

  return (
    <group
      ref={ref}
      position={mod.pos}
      onClick={(e) => { e.stopPropagation(); soundEngine.playClick(); onSelect(mod); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
    >
      {body()}
      <mesh position={[0, -0.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, selected ? 0.58 : 0.50, 32]} />
        <meshStandardMaterial color={mod.color} emissive={mod.color} emissiveIntensity={selected ? 1.5 : 0.3} side={2} />
      </mesh>
      <Html position={[0, -0.92, 0]} center distanceFactor={11}>
        <div style={{
          padding: '2px 7px', borderRadius: 4,
          background: selected ? mod.color : 'rgba(11,18,32,0.88)',
          color: '#fff', fontSize: '9.5px', fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700, border: `1px solid ${mod.color}`, pointerEvents: 'none', whiteSpace: 'nowrap'
        }}>
          {mod.id.toUpperCase()}
        </div>
      </Html>
    </group>
  );
}

export default function HardwareExplorer3D({ lang, t }) {
  const [selected, setSelected] = useState(HARDWARE_MODULES[1]);

  return (
    <section id="explorer">
      <div className="container">
        <div className="section-header">
          <div className="section-index">{t.sections.explorerIdx}</div>
          <h2 className="section-title">{t.sections.explorerTitle}</h2>
          <p className="section-subtitle">{t.sections.explorerSub}</p>
        </div>

        <div className="lab-card" style={{ overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1.05fr)' }} className="exp-grid">
            {/* Dark Precision 3D Optical Bench */}
            <div style={{ background: '#0b1220', position: 'relative', minHeight: 420, display: 'flex', flexDirection: 'column' }}>
              <div className="instrument-bar">
                <span>OPTICAL BENCH · 3D COMPONENT LAYOUT</span>
                <span style={{ color: '#94a3b8' }}>Drag to Orbit · Scroll to Zoom · Click Module</span>
              </div>
              <div style={{ flex: 1, minHeight: 375 }}>
                <Canvas camera={{ position: [0, 3.6, 13.2], fov: 40 }} dpr={[1, 1.75]}>
                  <color attach="background" args={['#0b1220']} />
                  <ambientLight intensity={0.6} />
                  <directionalLight position={[4, 8, 5]} intensity={1.3} />
                  <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.025, 0.025, 8.8, 12]} />
                    <meshStandardMaterial color="#e11d48" emissive="#e11d48" emissiveIntensity={1.2} />
                  </mesh>
                  <mesh position={[0, -0.64, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[12, 3.4]} />
                    <meshStandardMaterial color="#111b2e" metalness={0.5} roughness={0.65} />
                  </mesh>
                  {HARDWARE_MODULES.map((m) => (
                    <BenchItem key={m.id} mod={m} selected={selected.id === m.id} onSelect={setSelected} />
                  ))}
                  <OrbitControls enablePan={false} minDistance={5.5} maxDistance={13} maxPolarAngle={Math.PI / 2.05} />
                  <Environment preset="studio" />
                </Canvas>
              </div>
            </div>

            {/* Obsidian Datasheet Inspector */}
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14, background: '#09101f' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {HARDWARE_MODULES.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => { soundEngine.playClick(); setSelected(m); }}
                    className="mono"
                    style={{
                      padding: '4px 10px', borderRadius: 6, fontSize: '0.73rem', fontWeight: 700, cursor: 'pointer',
                      border: `1px solid ${selected.id === m.id ? m.color : 'rgba(148,163,184,0.24)'}`,
                      background: selected.id === m.id ? m.color : 'rgba(15,23,42,0.85)',
                      color: selected.id === m.id ? '#ffffff' : '#cbd5e1'
                    }}
                  >
                    {m.id.toUpperCase()}
                  </button>
                ))}
              </div>

              <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: 12 }}>
                <div className="mono" style={{ fontSize: '0.72rem', color: selected.color, fontWeight: 700 }}>
                  DATASHEET VERIFIED · {selected.price}
                </div>
                <h3 style={{ fontSize: '1.3rem', margin: '3px 0 6px', color: '#f8fafc' }}>
                  {lang === 'ar' ? selected.nameAr : selected.nameEn}
                </h3>
                <div className="mono" style={{ fontSize: '0.8rem', color: '#7dd3fc', background: '#060a14', border: '1px solid var(--border-subtle)', padding: '6px 10px', borderRadius: 6 }}>
                  {selected.part}
                </div>
              </div>

              <table className="data-table" style={{ fontSize: '0.82rem' }}>
                <tbody>
                  {selected.rows.map(([k, v], i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600, color: '#94a3b8', width: '36%', padding: '7px 8px' }}>{k}</td>
                      <td style={{ color: '#e2e8f0', padding: '7px 8px' }}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{
                marginTop: 'auto', padding: '12px 14px', borderRadius: 8,
                background: 'rgba(15,23,42,0.85)', borderInlineStart: `3.5px solid ${selected.color}`,
                fontSize: '0.86rem', color: '#cbd5e1'
              }}>
                <strong style={{ color: selected.color }}>{lang === 'ar' ? 'سبب الاختيار: ' : 'Selection Rationale: '}</strong>
                {lang === 'ar' ? selected.whyAr : selected.whyEn}
              </div>

              {selected.id === 'vcsel' && (
                <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border-subtle)', background: '#060a14' }}>
                  <img
                    src="./images/hero-macro.jpg"
                    alt="850 nm VCSEL TO-can coupling via ball lens into 50/125 um OM3 core"
                    style={{ width: '100%', height: 126, objectFit: 'cover', display: 'block' }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 920px) { .exp-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}
