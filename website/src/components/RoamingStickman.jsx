import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Full-Viewport 360-Degree Roaming Kinematic Stickman Companion
 * - Walks smoothly near the mouse cursor with velocity-locked leg/arm kinematics (no foot skating)
 * - True full 360-degree body flip + unrestricted Math.atan2 laser-pointer aiming toward cursor
 * - Reacts dynamically to TIA overload (20 kOhm recoil + sparks) and LED dispersion (3-wavelength RGB split)
 * - Cinema Goodbye Sequence: when the Stickman Explainer Video starts playing, waves goodbye,
 *   physically walks off the edge of the viewport, stays away during screening + cooldown, then walks back in
 */
export default function RoamingStickman({
  activeWs = 'overview',
  lang = 'en',
  videoPlaying = false,
  tiaOverload = false,
  sourceMode = 'vcsel'
}) {
  const canvasRef = useRef(null);
  const [hiddenByUser, setHiddenByUser] = useState(false);
  const [phaseLabel, setPhaseLabel] = useState('active'); // 'active' | 'saying_bye' | 'walking_off' | 'away' | 'returning'
  const [bubbleText, setBubbleText] = useState('');
  const [bubbleVisible, setBubbleVisible] = useState(true);
  const bubbleTimerRef = useRef(null);
  const returnTimerRef = useRef(null);

  // Mutable animation physics state (kept outside React renders for locked 60 fps)
  const stateRef = useRef({
    x: 240,
    vx: 0,
    facing: 1,
    stridePhase: 0,
    mouseX: 520,
    mouseY: 320,
    hasMouse: false,
    mode: 'active', // 'active' | 'saying_bye' | 'walking_off' | 'away' | 'returning'
    byeStart: 0,
    sparks: []
  });

  const showBubble = (text, durationMs = 6200) => {
    setBubbleText(text);
    setBubbleVisible(true);
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    if (durationMs > 0) {
      bubbleTimerRef.current = setTimeout(() => setBubbleVisible(false), durationMs);
    }
  };

  // Context-aware guidance messages on workspace or mode change
  useEffect(() => {
    if (stateRef.current.mode === 'away' || stateRef.current.mode === 'walking_off' || stateRef.current.mode === 'saying_bye') return;

    if (tiaOverload && activeWs === 'simulator') {
      showBubble(
        lang === 'ar'
          ? 'مكبر OPA857 اتشبّع عند 1.50 V. حوّل المقاومة إلى 5 kΩ.'
          : 'OPA857 clipped at 1.50 V rail. Switch feedback to 5 kΩ.',
        7000
      );
      return;
    }

    if (sourceMode === 'led' && (activeWs === 'overview' || activeWs === 'optisystem')) {
      showBubble(
        lang === 'ar'
          ? 'عرض طيف الـ LED (50 nm) بيفصل الألوان بمقدار 4.89 ns عبر 1 كم.'
          : 'LED 50 nm spectrum splits wavelengths by 4.89 ns across 1.0 km.',
        5800
      );
      return;
    }

    const tips = {
      overview: lang === 'ar'
        ? 'جرّب تسحب مؤشر المسافة z أو شغّل فيديو الشرح تحت.'
        : 'Slide the fiber z-probe above or press play on the 60 fps film below.',
      optisystem: lang === 'ar'
        ? 'اضغط على أي رمز في OptiSystem أو غيّر طول الفايبر OM3 L.'
        : 'Select any CAD block or sweep OM3 L to watch all four probes update.',
      simulator: lang === 'ar'
        ? 'مرّر الماوس على شاشة CH1 لقياس العين، أو جرّب حالة TIA Overload.'
        : 'Hover CH1 for live measurement cursors, or test TIA Overload (20 kΩ).',
      matlab3d: lang === 'ar'
        ? 'بدّل بين أسطح MATLAB 3D الأصلية والعرض التفاعلي WebGL.'
        : 'Switch between native 300-DPI MATLAB renders and interactive WebGL surfaces.'
    };
    showBubble(tips[activeWs] || tips.overview, 6000);
  }, [activeWs, lang, tiaOverload, sourceMode]);

  // Cinema Goodbye Sequence when user plays the Stickman explainer video
  useEffect(() => {
    const st = stateRef.current;
    if (videoPlaying && st.mode === 'active') {
      st.mode = 'saying_bye';
      st.byeStart = performance.now();
      setPhaseLabel('saying_bye');
      showBubble(
        lang === 'ar'
          ? 'سيبك بقى مع النسخة السينمائية بتاعتي. مع السلامة، هرجعلك بعد شويه.'
          : 'Leaving you with my cinema self. Goodbye for now, back shortly.',
        3000
      );

      if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
      setTimeout(() => {
        if (stateRef.current.mode === 'saying_bye') {
          stateRef.current.mode = 'walking_off';
          setPhaseLabel('walking_off');
          setBubbleVisible(false);
        }
      }, 2400);
    } else if (!videoPlaying && (st.mode === 'away' || st.mode === 'walking_off')) {
      // Schedule natural return 22 seconds after video stops/ends
      if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
      returnTimerRef.current = setTimeout(() => {
        triggerReturn();
      }, 22000);
    }
    return () => {
      if (returnTimerRef.current && !videoPlaying) clearTimeout(returnTimerRef.current);
    };
  }, [videoPlaying, lang]);

  const triggerReturn = () => {
    const st = stateRef.current;
    if (st.mode === 'active') return;
    if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
    st.x = (typeof window !== 'undefined' ? window.innerWidth : 1200) + 65;
    st.mode = 'returning';
    setPhaseLabel('returning');
    showBubble(
      lang === 'ar' ? 'رجعتلك تاني. نكمل جولة المعمل.' : 'Back on the bench. Ready to continue.',
      4500
    );
  };

  // Global mouse tracking
  useEffect(() => {
    const onMove = (e) => {
      stateRef.current.mouseX = e.clientX;
      stateRef.current.mouseY = e.clientY;
      stateRef.current.hasMouse = true;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Main 60 fps full-viewport Stickman animation loop
  useEffect(() => {
    if (hiddenByUser) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let lastTs = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const drawStickman = (t, x, y, opts) => {
      const { facing, stridePhase, speedRatio, aimAngle, wave, overload, chromatic, color, goggleCol, alpha = 1 } = opts;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);

      // Floor ambient contact shadow
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      const bounce = speedRatio > 0.05 ? Math.abs(Math.sin(stridePhase * 2)) * 4.2 * speedRatio : Math.sin(t * 2.4) * 1.1;
      const lean = facing * speedRatio * 0.28 + (overload ? -facing * 0.24 : 0);
      const hipX = 0;
      const hipY = -27 - bounce;
      const shoulderX = hipX + lean * 10;
      const shoulderY = hipY - 25;
      const headX = shoulderX + lean * 3;
      const headY = shoulderY - 12;

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.6;

      // Two-segment kinematic legs synced strictly to horizontal speed
      const strideAmp = 0.72 * speedRatio;
      const drawLeg = (phaseOff, dim) => {
        const a = Math.sin(stridePhase + phaseOff) * strideAmp * facing;
        const kneeX = hipX + Math.sin(a) * 14.5;
        const kneeY = hipY + Math.cos(a) * 14.5;
        const bend = Math.max(0, -Math.sin(stridePhase + phaseOff)) * strideAmp * 0.85 * facing;
        const footX = kneeX + Math.sin(a - bend) * 13.5;
        const footY = Math.min(0, kneeY + Math.cos(a - bend) * 13.5);
        ctx.strokeStyle = dim ? 'rgba(148, 163, 184, 0.75)' : color;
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

      // Arms
      if (wave) {
        // Resting back arm
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY + 3);
        ctx.lineTo(shoulderX - facing * 11, shoulderY + 15);
        ctx.stroke();

        // Friendly waving arm
        const waveSwing = Math.sin(t * 11) * 0.42;
        const elbowX = shoulderX + facing * 12;
        const elbowY = shoulderY - 4;
        const handX = elbowX + Math.cos(-Math.PI / 2 + waveSwing) * 14;
        const handY = elbowY + Math.sin(-Math.PI / 2 + waveSwing) * 14;
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY + 3);
        ctx.lineTo(elbowX, elbowY);
        ctx.lineTo(handX, handY);
        ctx.stroke();
      } else if (overload) {
        const jitter = Math.sin(t * 28) * 5;
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY + 3);
        ctx.lineTo(shoulderX - 18, shoulderY - 12 + jitter);
        ctx.moveTo(shoulderX, shoulderY + 3);
        ctx.lineTo(shoulderX + 18, shoulderY - 12 - jitter);
        ctx.stroke();
        // Voltage clipping sparks
        for (let i = 0; i < 4; i++) {
          const sx = Math.cos(t * 8 + i * 1.6) * 26;
          const sy = shoulderY - 16 + Math.sin(t * 9 + i) * 12;
          ctx.fillStyle = i % 2 === 0 ? '#f43f5e' : '#fbbf24';
          ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      } else if (speedRatio > 0.35) {
        // Natural walking arms swinging opposite to legs
        const a1 = Math.sin(stridePhase) * strideAmp * facing;
        const a2 = Math.sin(stridePhase + Math.PI) * strideAmp * facing;
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY + 3);
        ctx.lineTo(shoulderX + Math.sin(a1) * 14, shoulderY + 3 + Math.cos(a1) * 13);
        ctx.moveTo(shoulderX, shoulderY + 3);
        ctx.lineTo(shoulderX + Math.sin(a2) * 14, shoulderY + 3 + Math.cos(a2) * 13);
        ctx.stroke();
      } else {
        // TRUE 360-DEGREE LASER POINTER AIMING TOWARD MOUSE CURSOR
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY + 3);
        ctx.lineTo(shoulderX - facing * 10, shoulderY + 16);
        ctx.stroke();

        const armLen = 21;
        const handX = shoulderX + Math.cos(aimAngle) * armLen;
        const handY = shoulderY + 3 + Math.sin(aimAngle) * armLen;
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY + 3);
        ctx.lineTo(handX, handY);
        ctx.stroke();

        // Miniature machined 850 nm VCSEL pointer
        const tipX = handX + Math.cos(aimAngle) * 9;
        const tipY = handY + Math.sin(aimAngle) * 9;
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(handX, handY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Volumetric 850 nm ruby ray extending smoothly in true 360 degrees
        const rayLen = 135;
        const endX = tipX + Math.cos(aimAngle) * rayLen;
        const endY = tipY + Math.sin(aimAngle) * rayLen;
        const grad = ctx.createLinearGradient(tipX, tipY, endX, endY);
        grad.addColorStop(0, chromatic ? 'rgba(245, 158, 11, 0.92)' : 'rgba(244, 63, 94, 0.92)');
        grad.addColorStop(0.55, chromatic ? 'rgba(251, 191, 36, 0.35)' : 'rgba(251, 113, 133, 0.35)');
        grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = chromatic ? 3.4 : 2.2;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        ctx.fillStyle = chromatic ? '#fbbf24' : '#fb7185';
        ctx.beginPath();
        ctx.arc(tipX, tipY, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Head
      ctx.fillStyle = '#060a14';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(headX, headY, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Laser Safety Goggles oriented along true facing direction
      const gx = facing >= 0 ? headX - 2 : headX - 11;
      ctx.fillStyle = goggleCol;
      ctx.globalAlpha = alpha * 0.32;
      ctx.fillRect(gx, headY - 3.8, 13, 5.2);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = goggleCol;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(gx, headY - 3.8, 13, 5.2);

      ctx.restore();
    };

    const tick = (now) => {
      const dt = Math.min(0.045, (now - lastTs) / 1000);
      lastTs = now;
      const t = now / 1000;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const floorY = H - 16;
      const st = stateRef.current;

      ctx.clearRect(0, 0, W, H);

      if (st.mode !== 'away') {
        // Compute target horizontal walk position
        let targetX = st.x;
        let maxSpeed = 210;

        if (st.mode === 'walking_off') {
          targetX = W + 110;
          maxSpeed = 240;
          if (st.x > W + 75) {
            st.mode = 'away';
            setPhaseLabel('away');
          }
        } else if (st.mode === 'returning') {
          targetX = W - 150;
          maxSpeed = 210;
          if (Math.abs(st.x - targetX) < 10) {
            st.mode = 'active';
            setPhaseLabel('active');
          }
        } else if (st.mode === 'saying_bye') {
          targetX = st.x;
        } else if (st.hasMouse) {
          // Politely shadow mouse from the side without ever sitting under the pointer
          const offset = st.mouseX > W * 0.62 ? -135 : 135;
          targetX = Math.max(76, Math.min(W - 140, st.mouseX + offset));
        } else {
          targetX = Math.min(220, W * 0.2);
        }

        const dxTarget = targetX - st.x;
        const desiredVx = Math.abs(dxTarget) > 10 ? Math.sign(dxTarget) * Math.min(maxSpeed, Math.abs(dxTarget) * 2.4) : 0;
        st.vx += (desiredVx - st.vx) * Math.min(1, dt * 8.5);
        st.x += st.vx * dt;

        const speedAbs = Math.abs(st.vx);
        const speedRatio = Math.min(1, speedAbs / 185);
        st.stridePhase += (speedAbs * dt) * 0.085;

        // True 360-degree orientation toward mouse when standing, or toward walk direction when moving
        const shoulderYAbs = floorY - 52;
        const dxMouse = st.mouseX - st.x;
        const dyMouse = st.mouseY - shoulderYAbs;
        const aimAngle = Math.atan2(dyMouse, dxMouse);

        if (st.mode === 'walking_off') {
          st.facing = 1;
        } else if (st.mode === 'returning') {
          st.facing = -1;
        } else if (speedAbs > 18) {
          st.facing = st.vx >= 0 ? 1 : -1;
        } else if (st.hasMouse) {
          st.facing = dxMouse >= 0 ? 1 : -1;
        }

        const isLedGhost = sourceMode === 'led' && (activeWs === 'overview' || activeWs === 'optisystem') && st.mode === 'active';
        const isOverload = tiaOverload && activeWs === 'simulator' && st.mode === 'active';

        // Chromatic RGB ghost trail when inspecting LED dispersion mode
        if (isLedGhost) {
          drawStickman(t, st.x - 14, floorY, {
            facing: st.facing, stridePhase: st.stridePhase - 0.5, speedRatio,
            aimAngle, wave: false, overload: false, chromatic: true,
            color: '#38bdf8', goggleCol: '#38bdf8', alpha: 0.32
          });
          drawStickman(t, st.x + 14, floorY, {
            facing: st.facing, stridePhase: st.stridePhase + 0.5, speedRatio,
            aimAngle, wave: false, overload: false, chromatic: true,
            color: '#f59e0b', goggleCol: '#f59e0b', alpha: 0.34
          });
        }

        drawStickman(t, st.x, floorY, {
          facing: st.facing,
          stridePhase: st.stridePhase,
          speedRatio,
          aimAngle,
          wave: st.mode === 'saying_bye' || st.mode === 'returning',
          overload: isOverload,
          chromatic: isLedGhost,
          color: isOverload ? '#fda4af' : '#f1f5f9',
          goggleCol: isOverload ? '#f43f5e' : isLedGhost ? '#f59e0b' : '#38bdf8',
          alpha: 1
        });

        // Draw crisp dark floating speech bubble tracked right above Stickman's head
        if (bubbleVisible && bubbleText && st.mode !== 'walking_off') {
          ctx.save();
          ctx.font = '600 11.5px "Inter", "Cairo", sans-serif';
          const padX = 12;
          const metrics = ctx.measureText(bubbleText);
          const bw = Math.min(340, metrics.width + padX * 2);
          const bh = 32;
          const bx = Math.max(12, Math.min(W - bw - 12, st.x - bw * 0.5));
          const by = floorY - 114;

          ctx.fillStyle = 'rgba(7, 12, 24, 0.92)';
          ctx.strokeStyle = isOverload ? 'rgba(244, 63, 94, 0.65)' : 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = 1.2;

          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 8);
          ctx.fill();
          ctx.stroke();

          // Small pointer notch toward head
          const nx = Math.max(bx + 16, Math.min(bx + bw - 16, st.x));
          ctx.beginPath();
          ctx.moveTo(nx - 5, by + bh);
          ctx.lineTo(nx, by + bh + 6);
          ctx.lineTo(nx + 5, by + bh);
          ctx.fillStyle = 'rgba(7, 12, 24, 0.92)';
          ctx.fill();

          ctx.fillStyle = '#e2e8f0';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(bubbleText, bx + bw * 0.5, by + bh * 0.5 + 0.5, bw - 16);
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [hiddenByUser, bubbleVisible, bubbleText, tiaOverload, sourceMode, activeWs]);

  return (
    <>
      {!hiddenByUser && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: 85
          }}
        />
      )}

      {/* Subtle Bottom-Right Control Pill to Hide or Summon Stickman */}
      <div style={{ position: 'fixed', bottom: 14, right: 16, zIndex: 95, display: 'flex', gap: 6 }}>
        {phaseLabel === 'away' && !hiddenByUser ? (
          <button
            className="btn btn-inst active"
            style={{ borderRadius: 999, padding: '6px 12px', backdropFilter: 'blur(12px)' }}
            onClick={triggerReturn}
          >
            {lang === 'ar' ? 'استدعاء الـ Stickman' : 'Summon Guide'}
          </button>
        ) : (
          <button
            className="btn btn-inst"
            style={{ borderRadius: 999, padding: '6px 11px', opacity: 0.78, backdropFilter: 'blur(12px)' }}
            onClick={() => setHiddenByUser((h) => !h)}
            title={hiddenByUser ? 'Show Interactive Stickman Guide' : 'Hide Interactive Stickman Guide'}
          >
            {hiddenByUser ? <Eye size={13} /> : <EyeOff size={13} />}
            <span style={{ fontSize: '0.68rem' }}>
              {hiddenByUser
                ? (lang === 'ar' ? 'إظهار المرشد' : 'Show Guide')
                : (lang === 'ar' ? 'إخفاء المرشد' : 'Hide Guide')}
            </span>
          </button>
        )}
      </div>
    </>
  );
}
