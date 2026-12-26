import React, { useEffect, useRef, useState } from 'react';

/**
 * Charming Animated Stickman Photonics Engineer ("Eng. Photon")
 * Matches the project's 60 fps Stickman visual language with laser safety goggles!
 *
 * Moods:
 *  - 'laser'     : Aims a real-time mouse-tracking 850 nm ruby laser pointer!
 *  - 'walk'      : Walks across the OptiSystem workbench pointing at components
 *  - 'panic'     : Waves arms with overload sparks when OPA857 TIA clips at 20 kOhm!
 *  - 'stretched' : Chromatically split RGB/amber silhouette showing LED 4.89 ns dispersion!
 *  - 'celebrate' : Cheers with emerald BER <= 10^-9 pass badge!
 *  - 'director'  : Holds a film clapperboard beside the Stickman 60fps Cinema
 */
export default function StickmanGuide({
  mood = 'laser',
  caption,
  subcaption,
  compact = false,
  trackMouse = false,
  accentColor = '#38bdf8'
}) {
  const svgRef = useRef(null);
  const [aimAngle, setAimAngle] = useState(-10);

  useEffect(() => {
    if (!trackMouse || mood !== 'laser') return;
    const onMove = (e) => {
      if (!svgRef.current) return;
      const r = svgRef.current.getBoundingClientRect();
      const cx = r.left + r.width * 0.55;
      const cy = r.top + r.height * 0.45;
      const deg = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
      setAimAngle(Math.max(-42, Math.min(35, deg)));
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [trackMouse, mood]);

  const strokeCol = mood === 'panic' ? '#fda4af' : mood === 'stretched' ? '#fbbf24' : '#f1f5f9';
  const goggleCol = mood === 'panic' ? '#f43f5e' : mood === 'celebrate' ? '#10b981' : mood === 'stretched' ? '#f59e0b' : '#38bdf8';

  const renderFigure = () => (
    <svg
      ref={svgRef}
      viewBox="0 0 120 110"
      width={compact ? 68 : 94}
      height={compact ? 62 : 86}
      style={{ flexShrink: 0, overflow: 'visible' }}
      className={mood === 'panic' ? 'stick-panic' : 'stick-idle'}
    >
      {/* Chromatic ghost trails when LED dispersion mood is active! */}
      {mood === 'stretched' && (
        <>
          <g transform="translate(-11, 0)" opacity="0.45">
            <circle cx="46" cy="24" r="11" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="46" y1="35" x2="46" y2="68" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="46" y1="68" x2="34" y2="96" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="46" y1="68" x2="58" y2="96" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <g transform="translate(11, 0)" opacity="0.45">
            <circle cx="46" cy="24" r="11" fill="none" stroke="#f43f5e" strokeWidth="2.5" />
            <line x1="46" y1="35" x2="46" y2="68" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="46" y1="68" x2="34" y2="96" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="46" y1="68" x2="58" y2="96" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </>
      )}

      {/* Subtle floor optical shadow */}
      <ellipse cx="48" cy="101" rx="22" ry="4" fill="rgba(56,189,248,0.18)" />

      {/* Head */}
      <circle cx="46" cy="24" r="11.5" fill="#0b1221" stroke={strokeCol} strokeWidth="2.8" />

      {/* Laser Safety Goggles (850 nm OD6+) */}
      <rect x="37" y="19" width="18" height="7" rx="3.2" fill={goggleCol} fillOpacity="0.28" stroke={goggleCol} strokeWidth="1.9" />
      <line x1="46" y1="19.5" x2="46" y2="25.5" stroke={goggleCol} strokeWidth="1.4" />

      {/* Mouth expression */}
      {mood === 'panic' ? (
        <ellipse cx="46" cy="30.5" rx="3.2" ry="2.4" fill="#f43f5e" />
      ) : mood === 'celebrate' ? (
        <path d="M41 29.5 Q46 34 51 29.5" fill="none" stroke="#34d399" strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <path d="M42.5 30 Q46 32.5 49.5 30" fill="none" stroke={strokeCol} strokeWidth="1.5" strokeLinecap="round" />
      )}

      {/* Torso */}
      <line x1="46" y1="36" x2="46" y2="69" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />

      {/* Legs */}
      {mood === 'walk' ? (
        <>
          <line x1="46" y1="69" x2="33" y2="96" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="46" y1="69" x2="62" y2="94" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="46" y1="69" x2="36" y2="97" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="46" y1="69" x2="57" y2="97" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
        </>
      )}

      {/* Arms + Props by Mood */}
      {mood === 'laser' && (
        <>
          <line x1="46" y1="45" x2="29" y2="57" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          <g transform={`rotate(${aimAngle}, 46, 45)`}>
            <line x1="46" y1="45" x2="72" y2="45" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
            {/* Miniature 850 nm VCSEL Laser Pointer */}
            <rect x="70" y="42" width="13" height="6" rx="2" fill="#94a3b8" stroke="#f8fafc" strokeWidth="1" />
            <line x1="84" y1="45" x2="118" y2="45" stroke="#f43f5e" strokeWidth="2.6" strokeLinecap="round" className="laser-beam-glow" />
            <circle cx="116" cy="45" r="3.4" fill="#fb7185" className="spark-anim" />
          </g>
        </>
      )}

      {mood === 'walk' && (
        <>
          <line x1="46" y1="45" x2="28" y2="58" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="46" y1="45" x2="76" y2="39" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          {/* Optical probe wand */}
          <line x1="76" y1="39" x2="96" y2="33" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="98" cy="32" r="4" fill="#38bdf8" className="spark-anim" />
        </>
      )}

      {mood === 'panic' && (
        <>
          <line x1="46" y1="45" x2="22" y2="25" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="46" y1="45" x2="72" y2="24" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          {/* Overload Warning Lightning Sparks */}
          <path d="M78 14 L86 22 L81 24 L89 34" fill="none" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" className="spark-anim" />
          <path d="M16 14 L10 24 L16 26 L11 35" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" className="spark-anim" />
        </>
      )}

      {mood === 'stretched' && (
        <>
          <line x1="46" y1="45" x2="20" y2="48" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="46" y1="45" x2="78" y2="48" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          <text x="72" y="34" fill="#fbbf24" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">4.89 ns!</text>
        </>
      )}

      {mood === 'celebrate' && (
        <>
          <line x1="46" y1="45" x2="26" y2="29" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="46" y1="45" x2="68" y2="28" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="84" cy="24" r="10" fill="rgba(16,185,129,0.22)" stroke="#10b981" strokeWidth="2" className="spark-anim" />
          <path d="M79 24 L83 28 L90 20" fill="none" stroke="#34d399" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {mood === 'director' && (
        <>
          <line x1="46" y1="45" x2="30" y2="56" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="46" y1="45" x2="67" y2="49" stroke={strokeCol} strokeWidth="2.8" strokeLinecap="round" />
          {/* Clapperboard */}
          <rect x="66" y="39" width="24" height="18" rx="2.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.7" />
          <line x1="66" y1="44" x2="90" y2="44" stroke="#38bdf8" strokeWidth="1.5" />
          <line x1="72" y1="39" x2="76" y2="44" stroke="#f43f5e" strokeWidth="2" />
          <line x1="80" y1="39" x2="84" y2="44" stroke="#f43f5e" strokeWidth="2" />
        </>
      )}
    </svg>
  );

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: compact ? 12 : 16,
        padding: compact ? '10px 14px' : '14px 18px',
        borderRadius: 14,
        background: 'linear-gradient(135deg, rgba(14, 23, 42, 0.92), rgba(8, 14, 28, 0.95))',
        border: `1px solid ${mood === 'panic' ? 'rgba(244,63,94,0.55)' : `${accentColor}44`}`,
        boxShadow: mood === 'panic' ? '0 0 24px rgba(244,63,94,0.22)' : '0 8px 26px rgba(0,0,0,0.34)'
      }}
    >
      {renderFigure()}
      {(caption || subcaption) && (
        <div style={{ flex: 1, minWidth: 0 }}>
          {caption && (
            <div style={{ fontSize: compact ? '0.84rem' : '0.92rem', fontWeight: 700, color: '#f8fafc', lineHeight: 1.38 }}>
              {caption}
            </div>
          )}
          {subcaption && (
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 4, lineHeight: 1.48 }}>
              {subcaption}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
