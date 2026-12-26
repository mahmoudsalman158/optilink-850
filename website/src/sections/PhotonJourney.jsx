import React, { useState, useEffect } from 'react';
import { Play, Pause, ChevronRight, ChevronLeft } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

const STAGES = [
  {
    idx: 0, domain: 'Electrical · Digital', color: '#1d4ed8',
    titleEn: '1. PRBS-11 Data Source', titleAr: '1. مولّد البيانات الرقمية PRBS',
    metric: '100 Mbps · T_b = 10.0 ns', power: '0 / +3.3 V NRZ', tr: 'Ideal Logic Edge',
    descEn: 'Balanced pseudo-random NRZ binary stream (P(1) = P(0) = 0.5) halving fundamental clock bandwidth to 50 MHz compared with RZ line coding.',
    descAr: 'تتابع ثنائي متوازن بسرعة 100 Mbps وبترميز NRZ يخفض التردد الأساسي إلى 50 MHz مقارنة بترميز RZ.',
    waveType: 'square'
  },
  {
    idx: 1, domain: 'Electrical · Current', color: '#0369a1',
    titleEn: '2. SY88922V Current Driver', titleAr: '2. دائرة قيادة الليزر SY88922V',
    metric: 'I_bias = 3.2 mA + I_mod = 7.6 mA', power: '10.8 mA Peak', tr: 't_r = 0.11 ns',
    descEn: 'Maintains continuous DC pre-bias strictly above the 3.0 mA maximum VCSEL threshold to suppress turn-on delay and pattern-dependent jitter.',
    descAr: 'يوفر تحيزاً مستمراً أعلى من أقصى تيار عتبة (3.0 mA) لمنع تأخر التشغيل والـ Jitter بزمن صعود 0.11 ns.',
    waveType: 'driver'
  },
  {
    idx: 2, domain: 'Optical · λ = 850 nm', color: '#c81e4b',
    titleEn: '3. OPV314YAT 850 nm VCSEL', titleAr: '3. مرسل الليزر 850 nm VCSEL',
    metric: 'P_t,avg = −2.22 dBm (0.60 mW)', power: 'ER = 10 dB · Δλ = 0.6 nm', tr: 't_r = 0.17 ns',
    descEn: 'Vertical-cavity laser emits a narrow-beam coherent optical signal coupled into 50/125 µm fiber with closed-loop APC monitor photodiode stabilization.',
    descAr: 'شعاع ليزر متماسك يحقن 0.60 mW داخل قلب الفايبر بعرض طيفي ضيق 0.6 nm وتحكم APC حراري.',
    waveType: 'optical_tx'
  },
  {
    idx: 3, domain: 'Optical · Passive', color: '#0e7490',
    titleEn: '4. ST Connectors & Patch Splices', titleAr: '4. موصلات ST واللحامات البصرية',
    metric: 'L_conn + L_splice = −1.30 dB', power: '−3.52 dBm post-connector', tr: 'Passive Interface',
    descEn: 'Two mated ST bayonet connectors (0.50 dB conservative each) and two patch-panel fusion splices (0.15 dB each).',
    descAr: 'زوجان من موصلات ST (فقد 0.50 dB لكل موصل) ولحامان بصريان (0.15 dB لكل لحام).',
    waveType: 'optical_tx'
  },
  {
    idx: 4, domain: 'Optical · 1.0 km OM3', color: '#0284c7',
    titleEn: '5. Corning ClearCurve OM3 Fiber', titleAr: '5. كابل الفايبر OM3 (مسافة 1 كم)',
    metric: 'α·L = −2.30 dB (+2.0 dB aging)', power: 'P_r = −7.82 dBm (165.3 µW)', tr: 't_r,F = 0.23 ns',
    descEn: 'Total channel loss equals 5.60 dB. Because VCSEL Δλ = 0.6 nm, chromatic dispersion adds only 59 ps vs. 4.89 ns for a 50 nm LED.',
    descAr: 'الفقد الكلي 5.60 dB لتصل القدرة إلى -7.82 dBm، والطيف الضيق يحد التشتت اللوني إلى 59 ps مقابل 4.89 ns للـ LED.',
    waveType: 'optical_rx'
  },
  {
    idx: 5, domain: 'O/E · Photodiode', color: '#059669',
    titleEn: '6. OPF432 Si PIN Photodiode', titleAr: '6. كاشف OPF432 Si PIN',
    metric: 'R = 0.55 A/W (η = 80.2%)', power: 'I₁ = 165.3 µA · I₀ = 16.5 µA', tr: 't_r = 2.00 ns',
    descEn: 'Reverse biased at 5 V to hold C_T = 1.5 pF and dark current at 0.1 nA (25 °C). Signal-dependent shot noise enters at the summing junction.',
    descAr: 'انحياز عكسي 5 V بسعة 1.5 pF وتيار ظلام 0.1 nA، يحول القدرة الضوئية لتيار 165.3 µA بكفاءة كمية 80.2%.',
    waveType: 'photocurrent'
  },
  {
    idx: 6, domain: 'Analog Front-End', color: '#d97706',
    titleEn: '7. TI OPA857 (5 kΩ) + Bessel LPF', titleAr: '7. مكبر OPA857 (5 kΩ) + فلتر Bessel',
    metric: 'V₁ = 826 mV (< 1.50 V limit)', power: 'B_n,rx = 66.20 MHz', tr: 't_r,sys = 3.50 ns',
    descEn: '5 kΩ gain avoids receiver overload clipping (20 kΩ saturates at −11.25 dBm); 75 MHz 4th-order Bessel preserves maximally flat group delay.',
    descAr: 'وضع 5 kΩ يمنع التشبع الخطي (وضع 20 kΩ يتشبع عند -11.25 dBm)، وفلتر Bessel يمنع تشوه الطور.',
    waveType: 'filtered'
  },
  {
    idx: 7, domain: 'Recovered Digital', color: '#0f7655',
    titleEn: '8. MAX3969 + TLV3501 Decision', titleAr: '8. دائرة القرار واسترجاع البيانات',
    metric: 'V_th = 444.6 mV · Margin +28.71 dB', power: 'BER ≪ 10⁻⁵⁰ (0 Errors)', tr: 'PASS ≤ 10⁻⁹',
    descEn: 'Optimal threshold sampling recovers 100% error-free 100 Mbps bits verified across analytical theory, MATLAB R2021a, and Simulink.',
    descAr: 'المقارنة عند العتبة المثلى تسترجع البيانات بصفر أخطاء وهامش قدرة +28.71 dB متطابق عبر الأدوات الثلاث.',
    waveType: 'square'
  }
];

