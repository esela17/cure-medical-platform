/* ═══════════════════════════════════════════════════════════════
   CURE — Provider Onboarding Engine (Uber-style Quick Cards)
   6 Dynamic Applicant Stages + Hidden Stage 7 Intelligence Scoring
   Dual Persistence: Google Apps Script (3 Sheets) + Local .xlsx
   ═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const DRAFT_KEY = 'cure_provider_draft_v1';
  const SUBMISSIONS_KEY = 'cure_provider_submissions_v1';

  const EGYPT_GOVS = [
    'الفيوم', 'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية',
    'الشرقية', 'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ', 'دمياط',
    'بورسعيد', 'الإسماعيلية', 'السويس', 'بني سويف', 'المنيا', 'أسيوط',
    'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'مطروح',
    'الوادي الجديد', 'شمال سيناء', 'جنوب سيناء'
  ];

  const PROVIDER_TYPES = [
    {
      value: 'nurse_4plus',
      track: 'nurse',
      label: 'ممرض / ممرضة – خبرة 4 سنوات فأكثر',
      sub: 'يتطلب مؤهل تمريض ومراجعة قيد/ترخيص ومستندات الهوية',
      icon: 'fa-user-nurse'
    },
    {
      value: 'nurse_2to4',
      track: 'nurse',
      label: 'ممرض / ممرضة – خبرة سنتين إلى أقل من 4 سنوات',
      sub: 'يتطلب مؤهل تمريض ومراجعة قيد/ترخيص ومستندات الهوية',
      icon: 'fa-stethoscope'
    },
    {
      value: 'caregiver_elderly',
      track: 'caregiver',
      subType: 'elderly',
      label: 'مرافق كبار سن (غير طبي)',
      sub: 'رعاية يومية، مساعدة في الحركة والنظافة الشخصية بدون إجراءات طبية',
      icon: 'fa-person-cane'
    },
    {
      value: 'caregiver_child',
      track: 'caregiver',
      subType: 'child',
      label: 'مرافق أطفال (غير طبي)',
      sub: 'متابعة ورعاية يومية للأطفال بدون أي تدخلات طبية',
      icon: 'fa-child-reaching'
    },
    {
      value: 'caregiver_rehab',
      track: 'caregiver',
      subType: 'rehab',
      label: 'مرافق تأهيل (ذوي احتياجات خاصة)',
      sub: 'دعم خطط التأهيل السلوكي والحركي غير الطبي بإشراف المختص',
      icon: 'fa-hands-holding-child'
    }
  ];

  const STAGES_META = {
    '01': { chip: '01 · Identity', short: 'البيانات الشخصية' },
    '02': { chip: '02 · Provider Type', short: 'التصنيف' },
    '03': { chip: '03 · Qualifications', short: 'المؤهلات والخبرة' },
    '04': { chip: '04 · Availability', short: 'التوفر والتغطية' },
    '05': { chip: '05 · Readiness', short: 'الجاهزية المهنية' },
    '06': { chip: '06 · Caregiver Profile', short: 'ملف المرافق' },
  };

  // Helper: check track
  function getProviderMeta(answers) {
    return PROVIDER_TYPES.find(t => t.value === answers.provider_type) || null;
  }
  function isNurse(answers) {
    return getProviderMeta(answers)?.track === 'nurse';
  }
  function isCaregiver(answers) {
    return getProviderMeta(answers)?.track === 'caregiver';
  }
  function caregiverSub(answers) {
    return getProviderMeta(answers)?.subType || null;
  }

  // Dynamic Question Bank (Quick Cards)
  const ALL_QUESTIONS = [
    // ── Stage 01: Identity ──
    {
      id: 'identity_basics',
      stage: '01',
      type: 'group',
      title: 'خلينا نبدأ بالبيانات الأساسية كما في البطاقة',
      hint: 'نستخدم هذه البيانات للتحقق من الهوية والتواصل السريع معك.',
      fields: [
        { key: 'full_name', label: 'الاسم بالكامل كما هو في البطاقة', type: 'text', placeholder: 'مثال: محمد أحمد علي حسن', required: true, minLen: 6 },
        { key: 'phone_primary', label: 'رقم الهاتف الأساسي (واتساب مفضّل)', type: 'tel', placeholder: '01XXXXXXXXX', required: true, pattern: /^(\+?2)?01[0125]\d{8}$/, patternMsg: 'من فضلك أدخل رقم موبايل مصري صحيح (11 رقم).' },
        { key: 'phone_emergency', label: 'رقم هاتف بديل للطوارئ', type: 'tel', placeholder: '01XXXXXXXXX', required: false, optionalLabel: '(اختياري)', pattern: /^(\+?2)?01[0125]\d{8}$/, patternMsg: 'رقم الطوارئ غير صحيح، اتركه فارغاً أو أدخل رقماً مصرياً صحيحاً.' },
      ]
    },
    {
      id: 'identity_demo',
      stage: '01',
      type: 'group',
      title: 'تاريخ الميلاد والنوع',
      hint: 'تُستخدم لمطابقة تفضيلات المرضى (ممرض / ممرضة) ومتطلبات السلامة.',
      fields: [
        { key: 'dob', label: 'تاريخ الميلاد', type: 'date', required: true },
        {
          key: 'gender',
          label: 'النوع',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'male', label: 'ذكر', icon: 'fa-mars' },
            { value: 'female', label: 'أنثى', icon: 'fa-venus' }
          ]
        }
      ]
    },
    {
      id: 'identity_address',
      stage: '01',
      type: 'group',
      title: 'عنوان السكن الأساسي',
      hint: 'نعتمد على موقعك لحساب أقرب الطلبات إليك تلقائياً مثل نظام Uber.',
      fields: [
        { key: 'governorate', label: 'المحافظة', type: 'select', required: true, options: EGYPT_GOVS },
        { key: 'city_center', label: 'المدينة أو المركز', type: 'text', placeholder: 'مثال: سنورس / الشيخ زايد / التجمع الخامس', required: true },
        { key: 'district', label: 'المنطقة أو الحي', type: 'text', placeholder: 'مثال: المسلة / الحي المتميز', required: true },
        { key: 'address_detail', label: 'العنوان بالتفصيل', type: 'text', placeholder: 'الشارع، رقم العمارة، علامة مميزة', required: true }
      ]
    },
    {
      id: 'home_location',
      stage: '01',
      type: 'map',
      title: 'حدد موقع السكن على الخريطة',
      hint: 'اضغط على الخريطة أو استخدم GPS لتثبيت موقعك بدقة لتقليل زمن الوصول للعملاء.',
      required: false
    },

    // ── Stage 02: Provider Type ──
    {
      id: 'provider_type',
      stage: '02',
      type: 'single',
      title: 'ما نوع الخدمة التي ترغب في تقديمها؟',
      hint: 'تتغير الأسئلة التالية تلقائياً حسب اختيارك، ولن نسألك عن أشياء غير مرتبطة بدورك.',
      required: true,
      autoAdvance: true,
      options: PROVIDER_TYPES
    },

    // ── Stage 03: Qualifications (Nurses ONLY) ──
    {
      id: 'education_degree',
      stage: '03',
      when: isNurse,
      type: 'single',
      title: 'ما مؤهلك الدراسي في مجال التمريض؟',
      required: true,
      autoAdvance: true,
      options: [
        { value: 'bsc_nursing', label: 'بكالوريوس تمريض', icon: 'fa-graduation-cap' },
        { value: 'technical_institute', label: 'معهد فني تمريض', icon: 'fa-building-columns' },
        { value: 'nursing_diploma', label: 'دبلوم تمريض', icon: 'fa-certificate' },
        { value: 'other', label: 'مؤهل آخر', icon: 'fa-file-lines' }
      ]
    },
    {
      id: 'syndicate_and_license',
      stage: '03',
      when: isNurse,
      type: 'group',
      title: 'القيد النقابي وترخيص مزاولة المهنة',
      hint: 'معلومات أساسية للتحقق السريري وتحديد جاهزية التفعيل.',
      fields: [
        {
          key: 'syndicate_member',
          label: 'هل أنت مقيد بنقابة التمريض؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'yes', label: 'نعم', icon: 'fa-circle-check' },
            { value: 'no', label: 'لا', icon: 'fa-circle-xmark' }
          ]
        },
        {
          key: 'license_status',
          label: 'هل تمتلك ترخيص مزاولة مهنة سارياً؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'valid', label: 'نعم — سارٍ', icon: 'fa-shield-check' },
            { value: 'needs_renewal', label: 'يحتاج تجديد', icon: 'fa-rotate' },
            { value: 'no', label: 'لا', icon: 'fa-circle-xmark' }
          ]
        }
      ]
    },
    {
      id: 'years_experience',
      stage: '03',
      when: isNurse,
      type: 'single',
      title: 'كم سنة خبرة عملية فعلية لديك؟',
      hint: 'نعتمد على سنوات الخبرة الفعلية وليس مجرد تصنيف الفئة.',
      required: true,
      autoAdvance: true,
      options: [
        { value: 'lt_1', label: 'أقل من سنة' },
        { value: '1_2', label: '1–2 سنة' },
        { value: '2_4', label: '2–4 سنوات' },
        { value: '4_6', label: '4–6 سنوات' },
        { value: 'gt_6', label: 'أكثر من 6 سنوات' }
      ]
    },
    {
      id: 'previous_workplaces',
      stage: '03',
      when: isNurse,
      type: 'multi',
      title: 'أين عملت سابقاً؟',
      hint: 'يمكنك اختيار أكثر من جهة.',
      required: true,
      options: [
        { value: 'gov_hospital', label: 'مستشفى حكومي' },
        { value: 'private_hospital', label: 'مستشفى خاص' },
        { value: 'medical_center', label: 'مركز طبي' },
        { value: 'home_care', label: 'رعاية منزلية' },
        { value: 'freelance', label: 'عمل حر' },
        { value: 'other', label: 'أخرى' }
      ]
    },
    {
      id: 'currently_employed',
      stage: '03',
      when: isNurse,
      type: 'single',
      title: 'هل تعمل حالياً في جهة أخرى؟',
      hint: 'يساعدنا ذلك في تنسيق الشفتات وأوقات التوفر بدقة.',
      required: true,
      autoAdvance: true,
      options: [
        { value: 'yes_full', label: 'نعم — دوام كامل' },
        { value: 'yes_part', label: 'نعم — دوام جزئي / شفتات' },
        { value: 'no', label: 'لا — متفرغ حالياً' }
      ]
    },
    {
      id: 'nurse_services',
      stage: '03',
      when: isNurse,
      type: 'multi',
      title: 'ما الخدمات التي تستطيع تقديمها بالفعل؟',
      hint: 'اختر الخدمات التي تتقنها عملياً وبدون تردد.',
      required: true,
      options: [
        { value: 'injections', label: 'الحقن' },
        { value: 'cannula', label: 'تركيب الكانيولا' },
        { value: 'iv_fluids', label: 'المحاليل الوريدية' },
        { value: 'catheter', label: 'القسطرة البولية' },
        { value: 'ng_tube', label: 'التغذية الأنبوبية' },
        { value: 'wound_care', label: 'الغيارات والجروح' },
        { value: 'ecg', label: 'رسم القلب ECG' },
        { value: 'vitals', label: 'متابعة العلامات الحيوية' },
        { value: 'post_op', label: 'رعاية ما بعد العمليات' },
        { value: 'chronic_care', label: 'رعاية الحالات المزمنة' },
        { value: 'other', label: 'خدمات أخرى' }
      ]
    },
    {
      id: 'training_certs',
      stage: '03',
      when: isNurse,
      type: 'group',
      title: 'هل لديك شهادات تدريب أو دورات تخصصية؟',
      fields: [
        {
          key: 'has_certs',
          label: 'وجود شهادات أو دورات (BLS / طوارئ / عناية مركزة...)',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'yes', label: 'نعم، لديّ شهادات' },
            { value: 'no', label: 'لا يوجد حالياً' }
          ]
        },
        { key: 'certs_detail', label: 'اذكر أسماء الدورات باختصار', type: 'textarea', placeholder: 'مثال: BLS معتمد، دورة مكافحة عدوى، رعاية قدم سكري...', required: false, optionalLabel: '(اختياري)' }
      ]
    },
    {
      id: 'verification_docs',
      stage: '03',
      when: isNurse,
      type: 'uploads',
      title: 'مستندات التحقق والمراجعة',
      hint: 'تُحفظ هذه المستندات بشكل منفصل وسري للجنة التحقق فقط، ولا تظهر لموظفي التشغيل.',
      notice: 'ملاحظة أمان: رفع المستندات اختياري أثناء التسجيل السريع لتسهيل التقديم، لكنه إلزامي قبل التفعيل النهائي في شيت لجنة التحقق.',
      uploads: [
        { key: 'doc_degree', label: 'صورة المؤهل الدراسي', sub: 'صورة واضحة أو PDF (حتى 5MB)', icon: 'fa-graduation-cap' },
        { key: 'doc_license', label: 'إثبات القيد النقابي أو ترخيص مزاولة المهنة', sub: 'كارنيه النقابة أو الترخيص (حتى 5MB)', icon: 'fa-id-badge' },
        { key: 'doc_national_id', label: 'صورة بطاقة الرقم القومي', sub: 'لأغراض التحقق من الهوية فقط (حتى 5MB)', icon: 'fa-id-card' }
      ]
    },

    // ── Stage 06: Caregiver Profile (Caregivers ONLY) ──
    {
      id: 'cg_elderly',
      stage: '06',
      when: a => isCaregiver(a) && caregiverSub(a) === 'elderly',
      type: 'group',
      title: 'ملف مرافق كبار السن (غير طبي)',
      notice: 'تنويه مهم: وظيفة مرافق كبار السن هي وظيفة غير طبية ولا تسمح بممارسة أي إجراء طبي (مثل الحقن أو الكانيولا أو تغيير المحاليل).',
      fields: [
        { key: 'cg_elderly_exp', label: 'هل لديك خبرة سابقة في رعاية كبار السن؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }] },
        { key: 'cg_elderly_mobility_pts', label: 'هل تعاملت مع مرضى محدودي الحركة؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }] },
        { key: 'cg_elderly_transfer', label: 'هل تستطيع المساعدة في الحركة والتنقل؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }] },
        { key: 'cg_elderly_adl', label: 'هل تستطيع المساعدة في الأنشطة اليومية والنظافة الشخصية؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }] },
        { key: 'cg_elderly_dementia', label: 'هل لديك خبرة في التعامل مع مرضى الخرف أو الزهايمر؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'some', label: 'خبرة بسيطة' }, { value: 'no', label: 'لا' }] }
      ]
    },
    {
      id: 'cg_child',
      stage: '06',
      when: a => isCaregiver(a) && caregiverSub(a) === 'child',
      type: 'group',
      title: 'ملف مرافق الأطفال (غير طبي)',
      notice: 'تنويه مهم: وظيفة مرافق الأطفال هي وظيفة غير طبية ولا تسمح بممارسة أي إجراء طبي.',
      fields: [
        { key: 'cg_child_exp', label: 'هل لديك خبرة سابقة في رعاية الأطفال؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }] },
        { key: 'cg_child_ages', label: 'الفئات العمرية التي تستطيع التعامل معها', type: 'chips_multi', required: true, options: [{ value: 'infant', label: 'رضّع (0–2)' }, { value: 'toddler', label: '2–5 سنوات' }, { value: 'school', label: '6–12 سنة' }, { value: 'teen', label: 'مراهقون +12' }] },
        { key: 'cg_child_schedule', label: 'هل تستطيع الالتزام بجدول رعاية يومي؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }] },
        { key: 'cg_child_special', label: 'هل لديك خبرة في التعامل مع الأطفال ذوي الاحتياجات الخاصة؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }] }
      ]
    },
    {
      id: 'cg_rehab',
      stage: '06',
      when: a => isCaregiver(a) && caregiverSub(a) === 'rehab',
      type: 'group',
      title: 'ملف مرافق التأهيل (غير طبي)',
      notice: 'تنويه مهم: وظيفة مرافق التأهيل غير طبية، ويقتصر دورها على دعم خطة التأهيل الموضوعة من المختص.',
      fields: [
        { key: 'cg_rehab_groups', label: 'ما الفئات التي سبق لك التعامل معها؟', type: 'text', placeholder: 'مثال: أطفال طيف التوحد، تأخر نمائي، صعوبات حركة...', required: true },
        { key: 'cg_rehab_autism', label: 'هل لديك خبرة في التعامل مع التوحد؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }] },
        { key: 'cg_rehab_disabilities', label: 'هل لديك خبرة مع الإعاقات الحركية أو الذهنية؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }] },
        { key: 'cg_rehab_training', label: 'هل حصلت على تدريبات متخصصة؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }] },
        { key: 'cg_rehab_plan', label: 'هل تستطيع تنفيذ خطة التأهيل الموضوعة من المختص؟', type: 'radio_cards', required: true, options: [{ value: 'yes', label: 'نعم' }, { value: 'no', label: 'لا' }] }
      ]
    },

    // ── Stage 04: Availability (Uber Operational Core) ──
    {
      id: 'work_mode',
      stage: '04',
      type: 'single',
      title: 'ما نظام العمل المناسب لك؟',
      required: true,
      autoAdvance: true,
      options: [
        { value: 'full_time', label: 'دوام كامل', icon: 'fa-briefcase' },
        { value: 'part_time', label: 'دوام جزئي', icon: 'fa-clock' },
        { value: 'on_demand', label: 'حسب الطلب (مثل Uber)', icon: 'fa-bolt' }
      ]
    },
    {
      id: 'available_days',
      stage: '04',
      type: 'multi',
      title: 'ما الأيام المتاحة للعمل؟',
      hint: 'اختر كل الأيام التي يمكنك قبول طلبات فيها.',
      required: true,
      options: [
        { value: 'sat', label: 'السبت' },
        { value: 'sun', label: 'الأحد' },
        { value: 'mon', label: 'الاثنين' },
        { value: 'tue', label: 'الثلاثاء' },
        { value: 'wed', label: 'الأربعاء' },
        { value: 'thu', label: 'الخميس' },
        { value: 'fri', label: 'الجمعة' }
      ]
    },
    {
      id: 'available_shifts',
      stage: '04',
      type: 'multi',
      title: 'ما الفترات المتاحة لك؟',
      required: true,
      options: [
        { value: 'morning', label: 'صباحًا' },
        { value: 'afternoon', label: 'ظهرًا' },
        { value: 'evening', label: 'مساءً' },
        { value: 'night', label: 'ليلًا' },
        { value: '24h', label: '24 ساعة حسب الاتفاق' }
      ]
    },
    {
      id: 'coverage_radius',
      stage: '04',
      type: 'group',
      title: 'التغطية الجغرافية والاستجابة للطوارئ',
      fields: [
        {
          key: 'emergency_requests',
          label: 'هل تستطيع استقبال طلبات طارئة؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'yes', label: 'نعم، أستقبل طوارئ' },
            { value: 'no', label: 'لا، طلبات مجدولة فقط' }
          ]
        },
        {
          key: 'max_distance',
          label: 'ما أقصى مسافة يمكنك الانتقال إليها؟',
          type: 'select',
          required: true,
          options: ['3 كم', '5 كم', '10 كم', '15 كم', '20 كم', 'أكثر من 20 كم']
        },
        {
          key: 'outside_area',
          label: 'هل تستطيع الانتقال خارج منطقتك؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'yes', label: 'نعم' },
            { value: 'maybe', label: 'حسب المسافة' },
            { value: 'no', label: 'لا' }
          ]
        }
      ]
    },
    {
      id: 'arrival_and_transport',
      stage: '04',
      type: 'group',
      title: 'سرعة الوصول ووسيلة الانتقال',
      fields: [
        {
          key: 'arrival_time',
          label: 'كم الوقت الذي تحتاجه عادة للوصول إلى العميل؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'lt_30', label: 'أقل من 30 دقيقة' },
            { value: '30_60', label: '30–60 دقيقة' },
            { value: '60_120', label: '1–2 ساعة' },
            { value: 'depends', label: 'حسب المسافة' }
          ]
        },
        {
          key: 'has_transport',
          label: 'هل تمتلك وسيلة انتقال؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'car', label: 'سيارة' },
            { value: 'motorcycle', label: 'موتوسيكل / سكوتر' },
            { value: 'public', label: 'مواصلات عامة' },
            { value: 'none', label: 'لا' }
          ]
        }
      ]
    },

    // ── Stage 05: Professional Readiness (Streamlined — 2 Fast Cards) ──
    {
      id: 'readiness_quick',
      stage: '05',
      type: 'group',
      title: 'جاهزيتك المهنية والتصرف في الطوارئ',
      hint: 'سؤالان سريعان فقط — وتُناقش المواقف التفصيلية في المقابلة القصيرة.',
      fields: [
        {
          key: 'readiness_home_exp',
          label: 'هل سبق لك تقديم خدمات رعاية منزلية؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'yes_frequent', label: 'نعم، بشكل مستمر' },
            { value: 'yes_some', label: 'نعم، حالات محدودة' },
            { value: 'no', label: 'لا، أول مرة' }
          ]
        },
        {
          key: 'handle_deterioration',
          label: 'إذا لاحظت تدهوراً مفاجئاً في حالة المريض، ماذا تفعل؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'protocol_123', label: 'أقيّم العلامات الحيوية وأتواصل فوراً بالطوارئ (123) والمشرف الطبي والأسرة' },
            { value: 'call_family_wait', label: 'أبلغ الأسرة فقط وأنتظر قرارهم' },
            { value: 'give_meds', label: 'أعطي دواء من تلقاء نفسي دون استشارة' }
          ]
        }
      ]
    },
    {
      id: 'readiness_commitments',
      stage: '05',
      type: 'single_consent',
      title: 'ميثاق الالتزام والجودة في كيور',
      hint: 'اطلع على البنود التالية ثم وافق عليها بعلامة واحدة لإتمام التقديم.',
      required: true,
      terms: [
        'الالتزام التام بموعد الزيارة المحدد.',
        'التعامل باحترام ومهنية مع أسرة المريض.',
        'توثيق بداية ونهاية الزيارة وإثبات الوصول للموقع.',
        'الموافقة على نظام تقييم العملاء بعد كل زيارة.',
        'حماية خصوصية وبيانات المرضى.',
        'الالتزام بنطاق الخدمة وعدم تنفيذ إجراءات خارج اختصاصي.'
      ],
      consentLabel: 'أوافق على جميع بنود ميثاق الالتزام والجودة والخصوصية ونطاق الخدمة في كيور.'
    }
  ];

  // State
  let answers = {};
  let docs = {}; // Separated sensitive docs metadata (NOT stored inside main ops record!)
  let currentIndex = 0;
  let mapInstance = null;
  let mapMarker = null;
  let lastSubmittedRecord = null;

  // DOM
  const $ = id => document.getElementById(id);
  const elIntro = $('poIntro');
  const elStage = $('poStage');
  const elDone = $('poDone');
  const elStepper = $('poStepper');
  const elTopBar = $('poTopBarFill');
  const elCard = $('poCard');
  const elStageChip = $('poStageChip');
  const elQCounter = $('poQCounter');
  const elNotice = $('poNotice');
  const elQTitle = $('poQTitle');
  const elQHint = $('poQHint');
  const elInputArea = $('poInputArea');
  const elError = $('poError');
  const elBackBtn = $('poBackBtn');
  const elNextBtn = $('poNextBtn');
  const elNextLabel = $('poNextLabel');
  const elForm = $('poForm');

  function activeQuestions() {
    return ALL_QUESTIONS.filter(q => !q.when || q.when(answers));
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ answers, currentIndex, updatedAt: new Date().toISOString() }));
    } catch { /* ignore quota */ }
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.answers && Object.keys(parsed.answers).length > 0 ? parsed : null;
    } catch {
      return null;
    }
  }

  function clearDraft() {
    localStorage.removeItem(DRAFT_KEY);
  }

  function loadSubmissions() {
    try {
      return JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveSubmissionLocally(record) {
    const list = loadSubmissions();
    list.unshift(record);
    try {
      localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(list.slice(0, 200)));
    } catch { /* ignore */ }
  }

  function showError(msg) {
    elError.textContent = msg;
    elError.hidden = false;
  }

  function clearError() {
    elError.hidden = true;
    elError.textContent = '';
  }

  function renderStepper(qs, currentQ) {
    const stageOrder = [];
    qs.forEach(q => {
      if (!stageOrder.includes(q.stage)) stageOrder.push(q.stage);
    });
    const curStageIdx = stageOrder.indexOf(currentQ.stage);
    elStepper.innerHTML = stageOrder.map((st, idx) => {
      const meta = STAGES_META[st] || { short: st };
      const cls = idx < curStageIdx ? 'done' : idx === curStageIdx ? 'active' : '';
      return `<div class="po-step-pill ${cls}"><span>${st}</span> ${meta.short}</div>`;
    }).join('');
    elStepper.hidden = false;
  }

  function renderCurrentQuestion() {
    clearError();
    const qs = activeQuestions();
    if (currentIndex >= qs.length) {
      finishSubmission();
      return;
    }
    if (currentIndex < 0) currentIndex = 0;
    const q = qs[currentIndex];

    // Animate card
    elCard.classList.remove('po-anim-enter');
    void elCard.offsetWidth;
    elCard.classList.add('po-anim-enter');

    // Progress & header
    const pct = Math.round(((currentIndex + 1) / qs.length) * 100);
    elTopBar.style.width = `${pct}%`;
    renderStepper(qs, q);
    elStageChip.textContent = STAGES_META[q.stage]?.chip || q.stage;
    elQCounter.textContent = `${currentIndex + 1} / ${qs.length}`;
    elQTitle.textContent = q.title;
    if (q.hint) {
      elQHint.textContent = q.hint;
      elQHint.hidden = false;
    } else {
      elQHint.hidden = true;
    }

    if (q.notice) {
      elNotice.innerHTML = `<i class="fas fa-triangle-exclamation"></i><span>${q.notice}</span>`;
      elNotice.hidden = false;
    } else {
      elNotice.hidden = true;
    }

    elBackBtn.style.visibility = currentIndex === 0 ? 'hidden' : 'visible';
    elNextLabel.textContent = currentIndex === qs.length - 1 ? 'إرسال الطلب' : 'التالي';

    // Destroy old map if leaving map card
    if (q.type !== 'map' && mapInstance) {
      mapInstance.remove();
      mapInstance = null;
      mapMarker = null;
    }

    elInputArea.innerHTML = '';

    if (q.type === 'single') {
      const grid = document.createElement('div');
      grid.className = 'po-choices';
      q.options.forEach(opt => {
        const checked = answers[q.id] === opt.value;
        const label = document.createElement('label');
        label.className = `po-choice${checked ? ' selected' : ''}`;
        label.innerHTML = `
          <input type="radio" name="${q.id}" value="${opt.value}" ${checked ? 'checked' : ''} />
          ${opt.icon ? `<span class="po-choice-icon"><i class="fas ${opt.icon}"></i></span>` : ''}
          <span class="po-choice-text">
            <strong>${opt.label}</strong>
            ${opt.sub ? `<small>${opt.sub}</small>` : ''}
          </span>
        `;
        label.querySelector('input').addEventListener('change', () => {
          answers[q.id] = opt.value;
          saveDraft();
          grid.querySelectorAll('.po-choice').forEach(c => c.classList.remove('selected'));
          label.classList.add('selected');
          if (q.autoAdvance) {
            setTimeout(() => goNext(), 160);
          }
        });
        grid.appendChild(label);
      });
      elInputArea.appendChild(grid);
    } else if (q.type === 'multi') {
      const wrap = document.createElement('div');
      wrap.className = q.options.length > 5 ? 'po-choices po-grid-2' : 'po-chips';
      const cur = Array.isArray(answers[q.id]) ? answers[q.id] : [];
      q.options.forEach(opt => {
        const checked = cur.includes(opt.value);
        const label = document.createElement('label');
        label.className = q.options.length > 5 ? `po-choice${checked ? ' selected' : ''}` : 'po-chip';
        label.innerHTML = `
          <input type="checkbox" name="${q.id}" value="${opt.value}" ${checked ? 'checked' : ''} />
          ${q.options.length > 5 ? `<span class="po-choice-text"><strong>${opt.label}</strong></span>` : `<span>${opt.label}</span>`}
        `;
        label.querySelector('input').addEventListener('change', e => {
          const set = new Set(Array.isArray(answers[q.id]) ? answers[q.id] : []);
          if (e.target.checked) set.add(opt.value);
          else set.delete(opt.value);
          answers[q.id] = [...set];
          label.classList.toggle('selected', e.target.checked);
          saveDraft();
        });
        wrap.appendChild(label);
      });
      elInputArea.appendChild(wrap);
    } else if (q.type === 'group') {
      const grp = document.createElement('div');
      grp.className = 'po-field-group';
      q.fields.forEach(f => {
        const box = document.createElement('div');
        box.className = 'po-field';
        const optText = f.optionalLabel ? ` <span class="po-opt">${f.optionalLabel}</span>` : '';
        box.innerHTML = `<label for="fld_${f.key}">${f.label}${optText}</label>`;

        if (f.type === 'select') {
          const sel = document.createElement('select');
          sel.id = `fld_${f.key}`;
          sel.className = 'po-select';
          sel.innerHTML = `<option value="">— اختر —</option>` + f.options.map(o => `<option value="${o}" ${answers[f.key] === o ? 'selected' : ''}>${o}</option>`).join('');
          sel.addEventListener('change', () => { answers[f.key] = sel.value; saveDraft(); });
          box.appendChild(sel);
        } else if (f.type === 'textarea') {
          const ta = document.createElement('textarea');
          ta.id = `fld_${f.key}`;
          ta.className = 'po-textarea';
          ta.placeholder = f.placeholder || '';
          ta.value = answers[f.key] || '';
          ta.addEventListener('input', () => { answers[f.key] = ta.value; saveDraft(); });
          box.appendChild(ta);
        } else if (f.type === 'radio_cards') {
          const rwrap = document.createElement('div');
          rwrap.className = f.options.length <= 3 ? 'po-chips' : 'po-choices';
          f.options.forEach(opt => {
            const checked = answers[f.key] === opt.value;
            const lbl = document.createElement('label');
            lbl.className = f.options.length <= 3 ? 'po-chip' : `po-choice${checked ? ' selected' : ''}`;
            lbl.innerHTML = `
              <input type="radio" name="fld_${f.key}" value="${opt.value}" ${checked ? 'checked' : ''} />
              <span>${opt.label}</span>
            `;
            lbl.querySelector('input').addEventListener('change', () => {
              answers[f.key] = opt.value;
              saveDraft();
            });
            rwrap.appendChild(lbl);
          });
          box.appendChild(rwrap);
        } else if (f.type === 'chips_multi') {
          const cwrap = document.createElement('div');
          cwrap.className = 'po-chips';
          const cur = Array.isArray(answers[f.key]) ? answers[f.key] : [];
          f.options.forEach(opt => {
            const checked = cur.includes(opt.value);
            const lbl = document.createElement('label');
            lbl.className = 'po-chip';
            lbl.innerHTML = `<input type="checkbox" name="fld_${f.key}" value="${opt.value}" ${checked ? 'checked' : ''} /><span>${opt.label}</span>`;
            lbl.querySelector('input').addEventListener('change', e => {
              const s = new Set(Array.isArray(answers[f.key]) ? answers[f.key] : []);
              if (e.target.checked) s.add(opt.value); else s.delete(opt.value);
              answers[f.key] = [...s];
              saveDraft();
            });
            cwrap.appendChild(lbl);
          });
          box.appendChild(cwrap);
        } else {
          const inp = document.createElement('input');
          inp.id = `fld_${f.key}`;
          inp.type = f.type || 'text';
          inp.className = 'po-input';
          inp.placeholder = f.placeholder || '';
          inp.value = answers[f.key] || '';
          if (f.type === 'tel') inp.dir = 'ltr';
          inp.addEventListener('input', () => { answers[f.key] = inp.value; saveDraft(); });
          box.appendChild(inp);
        }
        grp.appendChild(box);
      });
      elInputArea.appendChild(grp);
    } else if (q.type === 'single_consent') {
      const termsBox = document.createElement('div');
      termsBox.className = 'po-terms-box';
      termsBox.innerHTML = `<ul class="po-terms-list">${q.terms.map(t => `<li>${t}</li>`).join('')}</ul>`;
      elInputArea.appendChild(termsBox);

      const checked = answers[q.id] === true || answers[q.id] === 'yes';
      const consent = document.createElement('label');
      consent.className = 'po-consent-check';
      consent.innerHTML = `
        <input type="checkbox" id="chk_${q.id}" ${checked ? 'checked' : ''} />
        <strong>${q.consentLabel}</strong>
      `;
      consent.querySelector('input').addEventListener('change', e => {
        answers[q.id] = e.target.checked;
        saveDraft();
      });
      elInputArea.appendChild(consent);
    } else if (q.type === 'map') {
      const wrap = document.createElement('div');
      wrap.className = 'po-map-wrap';
      const hasCoords = Boolean(answers.home_lat && answers.home_lng);
      wrap.innerHTML = `
        <div class="po-map-toolbar">
          <button type="button" class="po-btn-ghost" id="poGpsBtn"><i class="fas fa-location-crosshairs"></i> تحديد موقعي الحالي</button>
          <span style="font-size:12.5px;color:#6e728c;">أو اضغط على الخريطة لوضع الدبوس</span>
        </div>
        <div id="poMap"></div>
        <div class="po-coords-readout${hasCoords ? ' saved' : ''}" id="poCoordsReadout">${hasCoords ? `✓ تم حفظ الموقع: ${answers.home_lat} , ${answers.home_lng}` : 'اضغط على الخريطة أو استخدم الزر بالأعلى لتحديد موقعك'}</div>
        <div class="po-map-fallback">
          <label for="fld_home_maps_link">أو الصق رابط موقعك من خرائط جوجل (اختياري)</label>
          <input type="url" id="fld_home_maps_link" class="po-input" dir="ltr" placeholder="https://maps.google.com/?q=..." value="${answers.home_maps_link || ''}" />
        </div>
      `;
      elInputArea.appendChild(wrap);
      const linkInput = $('fld_home_maps_link');
      if (linkInput) {
        linkInput.addEventListener('input', () => {
          answers.home_maps_link = linkInput.value.trim();
          const m = answers.home_maps_link.match(/(-?\d+\.\d+)[,\s]+(-?\d+\.\d+)/);
          if (m) {
            answers.home_lat = Number(m[1]).toFixed(6);
            answers.home_lng = Number(m[2]).toFixed(6);
            const ro = $('poCoordsReadout');
            if (ro) {
              ro.classList.add('saved');
              ro.textContent = `✓ تم استخراج وحفظ الموقع: ${answers.home_lat} , ${answers.home_lng}`;
            }
          }
          saveDraft();
        });
      }
      initMapPicker();
    } else if (q.type === 'uploads') {
      const grid = document.createElement('div');
      grid.className = 'po-upload-grid';
      q.uploads.forEach(u => {
        const existing = docs[u.key];
        const lbl = document.createElement('label');
        lbl.className = `po-upload-box${existing ? ' has-file' : ''}`;
        lbl.innerHTML = `
          <div class="po-upload-info">
            <span class="po-upload-icon"><i class="fas ${existing ? 'fa-check' : u.icon}"></i></span>
            <div>
              <strong>${u.label}</strong>
              <small id="sub_${u.key}">${existing ? `تم اختيار: ${existing.name} (${Math.round(existing.size / 1024)} KB)` : u.sub}</small>
            </div>
          </div>
          <span class="po-upload-badge" id="bdg_${u.key}">${existing ? 'تم الرفع ✓' : 'اختر ملف'}</span>
          <input type="file" accept="image/*,.pdf" />
        `;
        lbl.querySelector('input').addEventListener('change', e => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size > 5 * 1024 * 1024) {
            showError('حجم الملف يتجاوز 5 ميجابايت، يرجى اختيار صورة أصغر.');
            return;
          }
          clearError();
          const reader = new FileReader();
          reader.onload = () => {
            docs[u.key] = {
              name: file.name,
              mimeType: file.type || 'application/octet-stream',
              size: file.size,
              dataUrl: reader.result
            };
            lbl.classList.add('has-file');
            lbl.querySelector('.po-upload-icon').innerHTML = '<i class="fas fa-check"></i>';
            document.getElementById(`sub_${u.key}`).textContent = `تم اختيار: ${file.name} (${Math.round(file.size / 1024)} KB)`;
            document.getElementById(`bdg_${u.key}`).textContent = 'تم الرفع ✓';
          };
          reader.readAsDataURL(file);
        });
        grid.appendChild(lbl);
      });
      elInputArea.appendChild(grid);
    }
  }

  function initMapPicker() {
    const defaultLat = Number(answers.home_lat) || 29.3084; // Fayoum default
    const defaultLng = Number(answers.home_lng) || 30.8428;
    const readout = $('poCoordsReadout');

    if (typeof L === 'undefined') {
      if (readout) readout.textContent = 'تعذر تحميل الخريطة — يمكنك لصق رابط خرائط جوجل بالأسفل أو المتابعة';
      return;
    }

    setTimeout(() => {
      const mapEl = $('poMap');
      if (!mapEl) return;
      try {
        mapInstance = L.map(mapEl, { zoomControl: true }).setView([defaultLat, defaultLng], answers.home_lat ? 14 : 11);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap'
        }).addTo(mapInstance);

        // Fix rendering inside animated/hidden card containers
        setTimeout(() => { if (mapInstance) mapInstance.invalidateSize(); }, 250);
        setTimeout(() => { if (mapInstance) mapInstance.invalidateSize(); }, 600);

        function setPin(lat, lng) {
          answers.home_lat = Number(lat).toFixed(6);
          answers.home_lng = Number(lng).toFixed(6);
          answers.home_maps_link = `https://www.google.com/maps?q=${answers.home_lat},${answers.home_lng}`;
          const linkInp = $('fld_home_maps_link');
          if (linkInp) linkInp.value = answers.home_maps_link;
          if (mapMarker) mapMarker.setLatLng([lat, lng]);
          else mapMarker = L.marker([lat, lng], { draggable: true }).addTo(mapInstance).on('dragend', ev => {
            const p = ev.target.getLatLng();
            setPin(p.lat, p.lng);
          });
          if (readout) {
            readout.classList.add('saved');
            readout.textContent = `✓ تم حفظ الموقع: ${answers.home_lat} , ${answers.home_lng}`;
          }
          clearError();
          saveDraft();
        }

        if (answers.home_lat && answers.home_lng) setPin(defaultLat, defaultLng);
        mapInstance.on('click', e => setPin(e.latlng.lat, e.latlng.lng));

        const gpsBtn = $('poGpsBtn');
        if (gpsBtn) {
          gpsBtn.addEventListener('click', () => {
            if (!navigator.geolocation) {
              showError('المتصفح لا يدعم GPS — اضغط على الخريطة أو الصق رابط خرائط جوجل بالأسفل.');
              return;
            }
            gpsBtn.disabled = true;
            gpsBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جارٍ تحديد الموقع...';
            navigator.geolocation.getCurrentPosition(pos => {
              gpsBtn.disabled = false;
              gpsBtn.innerHTML = '<i class="fas fa-check"></i> تم تحديد موقعك';
              const { latitude, longitude } = pos.coords;
              if (mapInstance) mapInstance.setView([latitude, longitude], 15);
              setPin(latitude, longitude);
            }, () => {
              gpsBtn.disabled = false;
              gpsBtn.innerHTML = '<i class="fas fa-location-crosshairs"></i> إعادة المحاولة';
              showError('تعذر الوصول للـ GPS (تأكد من تفعيل الموقع أو السماح للمتصفح) — اضغط على الخريطة أو الصق رابط جوجل بالأسفل.');
            }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 });
          });
        }
      } catch {
        if (readout) readout.textContent = 'يمكنك لصق رابط خرائط جوجل بالأسفل أو المتابعة';
      }
    }, 80);
  }

  function validateCurrent(q) {
    if (q.type === 'single') {
      if (q.required && !answers[q.id]) return 'من فضلك اختر إجابة واحدة للمتابعة.';
    } else if (q.type === 'single_consent') {
      if (q.required && answers[q.id] !== true && answers[q.id] !== 'yes') {
        return 'من فضلك ضع علامة الموافقة على الشروط وميثاق الالتزام لإتمام التقديم.';
      }
    } else if (q.type === 'multi') {
      const val = Array.isArray(answers[q.id]) ? answers[q.id] : [];
      if (q.required && val.length === 0) return 'من فضلك اختر خياراً واحداً على الأقل.';
      if (q.requireAll && val.length < q.options.length) return 'لإتمام التقديم، يلزم الموافقة على جميع بنود الالتزام والجودة.';
    } else if (q.type === 'group') {
      for (const f of q.fields) {
        const v = answers[f.key];
        const isArr = Array.isArray(v);
        const empty = isArr ? v.length === 0 : !String(v || '').trim();
        if (f.required && empty) return `من فضلك استكمل حقل: ${f.label}`;
        if (!empty && f.minLen && String(v).trim().length < f.minLen) return `حقل "${f.label}" قصير جداً.`;
        if (!empty && f.pattern && !f.pattern.test(String(v).replace(/\s+/g, ''))) return f.patternMsg || `قيمة غير صحيحة في: ${f.label}`;
      }
    }
    return null;
  }

  function goNext() {
    const qs = activeQuestions();
    const q = qs[currentIndex];
    if (!q) return;
    const err = validateCurrent(q);
    if (err) {
      showError(err);
      return;
    }
    clearError();
    currentIndex += 1;
    saveDraft();
    renderCurrentQuestion();
  }

  function goBack() {
    if (currentIndex > 0) {
      currentIndex -= 1;
      saveDraft();
      renderCurrentQuestion();
    }
  }

  // ── Hidden Stage 7: Internal Intelligence Scoring (NOT shown to applicant) ──
  function computeInternalScores(a, docsObj, meta) {
    const isN = meta?.track === 'nurse';
    const identityScore = (a.full_name && a.phone_primary && a.dob && a.address_detail ? 70 : 40)
      + (a.home_lat && a.home_lng ? 15 : 0)
      + (docsObj.doc_national_id ? 15 : 0);

    let qualificationScore = 0;
    let experienceScore = 0;
    let serviceCapability = 0;

    if (isN) {
      const degMap = { bsc_nursing: 50, technical_institute: 40, nursing_diploma: 32, other: 20 };
      qualificationScore = (degMap[a.education_degree] || 0)
        + (a.syndicate_member === 'yes' ? 20 : 0)
        + (a.license_status === 'valid' ? 20 : a.license_status === 'needs_renewal' ? 10 : 0)
        + (docsObj.doc_degree ? 5 : 0)
        + (docsObj.doc_license ? 5 : 0);

      const expMap = { lt_1: 20, '1_2': 40, '2_4': 65, '4_6': 85, gt_6: 100 };
      experienceScore = expMap[a.years_experience] || 0;

      const svcCount = Array.isArray(a.nurse_services) ? a.nurse_services.length : 0;
      serviceCapability = Math.min(100, svcCount * 10 + (a.has_certs === 'yes' ? 10 : 0));
    } else {
      // Caregiver separate rubric (NO mixing with nurse medical scoring!)
      qualificationScore = a.cg_rehab_training === 'yes' ? 80 : 60;
      const yesCount = Object.entries(a)
        .filter(([k, v]) => k.startsWith('cg_') && v === 'yes').length;
      experienceScore = Math.min(100, yesCount * 22);
      serviceCapability = Math.min(100, 50 + (Array.isArray(a.cg_child_ages) ? a.cg_child_ages.length * 12 : 25));
    }

    const days = Array.isArray(a.available_days) ? a.available_days.length : 0;
    const shifts = Array.isArray(a.available_shifts) ? a.available_shifts.length : 0;
    const availabilityScore = Math.min(100,
      days * 8 + shifts * 8 + (a.emergency_requests === 'yes' ? 16 : 0) + (a.work_mode === 'full_time' || a.work_mode === 'on_demand' ? 10 : 6)
    );

    const distMap = { '3 كم': 40, '5 كم': 55, '10 كم': 75, '15 كم': 85, '20 كم': 95, 'أكثر من 20 كم': 100 };
    const geoScore = Math.min(100, (distMap[a.max_distance] || 50) + (a.has_transport === 'car' || a.has_transport === 'motorcycle' ? 10 : 0));

    const readinessScore = Math.min(100,
      (a.readiness_home_exp === 'yes_frequent' ? 50 : a.readiness_home_exp === 'yes_some' ? 35 : 20)
      + (a.handle_deterioration === 'protocol_123' ? 50 : a.handle_deterioration === 'call_family_wait' ? 25 : 0)
    );

    const consented = a.readiness_commitments === true || a.readiness_commitments === 'yes';
    const reliabilityInitial = (consented ? 75 : 30)
      + (a.arrival_time === 'lt_30' ? 20 : a.arrival_time === '30_60' ? 15 : 10);

    const total = Math.round(
      identityScore * 0.12 +
      qualificationScore * 0.18 +
      experienceScore * 0.15 +
      serviceCapability * 0.12 +
      availabilityScore * 0.15 +
      geoScore * 0.08 +
      readinessScore * 0.12 +
      reliabilityInitial * 0.08
    );

    let recommendedStatus = 'طلب جديد';
    if (isN && a.license_status === 'no') recommendedStatus = 'مستندات ناقصة';
    else if (a.handle_deterioration === 'give_meds') recommendedStatus = 'يحتاج مراجعة وتدريب';
    else if (total >= 80) recommendedStatus = 'طلب جديد (أولوية مراجعة عالية)';

    return {
      identity_verification: Math.min(100, identityScore),
      qualification: Math.min(100, qualificationScore),
      experience: Math.min(100, experienceScore),
      service_capability: Math.min(100, serviceCapability),
      availability: Math.min(100, availabilityScore),
      geographic_coverage: Math.min(100, geoScore),
      professional_readiness: Math.min(100, readinessScore),
      reliability_initial: Math.min(100, reliabilityInitial),
      initial_score_100: Math.min(100, total),
      review_status: 'طلب جديد',
      internal_recommendation: recommendedStatus
    };
  }

  function joinVal(v) {
    return Array.isArray(v) ? v.join(' | ') : (v ?? '');
  }

  function buildRecord() {
    const meta = getProviderMeta(answers);
    const id = 'CURE-' + Date.now().toString(36).toUpperCase().slice(-6);
    const submittedAt = new Date().toISOString();
    const scores = computeInternalScores(answers, docs, meta);

    // Separated verification payload (sensitive metadata only!)
    const verification = {
      application_id: id,
      submitted_at: submittedAt,
      full_name: answers.full_name || '',
      phone_primary: answers.phone_primary || '',
      track: meta?.track || '',
      doc_degree_uploaded: Boolean(docs.doc_degree),
      doc_degree_name: docs.doc_degree?.name || '',
      doc_license_uploaded: Boolean(docs.doc_license),
      doc_license_name: docs.doc_license?.name || '',
      doc_national_id_uploaded: Boolean(docs.doc_national_id),
      doc_national_id_name: docs.doc_national_id?.name || '',
      verification_status: 'قيد مراجعة البيانات',
      reviewer_notes: ''
    };

    return {
      id,
      submitted_at: submittedAt,
      track: meta?.track || 'nurse',
      provider_type: answers.provider_type || '',
      provider_type_label: meta?.label || '',
      answers: { ...answers },
      scores,
      verification,
      // Include raw base64 ONLY for live Apps Script Drive upload (never saved in local ops list!)
      _files_for_upload: Object.entries(docs).map(([k, v]) => ({
        key: k, name: v.name, mimeType: v.mimeType, dataUrl: v.dataUrl
      }))
    };
  }

  async function finishSubmission() {
    elNextBtn.disabled = true;
    const record = buildRecord();
    lastSubmittedRecord = record;

    // Save ops record locally WITHOUT raw base64 files
    const localRecord = { ...record };
    delete localRecord._files_for_upload;
    saveSubmissionLocally(localRecord);
    clearDraft();

    // Update UI
    elStage.hidden = true;
    elStepper.hidden = true;
    elTopBar.style.width = '100%';
    elDone.hidden = false;
    $('poRefId').textContent = record.id;
    $('poRefTrack').textContent = record.provider_type_label;
    $('poSyncStatus').textContent = 'جارٍ المزامنة...';
    elNextBtn.disabled = false;

    // Sync to Google Sheets (Apps Script Web App) if configured
    const endpoint = window.CURE_PROVIDER_CONFIG?.appsScriptUrl || '';
    if (!endpoint) {
      $('poSyncStatus').textContent = 'محفوظ محلياً (جاهز للتحميل Excel)';
      return;
    }

    try {
      const formBody = new URLSearchParams({
        form_type: 'provider_onboarding',
        token: window.CURE_PROVIDER_CONFIG?.ingestToken || '',
        provider_payload: JSON.stringify(record)
      });
      const res = await fetch(endpoint, { method: 'POST', body: formBody });
      if (res.ok) {
        $('poSyncStatus').textContent = 'تم الحفظ في Google Sheets ✓';
      } else {
        $('poSyncStatus').textContent = 'محفوظ محلياً — تعذر الاتصال بالشيت';
      }
    } catch {
      $('poSyncStatus').textContent = 'محفوظ محلياً — جاهز للتحميل Excel';
    }
  }

  // ── Excel (.xlsx) Multi-Sheet Export ──
  function toNurseRow(r) {
    const a = r.answers || {};
    const s = r.scores || {};
    return {
      'رقم الطلب': r.id,
      'تاريخ التقديم': r.submitted_at,
      'حالة القبول': s.review_status || 'طلب جديد',
      'التوصية الداخلية': s.internal_recommendation || '',
      'الاسم بالكامل': a.full_name || '',
      'الهاتف الأساسي': a.phone_primary || '',
      'هاتف الطوارئ': a.phone_emergency || '',
      'تاريخ الميلاد': a.dob || '',
      'النوع': a.gender || '',
      'المحافظة': a.governorate || '',
      'المدينة / المركز': a.city_center || '',
      'المنطقة / الحي': a.district || '',
      'العنوان التفصيلي': a.address_detail || '',
      'Lat': a.home_lat || '',
      'Lng': a.home_lng || '',
      'التصنيف': r.provider_type_label || '',
      'المؤهل الدراسي': a.education_degree || '',
      'مقيد بالنقابة': a.syndicate_member || '',
      'حالة الترخيص': a.license_status || '',
      'سنوات الخبرة': a.years_experience || '',
      'جهات العمل السابقة': joinVal(a.previous_workplaces),
      'يعمل حالياً بجهة أخرى': a.currently_employed || '',
      'الخدمات المتقنة': joinVal(a.nurse_services),
      'شهادات/دورات': a.has_certs || '',
      'تفاصيل الدورات': a.certs_detail || '',
      'نظام العمل': a.work_mode || '',
      'الأيام المتاحة': joinVal(a.available_days),
      'الفترات المتاحة': joinVal(a.available_shifts),
      'يستقبل طوارئ': a.emergency_requests || '',
      'أقصى مسافة': a.max_distance || '',
      'انتقال خارج المنطقة': a.outside_area || '',
      'زمن الوصول': a.arrival_time || '',
      'وسيلة الانتقال': a.has_transport || '',
      'خبرة رعاية منزلية': a.readiness_home_exp || '',
      'التصرف في التدهور': a.handle_deterioration || '',
      'الموافقة على الشروط والميثاق': (a.readiness_commitments === true || a.readiness_commitments === 'yes') ? 'موافق' : 'غير موافق',
      'رابط الخريطة': a.home_maps_link || '',
      'Identity Verification': s.identity_verification ?? '',
      'Qualification': s.qualification ?? '',
      'Experience': s.experience ?? '',
      'Service Capability': s.service_capability ?? '',
      'Availability': s.availability ?? '',
      'Geographic Coverage': s.geographic_coverage ?? '',
      'Professional Readiness': s.professional_readiness ?? '',
      'Reliability (Initial)': s.reliability_initial ?? '',
      'Initial Score (/100)': s.initial_score_100 ?? ''
    };
  }

  function toCaregiverRow(r) {
    const a = r.answers || {};
    const s = r.scores || {};
    return {
      'رقم الطلب': r.id,
      'تاريخ التقديم': r.submitted_at,
      'حالة القبول': s.review_status || 'طلب جديد',
      'التوصية الداخلية': s.internal_recommendation || '',
      'الاسم بالكامل': a.full_name || '',
      'الهاتف الأساسي': a.phone_primary || '',
      'هاتف الطوارئ': a.phone_emergency || '',
      'تاريخ الميلاد': a.dob || '',
      'النوع': a.gender || '',
      'المحافظة': a.governorate || '',
      'المدينة / المركز': a.city_center || '',
      'المنطقة / الحي': a.district || '',
      'Lat': a.home_lat || '',
      'Lng': a.home_lng || '',
      'نوع المرافق (غير طبي)': r.provider_type_label || '',
      'خبرة كبار السن': a.cg_elderly_exp || '',
      'محدودي الحركة': a.cg_elderly_mobility_pts || '',
      'المساعدة بالحركة': a.cg_elderly_transfer || '',
      'الأنشطة اليومية والنظافة': a.cg_elderly_adl || '',
      'الخرف / الزهايمر': a.cg_elderly_dementia || '',
      'خبرة الأطفال': a.cg_child_exp || '',
      'فئات أعمار الأطفال': joinVal(a.cg_child_ages),
      'الالتزام بجدول يومي': a.cg_child_schedule || '',
      'ذوي الاحتياجات الخاصة': a.cg_child_special || '',
      'فئات التأهيل': a.cg_rehab_groups || '',
      'خبرة التوحد': a.cg_rehab_autism || '',
      'إعاقات حركية/ذهنية': a.cg_rehab_disabilities || '',
      'تدريبات متخصصة': a.cg_rehab_training || '',
      'تنفيذ خطة المختص': a.cg_rehab_plan || '',
      'نظام العمل': a.work_mode || '',
      'الأيام المتاحة': joinVal(a.available_days),
      'الفترات المتاحة': joinVal(a.available_shifts),
      'أقصى مسافة': a.max_distance || '',
      'زمن الوصول': a.arrival_time || '',
      'وسيلة الانتقال': a.has_transport || '',
      'Identity Verification': s.identity_verification ?? '',
      'Availability': s.availability ?? '',
      'Geographic Coverage': s.geographic_coverage ?? '',
      'Professional Readiness': s.professional_readiness ?? '',
      'Reliability (Initial)': s.reliability_initial ?? '',
      'Initial Score (/100)': s.initial_score_100 ?? ''
    };
  }

  function toVerificationRow(r) {
    const v = r.verification || {};
    return {
      'رقم الطلب': r.id,
      'تاريخ التقديم': r.submitted_at,
      'الاسم بالكامل': v.full_name || '',
      'الهاتف الأساسي': v.phone_primary || '',
      'المسار': v.track || '',
      'صورة المؤهل مرفوعة': v.doc_degree_uploaded ? 'نعم' : 'لا',
      'اسم ملف المؤهل': v.doc_degree_name || '',
      'إثبات القيد/الترخيص مرفوع': v.doc_license_uploaded ? 'نعم' : 'لا',
      'اسم ملف الترخيص': v.doc_license_name || '',
      'بطاقة الهوية مرفوعة': v.doc_national_id_uploaded ? 'نعم' : 'لا',
      'اسم ملف الهوية': v.doc_national_id_name || '',
      'حالة التحقق': v.verification_status || 'قيد مراجعة البيانات',
      'ملاحظات اللجنة': v.reviewer_notes || ''
    };
  }

  function exportToExcel(records, filename) {
    if (!records || records.length === 0) {
      alert('لا توجد طلبات محفوظة للتصدير بعد.');
      return;
    }
    const nurses = records.filter(r => r.track === 'nurse').map(toNurseRow);
    const caregivers = records.filter(r => r.track === 'caregiver').map(toCaregiverRow);
    const verifications = records.map(toVerificationRow);

    if (typeof XLSX !== 'undefined') {
      const wb = XLSX.utils.book_new();
      const wsNurses = XLSX.utils.json_to_sheet(nurses.length ? nurses : [{ 'ملاحظة': 'لا توجد طلبات تمريض بعد' }]);
      const wsCare = XLSX.utils.json_to_sheet(caregivers.length ? caregivers : [{ 'ملاحظة': 'لا توجد طلبات مرافقين بعد' }]);
      const wsVer = XLSX.utils.json_to_sheet(verifications);
      wb.Workbook = { Views: [{ RTL: true }] };
      XLSX.utils.book_append_sheet(wb, wsNurses, 'Providers_Ops');
      XLSX.utils.book_append_sheet(wb, wsCare, 'Caregivers_Ops');
      XLSX.utils.book_append_sheet(wb, wsVer, 'Providers_Verification');
      XLSX.writeFile(wb, filename);
    } else {
      exportToCsv(records);
    }
  }

  function exportToCsv(records) {
    if (!records || records.length === 0) {
      alert('لا توجد طلبات محفوظة للتصدير بعد.');
      return;
    }
    const rows = records.map(r => (r.track === 'caregiver' ? toCaregiverRow(r) : toNurseRow(r)));
    const headers = [...new Set(rows.flatMap(Object.keys))];
    const esc = val => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows.map(r => headers.map(h => esc(r[h])).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `CURE_Providers_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  // ── Init & Event Bindings ──
  function init() {
    const draft = loadDraft();
    if (draft) {
      $('poResumeBanner').hidden = false;
      $('poResumeBtn').addEventListener('click', () => {
        answers = draft.answers || {};
        currentIndex = Math.max(0, Number(draft.currentIndex) || 0);
        elIntro.hidden = true;
        elStage.hidden = false;
        renderCurrentQuestion();
      });
      $('poResetDraftBtn').addEventListener('click', () => {
        clearDraft();
        answers = {};
        docs = {};
        currentIndex = 0;
        $('poResumeBanner').hidden = true;
      });
    }

    $('poStartBtn').addEventListener('click', () => {
      elIntro.hidden = true;
      elStage.hidden = false;
      renderCurrentQuestion();
    });

    elBackBtn.addEventListener('click', goBack);
    elForm.addEventListener('submit', e => {
      e.preventDefault();
      goNext();
    });

    // Keyboard Enter shortcut (ignore inside textarea)
    document.addEventListener('keydown', e => {
      if (elStage.hidden) return;
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        goNext();
      }
    });

    // Download current application
    $('poDownloadMineBtn').addEventListener('click', () => {
      if (lastSubmittedRecord) exportToExcel([lastSubmittedRecord], `CURE_Provider_${lastSubmittedRecord.id}.xlsx`);
    });

    // Admin Export Modal
    const modal = $('poExportModal');
    $('poExportBtn').addEventListener('click', () => {
      const list = loadSubmissions();
      $('poExportStat').textContent = `عدد الطلبات المحفوظة محلياً: ${list.length}`;
      modal.hidden = false;
    });
    $('poExportClose').addEventListener('click', () => { modal.hidden = true; });
    modal.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });
    $('poDownloadAllXlsx').addEventListener('click', () => {
      exportToExcel(loadSubmissions(), `CURE_Providers_All_${new Date().toISOString().slice(0, 10)}.xlsx`);
    });
    $('poDownloadCsv').addEventListener('click', () => {
      exportToCsv(loadSubmissions());
    });
  }

  init();
})();
