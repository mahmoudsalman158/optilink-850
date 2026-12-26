import React, { useEffect, useRef, useState, Suspense } from 'react';
import { ChevronDown, Film, Workflow, Activity, Box } from 'lucide-react';
import FiberTunnel3D from '../scenes/FiberTunnel3D';
import { TEAM } from '../i18n/translations';
import { soundEngine } from '../audio/soundEngine';

const BEATS = [
  {
    id: 'portal',
    zStart: 0.0,
    zEnd: 0.19,
    jumpT: 0.0,
    tagEn: 'DEPTH 0.00 KM · ENTRY APERTURE',
    tagAr: 'العمق 0.00 كم · بوابة الدخول',
    titleEn: 'Dive Inside an 850 nm Optical Core',
    titleAr: 'رحلة داخل قلب ليف ضوئي 850 nm بطول 1.0 كم',
    bodyEn: 'Scroll to fly through 1.0 km of Corning ClearCurve OM3 multimode glass at 100 Mbps, from VCSEL emission to Silicon PIN detection.',
    bodyAr: 'اسحب لأسفل للغوص داخل 1.0 كم من فايبر Corning OM3 بسرعة 100 Mbps من لحظة انبعاث ليزر الـ VCSEL حتى الاستقبال على كاشف PIN.'
  },
  {
    id: 'launch',
    zStart: 0.19,
    zEnd: 0.44,
    jumpT: 0.28,
    tagEn: 'DEPTH 0.25 KM · ST FERRULE & LAUNCH',
    tagAr: 'العمق 0.25 كم · موصل ST وحقن الشعاع',
    titleEn: 'OPV314YAT VCSEL (0.6 nm) vs. LED (50 nm)',
    titleAr: 'ليزر VCSEL (0.6 nm) ضد LED (50 nm)',
    bodyEn: 'Coupling -2.22 dBm (0.60 mW, IEC Class 1 eye-safe) with a 133 ps rise time. Switch the shader pill top-right to LED mode to watch 50 nm chromatic waves split along the tunnel walls.',
    bodyAr: 'حقن قدرة −2.22 dBm بأمان بصري Class 1 وزمن صعود 133 ps. بدّل الزر أعلى اليمين إلى LED لمشاهدة تشتت الموجات اللونية على جدران النفق.'
  },
  {
    id: 'core',
    zStart: 0.44,
    zEnd: 0.70,
    jumpT: 0.56,
    tagEn: 'DEPTH 0.55 KM · PARABOLIC GRADED-INDEX CORE',
    tagAr: 'العمق 0.55 كم · قلب OM3 متدرج معامل الانكسار',
    titleEn: 'Corning ClearCurve OM3 (50/125 µm)',
    titleAr: 'فايبر Corning ClearCurve OM3',
    bodyEn: 'Attenuation 2.30 dB/km, EMB 2,000 MHz·km, chromatic dispersion D = -97.8 ps/(nm·km). Narrow VCSEL spread stays 0.059 ns; LED stretches 4.89 ns and triggers ISI failure.',
    bodyAr: 'فقد 2.30 dB/km وباندويدث 2,000 MHz·km. التشتت اللوني للـ VCSEL يقتصر على 0.059 ns بينما يمتد الـ LED إلى 4.89 ns مسبباً تداخل ISI.'
  },
  {
    id: 'pin',
    zStart: 0.70,
    zEnd: 0.89,
    jumpT: 0.79,
    tagEn: 'DEPTH 0.85 KM · SILICON PIN & 5 kΩ TIA',
    tagAr: 'العمق 0.85 كم · كاشف PIN ومكبر 5 kΩ TIA',
    titleEn: 'OPF432 Detector & OPA857 Linearity',
    titleAr: 'كاشف OPF432 ومكبر TI OPA857',
    bodyEn: 'Light arrives at -7.82 dBm (165.3 µW) onto a 1.5 pF Silicon PIN (R = 0.55 A/W). Selecting 5 kΩ feedback holds TIA peak at 826 mV (< 1.50 V ceiling; 20 kΩ clips at -11.25 dBm).',
    bodyAr: 'يصل الضوء عند −7.82 dBm إلى كاشف OPF432 بسعة 1.5 pF. اختيار وضع 5 kΩ يحافظ على خرج 826 mV خطياً بعكس وضع 20 kΩ الذي يتشبع عند −11.25 dBm.'
  },
  {
    id: 'lock',
    zStart: 0.89,
    zEnd: 1.05,
    jumpT: 0.96,
    tagEn: 'DEPTH 1.00 KM · VERIFIED DECISION LOCK',
    tagAr: 'العمق 1.00 كم · تحقق ثلاثي متطابق',
    titleEn: '+28.71 dB Margin · BER <= 10⁻⁹',
    titleAr: 'هامش +28.71 dB · صفر أخطاء',
    bodyEn: 'Sensitivity -36.53 dBm verified to 0.03 dB across Analytical Theory, MATLAB R2021a, and Simulink ode14x. Continue scrolling into the 60 fps Film and interactive laboratories.',
    bodyAr: 'حساسية −36.53 dBm متطابقة بدقة 0.03 dB بين النظرية و MATLAB R2021a و Simulink. أكمل السحب للأسفل لمشاهدة الفيلم والمعامل التفاعلية.'
  }
];

