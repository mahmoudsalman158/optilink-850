import React, { useState } from 'react';
import { Cpu, Maximize2, X, CheckCircle2, Layers, Sliders } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

const SIMULINK_VIEWS = [
  {
    id: 'top',
    file: 'fig10_simulink_model_diagram.png',
    badge: 'TOP-LEVEL .SLX MODEL',
    titleEn: 'Top-Level Simulink Model (optical_link_100Mbps_850nm.slx)',
    titleAr: 'الموديل الرئيسي في Simulink (optical_link_100Mbps_850nm.slx)',
    descEn: 'Continuous-time Simulink block diagram built programmatically in MATLAB R2021a: PRBS Bit Generator > OPV314YAT VCSEL Modulation > 1.0 km Corning OM3 Channel > OPF432 PIN + Physical Noise Subsystem > TI OPA857 (5 kΩ) > 4th-Order Bessel LPF (75 MHz) > Decision Comparator & Scopes.',
    descAr: 'بلوك دياجرام Simulink الحقيقي المبني على MATLAB R2021a: مولّد PRBS ثم موديل ليزر VCSEL ثم قناة فايبر OM3 1 كم ثم بلوك كاشف PIN مع حقن الضوضاء الفيزيائية ثم مكبر OPA857 (5 kΩ) وفلتر Bessel 75 MHz وعداد الأخطاء.'
  },
  {
    id: 'sub',
    file: 'fig10b_simulink_pin_noise_sub.png',
    badge: 'INSIDE SUBSYSTEM',
    titleEn: 'PIN Photodiode + Variance-Combined Noise Injection Subsystem',
    titleAr: 'داخل البلوك الفرعي: كاشف PIN وحقن الضوضاء الفيزيائية',
    descEn: 'Inside the receiver front-end subsystem: computes photocurrent I_ph = R * P_r(t) and sums independent band-limited Gaussian thermal noise (4k_BT/R_F), TI OPA857 excess noise (0.916 pA/sqrt(Hz)), signal-dependent shot noise (2qI), VCSEL RIN (-130 dB/Hz), and temperature-scaled dark current.',
    descAr: 'داخل البلوك الفرعي للمستقبل في Simulink: حساب التيار الضوئي وحقن الضوضاء الحرارية وضوضاء مكبر OPA857 وضوضاء الطلقة (Shot) و RIN الليزر وتيار الظلام بشكل مستقل.'
  },
  {
    id: 'ver',
    file: 'fig11_simulink_verification.png',
    badge: 'ODE14X VERIFICATION',
    titleEn: 'Simulink ode14x Waveforms, Eye Diagrams & 3-Way Agreement',
    titleAr: 'نتائج محاكاة Simulink ode14x ومقارنة التحقق الثلاثي',
    descEn: 'Implicit A-stable ode14x fixed-step (Ts = 0.3125 ns, 32 samples/bit) time-domain simulation verifying exact 0.00 dB optical power match (-7.82 dBm), peak TIA output 833.5 mV (< 1% vs Theory), and Q = 7.42 near sensitivity (-35.5 dBm).',
    descAr: 'نتائج الحل الزمني الدقيق ode14x بخطوة 0.3125 ns: تطابق 0.00 dB في القدرة المستقبلة (−7.82 dBm) وجهد TIA 833.5 mV و Q = 7.42 بالقرب من الحساسية.'
  }
];

const SIMULINK_BLOCKS = [
  { id: 'b1', x: '16%', y: '50%', label: '1. PRBS & VCSEL', eq: 'P_t(t) = P_0 + (P_1 - P_0)*s(t), avg -2.22 dBm', note: '100 Mbps OOK-NRZ with 10 dB extinction ratio and 0.17 ns combined Tx edge.' },
  { id: 'b2', x: '37%', y: '50%', label: '2. 1 km OM3 Channel', eq: 'L_tot = 2.30*L + 3.30 = 5.60 dB', note: 'Corning ClearCurve OM3 attenuation + 2 ST connectors + 2 splices + 2 dB aging.' },
  { id: 'b3', x: '56%', y: '50%', label: '3. PIN + Noise Sub', eq: 'i_rx = R*P_r + n_th + n_amp + n_shot + n_rin', note: 'OPF432 (R = 0.55 A/W) with independent white Gaussian noise generators scaled by 1/Ts.' },
  { id: 'b4', x: '73%', y: '50%', label: '4. OPA857 5 kΩ TIA', eq: 'V_tia = min(1.50 V, R_F * i_rx) = 826 mV', note: '5 kΩ feedback gain (125 MHz) with explicit 1.50 V linear saturation ceiling.' },
  { id: 'b5', x: '88%', y: '50%', label: '5. 75 MHz Bessel & BER', eq: 'H(s) = 4th-order Bessel (B_n,rx = 66.2 MHz)', note: 'Maximally flat group delay post-filter feeding optimal threshold sampling (0 errors).' },
];

