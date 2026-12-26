import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, Activity, Eye, Radio, Gauge, Layers, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

/**
 * Authentic IEEE / OptiSystem CAD Schematic Component Symbols
 */
function CadBlockSymbol({ id, color }) {
  return (
    <svg viewBox="0 0 64 34" width="64" height="34" style={{ display: 'block' }}>
      {id === 'prbs' && (
        <polyline points="6,25 14,25 14,9 24,9 24,25 32,25 32,9 46,9 46,25 58,25" fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
      )}
      {id === 'nrz' && (
        <>
          <polygon points="16,6 44,17 16,28" fill="none" stroke={color} strokeWidth="2" />
          <line x1="6" y1="17" x2="16" y2="17" stroke={color} strokeWidth="2" />
          <line x1="44" y1="17" x2="58" y2="17" stroke={color} strokeWidth="2" />
          <circle cx="48" cy="17" r="2.2" fill={color} />
        </>
      )}
      {id === 'source' && (
        <>
          <line x1="8" y1="19" x2="22" y2="19" stroke={color} strokeWidth="2" />
          <polygon points="22,11 36,19 22,27" fill="none" stroke={color} strokeWidth="2" />
          <line x1="36" y1="11" x2="36" y2="27" stroke={color} strokeWidth="2.2" />
          <line x1="36" y1="19" x2="56" y2="19" stroke={color} strokeWidth="2" />
          {/* Optical emission arrows */}
          <line x1="32" y1="10" x2="42" y2="4" stroke={color} strokeWidth="1.7" />
          <line x1="40" y1="11" x2="50" y2="5" stroke={color} strokeWidth="1.7" />
        </>
      )}
      {id === 'atten' && (
        <>
          <line x1="6" y1="17" x2="16" y2="17" stroke={color} strokeWidth="2" />
          <rect x="16" y="9" width="32" height="16" rx="3" fill="none" stroke={color} strokeWidth="2" />
          <line x1="48" y1="17" x2="58" y2="17" stroke={color} strokeWidth="2" />
          <line x1="20" y1="29" x2="44" y2="5" stroke={color} strokeWidth="1.8" />
          <polyline points="39,5 44,5 44,10" fill="none" stroke={color} strokeWidth="1.8" />
        </>
      )}
      {id === 'fiber' && (
        <>
          <line x1="4" y1="24" x2="18" y2="24" stroke={color} strokeWidth="2" />
          <circle cx="26" cy="16" r="10" fill="none" stroke={color} strokeWidth="1.9" />
          <circle cx="32" cy="16" r="10" fill="none" stroke={color} strokeWidth="1.9" opacity="0.85" />
          <circle cx="38" cy="16" r="10" fill="none" stroke={color} strokeWidth="1.9" opacity="0.7" />
          <line x1="46" y1="24" x2="60" y2="24" stroke={color} strokeWidth="2" />
        </>
      )}
      {id === 'pin' && (
        <>
          {/* Photodiode + Op-Amp TIA */}
          <polygon points="14,12 24,18 14,24" fill="none" stroke={color} strokeWidth="1.8" />
          <line x1="24" y1="12" x2="24" y2="24" stroke={color} strokeWidth="1.8" />
          <line x1="12" y1="4" x2="18" y2="10" stroke="#fb7185" strokeWidth="1.6" />
          <line x1="19" y1="4" x2="25" y2="10" stroke="#fb7185" strokeWidth="1.6" />
          <line x1="24" y1="18" x2="34" y2="18" stroke={color} strokeWidth="1.8" />
          <polygon points="34,10 52,18 34,26" fill="none" stroke={color} strokeWidth="1.8" />
          <path d="M30,18 L30,6 L55,6 L55,18" fill="none" stroke={color} strokeWidth="1.3" strokeDasharray="3 2" />
        </>
      )}
      {id === 'ber' && (
        <>
          <rect x="8" y="6" width="48" height="22" rx="3" fill="none" stroke={color} strokeWidth="1.8" />
          <path d="M12,23 C22,23 24,11 32,11 C40,11 42,23 52,23" fill="none" stroke={color} strokeWidth="1.8" />
          <path d="M12,11 C22,11 24,23 32,23 C40,23 42,11 52,11" fill="none" stroke={color} strokeWidth="1.8" opacity="0.7" />
        </>
      )}
    </svg>
  );
}