function OscilloscopeTraceSVG({ type, color }) {
  const pts = [];
  const bits = [0, 1, 1, 0, 1, 0, 0, 1, 0];
  const W = 440, H = 120, N = 180;
  let yPrev = 0.14;
  const alpha = type === 'square' ? 0.99 : type === 'driver' || type === 'optical_tx' ? 0.84 : type === 'optical_rx' ? 0.70 : type === 'photocurrent' ? 0.45 : 0.28;

  for (let i = 0; i <= N; i++) {
    const x = (i / N) * W;
    const bIdx = Math.min(bits.length - 1, Math.floor((i / N) * bits.length));
    const target = bits[bIdx] ? 0.85 : 0.15;
    yPrev = yPrev + alpha * (target - yPrev);
    const noise = (type === 'photocurrent' || type === 'filtered') ? Math.sin(i * 2.1) * 0.018 : 0;
    const y = H - (yPrev + noise) * (H - 18) - 9;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 120, display: 'block' }}>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1="0" y1={H * f} x2={W} y2={H * f} stroke="rgba(148,163,184,0.16)" strokeDasharray="4 4" />
      ))}
      {[0.2, 0.4, 0.6, 0.8].map((f) => (
        <line key={f} x1={W * f} y1="0" x2={W * f} y2={H} stroke="rgba(148,163,184,0.12)" />
      ))}
      <polyline fill="none" stroke={color} strokeWidth="2.4" strokeLinejoin="round" points={pts.join(' ')} />
    </svg>
  );
}

