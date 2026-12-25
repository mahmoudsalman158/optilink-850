export const TEAM = {
  universityEn: 'Zagazig University — Faculty of Engineering',
  universityAr: 'جامعة الزقازيق — كلية الهندسة',
  deptEn: 'Department of Electronics & Electrical Communications Engineering',
  deptAr: 'قسم هندسة الإلكترونيات والاتصالات الكهربية',
  courseEn: 'Optoelectronics — Undergraduate Final Project',
  courseAr: 'مشروع مادة الإلكترونيات الضوئية (Optoelectronics)',
  supervisorEn: 'Supervised by: Dr. Reem Hamada',
  supervisorAr: 'تحت إشراف: د. ريم حمادة',
  repoUrl: 'https://github.com/mahmoudsalman158/optilink-850',
  members: [
    {
      nameEn: 'Mahmoud Mohamed Ahmed Abd Rabbo Soliman',
      nameAr: 'محمود محمد أحمد عبد ربه سليمان',
      roleEn: 'System Architecture · Component Selection · MATLAB & Simulink Modeling',
      roleAr: 'معمارية النظام · اختيار المكونات · محاكاة MATLAB و Simulink',
      initials: 'MS'
    },
    {
      nameEn: 'Ammar Yasser El-Sayed Abdallah',
      nameAr: 'عمار ياسر السيد عبدالله',
      roleEn: 'Governing Equations · Noise & BER Sensitivity · Cost-Power Analysis',
      roleAr: 'المعادلات الفيزيائية · تحليل الضوضاء والـ BER · دراسة التكلفة والقدرة',
      initials: 'AY'
    }
  ]
};

