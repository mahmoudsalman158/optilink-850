import React, { useRef } from 'react';
import { Download, FileText, Presentation, Code2, BookOpen, ExternalLink, Github, GraduationCap, Film } from 'lucide-react';
import { TEAM } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';
import StickmanGuide from '../components/StickmanGuide';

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

// Strictly 5 authentic academic engineering deliverables (no private study/Q&A notes)
const DOWNLOAD_CARDS = [
  {
    icon: FileText, col: '#fb7185',
    titleEn: 'Final Technical Report (PDF)', titleAr: 'التقرير الفني النهائي (PDF)',
    desc: '34-page Zagazig University formatted report (Times New Roman 12 pt, 1.5 spacing, all 11 sections & appendices).',
    href: './downloads/Optoelectronics_Final_Project_Report.pdf', badge: 'PDF · 34 Pages'
  },
  {
    icon: BookOpen, col: '#60a5fa',
    titleEn: 'Technical Report Source (DOCX)', titleAr: 'ملف التقرير الأصلي (Word)',
    desc: 'Editable Microsoft Word source document with native tables, SI calculations, and embedded 300-DPI plots.',
    href: './downloads/Optoelectronics_Final_Project_Report.docx', badge: 'DOCX · Editable'
  },
  {
    icon: Presentation, col: '#fbbf24',
    titleEn: 'Technical Presentation (PPTX)', titleAr: 'العرض التقديمي (14 شريحة)',
    desc: '14-slide 16:9 widescreen presentation covering specifications, hardware audit, budgets, and 3-way verification.',
    href: './downloads/Optoelectronics_Final_Project_Presentation.pptx', badge: 'PPTX · 14 Slides'
  },
  {
    icon: Code2, col: '#38bdf8',
    titleEn: 'MATLAB, 3D & Simulink Suite (.zip)', titleAr: 'أكواد MATLAB 3D وموديل Simulink',
    desc: 'Runnable MATLAB R2021a engine + generate_matlab_3d_surfaces.m + optical_link_100Mbps_850nm.slx.',
    href: './downloads/OptiLink850_MATLAB_Simulink_Suite.zip', badge: 'ZIP · .m + 3D + .slx'
  },
  {
    icon: ExternalLink, col: '#34d399',
    titleEn: 'OptiSystem Calibration Sheet', titleAr: 'دليل معايرة OptiSystem',
    desc: '1:1 datasheet-calibrated OptiSystem block & parameter blueprint matching our interactive Story Workbench.',
    href: './downloads/OptiSystem_Setup_Blueprint.md', badge: 'MD · Blueprint'
  },
];

const CHAPTERS = [
  { t: 0, label: '00:00 · Intro & 850 nm Link' },
  { t: 35, label: '00:35 · LED Dispersion Limit' },
  { t: 75, label: '01:15 · VCSEL & 5 kΩ TIA' },
  { t: 115, label: '01:55 · MATLAB & Simulink' },
];

