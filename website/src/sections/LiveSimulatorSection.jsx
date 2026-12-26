import React, { useState, useMemo, useRef, useEffect } from 'react';
import { AlertTriangle, CheckCircle2, XCircle, Volume2, RotateCcw } from 'lucide-react';
import { PRESETS, evaluateOpticalLink, synthesizeLiveEye } from '../engine/opticalEngine';
import { soundEngine } from '../audio/soundEngine';
import { StickmanBenchStage } from '../components/StickmanLabCanvas';

export default function LiveSimulatorSection({ lang, t, onSourceChange }) {
  const [cfg, setCfg] = useState({ ...PRESETS.vcsel });
  const [scopeMode, setScopeMode] = useState('eye'); // 'eye' | 'wave'
  const [cursorPt, setCursorPt] = useState(null); // Live oscilloscope measurement reticle { x, y }
  const scopeRef = useRef(null);
  const berRef = useRef(null);
  const specRef = useRef(null);
  const prevSatRef = useRef(false);

  const metrics = useMemo(() => evaluateOpticalLink(cfg), [cfg]);
  const eyeData = useMemo(() => synthesizeLiveEye(cfg, metrics, 64, 22), [cfg, metrics]);

  useEffect(() => {
    if (metrics.saturated && !prevSatRef.current) {
      soundEngine.playAlert();
    }
    prevSatRef.current = metrics.saturated;
  }, [metrics.saturated]);

  // 1. CH1 Main Phosphor Oscilloscope Canvas with Interactive Hover Measurement Cursors
  useEffect(() => {
    const canvas = scopeRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.clientWidth || 560;
    const H = canvas.clientHeight || 280;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#070d19';
    ctx.fillRect(0, 0, W, H);

    const padL = 50, padR = 16, padT = 18, padB = 30;
    const pW = W - padL - padR;
    const pH = H - padT - padB;
    const maxY = Math.max(eyeData.maxY_mV, metrics.saturated ? 1650 : 20);
    const minY = -0.08 * maxY;
    const toY = (v) => padT + pH * (1 - (v - minY) / (maxY - minY));
    const fromY = (py) => minY + (1 - (py - padT) / pH) * (maxY - minY);

    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      const gx = padL + (i / 8) * pW;
      ctx.beginPath(); ctx.moveTo(gx, padT); ctx.lineTo(gx, padT + pH); ctx.stroke();
    }
    for (let j = 0; j <= 4; j++) {
      const gy = padT + (j / 4) * pH;
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pW, gy); ctx.stroke();
    }

    if (scopeMode === 'eye') {
      const toX = (u) => padL + (u / 2.0) * pW;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(56,189,248,0.45)';
      [0.5, 1.5].forEach((u) => {
        ctx.beginPath(); ctx.moveTo(toX(u), padT); ctx.lineTo(toX(u), padT + pH); ctx.stroke();
      });

      if (maxY >= 1200) {
        const ySat = toY(1500);
        ctx.strokeStyle = 'rgba(239,68,68,0.85)';
        ctx.beginPath(); ctx.moveTo(padL, ySat); ctx.lineTo(padL + pW, ySat); ctx.stroke();
        ctx.fillStyle = '#fca5a5';
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillText('OPA857 Linear Ceiling (1500 mV)', padL + 8, Math.max(padT + 11, ySat - 4));
      }

      const yTh = toY(eyeData.Vth_mV);
      ctx.strokeStyle = 'rgba(244,63,94,0.75)';
      ctx.beginPath(); ctx.moveTo(padL, yTh); ctx.lineTo(padL + pW, yTh); ctx.stroke();
      ctx.setLineDash([]);

      const col = metrics.saturated
        ? 'rgba(248,113,113,0.28)'
        : cfg.source === 'vcsel'
          ? 'rgba(56,189,248,0.24)'
          : 'rgba(251,191,36,0.24)';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.4;
      eyeData.traces.forEach((seg) => {
        ctx.beginPath();
        const len = seg.length - 1;
        for (let i = 0; i <= len; i++) {
          const px = toX((i / len) * 2.0);
          const py = toY(seg[i]);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      });

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ['0.0 UI', '0.5 UI', '1.0 UI', '1.5 UI', '2.0 UI'].forEach((lbl, i) => {
        ctx.fillText(lbl, padL + (i / 4) * pW, H - 9);
      });
    } else {
      const seq = eyeData.traces.slice(0, 6).flatMap((seg) => seg.slice(0, Math.floor(seg.length / 2)));
      const bits = eyeData.bits.slice(0, 6);
      const len = Math.max(seq.length - 1, 1);

      ctx.strokeStyle = 'rgba(148,163,184,0.45)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      bits.forEach((b, idx) => {
        const x0 = padL + (idx / bits.length) * pW;
        const x1 = padL + ((idx + 1) / bits.length) * pW;
        const y = toY(b ? metrics.V1_mV : metrics.V0_mV);
        if (idx === 0) ctx.moveTo(x0, y);
        else ctx.lineTo(x0, y);
        ctx.lineTo(x1, y);
      });
      ctx.stroke();

      ctx.strokeStyle = metrics.saturated ? '#f87171' : cfg.source === 'vcsel' ? '#38bdf8' : '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= len; i++) {
        const px = padL + (i / len) * pW;
        const py = toY(seq[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      const totalNs = (6 * 1000) / cfg.Rb_Mbps;
      for (let i = 0; i <= 4; i++) {
        ctx.fillText(`${((i / 4) * totalNs).toFixed(0)} ns`, padL + (i / 4) * pW, H - 9);
      }
    }

    // Y-axis ticks
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    for (let j = 0; j <= 4; j++) {
      const val = minY + (1 - j / 4) * (maxY - minY);
      ctx.fillText(`${val.toFixed(0)}`, padL - 6, padT + (j / 4) * pH + 3.5);
    }

    // Interactive Tektronix-style Measurement Crosshair Cursor
    if (cursorPt && cursorPt.x >= padL && cursorPt.x <= padL + pW && cursorPt.y >= padT && cursorPt.y <= padT + pH) {
      const mx = cursorPt.x;
      const my = cursorPt.y;
      const mv = fromY(my);
      const fracX = (mx - padL) / pW;
      const timeLbl = scopeMode === 'eye'
        ? `${(fracX * 2.0).toFixed(2)} UI (${((fracX * 2000) / cfg.Rb_Mbps).toFixed(1)} ns)`
        : `${((fracX * 6000) / cfg.Rb_Mbps).toFixed(1)} ns`;

      ctx.strokeStyle = 'rgba(56,189,248,0.65)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(mx, padT); ctx.lineTo(mx, padT + pH); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(padL, my); ctx.lineTo(padL + pW, my); ctx.stroke();
      ctx.setLineDash([]);

      const boxW = 196;
      const bx = mx + 12 + boxW > W ? mx - boxW - 10 : mx + 10;
      const by = Math.max(padT + 4, Math.min(padT + pH - 42, my - 18));
      ctx.fillStyle = 'rgba(6, 10, 20, 0.92)';
      ctx.strokeStyle = 'rgba(56,189,248,0.55)';
      ctx.fillRect(bx, by, boxW, 38);
      ctx.strokeRect(bx, by, boxW, 38);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`t: ${timeLbl}`, bx + 8, by + 15);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`V: ${mv.toFixed(1)} mV (ΔV_th ${(mv - eyeData.Vth_mV).toFixed(0)})`, bx + 8, by + 30);
    }
  }, [eyeData, cfg.source, cfg.Rb_Mbps, metrics.saturated, metrics.V1_mV, metrics.V0_mV, scopeMode, cursorPt]);

  // 2. CH2 Live BER vs. Received Power Curve
  useEffect(() => {
    const canvas = berRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.clientWidth || 320;
    const H = canvas.clientHeight || 168;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#070d19';
    ctx.fillRect(0, 0, W, H);

    const padL = 44, padR = 14, padT = 14, padB = 26;
    const pW = W - padL - padR;
    const pH = H - padT - padB;
    const minP = -44, maxP = -4;
    const minLog = -14, maxLog = -1;
    const toX = (p) => padL + ((Math.min(Math.max(p, minP), maxP) - minP) / (maxP - minP)) * pW;
    const toY = (lb) => padT + ((maxLog - Math.min(Math.max(lb, minLog), maxLog)) / (maxLog - minLog)) * pH;

    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    for (let p = -40; p <= -10; p += 10) {
      ctx.beginPath(); ctx.moveTo(toX(p), padT); ctx.lineTo(toX(p), padT + pH); ctx.stroke();
    }
    [-3, -6, -9, -12].forEach((lb) => {
      ctx.beginPath(); ctx.moveTo(padL, toY(lb)); ctx.lineTo(padL + pW, toY(lb)); ctx.stroke();
    });

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#10b981';
    ctx.beginPath(); ctx.moveTo(padL, toY(-9)); ctx.lineTo(padL + pW, toY(-9)); ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= 60; i++) {
      const pr = minP + (i / 60) * (maxP - minP);
      const fakePt = pr + metrics.L_total;
      const ev = evaluateOpticalLink({ ...cfg, Pt_dBm: fakePt });
      const lb = Math.log10(Math.max(ev.BER_op, 1e-14));
      const x = toX(pr);
      const y = toY(lb);
      if (!started) { ctx.moveTo(x, y); started = true; }
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = cfg.source === 'vcsel' ? '#38bdf8' : '#fbbf24';
    ctx.lineWidth = 2.0;
    ctx.stroke();

    const opLog = Math.log10(Math.max(metrics.BER_op, 1e-14));
    const ox = toX(metrics.Pr_dBm);
    const oy = toY(opLog);
    ctx.strokeStyle = 'rgba(244,63,94,0.5)';
    ctx.beginPath(); ctx.moveTo(ox, padT); ctx.lineTo(ox, padT + pH); ctx.stroke();
    ctx.fillStyle = metrics.overallPass ? '#10b981' : '#ef4444';
    ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    [-3, -6, -9, -12].forEach((lb) => ctx.fillText(`1e${lb}`, padL - 5, toY(lb) + 3));
    ctx.textAlign = 'center';
    [-40, -30, -20, -10].forEach((p) => ctx.fillText(`${p}`, toX(p), H - 8));
  }, [cfg, metrics]);

  // 3. CH3 Optical Source Spectrum Inset
  useEffect(() => {
    const canvas = specRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.clientWidth || 320;
    const H = canvas.clientHeight || 105;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#070d19';
    ctx.fillRect(0, 0, W, H);

    const padL = 36, padR = 14, padT = 12, padB = 22;
    const pW = W - padL - padR;
    const pH = H - padT - padB;
    const isVcsel = cfg.source === 'vcsel';
    const sigmaNm = isVcsel ? 1.2 : 21.2;

    ctx.strokeStyle = 'rgba(148,163,184,0.14)';
    [800, 825, 850, 875, 900].forEach((lam, i) => {
      const x = padL + (i / 4) * pW;
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + pH); ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${lam}nm`, x, H - 6);
    });

    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const lam = 800 + (i / 140) * 100;
      const g = Math.exp(-0.5 * ((lam - 850) / sigmaNm) ** 2);
      const x = padL + (i / 140) * pW;
      const y = padT + pH * (1 - g * 0.92);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = isVcsel ? '#fb7185' : '#fbbf24';
    ctx.lineWidth = 2.0;
    ctx.stroke();

    ctx.fillStyle = isVcsel ? '#fda4af' : '#fcd34d';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(isVcsel ? 'Δλ = 0.6 nm (t_chrom = 0.06 ns/km)' : 'Δλ = 50 nm (t_chrom = 4.89 ns/km)', padL + 6, padT + 12);
  }, [cfg.source]);

  const applyPreset = (preset, overrides = {}) => {
    soundEngine.playClick();
    setCfg({ ...PRESETS[preset], ...overrides });
    onSourceChange?.(preset);
  };

  const formatBER = (b) => (b < 1e-30 ? '< 1.0e-30' : b.toExponential(2));

  const n = metrics.noise_nA;
  const vTot = Math.max(n.total1 ** 2, 1e-9);
  const noiseBars = [
    { label: 'Thermal', val: n.thermal, pct: (n.thermal ** 2 / vTot) * 100, col: '#ef4444' },
    { label: 'TIA Amp', val: n.amp, pct: (n.amp ** 2 / vTot) * 100, col: '#a855f7' },
    { label: 'Shot', val: n.shot1, pct: (n.shot1 ** 2 / vTot) * 100, col: '#38bdf8' },
    { label: 'RIN', val: n.rin1, pct: (n.rin1 ** 2 / vTot) * 100, col: '#10b981' },
    { label: 'Dark(T)', val: n.dark, pct: (n.dark ** 2 / vTot) * 100, col: '#94a3b8' },
  ];

  return (
    <section id="simulator" style={{ paddingTop: 28 }}>
      <div className="container">
        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div className="section-index">{t.sections.simIdx}</div>
            <h2 className="section-title">{t.sections.simTitle}</h2>
            <p className="section-subtitle">{t.sections.simSub}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={() => soundEngine.sonifyBits(eyeData.bits, metrics.overallPass)}>
              <Volume2 size={15} /> {lang === 'ar' ? 'صوت البتات' : 'Acoustic Probe'}
            </button>
            <button className="btn btn-outline" onClick={() => applyPreset('vcsel')}>
              <RotateCcw size={15} /> {lang === 'ar' ? 'الوضع القياسي' : 'Nominal VCSEL'}
            </button>
          </div>
        </div>

        <div className="instrument-frame">
          <div className="instrument-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 700, color: '#fff', letterSpacing: '0.04em' }}>OPTILINK-850 ANALYZER</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="inst-led" style={{ background: metrics.saturated ? '#ef4444' : '#10b981' }} />
                TIA: {cfg.tia_kOhm} kΩ ({metrics.saturated ? 'OVERLOAD' : 'LINEAR'})
              </span>
              <span style={{ color: '#94a3b8' }}>B_n,rx = {metrics.Bn_rx_MHz.toFixed(1)} MHz · Hover CH1 for Cursors</span>
            </div>
            <span className={`badge ${metrics.overallPass ? 'badge-inst-pass' : 'badge-inst-fail'}`}>
              {metrics.overallPass ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
              {metrics.overallPass ? 'PASS · BER <= 10⁻⁹' : metrics.saturated ? 'FAIL · TIA SATURATION' : !metrics.bwPass ? 'FAIL · ISI / BW LIMIT' : 'FAIL · MARGIN < 0 dB'}
            </span>
          </div>

          {metrics.saturated && (
            <div style={{
              padding: '11px 18px', background: 'rgba(185,28,28,0.28)', borderBottom: '1px solid #ef4444',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.84rem', color: '#fecaca' }}>
                <AlertTriangle size={18} color="#f87171" />
                <span>
                  <strong className="mono">TIA OVERLOAD:</strong> Unclipped V₁ = <strong>{metrics.V1_unclipped_V.toFixed(2)} V</strong> exceeds OPA857 1.50 V swing ceiling ({metrics.P_sat_dBm.toFixed(1)} dBm). Switch feedback resistor to 5 kΩ.
                </span>
              </div>
              <button className="btn btn-inst active" onClick={() => { soundEngine.playClick(); setCfg((c) => ({ ...c, tia_kOhm: 5 })); }}>
                Engage 5 kΩ Mode
              </button>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 0.85fr) minmax(0, 1.55fr)' }} className="scope-grid">
            <div style={{ padding: 20, borderInlineEnd: '1px solid rgba(148,163,184,0.16)', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div className="mono" style={{ fontSize: '0.68rem', color: '#94a3b8', marginBottom: 6 }}>OPTICAL SOURCE MODULE</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <button className={`btn btn-inst ${cfg.source === 'vcsel' ? 'active-laser' : ''}`} onClick={() => applyPreset('vcsel')}>
                    VCSEL (OPV314YAT)
                  </button>
                  <button className={`btn btn-inst ${cfg.source === 'led' ? 'active-amber' : ''}`} onClick={() => applyPreset('led')}>
                    LED (OPF372A)
                  </button>
                </div>
              </div>

              <div>
                <div className="mono" style={{ fontSize: '0.68rem', color: '#94a3b8', marginBottom: 6 }}>OPA857 FEEDBACK GAIN SWITCH</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  {[5, 20].map((val) => (
                    <button
                      key={val}
                      className={`btn btn-inst ${cfg.tia_kOhm === val ? 'active' : ''}`}
                      onClick={() => { soundEngine.playClick(); setCfg((c) => ({ ...c, tia_kOhm: val })); }}
                    >
                      R_F = {val} kΩ ({val === 5 ? '125M' : '105M'})
                    </button>
                  ))}
                </div>
              </div>

              {[
                { key: 'L_km', label: 'Fiber Length L', unit: 'km', min: 0.1, max: 4.0, step: 0.1, val: cfg.L_km.toFixed(1) },
                { key: 'Rb_Mbps', label: 'Data Rate R_b', unit: 'Mbps', min: 25, max: 400, step: 5, val: cfg.Rb_Mbps },
                { key: 'Pt_dBm', label: 'Tx Power P_t', unit: 'dBm', min: -24, max: 2, step: 0.25, val: cfg.Pt_dBm.toFixed(2) },
                { key: 'temp_C', label: 'Temperature T', unit: '°C', min: 0, max: 85, step: 1, val: cfg.temp_C.toFixed(0) },
              ].map((sl) => (
                <div key={sl.key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: '0.8rem' }} className="mono">
                    <span style={{ color: '#cbd5e1' }}>{sl.label}</span>
                    <span style={{ color: '#38bdf8', fontWeight: 700 }}>{sl.val} {sl.unit}</span>
                  </div>
                  <input
                    type="range" min={sl.min} max={sl.max} step={sl.step}
                    value={cfg[sl.key]}
                    onChange={(e) => setCfg((c) => ({ ...c, [sl.key]: parseFloat(e.target.value) }))}
                  />
                </div>
              ))}

              <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid rgba(148,163,184,0.16)' }}>
                <div className="mono" style={{ fontSize: '0.67rem', color: '#94a3b8', marginBottom: 7 }}>ENGINEERING OPERATING CASES</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  <button className="btn btn-inst" style={{ fontSize: '0.71rem', padding: '5px 8px' }} onClick={() => applyPreset('vcsel', { tia_kOhm: 20 })}>TIA Overload (20 kΩ)</button>
                  <button className="btn btn-inst" style={{ fontSize: '0.71rem', padding: '5px 8px' }} onClick={() => applyPreset('vcsel', { L_km: 2.5 })}>Extended 2.5 km</button>
                  <button className="btn btn-inst" style={{ fontSize: '0.71rem', padding: '5px 8px' }} onClick={() => applyPreset('vcsel', { Pt_dBm: -29.9 })}>Near Sensitivity</button>
                  <button className="btn btn-inst" style={{ fontSize: '0.71rem', padding: '5px 8px' }} onClick={() => applyPreset('led', { L_km: 1.0 })}>LED 1 km (ISI)</button>
                </div>
              </div>
            </div>

            <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 0.95fr)', gap: 14 }} className="subscope-grid">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="mono" style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 700 }}>
                      CH1 · {scopeMode === 'eye' ? '2-UI EYE DIAGRAM' : 'TX/RX WAVEFORM'}
                    </span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className={`btn btn-inst ${scopeMode === 'eye' ? 'active' : ''}`} style={{ padding: '3px 8px', fontSize: '0.7rem' }} onClick={() => setScopeMode('eye')}>Eye</button>
                      <button className={`btn btn-inst ${scopeMode === 'wave' ? 'active' : ''}`} style={{ padding: '3px 8px', fontSize: '0.7rem' }} onClick={() => setScopeMode('wave')}>Waveform</button>
                    </div>
                  </div>
                  <canvas
                    ref={scopeRef}
                    onMouseMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      setCursorPt({ x: e.clientX - r.left, y: e.clientY - r.top });
                    }}
                    onMouseLeave={() => setCursorPt(null)}
                    style={{ width: '100%', height: 280, borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)', display: 'block', cursor: 'crosshair' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div>
                    <div className="mono" style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 700, marginBottom: 4 }}>
                      CH2 · LIVE BER(P_r) OPERATING CURSOR
                    </div>
                    <canvas ref={berRef} style={{ width: '100%', height: 158, borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)', display: 'block' }} />
                  </div>
                  <div>
                    <div className="mono" style={{ fontSize: '0.7rem', color: '#fda4af', fontWeight: 700, marginBottom: 4 }}>
                      CH3 · OPTICAL SOURCE SPECTRUM (OSA)
                    </div>
                    <canvas ref={specRef} style={{ width: '100%', height: 96, borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)', display: 'block' }} />
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 8 }} className="lcd-row">
                {[
                  ['P_r (AVG)', `${metrics.Pr_dBm.toFixed(2)} dBm`, '#38bdf8'],
                  ['MARGIN', `${metrics.margin_dB >= 0 ? '+' : ''}${metrics.margin_dB.toFixed(1)} dB`, metrics.margin_dB > 3 ? '#34d399' : '#f87171'],
                  ['RISE TIME', `${metrics.tr_sys_ns.toFixed(2)} ns`, metrics.bwPass ? '#34d399' : '#f87171'],
                  ['Q-FACTOR', metrics.Q_op.toFixed(2), metrics.Q_op >= 6 ? '#34d399' : '#f87171'],
                  ['EST. BER', formatBER(metrics.BER_op), metrics.BER_op <= 1e-9 ? '#34d399' : '#f87171'],
                  ['TIA PEAK', `${metrics.V1_mV.toFixed(0)} mV`, metrics.saturated ? '#f87171' : '#fbbf24'],
                ].map(([lbl, val, col]) => (
                  <div key={lbl} style={{ background: '#070d19', padding: '8px 9px', borderRadius: 6, border: '1px solid rgba(148,163,184,0.16)' }} className="mono">
                    <div style={{ fontSize: '0.62rem', color: '#94a3b8' }}>{lbl}</div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: col, marginTop: 2 }}>{val}</div>
                  </div>
                ))}
              </div>

              <div style={{ background: '#070d19', padding: '10px 12px', borderRadius: 8, border: '1px solid rgba(148,163,184,0.16)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.7rem', color: '#cbd5e1' }} className="mono">
                  <span>VARIANCE-SUMMED NOISE BREAKDOWN (σ₁ = {n.total1.toFixed(2)} nA_rms)</span>
                  <span style={{ color: '#94a3b8' }}>Sens: {metrics.sens_dBm.toFixed(2)} dBm</span>
                </div>
                <div style={{ display: 'flex', height: 7, borderRadius: 999, overflow: 'hidden', background: '#111b2e', marginBottom: 7 }}>
                  {noiseBars.map((b) => (
                    <div key={b.label} style={{ width: `${Math.max(b.pct, 0.6)}%`, background: b.col }} />
                  ))}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: '0.71rem', color: '#cbd5e1' }} className="mono">
                  {noiseBars.map((b) => (
                    <span key={b.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: b.col, display: 'inline-block' }} />
                      {b.label}: {b.val.toFixed(2)} nA ({b.pct.toFixed(0)}%)
                    </span>
                  ))}
                </div>
              </div>

              {/* 60 fps Kinematic Stickman Bench Monitor (Zero AI exclamation marks) */}
              <StickmanBenchStage
                compact
                mood={metrics.saturated ? 'overload' : !metrics.bwPass ? 'stretched' : metrics.overallPass ? 'pass' : 'walk'}
                accentColor={metrics.saturated ? '#f43f5e' : !metrics.bwPass ? '#f59e0b' : '#10b981'}
                caption={
                  metrics.saturated
                    ? (lang === 'ar' ? 'تحذير تشبّع: مكبر OPA857 تجاوز سقف 1.50 V عند 20 kΩ' : 'TIA Overload: OPA857 clips at 1.50 V rail in 20 kΩ mode')
                    : !metrics.bwPass
                      ? (lang === 'ar' ? `تمدد نبضي (${metrics.tr_sys_ns.toFixed(2)} ns): تشتت لوني ISI يتجاوز حد 7.0 ns` : `Pulse Spread (${metrics.tr_sys_ns.toFixed(2)} ns): Chromatic ISI exceeds 7.0 ns limit`)
                      : metrics.overallPass
                        ? (lang === 'ar' ? `حالة التشغيل سليمة: عين مفتوحة وهامش +${metrics.margin_dB.toFixed(1)} dB` : `Nominal Link Lock: Open eye with +${metrics.margin_dB.toFixed(1)} dB power margin`)
                        : (lang === 'ar' ? 'القدرة المستقبلة أقل من حد الحساسية المطلوب' : 'Received optical power below receiver sensitivity threshold')
                }
                subcaption={
                  metrics.saturated
                    ? (lang === 'ar' ? `الجهد غير المقصوص ${metrics.V1_unclipped_V.toFixed(2)} V. استخدم زر Engage 5 kΩ Mode للعودة للمنطقة الخطية.` : `Unclipped peak is ${metrics.V1_unclipped_V.toFixed(2)} V. Engage 5 kΩ mode to restore linear headroom.`)
                    : !metrics.bwPass
                      ? (lang === 'ar' ? 'التبديل إلى VCSEL يخفض العرض الطيفي إلى 0.6 nm ويفتح العين بالكامل.' : 'Select VCSEL (0.6 nm linewidth) to collapse chromatic dispersion spread.')
                      : (lang === 'ar' ? 'مرّر الماوس فوق شاشة CH1 لقياس الجهد والزمن بدقة عند أي نقطة.' : 'Hover over CH1 scope screen to measure exact voltage and timing with live cursors.')
                }
              />
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .scope-grid { grid-template-columns: 1fr !important; }
          .subscope-grid { grid-template-columns: 1fr !important; }
          .lcd-row { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
        }
      `}</style>
    </section>
  );
}
