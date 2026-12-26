import React, { useRef, useState, useEffect } from 'react';
import { Film, Play, Pause } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

const CHAPTERS = [
  { t: 0, en: '00:00 · 850 nm Link Overview', ar: '00:00 · فكرة الرابط الضوئي' },
  { t: 35, en: '00:35 · LED Chromatic Dispersion', ar: '00:35 · مشكلة تشتت الـ LED' },
  { t: 75, en: '01:15 · VCSEL & 5 kΩ TIA Selection', ar: '01:15 · اختيار VCSEL و 5 kΩ' },
  { t: 115, en: '01:55 · MATLAB & Simulink Verification', ar: '01:55 · التحقق بـ MATLAB و Simulink' },
];

/**
 * Tasteful Stationary Cinema Host Stickman (ZERO mouse-chasing):
 * Stands calmly beside the theater header. When you press Play on the film,
 * he waves goodbye, slides cleanly behind the cinema curtain for distraction-free viewing,
 * and steps back out waving when the film finishes (or via one-click Recall).
 */
function CinemaHostStickman({ state, lang }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    const t0 = performance.now();

    const draw = (now) => {
      const t = (now - t0) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = 74, H = 74;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const cx = 37, floorY = 68;
      const bounce = Math.sin(t * 2.6) * 1.2;
      const hipY = floorY - 22 - bounce;
      const shY = hipY - 20;
      const headY = shY - 10;

      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 2.3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Shadow
      ctx.fillStyle = 'rgba(56,189,248,0.18)';
      ctx.beginPath(); ctx.ellipse(cx, floorY + 1, 13, 2.5, 0, 0, Math.PI * 2); ctx.fill();

      // Legs
      ctx.beginPath();
      ctx.moveTo(cx, hipY); ctx.lineTo(cx - 7, floorY);
      ctx.moveTo(cx, hipY); ctx.lineTo(cx + 7, floorY);
      ctx.stroke();

      // Torso
      ctx.beginPath(); ctx.moveTo(cx, hipY); ctx.lineTo(cx, shY); ctx.stroke();

      // Arms
      if (state === 'waving' || state === 'returned') {
        const w = Math.sin(t * 11) * 0.45;
        ctx.beginPath();
        ctx.moveTo(cx, shY + 2); ctx.lineTo(cx - 10, shY + 12);
        ctx.moveTo(cx, shY + 2); ctx.lineTo(cx + 10, shY - 3);
        ctx.lineTo(cx + 10 + Math.cos(-Math.PI / 2 + w) * 12, shY - 3 + Math.sin(-Math.PI / 2 + w) * 12);
        ctx.stroke();
      } else {
        // Holding mini cinema clapperboard
        ctx.beginPath();
        ctx.moveTo(cx, shY + 2); ctx.lineTo(cx - 10, shY + 12);
        ctx.moveTo(cx, shY + 2); ctx.lineTo(cx + 12, shY + 7);
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.fillRect(cx + 11, shY + 1, 16, 12);
        ctx.strokeRect(cx + 11, shY + 1, 16, 12);
        ctx.strokeStyle = '#f43f5e';
        ctx.beginPath(); ctx.moveTo(cx + 11, shY + 5); ctx.lineTo(cx + 27, shY + 5); ctx.stroke();
      }

      // Head + Goggles
      ctx.fillStyle = '#060a14';
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, headY, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx - 5, headY - 3, 10, 4.5);

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [state]);

  const hidden = state === 'away';
  const msg = state === 'waving'
    ? (lang === 'ar' ? 'سيبك مع النسخة السينمائية بتاعتي. مع السلامة، هرجعلك بعد العرض.' : 'Stepping into the film. Goodbye for now, back after screening.')
    : state === 'returned'
      ? (lang === 'ar' ? 'رجعتلك بعد العرض. استكمل المعامل التفاعلية تحت.' : 'Back from the screening. Explore the live labs below.')
      : (lang === 'ar' ? 'اضغط تشغيل عشان أدخل الفيلم وأسيبك تتفرج براحتك.' : 'Press play to start the 60 fps film in distraction-free mode.');

  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '8px 14px', borderRadius: 12,
        background: 'rgba(11, 18, 33, 0.88)', border: '1px solid rgba(56,189,248,0.28)',
        opacity: hidden ? 0 : 1,
        transform: hidden ? 'translateX(48px) scale(0.94)' : 'translateX(0) scale(1)',
        transition: 'all 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: hidden ? 'none' : 'auto',
        maxWidth: 390
      }}
    >
      <canvas ref={canvasRef} style={{ width: 74, height: 74, flexShrink: 0, display: 'block' }} />
      <div style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.48 }}>{msg}</div>
    </div>
  );
}

