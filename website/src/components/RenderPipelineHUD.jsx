import React, { useState } from 'react';
import { SlidersHorizontal, Orbit, X, Check } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

const PASS_ITEMS = [
  { num: '01', label: 'Procedural fBm Noise', key: null, locked: true },
  { num: '02', label: 'Normal Mapping', key: 'normalMap' },
  { num: '03', label: 'Roughness Map', key: 'roughness' },
  { num: '04', label: 'Ambient Occlusion', key: 'ao' },
  { num: '05', label: 'Soft Directional Shadows', key: 'shadows' },
  { num: '06', label: 'Subsurface Scattering', key: 'sss' },
  { num: '07', label: 'Planar Reflection', key: 'planarReflection' },
  { num: '08', label: 'Water Caustics', key: 'caustics' },
  { num: '09', label: 'Fresnel Rim Light', key: 'fresnel' },
  { num: '10', label: 'Volumetric Fog & Beams', key: 'volumetric' },
  { num: '11', label: 'Emissive Bloom', key: 'bloom' },
  { num: '12', label: 'ACES Filmic Tone Mapping', key: null, locked: true },
];

export default function RenderPipelineHUD({ renderOpts, onToggleOpt, inspectMode, onToggleInspect, lang }) {
  const [open, setOpen] = useState(false);

  return (
    <div dir="ltr" style={{ position: 'fixed', bottom: 14, right: 18, zIndex: 130, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
      {open && (
        <div
          style={{
            width: 280,
            padding: 14,
            borderRadius: 12,
            background: 'rgba(6, 10, 20, 0.90)',
            border: '1px solid rgba(56, 189, 248, 0.34)',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 18px 46px rgba(0, 0, 0, 0.65)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="mono" style={{ fontSize: '0.69rem', fontWeight: 700, color: '#38bdf8', letterSpacing: '0.06em' }}>
              WEBGL RENDER PIPELINE (12/12)
            </span>
            <button
              aria-label="Close Render Pipeline Panel"
              onClick={() => setOpen(false)}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 2 }}
            >
              <X size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {PASS_ITEMS.map((item) => {
              const active = item.locked ? true : !!renderOpts[item.key];
              return (
                <button
                  key={item.num}
                  disabled={item.locked}
                  onClick={() => {
                    if (!item.locked) {
                      soundEngine.playClick();
                      onToggleOpt(item.key);
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '5px 8px',
                    borderRadius: 7,
                    background: active ? 'rgba(56, 189, 248, 0.12)' : 'rgba(15, 23, 42, 0.6)',
                    border: `1px solid ${active ? 'rgba(56,189,248,0.34)' : 'rgba(148,163,184,0.14)'}`,
                    color: active ? '#f1f5f9' : '#64748b',
                    cursor: item.locked ? 'default' : 'pointer',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.68rem',
                    textAlign: 'left',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span>
                    <span style={{ color: '#38bdf8', marginRight: 6 }}>{item.num}</span>
                    {item.label}
                  </span>
                  <span style={{
                    width: 15, height: 15, borderRadius: 4,
                    background: active ? '#10b981' : '#1e293b',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    color: '#040710'
                  }}>
                    {active && <Check size={10} strokeWidth={3} />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 6 }}>
        <button
          className={`btn btn-inst ${open ? 'active' : ''}`}
          style={{ borderRadius: 999, padding: '7px 12px', backdropFilter: 'blur(12px)' }}
          onClick={() => { soundEngine.playClick(); setOpen((o) => !o); }}
        >
          <SlidersHorizontal size={13} />
          <span>{lang === 'ar' ? 'محرك 3D (12 تقنية)' : '12-Pass PBR / GLSL'}</span>
        </button>

        <button
          className={`btn btn-inst ${inspectMode ? 'active-laser' : ''}`}
          style={{ borderRadius: 999, padding: '7px 12px', backdropFilter: 'blur(12px)' }}
          onClick={() => { soundEngine.playClick(); onToggleInspect(); }}
        >
          <Orbit size={13} />
          <span>
            {inspectMode
              ? (lang === 'ar' ? 'العودة للرحلة' : 'Exit 3D Inspect')
              : (lang === 'ar' ? 'فحص حر 3D' : '3D Free-Inspect')}
          </span>
        </button>
      </div>
    </div>
  );
}
