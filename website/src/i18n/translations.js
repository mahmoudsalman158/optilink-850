export const TEAM = {
  universityEn: 'Zagazig University, Faculty of Engineering',
  universityAr: 'جامعة الزقازيق، كلية الهندسة',
  deptEn: 'Department of Electronics & Electrical Communications Engineering',
  deptAr: 'قسم هندسة الإلكترونيات والاتصالات الكهربية',
  courseEn: 'Optoelectronics Final Project',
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
      roleEn: 'Governing Equations · Noise & BER Sensitivity · Cost & Power Analysis',
      roleAr: 'المعادلات الفيزيائية · تحليل الضوضاء والـ BER · دراسة التكلفة والقدرة',
      initials: 'AY'
    }
  ]
};

export const T = {
  en: {
    hero: {
      eyebrow: 'ZAGAZIG UNIVERSITY · ELECTRONICS & COMMUNICATIONS ENGINEERING',
      title: '100 Mbps, 1 km, 850 nm Optical Fiber Communication System',
      lead: 'Comparative optoelectronic design and verification of an 850 nm VCSEL link (OPV314YAT) against a high-speed LED link (OPF372A) over 1.0 km of Corning ClearCurve OM3 multimode fiber, cross-checked via Analytical Physics, MATLAB R2021a, and Simulink.',
      ctaSim: 'Live Oscilloscope & Simulink',
      ctaDl: 'Download Report & Code',
      wavelengthNote: '850 nm near-infrared light is invisible to the human eye; guided optical modes are rendered in false-color ruby for physical clarity.'
    },
    sections: {
      reqIdx: 'SECTION 01 · SYSTEM SPECIFICATIONS',
      reqTitle: 'Baseline Link Requirements & Design Envelope',
      reqSub: 'Data rate, 1.0 km OM3 span, 850 nm optical window, BER <= 10⁻⁹, 0 to 70 °C thermal stability, and IEC 60825-1 Class 1 eye safety mapped directly to verified datasheet components.',
      journeyIdx: 'SECTION 02 · END-TO-END SIGNAL PROPAGATION',
      journeyTitle: 'Stage-by-Stage Evolution of a 10 ns Optical Bit',
      journeySub: 'Inspect optical power, electrical current and voltage levels, cumulative rise time, and waveform shaping across all eight transmitter, channel, and receiver stages.',
      explorerIdx: 'SECTION 03 · 3D OPTICAL BENCH INSPECTOR',
      explorerTitle: 'Interactive Hardware & Datasheet Verification',
      explorerSub: 'Orbit the 3D optical bench and select any component to review verified part numbers, measured parameters, and selection rationale.',
      workflowIdx: 'SECTION 04 · BLOCK DIAGRAM & DESIGN WORKFLOW',
      workflowTitle: 'End-to-End Architecture & Verification Pipeline',
      workflowSub: 'Switch between the interactive electrical/optical signal block diagram and the multi-tool engineering verification pipeline.',
      simIdx: 'BENCHTOP OPTICAL OSCILLOSCOPE & LINK ANALYZER',
      simTitle: 'Real-Time Physics Simulator & Phosphor Eye Analyzer',
      simSub: 'Direct JavaScript port of our MATLAB R2021a engine. Adjust fiber length, bit rate, launch power, ambient temperature, optical source, and OPA857 TIA feedback gain (5 kΩ vs. 20 kΩ) with live measurement cursors.',
      anaIdx: 'INTERACTIVE WEBGL 3D SURFACES',
      anaTitle: 'Interactive 3D Scientific Surfaces (OptiSystem Style)',
      anaSub: 'Orbit and inspect four precomputed 3D surfaces calibrated against MATLAB: BER(P_r, L), 3D Eye Persistence Density, Q(B_n, T), and Graded-Index OM3 Core Mode Intensity I(x, y).',
      battleIdx: 'COMPARATIVE DISPERSION LAB',
      battleTitle: 'Design A (LED) vs. Design B (VCSEL) Over 1.0 km OM3',
      battleSub: 'Identical 100 Mbps NRZ bit patterns propagating through 1.0 km of Corning OM3 fiber. Broad 50 nm LED chromatic dispersion (4.89 ns) induces severe ISI and an irreducible error floor, while the 0.6 nm VCSEL maintains an open eye.',
      vidIdx: 'EXPLAINER CINEMA · 60 FPS',
      vidTitle: 'Animated Concept Walkthrough (1080p, 60 fps)',
      vidSub: 'Stickman visual walkthrough summarizing the optical link architecture, chromatic dispersion physics, and VCSEL vs. LED tradeoffs.',
      bomIdx: 'BILL OF MATERIALS & POWER BUDGET',
      bomTitle: 'December 2026 Prototype Cost & Energy Tradeoffs',
      bomSub: 'Because 1.0 km of OM3 fiber represents 62% of total link cost, selecting the VCSEL architecture adds only +$39.37 (+10.2%) while reducing total electrical power draw by 28.5%.',
      dlIdx: 'PROJECT DELIVERABLES & SOURCE CODE',
      dlTitle: 'Technical Report, Presentation, MATLAB & Simulink Suite',
      dlSub: 'Direct downloads for the 34-page formatted Zagazig University report (PDF & DOCX), 14-slide presentation, runnable MATLAB/3D/Simulink archive, and OptiSystem calibration sheet.',
      teamIdx: 'ACADEMIC CREDITS',
      teamTitle: 'Project Authors & Academic Supervision'
    }
  },
  ar: {
    hero: {
      eyebrow: 'جامعة الزقازيق · قسم هندسة الإلكترونيات والاتصالات الكهربية',
      title: 'تصميم ومحاكاة وتحليل أداء نظام اتصال بالألياف الضوئية (100 Mbps · 1 كم · 850 nm)',
      lead: 'دراسة هندسية مقارنة بين مرسل ليزر VCSEL (OPV314YAT) ومرسل LED سريع (OPF372A) عبر 1.0 كم من فايبر Corning ClearCurve OM3، مُتحقَّق منها ثلاثياً بالمعادلات الفيزيائية و MATLAB R2021a و Simulink.',
      ctaSim: 'الأوسيلوسكوب الحي و Simulink',
      ctaDl: 'تحميل التقرير والأكواد',
      wavelengthNote: 'ضوء 850 nm تحت الأحمر غير مرئي للعين، لذا تُمثَّل الأشعة داخل القلب بلون ياقوتي لتوضيح المسار البصري.'
    },
    sections: {
      reqIdx: 'القسم 01 · متطلبات النظام',
      reqTitle: 'المواصفات الهندسية الأساسية ونطاق التشغيل',
      reqSub: 'سرعة البيانات، مسافة 1 كم، طول موجي 850 nm، هدف BER <= 10⁻⁹، مدى الحرارة 0 إلى 70 °C، والأمان البصري IEC Class 1 مرتبطة بمكونات حقيقية بـ Datasheets معتمدة.',
      journeyIdx: 'القسم 02 · تتبّع مسار الإشارة',
      journeyTitle: 'تطور نبضة ضوئية (10 ns) عبر مراحل النظام الثمانية',
      journeySub: 'استعرض تغير القدرة الضوئية والتيار وزمن الصعود وشكل الموجة من مولّد البيانات حتى دائرة القرار.',
      explorerIdx: 'القسم 03 · مستكشف المكونات ثلاثي الأبعاد',
      explorerTitle: 'فحص المكونات وبيانات الـ Datasheets الفعلية',
      explorerSub: 'لف البنش الضوئي ثلاثي الأبعاد واضغط على أي مكون لاستعراض رقمه ومواصفاته وتبرير اختياره.',
      workflowIdx: 'القسم 04 · البلوك دياجرام ومنهجية التحقق',
      workflowTitle: 'معمارية تدفق الإشارة وخطوات التصميم والتحقق',
      workflowSub: 'تنقّل بين مخطط البلوكات الكهربائي/الضوئي التفاعلي ومنهجية التحقق الهندسي متعددة الأدوات.',
      simIdx: 'جهاز الأوسيلوسكوب ومحلل الرابط الحي',
      simTitle: 'محاكي فيزيائي فوري وراسم Eye Diagram بمؤشرات قياس',
      simSub: 'نسخة JavaScript مطابقة لمحرك MATLAB R2021a. غيّر المسافة أو السرعة أو القدرة أو الحرارة أو مقاومة الـ TIA (5 kΩ / 20 kΩ) وقم بقياس ارتفاع العين وزمن البت مباشرة.',
      anaIdx: 'الأسطح العلمية التفاعلية WebGL 3D',
      anaTitle: 'رسوم بيانية علمية ثلاثية الأبعاد تفاعلية',
      anaSub: 'لف واعمل Zoom لأربعة أسطح ثلاثية الأبعاد مطابقة لنتائج MATLAB: سطح الـ BER، كثافة الـ Eye، سطح الـ Q-Factor، وتوزيع الأنماط داخل قلب فايبر OM3.',
      battleIdx: 'معمل المقارنة والتشتت اللوني',
      battleTitle: 'مقارنة Design A (LED) ضد Design B (VCSEL) عبر 1 كم OM3',
      battleSub: 'نفس تتابع البتات بسرعة 100 Mbps عبر 1 كم فايبر. التشتت اللوني للطيف العريض في الـ LED (4.89 ns) يسبب تداخلاً قاتلاً (ISI)، بينما يحافظ الـ VCSEL على إشارة حادة.',
      vidIdx: 'فيديو الشرح المرئي · 60 FPS',
      vidTitle: 'عرض مرئي مبسّط للمشروع (1080p, 60 fps)',
      vidSub: 'فيديو توضيحي بالرسم يلخص فكرة الرابط الضوئي وفيزياء التشتت والمقارنة بين الـ VCSEL والـ LED.',
      bomIdx: 'التكلفة وميزانية القدرة الكهربائية',
      bomTitle: 'جدول الأسعار (ديسمبر 2026) واستهلاك الطاقة',
      bomSub: 'لأن كابل الفايبر 1 كم يمثل 62% من التكلفة الكلية، اختيار الـ VCSEL يضيف 39.37$ (+10.2%) فقط مع خفض استهلاك الكهرباء بنسبة 28.5%.',
      dlIdx: 'ملفات المشروع والأكواد المصدرية',
      dlTitle: 'تحميل التقرير والعرض التقديمي وأكواد MATLAB و Simulink',
      dlSub: 'وصول مباشر للتقرير الكامل (PDF و Word) والعرض التقديمي وحزمة MATLAB 3D و Simulink ودليل معايرة OptiSystem.',
      teamIdx: 'فريق العمل والإشراف الأكاديمي',
      teamTitle: 'إعداد الطلاب والإشراف العلمي'
    }
  }
};
