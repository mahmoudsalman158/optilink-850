import React, { useState, useEffect, useRef, Suspense } from 'react';
import {
  Volume2, VolumeX, Globe, Compass, Film, Workflow, Cpu, Box, Download, ChevronDown
} from 'lucide-react';
import { T, TEAM } from './i18n/translations';
import { soundEngine } from './audio/soundEngine';
import PhotonicWorld3D from './scenes/PhotonicWorld3D';
import RenderPipelineHUD from './components/RenderPipelineHUD';
import { ChromaticFootraceCanvas } from './components/StickmanLabCanvas';
import CinemaStageSection from './sections/CinemaStageSection';
import OptiSystemStoryWorkbench from './sections/OptiSystemStoryWorkbench';
import LiveSimulatorSection from './sections/LiveSimulatorSection';
import SimulinkShowcaseSection from './sections/SimulinkShowcaseSection';
import Matlab3DStudioSection from './sections/Matlab3DStudioSection';
import DeliverablesCompactSection from './sections/DeliverablesCompactSection';

const STATIONS = [
  { id: 'station-launch', num: '01', icon: Compass, en: '3D Dive', ar: 'الغوص 3D' },
  { id: 'cinema', num: '02', icon: Film, en: '60 fps Film', ar: 'فيلم 60fps' },
  { id: 'optisystem', num: '03', icon: Workflow, en: 'OptiSystem', ar: 'OptiSystem' },
  { id: 'simulator', num: '04', icon: Cpu, en: 'Scope & Simulink', ar: 'الأوسيلوسكوب' },
  { id: 'matlab3d', num: '05', icon: Box, en: 'MATLAB 3D', ar: 'MATLAB 3D' },
  { id: 'downloads', num: '06', icon: Download, en: 'Files', ar: 'الملفات' },
];

