import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Gauge } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

/**
 * Draw a kinematic stickman figure with real sinusoidal leg/arm stride,
 * laser safety goggles (850 nm OD6+), and optional laser pointer or recoil state.
 */
function drawKinematicStickman(ctx, opts) {
  const {
    x, y, scale = 1, color = '#f1f5f9', goggleColor = '#38bdf8',
    phase = 0, stride = 0, lean = 0, mood = 'idle',
    aimAngle = -0.15, alpha = 1, label = ''
  } = opts;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Subtle floor shadow
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hip position with vertical running bounce
  const bounce = stride > 0 ? Math.abs(Math.sin(phase * 2)) * 4.5 : Math.sin(phase) * 1.2;
  const hipX = 0;
  const hipY = -28 - bounce;
  const shoulderX = hipX + lean * 9;
  const shoulderY = hipY - 26;
  const headX = shoulderX + lean * 3;
  const headY = shoulderY - 12;

  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Legs (two-segment hip -> knee -> foot kinematics)
  const drawLeg = (angOffset, dim) => {
    const a = Math.sin(phase + angOffset) * stride;
    const kneeX = hipX + Math.sin(a) * 15;
    const kneeY = hipY + Math.cos(a) * 15;
    const footBend = Math.max(0, -Math.sin(phase + angOffset)) * stride * 0.9;
    const footX = kneeX + Math.sin(a - footBend) * 14;
    const footY = Math.min(0, kneeY + Math.cos(a - footBend) * 14);
    ctx.strokeStyle = dim ? 'rgba(203,213,225,0.68)' : color;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();
  };

  drawLeg(Math.PI, true);
  drawLeg(0, false);

  // Torso
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(shoulderX, shoulderY);
  ctx.stroke();

  // Arms based on mood
  if (mood === 'laser') {
    // Back arm resting
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY + 3);
    ctx.lineTo(shoulderX - 11, shoulderY + 15);
    ctx.lineTo(shoulderX - 8, shoulderY + 24);
    ctx.stroke();

    // Laser aiming arm + volumetric 850 nm ruby beam
    const armLen = 22;
    const handX = shoulderX + Math.cos(aimAngle) * armLen;
    const handY = shoulderY + 3 + Math.sin(aimAngle) * armLen;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY + 3);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Pointer cylinder
    const tipX = handX + Math.cos(aimAngle) * 10;
    const tipY = handY + Math.sin(aimAngle) * 10;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Volumetric 850 nm beam ray
    const beamEndX = tipX + Math.cos(aimAngle) * 165;
    const beamEndY = tipY + Math.sin(aimAngle) * 165;
    const grad = ctx.createLinearGradient(tipX, tipY, beamEndX, beamEndY);
    grad.addColorStop(0, 'rgba(244, 63, 94, 0.95)');
    grad.addColorStop(0.55, 'rgba(251, 113, 133, 0.45)');
    grad.addColorStop(1, 'rgba(244, 63, 94, 0.0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(beamEndX, beamEndY);
    ctx.stroke();

    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'overload') {
    const wave = Math.sin(phase * 4.5) * 6;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY + 3);
    ctx.lineTo(shoulderX - 18, shoulderY - 12 + wave);
    ctx.moveTo(shoulderX, shoulderY + 3);
    ctx.lineTo(shoulderX + 18, shoulderY - 12 - wave);
    ctx.stroke();
  } else if (mood === 'pass') {
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY + 3);
    ctx.lineTo(shoulderX - 12, shoulderY + 14);
    ctx.moveTo(shoulderX, shoulderY + 3);
    ctx.lineTo(shoulderX + 14, shoulderY - 6);
    ctx.lineTo(shoulderX + 19, shoulderY - 14);
    ctx.stroke();
  } else {
    // Running or walking arms opposite legs
    const a1 = Math.sin(phase) * stride * 1.1;
    const a2 = Math.sin(phase + Math.PI) * stride * 1.1;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY + 3);
    ctx.lineTo(shoulderX + Math.sin(a1) * 13, shoulderY + 3 + Math.cos(a1) * 12);
    ctx.moveTo(shoulderX, shoulderY + 3);
    ctx.lineTo(shoulderX + Math.sin(a2) * 13, shoulderY + 3 + Math.cos(a2) * 12);
    ctx.stroke();
  }

  // Head
  ctx.fillStyle = '#070c17';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(headX, headY, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Laser Safety Goggles (850 nm OD6+)
  ctx.fillStyle = goggleColor;
  ctx.globalAlpha = alpha * 0.28;
  ctx.fillRect(headX - 6, headY - 4, 15, 5.5);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = goggleColor;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(headX - 6, headY - 4, 15, 5.5);

  if (label) {
    ctx.fillStyle = goggleColor;
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, headX, headY - 15);
  }

  ctx.restore();
}

