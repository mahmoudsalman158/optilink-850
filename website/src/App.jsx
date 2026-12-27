import React, { useState, useEffect, useRef, Suspense } from 'react';
import {
  Volume2, VolumeX, Globe, Compass, Activity, Film, Workflow, Cpu, Box, Download,
  ChevronDown, ArrowUpRight, FileText, BookOpen, Presentation, Code2, ExternalLink, MousePointerClick
} from 'lucide-react';
import { T, TEAM } from './i18n/translations';
import { soundEngine } from './audio/soundEngine';
import PhotonicWorld3D from './scenes/PhotonicWorld3D';
import RenderPipelineHUD from './components/RenderPipelineHUD';
import LabDrawerModal from './components/LabDrawerModal';

const STATIONS = [
  { id: 'station-launch', num: '01', icon: Compass, en: 'Launch', ar: 'الإطلاق', camP: 0.00 },
  { id: 'station-tunnel', num: '02', icon: Activity, en: 'Core Dive', ar: 'قلب الفايبر', camP: 0.145 },
  { id: 'station-cinema', num: '03', icon: Film, en: 'PIN Film', ar: 'الفيلم', camP: 0.37 },
  { id: 'station-optisystem', num: '04', icon: Workflow, en: 'OptiSystem', ar: 'OptiSystem', camP: 0.5275 },
  { id: 'station-simulator', num: '05', icon: Cpu, en: 'Scope', ar: 'الأوسيلوسكوب', camP: 0.685 },
  { id: 'station-matlab3d', num: '06', icon: Box, en: 'MATLAB 3D', ar: 'MATLAB 3D', camP: 0.8425 },
  { id: 'station-downloads', num: '07', icon: Download, en: 'Archive', ar: 'الملفات', camP: 1.00 },
];

const QUICK_DOWNLOADS = [
  { icon: FileText, col: '#fb7185', labelEn: 'Report PDF (34p)', labelAr: 'التقرير PDF', href: './downloads/Optoelectronics_Final_Project_Report.pdf' },
  { icon: BookOpen, col: '#60a5fa', labelEn: 'Report DOCX', labelAr: 'ملف Word', href: './downloads/Optoelectronics_Final_Project_Report.docx' },
  { icon: Presentation, col: '#fbbf24', labelEn: 'Slides PPTX (14)', labelAr: 'العرض PPTX', href: './downloads/Optoelectronics_Final_Project_Presentation.pptx' },
  { icon: Code2, col: '#38bdf8', labelEn: 'MATLAB 3D + .slx ZIP', labelAr: 'أكواد MATLAB 3D', href: './downloads/OptiLink850_MATLAB_Simulink_Suite.zip' },
  { icon: ExternalLink, col: '#34d399', labelEn: 'OptiSystem Blueprint', labelAr: 'دليل OptiSystem', href: './downloads/OptiSystem_Setup_Blueprint.md' },
];