export default function CinemaStageSection({ lang }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeChap, setActiveChap] = useState(0);
  const [hostState, setHostState] = useState('idle'); // 'idle' | 'waving' | 'away' | 'returned'
  const timerRef = useRef(null);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const handlePlay = () => {
    setIsPlaying(true);
    if (hostState === 'idle' || hostState === 'returned') {
      setHostState('waving');
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setHostState('away'), 2100);
    }
  };

  const handlePauseOrEnd = (ended = false) => {
    setIsPlaying(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (ended) {
      setHostState('returned');
    } else if (hostState === 'away') {
      timerRef.current = setTimeout(() => setHostState('returned'), 12000);
    }
  };

  const jumpChapter = (sec, idx) => {
    soundEngine.playClick();
    setActiveChap(idx);
    if (videoRef.current) {
      videoRef.current.currentTime = sec;
      videoRef.current.play().catch(() => {});
    }
  };

  const togglePlay = () => {
    soundEngine.playClick();
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  };

  return (
    <section id="cinema" style={{ paddingTop: 64, paddingBottom: 64, background: '#050811', position: 'relative', zIndex: 20 }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
          <div>
            <div className="section-index">
              {lang === 'ar' ? 'العرض المرئي للمشروع · 1080P · 60 FPS' : 'FEATURED SCREENING · 1080P · 60 FPS'}
            </div>
            <h2 className="section-title" style={{ marginBottom: 4 }}>
              {lang === 'ar' ? 'رحلة الفوتون: فيلم الشرح بالـ Stickman' : 'Stickman vs. Optical Fiber: Concept Film'}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <CinemaHostStickman state={hostState} lang={lang} />
            <button className="btn btn-outline" onClick={togglePlay}>
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
              {isPlaying ? (lang === 'ar' ? 'إيقاف مؤقت' : 'Pause Film') : (lang === 'ar' ? 'تشغيل العرض' : 'Play Film')}
            </button>
          </div>
        </div>

        <div
          style={{
            borderRadius: 18,
            padding: 1,
            background: isPlaying
              ? 'linear-gradient(135deg, rgba(244,63,94,0.45), rgba(56,189,248,0.35), rgba(16,185,129,0.3))'
              : 'linear-gradient(135deg, rgba(56,189,248,0.28), rgba(148,163,184,0.14))',
            boxShadow: isPlaying ? '0 26px 70px rgba(0,0,0,0.75), 0 0 40px rgba(244,63,94,0.12)' : '0 20px 55px rgba(0,0,0,0.55)',
            transition: 'all 0.35s ease'
          }}
        >
          <div style={{ background: '#050811', borderRadius: 17, overflow: 'hidden' }}>
            <div className="instrument-bar">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: '#f8fafc', fontWeight: 700 }}>
                <Film size={14} color="#fb7185" />
                {isPlaying ? 'NOW SCREENING · CINEMA FOCUS MODE' : 'OPTILINK 850 EXPLAINER · 1080P 60 FPS'}
              </span>
              <span style={{ color: '#94a3b8' }}>16:9 Full-Frame Master</span>
            </div>

            <div style={{ padding: 14, background: '#03050c' }}>
              <video
                ref={videoRef}
                src="./media/explainer.mp4"
                controls
                playsInline
                preload="metadata"
                onPlay={handlePlay}
                onPause={() => handlePauseOrEnd(false)}
                onEnded={() => handlePauseOrEnd(true)}
                style={{
                  width: '100%',
                  aspectRatio: '16 / 9',
                  maxHeight: 590,
                  objectFit: 'contain',
                  borderRadius: 10,
                  background: '#000',
                  display: 'block'
                }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8, marginTop: 12 }} className="chap-grid">
                {CHAPTERS.map((ch, idx) => (
                  <button
                    key={ch.t}
                    className={`btn btn-inst ${activeChap === idx ? 'active' : ''}`}
                    style={{ justifyContent: 'flex-start', padding: '8px 11px', fontSize: '0.73rem' }}
                    onClick={() => jumpChapter(ch.t, idx)}
                  >
                    {lang === 'ar' ? ch.ar : ch.en}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) { .chap-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } }
      `}</style>
    </section>
  );
}
