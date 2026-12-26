import React, { useState, useEffect, Suspense } from 'react';
import {
  Volume2, VolumeX, Globe, Activity, ShieldCheck, Layers, Gauge,
  Compass, Workflow, Cpu, Box, Film, ArrowRight
} from 'lucide-react';
import { T, TEAM } from './i18n/translations';
import { soundEngine } from './audio/soundEngine';
import PhotonCursorLayer from './components/PhotonCursorLayer';
import { StickmanBenchStage, ChromaticFootraceCanvas } from './components/StickmanLabCanvas';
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
  const [probeZ, setProbeZ] = useState(0.5);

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
    const onKey = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < WORKSPACES.length) {
        switchWorkspace(WORKSPACES[idx].id);
      }
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', onKey);
    };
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

  // Live optical telemetry along Hero 3D fiber probe z in [0, 1.0 km]
  const isHeroVcsel = heroSource === 'vcsel';
  const localPowerDbm = (isHeroVcsel ? -2.22 : -18.25) - 0.50 - 0.15 - (2.30 * probeZ) - (probeZ >= 0.99 ? 2.65 : 0);
  const localChromNs = (97.81 * (isHeroVcsel ? 0.60 : 50.0) * probeZ) / 1000;

  return (
    <div style={{ position: 'relative', minHeight: '100vh', zIndex: 10 }}>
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
          {/* FULL-BLEED CINEMATIC 3D OPTICAL FIBER STAGE */}
          <section id="hero" style={{ padding: 0, borderBottom: '1px solid var(--border-subtle)', position: 'relative', overflow: 'hidden' }}>
            {/* Background Edge-to-Edge 3D Optical Fiber Bench */}
            <div style={{ position: 'relative', width: '100%', minHeight: 620, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
                <Suspense fallback={<div style={{ width: '100%', height: '100%', background: '#050811' }} />}>
                  <HeroFiberScene sourceMode={heroSource} probeZ={probeZ} />
                </Suspense>
                {/* Soft Vignette Gradient keeping top typography and bottom HUD razor-sharp while showcasing the gleaming 3D core in center */}
                <div style={{
                  position: 'absolute', inset: 0, pointerEvents: 'none',
                  background: 'linear-gradient(180deg, rgba(5,8,17,0.88) 0%, rgba(5,8,17,0.32) 38%, rgba(5,8,17,0.12) 64%, rgba(5,8,17,0.88) 100%)'
                }} />
              </div>

              {/* TOP FLOATING ARCHITECTURAL HEADER OVER 3D STAGE */}
              <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: 26, pointerEvents: 'none' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 0.85fr)', gap: 22, alignItems: 'start' }} className="hero-top-grid">
                  <div style={{ pointerEvents: 'auto' }}>
                    <div className="section-index">{t.hero.eyebrow}</div>
                    <h1 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.65rem)', fontWeight: 700, lineHeight: 1.14, marginBottom: 10, color: '#f8fafc', textShadow: '0 4px 24px rgba(0,0,0,0.65)' }}>
                      {t.hero.title}
                    </h1>
                    <p style={{ color: '#cbd5e1', fontSize: '0.94rem', maxWidth: 680, marginBottom: 14 }}>
                      {t.hero.lead}
                    </p>

                    <div style={{
                      display: 'inline-flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 16px',
                      padding: '8px 14px', borderRadius: 10, marginBottom: 14, fontSize: '0.83rem',
                      background: 'rgba(9, 15, 29, 0.82)', border: '1px solid var(--border-subtle)', backdropFilter: 'blur(12px)'
                    }}>
                      <div>
                        <span style={{ color: '#94a3b8' }}>{lang === 'ar' ? 'إعداد: ' : 'Authors: '}</span>
                        <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[0].nameAr : TEAM.members[0].nameEn}</strong>
                        <span style={{ color: '#475569' }}> / </span>
                        <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[1].nameAr : TEAM.members[1].nameEn}</strong>
                      </div>
                      <span style={{ color: '#38bdf8', fontWeight: 700 }}>
                        {lang === 'ar' ? TEAM.supervisorAr : TEAM.supervisorEn}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      <button className="btn btn-ruby" onClick={() => switchWorkspace('optisystem')}>
                        <Workflow size={15} /> {lang === 'ar' ? 'قصة OptiSystem التفاعلية' : 'OptiSystem Story Workbench'}
                      </button>
                      <button className="btn btn-primary" onClick={() => switchWorkspace('simulator')}>
                        <Activity size={15} /> {t.hero.ctaSim}
                      </button>
                      <button className="btn btn-outline" onClick={() => switchWorkspace('matlab3d')}>
                        <Box size={15} /> {lang === 'ar' ? 'استوديو MATLAB 3D' : 'MATLAB 3D Studio'}
                      </button>
                    </div>
                  </div>

                  {/* Right Floating Kinematic 60 fps Stickman Companion (pointer tracks mouse!) */}
                  <div style={{ pointerEvents: 'auto' }}>
                    <StickmanBenchStage
                      mood="laser"
                      accentColor="#38bdf8"
                      caption={lang === 'ar'
                        ? 'مرشد المعمل البصري (شعاع 850 nm يتبع حركة المؤشر)'
                        : 'Interactive Optical Guide (850 nm pointer tracks cursor)'}
                      subcaption={lang === 'ar'
                        ? 'اسحب مؤشر المسافة أسفل المشهد لفحص قدرة الفايبر والتشتت اللوني عند أي نقطة من 0 إلى 1.0 كم، أو استخدم الأرقام 1 إلى 5 للتنقل بين الاستوديوهات.'
                        : 'Slide the fiber z-probe below to measure local power and chromatic spread from 0.0 to 1.0 km, or press keys 1 to 5 to jump between studios.'}
                    />
                  </div>
                </div>
              </div>

              {/* BOTTOM FLOATING 3D OPTICAL Z-PROBE HUD BAR */}
              <div className="container" style={{ position: 'relative', zIndex: 2, paddingBottom: 20, paddingTop: 220, pointerEvents: 'none' }}>
                <div
                  dir="ltr"
                  style={{
                    pointerEvents: 'auto',
                    display: 'grid', gridTemplateColumns: 'auto minmax(180px, 1fr) auto', alignItems: 'center', gap: 16,
                    padding: '12px 18px', borderRadius: 12,
                    background: 'rgba(6, 10, 20, 0.86)', border: '1px solid rgba(56,189,248,0.28)',
                    backdropFilter: 'blur(14px)', boxShadow: '0 14px 36px rgba(0,0,0,0.48)'
                  }}
                  className="zprobe-hud"
                >
                  {/* Source Toggle */}
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className={`btn btn-inst ${isHeroVcsel ? 'active-laser' : ''}`}
                      onClick={() => { soundEngine.playClick(); setHeroSource('vcsel'); }}
                    >
                      VCSEL · Δλ = 0.6 nm
                    </button>
                    <button
                      className={`btn btn-inst ${!isHeroVcsel ? 'active-amber' : ''}`}
                      onClick={() => { soundEngine.playClick(); setHeroSource('led'); }}
                    >
                      LED · Δλ = 50 nm
                    </button>
                  </div>

                  {/* Interactive Gliding 3D Fiber Z-Probe Slider */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div className="mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.69rem', color: '#94a3b8' }}>
                      <span>3D FIBER Z-PROBE POSITION</span>
                      <span style={{ color: '#38bdf8', fontWeight: 700 }}>z = {probeZ.toFixed(2)} km / 1.00 km</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={probeZ}
                      onChange={(e) => setProbeZ(parseFloat(e.target.value))}
                      aria-label="3D Optical Fiber Z-Probe Position"
                    />
                  </div>

                  {/* Real-Time Z-Probe Telemetry Readout */}
                  <div style={{ display: 'flex', gap: 16 }} className="mono">
                    <div>
                      <div style={{ fontSize: '0.62rem', color: '#64748b' }}>LOCAL POWER P(z)</div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: isHeroVcsel ? '#34d399' : '#fbbf24' }}>
                        {localPowerDbm.toFixed(2)} dBm
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.62rem', color: '#64748b' }}>CHROMATIC Δt(z)</div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: isHeroVcsel ? '#38bdf8' : '#fda4af' }}>
                        {localChromNs.toFixed(isHeroVcsel ? 3 : 2)} ns
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* KPI STRIP + INTERACTIVE STICKMAN CHROMATIC DISPERSION FOOTRACE */}
          <section style={{ paddingTop: 36 }}>
            <div className="container">
              <div className="grid-4" style={{ marginBottom: 28 }}>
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

              {/* Interactive 60 fps Chromatic Dispersion Footrace */}
              <div className="section-header" style={{ marginBottom: 16 }}>
                <div className="section-index">
                  {lang === 'ar' ? 'فيزياء التشتت اللوني بشكل مرئي حي' : 'INTERACTIVE DISPERSION PHYSICS · 60 FPS KINEMATICS'}
                </div>
                <h2 className="section-title">
                  {lang === 'ar' ? 'لماذا يفشل الـ LED وينجح الـ VCSEL عبر 1.0 كم من فايبر OM3' : 'Why the 50 nm LED Fails While the 0.6 nm VCSEL Clears 1.0 km'}
                </h2>
                <p className="section-subtitle">
                  {lang === 'ar'
                    ? 'في التشتت العادي عند 850 nm (D = −97.8 ps/nm·km)، تسبق الأطوال الموجية الأطول (875 nm) الأطوال الأقصر (825 nm). مرّر الماوس على المسار لقياس فرق الوصول Δt عند أي مسافة.'
                    : 'Under normal silica dispersion at 850 nm (D = −97.8 ps/(nm·km)), longer wavelengths (875 nm) outrun shorter ones (825 nm). Hover anywhere on the track to inspect local chromatic walk-off Δt(z).'}
                </p>
              </div>
              <ChromaticFootraceCanvas lang={lang} />
            </div>
          </section>

          {/* Macro Optical Coupling + Baseline Requirements */}
          <section id="requirements">
            <div className="container">
              <div className="section-header">
                <div className="section-index">{t.sections.reqIdx}</div>
                <h2 className="section-title">{t.sections.reqTitle}</h2>
                <p className="section-subtitle">{t.sections.reqSub}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(0, 0.85fr)', gap: 18, alignItems: 'stretch' }} className="hero-top-grid">
                <div className="grid-2" style={{ gap: 14 }}>
                  {[
                    ['Data Rate & Coding', '100 Mbps OOK-NRZ', 'T_b = 10.0 ns · Required BW >= 70 MHz (t_r <= 7.0 ns)'],
                    ['Fiber Span & Media', '1.0 km Corning OM3', '50/125 µm GI-MMF · 2.30 dB/km · EMB 2,000 MHz·km'],
                    ['Optical Window', '850 nm First Window', 'GaAs VCSEL (OPV314YAT) + Silicon PIN (OPF432)'],
                    ['Error Performance', 'BER <= 10⁻⁹ (Q >= 6.0)', 'Achieved: BER << 10⁻⁵⁰ at −7.82 dBm (0 bit errors)'],
                    ['Thermal Envelope', '0 °C to +70 °C', 'Closed-loop APC bias + dark-current loss < 0.46 dB'],
                    ['Eye Safety Standard', 'IEC 60825-1 Class 1', '0.60 mW average coupled power (< 0.78 mW AEL @ 850 nm)'],
                  ].map(([k, v, d]) => (
                    <div key={k} className="glass-card" style={{ padding: 16 }}>
                      <div className="mono" style={{ fontSize: '0.69rem', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>{k}</div>
                      <div style={{ fontSize: '1.08rem', fontWeight: 700, color: '#f8fafc', margin: '4px 0 5px' }}>{v}</div>
                      <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{d}</div>
                    </div>
                  ))}
                </div>

                {/* Optical Sub-Assembly Coupling Cutaway */}
                <div className="glass-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="mono" style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 700 }}>
                    OPTICAL SUB-ASSEMBLY COUPLING MODEL
                  </div>
                  <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border-subtle)', background: '#060a14' }}>
                    <img
                      src="./images/hero-macro.jpg"
                      alt="850 nm VCSEL TO-can coupling via ball lens into 50/125 um OM3 core"
                      style={{ width: '100%', height: 225, objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                  <p style={{ fontSize: '0.83rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                    <strong style={{ color: '#f8fafc' }}>OPV314YAT VCSEL Coupling:</strong> Integrated ball lens focuses the narrow vertical cavity beam directly into the 50 µm parabolic-index core (NA = 0.20), coupling <strong className="mono" style={{ color: '#34d399' }}>−2.22 dBm</strong> at 7.0 mA average current.
                  </p>
                  <div style={{ marginTop: 'auto', fontSize: '0.73rem', color: '#94a3b8', borderTop: '1px solid var(--border-subtle)', paddingTop: 8 }}>
                    {t.hero.wavelengthNote}
                  </div>
                </div>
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
              {lang === 'ar' ? 'استكمال الرحلة الهندسية' : 'CONTINUE LAB TOUR'}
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
          .hero-top-grid { grid-template-columns: 1fr !important; }
          .zprobe-hud { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
