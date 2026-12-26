import React, { useState } from 'react';
import { Download, FileText, Presentation, Code2, BookOpen, ExternalLink, Github, GraduationCap, ChevronDown, ChevronUp, CheckCircle2, XCircle } from 'lucide-react';
import { TEAM } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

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

const DOWNLOAD_CARDS = [
  {
    icon: FileText, col: '#fb7185',
    titleEn: 'Final Technical Report (PDF)', titleAr: 'التقرير الفني النهائي (PDF)',
    desc: '34-page formatted Zagazig University report (Times New Roman 12 pt, 1.5 spacing, 11 sections + appendices).',
    href: './downloads/Optoelectronics_Final_Project_Report.pdf', badge: 'PDF · 34 Pages'
  },
  {
    icon: BookOpen, col: '#60a5fa',
    titleEn: 'Technical Report Source (DOCX)', titleAr: 'ملف التقرير الأصلي (Word)',
    desc: 'Editable Microsoft Word source document with native tables, SI calculations, and embedded 300-DPI figures.',
    href: './downloads/Optoelectronics_Final_Project_Report.docx', badge: 'DOCX · Source'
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
    desc: 'Runnable MATLAB R2021a engine, generate_matlab_3d_surfaces.m, and optical_link_100Mbps_850nm.slx.',
    href: './downloads/OptiLink850_MATLAB_Simulink_Suite.zip', badge: 'ZIP · .m + 3D + .slx'
  },
  {
    icon: ExternalLink, col: '#34d399',
    titleEn: 'OptiSystem Calibration Sheet', titleAr: 'دليل معايرة OptiSystem',
    desc: '1:1 datasheet-calibrated OptiSystem block and parameter blueprint synchronized with our virtual workbench.',
    href: './downloads/OptiSystem_Setup_Blueprint.md', badge: 'MD · Blueprint'
  },
];

