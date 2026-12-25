import React, { useState, useEffect, Suspense } from 'react';
import { Volume2, VolumeX, Globe, ArrowDown, Activity, ShieldCheck, Layers, Gauge } from 'lucide-react';
import { T, TEAM } from './i18n/translations';
import { soundEngine } from './audio/soundEngine';
import HeroFiberScene from './scenes/HeroFiberScene';
import HardwareExplorer3D from './scenes/HardwareExplorer3D';
import PhotonJourney from './sections/PhotonJourney';
import WorkflowSection from './sections/WorkflowSection';
import LiveSimulatorSection from './sections/LiveSimulatorSection';
import Analytics3DSection from './sections/Analytics3DSection';
import LedVsVcselBattle from './sections/LedVsVcselBattle';
import VerificationVideoBomDownloads from './sections/VerificationVideoBomDownloads';

export default function App() {
  const [soundOn, setSoundOn] = useState(false);
  const [lang, setLang] = useState('en');
  const [heroSource, setHeroSource] = useState('vcsel');

  const t = T[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const toggleSound = async () => {
    const next = !soundOn;
    setSoundOn(next);
    if (next && !soundEngine.initialized) {
      await soundEngine.init(true);
    } else {
      soundEngine.setEnabled(next);
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* ==================== INSTITUTIONAL TOP BAR ==================== */}
      <nav className="top-nav">
        <div className="container nav-inner">
          <a href="#hero" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <img src="./images/zagazig-logo.jpg" alt="Zagazig Engineering" style={{ height: 32, display: 'block' }} />
            <div style={{ borderLeft: '1px solid var(--border-light)', paddingLeft: 10, lineHeight: 1.15 }}>
              <div style={{ fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: '#0f294a', fontSize: '0.96rem' }}>
                OptiLink <span style={{ color: '#0e7490' }}>850</span>
              </div>
              <div className="mono" style={{ fontSize: '0.64rem', color: '#64748b' }}>100 Mbps · 1 km · OM3</div>
            </div>
          </a>

          <ul className="nav-links">
            <li><a href="#requirements">{t.nav.specs}</a></li>
            <li><a href="#journey">{t.nav.journey}</a></li>
            <li><a href="#explorer">{t.nav.explorer}</a></li>
            <li><a href="#workflow">{t.nav.workflow}</a></li>
            <li><a href="#simulator">{t.nav.simulator}</a></li>
            <li><a href="#analytics">{t.nav.analytics}</a></li>
            <li><a href="#compare">{t.nav.compare}</a></li>
            <li><a href="#video">{t.nav.video}</a></li>
            <li><a href="#downloads">{t.nav.downloads}</a></li>
          </ul>

          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <button
              className="btn btn-outline"
              style={{ padding: '6px 10px', fontSize: '0.78rem' }}
              onClick={() => { soundEngine.playClick(); setLang((l) => (l === 'en' ? 'ar' : 'en')); }}
            >
              <Globe size={14} /> {lang === 'en' ? 'عربي' : 'EN'}
            </button>
            <button
              className="btn btn-outline"
              style={{ padding: '6px 9px', borderColor: soundOn ? '#0e7490' : undefined }}
              onClick={toggleSound}
              title={soundOn ? 'Mute Lab Audio' : 'Enable Subtle Instrument Audio'}
              aria-label="Toggle Instrument Audio"
            >
              {soundOn ? <Volume2 size={15} color="#0e7490" /> : <VolumeX size={15} color="#64748b" />}
            </button>
          </div>
        </div>
      </nav>

      {/* ==================== HERO: RESEARCH HEADER + 3D RAY-TRACING BENCH ==================== */}
      <section id="hero" style={{ paddingTop: 44, paddingBottom: 56 }}>
        <div className="container">
          {/* Paper Metadata Header */}
          <div style={{ maxWidth: 960, marginBottom: 28 }}>
            <div className="section-index">{t.hero.eyebrow}</div>
            <h1 style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.85rem)', fontWeight: 700, lineHeight: 1.16, marginBottom: 14, color: '#0f294a' }}>
              {t.hero.title}
            </h1>
            <p style={{ color: '#475569', fontSize: '1.02rem', marginBottom: 18 }}>
              {t.hero.lead}
            </p>

            {/* Authors & Supervision Line */}
            <div style={{
              display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 20px',
              padding: '12px 16px', background: '#ffffff', border: '1px solid var(--border-light)',
              borderRadius: 10, marginBottom: 20, fontSize: '0.88rem'
            }}>
              <div>
                <span style={{ color: '#64748b' }}>{lang === 'ar' ? 'إعداد: ' : 'Authors: '}</span>
                <strong style={{ color: '#0f294a' }}>{lang === 'ar' ? TEAM.members[0].nameAr : TEAM.members[0].nameEn}</strong>
                <span style={{ color: '#94a3b8' }}> &nbsp;|&nbsp; </span>
                <strong style={{ color: '#0f294a' }}>{lang === 'ar' ? TEAM.members[1].nameAr : TEAM.members[1].nameEn}</strong>
              </div>
              <div style={{ color: '#0e7490', fontWeight: 700 }}>
                {lang === 'ar' ? TEAM.supervisorAr : TEAM.supervisorEn}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <a href="#simulator" className="btn btn-primary" onClick={() => soundEngine.playClick()}>
                <Activity size={16} /> {t.hero.ctaSim}
              </a>
              <a href="#downloads" className="btn btn-outline" onClick={() => soundEngine.playClick()}>
                <ArrowDown size={16} /> {t.hero.ctaDl}
              </a>
            </div>
          </div>

          {/* 3D Graded-Index Ray-Tracing Optical Bench + Macro Cutaway Companion */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.65fr) minmax(0, 0.85fr)', gap: 20 }} className="hero-bench-grid">
            <div className="instrument-frame" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="instrument-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="inst-led" style={{ background: heroSource === 'vcsel' ? '#fb7185' : '#fbbf24' }} />
                  <span>3D GRADED-INDEX OM3 RAY-TRACING BENCH (50/125 µm)</span>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className={`btn btn-inst ${heroSource === 'vcsel' ? 'active-laser' : ''}`}
                    onClick={() => { soundEngine.playClick(); setHeroSource('vcsel'); }}
                  >
                    VCSEL · Δλ=0.6 nm (In-Phase)
                  </button>
                  <button
                    className={`btn btn-inst ${heroSource === 'led' ? 'active-amber' : ''}`}
                    onClick={() => { soundEngine.playClick(); setHeroSource('led'); }}
                  >
                    LED · Δλ=50 nm (Chromatic Split)
                  </button>
                </div>
              </div>

              <div style={{ height: 375, position: 'relative' }}>
                <Suspense fallback={<div style={{ padding: 48, textAlign: 'center', color: '#94a3b8' }}>Initializing 3D Graded-Index Ray-Tracing Engine...</div>}>
                  <HeroFiberScene sourceMode={heroSource} />
                </Suspense>
              </div>

              <div style={{
                padding: '9px 16px', background: '#070d19', borderTop: '1px solid rgba(148,163,184,0.16)',
                display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: '0.73rem', color: '#94a3b8'
              }} className="mono">
                <span>
                  {heroSource === 'vcsel'
                    ? 'Restricted Launch (EMB 2000 MHz·km): paraxial sinusoidal modes + negligible 59 ps chromatic walk-off'
                    : 'Overfilled Launch (OFL 1500 MHz·km): high-angle rays + 825/850/875 nm group-velocity spread (4.89 ns!)'}
                </span>
                <span>Drag to Orbit 360°</span>
              </div>
            </div>

            {/* Right Companion: Macro Cutaway Optical Sub-Assembly + Wavelength Note */}
            <div className="lab-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <div className="mono" style={{ fontSize: '0.7rem', color: '#0e7490', fontWeight: 700, marginBottom: 6 }}>
                  OPTICAL SUB-ASSEMBLY COUPLING MODEL
                </div>
                <img
                  src="./images/hero-macro.jpg"
                  alt="850 nm VCSEL chip coupling through ball lens into 50/125 um OM3 core"
                  style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover', borderRadius: 8, display: 'block', border: '1px solid var(--border-light)' }}
                />
              </div>
              <div style={{ fontSize: '0.86rem', color: '#334155', lineHeight: 1.55 }}>
                <strong style={{ color: '#0f294a' }}>OPV314YAT VCSEL Coupling:</strong> Integrated ball lens focuses the narrow vertical cavity beam directly into the 50 µm parabolic-index core (<span className="mono">NA = 0.20</span>), coupling <span className="mono">−2.22 dBm</span> average power at just <span className="mono">7 mA</span> drive.
              </div>
              <div style={{
                marginTop: 'auto', padding: '10px 12px', borderRadius: 8, background: '#f8fafc',
                border: '1px solid var(--border-light)', fontSize: '0.78rem', color: '#475569'
              }}>
                <strong style={{ color: '#c81e4b' }}>Note: </strong>{t.hero.wavelengthNote}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 01: BASELINE SPECS KPI STRIP ==================== */}
      <section id="requirements">
        <div className="container">
          <div className="section-header">
            <div className="section-index">{t.sections.reqIdx}</div>
            <h2 className="section-title">{t.sections.reqTitle}</h2>
            <p className="section-subtitle">{t.sections.reqSub}</p>
          </div>

          <div className="grid-4">
            {[
              { icon: Gauge, col: '#0f294a', val: '100 Mbps', lbl: 'OOK-NRZ Bit Rate', sub: 'T_b = 10 ns · B_req ≥ 70 MHz · Achieved 99.9 MHz' },
              { icon: Layers, col: '#0e7490', val: '1.0 km', lbl: 'Corning OM3 MMF', sub: '50/125 µm · α ≤ 2.3 dB/km · EMB = 2000 MHz·km' },
              { icon: Activity, col: '#c81e4b', val: '+28.71 dB', lbl: 'Optical Power Margin', sub: 'P_r = −7.82 dBm vs. Sens. −36.53 dBm (0.03 dB match)' },
              { icon: ShieldCheck, col: '#059669', val: 'BER ≤ 10⁻⁹', lbl: 'IEC Class 1 Eye-Safe', sub: '0 Errors (MATLAB & Simulink) · 289.7 mW (−28.5%)' },
            ].map((k, i) => {
              const Icon = k.icon;
              return (
                <div key={i} className="lab-card" style={{ padding: 20, borderTop: `3px solid ${k.col}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.84rem', color: '#475569' }}>{k.lbl}</span>
                    <Icon size={18} color={k.col} />
                  </div>
                  <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 700, color: k.col }}>{k.val}</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 6 }}>{k.sub}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== SECTIONS 02 THROUGH 12 ==================== */}
      <PhotonJourney lang={lang} t={t} />
      <HardwareExplorer3D lang={lang} t={t} />
      <WorkflowSection lang={lang} t={t} />
      <LiveSimulatorSection lang={lang} t={t} onSourceChange={setHeroSource} />
      <Analytics3DSection lang={lang} t={t} />
      <LedVsVcselBattle lang={lang} t={t} />
      <VerificationVideoBomDownloads lang={lang} t={t} />

      <style>{`
        @media (max-width: 960px) { .hero-bench-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