const CHAPTERS = [
  {
    id: 'prbs',
    num: 1,
    libPath: 'Transmitters Library > Bit Sequence Generators > PRBS Generator',
    titleEn: 'PRBS-11 Bit Generator',
    titleAr: 'مولّد تتابع البتات PRBS-11',
    short: 'PRBS-11',
    accent: '#38bdf8',
    mood: 'walk',
    probe: 'scope',
    storyEn: 'Chapter 1: Digital test traffic starts here. Global layout is configured to 100 Mbps, 4,096 bits (PRBS-11), and 64 samples/bit so 90 ps laser edges are resolved cleanly.',
    storyAr: 'الفصل 1: تبدأ الرحلة ببيانات اختبار رقمية. تم ضبط الـ Global Layout على سرعة 100 Mbps وطول تتابع 4,096 بت (PRBS-11) بدقة 64 عينة لكل بت لتمثيل حواف الليزر السريعة بدقة.',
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
    datasheet: 'IEEE 802.3 Standard OOK-NRZ Test Pattern'
  },
  {
    id: 'nrz',
    num: 2,
    libPath: 'Transmitters Library > Pulse Generators > Electrical > NRZ Pulse Generator',
    titleEn: 'NRZ Driver & Pre-Bias',
    titleAr: 'دائرة قيادة NRZ والتيار المسبق',
    short: 'NRZ Driver',
    accent: '#60a5fa',
    mood: 'laser',
    probe: 'scope',
    storyEn: 'Chapter 2: Binary data drives high-speed current pulses. Microchip SY88922V keeps the VCSEL pre-biased at 3.2 mA (above the 3.0 mA max threshold) with a 7.6 mA modulation swing and 0.15 ns rise time.',
    storyAr: 'الفصل 2: تتحول البتات إلى نبضات تيار سريعة. يحافظ درايفر SY88922V على تيار مسبق 3.2 mA أعلى من عتبة الليزر (3.0 mA) لمنع تأخر التشغيل وبزمن صعود 0.15 ns.',
    storyLedEn: 'Chapter 2 (LED Mode): ADI MAX3967A switches 100 mA peak drive current into the OPF372A LED, consuming 224.4 mW at the transmitter with a slower 6.0 ns unpeaked rise time.',
    storyLedAr: 'الفصل 2 (وضع LED): يدفع درايفر MAX3967A تياراً عالياً يصل إلى 100 mA، مما يرفع استهلاك المرسل إلى 224.4 mW مع زمن صعود أبطأ يبلغ 6.0 ns.',
    paramsVcsel: [
      ['Driver IC', 'Microchip SY88922V (2.5 Gbps)'],
      ['Bias / Mod Current', 'I_bias = 3.2 mA · I_mod = 7.6 mA'],
      ['Rise / Fall Time', '0.015 bit (0.15 ns combined)'],
      ['Tx Electrical Power', '108.9 mW (Low Dissipation)']
    ],
    paramsLed: [
      ['Driver IC', 'Analog Devices MAX3967A (270 Mbps)'],
      ['Peak Drive Current', 'I_peak = 100 mA'],
      ['Rise / Fall Time', '0.60 bit (6.0 ns unpeaked)'],
      ['Tx Electrical Power', '224.4 mW (+106% vs VCSEL)']
    ],
    datasheet: 'SY88922V (B) / MAX3967A (A)'
  },
  {
    id: 'source',
    num: 3,
    libPath: 'Transmitters Library > Optical Sources > VCSEL Laser / LED',
    titleEn: '850 nm Optical Source',
    titleAr: 'المصدر الضوئي 850 nm',
    short: '850 nm Tx',
    accent: '#f43f5e',
    mood: 'laser',
    probe: 'osa',
    storyEn: 'Chapter 3: Electrical pulses convert to 850 nm photons. OPV314YAT VCSEL couples -2.22 dBm (0.60 mW, IEC Class 1 eye-safe) with a narrow 0.60 nm spectral linewidth.',
    storyAr: 'الفصل 3: تتحول النبضات الكهربية إلى فوتونات عند 850 nm. يحقن ليزر OPV314YAT قدرة −2.22 dBm داخل قلب الفايبر بعرض طيفي ضيق يبلغ 0.60 nm وأمان بصري Class 1.',
    storyLedEn: 'Chapter 3 (LED Mode): The OPF372A GaAlAs LED couples only -18.25 dBm (14.96 uW) into 50/125 um fiber even at 100 mA drive, with an incoherent 50 nm spectrum that is 83x wider than the VCSEL.',
    storyLedAr: 'الفصل 3 (وضع LED): يحقن ليد OPF372A قدرة −18.25 dBm فقط رغم تيار 100 mA، وبعرض طيفي واسع يبلغ 50 nm (أعرض بـ 83 ضعفاً من الـ VCSEL).',
    paramsVcsel: [
      ['Part / Wavelength', 'OPV314YAT VCSEL · 850 nm'],
      ['Coupled Avg Power', '−2.22 dBm (0.60 mW · IEC Class 1)'],
      ['Spectral Linewidth', 'Δλ = 0.60 nm RMS (Coherent)'],
      ['Extinction / RIN', 'ER = 10.0 dB · RIN = −130 dB/Hz']
    ],
    paramsLed: [
      ['Part / Wavelength', 'OPF372A GaAlAs LED · 850 nm'],
      ['Coupled Avg Power', '−18.25 dBm (14.96 µW)'],
      ['Spectral Linewidth', 'Δλ = 50.0 nm FWHM (Broadband)'],
      ['Extinction / RIN', 'ER = 15.0 dB · Incoherent']
    ],
    datasheet: 'TT Electronics OPV314YAT / OPF372A'
  },
  {
    id: 'atten',
    num: 4,
    libPath: 'Passives Library > Optical > Attenuators > Optical Attenuator',
    titleEn: 'ST Connectors & Aging',
    titleAr: 'موصلات ST وهامش التقادم',
    short: '3.30 dB Loss',
    accent: '#a78bfa',
    mood: 'walk',
    probe: 'power',
    storyEn: 'Chapter 4: This lumped Optical Attenuator budgets real-world passive losses: two ST ceramic connectors (1.00 dB), two fusion patch splices (0.30 dB), and a 2.00 dB aging/alignment margin totaling 3.30 dB.',
    storyAr: 'الفصل 4: يمثل هذا الموهّن الفقد الواقعي خارج الفايبر: موصلين ST (1.00 dB) ولحامين فيوجن (0.30 dB) وهامش تقادم وحرارة 2.00 dB بإجمالي 3.30 dB.',
    paramsVcsel: [
      ['ST Connectors (x2)', '2 x 0.50 dB = 1.00 dB'],
      ['Fusion Splices (x2)', '2 x 0.15 dB = 0.30 dB'],
      ['Aging & Temp Margin', '2.00 dB (End-of-Life Buffer)'],
      ['Lumped Attenuator', '3.30 dB Total Passive Loss']
    ],
    paramsLed: [
      ['ST Connectors (x2)', '2 x 0.50 dB = 1.00 dB'],
      ['Fusion Splices (x2)', '2 x 0.15 dB = 0.30 dB'],
      ['Aging & Temp Margin', '2.00 dB (End-of-Life Buffer)'],
      ['Lumped Attenuator', '3.30 dB Total Passive Loss']
    ],
    datasheet: 'Amphenol ST-MM-50-C / TIA/EIA-568'
  },
  {
    id: 'fiber',
    num: 5,
    libPath: 'Optical Fibers Library > Parabolic-Index Multimode Fiber',
    titleEn: 'Corning OM3 Graded-Index MMF',
    titleAr: 'فايبر Corning OM3 متدرج المعامل',
    short: 'OM3 Fiber',
    accent: '#0ea5e9',
    mood: 'walk',
    probe: 'power',
    storyEn: 'Chapter 5: Across 1.0 km of Corning ClearCurve OM3 (2.30 dB/km, EMB 2,000 MHz*km), chromatic dispersion D = -97.8 ps/(nm*km) adds only 0.059 ns to the narrow 0.60 nm VCSEL pulse.',
    storyAr: 'الفصل 5: عبر 1.0 كم من فايبر Corning OM3 (فقد 2.30 dB/km)، يضيف التشتت اللوني D = −97.8 ps/(nm·km) مقدار 0.059 ns فقط لنبضة الـ VCSEL الضيقة فتظل داخل نافذة البت.',
    storyLedEn: 'Chapter 5 (LED Mode): Across 1.0 km of OM3 fiber, D = -97.8 ps/(nm*km) multiplied by 50 nm spreads each LED pulse by 4.89 ns, raising system rise time to 8.71 ns and violating the 7.0 ns NRZ specification.',
    storyLedAr: 'الفصل 5 (وضع LED): عبر 1.0 كم من الفايبر، يسبب العرض الطيفي 50 nm تشتتاً لونياً يبلغ 4.89 ns وحده، مما يرفع زمن الصعود الكلي إلى 8.71 ns ويتجاوز حد 7.0 ns المسموح.',
    paramsVcsel: [
      ['Fiber Core / NA', '50/125 µm Parabolic · NA = 0.20'],
      ['Attenuation @ 850 nm', 'α = 2.30 dB/km'],
      ['Modal BW (EMB)', '2,000 MHz·km (t_modal = 0.22 ns/km)'],
      ['Chromatic Spread', '0.059 ns/km (Negligible)']
    ],
    paramsLed: [
      ['Fiber Core / NA', '50/125 µm Parabolic · NA = 0.20'],
      ['Attenuation @ 850 nm', 'α = 2.30 dB/km'],
      ['Modal BW (OFL)', '1,500 MHz·km (t_modal = 0.29 ns/km)'],
      ['Chromatic Spread', '4.89 ns/km (Exceeds 7.0 ns budget)']
    ],
    datasheet: 'Corning ClearCurve OM3 (ITU-T G.651)'
  },
  {
    id: 'pin',
    num: 6,
    libPath: 'Receivers Library > Photodetectors > PIN Photodetector + TIA',
    titleEn: 'OPF432 PIN + OPA857 TIA',
    titleAr: 'كاشف OPF432 PIN ومكبر OPA857 TIA',
    short: 'PIN + TIA',
    accent: '#10b981',
    mood: 'overload',
    probe: 'power',
    storyEn: 'Chapter 6: Received light at -7.82 dBm strikes the OPF432 Si PIN (R = 0.55 A/W, C_T = 1.5 pF). Selecting 5 kOhm mode on the TI OPA857 keeps peak swing linear at 826 mV, whereas 20 kOhm clips at the 1.50 V ceiling.',
    storyAr: 'الفصل 6: تصل الإشارة بقدرة −7.82 dBm إلى كاشف OPF432 (سعة 1.5 pF). اختيار وضع 5 kΩ في مكبر OPA857 يبقي الخرج خطياً عند 826 mV، بينما يتشبع وضع 20 kΩ عند سقف 1.50 V.',
    storyLedEn: 'Chapter 6 (LED Mode): Because the LED arrives 16 dB weaker (-23.85 dBm, 4.12 uW), the OPA857 operates safely in high-gain 20 kOhm mode (V_1 = 172 mV), though the TIA cannot recover optical ISI incurred in the fiber.',
    storyLedAr: 'الفصل 6 (وضع LED): لأن إشارة الـ LED تصل أضعف بـ 16 dB (−23.85 dBm)، يعمل مكبر OPA857 بأمان على وضع 20 kΩ (خرج 172 mV)، لكنه لا يعوض التداخل اللوني الناتج داخل الفايبر.',
    paramsVcsel: [
      ['Photodiode', 'OPF432 Si PIN (R=0.55 A/W, 1.5 pF)'],
      ['TIA Gain Mode', 'TI OPA857 · 5 kΩ (125 MHz Linear)'],
      ['Peak Voltage V_1', '826.3 mV < 1.50 V Ceiling'],
      ['Noise Density', '2.04 pA/√Hz (Thermal + Shot + RIN)']
    ],
    paramsLed: [
      ['Photodiode', 'OPF432 Si PIN (R=0.55 A/W, 1.5 pF)'],
      ['TIA Gain Mode', 'TI OPA857 · 20 kΩ (105 MHz High Gain)'],
      ['Peak Voltage V_1', '172 mV (Linear, No Overload)'],
      ['Noise Density', '1.29 pA/√Hz (15 nA_rms / 135 MHz)']
    ],
    datasheet: 'TT OPF432 + TI OPA857IRGTT'
  },
  {
    id: 'ber',
    num: 7,
    libPath: 'Filters > 4th-Order Bessel LPF (75 MHz) > 3R Regenerator > BER Analyzer',
    titleEn: '75 MHz Bessel & BER Analyzer',
    titleAr: 'فلتر Bessel 75 MHz ومحلل الـ BER',
    short: 'BER Analyzer',
    accent: '#34d399',
    mood: 'pass',
    probe: 'ber',
    storyEn: 'Chapter 7: The 75 MHz 4th-order Bessel LPF limits noise bandwidth to 66.20 MHz without phase ringing. The BER Analyzer verifies -36.53 dBm sensitivity, +28.71 dB power margin, and zero bit errors.',
    storyAr: 'الفصل 7: يحدد فلتر Bessel (75 MHz) عرض نطاق الضوضاء عند 66.20 MHz بدون تشوه طور، ويسجل محلل الـ BER حساسية −36.53 dBm وهامش قدرة +28.71 dB وصفر أخطاء.',
    storyLedEn: 'Chapter 7 (LED Mode, FAIL): Even with the 75 MHz Bessel LPF and 20 kOhm TIA, chromatic ISI closes the eye by ~2.2 dB and creates an irreducible error floor at BER = 1.35e-8 (> 10^-9 target).',
    storyLedAr: 'الفصل 7 (وضع LED، فشل المواصفة): حتى مع فلتر Bessel ومكبر 20 kΩ، يغلق التداخل اللوني العين ويثبت أرضية أخطاء عند 1.35×10⁻⁸ (أعلى من حد 10⁻⁹ المطلوب).',
    paramsVcsel: [
      ['Post-Filter', '4th-Order Bessel LPF (f_c = 75 MHz)'],
      ['Rx Sensitivity', '−36.53 dBm @ BER = 10⁻⁹ (Q = 6.00)'],
      ['Optical Margin', '+28.71 dB'],
      ['Final Verdict', 'PASS · 0 Errors (Theory = MATLAB = Simulink)']
    ],
    paramsLed: [
      ['Post-Filter', '4th-Order Bessel LPF (f_c = 75 MHz)'],
      ['System Rise Time', '8.71 ns > 7.00 ns NRZ Spec Limit'],
      ['ISI Error Floor', 'BER_min = 1.35 x 10⁻⁸ (> 10⁻⁹ FAIL)'],
      ['Final Verdict', 'FAIL · Chromatic Eye Closure']
    ],
    datasheet: 'ADI MAX3969 + TI TLV3501 Decision Stage'
  }
];

