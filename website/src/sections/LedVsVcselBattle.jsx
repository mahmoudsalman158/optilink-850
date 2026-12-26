import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, XCircle, Pause, Play } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export default function LedVsVcselBattle({ lang, t }) {
  const canvasRef = useRef(null);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    const t0 = performance.now();
    const bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0];

    const draw = (now) => {
      const elapsed = running ? (now - t0) / 1000 : 0;
      const dpr = window.devicePixelRatio || 1;
      const W = canvas.clientWidth || 920;
      const H = canvas.clientHeight || 256;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = '#070d19';
      ctx.fillRect(0, 0, W, H);

      const drawLane = (yCenter, isVcsel, label, col) => {
        ctx.fillStyle = isVcsel ? 'rgba(14,116,144,0.10)' : 'rgba(217,119,6,0.10)';
        ctx.fillRect(20, yCenter - 44, W - 40, 88);
        ctx.strokeStyle = isVcsel ? 'rgba(56,189,248,0.28)' : 'rgba(251,191,36,0.28)';
        ctx.strokeRect(20, yCenter - 44, W - 40, 88);

        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(148,163,184,0.24)';
        ctx.beginPath(); ctx.moveTo(20, yCenter); ctx.lineTo(W - 20, yCenter); ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        const N = 260;
        for (let i = 0; i <= N; i++) {
          const frac = i / N;
          const x = 24 + frac * (W - 48);
          const bitPos = frac * 10.0 - elapsed * 2.2;
          let amp = 0;
          const sigma = isVcsel ? (0.14 + frac * 0.08) : (0.34 + frac * 0.56);
          const idxC = Math.floor(bitPos);
          for (let k = idxC - 3; k <= idxC + 3; k++) {
            const bIdx = ((k % bits.length) + bits.length) % bits.length;
            if (bits[bIdx] === 1) {
              const dist = bitPos - (k + 0.5);
              amp += Math.exp(-0.5 * (dist / sigma) ** 2);
            }
          }
          const y = (yCenter + 30) - Math.min(amp, 1.15) * 56;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.3;
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillText(label, 30, yCenter - 28);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('z = 0.0 km (Tx)', 30, yCenter + 39);
        ctx.textAlign = 'right';
        ctx.fillText(isVcsel ? 'z = 1.0 km (Rx): t_r = 3.50 ns · Open Eye' : 'z = 1.0 km (Rx): t_r = 8.71 ns · ISI Overlap!', W - 30, yCenter + 39);
        ctx.textAlign = 'left';
      };

      drawLane(68, true, 'DESIGN B · 850 nm VCSEL (OPV314YAT, Δλ = 0.6 nm)', '#38bdf8');
      drawLane(188, false, 'DESIGN A · 850 nm LED (OPF372A, Δλ = 50 nm)', '#fbbf24');

      if (running) rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [running]);

  return (
    <section id="compare">
      <div className="container">
        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div className="section-index">{t.sections.battleIdx}</div>
            <h2 className="section-title">{t.sections.battleTitle}</h2>
            <p className="section-subtitle">{t.sections.battleSub}</p>
          </div>
          <button className="btn btn-outline" onClick={() => { soundEngine.playClick(); setRunning((r) => !r); }}>
            {running ? <Pause size={15} /> : <Play size={15} />}
            {running ? (lang === 'ar' ? 'إيقاف الحركة' : 'Pause Propagation') : (lang === 'ar' ? 'تشغيل' : 'Resume Propagation')}
          </button>
        </div>

        <div className="instrument-frame" style={{ marginBottom: 20 }}>
          <div className="instrument-bar">
            <span>DUAL-CHANNEL DISPERSION ANALYZER · L = 1.0 km CORNING OM3 · R_b = 100 Mbps</span>
            <span style={{ color: '#94a3b8' }}>D(850 nm) = −97.78 ps/(nm·km)</span>
          </div>
          <canvas ref={canvasRef} style={{ width: '100%', height: 256, display: 'block' }} />
        </div>

        <div className="grid-2">
          <div className="glass-card" style={{ padding: 22, borderTop: '3.5px solid #f59e0b' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 8, flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '1.12rem' }}>Design A: 850 nm LED (OPF372A)</h3>
              <span className="badge badge-fail"><XCircle size={13} /> FAILS 100 Mbps @ 1 km</span>
            </div>
            <table className="data-table" style={{ fontSize: '0.84rem' }}>
              <tbody>
                <tr><td>Coupled Avg. Power</td><td className="mono"><strong>−18.25 dBm</strong> (14.96 µW)</td></tr>
                <tr><td>Rise Time / −3 dB BW</td><td className="mono" style={{ color: '#fda4af', fontWeight: 700 }}>8.71 ns / 40.19 MHz (&gt; 7.0 ns)</td></tr>
                <tr><td>Chromatic Dispersion</td><td className="mono" style={{ color: '#fda4af', fontWeight: 700 }}>4.89 ns (Δλ = 50 nm)</td></tr>
                <tr><td>Simulated BER Floor</td><td className="mono" style={{ color: '#fda4af', fontWeight: 700 }}>1.35 × 10⁻⁸ (&gt; 10⁻⁹ target)</td></tr>
                <tr><td>Power &amp; Prototype BOM</td><td className="mono">405.2 mW  |  $387.23 USD</td></tr>
              </tbody>
            </table>
          </div>

          <div className="glass-card" style={{ padding: 22, borderTop: '3.5px solid #10b981' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 8, flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '1.12rem' }}>Design B: 850 nm VCSEL (OPV314YAT)</h3>
              <span className="badge badge-pass"><CheckCircle2 size={13} /> SELECTED · ALL PASS</span>
            </div>
            <table className="data-table" style={{ fontSize: '0.84rem' }}>
              <tbody>
                <tr><td>Coupled Avg. Power</td><td className="mono" style={{ color: '#34d399', fontWeight: 700 }}>−2.22 dBm (+16.0 dB vs LED)</td></tr>
                <tr><td>Rise Time / −3 dB BW</td><td className="mono" style={{ color: '#34d399', fontWeight: 700 }}>3.50 ns / 99.87 MHz (2× margin)</td></tr>
                <tr><td>Chromatic Dispersion</td><td className="mono" style={{ color: '#34d399', fontWeight: 700 }}>0.059 ns (Δλ = 0.60 nm)</td></tr>
                <tr><td>Power Margin &amp; BER</td><td className="mono" style={{ color: '#34d399', fontWeight: 700 }}>+28.71 dB  |  0 Errors</td></tr>
                <tr><td>Power &amp; Prototype BOM</td><td className="mono"><strong style={{ color: '#38bdf8' }}>289.7 mW (−28.5%)</strong>  |  $426.60 USD</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
