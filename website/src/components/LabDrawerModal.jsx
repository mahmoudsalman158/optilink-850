import React, { useEffect, useRef } from 'react';
import { X, Film, Workflow, Cpu, Box, Download, ArrowLeft } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { ChromaticFootraceCanvas } from './StickmanLabCanvas';
import CinemaStageSection from '../sections/CinemaStageSection';
import OptiSystemStoryWorkbench from '../sections/OptiSystemStoryWorkbench';
import LiveSimulatorSection from '../sections/LiveSimulatorSection';
import SimulinkShowcaseSection from '../sections/SimulinkShowcaseSection';
import Matlab3DStudioSection from '../sections/Matlab3DStudioSection';
import DeliverablesCompactSection from '../sections/DeliverablesCompactSection';

const LAB_TABS = [
  { id: 'cinema', icon: Film, en: '60 fps Film', ar: 'فيلم 60fps' },
  { id: 'optisystem', icon: Workflow, en: 'OptiSystem & Footrace', ar: 'OptiSystem والسباق' },
  { id: 'simulator', icon: Cpu, en: 'Scope & Simulink .slx', ar: 'الأوسيلوسكوب و Simulink' },
  { id: 'matlab3d', icon: Box, en: 'MATLAB 3D Studio', ar: 'استوديو MATLAB 3D' },
  { id: 'downloads', icon: Download, en: 'Decision, BOM & Files', ar: 'القرار والملفات' },
];

export default function LabDrawerModal({
  openLab,
  onSelectLab,
  onClose,
  lang,
  t,
  onSourceChange,
  onOverloadChange
}) {
  const scrollBodyRef = useRef(null);

  useEffect(() => {
    if (!openLab) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        soundEngine.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openLab, onClose]);

  useEffect(() => {
    if (openLab && scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [openLab]);

  if (!openLab) return null;

  const activeMeta = LAB_TABS.find((item) => item.id === openLab) || LAB_TABS[0];

  return (
    <div
      className="lab-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? activeMeta.ar : activeMeta.en}
      onClick={() => { soundEngine.playClick(); onClose(); }}
    >
      <div
        className="lab-drawer-shell"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Drawer Bar: Quick Lab Switcher + Seamless Return to 3D Journey */}
        <header className="lab-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              className="btn btn-outline"
              style={{ padding: '6px 11px', fontSize: '0.76rem' }}
              onClick={() => { soundEngine.playClick(); onClose(); }}
            >
              <ArrowLeft size={14} />
              <span>{lang === 'ar' ? 'العودة للرحلة 3D' : 'Back to 3D Scene'}</span>
            </button>
          </div>

          <div className="lab-drawer-tabs" role="tablist">
            {LAB_TABS.map((tab) => {
              const Icon = tab.icon;
              const isAct = tab.id === openLab;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isAct}
                  className={`ws-tab ${isAct ? 'active' : ''}`}
                  style={{ padding: '6px 11px', fontSize: '0.76rem' }}
                  onClick={() => { soundEngine.playClick(); onSelectLab(tab.id); }}
                >
                  <Icon size={13} color={isAct ? '#38bdf8' : '#64748b'} />
                  <span>{lang === 'ar' ? tab.ar : tab.en}</span>
                </button>
              );
            })}
          </div>

          <button
            className="btn btn-inst"
            style={{ padding: '6px 10px', borderRadius: 8 }}
            onClick={() => { soundEngine.playClick(); onClose(); }}
            aria-label="Close Lab Drawer"
            title="Close (Esc)"
          >
            <span className="mono" style={{ fontSize: '0.68rem', color: '#94a3b8' }}>ESC</span>
            <X size={15} />
          </button>
        </header>

        {/* Full-Stage Scrollable Interactive Engineering Workbench */}
        <div ref={scrollBodyRef} className="lab-drawer-body">
          {openLab === 'cinema' && (
            <CinemaStageSection lang={lang} />
          )}

          {openLab === 'optisystem' && (
            <>
              <OptiSystemStoryWorkbench
                lang={lang}
                onGoToSimulator={() => onSelectLab('simulator')}
                onDesignChange={onSourceChange}
              />
              <section style={{ paddingTop: 12, paddingBottom: 36, borderTop: 'none' }}>
                <div className="container">
                  <div className="section-header" style={{ marginBottom: 16 }}>
                    <div className="section-index">
                      {lang === 'ar' ? 'تجربة التشتت اللوني الحية · 60 FPS' : 'CHROMATIC DISPERSION PHYSICS · 60 FPS SIMULATION'}
                    </div>
                    <h2 className="section-title">
                      {lang === 'ar' ? 'سباق الأطوال الموجية عبر 1.0 كم من فايبر OM3' : 'Wavelength Footrace Across 1.0 km of Corning OM3'}
                    </h2>
                  </div>
                  <ChromaticFootraceCanvas lang={lang} />
                </div>
              </section>
            </>
          )}

          {openLab === 'simulator' && (
            <>
              <LiveSimulatorSection
                lang={lang}
                t={t}
                onSourceChange={onSourceChange}
                onOverloadChange={onOverloadChange}
              />
              <SimulinkShowcaseSection lang={lang} />
            </>
          )}

          {openLab === 'matlab3d' && (
            <Matlab3DStudioSection lang={lang} t={t} />
          )}

          {openLab === 'downloads' && (
            <DeliverablesCompactSection lang={lang} t={t} />
          )}
        </div>
      </div>
    </div>
  );
}
