import React, { useState, useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { soundEngine } from '../audio/soundEngine';

const TABS = [
  { id: 'ber', labelEn: '1. BER(P_r, L) Surface', labelAr: '1. سطح BER والمسافة' },
  { id: 'eye', labelEn: '2. 3D Eye Density', labelAr: '2. كثافة Eye ثلاثية الأبعاد' },
  { id: 'q', labelEn: '3. Q(B_n, T) Surface', labelAr: '3. سطح Q والحرارة' },
  { id: 'mode', labelEn: '4. OM3 Core Mode Field', labelAr: '4. توزيع أنماط الفايبر' },
];

const CAMERAS = {
  iso: { eye: { x: 1.55, y: 1.48, z: 0.92 } },
  top: { eye: { x: 0.01, y: 0.01, z: 2.35 } },
  side: { eye: { x: 2.1, y: 0.08, z: 0.35 } },
};

export default function Analytics3DSection({ lang, t, embedded = false }) {
  const [activeTab, setActiveTab] = useState('ber');
  const [subMode, setSubMode] = useState('vcsel');
  const [camView, setCamView] = useState('iso');
  const [datasets, setDatasets] = useState(null);
  const plotRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch('./data/ber_surface.json').then((r) => r.json()),
      fetch('./data/q_surface.json').then((r) => r.json()),
      fetch('./data/eye_density.json').then((r) => r.json()),
      fetch('./data/mode_field.json').then((r) => r.json()),
    ])
      .then(([ber, q, eye, mode]) => { if (mounted) setDatasets({ ber, q, eye, mode }); })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!datasets || !plotRef.current) return;

    const baseLayout = {
      paper_bgcolor: '#0b1220',
      plot_bgcolor: '#0b1220',
      font: { color: '#cbd5e1', family: 'JetBrains Mono, monospace', size: 10.5 },
      margin: { l: 0, r: 0, t: 38, b: 0 },
      scene: {
        bgcolor: '#070d19',
        xaxis: { gridcolor: 'rgba(148,163,184,0.18)', zerolinecolor: 'rgba(56,189,248,0.35)' },
        yaxis: { gridcolor: 'rgba(148,163,184,0.18)', zerolinecolor: 'rgba(56,189,248,0.35)' },
        zaxis: { gridcolor: 'rgba(148,163,184,0.18)', zerolinecolor: 'rgba(244,63,94,0.4)' },
        camera: CAMERAS[camView]
      }
    };

    let traces = [];
    let title = '';

    if (activeTab === 'ber') {
      const d = datasets.ber;
      const isVcsel = subMode !== 'led';
      const zMat = isVcsel ? d.log10_ber_vcsel : d.log10_ber_led;
      const targetPlane = d.L_km.map(() => d.pr_dBm.map(() => -9.0));
      title = isVcsel
        ? 'Design B (VCSEL): log₁₀(BER) vs. Received Power & Fiber Length (Green Plane = Target 10⁻⁹)'
        : 'Design A (LED): Chromatic Dispersion Wall Exceeding Target 10⁻⁹ Above 0.8 km';
      traces = [
        {
          type: 'surface', x: d.pr_dBm, y: d.L_km, z: zMat,
          colorscale: isVcsel ? 'Viridis' : 'Inferno',
          contours: { z: { show: true, usecolormap: true, project: { z: true } } },
          colorbar: { title: 'log₁₀(BER)', len: 0.72, thickness: 13 }
        },
        {
          type: 'surface', x: d.pr_dBm, y: d.L_km, z: targetPlane,
          opacity: 0.34, showscale: false,
          colorscale: [[0, '#10b981'], [1, '#10b981']]
        }
      ];
      baseLayout.scene.xaxis.title = 'P_r [dBm]';
      baseLayout.scene.yaxis.title = 'Fiber Length L [km]';
      baseLayout.scene.zaxis.title = 'log₁₀(BER)';
      baseLayout.scene.zaxis.range = [-14, -1];
    } else if (activeTab === 'eye') {
      const key = subMode === 'led' ? 'led_isi' : subMode === 'op' ? 'vcsel_op' : 'vcsel_near_sens';
      const d = datasets.eye[key];
      title = key === 'led_isi'
        ? `3D Eye Persistence Density — Design A LED @ ${d.Pr_dBm} dBm (Dual-Track ISI Closure)`
        : key === 'vcsel_op'
          ? `3D Eye Persistence Density — Design B VCSEL @ Operating Point (${d.Pr_dBm} dBm)`
          : `3D Eye Persistence Density — Design B VCSEL Near Sensitivity (${d.Pr_dBm} dBm)`;
      traces = [{
        type: 'surface', x: d.t_ui, y: d.v_mV, z: d.density,
        colorscale: key === 'led_isi' ? 'Inferno' : 'Cividis',
        contours: { z: { show: true, usecolormap: true, project: { z: true } } },
        colorbar: { title: 'Density %', len: 0.72, thickness: 13 }
      }];
      baseLayout.scene.xaxis.title = 'Time [UI = 10 ns]';
      baseLayout.scene.yaxis.title = 'TIA Voltage [mV]';
      baseLayout.scene.zaxis.title = 'Persistence [%]';
      if (camView === 'iso') baseLayout.scene.camera = { eye: { x: 1.35, y: -1.75, z: 1.15 } };
    } else if (activeTab === 'q') {
      const d = datasets.q;
      const showSens = subMode === 'led';
      title = showSens
        ? 'Design B Receiver Sensitivity [dBm] vs. Receiver Noise Bandwidth B_n & Temperature T'
        : 'Design B Q-Factor (@ −35.5 dBm) vs. Receiver Noise Bandwidth B_n & Temperature T';
      traces = [{
        type: 'surface', x: d.bn_MHz, y: d.temp_C, z: showSens ? d.sensitivity_dBm : d.q_at_m35p5dBm,
        colorscale: 'Viridis',
        contours: { z: { show: true, usecolormap: true, project: { z: true } } },
        colorbar: { title: showSens ? 'Sens [dBm]' : 'Q-Factor', len: 0.72, thickness: 13 }
      }];
      baseLayout.scene.xaxis.title = 'Noise BW B_n [MHz]';
      baseLayout.scene.yaxis.title = 'Temperature T [°C]';
      baseLayout.scene.zaxis.title = showSens ? 'Sensitivity [dBm]' : 'Q-Factor';
    } else {
      const d = datasets.mode;
      const isVcsel = subMode !== 'led';
      title = isVcsel
        ? 'Corning OM3 50/125 µm Core — VCSEL Restricted Launch (Low-Order LP₀₁/LP₁₁ · EMB 2000 MHz·km)'
        : 'Corning OM3 50/125 µm Core — LED Overfilled Launch (High-Order Modes · OFL 1500 MHz·km)';
      traces = [{
        type: 'surface', x: d.xy_um, y: d.xy_um, z: isVcsel ? d.intensity_vcsel : d.intensity_led,
        colorscale: isVcsel ? 'Plasma' : 'YlOrRd',
        contours: { z: { show: true, usecolormap: true, project: { z: true } } },
        colorbar: { title: 'Norm. I(x,y)', len: 0.72, thickness: 13 }
      }];
      baseLayout.scene.xaxis.title = 'Core X [µm]';
      baseLayout.scene.yaxis.title = 'Core Y [µm]';
      baseLayout.scene.zaxis.title = 'Optical Intensity';
    }

    baseLayout.title = { text: title, font: { size: 12.5, color: '#f1f5f9', family: 'Space Grotesk, sans-serif' }, x: 0.5 };
    Plotly.react(plotRef.current, traces, baseLayout, { responsive: true, displaylogo: false, modeBarButtonsToRemove: ['sendDataToCloud'] });
  }, [datasets, activeTab, subMode, camView]);

  const notes = {
    ber: 'Governing Relation: BER = ½ erfc[ (I₁ − I₀) / (√2 (σ₁ + σ₀)) ] with chromatic dispersion penalty t_chrom = |D(850 nm)|·Δλ·L. VCSEL remains below the green 10⁻⁹ plane across 0.2–3.0 km, whereas LED hits an irreducible ISI wall above 0.8 km.',
    eye: '3D Eye Persistence Landscape (OptiSystem style): elevated rails correspond to mark/space steady states while the deep valley at UI = 0.5 and 1.5 quantifies decision opening. Switch to LED to observe double-track ISI ridges narrowing the valley.',
    q: 'Parametric Scaling: circuit RMS noise scales as √B_n (+1.50 dB sensitivity loss per bandwidth doubling), while silicon dark current doubling every 10 °C adds < 0.46 dB total degradation across 0–85 °C.',
    mode: 'Parabolic Graded-Index Profile: n(r) = n₁√[1 − 2Δ(r/a)²] with a = 25 µm, NA = 0.200. VCSEL restricted launch concentrates power in central low-order modes (EMB = 2000 MHz·km), minimizing modal delay spread.'
  };

  const content = (
    <>
      {!embedded && (
        <div className="section-header">
          <div className="section-index">{t.sections.anaIdx}</div>
          <h2 className="section-title">{t.sections.anaTitle}</h2>
          <p className="section-subtitle">{t.sections.anaSub}</p>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {TABS.map((tb) => (
            <button
              key={tb.id}
              className={`btn ${activeTab === tb.id ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '8px 14px', fontSize: '0.82rem' }}
              onClick={() => { soundEngine.playClick(); setActiveTab(tb.id); setSubMode('vcsel'); setCamView('iso'); }}
            >
              {lang === 'ar' ? tb.labelAr : tb.labelEn}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {activeTab === 'eye' ? (
            <>
              <button className={`btn ${subMode === 'vcsel' ? 'btn-accent' : 'btn-outline'}`} style={{ padding: '6px 11px', fontSize: '0.78rem' }} onClick={() => setSubMode('vcsel')}>VCSEL (−34 dBm)</button>
              <button className={`btn ${subMode === 'op' ? 'btn-accent' : 'btn-outline'}`} style={{ padding: '6px 11px', fontSize: '0.78rem' }} onClick={() => setSubMode('op')}>VCSEL (−7.8 dBm)</button>
              <button className={`btn ${subMode === 'led' ? 'btn-accent' : 'btn-outline'}`} style={{ padding: '6px 11px', fontSize: '0.78rem' }} onClick={() => setSubMode('led')}>LED ISI (−23.9 dBm)</button>
            </>
          ) : activeTab === 'q' ? (
            <>
              <button className={`btn ${subMode !== 'led' ? 'btn-accent' : 'btn-outline'}`} style={{ padding: '6px 11px', fontSize: '0.78rem' }} onClick={() => setSubMode('vcsel')}>Q-Factor</button>
              <button className={`btn ${subMode === 'led' ? 'btn-accent' : 'btn-outline'}`} style={{ padding: '6px 11px', fontSize: '0.78rem' }} onClick={() => setSubMode('led')}>Sensitivity [dBm]</button>
            </>
          ) : (
            <>
              <button className={`btn ${subMode !== 'led' ? 'btn-accent' : 'btn-outline'}`} style={{ padding: '6px 11px', fontSize: '0.78rem' }} onClick={() => setSubMode('vcsel')}>Design B: VCSEL</button>
              <button className={`btn ${subMode === 'led' ? 'btn-accent' : 'btn-outline'}`} style={{ padding: '6px 11px', fontSize: '0.78rem' }} onClick={() => setSubMode('led')}>Design A: LED</button>
            </>
          )}
        </div>
      </div>

      <div className="instrument-frame">
        <div className="instrument-bar">
          <span>3D WEBGL SURFACE ANALYZER · DRAG TO ORBIT · SCROLL TO ZOOM</span>
          <div style={{ display: 'flex', gap: 5 }}>
            {[['iso', 'Isometric'], ['top', 'Top Contour'], ['side', 'Side Profile']].map(([k, lbl]) => (
              <button key={k} className={`btn btn-inst ${camView === k ? 'active' : ''}`} style={{ padding: '3px 9px', fontSize: '0.71rem' }} onClick={() => setCamView(k)}>
                {lbl}
              </button>
            ))}
          </div>
        </div>
        <div ref={plotRef} style={{ width: '100%', height: 490 }} />
      </div>

      <div className="glass-card" style={{ marginTop: 14, padding: '14px 18px', fontSize: '0.88rem', color: '#cbd5e1', borderInlineStart: '4px solid #38bdf8' }}>
        <strong style={{ color: '#38bdf8' }}>Analytical Note: </strong>{notes[activeTab]}
      </div>
    </>
  );

  if (embedded) return content;
  return (
    <section id="analytics">
      <div className="container">{content}</div>
    </section>
  );
}
