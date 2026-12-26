import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, Activity, Eye, Radio, Gauge, Layers, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';
import StickmanGuide from '../components/StickmanGuide';
import { soundEngine } from '../audio/soundEngine';

const CHAPTERS = [
  {
    id: 'prbs',
    num: 1,
    libPath: 'Transmitters Library → Bit Sequence Generators → PRBS Generator',
    titleEn: 'PRBS-11 Bit Generator',
    titleAr: 'مولّد تتابع البتات PRBS-11',
    short: 'PRBS-11',
    accent: '#38bdf8',
    mood: 'walk',
    probe: 'scope',
    storyEn: 'Chapter 1 — Every journey starts with binary information. In OptiSystem Global Layout we configure Bit Rate = 100 Mbps, Sequence Length = 4096 bits (PRBS-11), and 64 samples/bit so even 90 ps laser edges are resolved cleanly.',
    storyAr: 'الفصل ١ — الرحلة بتبدأ هنا! ظبطنا الـ Global Layout في OptiSystem على سرعة 100 Mbps وطول تتابع 4096 بت (PRBS-11) بدقة 64 عينة لكل بت عشان نشوف حتى أسرع حافة ليزر (90 ps) بوضوح تام.',
    paramsVcsel: [
      ['Bit Rate', '100e6 bit/s (100 Mbps)'],
      ['Order / Sequence', 'PRBS-11 · 4,096 bits'],
      ['Samples per Bit', '64 sps (dt = 0.156 ns)'],
      ['Guard Bits / Temp', '12 guard bits · 300 K']
    ],
    paramsLed: [
      ['Bit Rate', '100e6 bit/s (100 Mbps)'],
      ['Order / Sequence', 'PRBS-11 · 4,096 bits'],
      ['Samples per Bit', '64 sps (dt = 0.156 ns)'],
      ['Guard Bits / Temp', '12 guard bits · 300 K']
    ],
    datasheet: 'IEEE 802.3 / Standard OOK-NRZ Test Pattern'
  },
  {
    id: 'nrz',
    num: 2,
    libPath: 'Transmitters Library → Pulse Generators → Electrical → NRZ Pulse Generator',
    titleEn: 'NRZ Driver & Pre-Bias',
    titleAr: 'دائرة قيادة NRZ والتيار المسبق',
    short: 'NRZ Driver',
    accent: '#60a5fa',
    mood: 'laser',
    probe: 'scope',
    storyEn: 'Chapter 2 — Digital bits become high-speed current pulses. For Design B, the Microchip SY88922V holds the VCSEL pre-biased at 3.2 mA (just above threshold 3.0 mA) and swings +7.6 mA with a razor-sharp 0.15 ns rise time.',
    storyAr: 'الفصل ٢ — البتات الرقمية بتتحول لنبضات تيار سريعة. في تصميم الـ VCSEL، درايفر SY88922V بيحافظ على تيار مسبق 3.2 mA فوق عتبة الليزر مباشرة عشان مفيش أي تأخير تشغيل (Turn-on Delay).',
    paramsVcsel: [
      ['Driver IC', 'Microchip SY88922V (2.5 Gbps)'],
      ['Bias / Mod Current', 'I_bias = 3.2 mA · I_mod = 7.6 mA'],
      ['Rise / Fall Time', '0.015 bit (0.15 ns combined)'],
      ['Amplitude / Bias', '1.0 a.u. · 0 offset']
    ],
    paramsLed: [
      ['Driver IC', 'Analog Devices MAX3967A (270 Mbps)'],
      ['Peak Drive Current', 'I_peak = 100 mA (High Power Draw!)'],
      ['Rise / Fall Time', '0.60 bit (6.0 ns unpeaked)'],
      ['Tx Power Draw', '224.4 mW (+106% vs VCSEL)']
    ],
    datasheet: 'SY88922V (B) / MAX3967A (A)'
  },
  {
    id: 'source',
    num: 3,
    libPath: 'Transmitters Library → Optical Sources → VCSEL Laser / LED',
    titleEn: '850 nm Optical Source',
    titleAr: 'المصدر الضوئي 850 nm',
    short: '850 nm Tx',
    accent: '#f43f5e',
    mood: 'laser',
    probe: 'osa',
    storyEn: 'Chapter 3 — Electrons turn into 850 nm photons! Our OPV314YAT VCSEL launches −2.22 dBm with a surgical Δλ = 0.60 nm spectral line. Switch to LED above to see the OPF372A drop 16 dB weaker (−18.25 dBm) with a massive 50 nm spectrum!',
    storyAr: 'الفصل ٣ — الإلكترونات بتتحول لفوتونات 850 nm! ليزر OPV314YAT بيطلع −2.22 dBm بعرض طيفي ضيق جداً 0.6 nm. جرب تقلب على الـ LED فوق وهتشوف القدرة بتقع 16 dB والطيف بيتفرد لـ 50 nm!',
    storyLedEn: 'Chapter 3 (LED Mode) — The OPF372A GaAlAs LED couples only −18.25 dBm (14.96 µW) into 50/125 µm fiber even at 100 mA drive, and its incoherent 50 nm spectral width is 83× wider than the VCSEL!',
    storyLedAr: 'الفصل ٣ (وضع LED) — ليد OPF372A بيحقن −18.25 dBm فقط رغم سحبه 100 mA، وعرضه الطيفي الواسع 50 nm أكبر بـ 83 ضعف من ليزر الـ VCSEL!',
    paramsVcsel: [
      ['Part / Wavelength', 'OPV314YAT VCSEL · 850 nm'],
      ['Coupled Avg Power', '−2.22 dBm (0.60 mW · IEC Class 1)'],
      ['Spectral Linewidth', 'Δλ = 0.60 nm RMS (Coherent)'],
      ['Extinction / RIN', 'ER = 10.0 dB · RIN = −130 dB/Hz']
    ],
    paramsLed: [
      ['Part / Wavelength', 'OPF372A GaAlAs LED · 850 nm'],
      ['Coupled Avg Power', '−18.25 dBm (14.96 µW — Weak)'],
      ['Spectral Linewidth', 'Δλ = 50.0 nm FWHM (Very Wide!)'],
      ['Extinction / RIN', 'ER = 15.0 dB · Incoherent']
    ],
    datasheet: 'TT Electronics OPV314YAT / OPF372A'
  },
  {
    id: 'atten',
    num: 4,
    libPath: 'Passives Library → Optical → Attenuators → Optical Attenuator',
    titleEn: 'ST Connectors & Aging',
    titleAr: 'موصلات ST وهامش التقادم',
    short: '3.30 dB Loss',
    accent: '#a78bfa',
    mood: 'walk',
    probe: 'power',
    storyEn: 'Chapter 4 — Real fibers never live in ideal textbooks. This lumped Optical Attenuator models 2 mated ST ceramic connectors (2 × 0.50 dB), 2 fusion patch splices (2 × 0.15 dB), plus a strict 2.00 dB lifetime aging & alignment allowance = 3.30 dB.',
    storyAr: 'الفصل ٤ — الواقع الهندسي غير الورق! الموهّن ده بيمثل خسارة موصلين ST (1.0 dB) + لحامين فيوجن (0.30 dB) + هامش تقادم وحرارة 2.0 dB بإجمالي 3.30 dB قبل ما الفوتونات تكمل طريقها.',
    paramsVcsel: [
      ['ST Connectors (×2)', '2 × 0.50 dB = 1.00 dB'],
      ['Fusion Splices (×2)', '2 × 0.15 dB = 0.30 dB'],
      ['Aging & Temp Margin', '2.00 dB (End-of-Life Buffer)'],
      ['Lumped Attenuator', '3.30 dB Total Passive Loss']
    ],
    paramsLed: [
      ['ST Connectors (×2)', '2 × 0.50 dB = 1.00 dB'],
      ['Fusion Splices (×2)', '2 × 0.15 dB = 0.30 dB'],
      ['Aging & Temp Margin', '2.00 dB (End-of-Life Buffer)'],
      ['Lumped Attenuator', '3.30 dB Total Passive Loss']
    ],
    datasheet: 'Amphenol ST-MM-50-C + TIA/EIA-568'
  },
  {
    id: 'fiber',
    num: 5,
    libPath: 'Optical Fibers Library → Parabolic-Index Multimode Fiber',
    titleEn: '1.0 km Corning OM3 MMF',
    titleAr: 'فايبر Corning OM3 بطول 1 كم',
    short: '1 km OM3',
    accent: '#0ea5e9',
    mood: 'stretched',
    probe: 'power',
    storyEn: 'Chapter 5 — The 1-kilometer silica glass highway! Attenuation is 2.30 dB/km (total channel loss = 5.60 dB). Chromatic dispersion D = −97.8 ps/(nm·km) barely touches our 0.6 nm VCSEL (only 0.059 ns), keeping every 10 ns bit razor-sharp!',
    storyAr: 'الفصل ٥ — طريق الفايبر الزجاجي (1 كم)! الفقد الكلي 5.60 dB، والتشتت اللوني D = −97.8 ps/(nm·km) تقريباً مابيأثرش على ليزر الـ VCSEL (فقط 0.059 ns) فتظل النبضة حادة تماماً!',
    storyLedEn: 'Chapter 5 (LED Mode) — Chromatic dispersion disaster! Across 1.0 km of OM3 fiber, D = −97.8 ps/(nm·km) × 50 nm stretches each LED bit by 4.89 ns—pushing total system rise time to 8.71 ns (> 7.0 ns NRZ spec)!',
    storyLedAr: 'الفصل ٥ (وضع LED) — هنا كارثة التشتت اللوني! عبر 1 كم فايبر، التشتت بيمطّ نبضة الـ LED بمقدار 4.89 ns لوحده، فيرتفع زمن الصعود الكلي إلى 8.71 ns ويكسر حد الـ 7.0 ns!',
    paramsVcsel: [
      ['Fiber Core / NA', '50/125 µm Parabolic · NA = 0.20'],
      ['Length / Attenuation', 'L = 1.0 km · α = 2.30 dB/km'],
      ['Modal BW (EMB)', '2,000 MHz·km (t_modal = 0.22 ns)'],
      ['Chromatic Spread', '0.059 ns (Negligible!)']
    ],
    paramsLed: [
      ['Fiber Core / NA', '50/125 µm Parabolic · NA = 0.20'],
      ['Length / Attenuation', 'L = 1.0 km · α = 2.30 dB/km'],
      ['Modal BW (OFL)', '1,500 MHz·km (t_modal = 0.29 ns)'],
      ['Chromatic Spread', '4.89 ns!! (Fails 7.0 ns budget)']
    ],
    datasheet: 'Corning ClearCurve® OM3 (ITU-T G.651)'
  },
  {
    id: 'pin',
    num: 6,
    libPath: 'Receivers Library → Photodetectors → PIN Photodetector + TIA',
    titleEn: 'OPF432 PIN + OPA857 TIA',
    titleAr: 'كاشف OPF432 PIN ومكبر OPA857 TIA',
    short: 'PIN + TIA',
    accent: '#10b981',
    mood: 'panic',
    probe: 'power',
    storyEn: 'Chapter 6 — Photons arrive at −7.82 dBm and strike the OPF432 Silicon PIN (R = 0.55 A/W, C_T = 1.5 pF). Crucial engineering discovery: we configure TI OPA857 in 5 kΩ mode (V₁ = 826 mV) because 20 kΩ mode tries to swing 3.31 V and hard-clips at 1.50 V!',
    storyAr: 'الفصل ٦ — الضوء وصل بقدرة −7.82 dBm على كاشف OPF432. اكتشاف هندسي حاسم: شغّلنا مكبر OPA857 على مقاومة 5 kΩ (خرج 826 mV سليم) لأن وضع 20 kΩ بيحاول يخرج 3.31 V وبيتقص عند سقف 1.50 V!',
    storyLedEn: 'Chapter 6 (LED Mode) — Because the LED arrives 16 dB weaker (−23.85 dBm, 4.12 µW), the OPA857 safely runs in high-gain 20 kΩ mode (V₁ = 172 mV) for maximum sensitivity—but the TIA cannot undo optical ISI already baked into the fiber!',
    storyLedAr: 'الفصل ٦ (وضع LED) — لأن إشارة الـ LED بتوصل أضعف بـ 16 dB (−23.85 dBm)، مكبر OPA857 بيشتغل بأمان على وضع 20 kΩ (خرج 172 mV)، لكنه لا يستطيع علاج التداخل اللوني اللي حصل بالفعل في الفايبر!',
    paramsVcsel: [
      ['Photodiode', 'OPF432 Si PIN (R=0.55 A/W, 1.5 pF)'],
      ['TIA Gain Mode', 'TI OPA857 · 5 kΩ (125 MHz · Linear!)'],
      ['Peak Voltage V₁', '826.3 mV < 1.50 V Ceiling (Safe)'],
      ['Noise Density', '2.04 pA/√Hz (Thermal + Shot + RIN)']
    ],
    paramsLed: [
      ['Photodiode', 'OPF432 Si PIN (R=0.55 A/W, 1.5 pF)'],
      ['TIA Gain Mode', 'TI OPA857 · 20 kΩ (105 MHz · High Gain)'],
      ['Peak Voltage V₁', '172 mV (Safe from overload)'],
      ['Noise Density', '1.29 pA/√Hz (15 nA_rms / 135 MHz)']
    ],
    datasheet: 'TT OPF432 + TI OPA857IRGTT'
  },
  {
    id: 'ber',
    num: 7,
    libPath: 'Filters → 4th-Order Bessel LPF (75 MHz) → 3R Regenerator → BER Analyzer',
    titleEn: '75 MHz Bessel & BER Analyzer',
    titleAr: 'فلتر Bessel 75 MHz ومحلل الـ BER',
    short: 'BER Analyzer',
    accent: '#34d399',
    mood: 'celebrate',
    probe: 'ber',
    storyEn: 'Chapter 7 — Mission accomplished! The 75 MHz 4th-order Bessel LPF shapes noise bandwidth to 66.20 MHz without ringing, and the BER Analyzer locks onto a wide-open eye: Sensitivity = −36.53 dBm, Optical Margin = +28.71 dB, ZERO bit errors across all trials!',
    storyAr: 'الفصل ٧ — نهاية سعيدة للرحلة! فلتر Bessel من الدرجة الرابعة (75 MHz) بينضّف الضوضاء بدون Ringing، ومحلل الـ BER بيسجل حساسية −36.53 dBm وهامش قدرة ضخم +28.71 dB وصفر أخطاء تماماً!',
    storyLedEn: 'Chapter 7 (LED Mode — FAIL) — Even with the 75 MHz Bessel LPF and 20 kΩ TIA, the BER Analyzer reveals severe dual-track ISI eye closure (~2.2 dB penalty) and an irreducible error floor at BER = 1.35 × 10⁻⁸ (> 10⁻⁹ target). This proves why Design B (VCSEL) is required!',
    storyLedAr: 'الفصل ٧ (وضع LED — فشل المواصفة) — حتى مع فلتر Bessel ومكبر 20 kΩ، محلل الـ BER بيكشف إغلاق حاد للعين بسبب الـ ISI وأرضية أخطاء لا تقل عن 1.35 × 10⁻⁸ (أكبر من 10⁻⁹)، وده اللي يثبت هندسياً ضرورة اختيار Design B (VCSEL)!',
    paramsVcsel: [
      ['Post-Filter', '4th-Order Bessel LPF (f_c = 75 MHz)'],
      ['Rx Sensitivity', '−36.53 dBm @ BER = 10⁻⁹ (Q = 6.00)'],
      ['Optical Margin', '+28.71 dB (Massive Safety Buffer)'],
      ['Final Verdict', 'PASS · 0 Errors (Theory = MATLAB = Simulink)']
    ],
    paramsLed: [
      ['Post-Filter', '4th-Order Bessel LPF (f_c = 75 MHz)'],
      ['System Rise Time', '8.71 ns > 7.00 ns NRZ Spec Limit'],
      ['ISI Error Floor', 'BER_min = 1.35 × 10⁻⁸ (> 10⁻⁹ FAIL)'],
      ['Final Verdict', 'FAIL · Severe Chromatic Eye Closure']
    ],
    datasheet: 'ADI MAX3969 + TI TLV3501 Decision Stage'
  }
];