export default function VerificationVideoBomDownloads({ lang, t }) {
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
      {/* ==================== STICKMAN EXPLAINER CINEMA ==================== */}
      <section id="video" style={{ paddingTop: 28 }}>
        <div className="container">
          <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ flex: 1, minWidth: 280 }}>
              <div className="section-index">{t.sections.vidIdx}</div>
              <h2 className="section-title">{t.sections.vidTitle}</h2>
              <p className="section-subtitle">{t.sections.vidSub}</p>
            </div>
            <div style={{ maxWidth: 380, width: '100%' }}>
              <StickmanGuide
                compact
                mood="director"
                accentColor="#fb7185"
                caption={lang === 'ar' ? 'أكشن! 🎬 سينما الـ Stickman بـ 60 إطار/ثانية' : 'Action! 🎬 Stickman Photonics Cinema (60 fps)'}
                subcaption={lang === 'ar' ? 'اضغط على أي فصل تحت الفيديو عشان تنط مباشرة لأهم لحظة في القصة.' : 'Use the chapter markers below the screen to jump straight to key engineering scenes.'}
              />
            </div>
          </div>

          <div className="instrument-frame">
            <div className="instrument-bar">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: '#f8fafc', fontWeight: 700 }}>
                <Film size={14} color="#fb7185" /> STICKMAN VS. OPTICAL FIBER · 1080P · 60 FPS MASTER
              </span>
              <span style={{ color: '#94a3b8' }}>Full 16:9 Uncropped Frame · Interactive Chapter Jump</span>
            </div>
            <div style={{ padding: 16, background: '#050811' }}>
              <video
                ref={videoRef}
                src="./media/explainer.mp4"
                controls
                playsInline
                preload="metadata"
                style={{ width: '100%', aspectRatio: '16 / 9', maxHeight: 580, objectFit: 'contain', borderRadius: 10, background: '#000', display: 'block', border: '1px solid var(--border-subtle)' }}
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

      {/* ==================== BOM & POWER BUDGET ==================== */}
      <section id="bom">
        <div className="container">
          <div className="section-header">
            <div className="section-index">{t.sections.bomIdx}</div>
            <h2 className="section-title">{t.sections.bomTitle}</h2>
            <p className="section-subtitle">{t.sections.bomSub}</p>
          </div>

          <div className="grid-2" style={{ marginBottom: 20 }}>
            <div className="glass-card" style={{ padding: 22 }}>
              <div className="mono" style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 700, marginBottom: 6 }}>TOTAL PROTOTYPE BOM (USD · DEC 2026)</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
                <div>
                  <div className="mono" style={{ fontSize: '1.85rem', fontWeight: 700, color: '#f8fafc' }}>$426.60</div>
                  <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Design B: VCSEL (+$39.37 / +10.2% vs LED)</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="mono" style={{ fontSize: '1.3rem', fontWeight: 700, color: '#fbbf24' }}>$387.23</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Design A: LED</div>
                </div>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: 7 }}>1.0 km OM3 fiber ($240) accounts for 62% of fixed link cost</div>
              <div style={{ height: 10, borderRadius: 999, background: '#1e293b', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: '56.3%', background: '#38bdf8' }} title="1 km Fiber ($240)" />
                <div style={{ width: '12.8%', background: '#f43f5e' }} title="VCSEL + Driver ($54.50)" />
                <div style={{ width: '13.1%', background: '#10b981' }} title="PIN + TIA + Rx ($56.10)" />
                <div style={{ width: '17.8%', background: '#64748b' }} title="PCBs + Enclosures ($76.00)" />
              </div>
            </div>

            <div className="glass-card" style={{ padding: 22 }}>
              <div className="mono" style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 700, marginBottom: 6 }}>ELECTRICAL POWER BUDGET (Tx + Rx)</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
                <div>
                  <div className="mono" style={{ fontSize: '1.85rem', fontWeight: 700, color: '#34d399' }}>289.7 mW</div>
                  <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Design B: VCSEL (−28.5% electrical power)</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="mono" style={{ fontSize: '1.3rem', fontWeight: 700, color: '#fda4af' }}>405.2 mW</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Design A: LED (100 mA drive)</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }} className="mono">
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#34d399', marginBottom: 2 }}>VCSEL: Tx 108.9 mW + Rx 180.8 mW</div>
                  <div style={{ height: 8, borderRadius: 999, background: '#1e293b', overflow: 'hidden' }}>
                    <div style={{ width: '71.5%', height: '100%', background: '#10b981' }} />
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#fbbf24', marginBottom: 2 }}>LED: Tx 224.4 mW + Rx 180.8 mW</div>
                  <div style={{ height: 8, borderRadius: 999, background: '#1e293b', overflow: 'hidden' }}>
                    <div style={{ width: '100%', height: '100%', background: '#f59e0b' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: 18, overflowX: 'auto' }}>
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
                    <td className="mono" style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{item.part}</td>
                    <td className="mono">{item.qty}</td>
                    <td className="mono">${item.costA.toFixed(2)}</td>
                    <td className="mono" style={{ fontWeight: 700, color: '#38bdf8' }}>${item.costB.toFixed(2)}</td>
                    <td style={{ color: '#94a3b8' }}>{item.vendor}</td>
                  </tr>
                ))}
                <tr style={{ background: 'rgba(14,165,233,0.10)' }} className="mono">
                  <td colSpan={3} style={{ fontWeight: 700, color: '#f8fafc' }}>TOTAL ESTIMATED BOM (USD · DECEMBER 2026)</td>
                  <td style={{ fontWeight: 700 }}>$387.23</td>
                  <td style={{ fontWeight: 700, color: '#34d399' }}>$426.60 (+10.2%)</td>
                  <td style={{ color: '#34d399', fontWeight: 700 }}>Verified</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ==================== PROJECT DELIVERABLES (5 CARDS ONLY) ==================== */}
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
                  className="glass-card"
                  style={{ padding: 20, textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: `${card.col}1a`, border: `1px solid ${card.col}44`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={19} color={card.col} />
                    </div>
                    <span className="mono" style={{ fontSize: '0.7rem', fontWeight: 700, color: card.col, background: '#060a14', border: '1px solid var(--border-subtle)', padding: '3px 9px', borderRadius: 6 }}>
                      {card.badge}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', color: '#f8fafc' }}>{lang === 'ar' ? card.titleAr : card.titleEn}</h3>
                  <p style={{ fontSize: '0.84rem', color: '#94a3b8', flex: 1 }}>{card.desc}</p>
                  <div className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: card.col, fontSize: '0.8rem', fontWeight: 700 }}>
                    <Download size={14} /> {lang === 'ar' ? 'تحميل الملف' : 'Download File'}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== ACADEMIC CREDITS ==================== */}
      <section id="team" style={{ paddingBottom: 56 }}>
        <div className="container">
          <div className="section-header">
            <div className="section-index">{t.sections.teamIdx}</div>
            <h2 className="section-title">{t.sections.teamTitle}</h2>
          </div>

          <div className="grid-2" style={{ marginBottom: 20 }}>
            {TEAM.members.map((m) => (
              <div key={m.initials} className="glass-card" style={{ padding: 22, display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{
                  width: 54, height: 54, borderRadius: 12, flexShrink: 0,
                  background: 'linear-gradient(135deg, #0ea5e9, #0284c7)', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: '1.15rem',
                  boxShadow: '0 6px 18px rgba(14,165,233,0.3)'
                }}>
                  {m.initials}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.08rem', marginBottom: 2, color: '#f8fafc' }}>{m.nameEn}</h3>
                  <div style={{ fontSize: '0.94rem', color: '#38bdf8', fontFamily: 'Cairo, sans-serif', fontWeight: 700, marginBottom: 4 }}>
                    {m.nameAr}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                    {lang === 'ar' ? m.roleAr : m.roleEn}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card" style={{ padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ background: '#ffffff', padding: '5px 8px', borderRadius: 8 }}>
                <img src="./images/zagazig-logo.jpg" alt="Zagazig University Faculty of Engineering" style={{ height: 48, display: 'block' }} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <GraduationCap size={18} color="#38bdf8" />
                  {lang === 'ar' ? TEAM.universityAr : TEAM.universityEn}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                  {lang === 'ar' ? `${TEAM.deptAr} · ${TEAM.courseAr}` : `${TEAM.deptEn} · ${TEAM.courseEn}`}
                </div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#38bdf8', marginTop: 3 }}>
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