export default function App() {
  const [soundOn, setSoundOn] = useState(false);
  const [lang, setLang] = useState('en');
  const [sourceMode, setSourceMode] = useState('vcsel');
  const [tiaOverload, setTiaOverload] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);
  const [openLab, setOpenLab] = useState(null);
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

  // Continuous DOM-anchored scroll tracking so every station lands dead-on its exact 3D spline keyframe
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const navOffset = 66;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const y = Math.max(0, Math.min(maxScroll, window.scrollY));

        const anchors = STATIONS.map((st, idx) => {
          const el = document.getElementById(st.id);
          const rawTop = el ? Math.max(0, el.offsetTop - navOffset) : (idx / (STATIONS.length - 1)) * maxScroll;
          return {
            id: st.id,
            y: idx === 0 ? 0 : idx === STATIONS.length - 1 ? maxScroll : Math.min(maxScroll, rawTop),
            camP: st.camP
          };
        });

        let camP = 0;
        for (let i = 0; i < anchors.length - 1; i++) {
          const a = anchors[i];
          const b = anchors[i + 1];
          if (y >= a.y && y <= b.y) {
            const span = Math.max(1, b.y - a.y);
            const tSeg = (y - a.y) / span;
            camP = a.camP + (b.camP - a.camP) * tSeg;
            break;
          }
          if (y > b.y) camP = b.camP;
        }

        scrollProgressRef.current = camP;
        setScrollPct(camP);

        const yProbe = window.innerHeight * 0.35;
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
    setOpenLab(null);
    setInspectMode(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const launchLab = (labId) => {
    soundEngine.playClick();
    setInspectMode(false);
    setOpenLab(labId);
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

  // Live optical telemetry readout during Station 02 tunnel flight (scroll 0.145 -> 0.37)
  const fiberDepth = Math.max(0, Math.min(1, (scrollPct - 0.145) / 0.225));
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
          onSelectLab={launchLab}
        />
      </Suspense>

      {/* Live 12-Pass PBR / GLSL Render Pipeline Inspector & 3D Free-Inspect Button */}
      {!openLab && (
        <RenderPipelineHUD
          renderOpts={renderOpts}
          onToggleOpt={toggleRenderOpt}
          inspectMode={inspectMode}
          onToggleInspect={() => setInspectMode((v) => !v)}
          lang={lang}
        />
      )}

      {/* ==================== ON-DEMAND FULL-STAGE GLASS LAB DRAWER ==================== */}
      <LabDrawerModal
        openLab={openLab}
        onSelectLab={setOpenLab}
        onClose={() => setOpenLab(null)}
        lang={lang}
        t={t}
        onSourceChange={setSourceMode}
        onOverloadChange={setTiaOverload}
      />

      {/* ==================== MINIMAL FLOATING TOP NAVIGATION BAR ==================== */}
      <nav className="top-nav">
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            height: 2,
            width: `${(scrollPct * 100).toFixed(1)}%`,
            background: isVcsel
              ? 'linear-gradient(90deg, #f43f5e, #38bdf8, #10b981)'
              : 'linear-gradient(90deg, #f59e0b, #fb7185, #38bdf8)',
            transition: 'width 0.1s linear'
          }}
        />
        <div className="container nav-inner" style={{ maxWidth: 1400 }}>
          <button
            onClick={() => flyToStation('station-launch')}
            style={{
              display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none',
              cursor: 'pointer', textAlign: 'start', padding: 0
            }}
          >
            <div style={{ background: '#ffffff', padding: '3px 6px', borderRadius: 7, display: 'flex', alignItems: 'center' }}>
              <img src="./images/zagazig-logo.jpg" alt="Zagazig Engineering" style={{ height: 25, display: 'block' }} />
            </div>
            <div style={{ lineHeight: 1.15 }}>
              <div style={{ fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: '#f8fafc', fontSize: '0.92rem' }}>
                OptiLink <span style={{ color: '#38bdf8' }}>850</span>
              </div>
              <div className="mono" style={{ fontSize: '0.61rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>100 Mbps · 1 km · OM3</div>
            </div>
          </button>

          <div className="workspace-tabs" role="navigation" aria-label="Spatial 3D Stations">
            {STATIONS.map((st) => {
              const Icon = st.icon;
              const isAct = activeStation === st.id;
              return (
                <button
                  key={st.id}
                  className={`ws-tab ${isAct ? 'active' : ''}`}
                  style={{ padding: '5px 8px', fontSize: '0.72rem', gap: 5 }}
                  onClick={() => flyToStation(st.id)}
                >
                  <span className="ws-tab-num">{st.num}</span>
                  <Icon size={12} color={isAct ? '#38bdf8' : '#64748b'} />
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
              style={{ padding: '6px 9px', fontSize: '0.75rem' }}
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

      {/* ==================== 7 UNOBSTRUCTED 3D SPATIAL STATIONS ==================== */}
      {/* pointerEvents: none on container lets users click 3D WebGL hardware directly through open space */}
      <main
        className="spatial-main"
        style={{
          opacity: inspectMode ? 0 : 1,
          transition: 'opacity 0.35s ease'
        }}
      >
        {/* STATION 01: SCULPTED LAUNCH BENCH & SUBSURFACE BALL LENS (100vh) */}
        <section id="station-launch" className="spatial-station" style={{ minHeight: 'calc(100vh - 66px)', justifyContent: 'space-between', padding: '26px 0 64px' }}>
          <div className="container">
            <div style={{ maxWidth: 540, pointerEvents: 'auto' }}>
              <div className="section-index">{t.hero.eyebrow}</div>
              <h1 style={{ fontSize: 'clamp(1.95rem, 3.6vw, 3.0rem)', fontWeight: 700, lineHeight: 1.09, color: '#f8fafc', textShadow: '0 6px 32px rgba(0,0,0,0.85)', marginBottom: 10 }}>
                {t.hero.title}
              </h1>
              <p style={{ color: '#cbd5e1', fontSize: '0.92rem', maxWidth: 500, textShadow: '0 2px 14px rgba(0,0,0,0.9)' }}>
                {t.hero.lead}
              </p>
            </div>
          </div>

          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
              <div className="station-card" style={{ padding: '12px 16px', maxWidth: 470 }}>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                  <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[0].nameAr : TEAM.members[0].nameEn}</strong>
                  {' · '}
                  <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[1].nameAr : TEAM.members[1].nameEn}</strong>
                </div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#38bdf8', marginTop: 3 }}>
                  {lang === 'ar' ? TEAM.supervisorAr : TEAM.supervisorEn}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, pointerEvents: 'auto' }}>
                <div dir="ltr" className="station-card mono" style={{ padding: '8px 14px', display: 'flex', gap: 16, fontSize: '0.73rem' }}>
                  <span>MARGIN <strong style={{ color: '#34d399' }}>+28.71 dB</strong></span>
                  <span>RISE <strong style={{ color: '#38bdf8' }}>3.50 ns</strong></span>
                  <span>LOCK <strong style={{ color: '#a78bfa' }}>0.03 dB</strong></span>
                </div>
                <button
                  onClick={() => flyToStation('station-tunnel')}
                  className="mono"
                  style={{
                    background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer',
                    fontSize: '0.73rem', display: 'inline-flex', alignItems: 'center', gap: 6
                  }}
                >
                  <ChevronDown size={15} color="#38bdf8" />
                  {lang === 'ar' ? 'اسحب للغوص داخل قلب الفايبر 1.0 كم' : 'Scroll to fly through the ball lens into the 1.0 km optical core'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* STATION 02: FIRST-PERSON FLIGHT INSIDE WINDING 1.0 KM SILICA CORE (150vh) */}
        <section id="station-tunnel" className="spatial-station" style={{ minHeight: '150vh', justifyContent: 'space-between', padding: '14vh 0 18vh' }}>
          <div className="container">
            <div className="station-card" style={{ maxWidth: 380 }}>
              <div className="mono" style={{ fontSize: '0.67rem', color: '#38bdf8', fontWeight: 700, marginBottom: 5 }}>
                {lang === 'ar' ? 'محطة 02 · العمق 0.25 كم داخل قلب السيليكا' : 'STATION 02 · DEPTH 0.25 KM · SILICA CORE'}
              </div>
              <h2 style={{ fontSize: '1.28rem', marginBottom: 7 }}>
                {lang === 'ar' ? 'ليزر VCSEL (0.6 nm) ضد LED (50 nm)' : 'VCSEL Coherent Core vs. LED Dispersion'}
              </h2>
              <p style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                {lang === 'ar'
                  ? 'أنت الآن داخل قلب 50 µm بقدرة −2.22 dBm. جرّب تبديل زر LED أعلى اليمين لمشاهدة انفصال الأطياف اللونية على جدران النفق.'
                  : 'Flying inside the 50 µm parabolic silica core at -2.22 dBm. Switch LED in the top bar to watch 875, 850, and 825 nm modes fracture across the walls.'}
              </p>
            </div>
          </div>

          <div className="container" style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div className="station-card" style={{ maxWidth: 390 }}>
              <div dir="ltr" className="mono" style={{ fontSize: '0.67rem', color: '#34d399', fontWeight: 700, marginBottom: 6, display: 'flex', justifyContent: 'space-between' }}>
                <span>CORNING OM3</span>
                <span>z = {fiberDepth.toFixed(2)} km · {localPowerDbm.toFixed(1)} dBm · Δt {localSpreadNs.toFixed(isVcsel ? 3 : 2)} ns</span>
              </div>
              <h2 style={{ fontSize: '1.24rem', marginBottom: 7 }}>
                {lang === 'ar' ? 'معامل تشتت D = −97.8 ps/(nm·km)' : 'Dispersion D = -97.8 ps/(nm·km)'}
              </h2>
              <p style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                {lang === 'ar'
                  ? 'فقد 2.30 dB/km يحافظ على نبضة الـ VCSEL عند 0.059 ns، بينما ينهار الـ LED بتشتت 4.89 ns قبل الوصول للطرف الآخر.'
                  : 'At 2.30 dB/km attenuation, VCSEL spread stays at 0.059 ns across 1.0 km while 50 nm LED pulses smear 4.89 ns into adjacent bit slots.'}
              </p>
            </div>
          </div>
        </section>

        {/* STATION 03: OCTAGONAL SILICON PIN CRYSTAL -> 60 FPS STICKMAN FILM (105vh) */}
        <section id="station-cinema" className="spatial-station" style={{ minHeight: '105vh', justifyContent: 'center' }}>
          <div className="container">
            <div className="station-card" style={{ maxWidth: 395, borderInlineStart: '3px solid #10b981' }}>
              <div className="mono" style={{ fontSize: '0.67rem', color: '#34d399', fontWeight: 700, marginBottom: 5 }}>
                {lang === 'ar' ? 'محطة 03 · بلورة كاشف السيليكون OPF432' : 'STATION 03 · OPF432 SILICON PIN CRYSTAL'}
              </div>
              <h2 style={{ fontSize: '1.35rem', marginBottom: 8 }}>
                {lang === 'ar' ? 'الفيلم التفاعلي 60 fps لشرح المنظومة' : '60 fps Stickman System Explainer Film'}
              </h2>
              <p style={{ fontSize: '0.83rem', color: '#cbd5e1', lineHeight: 1.56, marginBottom: 14 }}>
                {lang === 'ar'
                  ? 'بلورة كاشف السيليكون الثمانية (R = 0.55 A/W) تستقبل الشعاع عند −7.82 dBm. افتح قاعة العرض لمشاهدة الشرح الكامل بدقة 60 fps مع فصول تفاعلية.'
                  : 'Emergence onto the octagonal Si PIN crystal (R = 0.55 A/W, 1.5 pF) receiving -7.82 dBm. Open the theater stage to watch the 60 fps film with chapter jumps.'}
              </p>
              <div dir="ltr" className="mono" style={{ display: 'flex', gap: 10, fontSize: '0.7rem', color: '#94a3b8', marginBottom: 14 }}>
                <span className="badge badge-pass">P_r = -7.82 dBm</span>
                <span className="badge badge-info">60 fps MP4</span>
              </div>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => launchLab('cinema')}>
                <Film size={15} />
                <span>{lang === 'ar' ? 'مشاهدة الفيلم 60 fps' : 'Watch 60 fps Explainer Film'}</span>
                <ArrowUpRight size={15} />
              </button>
              <div className="station-hint">
                <MousePointerClick size={12} />
                <span>{lang === 'ar' ? 'أو اضغط مباشرة على بلورة السيليكون الخضراء 3D' : 'Or click the 3D emerald PIN crystal directly'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* STATION 04: COILED CORNING OM3 FIBER DRUM -> OPTISYSTEM WORKBENCH & FOOTRACE (105vh) */}
        <section id="station-optisystem" className="spatial-station" style={{ minHeight: '105vh', justifyContent: 'center' }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div className="station-card" style={{ maxWidth: 395, borderInlineStart: '3px solid #38bdf8' }}>
              <div className="mono" style={{ fontSize: '0.67rem', color: '#38bdf8', fontWeight: 700, marginBottom: 5 }}>
                {lang === 'ar' ? 'محطة 04 · بكرة ألياف Corning OM3 (1.0 كم)' : 'STATION 04 · COILED CORNING OM3 DRUM'}
              </div>
              <h2 style={{ fontSize: '1.35rem', marginBottom: 8 }}>
                {lang === 'ar' ? 'معمل OptiSystem التفاعلي وسباق الأطوال الموجية' : 'OptiSystem CAD Bench & Wavelength Footrace'}
              </h2>
              <p style={{ fontSize: '0.83rem', color: '#cbd5e1', lineHeight: 1.56, marginBottom: 14 }}>
                {lang === 'ar'
                  ? 'افحص مخطط OptiSystem المعاير بالكتالوجات (7 رموز IEEE ومسابر حية) وشاهد سباق التشتت اللوني 60 fps بين 825 و 850 و 875 nm.'
                  : 'Inspect the datasheet-calibrated 7-block OptiSystem layout with live virtual probes (Power, OSA, Scope, BER) plus the 60 fps chromatic dispersion footrace.'}
              </p>
              <div dir="ltr" className="mono" style={{ display: 'flex', gap: 10, fontSize: '0.7rem', color: '#94a3b8', marginBottom: 14 }}>
                <span className="badge badge-info">7 IEEE Blocks</span>
                <span className="badge badge-warn">4 Live Probes</span>
              </div>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => launchLab('optisystem')}>
                <Workflow size={15} />
                <span>{lang === 'ar' ? 'فتح معمل OptiSystem والسباق' : 'Launch OptiSystem & Footrace'}</span>
                <ArrowUpRight size={15} />
              </button>
              <div className="station-hint">
                <MousePointerClick size={12} />
                <span>{lang === 'ar' ? 'أو اضغط على بكرة الفايبر 3D على اليسار' : 'Or click the glowing 3D OM3 drum on the left'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* STATION 05: SCULPTED TI OPA857 TIA QFN CHIP -> 3-CH OSCILLOSCOPE & SIMULINK (105vh) */}
        <section id="station-simulator" className="spatial-station" style={{ minHeight: '105vh', justifyContent: 'center' }}>
          <div className="container">
            <div className="station-card" style={{ maxWidth: 395, borderInlineStart: `3px solid ${tiaOverload ? '#ef4444' : '#f43f5e'}` }}>
              <div className="mono" style={{ fontSize: '0.67rem', color: tiaOverload ? '#f87171' : '#fb7185', fontWeight: 700, marginBottom: 5 }}>
                {lang === 'ar' ? 'محطة 05 · شريحة مكبر TI OPA857 TIA' : 'STATION 05 · TI OPA857 TIA QFN STAGE'}
              </div>
              <h2 style={{ fontSize: '1.35rem', marginBottom: 8 }}>
                {lang === 'ar' ? 'الأوسيلوسكوب الحي (3 قنوات) ونموذج Simulink (.slx)' : 'Live 3-Ch Oscilloscope & Simulink .slx Model'}
              </h2>
              <p style={{ fontSize: '0.83rem', color: '#cbd5e1', lineHeight: 1.56, marginBottom: 14 }}>
                {lang === 'ar'
                  ? 'اختبر خطية مقاومة 5 kΩ (خرج 826 mV) ضد تشبّع 20 kΩ (الذي يُشعل إنذار المعمل ثلاثي الأبعاد بالأحمر) واستكشف نقاط نموذج Simulink التفاعلية.'
                  : 'Probe live Eye Diagrams, BER curves, and OSA spectra, trigger the 20 kΩ TIA saturation warning live in 3D, and inspect the 5 clickable Simulink .slx pins.'}
              </p>
              <div dir="ltr" className="mono" style={{ display: 'flex', gap: 10, fontSize: '0.7rem', color: '#94a3b8', marginBottom: 14 }}>
                <span className={`badge ${tiaOverload ? 'badge-fail' : 'badge-pass'}`}>
                  {tiaOverload ? '20 kΩ OVERLOAD' : '5 kΩ · 826 mV'}
                </span>
                <span className="badge badge-info">0.03 dB 3-Way Lock</span>
              </div>
              <button className="btn btn-ruby" style={{ width: '100%' }} onClick={() => launchLab('simulator')}>
                <Cpu size={15} />
                <span>{lang === 'ar' ? 'فتح الأوسيلوسكوب و Simulink' : 'Open Oscilloscope & Simulink .slx'}</span>
                <ArrowUpRight size={15} />
              </button>
              <div className="station-hint">
                <MousePointerClick size={12} />
                <span>{lang === 'ar' ? 'أو اضغط مباشرة على شريحة OPA857 3D' : 'Or click the 3D OPA857 QFN chip directly'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* STATION 06: FLOATING 3D HOLOGRAM SURFACE PEDESTAL -> MATLAB R2021a 3D STUDIO (105vh) */}
        <section id="station-matlab3d" className="spatial-station" style={{ minHeight: '105vh', justifyContent: 'center' }}>
          <div className="container">
            <div className="station-card" style={{ maxWidth: 395, borderInlineStart: '3px solid #a78bfa' }}>
              <div className="mono" style={{ fontSize: '0.67rem', color: '#c4b5fd', fontWeight: 700, marginBottom: 5 }}>
                {lang === 'ar' ? 'محطة 06 · منصة الهولوجرام ثلاثي الأبعاد' : 'STATION 06 · 3D HOLOGRAM SURFACE PEDESTAL'}
              </div>
              <h2 style={{ fontSize: '1.35rem', marginBottom: 8 }}>
                {lang === 'ar' ? 'استوديو MATLAB R2021a ثلاثي الأبعاد و WebGL' : 'Native MATLAB R2021a 3D Studio & WebGL'}
              </h2>
              <p style={{ fontSize: '0.83rem', color: '#cbd5e1', lineHeight: 1.56, marginBottom: 14 }}>
                {lang === 'ar'
                  ? 'استعرض 4 أسطح ثلاثية الأبعاد حقيقية منتجة بـ MATLAB R2021a بدقة 300 DPI مع كود .m الأصلي و 4 أسطح WebGL تفاعلية قابلة للدوران.'
                  : 'Explore 4 native 300-DPI MATLAB R2021a 3D surfaces (surfc, eye density terrain, TIA cliff, waterfall) with .m source snippets and 4 interactive Plotly WebGL surfaces.'}
              </p>
              <div dir="ltr" className="mono" style={{ display: 'flex', gap: 10, fontSize: '0.7rem', color: '#94a3b8', marginBottom: 14 }}>
                <span className="badge badge-info">4 Native MATLAB 3D</span>
                <span className="badge badge-pass">4 WebGL Surfaces</span>
              </div>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => launchLab('matlab3d')}>
                <Box size={15} />
                <span>{lang === 'ar' ? 'فتح استوديو MATLAB 3D' : 'Open MATLAB R2021a 3D Studio'}</span>
                <ArrowUpRight size={15} />
              </button>
              <div className="station-hint">
                <MousePointerClick size={12} />
                <span>{lang === 'ar' ? 'أو اضغط مباشرة على سطح الهولوجرام 3D' : 'Or click the rotating 3D hologram surface'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* STATION 07: GRAND RECEIVER HALL PANORAMA -> BOTTOM ARCHIVE DOCK & CREDITS */}
        <section id="station-downloads" className="spatial-station" style={{ minHeight: 'calc(100vh - 66px)', justifyContent: 'flex-end', paddingBottom: 78 }}>
          <div className="container">
            <div className="station-card" style={{ padding: '16px 20px', maxWidth: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
                <div>
                  <div className="mono" style={{ fontSize: '0.67rem', color: '#38bdf8', fontWeight: 700 }}>
                    {lang === 'ar' ? 'محطة 07 · الأرشيف الكامل ومقارنة التصميمين A و B' : 'STATION 07 · PROJECT ARCHIVE, DECISION MATRIX & BOM'}
                  </div>
                  <div style={{ fontSize: '0.86rem', color: '#cbd5e1', marginTop: 2 }}>
                    <strong style={{ color: '#f8fafc' }}>{TEAM.universityEn}</strong> · {lang === 'ar' ? TEAM.supervisorAr : TEAM.supervisorEn}
                  </div>
                </div>

                <button className="btn btn-accent" style={{ padding: '8px 14px', fontSize: '0.8rem' }} onClick={() => launchLab('downloads')}>
                  <Download size={14} />
                  <span>{lang === 'ar' ? 'مصفوفة القرار وجدول التكلفة BOM' : 'Inspect Decision Matrix & Full BOM'}</span>
                  <ArrowUpRight size={14} />
                </button>
              </div>

              {/* 5 Direct One-Click Download Pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                {QUICK_DOWNLOADS.map((dl) => {
                  const Icon = dl.icon;
                  return (
                    <a
                      key={dl.href}
                      href={dl.href}
                      download
                      onClick={() => soundEngine.playClick()}
                      className="btn btn-outline"
                      style={{ padding: '7px 12px', fontSize: '0.76rem', flex: '1 1 175px' }}
                    >
                      <Icon size={14} color={dl.col} />
                      <span>{lang === 'ar' ? dl.labelAr : dl.labelEn}</span>
                    </a>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border-subtle)', fontSize: '0.76rem', color: '#94a3b8' }}>
                <div>
                  {lang === 'ar'
                    ? `${TEAM.members[0].nameAr} · ${TEAM.members[1].nameAr}`
                    : `${TEAM.members[0].nameEn} · ${TEAM.members[1].nameEn}`}
                </div>
                <div className="mono" style={{ fontSize: '0.7rem', color: '#64748b' }}>
                  Verified: Analytical SI = MATLAB R2021a = Simulink 10.3 (0.03 dB lock)
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
