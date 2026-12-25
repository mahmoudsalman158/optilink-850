import React, { useState, useRef } from 'react';
import { Download, FileText, Presentation, Code2, BookOpen, ExternalLink, X, Github, GraduationCap, Film } from 'lucide-react';
import { TEAM } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

const MATLAB_GALLERY = [
  { file: 'fig02_power_budget_waterfall.png', title: 'Fig. 2 — Optical Power Budget Waterfall & TIA Overload Ceiling' },
  { file: 'fig05_ber_vs_power.png', title: 'Fig. 5 — BER vs. Received Power (Analytical + 80k Monte Carlo + LED ISI)' },
  { file: 'fig08_eye_diagrams.png', title: 'Fig. 8 — 2×2 Receiver Eye Diagrams (Op. Pt, Sensitivity, LED, 2.5 km)' },
  { file: 'fig04_noise_breakdown.png', title: 'Fig. 4 — Receiver Noise Regimes (Thermal/TIA → Shot → VCSEL RIN)' },
  { file: 'fig10_simulink_model_diagram.png', title: 'Fig. 10 — Top-Level Simulink Model (optical_link_100Mbps_850nm.slx)' },
  { file: 'fig11_simulink_verification.png', title: 'Fig. 11 — Simulink ode14x Waveforms, Eyes & 3-Way Cross-Check' },
];

const BOM_ITEMS = [
  { name: '850 nm Optical Source (ST)', part: 'OPV314YAT (B) / OPF372A (A)', qty: 1, costA: 22.00, costB: 38.00, vendor: 'DigiKey / Mouser' },
  { name: 'Optical Source Driver IC', part: 'SY88922V (B) / MAX3967A (A)', qty: 1, costA: 10.13, costB: 16.50, vendor: 'DigiKey / Mouser' },
  { name: '1.0 km OM3 50/125 µm MMF', part: 'Corning ClearCurve OM3', qty: 1, costA: 240.00, costB: 240.00, vendor: 'FS.com / Corning' },
  { name: 'ST Multimode Connectors', part: 'Amphenol ST-MM-50-C', qty: 2, costA: 9.00, costB: 9.00, vendor: 'DigiKey' },
  { name: 'Si PIN Photodiode (ST)', part: 'TT Electronics OPF432', qty: 1, costA: 32.00, costB: 32.00, vendor: 'Mouser / Farnell' },
  { name: 'TIA + Limiting Amp + Comp.', part: 'OPA857 + MAX3969 + TLV3501', qty: 3, costA: 15.10, costB: 15.10, vendor: 'DigiKey' },
  { name: '4-Layer RF PCBs & APC Loop', part: 'Custom Tx/Rx + Passives', qty: 2, costA: 36.00, costB: 48.00, vendor: 'JLCPCB + DigiKey' },
  { name: 'EMI Enclosures & Heatsinks', part: 'Hammond 1590B Aluminum', qty: 2, costA: 23.00, costB: 28.00, vendor: 'Mouser' },
];

// Strictly authentic academic engineering deliverables (no private study/Q&A notes)
const DOWNLOAD_CARDS = [
  {
    icon: FileText, col: '#c81e4b',
    titleEn: 'Final Technical Report (PDF)', titleAr: 'التقرير الفني النهائي (PDF)',
    desc: '34-page Zagazig University formatted report (Times New Roman 12 pt, 1.5 spacing, all 11 sections & appendices).',
    href: './downloads/Optoelectronics_Final_Project_Report.pdf', badge: 'PDF · 34 Pages'
  },
  {
    icon: BookOpen, col: '#1d4ed8',
    titleEn: 'Technical Report Source (DOCX)', titleAr: 'ملف التقرير الأصلي (Word)',
    desc: 'Editable Microsoft Word source document with native tables, SI calculations, and embedded 300-DPI plots.',
    href: './downloads/Optoelectronics_Final_Project_Report.docx', badge: 'DOCX · Editable'
  },
  {
    icon: Presentation, col: '#d97706',
    titleEn: 'Technical Presentation (PPTX)', titleAr: 'العرض التقديمي (14 شريحة)',
    desc: '14-slide 16:9 widescreen presentation covering specifications, hardware audit, budgets, and 3-way verification.',
    href: './downloads/Optoelectronics_Final_Project_Presentation.pptx', badge: 'PPTX · 14 Slides'
  },
  {
    icon: Code2, col: '#0e7490',
    titleEn: 'MATLAB & Simulink Suite (.zip)', titleAr: 'أكواد MATLAB وموديل Simulink',
    desc: 'Runnable MATLAB R2021a scripts (link_parameters, simulate_optical_link, run_all_analysis) + optical_link_100Mbps_850nm.slx.',
    href: './downloads/OptiLink850_MATLAB_Simulink_Suite.zip', badge: 'ZIP · .m + .slx'
  },
  {
    icon: ExternalLink, col: '#0f294a',
    titleEn: 'OptiSystem Calibration Sheet', titleAr: 'دليل معايرة OptiSystem',
    desc: '1:1 datasheet-calibrated OptiSystem block & parameter blueprint for four-way commercial tool verification.',
    href: './downloads/OptiSystem_Setup_Blueprint.md', badge: 'MD · Reference'
  },
];