/**
 * Interactive 60 fps Chromatic Dispersion Footrace:
 * Visualizes normal dispersion D = -97.8 ps/(nm*km) over 1.0 km of Corning OM3.
 * Top lane: Single VCSEL sprinter (850 nm, Δλ = 0.6 nm) finishes inside the 10 ns window.
 * Bottom lane: Three LED spectral runners (875 nm amber, 850 nm ruby, 825 nm cyan)
 * diverge over 1.0 km, producing 4.89 ns chromatic spread and spilling across bit slots.
 */
export function ChromaticFootraceCanvas({ lang }) {
  const canvasRef = useRef(null);
  const [running, setRunning] = useState(true);
  const [slowMo, setSlowMo] = useState(false);
  const [restartKey, setRestartKey] = useState(0);
  const probeXRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let simProgress = 0; // 0.0 -> 1.15 cycle
    let lastTs = performance.now();

    const draw = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (running) {
        simProgress += dt * (slowMo ? 0.095 : 0.24);
        if (simProgress > 1.24) simProgress = 0;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = canvas.clientWidth || 960;
      const H = canvas.clientHeight || 290;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Obsidian bench backdrop
      ctx.fillStyle = '#060a14';
      ctx.fillRect(0, 0, W, H);

      const trackL = 62;
      const trackR = W - 64;
      const trackW = trackR - trackL;

      // Subtle distance markers (0.0 km -> 1.0 km)
      ctx.strokeStyle = 'rgba(148,163,184,0.12)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 5; i++) {
        const gx = trackL + (i / 5) * trackW;
        ctx.beginPath(); ctx.moveTo(gx, 28); ctx.lineTo(gx, H - 26); ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.font = '500 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${(i * 0.2).toFixed(1)} km`, gx, H - 9);
      }

      // 10 ns target arrival zone near finish (z = 1.0 km)
      ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.fillRect(trackR - 22, 32, 44, H - 62);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(trackR, 30); ctx.lineTo(trackR, H - 28); ctx.stroke();
      ctx.setLineDash([]);

      const lane1Y = 122;
      const lane2Y = 238;

      // Glass fiber lane rails
      [
        { y: lane1Y, title: 'DESIGN B: 850 nm VCSEL (Δλ = 0.6 nm, coherent arrival)', accent: '#38bdf8' },
        { y: lane2Y, title: 'DESIGN A: 850 nm LED (Δλ = 50 nm, 875 nm leads 825 nm by 4.89 ns)', accent: '#f59e0b' }
      ].forEach((ln) => {
        ctx.fillStyle = 'rgba(15,23,42,0.72)';
        ctx.fillRect(trackL - 10, ln.y - 78, trackW + 20, 84);
        ctx.strokeStyle = `${ln.accent}38`;
        ctx.strokeRect(trackL - 10, ln.y - 78, trackW + 20, 84);
        ctx.fillStyle = ln.accent;
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(ln.title, trackL, ln.y - 62);
      });

      const pClamped = Math.min(simProgress, 1.0);
      const runPhase = simProgress * 22;

      // --- TOP LANE: Single VCSEL Runner ---
      const xVcsel = trackL + pClamped * trackW;
      const vcselFinished = simProgress >= 1.0;
      // Coherent ruby pulse envelope behind runner
      const gV = ctx.createLinearGradient(xVcsel - 48, 0, xVcsel + 12, 0);
      gV.addColorStop(0, 'rgba(244,63,94,0)');
      gV.addColorStop(0.8, 'rgba(244,63,94,0.32)');
      gV.addColorStop(1, 'rgba(244,63,94,0)');
      ctx.fillStyle = gV;
      ctx.fillRect(xVcsel - 48, lane1Y - 46, 60, 44);

      drawKinematicStickman(ctx, {
        x: xVcsel,
        y: lane1Y - 4,
        scale: 0.78,
        color: '#f8fafc',
        goggleColor: vcselFinished ? '#34d399' : '#fb7185',
        phase: runPhase,
        stride: vcselFinished ? 0 : 0.72,
        lean: vcselFinished ? 0 : 0.42,
        mood: vcselFinished ? 'pass' : 'run',
        label: vcselFinished ? '0.059 ns PASS' : '850 nm'
      });

      // --- BOTTOM LANE: 3 LED Spectral Runners (Chromatic Walk-Off!) ---
      // Longer wavelength (875 nm) travels faster in normal dispersion at 850 nm
      const p875 = Math.min(simProgress * 1.13, 1.04);
      const p850 = Math.min(simProgress * 0.96, 1.0);
      const p825 = Math.min(simProgress * 0.79, 0.96);

      const x875 = trackL + p875 * trackW;
      const x850 = trackL + p850 * trackW;
      const x825 = trackL + p825 * trackW;

      // Smeared amber dispersion envelope connecting first & last wavelength runners
      if (x875 > x825 + 6) {
        const gL = ctx.createLinearGradient(x825 - 12, 0, x875 + 12, 0);
        gL.addColorStop(0, 'rgba(56,189,248,0.22)');
        gL.addColorStop(0.5, 'rgba(244,63,94,0.20)');
        gL.addColorStop(1, 'rgba(245,158,11,0.26)');
        ctx.fillStyle = gL;
        ctx.fillRect(x825 - 12, lane2Y - 46, (x875 - x825) + 24, 44);

        // Live dispersion spread bracket placed cleanly beneath the LED rail (zero head overlap)
        const spreadNs = (p850 * 4.89).toFixed(2);
        const brY = lane2Y + 11;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x825, brY - 4);
        ctx.lineTo(x825, brY);
        ctx.lineTo(x875, brY);
        ctx.lineTo(x875, brY - 4);
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`Δt = ${spreadNs} ns`, (x825 + x875) * 0.5, brY + 12);
      }

      drawKinematicStickman(ctx, {
        x: x825, y: lane2Y - 4, scale: 0.75, color: '#bae6fd', goggleColor: '#38bdf8',
        phase: runPhase * 0.85, stride: p825 < 0.96 ? 0.65 : 0, lean: 0.28, alpha: 0.88, label: '825 nm'
      });
      drawKinematicStickman(ctx, {
        x: x850, y: lane2Y - 4, scale: 0.77, color: '#fecdd3', goggleColor: '#fb7185',
        phase: runPhase, stride: p850 < 1.0 ? 0.72 : 0, lean: 0.38, alpha: 0.94, label: '850 nm'
      });
      drawKinematicStickman(ctx, {
        x: x875, y: lane2Y - 4, scale: 0.78, color: '#fef3c7', goggleColor: '#f59e0b',
        phase: runPhase * 1.15, stride: p875 < 1.04 ? 0.82 : 0, lean: 0.52, alpha: 1.0, label: '875 nm'
      });

      // Interactive Mouse Optical Reticle along Fiber Distance z
      if (probeXRef.current !== null && probeXRef.current >= trackL && probeXRef.current <= trackR) {
        const mx = probeXRef.current;
        const zVal = (mx - trackL) / trackW;
        const dtLed = (97.81 * 50 * zVal / 1000).toFixed(2);
        const dtVcsel = (97.81 * 0.6 * zVal / 1000).toFixed(3);

        ctx.strokeStyle = 'rgba(56,189,248,0.65)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(mx, 28); ctx.lineTo(mx, H - 26); ctx.stroke();
        ctx.setLineDash([]);

        const boxW = 212;
        const bx = Math.min(W - boxW - 10, Math.max(10, mx + 10));
        ctx.fillStyle = 'rgba(7, 12, 24, 0.92)';
        ctx.strokeStyle = 'rgba(56,189,248,0.45)';
        ctx.fillRect(bx, 10, boxW, 38);
        ctx.strokeRect(bx, 10, boxW, 38);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`z = ${zVal.toFixed(2)} km  |  VCSEL: ${dtVcsel} ns`, bx + 8, 25);
        ctx.fillStyle = '#fbbf24';
        ctx.fillText(`LED Chromatic Spread: ${dtLed} ns`, bx + 8, 40);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [running, slowMo, restartKey]);

  return (
    <div className="instrument-frame">
      <div className="instrument-bar">
        <span style={{ color: '#f8fafc', fontWeight: 700 }}>
          {lang === 'ar'
            ? 'سباق التشتت اللوني بالـ Stickman (1.0 كم OM3 · حرّك الماوس للقياس)'
            : 'CHROMATIC DISPERSION FOOTRACE (1.0 km OM3 · HOVER TRACK TO MEASURE Δt)'}
        </span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button className="btn btn-inst" onClick={() => { soundEngine.playClick(); setRunning((r) => !r); }}>
            {running ? <Pause size={12} /> : <Play size={12} />} {running ? 'Pause' : 'Play'}
          </button>
          <button className={`btn btn-inst ${slowMo ? 'active' : ''}`} onClick={() => { soundEngine.playClick(); setSlowMo((s) => !s); }}>
            <Gauge size={12} /> {slowMo ? '0.35x Slow' : '1.0x Speed'}
          </button>
          <button className="btn btn-inst" onClick={() => { soundEngine.playClick(); setRestartKey((k) => k + 1); setRunning(true); }}>
            <RotateCcw size={12} /> Replay
          </button>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          probeXRef.current = e.clientX - r.left;
        }}
        onMouseLeave={() => { probeXRef.current = null; }}
        style={{ width: '100%', height: 290, display: 'block', cursor: 'crosshair' }}
      />
    </div>
  );
}