export default function DeliverablesCompactSection({ lang, t }) {
  const [showBom, setShowBom] = useState(false);

  return (
    <>
      {/* UNIFIED DESIGN TRADEOFF + EXPANDABLE BOM */}
      <section id="decision">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
            <div>
              <div className="section-index">
                {lang === 'ar' ? 'المقارنة الهندسية النهائية والتكلفة' : 'ENGINEERING DECISION MATRIX · COST & ENERGY'}
              </div>
              <h2 className="section-title">
                {lang === 'ar' ? 'Design A (LED) مقابل Design B (VCSEL) وتفاصيل الـ BOM' : 'Design A (LED) vs. Design B (VCSEL) Tradeoff Summary'}
              </h2>
            </div>
            <button className="btn btn-outline" onClick={() => { soundEngine.playClick(); setShowBom((v) => !v); }}>
              {showBom ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {showBom
                ? (lang === 'ar' ? 'إخفاء جدول الـ BOM المفصل' : 'Hide Detailed BOM')
                : (lang === 'ar' ? 'عرض جدول الأسعار المفصل (8 بنود)' : 'Inspect Full 8-Item BOM')}
            </button>
          </div>

          <div className="grid-2" style={{ marginBottom: showBom ? 18 : 0 }}>
            <div className="glass-card" style={{ padding: 20, borderTop: '3px solid #f59e0b' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: '1.08rem' }}>Design A: 850 nm LED (OPF372A)</h3>
                <span className="badge badge-fail"><XCircle size={12} /> FAILS 100 Mbps @ 1 km</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }} className="mono">
                <div style={{ background: '#060a14', padding: '9px 11px', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.62rem', color: '#64748b' }}>RISE TIME / CHROMATIC</div>
                  <div style={{ fontSize: '0.84rem', color: '#fda4af', fontWeight: 700, marginTop: 2 }}>8.71 ns / 4.89 ns</div>
                </div>
                <div style={{ background: '#060a14', padding: '9px 11px', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.62rem', color: '#64748b' }}>BER FLOOR @ 1 KM</div>
                  <div style={{ fontSize: '0.84rem', color: '#fda4af', fontWeight: 700, marginTop: 2 }}>1.35 × 10⁻⁸ (&gt; 10⁻⁹)</div>
                </div>
                <div style={{ background: '#060a14', padding: '9px 11px', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.62rem', color: '#64748b' }}>ELECTRICAL POWER</div>
                  <div style={{ fontSize: '0.84rem', color: '#fbbf24', fontWeight: 700, marginTop: 2 }}>405.2 mW (100 mA)</div>
                </div>
                <div style={{ background: '#060a14', padding: '9px 11px', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.62rem', color: '#64748b' }}>PROTOTYPE BOM (DEC 2026)</div>
                  <div style={{ fontSize: '0.84rem', color: '#e2e8f0', fontWeight: 700, marginTop: 2 }}>$387.23 USD</div>
                </div>
              </div>
            </div>

            <div className="glass-card" style={{ padding: 20, borderTop: '3px solid #10b981' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: '1.08rem' }}>Design B: 850 nm VCSEL (OPV314YAT)</h3>
                <span className="badge badge-pass"><CheckCircle2 size={12} /> SELECTED · ALL PASS</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }} className="mono">
                <div style={{ background: '#060a14', padding: '9px 11px', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.62rem', color: '#64748b' }}>RISE TIME / CHROMATIC</div>
                  <div style={{ fontSize: '0.84rem', color: '#34d399', fontWeight: 700, marginTop: 2 }}>3.50 ns / 0.059 ns</div>
                </div>
                <div style={{ background: '#060a14', padding: '9px 11px', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.62rem', color: '#64748b' }}>POWER MARGIN / ERRORS</div>
                  <div style={{ fontSize: '0.84rem', color: '#34d399', fontWeight: 700, marginTop: 2 }}>+28.71 dB / 0 Errors</div>
                </div>
                <div style={{ background: '#060a14', padding: '9px 11px', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.62rem', color: '#64748b' }}>ELECTRICAL POWER</div>
                  <div style={{ fontSize: '0.84rem', color: '#38bdf8', fontWeight: 700, marginTop: 2 }}>289.7 mW (−28.5%)</div>
                </div>
                <div style={{ background: '#060a14', padding: '9px 11px', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.62rem', color: '#64748b' }}>PROTOTYPE BOM (DEC 2026)</div>
                  <div style={{ fontSize: '0.84rem', color: '#f8fafc', fontWeight: 700, marginTop: 2 }}>$426.60 (+10.2%)</div>
                </div>
              </div>
            </div>
          </div>

          {showBom && (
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
          )}
        </div>
      </section>

      {/* CLEAN 5-CARD DELIVERABLES ARCHIVE + COMPACT ACADEMIC CREDITS */}
      <section id="downloads" style={{ paddingBottom: 56 }}>
        <div className="container">
          <div className="section-header">
            <div className="section-index">{t.sections.dlIdx}</div>
            <h2 className="section-title">{t.sections.dlTitle}</h2>
            <p className="section-subtitle">{t.sections.dlSub}</p>
          </div>

          <div className="grid-3" style={{ marginBottom: 28 }}>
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
                    <div style={{ width: 38, height: 38, borderRadius: 9, background: `${card.col}1a`, border: `1px solid ${card.col}44`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={18} color={card.col} />
                    </div>
                    <span className="mono" style={{ fontSize: '0.69rem', fontWeight: 700, color: card.col, background: '#060a14', border: '1px solid var(--border-subtle)', padding: '3px 9px', borderRadius: 6 }}>
                      {card.badge}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.02rem', color: '#f8fafc' }}>{lang === 'ar' ? card.titleAr : card.titleEn}</h3>
                  <p style={{ fontSize: '0.82rem', color: '#94a3b8', flex: 1 }}>{card.desc}</p>
                  <div className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: card.col, fontSize: '0.78rem', fontWeight: 700 }}>
                    <Download size={14} /> {lang === 'ar' ? 'تحميل الملف' : 'Download File'}
                  </div>
                </a>
              );
            })}
          </div>

          {/* Single Clean Academic Credits Bar */}
          <div className="glass-card" style={{ padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ background: '#ffffff', padding: '5px 8px', borderRadius: 8 }}>
                <img src="./images/zagazig-logo.jpg" alt="Zagazig University Faculty of Engineering" style={{ height: 48, display: 'block' }} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <GraduationCap size={17} color="#38bdf8" />
                  {lang === 'ar' ? TEAM.universityAr : TEAM.universityEn}
                </div>
                <div style={{ fontSize: '0.83rem', color: '#94a3b8', marginTop: 2 }}>
                  {TEAM.members[0].nameEn} ({TEAM.members[0].nameAr}) &nbsp;·&nbsp; {TEAM.members[1].nameEn} ({TEAM.members[1].nameAr})
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#38bdf8', marginTop: 3 }}>
                  {lang === 'ar' ? TEAM.supervisorAr : TEAM.supervisorEn}
                </div>
              </div>
            </div>

            <a href={TEAM.repoUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
              <Github size={16} /> GitHub Repository
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