export default function App() {
  const [soundOn, setSoundOn] = useState(false);
  const [lang, setLang] = useState('en');
  const [sourceMode, setSourceMode] = useState('vcsel');
  const [tiaOverload, setTiaOverload] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);
  const [activeStation, setActiveStation] = useState('station-launch');
  const [scrollPct, setScrollPct] = useState(0);
  const scrollProgressRef = useRef(0);

  // Live 12-Pass PBR / GLSL Render Pipeline Options
  const [renderOpts, setRenderOpts] = useState({
    normalMap: true,
    roughness: true,
    ao: true,
    shadows: true,
    sss: true,
    planarReflection: true,
    caustics: true,
    fresnel: true,
    volumetric: true,
    bloom: true,
  });

  const t = T[lang];
  const isVcsel = sourceMode === 'vcsel';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Continuous full-page scroll tracking driving the persistent 3D WebGL camera across all chambers
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const frac = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        scrollProgressRef.current = frac;
        setScrollPct(frac);

        // Determine active spatial station for navbar indicator
        const yProbe = window.innerHeight * 0.36;
        let current = STATIONS[0].id;
        for (const st of STATIONS) {
          const el = document.getElementById(st.id);
          if (el && el.getBoundingClientRect().top <= yProbe) {
            current = st.id;
          }
        }
        setActiveStation(current);
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const flyToStation = (id) => {
    soundEngine.playClick();
    setInspectMode(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  const toggleRenderOpt = (key) => {
    setRenderOpts((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Fiber depth readout during Chambers 01 -> 02 (scroll 0.08 -> 0.31)
  const fiberDepth = Math.max(0, Math.min(1, (scrollPct - 0.08) / 0.23));
  const localPowerDbm = (isVcsel ? -2.22 : -18.25) - (fiberDepth > 0.05 ? 0.65 : 0) - 2.30 * fiberDepth - (fiberDepth > 0.90 ? 2.65 : 0);
  const localSpreadNs = (97.81 * (isVcsel ? 0.6 : 50.0) * fiberDepth) / 1000;

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* ==================== PERSISTENT FULL-SITE AAA 3D PHOTONIC WORLD ==================== */}
      <Suspense fallback={<div style={{ position: 'fixed', inset: 0, background: '#040710', zIndex: 0 }} />}>
        <PhotonicWorld3D
          scrollProgressRef={scrollProgressRef}
          sourceMode={sourceMode}
          tiaOverload={tiaOverload}
          renderOpts={renderOpts}
          inspectMode={inspectMode}
        />
      </Suspense>

      {/* Live 12-Pass PBR / GLSL Render Pipeline Inspector & 3D Free-Inspect Button */}
      <RenderPipelineHUD
        renderOpts={renderOpts}
        onToggleOpt={toggleRenderOpt}
        inspectMode={inspectMode}
        onToggleInspect={() => setInspectMode((v) => !v)}
        lang={lang}
      />

      {/* ==================== MINIMAL FLOATING TOP NAVIGATION BAR ==================== */}
      <nav className="top-nav">
        <div style={{ position: 'absolute', bottom: 0, left: 0, height: 2, width: `${(scrollPct * 100).toFixed(1)}%`, background: isVcsel ? 'linear-gradient(90deg, #f43f5e, #38bdf8, #10b981)' : 'linear-gradient(90deg, #f59e0b, #fb7185, #38bdf8)', transition: 'width 0.1s linear' }} />
        <div className="container nav-inner">
          <button
            onClick={() => flyToStation('station-launch')}
            style={{
              display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none',
              cursor: 'pointer', textAlign: 'start', padding: 0
            }}
          >
            <div style={{ background: '#ffffff', padding: '3px 6px', borderRadius: 7, display: 'flex', alignItems: 'center' }}>
              <img src="./images/zagazig-logo.jpg" alt="Zagazig Engineering" style={{ height: 26, display: 'block' }} />
            </div>
            <div style={{ lineHeight: 1.15 }}>
              <div style={{ fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: '#f8fafc', fontSize: '0.94rem' }}>
                OptiLink <span style={{ color: '#38bdf8' }}>850</span>
              </div>
              <div className="mono" style={{ fontSize: '0.62rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>100 Mbps · 1 km · OM3</div>
            </div>
          </button>

          <div className="workspace-tabs" role="navigation" aria-label="Spatial Lab Stations">
            {STATIONS.map((st) => {
              const Icon = st.icon;
              const isAct = activeStation === st.id;
              return (
                <button
                  key={st.id}
                  className={`ws-tab ${isAct ? 'active' : ''}`}
                  onClick={() => flyToStation(st.id)}
                >
                  <span className="ws-tab-num">{st.num}</span>
                  <Icon size={13} color={isAct ? '#38bdf8' : '#64748b'} />
                  <span>{lang === 'ar' ? st.ar : st.en}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div dir="ltr" style={{ display: 'inline-flex', gap: 3, background: 'rgba(15,23,42,0.8)', padding: 3, borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
              <button
                className={`btn btn-inst ${isVcsel ? 'active-laser' : ''}`}
                style={{ padding: '4px 8px', fontSize: '0.68rem', borderRadius: 6 }}
                onClick={() => { soundEngine.playClick(); setSourceMode('vcsel'); }}
              >
                VCSEL
              </button>
              <button
                className={`btn btn-inst ${!isVcsel ? 'active-amber' : ''}`}
                style={{ padding: '4px 8px', fontSize: '0.68rem', borderRadius: 6 }}
                onClick={() => { soundEngine.playClick(); setSourceMode('led'); }}
              >
                LED
              </button>
            </div>

            <button
              className="btn btn-outline"
              style={{ padding: '6px 9px', fontSize: '0.76rem' }}
              onClick={() => { soundEngine.playClick(); setLang((l) => (l === 'en' ? 'ar' : 'en')); }}
            >
              <Globe size={13} /> {lang === 'en' ? 'عربي' : 'EN'}
            </button>
            <button
              className="btn btn-outline"
              style={{ padding: '6px 8px', borderColor: soundOn ? '#38bdf8' : undefined }}
              onClick={toggleSound}
              title={soundOn ? 'Mute Lab Audio' : 'Enable Tactile Instrument Audio'}
              aria-label="Toggle Instrument Audio"
            >
              {soundOn ? <Volume2 size={14} color="#38bdf8" /> : <VolumeX size={14} color="#64748b" />}
            </button>
          </div>
        </div>
      </nav>

      {/* ==================== CONTINUOUS FOREGROUND CONTENT LAYER ==================== */}
      {/* Smoothly fades away in 3D Free-Inspect Mode so user can orbit the AAA 3D lab freely */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          opacity: inspectMode ? 0 : 1,
          pointerEvents: inspectMode ? 'none' : 'auto',
          transition: 'opacity 0.35s ease'
        }}
      >
        {/* CHAMBER 01: SCULPTED LAUNCH BENCH & SUBSURFACE BALL LENS (100vh uncluttered showcase) */}
        <section
          id="station-launch"
          style={{
            minHeight: 'calc(100vh - 66px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '28px 0 76px',
            borderTop: 'none'
          }}
        >
          <div className="container">
            <div style={{ maxWidth: 640 }}>
              <div className="section-index">{t.hero.eyebrow}</div>
              <h1 style={{ fontSize: 'clamp(2.0rem, 3.8vw, 3.1rem)', fontWeight: 700, lineHeight: 1.1, color: '#f8fafc', textShadow: '0 6px 32px rgba(0,0,0,0.8)', marginBottom: 12 }}>
                {t.hero.title}
              </h1>
              <p style={{ color: '#cbd5e1', fontSize: '0.94rem', maxWidth: 560, textShadow: '0 2px 14px rgba(0,0,0,0.85)' }}>
                {t.hero.lead}
              </p>
            </div>
          </div>

          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
              <div className="glass-card" style={{ padding: '12px 18px', maxWidth: 540 }}>
                <div style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>
                  <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[0].nameAr : TEAM.members[0].nameEn}</strong>
                  {' · '}
                  <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[1].nameAr : TEAM.members[1].nameEn}</strong>
                </div>
                <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#38bdf8', marginTop: 3 }}>
                  {lang === 'ar' ? TEAM.supervisorAr : TEAM.supervisorEn}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                <div dir="ltr" className="glass-card mono" style={{ padding: '9px 14px', display: 'flex', gap: 18, fontSize: '0.75rem' }}>
                  <span>MARGIN <strong style={{ color: '#34d399' }}>+28.71 dB</strong></span>
                  <span>RISE TIME <strong style={{ color: '#38bdf8' }}>3.50 ns</strong></span>
                  <span>3-WAY LOCK <strong style={{ color: '#a78bfa' }}>0.03 dB</strong></span>
                </div>
                <button
                  onClick={() => flyToStation('station-tunnel')}
                  className="mono"
                  style={{
                    background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer',
                    fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: 6
                  }}
                >
                  <ChevronDown size={15} color="#38bdf8" />
                  {lang === 'ar' ? 'اسحب للأسفل للغوص داخل قلب الفايبر 1.0 كم' : 'Scroll to dive through the ball lens into the 1.0 km optical core'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* CHAMBER 02: SCROLL-DRIVEN FIRST-PERSON FLIGHT INSIDE THE 1.0 KM SILICA CORE */}
        <section id="station-tunnel" style={{ minHeight: '220vh', padding: '12vh 0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: 'none' }}>
          {/* Beat A: Passing through ST Brass Ferrule */}
          <div className="container">
            <div className="glass-card" style={{ maxWidth: 460, padding: '18px 22px' }}>
              <div className="mono" style={{ fontSize: '0.68rem', color: '#38bdf8', fontWeight: 700, marginBottom: 5 }}>
                {lang === 'ar' ? 'العمق 0.25 كم · بوابة الحقن الضوئي' : 'CORE DEPTH 0.25 KM · OPV314YAT LAUNCH'}
              </div>
              <h2 style={{ fontSize: '1.45rem', marginBottom: 8 }}>
                {lang === 'ar' ? 'ليزر VCSEL (0.6 nm) مقابل LED (50 nm)' : 'VCSEL Coherent Beam vs. 50 nm LED Dispersion'}
              </h2>
              <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.56 }}>
                {lang === 'ar'
                  ? 'أنت الآن داخل قلب زجاج السيليكا 50 µm بقدرة −2.22 dBm. بدّل زر LED أعلى اليمين لمشاهدة الموجات اللونية تنفصل على جدران النفق.'
                  : 'Flying inside the 50 µm silica core at -2.22 dBm. Toggle LED in the top bar to watch 875 nm, 850 nm, and 825 nm chromatic waves fracture across the core walls.'}
              </p>
            </div>
          </div>

          {/* Beat B: Mid-Core S-Curve with Live Depth Readout */}
          <div className="container" style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div className="glass-card" style={{ maxWidth: 470, padding: '18px 22px' }}>
              <div dir="ltr" className="mono" style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 700, marginBottom: 6, display: 'flex', justifyContent: 'space-between' }}>
                <span>CORNING CLEARCURVE OM3</span>
                <span>z = {fiberDepth.toFixed(2)} km · {localPowerDbm.toFixed(2)} dBm · Δt {localSpreadNs.toFixed(isVcsel ? 3 : 2)} ns</span>
              </div>
              <h2 style={{ fontSize: '1.4rem', marginBottom: 8 }}>
                {lang === 'ar' ? 'التدرج القطعي لمعامل الانكسار والتشتت اللوني' : 'Parabolic Graded-Index Guiding & Dispersion'}
              </h2>
              <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.56 }}>
                {lang === 'ar'
                  ? 'مع فقد 2.30 dB/km ومعامل تشتت D = −97.8 ps/(nm·km)، تبقى نبضة الـ VCSEL في حدود 0.059 ns بينما يتمدد الـ LED إلى 4.89 ns ويفشل عند 100 Mbps.'
                  : 'At 2.30 dB/km attenuation and D = -97.8 ps/(nm·km), narrow 0.60 nm VCSEL spread holds at 0.059 ns while 50 nm LED light smears 4.89 ns into adjacent bit slots.'}
              </p>
            </div>
          </div>

          {/* Beat C: Emerging at the Subsurface-Scattered Emerald Silicon PIN Detector */}
          <div className="container">
            <div className="glass-card" style={{ maxWidth: 480, padding: '18px 22px', borderInlineStart: '3.5px solid #10b981' }}>
              <div className="mono" style={{ fontSize: '0.68rem', color: '#34d399', fontWeight: 700, marginBottom: 5 }}>
                {lang === 'ar' ? 'العمق 1.00 كم · كاشف OPF432 Si PIN ومكبر 5 kΩ TIA' : 'CORE DEPTH 1.00 KM · OPF432 SILICON PIN & 5 kΩ OPA857'}
              </div>
              <h2 style={{ fontSize: '1.45rem', marginBottom: 8 }}>
                {lang === 'ar' ? 'الوصول عند −7.82 dBm بخرج خطي 826 mV' : 'Detection at -7.82 dBm & Linear 826 mV Swing'}
              </h2>
              <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.56 }}>
                {lang === 'ar'
                  ? 'أمامك مباشرة بلورة كاشف السيليكون الثماني (R = 0.55 A/W, C_T = 1.5 pF). اختيار مقاومة 5 kΩ يمنع تشبّع مكبر OPA857 ويحقق هامش قدرة +28.71 dB.'
                  : 'Emerging directly into the receiver chamber: OPF432 (R = 0.55 A/W, 1.5 pF) drives the 5 kΩ OPA857 linearly at 826 mV (< 1.50 V ceiling), delivering +28.71 dB margin.'}
              </p>
            </div>
          </div>
        </section>

        {/* CHAMBER 03: FEATURED 60 FPS STICKMAN CINEMA STAGE (Floating over Reflective Caustic Pool) */}
        <CinemaStageSection lang={lang} />

        {/* CHAMBER 04: OPTISYSTEM VIRTUAL CAD BENCH + 60 FPS CHROMATIC FOOTRACE */}
        <OptiSystemStoryWorkbench
          lang={lang}
          onGoToSimulator={() => flyToStation('simulator')}
          onDesignChange={setSourceMode}
        />

        <section style={{ paddingTop: 10, paddingBottom: 52, borderTop: 'none' }}>
          <div className="container">
            <div className="section-header" style={{ marginBottom: 16 }}>
              <div className="section-index">
                {lang === 'ar' ? 'تجربة التشتت اللوني الحية · 60 FPS' : 'CHROMATIC DISPERSION PHYSICS · 60 FPS SIMULATION'}
              </div>
              <h2 className="section-title">
                {lang === 'ar' ? 'سباق الأطوال الموجية عبر 1.0 كم من فايبر OM3' : 'Wavelength Footrace Across 1.0 km of Corning OM3'}
              </h2>
            </div>
            <ChromaticFootraceCanvas lang={lang} />
          </div>
        </section>

        {/* CHAMBER 05: LIVE 3-CHANNEL OSCILLOSCOPE & REAL SIMULINK (.SLX) INSPECTOR */}
        <LiveSimulatorSection
          lang={lang}
          t={t}
          onSourceChange={setSourceMode}
          onOverloadChange={setTiaOverload}
        />

        <SimulinkShowcaseSection lang={lang} />

        {/* CHAMBER 06: NATIVE MATLAB R2021a 3D STUDIO + DECISION MATRIX + 5 DELIVERABLES + CREDITS */}
        <Matlab3DStudioSection lang={lang} t={t} />

        <DeliverablesCompactSection lang={lang} t={t} />

        <footer style={{ padding: '24px 0 72px', borderTop: '1px solid var(--border-subtle)', background: 'rgba(4, 7, 16, 0.84)', backdropFilter: 'blur(14px)', fontSize: '0.82rem', color: '#94a3b8' }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong style={{ color: '#f8fafc' }}>OptiLink 850</strong> · {TEAM.universityEn} · {TEAM.supervisorEn}
            </div>
            <div className="mono" style={{ fontSize: '0.74rem', color: '#64748b' }}>
              Mahmoud M. Soliman &amp; Ammar Y. Abdallah · Verified via MATLAB R2021a &amp; Simulink
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
