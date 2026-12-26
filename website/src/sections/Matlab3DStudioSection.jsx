import React, { useState } from 'react';
import { Box, Code2, Maximize2, X, Layers, Sparkles } from 'lucide-react';
import Analytics3DSection from './Analytics3DSection';
import { soundEngine } from '../audio/soundEngine';

const MATLAB_3D_SURFACES = [
  {
    id: 'ber3d',
    file: 'fig12_matlab3d_ber_surface.png',
    tag: 'MATLAB surfc + mesh',
    titleEn: 'Fig. 12 — 3D BER Sensitivity Waterfall vs. LED Chromatic Dispersion Wall',
    titleAr: 'شكل 12 — سطح MATLAB 3D لحساسية الـ VCSEL ضد حائط تشتت الـ LED',
    descEn: 'Rendered natively in MATLAB R2021a (300 DPI, Gouraud lighting): compares Design B (VCSEL) plunging cleanly below the green BER = 10⁻⁹ compliance plane at −36.53 dBm against Design A (LED) hitting a steep chromatic ISI wall above L = 0.8 km.',
    descAr: 'رسم حقيقي ثلاثي الأبعاد من MATLAB R2021a بدقة 300 DPI: يوضح هبوط سطح الـ VCSEL تحت مستوى 10⁻⁹ الأخضر عند −36.53 dBm بينما يصطدم الـ LED بحائط التشتت اللوني فوق 0.8 كم.',
    snippet: `sc = surfc(ax12, PPs, LLs, logBER_vcsel, 'EdgeColor','none');\nmesh(ax12, PPs, LLs, logBER_led, 'FaceColor',[0.95 0.55 0.12], 'FaceAlpha',0.34);\nsurf(ax12, Pp, Lp, -9*ones(size(Pp)), 'FaceColor',[0.06 0.78 0.54], 'FaceAlpha',0.22);\nlighting(ax12, 'gouraud'); camlight(ax12, 'headlight');`
  },
  {
    id: 'eye3d',
    file: 'fig13_matlab3d_eye_comparison.png',
    tag: 'MATLAB 3D Density Terrain',
    titleEn: 'Fig. 13 — Side-by-Side 3D Eye-Diagram Probability Density Terrain',
    titleAr: 'شكل 13 — تضاريس كثافة الـ Eye Diagram ثلاثية الأبعاد (VCSEL ضد LED)',
    descEn: '2-UI time-domain Monte Carlo eye persistence histograms rendered as lit 3D terrains in MATLAB R2021a: sharp twin mark/space ridges with a deep dark canyon for VCSEL (5 kΩ) vs. smeared, collapsed central ISI plateau for LED (20 kΩ).',
    descAr: 'تضاريس ثلاثية الأبعاد لاحتمالية رسم العين في MATLAB: قمتان حادتان ووادي مفتوح للـ VCSEL مقابل انهيار كامل وتداخل ISI في منتصف عين الـ LED.',
    snippet: `[Zv, yv] = buildEyeDensity(rx_v, sps, nY, 900);\n[Zl, yl] = buildEyeDensity(rx_l, sps, nY, 200);\nsurf(ax13a, Tv, Yv, Zv, 'EdgeColor','none'); colormap(ax13a, hot(256));\nlighting(ax13a, 'gouraud'); view(ax13a, -34, 42);`
  },
  {
    id: 'tia3d',
    file: 'fig14_matlab3d_tia_thermal_envelope.png',
    tag: 'MATLAB Dual-Surface Cliff',
    titleEn: 'Fig. 14 — 3D TIA Linearity Cliff: Why 5 kΩ Beats 20 kΩ at −7.82 dBm',
    titleAr: 'شكل 14 — سطح MATLAB 3D لتشبّع مكبر TIA والحرارة (5 kΩ ضد 20 kΩ)',
    descEn: 'Dual overlaid 3D Q-factor surfaces across Received Power (−40 to −4 dBm) and Ambient Temperature (0–85 °C): visualizes the catastrophic OPA857 20 kΩ saturation cliff above −11.25 dBm (red) vs. full linear headroom in 5 kΩ mode (cyan).',
    descAr: 'مقارنة سطحين ثلاثيي الأبعاد في MATLAB عبر القدرة المستقبلة والحرارة: يكشف انهيار وضع 20 kΩ (الأحمر) فوق −11.25 dBm مقابل استقرار خطي تام لوضع 5 kΩ (السماوي).',
    snippet: `surf(ax14, PP, TT, Q_5k,  'FaceColor',[0.08 0.72 0.88], 'FaceAlpha',0.85);\nsurf(ax14, PP, TT, Q_20k, 'FaceColor',[0.92 0.22 0.36], 'FaceAlpha',0.72);\nplot3(ax14, [-7.82 -7.82], [25 25], [0 42], '--', 'Color',[0.98 0.82 0.24]);`
  },
  {
    id: 'wf3d',
    file: 'fig15_matlab3d_pulse_evolution.png',
    tag: 'MATLAB 3D Waterfall',
    titleEn: 'Fig. 15 — 3D Spatiotemporal Pulse Propagation Waterfall (0 → 1.0 km)',
    titleAr: 'شكل 15 — شلال MATLAB ثلاثي الأبعاد لتطور النبضة عبر 1 كم فايبر',
    descEn: 'Native MATLAB waterfall() evolution of a single 10 ns optical NRZ bit traveling from z = 0 to z = 1.0 km along Corning ClearCurve OM3: VCSEL stays tightly confined inside the ±5 ns window while LED spills catastrophically into neighboring bit slots.',
    descAr: 'دالة waterfall في MATLAB لتتبع نبضة 10 ns عبر 1 كم: نبضة الـ VCSEL تظل محصورة داخل نافذة ±5 ns بينما تنسكب نبضة الـ LED في البتات المجاورة.',
    snippet: `wf1 = waterfall(ax15a, TTp, ZZp, P_vcsel);\nwf2 = waterfall(ax15b, TTp, ZZp, P_led);\nplot3(ax15b, [-5 -5], [0 1], [0 0], '--', 'Color',[1.0 0.30 0.35]);`
  }
];

