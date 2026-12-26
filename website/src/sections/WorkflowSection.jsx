import React, { useState } from 'react';
import { ReactFlow, Background, Controls, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { soundEngine } from '../audio/soundEngine';

const schematicNode = (topAccent, bg = '#0f172a') => ({
  background: bg,
  color: '#f1f5f9',
  border: '1px solid rgba(148,163,184,0.28)',
  borderTop: `3.5px solid ${topAccent}`,
  borderRadius: '10px',
  padding: '9px 12px',
  fontSize: '11.5px',
  fontWeight: 600,
  width: 175,
  textAlign: 'center',
  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.45)'
});

const SYSTEM_NODES = [
  { id: 'prbs', position: { x: 0, y: 60 }, sourcePosition: 'right', targetPosition: 'left', data: { label: '1. PRBS Source\n100 Mbps OOK-NRZ' }, style: schematicNode('#38bdf8') },
  { id: 'drv', position: { x: 245, y: 60 }, sourcePosition: 'right', targetPosition: 'left', data: { label: '2. SY88922V Driver\nI_bias 3.2 mA · I_mod 7.6 mA' }, style: schematicNode('#60a5fa') },
  { id: 'vcsel', position: { x: 490, y: 60 }, sourcePosition: 'right', targetPosition: 'left', data: { label: '3. OPV314YAT VCSEL\n850 nm · −2.22 dBm' }, style: schematicNode('#f43f5e', '#1c0f1b') },
  { id: 'apc', position: { x: 370, y: 215 }, sourcePosition: 'left', targetPosition: 'right', data: { label: 'Monitor PD + APC Loop\nThermal Stabilization' }, style: schematicNode('#94a3b8', '#0d1526') },
  { id: 'fiber', position: { x: 775, y: 60 }, sourcePosition: 'right', targetPosition: 'left', data: { label: '4. 1.0 km OM3 + ST\nLoss 5.60 dB · EMB 2000' }, style: schematicNode('#0ea5e9', '#0a1b2e') },
  { id: 'pin', position: { x: 1055, y: 60 }, sourcePosition: 'right', targetPosition: 'left', data: { label: '5. OPF432 Si PIN PD\nR=0.55 A/W · C_T=1.5 pF' }, style: schematicNode('#10b981', '#091f1a') },
  { id: 'noise', position: { x: 1055, y: 215 }, sourcePosition: 'top', targetPosition: 'bottom', data: { label: 'Noise Variances (Σσ²)\nThermal + TIA + Shot + RIN' }, style: schematicNode('#f59e0b', '#1c170b') },
  { id: 'tia', position: { x: 1320, y: 60 }, sourcePosition: 'bottom', targetPosition: 'left', data: { label: '6. TI OPA857 TIA\n5 kΩ (125 MHz) · 826 mV' }, style: schematicNode('#f59e0b') },
  { id: 'lpf', position: { x: 1320, y: 215 }, sourcePosition: 'bottom', targetPosition: 'top', data: { label: '7. 75 MHz Bessel LPF\n+ MAX3969 + TLV3501' }, style: schematicNode('#34d399', '#091f1a') },
];