export default function PhotonJourney({ lang, t }) {
  const [active, setActive] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % STAGES.length;
        soundEngine.playStagePing(next);
        return next;
      });
    }, 2800);
    return () => clearInterval(id);
  }, [autoPlay]);

  const stage = STAGES[active];
  const pick = (i) => { setActive(i); soundEngine.playStagePing(i); };

  return (
    <section id="journey" className="alt-bg">
      <div className="container">
        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div className="section-index">{t.sections.journeyIdx}</div>
            <h2 className="section-title">{t.sections.journeyTitle}</h2>
            <p className="section-subtitle">{t.sections.journeySub}</p>
          </div>
          <button className="btn btn-outline" onClick={() => { soundEngine.playClick(); setAutoPlay((v) => !v); }}>
            {autoPlay ? <Pause size={15} /> : <Play size={15} />}
            {autoPlay ? (lang === 'ar' ? 'إيقاف التتابع' : 'Pause Sequence') : (lang === 'ar' ? 'تشغيل التتابع' : 'Step Automatically')}
          </button>
        </div>

        {/* 8-stage precision rail */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0, 1fr))', gap: 8, marginBottom: 20 }} className="journey-rail">
          {STAGES.map((s) => {
            const isAct = s.idx === active;
            return (
              <button
                key={s.idx}
                onClick={() => pick(s.idx)}
                style={{
                  padding: '10px 8px', borderRadius: 10, cursor: 'pointer', textAlign: 'center',
                  background: isAct ? 'rgba(14,165,233,0.18)' : 'rgba(15,23,42,0.75)',
                  border: `1.5px solid ${isAct ? '#38bdf8' : 'rgba(148,163,184,0.18)'}`,
                  color: isAct ? '#ffffff' : '#94a3b8',
                  boxShadow: isAct ? '0 4px 18px rgba(14,165,233,0.22)' : 'none',
                  transition: 'all 0.18s ease'
                }}
              >
                <div className="mono" style={{ fontSize: '0.68rem', color: isAct ? '#38bdf8' : s.color, fontWeight: 700 }}>
                  STG 0{s.idx + 1}
                </div>
                <div style={{ fontSize: '0.76rem', fontWeight: 600, marginTop: 3, lineHeight: 1.25 }}>
                  {(lang === 'ar' ? s.titleAr : s.titleEn).replace(/^\d+\.\s*/, '').split(' ').slice(0, 2).join(' ')}
                </div>
              </button>
            );
          })}
        </div>

        <div className="glass-card" style={{ padding: 26 }}>
          <div className="grid-2" style={{ alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span className="badge badge-info">
                  {stage.domain}
                </span>
                <span className="mono" style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  NODE {stage.idx + 1} OF 8
                </span>
              </div>
              <h3 style={{ fontSize: '1.42rem', marginBottom: 8, color: '#f8fafc' }}>
                {lang === 'ar' ? stage.titleAr : stage.titleEn}
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.94rem', marginBottom: 18 }}>
                {lang === 'ar' ? stage.descAr : stage.descEn}
              </p>

              <div className="grid-3" style={{ gap: 10 }}>
                {[
                  ['STAGE METRIC', stage.metric, '#38bdf8'],
                  ['SIGNAL LEVEL', stage.power, '#fb7185'],
                  ['TIMING / RISE', stage.tr, '#34d399'],
                ].map(([lbl, val, col]) => (
                  <div key={lbl} style={{ background: '#060a14', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                    <div className="mono" style={{ fontSize: '0.66rem', color: '#64748b' }}>{lbl}</div>
                    <div className="mono" style={{ fontSize: '0.82rem', color: col, fontWeight: 700, marginTop: 3 }}>{val}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="instrument-frame">
              <div className="instrument-bar">
                <span>PROBE NODE 0{stage.idx + 1} · WAVEFORM MONITOR</span>
                <span style={{ color: '#7dd3fc' }}>10 ns / bit</span>
              </div>
              <div style={{ padding: '14px 16px' }}>
                <OscilloscopeTraceSVG type={stage.waveType} color={stage.idx >= 2 && stage.idx <= 4 ? '#fb7185' : '#38bdf8'} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
                  <button className="btn btn-inst" onClick={() => pick((active - 1 + STAGES.length) % STAGES.length)}>
                    <ChevronLeft size={14} /> {lang === 'ar' ? 'السابق' : 'Previous'}
                  </button>
                  <button className="btn btn-inst active" onClick={() => pick((active + 1) % STAGES.length)}>
                    {lang === 'ar' ? 'التالي' : 'Next Stage'} <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) { .journey-rail { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; } }
        @media (max-width: 520px) { .journey-rail { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } }
      `}</style>
    </section>
  );
}
