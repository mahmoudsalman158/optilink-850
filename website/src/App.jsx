import React, { useState, useEffect, Suspense } from 'react';
import {
  Volume2, VolumeX, Globe, Activity, ShieldCheck, Layers, Gauge,
  Compass, Workflow, Cpu, Box, Film, ArrowRight
} from 'lucide-react';
import { T, TEAM } from './i18n/translations';
import { soundEngine } from './audio/soundEngine';
import PhotonCursorLayer from './components/PhotonCursorLayer';
import StickmanGuide from './components/StickmanGuide';
import HeroFiberScene from './scenes/HeroFiberScene';
import HardwareExplorer3D from './scenes/HardwareExplorer3D';
import PhotonJourney from './sections/PhotonJourney';
import WorkflowSection from './sections/WorkflowSection';
import OptiSystemStoryWorkbench from './sections/OptiSystemStoryWorkbench';
import LiveSimulatorSection from './sections/LiveSimulatorSection';
import SimulinkShowcaseSection from './sections/SimulinkShowcaseSection';
import Matlab3DStudioSection from './sections/Matlab3DStudioSection';
import LedVsVcselBattle from './sections/LedVsVcselBattle';
import VerificationVideoBomDownloads from './sections/VerificationVideoBomDownloads';

const WORKSPACES = [
  { id: 'overview', num: '01', icon: Compass, en: 'Lab Overview', ar: 'الرئيسية والـ 3D' },
  { id: 'optisystem', num: '02', icon: Workflow, en: 'OptiSystem Story', ar: 'قصة OptiSystem' },
  { id: 'simulator', num: '03', icon: Cpu, en: 'Scope & Simulink', ar: 'الأوسيلوسكوب و Simulink' },
  { id: 'matlab3d', num: '04', icon: Box, en: 'MATLAB 3D Studio', ar: 'استوديو MATLAB 3D' },
  { id: 'deliverables', num: '05', icon: Film, en: 'Cinema & Files', ar: 'الفيديو والملفات' },
];