export default function OptiSystemStoryWorkbench({ lang, onGoToSimulator, onDesignChange }) {
  const [design, setDesign] = useState('vcsel');
  const [fiberKm, setFiberKm] = useState(1.0);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [activeProbe, setActiveProbe] = useState('ber');
  const probeCanvasRef = useRef(null);

  const ch = CHAPTERS[chapterIdx];
  const isVcsel = design === 'vcsel';

  // Live calibrated power & chromatic spread for interactive OptiSystem fiber slider
  const txDbm = isVcsel ? -2.22 : -18.25;
  const totalLoss = 3.30 + 2.30 * fiberKm;
  const rxDbm = txDbm - totalLoss;
  const chromNs = (97.81 * (isVcsel ? 0.6 : 50.0) * fiberKm) / 1000;
  const trSysNs = Math.hypot(isVcsel ? 0.17 : 6.03, chromNs, (isVcsel ? 0.22 : 0.29) * fiberKm, 2.0, isVcsel ? 2.80 : 3.33);
  const passesLink = trSysNs <= 7.0 && rxDbm > (isVcsel ? -36.53 : -34.0);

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

  // Live animated shimmering Virtual OptiSystem Instrument Scope
  useEffect(() => {
    const canvas = probeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let frame = 0;

    const renderFrame = () => {
      frame += 1;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = canvas.clientWidth || 440;
      const H = canvas.clientHeight || 228;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = '#050914';
      ctx.fillRect(0, 0, W, H);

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
        const drawMeter = (x, title, dbm, mwStr, col) => {
          ctx.fillStyle = 'rgba(14,23,42,0.92)';
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.4;
          ctx.fillRect(x, 22, W * 0.43, H - 44);
          ctx.strokeRect(x, 22, W * 0.43, H - 44);

          ctx.fillStyle = '#94a3b8';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText(title, x + 12, 42);

          ctx.fillStyle = col;
          ctx.font = '700 23px "JetBrains Mono", monospace';
          ctx.fillText(`${dbm.toFixed(2)} dBm`, x + 12, 92);

          ctx.fillStyle = '#e2e8f0';
          ctx.font = '500 10.5px "JetBrains Mono", monospace';
          ctx.fillText(mwStr, x + 12, 118);

          const pct = Math.max(0.08, Math.min(1, (dbm + 42) / 42));
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(x + 12, 138, W * 0.43 - 24, 12);
          ctx.fillStyle = col;
          ctx.fillRect(x + 12, 138, (W * 0.43 - 24) * pct, 12);
          ctx.fillStyle = '#64748b';
          ctx.font = '500 9.5px "JetBrains Mono", monospace';
          ctx.fillText(`Total Loss = ${totalLoss.toFixed(2)} dB (${fiberKm.toFixed(1)} km)`, x + 12, 170);
        };
        const rxUw = 1000 * Math.pow(10, rxDbm / 10);
        drawMeter(18, 'OPTICAL POWER METER · TX', txDbm, isVcsel ? '0.600 mW (IEC Class 1)' : '0.015 mW (14.96 µW)', isVcsel ? '#fb7185' : '#fbbf24');
        drawMeter(W * 0.52, 'OPTICAL POWER METER · RX', rxDbm, `${rxUw.toFixed(1)} µW (${passesLink ? 'PASS' : 'ISI/LOSS'})`, passesLink ? '#34d399' : '#f59e0b');
      } else if (activeProbe === 'osa') {
        const padL = 42, padR = 16, padT = 22, padB = 30;
        const pW = W - padL - padR, pH = H - padT - padB;
        const sig = isVcsel ? 1.1 : 21.2;

        ctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const lam = 800 + (i / 180) * 100;
          const jitter = Math.sin(i * 0.7 + frame * 0.12) * 0.4;
          const db = txDbm - 42 * (1 - Math.exp(-0.5 * ((lam - 850) / sig) ** 2)) + jitter;
          const norm = Math.max(0, (db + 65) / 65);
          const x = padL + (i / 180) * pW;
          const y = padT + pH * (1 - norm);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isVcsel ? '#fb7185' : '#fbbf24';
        ctx.lineWidth = 2.3;
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        [800, 825, 850, 875, 900].forEach((l, i) => ctx.fillText(`${l} nm`, padL + (i / 4) * pW, H - 10));
        ctx.textAlign = 'left';
        ctx.fillStyle = isVcsel ? '#fda4af' : '#fcd34d';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillText(isVcsel ? `OSA: VCSEL Δλ = 0.60 nm (t_chrom = ${chromNs.toFixed(3)} ns)` : `OSA: LED Δλ = 50.0 nm (t_chrom = ${chromNs.toFixed(2)} ns)`, padL + 8, 16);
      } else if (activeProbe === 'scope') {
        const padL = 40, padR = 16, padT = 22, padB = 26;
        const pW = W - padL - padR, pH = H - padT - padB;
        const bits = [0, 1, 0, 1, 1, 0, 1, 0];

        ctx.strokeStyle = 'rgba(148,163,184,0.42)';
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.3;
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

        ctx.beginPath();
        const tau = Math.min(1.1, Math.max(0.12, trSysNs / 16.0));
        let yState = 0;
        for (let i = 0; i <= 240; i++) {
          const frac = i / 240;
          const bIdx = Math.min(bits.length - 1, Math.floor(frac * bits.length));
          const target = bits[bIdx];
          const dt = bits.length / 240;
          yState += (target - yState) * (1 - Math.exp(-dt / tau));
          const shimmer = Math.sin(i * 1.9 + frame * 0.25) * 0.008;
          const x = padL + frac * pW;
          const y = padT + pH * (0.86 - (yState + shimmer) * 0.72);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isVcsel ? '#38bdf8' : '#fbbf24';
        ctx.lineWidth = 2.3;
        ctx.stroke();

        ctx.fillStyle = isVcsel ? '#7dd3fc' : '#fcd34d';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillText(`OSCILLOSCOPE: ${isVcsel ? 'VCSEL' : 'LED'} Rx (t_r = ${trSysNs.toFixed(2)} ns @ ${fiberKm.toFixed(1)} km)`, padL + 6, 16);
      } else {
        const padL = 36, padR = 16, padT = 22, padB = 26;
        const pW = W - padL - padR, pH = H - padT - padB;
        ctx.strokeStyle = passesLink ? 'rgba(52,211,153,0.28)' : 'rgba(251,191,36,0.25)';
        ctx.lineWidth = 1.4;

        const patterns = [
          [0, 1, 0], [0, 1, 1], [1, 1, 0], [1, 1, 1],
          [1, 0, 1], [1, 0, 0], [0, 0, 1], [0, 0, 0]
        ];
        const tau = Math.min(1.15, Math.max(0.13, trSysNs / 16.5));
        for (let rep = 0; rep < 3; rep++) {
          patterns.forEach((pat, pIdx) => {
            ctx.beginPath();
            let yS = pat[0];
            const jitter = (rep - 1) * (passesLink ? 0.015 : 0.042);
            const nNoise = Math.sin(frame * 0.14 + pIdx * 1.7 + rep) * (passesLink ? 0.012 : 0.032);
            for (let i = 0; i <= 80; i++) {
              const u = (i / 80) * 2.0;
              const seg = u < 0.5 ? pat[0] : u < 1.5 ? pat[1] : pat[2];
              yS += (seg - yS) * (1 - Math.exp(-(2.0 / 80) / tau));
              const x = padL + ((u + jitter) / 2.0) * pW;
              const y = padT + pH * (0.88 - (yS + nNoise) * 0.74);
              if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
          });
        }

        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = passesLink ? '#38bdf8' : '#f43f5e';
        ctx.beginPath(); ctx.moveTo(padL + pW * 0.5, padT); ctx.lineTo(padL + pW * 0.5, padT + pH); ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = passesLink ? '#34d399' : '#fda4af';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillText(
          passesLink
            ? `BER ANALYZER: Open Eye (t_r = ${trSysNs.toFixed(2)} ns · Margin ${(rxDbm + 36.53).toFixed(1)} dB)`
            : `BER ANALYZER: ISI Closure (t_r = ${trSysNs.toFixed(2)} ns > 7.0 ns · FAIL)`,
          padL + 6, 16
        );
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [activeProbe, design, isVcsel, fiberKm, rxDbm, txDbm, totalLoss, chromNs, trSysNs, passesLink]);

  const currentParams = isVcsel ? ch.paramsVcsel : ch.paramsLed;
  const stickMood = !isVcsel && (ch.id === 'fiber' || ch.id === 'ber') ? 'stretched' : ch.id === 'pin' && isVcsel ? 'overload' : ch.mood;

  return (
    <section id="optisystem" style={{ paddingTop: 28 }}>
      <div className="container">
        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div className="section-index">
              {lang === 'ar' ? 'معمل OPTISYSTEM الافتراضي · قصة الإشارة في 7 مراحل' : 'VIRTUAL OPTISYSTEM WORKBENCH · 7-CHAPTER PHOTON STORY'}
            </div>
            <h2 className="section-title">
              {lang === 'ar' ? 'محاكاة بيئة OptiSystem ببلوكات قياسية ومجسات حية' : 'Interactive OptiSystem Blueprint & Guided Photonics Story'}
            </h2>
            <p className="section-subtitle">
              {lang === 'ar'
                ? 'كل مكون ومعامل في الصفحة مطابق 1:1 لدليل OptiSystem Setup Blueprint ومعاير مع MATLAB R2021a و Simulink. اختر أي بلوك أو غيّر طول الفايبر مباشرة لمتابعة المجسات.'
                : 'Every component path, symbol, parameter, and visualizer mirrors our calibrated OptiSystem Blueprint, synchronized with MATLAB R2021a and Simulink. Click any block, sweep fiber length, or run Story Mode.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`btn ${isVcsel ? 'btn-ruby' : 'btn-outline'}`}
              onClick={() => { soundEngine.playClick(); setDesign('vcsel'); onDesignChange?.('vcsel'); }}
            >
              Design B: VCSEL (850 nm)
            </button>
            <button
              className={`btn ${!isVcsel ? 'btn-accent' : 'btn-outline'}`}
              style={!isVcsel ? { borderColor: '#f59e0b', color: '#fef3c7', background: 'rgba(245,158,11,0.22)' } : undefined}
              onClick={() => { soundEngine.playClick(); setDesign('led'); onDesignChange?.('led'); }}
            >
              Design A: LED (50 nm)
            </button>
          </div>
        </div>

        {/* ==================== OPTISYSTEM CAD WORKSPACE FRAME ==================== */}
        <div className="instrument-frame" style={{ marginBottom: 20 }}>
          <div className="instrument-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <span style={{ color: '#f8fafc', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Layers size={14} color="#38bdf8" /> {isVcsel ? 'DesignB_VCSEL_5k.osd' : 'DesignA_LED_20k.osd'}
              </span>
              <div dir="ltr" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#070c18', padding: '4px 10px', borderRadius: 7, border: '1px solid var(--border-subtle)' }}>
                <span style={{ color: '#94a3b8', fontSize: '0.68rem' }}>OM3 L:</span>
                <input
                  type="range"
                  min={0.2}
                  max={2.5}
                  step={0.1}
                  value={fiberKm}
                  onChange={(e) => setFiberKm(parseFloat(e.target.value))}
                  style={{ width: 90 }}
                  aria-label="OptiSystem Fiber Length"
                />
                <span style={{ color: '#38bdf8', fontWeight: 700, fontSize: '0.72rem' }}>{fiberKm.toFixed(1)} km</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                className={`btn btn-inst ${autoPlay ? 'active-laser' : 'active'}`}
                onClick={() => { soundEngine.playClick(); setAutoPlay((p) => !p); }}
              >
                {autoPlay ? <Pause size={13} /> : <Play size={13} />}
                {autoPlay ? (lang === 'ar' ? 'إيقاف القصة' : 'Pause Story') : (lang === 'ar' ? 'تشغيل القصة' : 'Play Story')}
              </button>
              <span className={`badge ${passesLink ? 'badge-pass' : 'badge-fail'}`}>
                {passesLink ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                {passesLink ? 'CAL: PASS (BER <= 10⁻⁹)' : 'CAL: ISI / SPEC FAIL'}
              </span>
            </div>
          </div>

          {/* Interactive CAD Schematic Canvas with Authentic Optical/Electronic Symbols (strict LTR) */}
          <div dir="ltr" style={{ padding: '18px 16px', background: '#050a15', overflowX: 'auto' }}>
            <div style={{ minWidth: 960 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, padding: '0 4px' }}>
                {CHAPTERS.map((item, idx) => {
                  const active = idx === chapterIdx;
                  const passed = idx < chapterIdx;
                  return (
                    <button
                      key={item.id}
                      onClick={() => selectChapter(idx)}
                      style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
                        background: active ? `${item.accent}1f` : 'rgba(13,21,38,0.82)',
                        border: `1.5px solid ${active ? item.accent : passed ? 'rgba(56,189,248,0.34)' : 'rgba(148,163,184,0.18)'}`,
                        borderRadius: 11, padding: '9px 8px', width: 128, cursor: 'pointer',
                        transform: active ? 'translateY(-4px)' : 'none',
                        boxShadow: active ? `0 8px 22px ${item.accent}2e` : 'none',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <span className="mono" style={{ fontSize: '0.62rem', color: active ? item.accent : '#64748b', fontWeight: 700 }}>
                        0{item.num} · {item.short}
                      </span>
                      <CadBlockSymbol id={item.id} color={active ? item.accent : '#94a3b8'} />
                      <span style={{ width: '100%', height: 2.5, borderRadius: 2, background: active ? item.accent : passed ? '#38bdf8' : '#1e293b' }} />
                    </button>
                  );
                })}
              </div>

              {/* Animated Optical/Electrical Bus + Clickable Virtual Probe Drops */}
              <svg viewBox="0 0 1000 104" style={{ width: '100%', height: 104, display: 'block' }}>
                <line x1="65" y1="24" x2="355" y2="24" stroke="#38bdf8" strokeWidth="2.6" className="wire-animated" />
                <text x="200" y="14" fill="#7dd3fc" fontSize="10" fontFamily="JetBrains Mono, monospace" textAnchor="middle">ELECTRICAL NRZ (100 Mbps)</text>

                <line x1="355" y1="24" x2="780" y2="24" stroke={isVcsel ? '#f43f5e' : '#f59e0b'} strokeWidth="4" className="wire-animated" />
                <text x="568" y="14" fill={isVcsel ? '#fda4af' : '#fcd34d'} fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
                  {`850 nm ${isVcsel ? 'VCSEL' : 'LED'} (${txDbm.toFixed(2)} -> ${rxDbm.toFixed(2)} dBm · ${fiberKm.toFixed(1)} km)`}
                </text>

                <line x1="780" y1="24" x2="935" y2="24" stroke={passesLink ? '#10b981' : '#f59e0b'} strokeWidth="2.8" className="wire-animated" />
                <text x="862" y="14" fill={passesLink ? '#34d399' : '#fcd34d'} fontSize="10" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
                  {`t_r = ${trSysNs.toFixed(2)} ns`}
                </text>

                {[
                  { x: 215, id: 'scope', lbl: 'Oscilloscope Visualizer', col: '#38bdf8' },
                  { x: 430, id: 'osa', lbl: 'Optical Spectrum (OSA)', col: '#f43f5e' },
                  { x: 685, id: 'power', lbl: 'Optical Power Meter', col: '#a78bfa' },
                  { x: 905, id: 'ber', lbl: 'BER & Eye Analyzer', col: '#10b981' },
                ].map((pr) => {
                  const sel = activeProbe === pr.id;
                  return (
                    <g key={pr.id} style={{ cursor: 'pointer' }} onClick={() => { soundEngine.playClick(); setActiveProbe(pr.id); }}>
                      <line x1={pr.x} y1="24" x2={pr.x} y2="54" stroke={pr.col} strokeWidth={sel ? '2.4' : '1.4'} strokeDasharray="3 3" />
                      <circle cx={pr.x} cy="24" r="4.5" fill={pr.col} />
                      <rect
                        x={pr.x - 84} y="54" width="168" height="36" rx="8"
                        fill={sel ? `${pr.col}2e` : '#0d1628'}
                        stroke={sel ? pr.col : 'rgba(148,163,184,0.32)'}
                        strokeWidth={sel ? '2' : '1.1'}
                      />
                      <text x={pr.x} y="76" fill={sel ? '#ffffff' : '#cbd5e1'} fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
                        {pr.lbl}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Lower Split: Clean Chapter Story + Parameter Inspector (Left) & Live Animated Probe (Right) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.12fr) minmax(0, 0.88fr)', borderTop: '1px solid var(--border-subtle)' }} className="opti-split">
            <div style={{ padding: 20, borderInlineEnd: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{
                padding: '14px 16px', borderRadius: 11,
                background: 'rgba(13, 21, 38, 0.88)',
                borderInlineStart: `3.5px solid ${ch.accent}`,
                border: '1px solid var(--border-subtle)'
              }}>
                <div className="mono" style={{ fontSize: '0.69rem', color: ch.accent, fontWeight: 700, marginBottom: 4 }}>
                  {lang === 'ar' ? `الفصل 0${ch.num} / 07` : `CHAPTER 0${ch.num} OF 07`}
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', marginBottom: 6 }}>
                  {lang === 'ar' ? ch.titleAr : ch.titleEn}
                </div>
                <div style={{ fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.58 }}>
                  {!isVcsel && ch.storyLedEn
                    ? (lang === 'ar' ? ch.storyLedAr : ch.storyLedEn)
                    : (lang === 'ar' ? ch.storyAr : ch.storyEn)}
                </div>
              </div>

              <div style={{ background: 'rgba(15,23,42,0.75)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--border-subtle)' }}>
                <div className="mono" style={{ fontSize: '0.67rem', color: '#38bdf8', marginBottom: 4 }}>OPTISYSTEM LIBRARY PATH</div>
                <div dir="ltr" className="mono" style={{ fontSize: '0.76rem', color: '#f8fafc', marginBottom: 10 }}>{ch.libPath}</div>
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
                  Datasheet Reference: <span style={{ color: '#94a3b8' }}>{ch.datasheet}</span>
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
                style={{ width: '100%', height: 228, borderRadius: 10, border: '1px solid rgba(56,189,248,0.24)', display: 'block' }}
              />

              <div style={{
                padding: '12px 14px', borderRadius: 10,
                background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(56,189,248,0.24)',
                fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.55
              }}>
                <strong style={{ color: '#38bdf8' }}>
                  {lang === 'ar' ? 'معايرة 1:1 مع MATLAB و Simulink: ' : '1:1 Calibration Note: '}
                </strong>
                {lang === 'ar'
                  ? 'كل قراءات المجسات محسوبة بنفس معادلات التقرير و MATLAB R2021a (تطابق 0.00 dB في القدرة و 0.03 dB في حساسية المستقبل).'
                  : 'Every virtual probe mirrors our OptiSystem_Setup_Blueprint.md parameter map and cross-checks within 0.00 dB power and 0.03 dB sensitivity against MATLAB R2021a and Simulink.'}
              </div>

              <button className="btn btn-outline" style={{ width: '100%' }} onClick={() => { soundEngine.playClick(); onGoToSimulator?.(); }}>
                <Activity size={15} /> {lang === 'ar' ? 'انتقل للأوسيلوسكوب الكامل وموديل Simulink' : 'Open Full Oscilloscope & Simulink Lab'}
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