export const T = {
  en: {
    nav: {
      specs: 'Specs',
      journey: 'Signal Path',
      explorer: '3D Bench',
      workflow: 'Architecture',
      simulator: 'Oscilloscope Lab',
      analytics: '3D Surfaces',
      compare: 'LED vs VCSEL',
      video: 'Video',
      downloads: 'Files'
    },
    hero: {
      eyebrow: 'ZAGAZIG UNIVERSITY · ELECTRONICS & COMMUNICATIONS ENGINEERING',
      title: 'Design, Simulation, and Performance Analysis of a 100 Mbps, 1 km, 850 nm Optical Fiber Link',
      lead: 'An interactive optoelectronic engineering study comparing an 850 nm VCSEL architecture (OPV314YAT) against a high-speed LED architecture (OPF372A) over 1.0 km of Corning ClearCurve OM3 multimode fiber—independently verified via Analytical Physics, MATLAB R2021a, and Simulink.',
      ctaSim: 'Open Live Oscilloscope Lab',
      ctaDl: 'Download Report & Code',
      wavelengthNote: '850 nm near-infrared light is invisible to the human eye; rays are rendered in false-color ruby for visualization.'
    },
    sections: {
      reqIdx: 'SECTION 01 · SYSTEM SPECIFICATIONS',
      reqTitle: 'Baseline Link Requirements & Design Envelope',
      reqSub: 'Every specification—data rate, 1 km OM3 span, 850 nm window, target BER ≤ 10⁻⁹, 0–70 °C envelope, and IEC 60825-1 Class 1 eye safety—is mapped directly to verified datasheet hardware.',
      journeyIdx: 'SECTION 02 · END-TO-END SIGNAL PROPAGATION',
      journeyTitle: 'Stage-by-Stage Evolution of a 10 ns Optical Bit',
      journeySub: 'Inspect optical power, electrical current/voltage levels, cumulative rise time, and signal waveform across all eight transmitter, channel, and receiver stages.',
      explorerIdx: 'SECTION 03 · 3D OPTICAL BENCH INSPECTOR',
      explorerTitle: 'Interactive Hardware & Datasheet Verification',
      explorerSub: 'Orbit the 3D optical bench and select any component to review verified part numbers, measured parameters, and engineering selection rationale.',
      workflowIdx: 'SECTION 04 · BLOCK DIAGRAM & DESIGN WORKFLOW',
      workflowTitle: 'End-to-End Architecture & Verification Pipeline',
      workflowSub: 'Toggle between the interactive electrical/optical signal block diagram and the multi-tool engineering verification workflow.',
      simIdx: 'SECTION 05 · BENCHTOP OPTICAL OSCILLOSCOPE & LINK ANALYZER',
      simTitle: 'Real-Time Physics Simulator & Dynamic Eye Analyzer',
      simSub: 'Direct JavaScript port of our MATLAB R2021a engine. Adjust distance, bit rate, launch power, ambient temperature, source type, and OPA857 TIA feedback resistance (5 kΩ vs. 20 kΩ) to inspect eye opening, BER operating point, and TIA overload behavior live.',
      anaIdx: 'SECTION 06 · 3D PARAMETRIC SURFACE ANALYZER',
      anaTitle: 'Interactive 3D Scientific Plots (OptiSystem-Style)',
      anaSub: 'Orbit and inspect four precomputed 3D surfaces verified against MATLAB: BER(P_r, L), 3D Eye Persistence Density, Q(B_n, T), and Graded-Index OM3 Core Mode Intensity I(x, y).',
      battleIdx: 'SECTION 07 · COMPARATIVE DISPERSION ANALYSIS',
      battleTitle: 'Design A (LED) vs. Design B (VCSEL) Over 1.0 km OM3',
      battleSub: 'Identical 100 Mbps NRZ bit patterns propagating through 1.0 km of Corning OM3 fiber: broad 50 nm LED chromatic dispersion (4.89 ns) induces severe ISI and an irreducible error floor, while the 0.6 nm VCSEL maintains a crisp eye.',
      verIdx: 'SECTION 08 · THREE-WAY CROSS-VERIFICATION',
      verTitle: 'Analytical Theory vs. MATLAB R2021a vs. Simulink (.slx)',
      verSub: 'Independent analytical derivations, 80,000-bit Monte Carlo MATLAB simulations, and continuous-time ode14x Simulink runs agree to 0.00 dB on link power and 0.03 dB on receiver sensitivity.',
      vidIdx: 'SECTION 09 · VISUAL EXPLAINER VIDEO',
      vidTitle: 'Animated Concept Walkthrough (60 fps)',
      vidSub: 'Custom stickman engineering explainer summarizing the optical link design, dispersion physics, and VCSEL vs. LED tradeoffs.',
      bomIdx: 'SECTION 10 · BILL OF MATERIALS & POWER BUDGET',
      bomTitle: 'December 2026 Prototype Cost & Energy Tradeoffs',
      bomSub: 'Because 1.0 km of OM3 fiber represents 62% of total link cost, selecting the VCSEL architecture adds only +$39.37 (+10.2%) while reducing total electrical power consumption by 28.5%.',
      dlIdx: 'SECTION 11 · PROJECT DELIVERABLES & SOURCE CODE',
      dlTitle: 'Technical Report, Slides, MATLAB & Simulink Files',
      dlSub: 'Direct access to the complete formatted Zagazig University report (PDF & DOCX), 14-slide presentation, runnable MATLAB/Simulink archive, and OptiSystem calibration sheet.',
      teamIdx: 'SECTION 12 · ACADEMIC CREDITS',
      teamTitle: 'Project Authors & Academic Supervision'
    }
  },
  ar: {
    nav: {
      specs: 'المواصفات',
      journey: 'مسار الإشارة',
      explorer: 'البنش 3D',
      workflow: 'المخطط',
      simulator: 'الأوسيلوسكوب الحي',
      analytics: 'الأسطح 3D',
      compare: 'LED ضد VCSEL',
      video: 'الفيديو',
      downloads: 'الملفات'
    },
    hero: {
      eyebrow: 'جامعة الزقازيق · قسم هندسة الإلكترونيات والاتصالات الكهربية',
      title: 'تصميم ومحاكاة وتحليل أداء نظام اتصال رقمي بالألياف الضوئية (100 Mbps، 1 كم، 850 nm)',
      lead: 'دراسة هندسية تفاعلية تقارن بين مرسل ليزر VCSEL (OPV314YAT) ومرسل LED سريع (OPF372A) عبر 1 كم من فايبر Corning ClearCurve OM3 — مُتحقَّق منها ثلاثياً بالمعادلات الفيزيائية و MATLAB R2021a و Simulink.',
      ctaSim: 'افتح الأوسيلوسكوب والمحاكي الحي',
      ctaDl: 'تحميل التقرير والأكواد',
      wavelengthNote: 'ضوء 850 nm تحت الأحمر غير مرئي للعين؛ الأشعة ممثلة بلون ياقوتي توضيحي لإظهار المسار البصري.'
    },
    sections: {
      reqIdx: 'القسم 01 · متطلبات النظام',
      reqTitle: 'المواصفات الهندسية الأساسية ونطاق التشغيل',
      reqSub: 'كل متطلب — سرعة البيانات، مسافة 1 كم، طول موجي 850 nm، هدف BER ≤ 10⁻⁹، مدى الحرارة 0–70°C، والأمان البصري IEC Class 1 — مرتبط بمكونات حقيقية بـ Datasheets فعلية.',
      journeyIdx: 'القسم 02 · تتبّع مسار الإشارة',
      journeyTitle: 'تطور نبضة ضوئية (10 ns) عبر مراحل النظام الثمانية',
      journeySub: 'استعرض تغير القدرة الضوئية والتيار وزمن الصعود وشكل الموجة من مولّد البيانات حتى دائرة القرار.',
      explorerIdx: 'القسم 03 · مستكشف المكونات ثلاثي الأبعاد',
      explorerTitle: 'فحص المكونات وبيانات الـ Datasheets الفعلية',
      explorerSub: 'لف البنش الضوئي ثلاثي الأبعاد واضغط على أي مكون لاستعراض رقمه ومواصفاته وتبرير اختياره.',
      workflowIdx: 'القسم 04 · البلوك دياجرام ومنهجية التحقق',
      workflowTitle: 'معمارية تدفق الإشارة وخطوات التصميم والتحقق',
      workflowSub: 'تنقّل بين مخطط البلوكات الكهربائي/الضوئي التفاعلي ومنهجية التحقق الهندسي متعددة الأدوات.',
      simIdx: 'القسم 05 · جهاز الأوسيلوسكوب ومحلل الرابط الحي',
      simTitle: 'محاكي فيزيائي فوري وراسم Eye Diagram ومنحنى BER حي',
      simSub: 'نسخة JavaScript مطابقة لمحرك MATLAB R2021a. غيّر المسافة أو السرعة أو القدرة أو الحرارة أو مقاومة الـ TIA (5 kΩ / 20 kΩ) لمراقبة العين ومنحنى الـ BER وحالة التشبع لحظياً.',
      anaIdx: 'القسم 06 · محلل الأسطح ثلاثية الأبعاد',
      anaTitle: 'رسوم بيانية علمية ثلاثية الأبعاد (بأسلوب OptiSystem)',
      anaSub: 'لف واعمل Zoom لأربعة أسطح ثلاثية الأبعاد مطابقة لنتائج MATLAB: سطح الـ BER، كثافة الـ Eye، سطح الـ Q-Factor، وتوزيع الأنماط داخل قلب فايبر OM3.',
      battleIdx: 'القسم 07 · تحليل المقارنة والتشتت اللوني',
      battleTitle: 'مقارنة Design A (LED) ضد Design B (VCSEL) عبر 1 كم OM3',
      battleSub: 'نفس تتابع البتات بسرعة 100 Mbps عبر 1 كم فايبر: التشتت اللوني للطيف العريض في الـ LED (4.89 ns) يسبب تداخلاً قاتلاً (ISI) بينما يحافظ الـ VCSEL على إشارة حادة.',
      verIdx: 'القسم 08 · التحقق الثلاثي المتقاطع',
      verTitle: 'المعادلات النظرية ضد MATLAB R2021a ضد Simulink (.slx)',
      verSub: 'تطابق 0.00 dB في القدرة المستقبلة و 0.03 dB في حساسية المستقبل عبر ثلاث أدوات حسابية مستقلة.',
      vidIdx: 'القسم 09 · فيديو الشرح المرئي',
      vidTitle: 'عرض مرئي مبسّط للمشروع (60 fps)',
      vidSub: 'فيديو توضيحي بالرسم يلخص فكرة الرابط الضوئي وفيزياء التشتت والمقارنة بين الـ VCSEL والـ LED.',
      bomIdx: 'القسم 10 · التكلفة وميزانية القدرة الكهربائية',
      bomTitle: 'جدول الأسعار (ديسمبر 2026) واستهلاك الطاقة',
      bomSub: 'لأن كابل الفايبر 1 كم يمثل 62% من التكلفة الكلية، اختيار الـ VCSEL يضيف 39.37$ (+10.2%) فقط مع خفض استهلاك الكهرباء بنسبة 28.5%.',
      dlIdx: 'القسم 11 · ملفات المشروع والأكواد المصدرية',
      dlTitle: 'تحميل التقرير والعرض التقديمي وأكواد MATLAB و Simulink',
      dlSub: 'وصول مباشر للتقرير الكامل (PDF و Word) والعرض التقديمي وملفات المحاكاة ودليل OptiSystem.',
      teamIdx: 'القسم 12 · فريق العمل والإشراف الأكاديمي',
      teamTitle: 'إعداد الطلاب والإشراف العلمي'
    }
  }
};