const SYSTEM_EDGES = [
  { id: 'e1', source: 'prbs', target: 'drv', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#60a5fa' } },
  { id: 'e2', source: 'drv', target: 'vcsel', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#60a5fa' } },
  { id: 'e3', source: 'vcsel', target: 'fiber', animated: true, label: '850 nm', labelStyle: { fill: '#fda4af', fontSize: 11, fontWeight: 700 }, labelBgPadding: [6, 3], labelBgBorderRadius: 4, labelBgStyle: { fill: '#1c0f1b', stroke: '#f43f5e' }, style: { stroke: '#f43f5e', strokeWidth: 2.8 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#f43f5e' } },
  { id: 'e4', source: 'fiber', target: 'pin', animated: true, label: '−7.82 dBm', labelStyle: { fill: '#7dd3fc', fontSize: 11, fontWeight: 700 }, labelBgPadding: [6, 3], labelBgBorderRadius: 4, labelBgStyle: { fill: '#0a1b2e', stroke: '#38bdf8' }, style: { stroke: '#38bdf8', strokeWidth: 2.8 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#38bdf8' } },
  { id: 'e5', source: 'pin', target: 'tia', animated: true, label: '165 µA', labelStyle: { fill: '#6ee7b7', fontSize: 11, fontWeight: 700 }, labelBgPadding: [6, 3], labelBgBorderRadius: 4, labelBgStyle: { fill: '#091f1a', stroke: '#10b981' }, style: { stroke: '#10b981', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' } },
  { id: 'e6', source: 'tia', target: 'lpf', animated: true, label: 'BER ≪ 10⁻⁹', labelStyle: { fill: '#6ee7b7', fontSize: 10.5, fontWeight: 700 }, labelBgPadding: [5, 2], labelBgBorderRadius: 4, labelBgStyle: { fill: '#091f1a', stroke: '#34d399' }, style: { stroke: '#34d399', strokeWidth: 2.2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#34d399' } },
  { id: 'e_apc1', source: 'vcsel', target: 'apc', animated: true, style: { stroke: '#94a3b8', strokeDasharray: '4 4' } },
  { id: 'e_apc2', source: 'apc', target: 'drv', animated: true, style: { stroke: '#94a3b8', strokeDasharray: '4 4' } },
  { id: 'e_noise', source: 'noise', target: 'pin', animated: true, style: { stroke: '#f59e0b', strokeDasharray: '4 4' } },
];

const WORKFLOW_NODES = [
  { id: 'w1', position: { x: 0, y: 120 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 1\nSpecs & IEC Class 1' }, style: schematicNode('#38bdf8') },
  { id: 'w2', position: { x: 245, y: 120 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 2\nDatasheet & BOM Audit' }, style: schematicNode('#0ea5e9') },
  { id: 'w3', position: { x: 490, y: 120 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 3\nSI Governing Equations' }, style: schematicNode('#60a5fa') },
  { id: 'w4a', position: { x: 750, y: 35 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 4A\nMATLAB R2021a Engine\n(80k MC + 3D Studio)' }, style: schematicNode('#f43f5e', '#1c0f1b') },
  { id: 'w4b', position: { x: 750, y: 205 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 4B\nSimulink (.slx) Model\n(ode14x Implicit Solver)' }, style: schematicNode('#f59e0b', '#1c170b') },
  { id: 'w5', position: { x: 1015, y: 120 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 5\n3-Way Verification\n(0.03 dB Sensitivity Lock)' }, style: schematicNode('#10b981', '#091f1a') },
  { id: 'w6', position: { x: 1265, y: 120 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 6\nReport, Slides & Web Lab' }, style: schematicNode('#38bdf8') },
];

const WORKFLOW_EDGES = [
  { id: 'we1', source: 'w1', target: 'w2', animated: true, style: { stroke: '#0f294a', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#0f294a' } },
  { id: 'we2', source: 'w2', target: 'w3', animated: true, style: { stroke: '#0e7490', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#0e7490' } },
  { id: 'we3a', source: 'w3', target: 'w4a', animated: true, style: { stroke: '#c81e4b', strokeWidth: 2.2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#c81e4b' } },
  { id: 'we3b', source: 'w3', target: 'w4b', animated: true, style: { stroke: '#d97706', strokeWidth: 2.2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#d97706' } },
  { id: 'we4a', source: 'w4a', target: 'w5', animated: true, style: { stroke: '#059669', strokeWidth: 2.2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#059669' } },
  { id: 'we4b', source: 'w4b', target: 'w5', animated: true, style: { stroke: '#059669', strokeWidth: 2.2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#059669' } },
  { id: 'we5', source: 'w5', target: 'w6', animated: true, style: { stroke: '#0f294a', strokeWidth: 2.2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#0f294a' } },
];

export default function WorkflowSection({ lang, t }) {
  const [tab, setTab] = useState('system');

  return (
    <section id="workflow" className="alt-bg">
      <div className="container">
        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div className="section-index">{t.sections.workflowIdx}</div>
            <h2 className="section-title">{t.sections.workflowTitle}</h2>
            <p className="section-subtitle">{t.sections.workflowSub}</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={`btn ${tab === 'system' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => { soundEngine.playClick(); setTab('system'); }}
            >
              {lang === 'ar' ? 'مخطط بلوكات النظام' : 'System Block Diagram'}
            </button>
            <button
              className={`btn ${tab === 'engineering' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => { soundEngine.playClick(); setTab('engineering'); }}
            >
              {lang === 'ar' ? 'منهجية التصميم والتحقق' : 'Verification Workflow'}
            </button>
          </div>
        </div>

        <div className="instrument-frame" style={{ height: 400, overflow: 'hidden', background: '#060a14' }}>
          <ReactFlow
            key={tab}
            nodes={tab === 'system' ? SYSTEM_NODES : WORKFLOW_NODES}
            edges={tab === 'system' ? SYSTEM_EDGES : WORKFLOW_EDGES}
            fitView
            fitViewOptions={{ padding: 0.16 }}
            nodesDraggable={true}
            nodesConnectable={false}
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#1e293b" gap={22} size={1.2} />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>
      </div>
    </section>
  );
}
