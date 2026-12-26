import React, { useState, useEffect, Suspense } from 'react';
import {
  Volume2, VolumeX, Globe, Activity, Compass, Workflow, Cpu, Box, ArrowRight, Film
} from 'lucide-react';
import { T, TEAM } from './i18n/translations';
import { soundEngine } from './audio/soundEngine';
import PhotonCursorLayer from './components/PhotonCursorLayer';
import RoamingStickman from './components/RoamingStickman';
import { ChromaticFootraceCanvas } from './components/StickmanLabCanvas';
import HeroFiberScene from './scenes/HeroFiberScene';
import HardwareExplorer3D from './scenes/HardwareExplorer3D';
import CinemaStageSection from './sections/CinemaStageSection';
import OptiSystemStoryWorkbench from './sections/OptiSystemStoryWorkbench';
import LiveSimulatorSection from './sections/LiveSimulatorSection';
import SimulinkShowcaseSection from './sections/SimulinkShowcaseSection';
import Matlab3DStudioSection from './sections/Matlab3DStudioSection';
import DeliverablesCompactSection from './sections/DeliverablesCompactSection';

const WORKSPACES = [
  { id: 'overview', num: '01', icon: Compass, en: 'Overview & Cinema', ar: 'الرئيسية والفيلم' },
  { id: 'optisystem', num: '02', icon: Workflow, en: 'OptiSystem Story', ar: 'قصة OptiSystem' },
  { id: 'simulator', num: '03', icon: Cpu, en: 'Scope & Simulink', ar: 'الأوسيلوسكوب و Simulink' },
  { id: 'matlab3d', num: '04', icon: Box, en: 'MATLAB 3D & Files', ar: 'MATLAB 3D والملفات' },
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
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [tiaOverload, setTiaOverload] = useState(false);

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
    setVideoPlaying(false);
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

  const isHeroVcsel = heroSource === 'vcsel';
  const localPowerDbm = (isHeroVcsel ? -2.22 : -18.25) - 0.50 - 0.15 - (2.30 * probeZ) - (probeZ >= 0.99 ? 2.65 : 0);
  const localChromNs = (97.81 * (isHeroVcsel ? 0.60 : 50.0) * probeZ) / 1000;

  return (
    <div style={{ position: 'relative', minHeight: '100vh', zIndex: 10 }}>
      <PhotonCursorLayer />

      {/* Free-Roaming 360-Degree Stickman Companion with Cinema Goodbye & Comeback */}
      <RoamingStickman
        activeWs={activeWs}
        lang={lang}
        videoPlaying={videoPlaying}
        tiaOverload={tiaOverload}
        sourceMode={heroSource}
      />

      {/* ==================== CLEAN 4-STUDIO NAVBAR ==================== */}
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

          <div className="workspace-tabs" role="tablist" aria-label="OptiLink 850 Studios">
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

      {/* ==================== STUDIO 01: OVERVIEW & CINEMA ==================== */}
      {activeWs === 'overview' && (
        <main key="overview" className="workspace-view">
          {/* AIRY FULL-BLEED 3D OPTICAL FIBER STAGE (ZERO BOX CLUTTER) */}
          <section id="hero" style={{ padding: 0, borderBottom: '1px solid var(--border-subtle)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'relative', width: '100%', minHeight: 640, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
                <Suspense fallback={<div style={{ width: '100%', height: '100%', background: '#050811' }} />}>
                  <HeroFiberScene sourceMode={heroSource} probeZ={probeZ} />
                </Suspense>
                <div style={{
                  position: 'absolute', inset: 0, pointerEvents: 'none',
                  background: 'linear-gradient(180deg, rgba(5,8,17,0.88) 0%, rgba(5,8,17,0.22) 38%, rgba(5,8,17,0.08) 60%, rgba(5,8,17,0.96) 86%, rgba(5,8,17,0.99) 100%)'
                }} />
              </div>

              {/* Clean Minimal Editorial Title & Supervision Line */}
              <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: 32, pointerEvents: 'none' }}>
                <div style={{ maxWidth: 780, pointerEvents: 'auto' }}>
                  <div className="section-index">{t.hero.eyebrow}</div>
                  <h1 style={{ fontSize: 'clamp(2.0rem, 3.6vw, 2.95rem)', fontWeight: 700, lineHeight: 1.12, marginBottom: 12, color: '#f8fafc', textShadow: '0 6px 28px rgba(0,0,0,0.72)' }}>
                    {t.hero.title}
                  </h1>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 16px', marginBottom: 16, fontSize: '0.88rem', color: '#cbd5e1' }}>
                    <span>
                      <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[0].nameAr : TEAM.members[0].nameEn}</strong>
                      <span style={{ color: '#64748b' }}> · </span>
                      <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[1].nameAr : TEAM.members[1].nameEn}</strong>
                    </span>
                    <span style={{ color: '#38bdf8', fontWeight: 700 }}>
                      {lang === 'ar' ? TEAM.supervisorAr : TEAM.supervisorEn}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <a href="#cinema" className="btn btn-ruby" onClick={() => soundEngine.playClick()}>
                      <Film size={15} /> {lang === 'ar' ? 'شاهد فيلم الشرح 60fps' : 'Watch 60 fps Film'}
                    </a>
                    <button className="btn btn-primary" onClick={() => switchWorkspace('optisystem')}>
                      <Workflow size={15} /> {lang === 'ar' ? 'قصة OptiSystem' : 'OptiSystem Story'}
                    </button>
                    <button className="btn btn-outline" onClick={() => switchWorkspace('simulator')}>
                      <Activity size={15} /> {t.hero.ctaSim}
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Sleek Z-Probe HUD + Borderless Hairline Metrics */}
              <div className="container" style={{ position: 'relative', zIndex: 2, paddingBottom: 24, paddingTop: 230, pointerEvents: 'none' }}>
                <div
                  dir="ltr"
                  style={{
                    pointerEvents: 'auto',
                    display: 'grid', gridTemplateColumns: 'auto minmax(180px, 1fr) auto', alignItems: 'center', gap: 16,
                    padding: '11px 18px', borderRadius: 12,
                    background: 'rgba(6, 10, 20, 0.86)', border: '1px solid rgba(56,189,248,0.28)',
                    backdropFilter: 'blur(14px)'
                  }}
                  className="zprobe-hud"
                >
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className={`btn btn-inst ${isHeroVcsel ? 'active-laser' : ''}`}
                      onClick={() => { soundEngine.playClick(); setHeroSource('vcsel'); }}
                    >
                      VCSEL · 0.6 nm
                    </button>
                    <button
                      className={`btn btn-inst ${!isHeroVcsel ? 'active-amber' : ''}`}
                      onClick={() => { soundEngine.playClick(); setHeroSource('led'); }}
                    >
                      LED · 50 nm
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div className="mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#94a3b8' }}>
                      <span>3D FIBER Z-PROBE</span>
                      <span style={{ color: '#38bdf8', fontWeight: 700 }}>z = {probeZ.toFixed(2)} km / 1.00 km</span>
                    </div>
                    <input
                      type="range" min={0} max={1} step={0.01} value={probeZ}
                      onChange={(e) => setProbeZ(parseFloat(e.target.value))}
                      aria-label="3D Optical Fiber Z-Probe Position"
                    />
                  </div>

                  <div style={{ display: 'flex', gap: 18 }} className="mono">
                    <div>
                      <div style={{ fontSize: '0.6rem', color: '#64748b' }}>POWER P(z)</div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: isHeroVcsel ? '#34d399' : '#fbbf24' }}>
                        {localPowerDbm.toFixed(2)} dBm
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.6rem', color: '#64748b' }}>DISPERSION Δt(z)</div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: isHeroVcsel ? '#38bdf8' : '#fda4af' }}>
                        {localChromNs.toFixed(isHeroVcsel ? 3 : 2)} ns
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hairline Minimal Telemetry Strip (Zero Heavy Cards) */}
                <div
                  style={{
                    pointerEvents: 'auto', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                    gap: 16, marginTop: 16, paddingTop: 14, borderTop: '1px solid rgba(148,163,184,0.16)'
                  }}
                  className="grid-4"
                >
                  {[
                    ['OPTICAL MARGIN', '+28.71 dB', 'P_r −7.82 dBm · Sens −36.53 dBm', '#34d399'],
                    ['SYSTEM RISE TIME', '3.50 ns', '99.87 MHz BW · IEC Class 1', '#38bdf8'],
                    ['3-WAY LOCK', '0.03 dB', 'Theory = MATLAB = Simulink', '#a78bfa'],
                    ['OPA857 5 kΩ TIA', '826 mV', 'Linear (< 1.50 V Ceiling)', '#fb7185'],
                  ].map(([lbl, val, sub, col]) => (
                    <div key={lbl}>
                      <div className="mono" style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: 700, letterSpacing: '0.06em' }}>{lbl}</div>
                      <div className="mono" style={{ fontSize: '1.24rem', fontWeight: 700, color: col, marginTop: 1 }}>{val}</div>
                      <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>{sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* FEATURED 60 FPS STICKMAN CINEMA STAGE */}
          <CinemaStageSection lang={lang} onPlayStateChange={setVideoPlaying} />

          {/* INTERACTIVE 3D HARDWARE BENCH (WITH EMBEDDED VCSEL MACRO COUPLING) */}
          <HardwareExplorer3D lang={lang} t={t} />
        </main>
      )}

      {/* ==================== STUDIO 02: OPTISYSTEM STORY + DISPERSION FOOTRACE ==================== */}
      {activeWs === 'optisystem' && (
        <main key="optisystem" className="workspace-view">
          <OptiSystemStoryWorkbench
            lang={lang}
            onGoToSimulator={() => switchWorkspace('simulator')}
            onDesignChange={setHeroSource}
          />
          <section style={{ paddingTop: 20, paddingBottom: 56 }}>
            <div className="container">
              <div className="section-header" style={{ marginBottom: 16 }}>
                <div className="section-index">
                  {lang === 'ar' ? 'تجربة التشتت اللوني الحية · 60 FPS' : 'CHROMATIC DISPERSION PHYSICS · 60 FPS SIMULATION'}
                </div>
                <h2 className="section-title">
                  {lang === 'ar' ? 'سباق الأطوال الموجية عبر 1.0 كم من فايبر OM3' : 'Wavelength Footrace Across 1.0 km of Corning OM3'}
                </h2>
                <p className="section-subtitle">
                  {lang === 'ar'
                    ? 'في التشتت العادي عند 850 nm، تسبق موجة 875 nm موجة 825 nm بمقدار 4.89 ns في الـ LED. مرّر الماوس على المسار للقياس.'
                    : 'Under normal dispersion at 850 nm (D = −97.8 ps/(nm·km)), 875 nm outruns 825 nm by 4.89 ns in the LED link. Hover anywhere on the track to measure Δt(z).'}
                </p>
              </div>
              <ChromaticFootraceCanvas lang={lang} />
            </div>
          </section>
        </main>
      )}

      {/* ==================== STUDIO 03: LIVE SCOPE & SIMULINK ==================== */}
      {activeWs === 'simulator' && (
        <main key="simulator" className="workspace-view">
          <LiveSimulatorSection
            lang={lang}
            t={t}
            onSourceChange={setHeroSource}
            onOverloadChange={setTiaOverload}
          />
          <SimulinkShowcaseSection lang={lang} />
        </main>
      )}

      {/* ==================== STUDIO 04: MATLAB 3D & FILES ==================== */}
      {activeWs === 'matlab3d' && (
        <main key="matlab3d" className="workspace-view">
          <Matlab3DStudioSection lang={lang} t={t} />
          <DeliverablesCompactSection lang={lang} t={t} />
        </main>
      )}

      {/* Minimal Guided Next-Studio Bar */}
      <div className="container" style={{ paddingBottom: 42 }}>
        <div className="chapter-footer-bar">
          <div>
            <div className="mono" style={{ fontSize: '0.67rem', color: '#38bdf8', fontWeight: 700 }}>
              {lang === 'ar' ? 'الاستوديو التالي' : 'NEXT STUDIO'}
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#f8fafc', marginTop: 2 }}>
              {lang === 'ar' ? `${nextWs.num} · ${nextWs.ar}` : `${nextWs.num} · ${nextWs.en}`}
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => switchWorkspace(nextWs.id)}>
            {lang === 'ar' ? `افتح ${nextWs.ar}` : `Open ${nextWs.en}`} <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Minimal Institutional Footer */}
      <footer style={{ padding: '22px 0 64px', borderTop: '1px solid var(--border-subtle)', background: '#04070f', fontSize: '0.82rem', color: '#94a3b8' }}>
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
          .zprobe-hud { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