const CHAPTERS = [
  { t: 0, label: '00:00 · Introduction & 850 nm Link' },
  { t: 35, label: '00:35 · LED Dispersion Limit' },
  { t: 75, label: '01:15 · VCSEL & 5 kΩ TIA Selection' },
  { t: 115, label: '01:55 · MATLAB & Simulink Verification' },
];

export default function VerificationVideoBomDownloads({ lang, t }) {
  const [lightbox, setLightbox] = useState(null);
  const videoRef = useRef(null);

  const jumpChapter = (sec) => {
    soundEngine.playClick();
    if (videoRef.current) {
      videoRef.current.currentTime = sec;
      videoRef.current.play().catch(() => {});
    }
  };

  return (
    <>
      {/* ==================== SECTION 08: THREE-WAY VERIFICATION ==================== */}
      <section id="verification" className="alt-bg">
        <div className="container">
          <div className="section-header">
            <div className="section-index">{t.sections.verIdx}</div>
            <h2 className="section-title">{t.sections.verTitle}</h2>
            <p className="section-subtitle">{t.sections.verSub}</p>
          </div>

          <div className="lab-card" style={{ padding: 20, marginBottom: 22, overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Performance Metric (Design B: VCSEL, 5 kΩ TIA)</th>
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
                  ['BER @ Near Sensitivity (−35.5 dBm)', '1.50 × 10⁻¹⁴', '1.66 × 10⁻¹³', '5.67 × 10⁻¹⁴', 'All ≪ 10⁻⁹'],
                  ['Receiver Sensitivity (BER = 10⁻⁹)', '−36.53 dBm', '−36.56 dBm', '≈ −36.5 dBm', '0.03 dB Match'],
                  ['Bit Errors @ Operating Point', '0 (Expected)', '0 / 4,072 bits', '0 / 2,018 bits', 'Error-Free'],
                ].map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, fontFamily: 'Inter, sans-serif' }}>{r[0]}</td>
                    <td>{r[1]}</td>
                    <td style={{ color: '#0f294a', fontWeight: 700 }}>{r[2]}</td>
                    <td style={{ color: '#0e7490', fontWeight: 700 }}>{r[3]}</td>
                    <td><span className="badge badge-pass">{r[4]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 300-DPI MATLAB & Simulink Figure Gallery */}
          <div className="grid-3">
            {MATLAB_GALLERY.map((item) => (
              <div
                key={item.file}
                className="lab-card"
                onClick={() => { soundEngine.playClick(); setLightbox(item); }}
                style={{ overflow: 'hidden', cursor: 'pointer', padding: 12 }}
              >
                <div style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border-light)', overflow: 'hidden', aspectRatio: '16 / 10', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={`./figures/${item.file}`} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'contain' }} loading="lazy" />
                </div>
                <div style={{ marginTop: 9, fontSize: '0.82rem', color: '#1e293b', fontWeight: 600 }}>{item.title}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(15,23,42,0.85)',
            backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: 1060, width: '100%', background: '#ffffff', borderRadius: 12, padding: 18, boxShadow: '0 24px 60px rgba(0,0,0,0.4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ color: '#0f294a' }}>{lightbox.title}</strong>
              <button className="btn btn-outline" style={{ padding: 6 }} onClick={() => setLightbox(null)}><X size={17} /></button>
            </div>
            <img src={`./figures/${lightbox.file}`} alt={lightbox.title} style={{ width: '100%', maxHeight: '76vh', objectFit: 'contain', display: 'block' }} />
          </div>
        </div>
      )}

      {/* ==================== SECTION 09: EXPLAINER VIDEO ==================== */}
      <section id="video">
        <div className="container">
          <div className="section-header">
            <div className="section-index">{t.sections.vidIdx}</div>
            <h2 className="section-title">{t.sections.vidTitle}</h2>
            <p className="section-subtitle">{t.sections.vidSub}</p>
          </div>

          <div className="instrument-frame">
            <div className="instrument-bar">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Film size={14} /> STICKMAN CONCEPT EXPLAINER · 1080p · 60 FPS</span>
              <span style={{ color: '#94a3b8' }}>Select Chapter Marker Below</span>
            </div>
            <div style={{ padding: 16 }}>
              <video
                ref={videoRef}
                src="./media/explainer.mp4"
                controls
                playsInline
                preload="metadata"
                style={{ width: '100%', aspectRatio: '16 / 9', maxHeight: 580, objectFit: 'contain', borderRadius: 8, background: '#000', display: 'block' }}
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                {CHAPTERS.map((ch) => (
                  <button key={ch.t} className="btn btn-inst" onClick={() => jumpChapter(ch.t)}>
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 10: BOM & POWER BUDGET ==================== */}
      <section id="bom" className="alt-bg">
        <div className="container">
          <div className="section-header">
            <div className="section-index">{t.sections.bomIdx}</div>
            <h2 className="section-title">{t.sections.bomTitle}</h2>
            <p className="section-subtitle">{t.sections.bomSub}</p>
          </div>

          <div className="grid-2" style={{ marginBottom: 20 }}>
            <div className="lab-card" style={{ padding: 22 }}>
              <div className="mono" style={{ fontSize: '0.72rem', color: '#0e7490', fontWeight: 700, marginBottom: 6 }}>TOTAL PROTOTYPE BOM (USD · DEC 2026)</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
                <div>
                  <div className="mono" style={{ fontSize: '1.85rem', fontWeight: 700, color: '#0f294a' }}>$426.60</div>
                  <div style={{ fontSize: '0.82rem', color: '#475569' }}>Design B: VCSEL (+$39.37 / +10.2% vs LED)</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="mono" style={{ fontSize: '1.3rem', fontWeight: 700, color: '#c26d0a' }}>$387.23</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Design A: LED</div>
                </div>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#475569', marginBottom: 7 }}>1.0 km OM3 fiber ($240) accounts for 62% of fixed link cost</div>
              <div style={{ height: 10, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: '56.3%', background: '#0f294a' }} title="1 km Fiber ($240)" />
                <div style={{ width: '12.8%', background: '#c81e4b' }} title="VCSEL + Driver ($54.50)" />
                <div style={{ width: '13.1%', background: '#0e7490' }} title="PIN + TIA + Rx ($56.10)" />
                <div style={{ width: '17.8%', background: '#94a3b8' }} title="PCBs + Enclosures ($76.00)" />
              </div>
            </div>

            <div className="lab-card" style={{ padding: 22 }}>
              <div className="mono" style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 700, marginBottom: 6 }}>ELECTRICAL POWER BUDGET (Tx + Rx)</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
                <div>
                  <div className="mono" style={{ fontSize: '1.85rem', fontWeight: 700, color: '#059669' }}>289.7 mW</div>
                  <div style={{ fontSize: '0.82rem', color: '#475569' }}>Design B: VCSEL (−28.5% electrical power)</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="mono" style={{ fontSize: '1.3rem', fontWeight: 700, color: '#b91c1c' }}>405.2 mW</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Design A: LED (100 mA drive)</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }} className="mono">
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#059669', marginBottom: 2 }}>VCSEL: Tx 108.9 mW + Rx 180.8 mW</div>
                  <div style={{ height: 8, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                    <div style={{ width: '71.5%', height: '100%', background: '#059669' }} />
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#c26d0a', marginBottom: 2 }}>LED: Tx 224.4 mW + Rx 180.8 mW</div>
                  <div style={{ height: 8, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                    <div style={{ width: '100%', height: '100%', background: '#d97706' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lab-card" style={{ padding: 18, overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Component</th>
                  <th>Part Number</th>
                  <th>Qty</th>
                  <th>Design A (LED)</th>
                  <th>Design B (VCSEL)</th>
                  <th>Distributor</th>
                </tr>
              </thead>
              <tbody>
                {BOM_ITEMS.map((item, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{item.name}</td>
                    <td className="mono" style={{ fontSize: '0.8rem', color: '#475569' }}>{item.part}</td>
                    <td className="mono">{item.qty}</td>
                    <td className="mono">${item.costA.toFixed(2)}</td>
                    <td className="mono" style={{ fontWeight: 700, color: '#0f294a' }}>${item.costB.toFixed(2)}</td>
                    <td style={{ color: '#475569' }}>{item.vendor}</td>
                  </tr>
                ))}
                <tr style={{ background: '#eef2f7' }} className="mono">
                  <td colSpan={3} style={{ fontWeight: 700, color: '#0f294a' }}>TOTAL ESTIMATED BOM (USD · DECEMBER 2026)</td>
                  <td style={{ fontWeight: 700 }}>$387.23</td>
                  <td style={{ fontWeight: 700, color: '#059669' }}>$426.60 (+10.2%)</td>
                  <td style={{ color: '#059669', fontWeight: 700 }}>Verified</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 11: PROJECT DELIVERABLES ==================== */}
      <section id="downloads">
        <div className="container">
          <div className="section-header">
            <div className="section-index">{t.sections.dlIdx}</div>
            <h2 className="section-title">{t.sections.dlTitle}</h2>
            <p className="section-subtitle">{t.sections.dlSub}</p>
          </div>

          <div className="grid-3">
            {DOWNLOAD_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <a
                  key={card.href}
                  href={card.href}
                  download
                  onClick={() => soundEngine.playClick()}
                  className="lab-card"
                  style={{ padding: 20, textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ width: 38, height: 38, borderRadius: 8, background: '#eef2f7', border: `1px solid ${card.col}44`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={19} color={card.col} />
                    </div>
                    <span className="mono" style={{ fontSize: '0.7rem', fontWeight: 700, color: card.col, background: '#f8fafc', border: '1px solid var(--border-light)', padding: '2px 8px', borderRadius: 6 }}>
                      {card.badge}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.04rem' }}>{lang === 'ar' ? card.titleAr : card.titleEn}</h3>
                  <p style={{ fontSize: '0.84rem', color: '#475569', flex: 1 }}>{card.desc}</p>
                  <div className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: card.col, fontSize: '0.8rem', fontWeight: 700 }}>
                    <Download size={14} /> {lang === 'ar' ? 'تحميل الملف' : 'Download File'}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== SECTION 12: ACADEMIC CREDITS ==================== */}
      <section id="team" className="alt-bg" style={{ borderBottom: 'none', paddingBottom: 56 }}>
        <div className="container">
          <div className="section-header">
            <div className="section-index">{t.sections.teamIdx}</div>
            <h2 className="section-title">{t.sections.teamTitle}</h2>
          </div>

          <div className="grid-2" style={{ marginBottom: 20 }}>
            {TEAM.members.map((m) => (
              <div key={m.initials} className="lab-card" style={{ padding: 22, display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{
                  width: 54, height: 54, borderRadius: 12, flexShrink: 0,
                  background: '#0f294a', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: '1.15rem'
                }}>
                  {m.initials}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: 2 }}>{m.nameEn}</h3>
                  <div style={{ fontSize: '0.94rem', color: '#0e7490', fontFamily: 'Cairo, sans-serif', fontWeight: 700, marginBottom: 4 }}>
                    {m.nameAr}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#475569' }}>
                    {lang === 'ar' ? m.roleAr : m.roleEn}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lab-card" style={{ padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <img src="./images/zagazig-logo.jpg" alt="Zagazig University Faculty of Engineering" style={{ height: 52, display: 'block' }} />
              <div>
                <div style={{ fontWeight: 700, color: '#0f294a', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <GraduationCap size={18} color="#0e7490" />
                  {lang === 'ar' ? TEAM.universityAr : TEAM.universityEn}
                </div>
                <div style={{ fontSize: '0.86rem', color: '#475569' }}>
                  {lang === 'ar' ? `${TEAM.deptAr} · ${TEAM.courseAr}` : `${TEAM.deptEn} · ${TEAM.courseEn}`}
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0e7490', marginTop: 3 }}>
                  {lang === 'ar' ? TEAM.supervisorAr : TEAM.supervisorEn}
                </div>
              </div>
            </div>

            <a href={TEAM.repoUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
              <Github size={16} /> View GitHub Repository
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
