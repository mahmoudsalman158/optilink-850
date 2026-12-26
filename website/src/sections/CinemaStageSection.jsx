import React, { useRef, useState } from 'react';
import { Film, Play, Pause } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

const CHAPTERS = [
  { t: 0, en: '00:00 · 850 nm Link Overview', ar: '00:00 · فكرة الرابط الضوئي' },
  { t: 35, en: '00:35 · LED Chromatic Dispersion', ar: '00:35 · مشكلة تشتت الـ LED' },
  { t: 75, en: '01:15 · VCSEL & 5 kΩ TIA Selection', ar: '01:15 · اختيار VCSEL و 5 kΩ' },
  { t: 115, en: '01:55 · MATLAB & Simulink Verification', ar: '01:55 · التحقق بـ MATLAB و Simulink' },
];

export default function CinemaStageSection({ lang, onPlayStateChange }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeChap, setActiveChap] = useState(0);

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
    <section id="cinema" style={{ paddingTop: 56, paddingBottom: 56 }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 22 }}>
          <div>
            <div className="section-index">
              {lang === 'ar' ? 'العرض المرئي للمشروع · 1080P · 60 FPS' : 'FEATURED SCREENING · 1080P · 60 FPS'}
            </div>
            <h2 className="section-title" style={{ marginBottom: 6 }}>
              {lang === 'ar' ? 'رحلة الفوتون: فيديو الشرح بالـ Stickman' : 'Stickman vs. Optical Fiber: Concept Film'}
            </h2>
            <p className="section-subtitle">
              {lang === 'ar'
                ? 'اضغط تشغيل للاستمتاع بالفيديو بدون تشتيت. سيودعك مرشد الـ Stickman ويغادر الشاشة أثناء العرض ثم يعود بعد الانتهاء.'
                : 'Press play for distraction-free screening. The roaming Stickman guide waves goodbye and walks off-screen during playback, returning afterward.'}
            </p>
          </div>

          <button className="btn btn-outline" onClick={togglePlay}>
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            {isPlaying ? (lang === 'ar' ? 'إيقاف مؤقت' : 'Pause Film') : (lang === 'ar' ? 'تشغيل العرض' : 'Play Film')}
          </button>
        </div>

        {/* Sleek Atmospheric Widescreen Theater Frame */}
        <div
          style={{
            borderRadius: 18,
            padding: 1,
            background: isPlaying
              ? 'linear-gradient(135deg, rgba(244,63,94,0.45), rgba(56,189,248,0.35), rgba(16,185,129,0.3))'
              : 'linear-gradient(135deg, rgba(56,189,248,0.28), rgba(148,163,184,0.14))',
            boxShadow: isPlaying ? '0 26px 70px rgba(0,0,0,0.72), 0 0 40px rgba(244,63,94,0.12)' : '0 20px 55px rgba(0,0,0,0.55)',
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
                onPlay={() => { setIsPlaying(true); onPlayStateChange?.(true); }}
                onPause={() => { setIsPlaying(false); onPlayStateChange?.(false); }}
                onEnded={() => { setIsPlaying(false); onPlayStateChange?.(false); }}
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

              {/* Clean Chapter Timeline Bar */}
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