/**
 * Compact 60 fps Kinematic Stickman Stage for Hero & Oscilloscope Bench
 * Smoothly aims a real volumetric 850 nm ruby laser beam at the user's mouse cursor,
 * or reacts dynamically to TIA overload clipping / LED chromatic stretch.
 */
export function StickmanBenchStage({
  mood = 'laser',
  caption,
  subcaption,
  accentColor = '#38bdf8',
  compact = false
}) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 300, y: 120 });

  useEffect(() => {
    const onMove = (e) => { mouseRef.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    const t0 = performance.now();

    const loop = (now) => {
      const t = (now - t0) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = compact ? 116 : 156;
      const H = compact ? 76 : 96;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Compute pointer aim angle relative to canvas
      const rect = canvas.getBoundingClientRect();
      const ox = rect.left + W * 0.34;
      const oy = rect.top + H * 0.45;
      const rawAng = Math.atan2(mouseRef.current.y - oy, mouseRef.current.x - ox);
      const aimAngle = Math.max(-0.65, Math.min(0.55, rawAng));

      const baseX = compact ? 38 : 44;
      const baseY = H - 8;

      if (mood === 'stretched') {
        const drift = Math.sin(t * 2.5) * 6;
        drawKinematicStickman(ctx, { x: baseX - 12 - drift * 0.4, y: baseY, scale: compact ? 0.72 : 0.88, color: '#38bdf8', goggleColor: '#38bdf8', phase: t * 4, stride: 0.25, alpha: 0.42 });
        drawKinematicStickman(ctx, { x: baseX + 12 + drift * 0.4, y: baseY, scale: compact ? 0.72 : 0.88, color: '#f59e0b', goggleColor: '#f59e0b', phase: t * 4, stride: 0.25, alpha: 0.42 });
        drawKinematicStickman(ctx, { x: baseX, y: baseY, scale: compact ? 0.72 : 0.88, color: '#fbbf24', goggleColor: '#f43f5e', phase: t * 4, stride: 0.25, alpha: 1 });
      } else if (mood === 'overload') {
        // Draw 1.50 V rail bar + bouncing sparks
        ctx.strokeStyle = 'rgba(244,63,94,0.65)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(8, 12); ctx.lineTo(W - 8, 12); ctx.stroke();
        ctx.setLineDash([]);
        for (let i = 0; i < 4; i++) {
          const sx = baseX + Math.cos(t * 7 + i * 1.6) * 28;
          const sy = 16 + Math.abs(Math.sin(t * 6 + i)) * 22;
          ctx.fillStyle = i % 2 === 0 ? '#f43f5e' : '#fbbf24';
          ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        drawKinematicStickman(ctx, {
          x: baseX + Math.sin(t * 24) * 2.5, y: baseY, scale: compact ? 0.74 : 0.9,
          color: '#fda4af', goggleColor: '#f43f5e', phase: t * 3, mood: 'overload', lean: -0.22
        });
      } else {
        drawKinematicStickman(ctx, {
          x: baseX, y: baseY, scale: compact ? 0.74 : 0.9,
          color: '#f1f5f9',
          goggleColor: mood === 'pass' ? '#34d399' : '#38bdf8',
          phase: t * 2.4,
          stride: mood === 'walk' ? 0.55 : 0,
          mood: mood === 'pass' ? 'pass' : mood === 'laser' ? 'laser' : 'idle',
          aimAngle
        });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [mood, compact]);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: compact ? 10 : 14,
        padding: compact ? '8px 14px' : '12px 16px',
        borderRadius: 12,
        background: 'rgba(9, 15, 29, 0.86)',
        border: `1px solid ${mood === 'overload' ? 'rgba(244,63,94,0.5)' : `${accentColor}38`}`,
        backdropFilter: 'blur(12px)'
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: compact ? 116 : 156, height: compact ? 76 : 96, flexShrink: 0, display: 'block' }}
      />
      {(caption || subcaption) && (
        <div style={{ flex: 1, minWidth: 0 }}>
          {caption && (
            <div style={{ fontSize: compact ? '0.84rem' : '0.9rem', fontWeight: 700, color: '#f8fafc', lineHeight: 1.35 }}>
              {caption}
            </div>
          )}
          {subcaption && (
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 3, lineHeight: 1.48 }}>
              {subcaption}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