const MATLAB_2D_PUB = [
  { file: 'fig02_power_budget_waterfall.png', title: 'Fig. 2 — Power Budget Waterfall & TIA Ceiling' },
  { file: 'fig05_ber_vs_power.png', title: 'Fig. 5 — BER vs. P_r (Theory + 80k MC + LED ISI)' },
  { file: 'fig08_eye_diagrams.png', title: 'Fig. 8 — 2×2 Receiver Eye Diagrams' },
  { file: 'fig04_noise_breakdown.png', title: 'Fig. 4 — Receiver Noise Variance Regimes' },
];

export default function Matlab3DStudioSection({ lang, t }) {
  const [studioMode, setStudioMode] = useState('native3d'); // 'native3d' | 'webgl3d' | 'pub2d'
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showCode, setShowCode] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const activeFig = MATLAB_3D_SURFACES[selectedIdx];

  return (
    <>
      <section id="matlab3d" style={{ paddingTop: 28 }}>
        <div className="container">
          <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
            <div>
              <div className="section-index">
                {lang === 'ar' ? 'استوديو MATLAB R2021a ثلاثي الأبعاد · رسومات أصلية + WebGL' : 'MATLAB R2021A 3D STUDIO · NATIVE 300-DPI RENDERS + LIVE WEBGL'}
              </div>
              <h2 className="section-title">
                {lang === 'ar' ? 'الأسطح ثلاثية الأبعاد من MATLAB R2021a والمحلل التفاعلي' : 'Authentic MATLAB R2021a 3D Surfaces & Interactive Orbit Lab'}
              </h2>
              <p className="section-subtitle">
                {lang === 'ar'
                  ? 'رسومات 3D حقيقية ناتجة مباشرة من محرك MATLAB R2021a (surfc / surf / waterfall بإضاءة Gouraud بدقة 300 DPI) بجانب نسخ WebGL ثلاثية الأبعاد تقدر تلفّها وتعملها Zoom بالماوس.'
                  : 'Real 300-DPI 3D surfaces rendered directly by MATLAB R2021a (surfc, surf, waterfall with Gouraud lighting) paired with interactive WebGL 3D surfaces you can freely orbit and slice.'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                className={`btn ${studioMode === 'native3d' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { soundEngine.playClick(); setStudioMode('native3d'); }}
              >
                <Sparkles size={15} /> {lang === 'ar' ? 'أسطح MATLAB 3D الأصلية (4)' : 'Native MATLAB 3D Renders (4)'}
              </button>
              <button
                className={`btn ${studioMode === 'webgl3d' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { soundEngine.playClick(); setStudioMode('webgl3d'); }}
              >
                <Box size={15} /> {lang === 'ar' ? 'تفاعلي 3D بالماوس (WebGL)' : 'Interactive WebGL Orbit (4)'}
              </button>
              <button
                className={`btn ${studioMode === 'pub2d' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { soundEngine.playClick(); setStudioMode('pub2d'); }}
              >
                <Layers size={15} /> {lang === 'ar' ? 'منحنيات MATLAB 2D' : 'MATLAB 2D Suite (4)'}
              </button>
            </div>
          </div>

          {studioMode === 'native3d' && (
            <div className="instrument-frame">
              <div className="instrument-bar">
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {MATLAB_3D_SURFACES.map((f, idx) => (
                    <button
                      key={f.id}
                      className={`btn btn-inst ${selectedIdx === idx ? 'active' : ''}`}
                      onClick={() => { soundEngine.playClick(); setSelectedIdx(idx); }}
                    >
                      Fig. {12 + idx} · {f.tag}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className={`btn btn-inst ${showCode ? 'active-laser' : ''}`} onClick={() => { soundEngine.playClick(); setShowCode((s) => !s); }}>
                    <Code2 size={13} /> {showCode ? 'Hide .m Code' : 'MATLAB .m Code'}
                  </button>
                  <button className="btn btn-inst" onClick={() => { soundEngine.playClick(); setLightbox({ file: activeFig.file, title: activeFig.titleEn, darkBg: true }); }}>
                    <Maximize2 size={13} /> Zoom 300 DPI
                  </button>
                </div>
              </div>

              <div style={{ padding: 18, background: '#060a14' }}>
                <div
                  onClick={() => { soundEngine.playClick(); setLightbox({ file: activeFig.file, title: activeFig.titleEn, darkBg: true }); }}
                  style={{ cursor: 'zoom-in', borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(56,189,248,0.22)', background: '#090e1a' }}
                >
                  <img
                    src={`./figures/${activeFig.file}`}
                    alt={activeFig.titleEn}
                    style={{ width: '100%', maxHeight: 540, objectFit: 'contain', display: 'block' }}
                  />
                </div>

                <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <h3 style={{ fontSize: '1.12rem', marginBottom: 6 }}>
                      {lang === 'ar' ? activeFig.titleAr : activeFig.titleEn}
                    </h3>
                    <p style={{ fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.6 }}>
                      {lang === 'ar' ? activeFig.descAr : activeFig.descEn}
                    </p>
                  </div>
                  <span className="badge badge-info">generate_matlab_3d_surfaces.m · 300 DPI PNG</span>
                </div>

                {showCode && (
                  <pre className="mono" style={{
                    marginTop: 14, padding: 14, borderRadius: 10, background: '#04070e',
                    border: '1px solid rgba(56,189,248,0.25)', color: '#7dd3fc', fontSize: '0.78rem', overflowX: 'auto', lineHeight: 1.55
                  }}>
                    {`% Excerpt from matlab/generate_matlab_3d_surfaces.m (MATLAB R2021a)\n${activeFig.snippet}`}
                  </pre>
                )}
              </div>
            </div>
          )}

          {studioMode === 'webgl3d' && (
            <Analytics3DSection lang={lang} t={t} embedded />
          )}

          {studioMode === 'pub2d' && (
            <div className="grid-2">
              {MATLAB_2D_PUB.map((item) => (
                <div
                  key={item.file}
                  className="glass-card"
                  onClick={() => { soundEngine.playClick(); setLightbox({ file: item.file, title: item.title, darkBg: false }); }}
                  style={{ padding: 14, cursor: 'zoom-in' }}
                >
                  <div style={{ background: '#ffffff', borderRadius: 8, padding: 8, aspectRatio: '16 / 10', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src={`./figures/${item.file}`} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'contain' }} loading="lazy" />
                  </div>
                  <div style={{ marginTop: 10, fontSize: '0.86rem', color: '#e2e8f0', fontWeight: 600 }}>{item.title}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(3,6,14,0.9)',
            backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: 1180, width: '100%', background: '#0b1221', borderRadius: 14, padding: 18, border: '1px solid var(--border-cyan)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong style={{ color: '#f8fafc' }}>{lightbox.title}</strong>
              <button className="btn btn-outline" aria-label="Close Zoom Modal" style={{ padding: 6 }} onClick={() => setLightbox(null)}><X size={17} /></button>
            </div>
            <div style={{ background: lightbox.darkBg ? '#060a14' : '#ffffff', borderRadius: 10, padding: 10 }}>
              <img src={`./figures/${lightbox.file}`} alt={lightbox.title} style={{ width: '100%', maxHeight: '78vh', objectFit: 'contain', display: 'block' }} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
