import React, { useState } from 'react';
import { ReactFlow, Background, Controls, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { soundEngine } from '../audio/soundEngine';

const schematicNode = (topAccent, bg = '#ffffff') => ({
  background: bg,
  color: '#0f172a',
  border: '1px solid #cbd5e1',
  borderTop: `3.5px solid ${topAccent}`,
  borderRadius: '8px',
  padding: '9px 12px',
  fontSize: '11.5px',
  fontWeight: 600,
  width: 175,
  textAlign: 'center',
  boxShadow: '0 2px 6px rgba(15, 23, 42, 0.06)'
});

const SYSTEM_NODES = [
  { id: 'prbs', position: { x: 0, y: 60 }, sourcePosition: 'right', targetPosition: 'left', data: { label: '1. PRBS Source\n100 Mbps OOK-NRZ' }, style: schematicNode('#0f294a') },
  { id: 'drv', position: { x: 245, y: 60 }, sourcePosition: 'right', targetPosition: 'left', data: { label: '2. SY88922V Driver\nI_bias 3.2 mA · I_mod 7.6 mA' }, style: schematicNode('#1d4ed8') },
  { id: 'vcsel', position: { x: 490, y: 60 }, sourcePosition: 'right', targetPosition: 'left', data: { label: '3. OPV314YAT VCSEL\n850 nm · −2.22 dBm' }, style: schematicNode('#c81e4b', '#fff5f7') },
  { id: 'apc', position: { x: 370, y: 215 }, sourcePosition: 'left', targetPosition: 'right', data: { label: 'Monitor PD + APC Loop\nThermal Stabilization' }, style: schematicNode('#64748b', '#f8fafc') },
  { id: 'fiber', position: { x: 775, y: 60 }, sourcePosition: 'right', targetPosition: 'left', data: { label: '4. 1.0 km OM3 + ST\nLoss 5.60 dB · EMB 2000' }, style: schematicNode('#0e7490', '#f0f9ff') },
  { id: 'pin', position: { x: 1055, y: 60 }, sourcePosition: 'right', targetPosition: 'left', data: { label: '5. OPF432 Si PIN PD\nR=0.55 A/W · C_T=1.5 pF' }, style: schematicNode('#059669', '#ecfdf5') },
  { id: 'noise', position: { x: 1055, y: 215 }, sourcePosition: 'top', targetPosition: 'bottom', data: { label: 'Noise Variances (Σσ²)\nThermal + TIA + Shot + RIN' }, style: schematicNode('#d97706', '#fffbeb') },
  { id: 'tia', position: { x: 1320, y: 60 }, sourcePosition: 'bottom', targetPosition: 'left', data: { label: '6. TI OPA857 TIA\n5 kΩ (125 MHz) · 826 mV' }, style: schematicNode('#d97706') },
  { id: 'lpf', position: { x: 1320, y: 215 }, sourcePosition: 'bottom', targetPosition: 'top', data: { label: '7. 75 MHz Bessel LPF\n+ MAX3969 + TLV3501' }, style: schematicNode('#0f7655') },
];

const SYSTEM_EDGES = [
  { id: 'e1', source: 'prbs', target: 'drv', animated: true, style: { stroke: '#1d4ed8', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#1d4ed8' } },
  { id: 'e2', source: 'drv', target: 'vcsel', animated: true, style: { stroke: '#1d4ed8', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#1d4ed8' } },
  { id: 'e3', source: 'vcsel', target: 'fiber', animated: true, label: '850 nm', labelStyle: { fill: '#c81e4b', fontSize: 11, fontWeight: 700 }, labelBgPadding: [6, 3], labelBgBorderRadius: 4, labelBgStyle: { fill: '#ffffff', stroke: '#fecdd3' }, style: { stroke: '#c81e4b', strokeWidth: 2.8 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#c81e4b' } },
  { id: 'e4', source: 'fiber', target: 'pin', animated: true, label: '−7.82 dBm', labelStyle: { fill: '#0e7490', fontSize: 11, fontWeight: 700 }, labelBgPadding: [6, 3], labelBgBorderRadius: 4, labelBgStyle: { fill: '#ffffff', stroke: '#bae6fd' }, style: { stroke: '#0e7490', strokeWidth: 2.8 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#0e7490' } },
  { id: 'e5', source: 'pin', target: 'tia', animated: true, label: '165 µA', labelStyle: { fill: '#059669', fontSize: 11, fontWeight: 700 }, labelBgPadding: [6, 3], labelBgBorderRadius: 4, labelBgStyle: { fill: '#ffffff', stroke: '#a7f3d0' }, style: { stroke: '#059669', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#059669' } },
  { id: 'e6', source: 'tia', target: 'lpf', animated: true, label: 'BER ≪ 10⁻⁹', labelStyle: { fill: '#0f7655', fontSize: 10.5, fontWeight: 700 }, labelBgPadding: [5, 2], labelBgBorderRadius: 4, labelBgStyle: { fill: '#ffffff', stroke: '#a7f3d0' }, style: { stroke: '#0f7655', strokeWidth: 2.2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#0f7655' } },
  { id: 'e_apc1', source: 'vcsel', target: 'apc', animated: true, style: { stroke: '#64748b', strokeDasharray: '4 4' } },
  { id: 'e_apc2', source: 'apc', target: 'drv', animated: true, style: { stroke: '#64748b', strokeDasharray: '4 4' } },
  { id: 'e_noise', source: 'noise', target: 'pin', animated: true, style: { stroke: '#d97706', strokeDasharray: '4 4' } },
];

const WORKFLOW_NODES = [
  { id: 'w1', position: { x: 0, y: 120 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 1\nSpecs & IEC Class 1' }, style: schematicNode('#0f294a') },
  { id: 'w2', position: { x: 245, y: 120 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 2\nDatasheet & BOM Audit' }, style: schematicNode('#0e7490') },
  { id: 'w3', position: { x: 490, y: 120 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 3\nSI Governing Equations' }, style: schematicNode('#1d4ed8') },
  { id: 'w4a', position: { x: 750, y: 35 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 4A\nMATLAB R2021a Engine\n(80k MC + 300 DPI)' }, style: schematicNode('#c81e4b', '#fff5f7') },
  { id: 'w4b', position: { x: 750, y: 205 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 4B\nSimulink (.slx) Model\n(ode14x Implicit Solver)' }, style: schematicNode('#d97706', '#fffbeb') },
  { id: 'w5', position: { x: 1015, y: 120 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 5\n3-Way Verification\n(0.03 dB Sensitivity Lock)' }, style: schematicNode('#059669', '#ecfdf5') },
  { id: 'w6', position: { x: 1265, y: 120 }, sourcePosition: 'right', targetPosition: 'left', data: { label: 'Stage 6\nReport, Slides & Web Lab' }, style: schematicNode('#0f294a') },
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

        <div className="lab-card" style={{ height: 400, overflow: 'hidden', background: '#fafcfe' }}>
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
            <Background color="#cbd5e1" gap={20} size={1.1} />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>
      </div>
    </section>
  );
}