export default function SimulinkShowcaseSection({ lang }) {
  const [activeId, setActiveId] = useState('top');
  const [activeHotspot, setActiveHotspot] = useState(2);
  const [zoomOpen, setZoomOpen] = useState(false);

  const activeView = SIMULINK_VIEWS.find((v) => v.id === activeId) || SIMULINK_VIEWS[0];
  const hs = SIMULINK_BLOCKS[activeHotspot];

  return (
    <section id="simulink">
      <div className="container">
        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div className="section-index">
              {lang === 'ar' ? 'موديل SIMULINK 10.3 الحقيقي · التحقق الثلاثي' : 'NATIVE SIMULINK 10.3 (.SLX) MODEL · THREE-WAY VERIFICATION'}
            </div>
            <h2 className="section-title">
              {lang === 'ar' ? 'البلوك المرسوم في Simulink والتحقق الثلاثي المتقاطع' : 'Real Simulink Block Diagram & Interactive Block Inspector'}
            </h2>
            <p className="section-subtitle">
              {lang === 'ar'
                ? 'استعرض البلوك الحقيقي المُصدَّر مباشرة من ملف optical_link_100Mbps_850nm.slx مع نقاط فحص تفاعلية على الموديل والبلوك الفرعي لحقن الضوضاء.'
                : 'Inspect the actual Simulink block diagrams exported directly from optical_link_100Mbps_850nm.slx with interactive subsystem pins and the three-way agreement matrix.'}
            </p>
          </div>
          <span className="badge badge-pass" style={{ padding: '6px 12px' }}>
            <CheckCircle2 size={14} /> Simulink 10.3 · Solver: ode14x · Ts = 0.3125 ns
          </span>
        </div>

        <div className="instrument-frame" style={{ marginBottom: 22 }}>
          <div className="instrument-bar">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {SIMULINK_VIEWS.map((v) => (
                <button
                  key={v.id}
                  className={`btn btn-inst ${activeId === v.id ? 'active' : ''}`}
                  onClick={() => { soundEngine.playClick(); setActiveId(v.id); }}
                >
                  {v.id === 'top' ? <Layers size={13} /> : v.id === 'sub' ? <Cpu size={13} /> : <Sliders size={13} />}
                  {v.badge}
                </button>
              ))}
            </div>
            <button className="btn btn-inst" onClick={() => { soundEngine.playClick(); setZoomOpen(true); }}>
              <Maximize2 size={13} /> {lang === 'ar' ? 'تكبير ملء الشاشة' : 'Full-Screen Zoom'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(0, 0.75fr)' }} className="slx-grid">
            {/* Actual High-Res Simulink Export + Interactive Hotspot Overlay Pins */}
            <div style={{ padding: 18, background: '#070c17', borderInlineEnd: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ position: 'relative', background: '#ffffff', borderRadius: 10, padding: 10, width: '100%', boxShadow: '0 10px 30px rgba(0,0,0,0.45)' }}>
                <img
                  key={activeView.file}
                  src={`./figures/${activeView.file}`}
                  alt={activeView.titleEn}
                  onClick={() => { soundEngine.playClick(); setZoomOpen(true); }}
                  style={{ width: '100%', maxHeight: 400, objectFit: 'contain', display: 'block', borderRadius: 6, cursor: 'zoom-in' }}
                />

                {/* Clickable Hotspot Pins overlaid on Top-Level Simulink .slx Model */}
                {activeId === 'top' && SIMULINK_BLOCKS.map((b, idx) => {
                  const sel = idx === activeHotspot;
                  return (
                    <button
                      key={b.id}
                      onClick={(e) => { e.stopPropagation(); soundEngine.playClick(); setActiveHotspot(idx); }}
                      aria-label={`Inspect Simulink ${b.label}`}
                      style={{
                        position: 'absolute', left: b.x, top: b.y, transform: 'translate(-50%, -50%)',
                        width: 26, height: 26, borderRadius: '50%', cursor: 'pointer',
                        background: sel ? '#0ea5e9' : 'rgba(11, 18, 33, 0.88)',
                        color: '#ffffff', border: `2px solid ${sel ? '#e0f2fe' : '#38bdf8'}`,
                        fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem', fontWeight: 700,
                        boxShadow: sel ? '0 0 0 5px rgba(56,189,248,0.35)' : '0 2px 8px rgba(0,0,0,0.45)',
                        transition: 'all 0.18s ease'
                      }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Active Simulink Hotspot Telemetry Strip */}
              {activeId === 'top' && (
                <div style={{
                  padding: '10px 14px', borderRadius: 9, background: '#0b1324',
                  border: '1px solid rgba(56,189,248,0.28)', display: 'flex', flexDirection: 'column', gap: 5
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <span className="mono" style={{ fontSize: '0.74rem', fontWeight: 700, color: '#38bdf8' }}>
                      SIMULINK BLOCK PIN: {hs.label}
                    </span>
                    <span className="mono" style={{ fontSize: '0.72rem', color: '#34d399', background: '#060a14', padding: '2px 8px', borderRadius: 5 }}>
                      {hs.eq}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{hs.note}</div>
                </div>
              )}
            </div>

            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, background: '#09101f' }}>
              <span className="badge badge-info" style={{ alignSelf: 'flex-start' }}>{activeView.badge}</span>
              <h3 style={{ fontSize: '1.12rem', lineHeight: 1.3 }}>
                {lang === 'ar' ? activeView.titleAr : activeView.titleEn}
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.62 }}>
                {lang === 'ar' ? activeView.descAr : activeView.descEn}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 'auto' }} className="mono">
                {[
                  ['MODEL FILE', 'optical_link...slx', '#38bdf8'],
                  ['SOLVER', 'ode14x Implicit', '#a78bfa'],
                  ['SAMPLE STEP', '0.3125 ns (32/bit)', '#34d399'],
                  ['BIT ERRORS', '0 / 2,018 bits', '#34d399'],
                ].map(([k, val, col]) => (
                  <div key={k} style={{ background: '#060a14', padding: '9px 10px', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: '0.62rem', color: '#64748b' }}>{k}</div>
                    <div style={{ fontSize: '0.79rem', fontWeight: 700, color: col, marginTop: 2 }}>{val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 20, overflowX: 'auto' }}>
          <div className="mono" style={{ fontSize: '0.73rem', color: '#38bdf8', fontWeight: 700, marginBottom: 12 }}>
            THREE-WAY CROSS-VERIFICATION MATRIX · DESIGN B (OPV314YAT VCSEL, 5 kΩ OPA857 TIA)
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Performance Metric</th>
                <th>Analytical Theory</th>
                <th>MATLAB R2021a</th>
                <th>Simulink (.slx ode14x)</th>
                <th>Agreement</th>
              </tr>
            </thead>
            <tbody className="mono" style={{ fontSize: '0.82rem' }}>
              {[
                ['Received Avg. Optical Power (P_r)', '−7.82 dBm', '−7.82 dBm', '−7.82 dBm', '0.00 dB Exact'],
                ['Peak Filtered TIA Voltage (V₁)', '826.3 mV', '817.7 mV', '833.5 mV', '< 1.0%'],
                ['Q-Factor @ Near Sensitivity (−35.5 dBm)', '7.60', '7.28', '7.42', '< 0.18 dB'],
                ['BER @ Near Sensitivity (−35.5 dBm)', '1.50 × 10⁻¹⁴', '1.66 × 10⁻¹³', '5.67 × 10⁻¹⁴', 'All << 10⁻⁹'],
                ['Receiver Sensitivity (BER = 10⁻⁹)', '−36.53 dBm', '−36.56 dBm', '≈ −36.5 dBm', '0.03 dB Match'],
                ['Bit Errors @ Operating Point', '0 (Expected)', '0 / 4,072 bits', '0 / 2,018 bits', 'Error-Free'],
              ].map((r, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600, fontFamily: 'Inter, sans-serif' }}>{r[0]}</td>
                  <td>{r[1]}</td>
                  <td style={{ color: '#38bdf8', fontWeight: 700 }}>{r[2]}</td>
                  <td style={{ color: '#a78bfa', fontWeight: 700 }}>{r[3]}</td>
                  <td><span className="badge badge-pass">{r[4]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {zoomOpen && (
        <div
          onClick={() => setZoomOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(3,6,14,0.88)',
            backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: 1120, width: '100%', background: '#0b1221', borderRadius: 14, padding: 18, border: '1px solid var(--border-cyan)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? activeView.titleAr : activeView.titleEn}</strong>
              <button className="btn btn-outline" aria-label="Close Zoom Modal" style={{ padding: 6 }} onClick={() => setZoomOpen(false)}><X size={17} /></button>
            </div>
            <div style={{ background: '#ffffff', borderRadius: 10, padding: 12 }}>
              <img src={`./figures/${activeView.file}`} alt={activeView.titleEn} style={{ width: '100%', maxHeight: '76vh', objectFit: 'contain', display: 'block' }} />
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 960px) { .slx-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}