export default function App() {
  const [activeWs, setActiveWs] = useState(() => {
    const hash = (typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '');
    return WORKSPACES.some((w) => w.id === hash) ? hash : 'overview';
  });
  const [soundOn, setSoundOn] = useState(false);
  const [lang, setLang] = useState('en');
  const [heroSource, setHeroSource] = useState('vcsel');

  const t = T[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace('#', '');
      if (WORKSPACES.some((w) => w.id === h)) setActiveWs(h);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const switchWorkspace = (wsId) => {
    soundEngine.playClick();
    setActiveWs(wsId);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${wsId}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleSound = async () => {
    const next = !soundOn;
    setSoundOn(next);
    if (next && !soundEngine.initialized) {
      await soundEngine.init(true);
    } else {
      soundEngine.setEnabled(next);
    }
  };

  const currentIdx = WORKSPACES.findIndex((w) => w.id === activeWs);
  const nextWs = WORKSPACES[(currentIdx + 1) % WORKSPACES.length];

  return (
    <div style={{ position: 'relative', minHeight: '100vh', zIndex: 10 }}>
      {/* Mouse-Interactive Optical Spotlight & Click Photon Sparks */}
      <PhotonCursorLayer />

      {/* ==================== STUDIO WORKSPACE NAVBAR ==================== */}
      <nav className="top-nav">
        <div className="container nav-inner">
          <button
            onClick={() => switchWorkspace('overview')}
            style={{
              display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none',
              cursor: 'pointer', textAlign: 'start', padding: 0
            }}
          >
            <div style={{ background: '#ffffff', padding: '3px 6px', borderRadius: 7, display: 'flex', alignItems: 'center' }}>
              <img src="./images/zagazig-logo.jpg" alt="Zagazig Engineering" style={{ height: 28, display: 'block' }} />
            </div>
            <div style={{ lineHeight: 1.15 }}>
              <div style={{ fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: '#f8fafc', fontSize: '0.96rem' }}>
                OptiLink <span style={{ color: '#38bdf8' }}>850</span>
              </div>
              <div className="mono" style={{ fontSize: '0.63rem', color: '#94a3b8' }}>100 Mbps · 1 km · OM3</div>
            </div>
          </button>

          {/* Clean Categorized 5-Workspace Switcher */}
          <div className="workspace-tabs" role="tablist" aria-label="OptiLink 850 Workspaces">
            {WORKSPACES.map((ws) => {
              const Icon = ws.icon;
              const isAct = activeWs === ws.id;
              return (
                <button
                  key={ws.id}
                  role="tab"
                  aria-selected={isAct}
                  className={`ws-tab ${isAct ? 'active' : ''}`}
                  onClick={() => switchWorkspace(ws.id)}
                >
                  <span className="ws-tab-num">{ws.num}</span>
                  <Icon size={14} color={isAct ? '#38bdf8' : '#64748b'} />
                  <span>{lang === 'ar' ? ws.ar : ws.en}</span>
                </button>
              );
            })}
          </div>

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
              style={{ padding: '6px 9px', borderColor: soundOn ? '#38bdf8' : undefined }}
              onClick={toggleSound}
              title={soundOn ? 'Mute Lab Audio' : 'Enable Tactile Instrument Audio'}
              aria-label="Toggle Instrument Audio"
            >
              {soundOn ? <Volume2 size={15} color="#38bdf8" /> : <VolumeX size={15} color="#64748b" />}
            </button>
          </div>
        </div>
      </nav>

      {/* ==================== WORKSPACE 01: LAB OVERVIEW ==================== */}
      {activeWs === 'overview' && (
        <main key="overview" className="workspace-view">
          <section id="hero" style={{ paddingTop: 22, paddingBottom: 42 }}>
            <div className="container">
              {/* Hero Header + Interactive Mouse-Tracking Stickman Companion */}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.38fr) minmax(0, 0.82fr)', gap: 20, alignItems: 'center', marginBottom: 18 }} className="hero-top-grid">
                <div>
                  <div className="section-index">{t.hero.eyebrow}</div>
                  <h1 style={{ fontSize: 'clamp(1.85rem, 3.3vw, 2.7rem)', fontWeight: 700, lineHeight: 1.15, marginBottom: 12, color: '#f8fafc' }}>
                    {t.hero.title}
                  </h1>
                  <p style={{ color: '#94a3b8', fontSize: '0.98rem', marginBottom: 16 }}>
                    {t.hero.lead}
                  </p>

                  {/* Authors & Supervision Pill */}
                  <div className="glass-card" style={{
                    display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 18px',
                    padding: '11px 16px', marginBottom: 18, fontSize: '0.86rem'
                  }}>
                    <div>
                      <span style={{ color: '#64748b' }}>{lang === 'ar' ? 'إعداد: ' : 'Authors: '}</span>
                      <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[0].nameAr : TEAM.members[0].nameEn}</strong>
                      <span style={{ color: '#475569' }}> &nbsp;|&nbsp; </span>
                      <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[1].nameAr : TEAM.members[1].nameEn}</strong>
                    </div>
                    <div style={{ color: '#38bdf8', fontWeight: 700 }}>
                      {lang === 'ar' ? TEAM.supervisorAr : TEAM.supervisorEn}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <button className="btn btn-ruby" onClick={() => switchWorkspace('optisystem')}>
                      <Workflow size={16} /> {lang === 'ar' ? 'ابدأ رحلة قصة OptiSystem' : 'Launch OptiSystem Story'}
                    </button>
                    <button className="btn btn-primary" onClick={() => switchWorkspace('simulator')}>
                      <Activity size={16} /> {t.hero.ctaSim}
                    </button>
                    <button className="btn btn-outline" onClick={() => switchWorkspace('matlab3d')}>
                      <Box size={16} /> {lang === 'ar' ? 'استوديو MATLAB 3D' : 'MATLAB 3D Studio'}
                    </button>
                  </div>
                </div>

                {/* Charming Mouse-Tracking Stickman Photonics Engineer */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <StickmanGuide
                    mood="laser"
                    trackMouse
                    accentColor="#38bdf8"
                    caption={lang === 'ar' ? 'أهلاً بيك في معمل OptiLink 850! حرّك الماوس وشوف الليزر بيتابعك' : 'Welcome to OptiLink 850! Move your mouse — my 850 nm laser tracks you!'}
                    subcaption={lang === 'ar'
                      ? 'صممنا المشروع ده كمعمل تفاعلي متكامل: قصة OptiSystem + محاكي حي + Simulink الحقيقي + رسومات MATLAB 3D + فيلم الـ Stickman!'
                      : 'Explore 5 organized studios above: OptiSystem Story Workbench, Live Oscilloscope & Simulink .slx, Native MATLAB 3D Studio, and our 60 fps Stickman Cinema.'}
                  />
                  {/* Quick 4-Card Workspace Jump Matrix */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {[
                      { id: 'optisystem', lblEn: '02 · OptiSystem Story', lblAr: '02 · قصة OptiSystem', sub: '7 Chapters + Probes', col: '#fb7185' },
                      { id: 'simulator', lblEn: '03 · Scope & Simulink', lblAr: '03 · السيميولينك والـ Eye', sub: 'Live 3-Ch + .slx Model', col: '#38bdf8' },
                      { id: 'matlab3d', lblEn: '04 · MATLAB 3D Lab', lblAr: '04 · أسطح MATLAB 3D', sub: '4 Native 300 DPI + WebGL', col: '#34d399' },
                      { id: 'deliverables', lblEn: '05 · Cinema & Files', lblAr: '05 · الفيديو والملفات', sub: '60fps Video + Report PDF', col: '#fbbf24' },
                    ].map((tile) => (
                      <button
                        key={tile.id}
                        className="glass-card"
                        onClick={() => switchWorkspace(tile.id)}
                        style={{
                          padding: '10px 12px', textAlign: 'start', cursor: 'pointer',
                          borderInlineStart: `3px solid ${tile.col}`
                        }}
                      >
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f8fafc' }}>
                          {lang === 'ar' ? tile.lblAr : tile.lblEn}
                        </div>
                        <div className="mono" style={{ fontSize: '0.67rem', color: '#94a3b8', marginTop: 2 }}>{tile.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mouse-Parallax 3D Graded-Index Optical Fiber Bench + Macro Coupling Model */}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.55fr) minmax(0, 0.85fr)', gap: 18, alignItems: 'stretch' }} className="hero-bench-grid">
                <div className="instrument-frame" style={{ display: 'flex', flexDirection: 'column', minHeight: 390 }}>
                  <div className="instrument-bar">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: '#f8fafc', fontWeight: 700 }}>
                      <span className="inst-led" style={{ background: heroSource === 'vcsel' ? '#f43f5e' : '#f59e0b' }} />
                      3D GRADED-INDEX OM3 RAY-TRACING BENCH · MOUSE PARALLAX ACTIVE
                    </span>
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

                  <div style={{ flex: 1, minHeight: 315, position: 'relative' }}>
                    <Suspense fallback={<div style={{ height: 315, background: '#060a14' }} />}>
                      <HeroFiberScene sourceMode={heroSource} />
                    </Suspense>
                    <div className="mono" style={{
                      position: 'absolute', bottom: 10, left: 12, right: 12,
                      display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6,
                      fontSize: '0.7rem', color: '#cbd5e1', pointerEvents: 'none'
                    }}>
                      <span style={{ background: 'rgba(6,10,20,0.82)', padding: '3px 9px', borderRadius: 5, border: '1px solid rgba(56,189,248,0.28)' }}>
                        {heroSource === 'vcsel'
                          ? 'VCSEL (OPV314YAT): Low-order paraxial rays · t_chrom = 0.059 ns · Open Eye'
                          : 'LED (OPF372A): 875 nm leads 825 nm (D = −97.8 ps/nm·km) · t_chrom = 4.89 ns ISI'}
                      </span>
                      <span style={{ background: 'rgba(6,10,20,0.82)', padding: '3px 9px', borderRadius: 5, color: '#94a3b8' }}>
                        Move cursor to tilt · Drag to orbit
                      </span>
                    </div>
                  </div>
                </div>

                {/* Optical Sub-Assembly Cutaway Card */}
                <div className="glass-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="mono" style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 700 }}>
                    OPTICAL SUB-ASSEMBLY COUPLING MODEL
                  </div>
                  <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border-subtle)', background: '#060a14' }}>
                    <img
                      src="./images/hero-macro.jpg"
                      alt="850 nm VCSEL TO-can coupling via ball lens into 50/125 um OM3 core"
                      style={{ width: '100%', height: 215, objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                  <p style={{ fontSize: '0.83rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                    <strong style={{ color: '#f8fafc' }}>OPV314YAT VCSEL Coupling:</strong> Integrated ball lens focuses the narrow vertical cavity beam directly into the 50 µm parabolic-index core (NA = 0.20), coupling <strong className="mono" style={{ color: '#34d399' }}>−2.22 dBm</strong> at only 7.0 mA average current.
                  </p>
                  <div style={{ marginTop: 'auto', fontSize: '0.73rem', color: '#94a3b8', borderTop: '1px solid var(--border-subtle)', paddingTop: 8 }}>
                    {t.hero.wavelengthNote}
                  </div>
                </div>
              </div>

              {/* Verified KPI Strip */}
              <div className="grid-4" style={{ marginTop: 18 }}>
                {[
                  { icon: Gauge, lbl: 'OPTICAL POWER MARGIN', val: '+28.71 dB', sub: 'P_r −7.82 dBm vs Sens −36.53 dBm', col: '#34d399' },
                  { icon: Activity, lbl: 'SYSTEM RISE TIME / BW', val: '3.50 ns', sub: '99.87 MHz (−3 dB) · 2× Margin', col: '#38bdf8' },
                  { icon: ShieldCheck, lbl: '3-WAY VERIFICATION', val: '0.03 dB', sub: 'Theory = MATLAB = Simulink', col: '#a78bfa' },
                  { icon: Layers, lbl: 'TIA LINEARITY (5 kΩ)', val: '826 mV', sub: '< 1.50 V OPA857 Ceiling (Safe)', col: '#fb7185' },
                ].map((k) => {
                  const Icon = k.icon;
                  return (
                    <div key={k.lbl} className="glass-card" style={{ padding: '16px 18px', borderTop: `2.5px solid ${k.col}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span className="mono" style={{ fontSize: '0.67rem', color: '#94a3b8', fontWeight: 700 }}>{k.lbl}</span>
                        <Icon size={15} color={k.col} />
                      </div>
                      <div className="mono" style={{ fontSize: '1.45rem', fontWeight: 700, color: '#f8fafc' }}>{k.val}</div>
                      <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: 3 }}>{k.sub}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Baseline Requirements */}
          <section id="requirements">
            <div className="container">
              <div className="section-header">
                <div className="section-index">{t.sections.reqIdx}</div>
                <h2 className="section-title">{t.sections.reqTitle}</h2>
                <p className="section-subtitle">{t.sections.reqSub}</p>
              </div>
              <div className="grid-3">
                {[
                  ['Data Rate & Coding', '100 Mbps OOK-NRZ', 'T_b = 10.0 ns · Required BW ≥ 70 MHz (t_r ≤ 7.0 ns)'],
                  ['Fiber Span & Media', '1.0 km Corning OM3', '50/125 µm GI-MMF · 2.30 dB/km · EMB 2,000 MHz·km'],
                  ['Optical Window', '850 nm First Window', 'Cost-effective GaAs VCSEL + Silicon PIN (OPF432)'],
                  ['Error Performance', 'BER ≤ 10⁻⁹ (Q ≥ 6.0)', 'Achieved: BER ≪ 10⁻⁵⁰ at −7.82 dBm (0 bit errors)'],
                  ['Thermal Envelope', '0 °C to +70 °C', 'Closed-loop APC bias + dark-current verified < 0.46 dB'],
                  ['Eye Safety Standard', 'IEC 60825-1 Class 1', '0.60 mW average coupled power (< 0.78 mW AEL @ 850 nm)'],
                ].map(([k, v, d]) => (
                  <div key={k} className="glass-card" style={{ padding: 18 }}>
                    <div className="mono" style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>{k}</div>
                    <div style={{ fontSize: '1.14rem', fontWeight: 700, color: '#f8fafc', margin: '5px 0 6px' }}>{v}</div>
                    <div style={{ fontSize: '0.83rem', color: '#94a3b8' }}>{d}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <PhotonJourney lang={lang} t={t} />
          <HardwareExplorer3D lang={lang} t={t} />
        </main>
      )}

      {/* ==================== WORKSPACE 02: OPTISYSTEM STORY ==================== */}
      {activeWs === 'optisystem' && (
        <main key="optisystem" className="workspace-view">
          <OptiSystemStoryWorkbench lang={lang} onGoToSimulator={() => switchWorkspace('simulator')} />
          <WorkflowSection lang={lang} t={t} />
        </main>
      )}

      {/* ==================== WORKSPACE 03: LIVE SCOPE & SIMULINK ==================== */}
      {activeWs === 'simulator' && (
        <main key="simulator" className="workspace-view">
          <LiveSimulatorSection lang={lang} t={t} onSourceChange={setHeroSource} />
          <SimulinkShowcaseSection lang={lang} />
        </main>
      )}

      {/* ==================== WORKSPACE 04: MATLAB 3D STUDIO ==================== */}
      {activeWs === 'matlab3d' && (
        <main key="matlab3d" className="workspace-view">
          <Matlab3DStudioSection lang={lang} t={t} />
          <LedVsVcselBattle lang={lang} t={t} />
        </main>
      )}

      {/* ==================== WORKSPACE 05: CINEMA & DELIVERABLES ==================== */}
      {activeWs === 'deliverables' && (
        <main key="deliverables" className="workspace-view">
          <VerificationVideoBomDownloads lang={lang} t={t} />
        </main>
      )}

      {/* Guided Progression Bar at Bottom of Each Workspace */}
      <div className="container" style={{ paddingBottom: 36 }}>
        <div className="chapter-footer-bar">
          <div>
            <div className="mono" style={{ fontSize: '0.68rem', color: '#38bdf8', fontWeight: 700 }}>
              {lang === 'ar' ? 'استكمال الرحلة الهندسية' : 'CONTINUE GUIDED LAB TOUR'}
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#f8fafc', marginTop: 2 }}>
              {lang === 'ar'
                ? `المحطة التالية (${nextWs.num}): ${nextWs.ar}`
                : `Next Workspace (${nextWs.num}): ${nextWs.en}`}
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => switchWorkspace(nextWs.id)}>
            {lang === 'ar' ? `افتح ${nextWs.ar}` : `Open ${nextWs.en}`} <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Institutional Studio Footer */}
      <footer style={{ padding: '24px 0', borderTop: '1px solid var(--border-subtle)', background: '#04070f', fontSize: '0.82rem', color: '#94a3b8' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <strong style={{ color: '#f8fafc' }}>OptiLink 850</strong> · {TEAM.universityEn} · {TEAM.supervisorEn}
          </div>
          <div className="mono" style={{ fontSize: '0.74rem', color: '#64748b' }}>
            Mahmoud M. Soliman &amp; Ammar Y. Abdallah · Verified via MATLAB R2021a &amp; Simulink
          </div>
        </div>
      </footer>

      <style>{`
        @media (max-width: 980px) {
          .hero-top-grid, .hero-bench-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
