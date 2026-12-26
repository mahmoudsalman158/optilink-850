import React, { useState, useEffect } from 'react';
import {
  Volume2, VolumeX, Globe, Compass, Workflow, Cpu, Box, ArrowRight
} from 'lucide-react';
import { T, TEAM } from './i18n/translations';
import { soundEngine } from './audio/soundEngine';
import PhotonCursorLayer from './components/PhotonCursorLayer';
import { ChromaticFootraceCanvas } from './components/StickmanLabCanvas';
import CoreDiveExperience from './sections/CoreDiveExperience';
import CinemaStageSection from './sections/CinemaStageSection';
import HardwareExplorer3D from './scenes/HardwareExplorer3D';
import OptiSystemStoryWorkbench from './sections/OptiSystemStoryWorkbench';
import LiveSimulatorSection from './sections/LiveSimulatorSection';
import SimulinkShowcaseSection from './sections/SimulinkShowcaseSection';
import Matlab3DStudioSection from './sections/Matlab3DStudioSection';
import DeliverablesCompactSection from './sections/DeliverablesCompactSection';

const WORKSPACES = [
  { id: 'overview', num: '01', icon: Compass, en: 'Core Dive & Film', ar: 'الغوص 3D والفيلم' },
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
  const [sourceMode, setSourceMode] = useState('vcsel');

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

  return (
    <div style={{ position: 'relative', minHeight: '100vh', zIndex: 10 }}>
      <PhotonCursorLayer />

      {/* ==================== MINIMAL FLOATING 4-STUDIO NAVBAR ==================== */}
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

      {/* ==================== STUDIO 01: 3D CORE DIVE + CINEMA + 3D HARDWARE ==================== */}
      {activeWs === 'overview' && (
        <main key="overview" className="workspace-view">
          <CoreDiveExperience
            lang={lang}
            sourceMode={sourceMode}
            onSourceChange={setSourceMode}
            onNavigateStudio={switchWorkspace}
          />
          <CinemaStageSection lang={lang} />
          <HardwareExplorer3D lang={lang} t={t} />
        </main>
      )}

      {/* ==================== STUDIO 02: OPTISYSTEM STORY + DISPERSION FOOTRACE ==================== */}
      {activeWs === 'optisystem' && (
        <main key="optisystem" className="workspace-view">
          <OptiSystemStoryWorkbench
            lang={lang}
            onGoToSimulator={() => switchWorkspace('simulator')}
            onDesignChange={setSourceMode}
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
          <LiveSimulatorSection lang={lang} t={t} onSourceChange={setSourceMode} />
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

      {/* Minimal Next-Studio Progression Bar */}
      <div className="container" style={{ paddingBottom: 38, position: 'relative', zIndex: 20 }}>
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

      {/* Institutional Footer */}
      <footer style={{ padding: '22px 0 36px', borderTop: '1px solid var(--border-subtle)', background: '#04070f', fontSize: '0.82rem', color: '#94a3b8', position: 'relative', zIndex: 20 }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <strong style={{ color: '#f8fafc' }}>OptiLink 850</strong> · {TEAM.universityEn} · {TEAM.supervisorEn}
          </div>
          <div className="mono" style={{ fontSize: '0.74rem', color: '#64748b' }}>
            Mahmoud M. Soliman &amp; Ammar Y. Abdallah · Verified via MATLAB R2021a &amp; Simulink
          </div>
        </div>
      </footer>
    </div>
  );
}