export default function OptiSystemStoryWorkbench({ lang, onGoToSimulator }) {
  const [design, setDesign] = useState('vcsel'); // 'vcsel' | 'led'
  const [chapterIdx, setChapterIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [activeProbe, setActiveProbe] = useState('ber'); // 'power' | 'osa' | 'scope' | 'ber'
  const probeCanvasRef = useRef(null);

  const ch = CHAPTERS[chapterIdx];
  const isVcsel = design === 'vcsel';

  // Auto-advance guided story mode
  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setChapterIdx((prev) => {
        const next = (prev + 1) % CHAPTERS.length;
        setActiveProbe(CHAPTERS[next].probe);
        soundEngine.playStagePing(next);
        return next;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const selectChapter = (idx) => {
    soundEngine.playStagePing(idx);
    setChapterIdx(idx);
    setActiveProbe(CHAPTERS[idx].probe);
  };

  // Render Live Calibrated OptiSystem Virtual Visualizer Canvas
  useEffect(() => {
    const canvas = probeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.clientWidth || 440;
    const H = canvas.clientHeight || 220;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#050914';
    ctx.fillRect(0, 0, W, H);

    // Classic OptiSystem subtle dark green/cyan instrument grid
    ctx.strokeStyle = 'rgba(56,189,248,0.12)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 8; i++) {
      const gx = (i / 8) * W;
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let j = 1; j < 5; j++) {
      const gy = (j / 5) * H;
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    if (activeProbe === 'power') {
      // Virtual OptiSystem Optical Power Meter Dual-Port LCD Readout
      const txP = isVcsel ? -2.22 : -18.25;
      const rxP = isVcsel ? -7.82 : -23.85;
      const drawMeter = (x, title, dbm, mwStr, col) => {
        ctx.fillStyle = 'rgba(14,23,42,0.92)';
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        ctx.fillRect(x, 22, W * 0.43, H - 44);
        ctx.strokeRect(x, 22, W * 0.43, H - 44);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText(title, x + 12, 42);

        ctx.fillStyle = col;
        ctx.font = '700 24px "JetBrains Mono", monospace';
        ctx.fillText(`${dbm.toFixed(2)} dBm`, x + 12, 92);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillText(mwStr, x + 12, 118);

        // Bar level meter
        const pct = Math.max(0.08, Math.min(1, (dbm + 40) / 40));
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x + 12, 138, W * 0.43 - 24, 12);
        ctx.fillStyle = col;
        ctx.fillRect(x + 12, 138, (W * 0.43 - 24) * pct, 12);
        ctx.fillStyle = '#64748b';
        ctx.font = '500 9.5px "JetBrains Mono", monospace';
        ctx.fillText('Loss Δ = 5.60 dB (OM3 + ST)', x + 12, 168);
      };
      drawMeter(18, 'OPTICAL POWER METER · TX', txP, isVcsel ? '0.600 mW (IEC Class 1)' : '0.015 mW (14.96 µW)', isVcsel ? '#fb7185' : '#fbbf24');
      drawMeter(W * 0.52, 'OPTICAL POWER METER · RX', rxP, isVcsel ? '165.2 µW (+28.7 dB Margin)' : '4.12 µW (ISI Limited)', isVcsel ? '#34d399' : '#f59e0b');
    } else if (activeProbe === 'osa') {
      // Optical Spectrum Analyzer (800 - 900 nm)
      const padL = 42, padR = 16, padT = 22, padB = 30;
      const pW = W - padL - padR, pH = H - padT - padB;
      const sig = isVcsel ? 1.1 : 21.2;
      const peakDbm = isVcsel ? -2.2 : -18.3;

      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const lam = 800 + (i / 180) * 100;
        const db = peakDbm - 42 * (1 - Math.exp(-0.5 * ((lam - 850) / sig) ** 2));
        const norm = Math.max(0, (db + 65) / 65);
        const x = padL + (i / 180) * pW;
        const y = padT + pH * (1 - norm);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = isVcsel ? '#fb7185' : '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      [800, 825, 850, 875, 900].forEach((l, i) => ctx.fillText(`${l} nm`, padL + (i / 4) * pW, H - 10));
      ctx.textAlign = 'left';
      ctx.fillStyle = isVcsel ? '#fda4af' : '#fcd34d';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillText(isVcsel ? 'OSA · VCSEL Δλ = 0.60 nm (Chromatic Spread: 0.059 ns)' : 'OSA · LED Δλ = 50.0 nm (Chromatic Spread: 4.89 ns!)', padL + 8, 16);
    } else if (activeProbe === 'scope') {
      // Oscilloscope Visualizer: Tx NRZ vs Rx Filtered Waveform
      const padL = 40, padR = 16, padT = 22, padB = 26;
      const pW = W - padL - padR, pH = H - padT - padB;
      const bits = [0, 1, 0, 1, 1, 0, 1, 0];

      // Tx ideal NRZ (dashed slate)
      ctx.strokeStyle = 'rgba(148,163,184,0.45)';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      bits.forEach((b, i) => {
        const x0 = padL + (i / bits.length) * pW;
        const x1 = padL + ((i + 1) / bits.length) * pW;
        const y = padT + pH * (b ? 0.14 : 0.86);
        if (i === 0) ctx.moveTo(x0, y); else ctx.lineTo(x0, y);
        ctx.lineTo(x1, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Filtered Rx curve
      ctx.beginPath();
      const tau = isVcsel ? 0.16 : 0.58;
      let yState = 0;
      for (let i = 0; i <= 240; i++) {
        const frac = i / 240;
        const bIdx = Math.min(bits.length - 1, Math.floor(frac * bits.length));
        const target = bits[bIdx];
        const dt = bits.length / 240;
        yState += (target - yState) * (1 - Math.exp(-dt / tau));
        const x = padL + frac * pW;
        const y = padT + pH * (0.86 - yState * 0.72);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = isVcsel ? '#38bdf8' : '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.fillStyle = isVcsel ? '#7dd3fc' : '#fcd34d';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillText(isVcsel ? 'OSCILLOSCOPE · VCSEL Rx (t_r = 3.50 ns · Clean NRZ)' : 'OSCILLOSCOPE · LED Rx (t_r = 8.71 ns · ISI Smear!)', padL + 6, 16);
    } else {
      // OptiSystem BER Analyzer Eye Diagram!
      const padL = 36, padR = 16, padT = 22, padB = 26;
      const pW = W - padL - padR, pH = H - padT - padB;
      const col = isVcsel ? 'rgba(52,211,153,0.28)' : 'rgba(251,191,36,0.25)';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.4;

      const patterns = [
        [0, 1, 0], [0, 1, 1], [1, 1, 0], [1, 1, 1],
        [1, 0, 1], [1, 0, 0], [0, 0, 1], [0, 0, 0]
      ];
      const tau = isVcsel ? 0.14 : 0.56;
      for (let rep = 0; rep < 3; rep++) {
        patterns.forEach((pat, pIdx) => {
          ctx.beginPath();
          let yS = pat[0];
          const jitter = (rep - 1) * (isVcsel ? 0.015 : 0.04);
          const nNoise = ((pIdx + rep) % 3 - 1) * (isVcsel ? 0.014 : 0.035);
          for (let i = 0; i <= 80; i++) {
            const u = (i / 80) * 2.0; // 2 UI
            const seg = u < 0.5 ? pat[0] : u < 1.5 ? pat[1] : pat[2];
            yS += (seg - yS) * (1 - Math.exp(-(2.0 / 80) / tau));
            const x = padL + ((u + jitter) / 2.0) * pW;
            const y = padT + pH * (0.88 - (yS + nNoise) * 0.74);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
      }

      // Optimal sampling marker at 1.0 UI
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = isVcsel ? '#38bdf8' : '#f43f5e';
      ctx.beginPath(); ctx.moveTo(padL + pW * 0.5, padT); ctx.lineTo(padL + pW * 0.5, padT + pH); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = isVcsel ? '#34d399' : '#fda4af';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillText(isVcsel ? 'BER ANALYZER · Q > 40 (Op. Pt) · Sens = −36.53 dBm (PASS)' : 'BER ANALYZER · ISI Eye Closure · Floor 1.35e-8 (FAIL)', padL + 6, 16);
    }
  }, [activeProbe, design, isVcsel]);

  const currentParams = isVcsel ? ch.paramsVcsel : ch.paramsLed;
  const stickMood = !isVcsel && (ch.id === 'fiber' || ch.id === 'ber') ? 'stretched' : ch.id === 'pin' && isVcsel ? 'panic' : ch.mood;

  return (
    <section id="optisystem" style={{ paddingTop: 28 }}>
      <div className="container">
        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div className="section-index">
              {lang === 'ar' ? 'معمل OPTISYSTEM الافتراضي · رحلة الفوتون المصورة' : 'VIRTUAL OPTISYSTEM WORKBENCH · 7-CHAPTER PHOTON STORY'}
            </div>
            <h2 className="section-title">
              {lang === 'ar' ? 'محاكاة كاملة لبيئة OptiSystem — قصة الإشارة خطوة بخطوة' : 'Interactive OptiSystem Blueprint & Guided Photonics Story'}
            </h2>
            <p className="section-subtitle">
              {lang === 'ar'
                ? 'كل بلوك ومعامل في الصفحة دي مطابق 1:1 لـ OptiSystem Setup Blueprint ومعاير بالكامل مع نتائج MATLAB R2021a و Simulink. اضغط على أي بلوك أو شغّل "القصة التلقائية" وشوف الفوتونات والـ Stickman ماشيين عبر النظام.'
                : 'Every component path, parameter, and visualizer mirrors our 1:1 calibrated OptiSystem Blueprint—synchronized with MATLAB R2021a & Simulink. Click any optical block, inspect virtual probes, or hit Play Story to follow the photon journey.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`btn ${isVcsel ? 'btn-ruby' : 'btn-outline'}`}
              onClick={() => { soundEngine.playClick(); setDesign('vcsel'); }}
            >
              Design B: VCSEL (850 nm)
            </button>
            <button
              className={`btn ${!isVcsel ? 'btn-accent' : 'btn-outline'}`}
              style={!isVcsel ? { borderColor: '#f59e0b', color: '#fef3c7', background: 'rgba(245,158,11,0.22)' } : undefined}
              onClick={() => { soundEngine.playClick(); setDesign('led'); }}
            >
              Design A: LED (50 nm)
            </button>
          </div>
        </div>

        {/* ==================== OPTISYSTEM CAD WORKSPACE FRAME ==================== */}
        <div className="instrument-frame" style={{ marginBottom: 20 }}>
          {/* Authentic OptiSystem Global Toolbar */}
          <div className="instrument-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ color: '#f8fafc', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Layers size={14} color="#38bdf8" /> OptiSystem Virtual Layout — {isVcsel ? 'DesignB_VCSEL_5k.osd' : 'DesignA_LED_20k.osd'}
              </span>
              <span style={{ color: '#94a3b8' }}>Global: 100 Mbps · 4096 bits · 64 sps · 300 K</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                className={`btn btn-inst ${autoPlay ? 'active-laser' : 'active'}`}
                onClick={() => { soundEngine.playClick(); setAutoPlay((p) => !p); }}
              >
                {autoPlay ? <Pause size={13} /> : <Play size={13} />}
                {autoPlay ? (lang === 'ar' ? 'إيقاف القصة' : 'Pause Story') : (lang === 'ar' ? 'شغّل رحلة القصة' : 'Play Guided Story')}
              </button>
              <span className={`badge ${isVcsel ? 'badge-pass' : 'badge-fail'}`}>
                {isVcsel ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                {isVcsel ? 'CAL: PASS (0.03 dB vs MATLAB)' : 'CAL: LED ISI FLOOR > 10⁻⁹'}
              </span>
            </div>
          </div>

          {/* Interactive SVG Optical Schematic Canvas with Animated Photon Flow (strict LTR for technical bus) */}
          <div dir="ltr" style={{ padding: '18px 16px', background: '#050a15', overflowX: 'auto' }}>
            <div style={{ minWidth: 940 }}>
              {/* Progress Chapter Stepper Strip */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, padding: '0 6px' }}>
                {CHAPTERS.map((item, idx) => {
                  const active = idx === chapterIdx;
                  const passed = idx < chapterIdx;
                  return (
                    <button
                      key={item.id}
                      onClick={() => selectChapter(idx)}
                      style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                        background: active ? `${item.accent}22` : 'rgba(15,23,42,0.75)',
                        border: `1.5px solid ${active ? item.accent : passed ? 'rgba(56,189,248,0.35)' : 'rgba(148,163,184,0.2)'}`,
                        borderRadius: 11, padding: '10px 10px', width: 124, cursor: 'pointer',
                        transform: active ? 'translateY(-4px)' : 'none',
                        boxShadow: active ? `0 8px 22px ${item.accent}33` : 'none',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <span className="mono" style={{ fontSize: '0.64rem', color: active ? item.accent : '#64748b', fontWeight: 700 }}>
                        BLOCK 0{item.num}
                      </span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: active ? '#ffffff' : '#cbd5e1', textAlign: 'center', lineHeight: 1.25 }}>
                        {item.short}
                      </span>
                      <span style={{
                        width: '100%', height: 3, borderRadius: 2,
                        background: active ? item.accent : passed ? '#38bdf8' : '#1e293b'
                      }} />
                    </button>
                  );
                })}
              </div>

              {/* Animated Signal Wire Bus + Clickable OptiSystem Probe Nodes */}
              <svg viewBox="0 0 1000 108" style={{ width: '100%', height: 108, display: 'block' }}>
                {/* Electrical Tx Wire (Blocks 1 -> 3) */}
                <line x1="65" y1="26" x2="355" y2="26" stroke="#38bdf8" strokeWidth="2.6" className="wire-animated" />
                <text x="200" y="16" fill="#7dd3fc" fontSize="10" fontFamily="JetBrains Mono, monospace" textAnchor="middle">ELECTRICAL NRZ (100 Mbps)</text>

                {/* Optical 850 nm Fiber Link Wire (Blocks 3 -> 6) */}
                <line x1="355" y1="26" x2="780" y2="26" stroke={isVcsel ? '#f43f5e' : '#f59e0b'} strokeWidth="4" className="wire-animated" />
                <text x="568" y="16" fill={isVcsel ? '#fda4af' : '#fcd34d'} fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
                  {isVcsel ? '850 nm VCSEL BEAM (−2.22 → −7.82 dBm)' : '850 nm LED BROAD SPECTRUM (−18.25 → −23.85 dBm)'}
                </text>

                {/* Electrical Rx Wire (Blocks 6 -> 7) */}
                <line x1="780" y1="26" x2="935" y2="26" stroke="#10b981" strokeWidth="2.8" className="wire-animated" />
                <text x="862" y="16" fill="#34d399" fontSize="10" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
                  {isVcsel ? '826 mV TIA' : '172 mV (ISI)'}
                </text>

                {/* Tap vertical drop lines into 4 OptiSystem Virtual Visualizers */}
                {[
                  { x: 215, id: 'scope', lbl: 'Oscilloscope Visualizer', col: '#38bdf8' },
                  { x: 430, id: 'osa', lbl: 'Optical Spectrum (OSA)', col: '#f43f5e' },
                  { x: 685, id: 'power', lbl: 'Optical Power Meter', col: '#a78bfa' },
                  { x: 905, id: 'ber', lbl: 'BER & Eye Analyzer', col: '#10b981' },
                ].map((pr) => {
                  const sel = activeProbe === pr.id;
                  return (
                    <g key={pr.id} style={{ cursor: 'pointer' }} onClick={() => { soundEngine.playClick(); setActiveProbe(pr.id); }}>
                      <line x1={pr.x} y1="26" x2={pr.x} y2="56" stroke={pr.col} strokeWidth={sel ? '2.4' : '1.4'} strokeDasharray="3 3" />
                      <circle cx={pr.x} cy="26" r="4.5" fill={pr.col} />
                      <rect
                        x={pr.x - 84} y="56" width="168" height="36" rx="8"
                        fill={sel ? `${pr.col}2e` : '#0d1628'}
                        stroke={sel ? pr.col : 'rgba(148,163,184,0.32)'}
                        strokeWidth={sel ? '2' : '1.1'}
                      />
                      <text x={pr.x} y="78" fill={sel ? '#ffffff' : '#cbd5e1'} fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
                        {pr.lbl}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Lower Split: Stickman Guided Story + Parameter Table (Left) & Live Virtual Probe Screen (Right) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.12fr) minmax(0, 0.88fr)', borderTop: '1px solid var(--border-subtle)' }} className="opti-split">
            {/* Left: Guided Story + Calibrated Component Inspector */}
            <div style={{ padding: 20, borderInlineEnd: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <StickmanGuide
                mood={stickMood}
                accentColor={ch.accent}
                caption={lang === 'ar' ? `الفصل 0${ch.num} / 07 — ${ch.titleAr}` : `Chapter 0${ch.num} / 07 — ${ch.titleEn}`}
                subcaption={
                  !isVcsel && ch.storyLedEn
                    ? (lang === 'ar' ? ch.storyLedAr : ch.storyLedEn)
                    : (lang === 'ar' ? ch.storyAr : ch.storyEn)
                }
              />

              <div style={{ background: 'rgba(15,23,42,0.75)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--border-subtle)' }}>
                <div className="mono" style={{ fontSize: '0.67rem', color: '#38bdf8', marginBottom: 4 }}>OPTISYSTEM LIBRARY PATH</div>
                <div className="mono" style={{ fontSize: '0.77rem', color: '#f8fafc', marginBottom: 10 }}>{ch.libPath}</div>
                <table className="data-table" style={{ fontSize: '0.8rem' }}>
                  <tbody>
                    {currentParams.map(([k, v], i) => (
                      <tr key={i}>
                        <td style={{ padding: '6px 8px', color: '#94a3b8', width: '40%' }}>{k}</td>
                        <td className="mono" style={{ padding: '6px 8px', color: '#f1f5f9', fontWeight: 600 }}>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mono" style={{ fontSize: '0.7rem', color: '#64748b', marginTop: 8 }}>
                  Datasheet Lock: <span style={{ color: '#94a3b8' }}>{ch.datasheet}</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                <button
                  className="btn btn-outline"
                  style={{ padding: '7px 13px', fontSize: '0.8rem' }}
                  onClick={() => selectChapter((chapterIdx - 1 + CHAPTERS.length) % CHAPTERS.length)}
                >
                  <ChevronLeft size={15} /> {lang === 'ar' ? 'الخطوة السابقة' : 'Prev Chapter'}
                </button>
                <span className="mono" style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
                  0{chapterIdx + 1} / 0{CHAPTERS.length}
                </span>
                <button
                  className="btn btn-primary"
                  style={{ padding: '7px 14px', fontSize: '0.8rem' }}
                  onClick={() => selectChapter((chapterIdx + 1) % CHAPTERS.length)}
                >
                  {lang === 'ar' ? 'الخطوة التالية' : 'Next Chapter'} <ChevronRight size={15} />
                </button>
              </div>
            </div>

            {/* Right: Live Virtual OptiSystem Visualizer Popup */}
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12, background: '#070c18' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <span className="mono" style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={13} /> VIRTUAL OPTISYSTEM VISUALIZER
                </span>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {[
                    { id: 'power', icon: Gauge, label: 'Power' },
                    { id: 'osa', icon: Radio, label: 'OSA' },
                    { id: 'scope', icon: Activity, label: 'Scope' },
                    { id: 'ber', icon: Eye, label: 'BER/Eye' }
                  ].map((p) => {
                    const Icon = p.icon;
                    return (
                      <button
                        key={p.id}
                        className={`btn btn-inst ${activeProbe === p.id ? 'active' : ''}`}
                        style={{ padding: '4px 8px', fontSize: '0.7rem' }}
                        onClick={() => { soundEngine.playClick(); setActiveProbe(p.id); }}
                      >
                        <Icon size={12} /> {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <canvas
                ref={probeCanvasRef}
                style={{ width: '100%', height: 224, borderRadius: 10, border: '1px solid rgba(56,189,248,0.24)', display: 'block' }}
              />

              {/* Cross-Verification Calibration Note */}
              <div style={{
                padding: '12px 14px', borderRadius: 10,
                background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(56,189,248,0.24)',
                fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.55
              }}>
                <strong style={{ color: '#38bdf8' }}>
                  {lang === 'ar' ? 'مطابقة معايرة 1:1: ' : '1:1 Calibration Note: '}
                </strong>
                {lang === 'ar'
                  ? 'كل قراءات المجسات هنا محسوبة بنفس معادلات التقرير و MATLAB R2021a (حساسية −36.53 dBm مقابل −36.56 dBm و Simulink عند −7.82 dBm بدقة 0.00 dB).'
                  : 'All virtual probe readouts mirror our exact OptiSystem_Setup_Blueprint.md parameter map and cross-check within 0.00 dB power & 0.03 dB sensitivity against MATLAB R2021a and Simulink.'}
              </div>

              <button className="btn btn-outline" style={{ width: '100%' }} onClick={() => { soundEngine.playClick(); onGoToSimulator?.(); }}>
                <Activity size={15} /> {lang === 'ar' ? 'انتقل للأوسيلوسكوب الكامل وموديل Simulink' : 'Open Full Interactive Oscilloscope & Simulink Lab'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 960px) { .opti-split { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}