export default function CoreDiveExperience({ lang, sourceMode, onSourceChange, onNavigateStudio }) {
  const containerRef = useRef(null);
  const progressRef = useRef(0);
  const [progressUI, setProgressUI] = useState(0);

  useEffect(() => {
    let ticking = false;
    const updateScroll = () => {
      ticking = false;
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const maxScroll = Math.max(1, containerRef.current.offsetHeight - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / maxScroll));
      progressRef.current = raw;
      setProgressUI(raw);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const jumpToDepth = (frac) => {
    soundEngine.playClick();
    if (!containerRef.current) return;
    const topAbs = containerRef.current.getBoundingClientRect().top + window.scrollY;
    const maxScroll = Math.max(1, containerRef.current.offsetHeight - window.innerHeight);
    window.scrollTo({ top: topAbs + frac * maxScroll, behavior: 'smooth' });
  };

  const activeBeatIdx = Math.max(
    0,
    BEATS.findIndex((b) => progressUI >= b.zStart && progressUI < b.zEnd)
  );
  const beat = BEATS[activeBeatIdx] || BEATS[0];
  const isVcsel = sourceMode === 'vcsel';

  // Live optical telemetry computed along exact scroll depth z in [0, 1.00 km]
  const zKm = progressUI;
  const powerDbm = (isVcsel ? -2.22 : -18.25) - (zKm > 0.05 ? 0.65 : 0) - 2.30 * zKm - (zKm > 0.90 ? 2.65 : 0);
  const spreadNs = (97.81 * (isVcsel ? 0.6 : 50.0) * zKm) / 1000;

  return (
    <div ref={containerRef} id="dive-story" style={{ position: 'relative', height: '400vh', background: '#040710' }}>
      {/* Sticky Exact Viewport Below Navbar (Zero Bottom Clipping on 1440x900 & 1024x680!) */}
      <div style={{ position: 'sticky', top: 66, height: 'calc(100vh - 66px)', width: '100%', overflow: 'hidden' }}>
        <Suspense fallback={<div style={{ width: '100%', height: '100%', background: '#040710' }} />}>
          <FiberTunnel3D scrollProgressRef={progressRef} sourceMode={sourceMode} />
        </Suspense>

        {/* Subtle Perimeter Vignette ONLY (center 75% stays crystal-clear 3D tunnel) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: 'radial-gradient(ellipse 68% 64% at 52% 48%, transparent 45%, rgba(4, 7, 16, 0.84) 100%)'
          }}
        />

        {/* TOP-RIGHT COMPACT LIVE TUNNEL SHADER MODE SWITCH */}
        <div
          dir="ltr"
          style={{
            position: 'absolute',
            top: 18,
            right: 24,
            zIndex: 15,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 8
          }}
        >
          <div style={{
            display: 'inline-flex', gap: 5, padding: 4, borderRadius: 10,
            background: 'rgba(6, 10, 20, 0.78)', border: '1px solid rgba(56,189,248,0.28)',
            backdropFilter: 'blur(12px)'
          }}>
            <button
              className={`btn btn-inst ${isVcsel ? 'active-laser' : ''}`}
              style={{ padding: '5px 11px', fontSize: '0.72rem' }}
              onClick={() => { soundEngine.playClick(); onSourceChange?.('vcsel'); }}
            >
              VCSEL · 0.6 nm
            </button>
            <button
              className={`btn btn-inst ${!isVcsel ? 'active-amber' : ''}`}
              style={{ padding: '5px 11px', fontSize: '0.72rem' }}
              onClick={() => { soundEngine.playClick(); onSourceChange?.('led'); }}
            >
              LED · 50 nm Split
            </button>
          </div>

          <div
            className="mono"
            style={{
              padding: '7px 12px', borderRadius: 9,
              background: 'rgba(6, 10, 20, 0.74)', border: '1px solid rgba(148,163,184,0.18)',
              backdropFilter: 'blur(10px)', fontSize: '0.72rem', color: '#cbd5e1',
              display: 'flex', gap: 14
            }}
          >
            <span>z: <strong style={{ color: '#38bdf8' }}>{zKm.toFixed(2)} km</strong></span>
            <span>P(z): <strong style={{ color: isVcsel ? '#34d399' : '#fbbf24' }}>{powerDbm.toFixed(2)} dBm</strong></span>
            <span>Δt: <strong style={{ color: isVcsel ? '#fda4af' : '#fbbf24' }}>{spreadNs.toFixed(isVcsel ? 3 : 2)} ns</strong></span>
          </div>
        </div>

        {/* LEFT VERTICAL DEPTH ALTIMETER RAIL (Clickable Checkpoints 0.00 -> 1.00 km) */}
        <div
          dir="ltr"
          className="depth-rail"
          style={{
            position: 'absolute',
            left: 24,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 15,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14
          }}
        >
          <div className="mono" style={{ fontSize: '0.62rem', color: '#64748b' }}>0.0 km</div>
          <div style={{ position: 'relative', width: 2, height: 180, background: 'rgba(148,163,184,0.22)', borderRadius: 2 }}>
            <div style={{
              position: 'absolute', top: 0, left: 0, width: '100%',
              height: `${Math.round(progressUI * 100)}%`,
              background: isVcsel ? 'linear-gradient(180deg, #f43f5e, #38bdf8, #10b981)' : 'linear-gradient(180deg, #f59e0b, #fb7185, #38bdf8)',
              borderRadius: 2
            }} />
            {BEATS.map((b, idx) => (
              <button
                key={b.id}
                onClick={() => jumpToDepth(b.jumpT)}
                aria-label={`Jump to ${b.tagEn}`}
                title={b.tagEn}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: `${b.jumpT * 100}%`,
                  transform: 'translate(-50%, -50%)',
                  width: activeBeatIdx === idx ? 12 : 7,
                  height: activeBeatIdx === idx ? 12 : 7,
                  borderRadius: '50%',
                  border: activeBeatIdx === idx ? '2px solid #f8fafc' : 'none',
                  background: activeBeatIdx === idx ? '#38bdf8' : '#64748b',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'all 0.2s ease'
                }}
              />
            ))}
          </div>
          <div className="mono" style={{ fontSize: '0.62rem', color: '#34d399' }}>1.0 km</div>
        </div>

        {/* MINIMAL BOTTOM-LEFT STORY OVERLAY (NEVER BLOCKS CENTER 3D TUNNEL) */}
        <div
          style={{
            position: 'absolute',
            bottom: 22,
            left: 68,
            right: 24,
            zIndex: 15,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: 14,
            pointerEvents: 'none'
          }}
          className="dive-overlay-footer"
        >
          <div
            key={beat.id}
            style={{
              maxWidth: 495,
              pointerEvents: 'auto',
              padding: '14px 18px',
              borderRadius: 14,
              background: 'rgba(5, 8, 17, 0.76)',
              border: '1px solid rgba(56,189,248,0.22)',
              backdropFilter: 'blur(14px)',
              animation: 'pageFadeIn 0.35s ease'
            }}
          >
            <div className="mono" style={{ fontSize: '0.67rem', color: '#38bdf8', fontWeight: 700, letterSpacing: '0.07em', marginBottom: 5 }}>
              {lang === 'ar' ? beat.tagAr : beat.tagEn}
            </div>
            <h1 style={{ fontSize: activeBeatIdx === 0 ? 'clamp(1.45rem, 2.5vw, 2.15rem)' : 'clamp(1.25rem, 2vw, 1.65rem)', fontWeight: 700, lineHeight: 1.15, color: '#f8fafc', marginBottom: 7 }}>
              {lang === 'ar' ? beat.titleAr : beat.titleEn}
            </h1>
            <p style={{ fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.52, marginBottom: activeBeatIdx === 0 ? 10 : 0 }}>
              {lang === 'ar' ? beat.bodyAr : beat.bodyEn}
            </p>

            {activeBeatIdx === 0 && (
              <div style={{ fontSize: '0.76rem', color: '#94a3b8', borderTop: '1px solid rgba(148,163,184,0.16)', paddingTop: 8 }}>
                <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[0].nameAr : TEAM.members[0].nameEn}</strong>
                {' · '}
                <strong style={{ color: '#f8fafc' }}>{lang === 'ar' ? TEAM.members[1].nameAr : TEAM.members[1].nameEn}</strong>
                <div style={{ color: '#38bdf8', fontWeight: 700, marginTop: 2 }}>
                  {lang === 'ar' ? TEAM.supervisorAr : TEAM.supervisorEn}
                </div>
              </div>
            )}
          </div>

          {/* Right Quick Actions + Scroll Hint */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, pointerEvents: 'auto' }}>
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <a href="#cinema" className="btn btn-ruby" style={{ padding: '8px 13px', fontSize: '0.78rem' }} onClick={() => soundEngine.playClick()}>
                <Film size={14} /> {lang === 'ar' ? 'فيلم 60fps' : '60 fps Film'}
              </a>
              <button className="btn btn-outline" style={{ padding: '8px 12px', fontSize: '0.78rem' }} onClick={() => onNavigateStudio?.('optisystem')}>
                <Workflow size={14} /> OptiSystem
              </button>
              <button className="btn btn-outline" style={{ padding: '8px 12px', fontSize: '0.78rem' }} onClick={() => onNavigateStudio?.('simulator')}>
                <Activity size={14} /> Simulink
              </button>
              <button className="btn btn-outline" style={{ padding: '8px 12px', fontSize: '0.78rem' }} onClick={() => onNavigateStudio?.('matlab3d')}>
                <Box size={14} /> MATLAB 3D
              </button>
            </div>

            {progressUI < 0.92 && (
              <button
                onClick={() => jumpToDepth(Math.min(1, progressUI + 0.25))}
                className="mono"
                style={{
                  background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer',
                  fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: 5
                }}
              >
                <ChevronDown size={15} color="#38bdf8" />
                {lang === 'ar' ? 'اسحب لأسفل للغوص أعمق داخل الفايبر' : 'Scroll to fly deeper inside the 50 µm core'}
              </button>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 780px) {
          .depth-rail { display: none !important; }
          .dive-overlay-footer { left: 16px !important; right: 16px !important; bottom: 18px !important; }
        }
      `}</style>
    </div>
  );
}
