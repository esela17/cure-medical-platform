/* ═══════════════════════════════════════════════════════════════
   CURE — Provider Onboarding Engine (7-Section Clinical Onboarding)
   Matches full 7-section Nurse Onboarding spec + Caregiver track
   Dual Persistence: Google Apps Script (Google Sheets) + .xlsx
   ═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const DRAFT_KEY = 'cure_provider_draft_v2';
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
      value: 'nurse_junior',
      track: 'nurse',
      label: 'ممرض / ممرضة – حديث التخرج أو خبرة أقل من سنتين',
      sub: 'يتطلب شهادة التخرج، الامتياز، الترخيص، وكارنيه النقابة',
      icon: 'fa-user-doctor'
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
    '01': { chip: 'القسم 1 · المعلومات الشخصية', short: 'المعلومات الشخصية' },
    '02': { chip: 'القسم 2 · المؤهل والأوراق القانونية', short: 'المؤهل والأوراق' },
    '03': { chip: 'القسم 3 · الخبرة المهنية', short: 'الخبرة المهنية' },
    '04': { chip: 'القسم 4 · التمريض المنزلي', short: 'التمريض المنزلي' },
    '05': { chip: 'القسم 5 · التوافر ومناطق الخدمة', short: 'التوافر والمناطق' },
    '06': { chip: 'القسم 6 · التقييم والموثوقية', short: 'التقييم والموثوقية' },
    '07': { chip: 'القسم 7 · الانضمام إلى CURE', short: 'الانضمام لـ CURE' },
    'CG': { chip: 'ملف المرافق (غير طبي)', short: 'ملف المرافق' },
  };

  function getProviderMeta(a) {
    return PROVIDER_TYPES.find(t => t.value === a.provider_type) || null;
  }
  function isNurse(a) {
    return !a.provider_type || getProviderMeta(a)?.track === 'nurse';
  }
  function isCaregiver(a) {
    return getProviderMeta(a)?.track === 'caregiver';
  }
  function caregiverSub(a) {
    return getProviderMeta(a)?.subType || null;
  }

  const ALL_QUESTIONS = [
    // ── القسم الأول: المعلومات الشخصية (Personal Information) ──
    {
      id: 'provider_type',
      stage: '01',
      type: 'single',
      title: 'اختر التخصص / المسار الذي تتقدم له',
      hint: 'يتكيف النموذج تلقائياً حسب مسارك الطبي أو التمريضي.',
      required: true,
      autoAdvance: true,
      options: PROVIDER_TYPES
    },
    {
      id: 'identity_basics',
      stage: '01',
      type: 'group',
      title: 'المعلومات الشخصية الأساسية',
      hint: 'أدخل الاسم والسن والنوع كما في بطاقة الرقم القومي.',
      fields: [
        { key: 'full_name', label: 'الاسم بالكامل', type: 'text', placeholder: 'الاسم رباعي كما في البطاقة', required: true, minLen: 5 },
        { key: 'age', label: 'السن', type: 'number', placeholder: 'مثال: 26', required: true },
        {
          key: 'gender',
          label: 'النوع',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'ذكر', label: 'ذكر', icon: 'fa-mars' },
            { value: 'أنثى', label: 'أنثى', icon: 'fa-venus' }
          ]
        }
      ]
    },
    {
      id: 'identity_phones',
      stage: '01',
      type: 'group',
      title: 'أرقام التواصل',
      fields: [
        { key: 'phone_primary', label: 'رقم الهاتف الأساسي', type: 'tel', placeholder: '01XXXXXXXXX', required: true, pattern: /^(\+?2)?01[0125]\d{8}$/, patternMsg: 'من فضلك أدخل رقم موبايل مصري صحيح (11 رقم).' },
        { key: 'phone_whatsapp', label: 'رقم واتساب', type: 'tel', placeholder: '01XXXXXXXXX', required: true, pattern: /^(\+?2)?01[0125]\d{8}$/, patternMsg: 'من فضلك أدخل رقم واتساب مصري صحيح (11 رقم).' }
      ]
    },
    {
      id: 'identity_address',
      stage: '01',
      type: 'group',
      title: 'العنوان الحالي بالتفصيل والمواصلات',
      fields: [
        { key: 'governorate', label: 'المحافظة', type: 'select', required: true, options: EGYPT_GOVS },
        { key: 'city_center', label: 'المدينة / المركز', type: 'text', placeholder: 'مثال: 6 أكتوبر / الشيخ زايد / الفيوم / مدينة نصر', required: true },
        { key: 'district', label: 'المنطقة / الحي', type: 'text', placeholder: 'مثال: الحي المتميز / الحادقة / التجمع الخامس', required: true },
        { key: 'address_detail', label: 'العنوان الحالي بالتفصيل', type: 'text', placeholder: 'الشارع، رقم العمارة، الدور، علامة مميزة', required: true },
        {
          key: 'has_transport',
          label: 'هل لديك وسيلة مواصلات خاصة؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'سيارة', label: 'سيارة.' },
            { value: 'دراجة نارية', label: 'دراجة نارية.' },
            { value: 'المواصلات العامة', label: 'لا، أعتمد على المواصلات العامة.' },
            { value: 'أخرى', label: 'أخرى.' }
          ]
        }
      ]
    },
    {
      id: 'home_location',
      stage: '01',
      type: 'map',
      title: 'تحديد موقعك على الخريطة (اختياري)',
      hint: 'يساعدنا على ترشيح أقرب الطلبات إليك وتقليل زمن الوصول.',
      required: false
    },
    {
      id: 'personal_docs',
      stage: '01',
      type: 'uploads',
      title: 'المستندات الشخصية (الصورة الشخصية والبطاقة)',
      hint: 'تُحفظ المستندات بشكل آمن ومشفر للتحقق من الهوية فقط.',
      uploads: [
        { key: 'doc_personal_photo', label: 'إرفاق صورة شخصية حديثة', sub: 'صورة واضحة للوجه (حتى 5MB)', icon: 'fa-camera' },
        { key: 'doc_national_id_front', label: 'إرفاق صورة بطاقة الرقم القومي (الأمام)', sub: 'صورة واضحة أو PDF (حتى 5MB)', icon: 'fa-id-card' },
        { key: 'doc_national_id_back', label: 'إرفاق صورة بطاقة الرقم القومي (الخلف)', sub: 'صورة واضحة أو PDF (حتى 5MB)', icon: 'fa-id-card' }
      ]
    },

    // ── القسم الثاني: المؤهل والأوراق القانونية (Education & Legal Documents) ──
    {
      id: 'education_and_legal',
      stage: '02',
      when: isNurse,
      type: 'group',
      title: 'المؤهل الدراسي والتراخيص القانونية',
      fields: [
        {
          key: 'education_degree',
          label: 'المؤهل الدراسي',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'بكالوريوس تمريض', label: 'بكالوريوس تمريض' },
            { value: 'معهد فني تمريض', label: 'معهد فني تمريض' },
            { value: 'دبلوم تمريض', label: 'دبلوم تمريض' },
            { value: 'أخرى', label: 'أخرى' }
          ]
        },
        {
          key: 'license_status',
          label: 'ترخيص مزاولة مهنة التمريض من وزارة الصحة',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'سارٍ', label: 'سارٍ وموجود' },
            { value: 'يحتاج تجديد', label: 'يحتاج تجديد' },
            { value: 'غير متوفر', label: 'غير متوفر' }
          ]
        },
        {
          key: 'syndicate_member',
          label: 'كارنيه نقابة التمريض',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'نعم', label: 'نعم، مقيد ومعي الكارنيه' },
            { value: 'لا', label: 'لا' }
          ]
        }
      ]
    },
    {
      id: 'legal_docs_uploads',
      stage: '02',
      when: isNurse,
      type: 'uploads',
      title: 'إرفاق المؤهل والأوراق القانونية',
      hint: 'يمكنك إرفاق الأوراق المتوفرة الآن (والفيش الجنائي يمكن تقديمه فيما بعد).',
      uploads: [
        { key: 'doc_degree', label: 'أصل شهادة التخرج', sub: 'صورة واضحة أو PDF', icon: 'fa-graduation-cap' },
        { key: 'doc_internship', label: 'شهادة إتمام سنة الامتياز', sub: 'صورة واضحة أو PDF', icon: 'fa-certificate' },
        { key: 'doc_license', label: 'ترخيص مزاولة مهنة التمريض من وزارة الصحة', sub: 'صورة واضحة أو PDF', icon: 'fa-shield-halved' },
        { key: 'doc_syndicate', label: 'كارنيه نقابة التمريض', sub: 'صورة واضحة أو PDF', icon: 'fa-id-badge' },
        { key: 'doc_criminal_record', label: 'فيش جنائي حديث (يمكن تقديمه فيما بعد)', sub: 'اختياري الآن — مطلوب قبل التفعيل النهائي', icon: 'fa-file-shield' }
      ]
    },
    {
      id: 'training_certs',
      stage: '02',
      when: isNurse,
      type: 'group',
      title: 'الشهادات التدريبية التخصصية',
      fields: [
        {
          key: 'has_certs',
          label: 'هل لديك شهادات تدريب تخصصية أخرى؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'نعم', label: 'نعم' },
            { value: 'لا', label: 'لا' }
          ]
        },
        { key: 'certs_detail', label: 'إذا كانت الإجابة نعم، يرجى ذكرها بالتفصيل', type: 'textarea', placeholder: 'مثال: BLS، ALS، مكافحة عدوى، عناية مركزة، طوارئ...', required: false, optionalLabel: '(اختياري)' }
      ]
    },

    // ── القسم الثالث: الخبرة المهنية (Professional Experience) ──
    {
      id: 'prof_exp_basics',
      stage: '03',
      when: isNurse,
      type: 'group',
      title: 'الخبرة العملية والوضع الوظيفي الحالي',
      fields: [
        {
          key: 'years_experience',
          label: 'كم عدد سنوات خبرتك العملية في مجال التمريض؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'حديث التخرج', label: 'حديث التخرج.' },
            { value: 'أقل من سنة', label: 'أقل من سنة.' },
            { value: 'من سنة إلى 3 سنوات', label: 'من سنة إلى 3 سنوات.' },
            { value: 'من 3 إلى 5 سنوات', label: 'من 3 إلى 5 سنوات.' },
            { value: 'أكثر من 5 سنوات', label: 'أكثر من 5 سنوات.' }
          ]
        },
        {
          key: 'currently_employed',
          label: 'هل تعمل حالياً في مستشفى أو مركز طبي؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'نعم، دوام كامل', label: 'نعم، دوام كامل.' },
            { value: 'نعم، دوام جزئي', label: 'نعم، دوام جزئي.' },
            { value: 'لا، متفرغ للعمل الحر', label: 'لا، متفرغ للعمل الحر.' }
          ]
        }
      ]
    },
    {
      id: 'worked_departments',
      stage: '03',
      when: isNurse,
      type: 'multi',
      title: 'ما الأقسام التي سبق لك العمل بها؟',
      hint: 'يمكن اختيار أكثر من إجابة.',
      required: true,
      options: [
        { value: 'ICU – العناية المركزة', label: 'ICU – العناية المركزة.' },
        { value: 'ER – الطوارئ', label: 'ER – الطوارئ.' },
        { value: 'NICU – عناية حديثي الولادة', label: 'NICU – عناية حديثي الولادة.' },
        { value: 'العمليات', label: 'العمليات.' },
        { value: 'الأقسام الداخلية', label: 'الأقسام الداخلية.' },
        { value: 'الغسيل الكلوي', label: 'الغسيل الكلوي.' },
        { value: 'الأطفال', label: 'الأطفال.' },
        { value: 'الباطنة', label: 'الباطنة.' },
        { value: 'أخرى', label: 'أخرى.' }
      ]
    },
    {
      id: 'prof_hospitals_and_certs',
      stage: '03',
      when: isNurse,
      type: 'group',
      title: 'جهات العمل السابقة وشهادات الخبرة',
      fields: [
        { key: 'previous_hospital_names', label: 'ما أسماء المستشفيات أو المراكز الطبية التي سبق لك العمل بها؟', type: 'textarea', placeholder: 'اكتب أسماء المستشفيات أو المراكز الطبية ومدة العمل إن أمكن...', required: true },
        {
          key: 'has_experience_certs',
          label: 'هل لديك شهادات خبرة موثقة؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'نعم', label: 'نعم.' },
            { value: 'لا', label: 'لا.' }
          ]
        }
      ]
    },
    {
      id: 'prof_docs_uploads',
      stage: '03',
      when: isNurse,
      type: 'uploads',
      title: 'إرفاق شهادات الخبرة والسيرة الذاتية (CV)',
      hint: 'ارفق شهادات الخبرة (إن وجدت) والسيرة الذاتية بصيغة صورة أو PDF.',
      uploads: [
        { key: 'doc_experience_certs', label: 'إرفاق شهادات الخبرة', sub: 'صورة واضحة أو PDF', icon: 'fa-award' },
        { key: 'doc_cv', label: 'إرفاق السيرة الذاتية (CV)', sub: 'ملف PDF أو صورة واضحة', icon: 'fa-file-lines' }
      ]
    },

    // ── القسم الرابع: الخبرة في التمريض المنزلي (Home Healthcare Experience) ──
    {
      id: 'home_care_exp',
      stage: '04',
      when: isNurse,
      type: 'single',
      title: 'هل سبق لك العمل في تقديم خدمات التمريض المنزلي؟',
      required: true,
      autoAdvance: true,
      options: [
        { value: 'نعم، بشكل مستمر', label: 'نعم، بشكل مستمر.' },
        { value: 'نعم، من حين لآخر', label: 'نعم، من حين لآخر.' },
        { value: 'لا، ولدي استعداد', label: 'لا، ولكن لدي استعداد للعمل في هذا المجال.' }
      ]
    },
    {
      id: 'home_care_areas',
      stage: '04',
      when: isNurse,
      type: 'multi',
      title: 'في أي مناطق سبق لك تقديم خدمات التمريض المنزلي؟',
      hint: 'يمكن اختيار أكثر من إجابة.',
      required: true,
      options: [
        { value: 'مدينة 6 أكتوبر', label: 'مدينة 6 أكتوبر.' },
        { value: 'الشيخ زايد', label: 'الشيخ زايد.' },
        { value: 'مدينة نصر', label: 'مدينة نصر.' },
        { value: 'الجيزة', label: 'الجيزة.' },
        { value: 'الفيوم', label: 'الفيوم.' },
        { value: 'القاهرة الجديدة / التجمع', label: 'القاهرة الجديدة / التجمع.' },
        { value: 'أخرى', label: 'أخرى (أو لم يسبق لي العمل المنزلي).' }
      ]
    },
    {
      id: 'home_care_problems',
      stage: '04',
      when: isNurse,
      type: 'multi',
      title: 'ما أكثر المشاكل التي تواجهك أثناء تقديم خدمات التمريض المنزلي؟',
      hint: 'يمكن اختيار أكثر من إجابة — تساعدنا إجابتك في تحسين تجربة الممرضين على المنصة.',
      required: true,
      options: [
        { value: 'عدم مناسبة سعر الخدمة', label: 'عدم مناسبة سعر الخدمة.' },
        { value: 'صعوبة التفاوض مع المرضى أو ذويهم', label: 'صعوبة التفاوض مع المرضى أو ذويهم.' },
        { value: 'صعوبة الوصول إلى المرضى والحصول على طلبات', label: 'صعوبة الوصول إلى المرضى والحصول على طلبات.' },
        { value: 'بُعد المسافة', label: 'بُعد المسافة.' },
        { value: 'إلغاء الطلبات بعد الاتفاق', label: 'إلغاء الطلبات بعد الاتفاق.' },
        { value: 'تأخر المريض أو ذويه في الدفع', label: 'تأخر المريض أو ذويه في الدفع.' },
        { value: 'أخرى', label: 'أخرى.' }
      ]
    },
    {
      id: 'nurse_services',
      stage: '04',
      when: isNurse,
      type: 'multi',
      title: 'ما الخدمات التمريضية التي تستطيع تقديمها بكفاءة؟',
      hint: 'يمكن اختيار أكثر من إجابة.',
      required: true,
      options: [
        { value: 'قياس ضغط الدم والسكر والحرارة والنبض', label: 'قياس ضغط الدم والسكر والحرارة والنبض.' },
        { value: 'تركيب المحاليل الوريدية (IV Cannulation)', label: 'تركيب المحاليل الوريدية (IV Cannulation).' },
        { value: 'إعطاء الحقن العضلية والوريدية وتحت الجلد', label: 'إعطاء الحقن العضلية والوريدية وتحت الجلد.' },
        { value: 'تركيب القسطرة البولية', label: 'تركيب القسطرة البولية.' },
        { value: 'تغيير الغيارات والعناية بالجروح', label: 'تغيير الغيارات والعناية بالجروح.' },
        { value: 'سحب عينات الدم', label: 'سحب عينات الدم.' },
        { value: 'تركيب وإزالة الكانيولا', label: 'تركيب وإزالة الكانيولا.' },
        { value: 'التعامل مع قرح الفراش', label: 'التعامل مع قرح الفراش.' },
        { value: 'رعاية كبار السن', label: 'رعاية كبار السن.' },
        { value: 'رعاية مرضى ما بعد العمليات', label: 'رعاية مرضى ما بعد العمليات.' },
        { value: 'رعاية مرضى الأمراض المزمنة', label: 'رعاية مرضى الأمراض المزمنة.' },
        { value: 'التعامل مع أنابيب التغذية', label: 'التعامل مع أنابيب التغذية.' },
        { value: 'رعاية الأطفال وحديثي الولادة', label: 'رعاية الأطفال وحديثي الولادة.' },
        { value: 'متابعة الحالات التي تحتاج إلى رعاية تمريضية مستمرة', label: 'متابعة الحالات التي تحتاج إلى رعاية تمريضية مستمرة.' },
        { value: 'أخرى', label: 'أخرى.' }
      ]
    },
    {
      id: 'home_care_skill_and_freq',
      stage: '04',
      when: isNurse,
      type: 'group',
      title: 'مستوى الخبرة والخدمات الأكثر طلباً',
      fields: [
        {
          key: 'services_skill_level',
          label: 'ما مستوى خبرتك في الخدمات التمريضية التي اخترتها؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'خبرة عملية واسعة', label: 'خبرة عملية واسعة.' },
            { value: 'خبرة متوسطة', label: 'خبرة متوسطة.' },
            { value: 'خبرة محدودة وأحتاج إلى تدريب إضافي', label: 'خبرة محدودة وأحتاج إلى تدريب إضافي.' }
          ]
        },
        { key: 'most_requested_services', label: 'ما أكثر الخدمات التمريضية التي يتم طلبها منك بشكل متكرر؟', type: 'textarea', placeholder: 'مثال: تركيب كانيولا ومحاليل، غيار جروح وقدم سكري، حقن، رعاية مسنين...', required: true }
      ]
    },

    // ── مسار المرافق (Caregivers ONLY) ──
    {
      id: 'cg_elderly',
      stage: 'CG',
      when: a => isCaregiver(a) && caregiverSub(a) === 'elderly',
      type: 'group',
      title: 'ملف مرافق كبار السن (غير طبي)',
      notice: 'تنويه مهم: وظيفة مرافق كبار السن هي وظيفة غير طبية ولا تسمح بممارسة أي إجراء طبي.',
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
      stage: 'CG',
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
      stage: 'CG',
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

    // ── القسم الخامس: التوافر ومناطق تقديم الخدمة (Availability & Service Areas) ──
    {
      id: 'availability_frequency',
      stage: '05',
      type: 'single',
      title: 'ما مدى توافرك لاستقبال طلبات التمريض المنزلي؟',
      required: true,
      autoAdvance: true,
      options: [
        { value: 'متاح يومياً', label: 'متاح يومياً.', icon: 'fa-calendar-check' },
        { value: 'متاح في أيام محددة', label: 'متاح في أيام محددة.', icon: 'fa-calendar-day' },
        { value: 'متاح في الإجازات فقط', label: 'متاح في الإجازات فقط.', icon: 'fa-umbrella-beach' },
        { value: 'حسب ظروف العمل', label: 'حسب ظروف العمل.', icon: 'fa-clock' }
      ]
    },
    {
      id: 'available_days',
      stage: '05',
      type: 'multi',
      title: 'ما أيام الأسبوع المناسبة لك للعمل؟',
      hint: 'اختر كل الأيام التي يمكنك قبول طلبات فيها.',
      required: true,
      options: [
        { value: 'السبت', label: 'السبت' },
        { value: 'الأحد', label: 'الأحد' },
        { value: 'الاثنين', label: 'الاثنين' },
        { value: 'الثلاثاء', label: 'الثلاثاء' },
        { value: 'الأربعاء', label: 'الأربعاء' },
        { value: 'الخميس', label: 'الخميس' },
        { value: 'الجمعة', label: 'الجمعة' }
      ]
    },
    {
      id: 'shifts_and_emergency',
      stage: '05',
      type: 'group',
      title: 'الفترات المناسبة والطلبات الطارئة',
      fields: [
        {
          key: 'available_shifts',
          label: 'ما الفترات المناسبة لك لاستقبال الطلبات؟',
          type: 'chips_multi',
          required: true,
          options: [
            { value: 'صباحاً', label: 'صباحاً.' },
            { value: 'مساءً', label: 'مساءً.' },
            { value: 'حسب الاتفاق', label: 'حسب الاتفاق.' }
          ]
        },
        {
          key: 'emergency_requests',
          label: 'هل تستطيع قبول الطلبات الطارئة؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'نعم', label: 'نعم' },
            { value: 'لا', label: 'لا' },
            { value: 'حسب التوقيت والموقع', label: 'حسب التوقيت والموقع' }
          ]
        }
      ]
    },

    // ── القسم السادس: التقييم والموثوقية (Performance & Reliability) ──
    {
      id: 'self_eval_ratings',
      stage: '06',
      type: 'group',
      title: 'التقييم الذاتي ورضا المرضى',
      fields: [
        {
          key: 'self_rating_competence',
          label: 'ما تقييمك لمستوى خبرتك وكفاءتك في تقديم الخدمات التمريضية؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: '5 – ممتاز', label: '5 – ممتاز.' },
            { value: '4 – جيد جداً', label: '4 – جيد جداً.' },
            { value: '3 – جيد', label: '3 – جيد.' },
            { value: '2 – مقبول', label: '2 – مقبول.' },
            { value: '1 – أحتاج إلى التدريب والتطوير', label: '1 – أحتاج إلى التدريب والتطوير.' }
          ]
        },
        {
          key: 'patient_satisfaction_rating',
          label: 'ما مدى رضا المرضى الذين سبق لك تقديم خدمات الرعاية التمريضية لهم، سواء في المستشفى أو المنزل؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: '5 – راضٍ جداً', label: '5 – راضٍ جداً.' },
            { value: '4 – راضٍ', label: '4 – راضٍ.' },
            { value: '3 – محايد', label: '3 – محايد.' },
            { value: '2 – غير راضٍ', label: '2 – غير راضٍ.' },
            { value: '1 – غير راضٍ على الإطلاق', label: '1 – غير راضٍ على الإطلاق.' }
          ]
        }
      ]
    },
    {
      id: 'reliability_history',
      stage: '06',
      type: 'group',
      title: 'سجل الموثوقية والالتزام بالمواعيد',
      fields: [
        {
          key: 'prior_complaint',
          label: 'هل سبق أن تلقيت شكوى من مريض أو أحد ذويه بسبب الخدمة المقدمة؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'لا', label: 'لا.' },
            { value: 'نعم، وتم حل المشكلة', label: 'نعم، وتم حل المشكلة.' },
            { value: 'نعم، ولم يتم حل المشكلة', label: 'نعم، ولم يتم حل المشكلة.' }
          ]
        },
        {
          key: 'nurse_cancelled_before',
          label: 'هل سبق أن ألغيت طلب خدمة بعد تأكيد قبولك له؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'لا', label: 'لا.' },
            { value: 'نعم، في حالات نادرة', label: 'نعم، في حالات نادرة.' },
            { value: 'نعم، بشكل متكرر', label: 'نعم، بشكل متكرر.' }
          ]
        },
        {
          key: 'patient_cancelled_before',
          label: 'هل سبق أن تم إلغاء طلب خدمة من المريض بعد الاتفاق معك؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'لا', label: 'لا.' },
            { value: 'نعم، أحياناً', label: 'نعم، أحياناً.' },
            { value: 'نعم، بشكل متكرر', label: 'نعم، بشكل متكرر.' }
          ]
        },
        { key: 'professional_reference', label: 'هل يمكنك تقديم بيانات شخص أو جهة عمل سابقة كمرجع مهني (Professional Reference)؟', type: 'textarea', placeholder: 'اسم المشرف / المستشفى / رقم التواصل (اختياري)', required: false, optionalLabel: '(اختياري)' }
      ]
    },

    // ── القسم السابع: الانضمام إلى CURE (CURE Onboarding) ──
    {
      id: 'cure_onboarding_info',
      stage: '07',
      type: 'group',
      title: 'الانضمام إلى CURE',
      fields: [
        {
          key: 'referral_source',
          label: 'كيف تعرفت على CURE؟',
          type: 'radio_cards',
          required: true,
          options: [
            { value: 'Facebook', label: 'Facebook.' },
            { value: 'Instagram', label: 'Instagram.' },
            { value: 'ترشيح من صديق', label: 'ترشيح من صديق.' },
            { value: 'إعلان توظيف', label: 'إعلان توظيف.' },
            { value: 'أخرى', label: 'أخرى.' }
          ]
        },
        { key: 'why_join_cure', label: 'لماذا ترغب في الانضمام إلى CURE؟', type: 'textarea', placeholder: 'اكتب دافعك وأهدافك من الانضمام لمنظومة كيور...', required: true },
        {
          key: 'used_digital_platform',
          label: 'هل سبق لك العمل من خلال تطبيق أو منصة رقمية لتقديم الخدمات الطبية؟',
          type: 'radio_cards',
          required: true,
          options: [{ value: 'نعم', label: 'نعم.' }, { value: 'لا', label: 'لا.' }]
        },
        {
          key: 'has_smartphone_internet',
          label: 'هل لديك هاتف ذكي واتصال دائم بالإنترنت؟',
          type: 'radio_cards',
          required: true,
          options: [{ value: 'نعم', label: 'نعم.' }, { value: 'لا', label: 'لا.' }]
        }
      ]
    },
    {
      id: 'cure_policies_and_notes',
      stage: '07',
      type: 'group',
      title: 'الموافقات والملاحظات النهائية',
      fields: [
        {
          key: 'agree_gps_tracking',
          label: 'هل توافق على مشاركة موقعك الجغرافي أثناء تنفيذ طلبات الخدمة، بالقدر اللازم لتنسيق الزيارات؟',
          type: 'radio_cards',
          required: true,
          options: [{ value: 'نعم', label: 'نعم.' }, { value: 'لا', label: 'لا.' }]
        },
        {
          key: 'readiness_commitments',
          label: 'هل توافق على الالتزام بسياسات CURE المهنية ومعايير سلامة المرضى وآلية قبول الطلبات وإلغائها؟',
          type: 'radio_cards',
          required: true,
          options: [{ value: 'نعم', label: 'نعم.' }, { value: 'لا', label: 'لا.' }]
        },
        { key: 'additional_notes', label: 'هل لديك أي معلومات أو ملاحظات إضافية ترغب في مشاركتها معنا؟', type: 'textarea', placeholder: 'أي ملاحظات أو أسئلة تود مشاركتها مع فريق كيور...', required: false, optionalLabel: '(اختياري)' }
      ]
    }
  ];

  // State
  let answers = {};
  let docs = {};
  let currentIndex = 0;
  let mapInstance = null;
  let mapMarker = null;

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
    } catch { /* ignore */ }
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

  function compressImageIfNeeded(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read_error'));
      reader.onload = () => {
        if (!file.type || !file.type.startsWith('image/')) {
          resolve({ name: file.name, mimeType: file.type || 'application/pdf', size: file.size, dataUrl: reader.result });
          return;
        }
        const img = new Image();
        img.onerror = () => resolve({ name: file.name, mimeType: file.type, size: file.size, dataUrl: reader.result });
        img.onload = () => {
          const maxDim = 1200;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
            else { w = Math.round(w * (maxDim / h)); h = maxDim; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.76);
          resolve({ name: file.name, mimeType: 'image/jpeg', size: Math.round(dataUrl.length * 0.75), dataUrl });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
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

    elCard.classList.remove('po-anim-enter');
    void elCard.offsetWidth;
    elCard.classList.add('po-anim-enter');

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
          if (q.autoAdvance) setTimeout(() => goNext(), 160);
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
            lbl.innerHTML = `<input type="radio" name="fld_${f.key}" value="${opt.value}" ${checked ? 'checked' : ''} /><span>${opt.label}</span>`;
            lbl.querySelector('input').addEventListener('change', () => {
              answers[f.key] = opt.value;
              if (f.options.length > 3) {
                rwrap.querySelectorAll('.po-choice').forEach(c => c.classList.remove('selected'));
                lbl.classList.add('selected');
              }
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
          if (f.key === 'age') { inp.min = '18'; inp.max = '65'; }
          inp.addEventListener('input', () => { answers[f.key] = inp.value; saveDraft(); });
          box.appendChild(inp);
        }
        grp.appendChild(box);
      });
      elInputArea.appendChild(grp);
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
        lbl.querySelector('input').addEventListener('change', async e => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size > 6 * 1024 * 1024) {
            showError('حجم الملف يتجاوز 6 ميجابايت، يرجى اختيار ملف أصغر.');
            return;
          }
          clearError();
          try {
            const processed = await compressImageIfNeeded(file);
            docs[u.key] = processed;
            lbl.classList.add('has-file');
            lbl.querySelector('.po-upload-icon').innerHTML = '<i class="fas fa-check"></i>';
            document.getElementById(`sub_${u.key}`).textContent = `تم اختيار: ${processed.name} (${Math.round(processed.size / 1024)} KB)`;
            document.getElementById(`bdg_${u.key}`).textContent = 'تم الرفع ✓';
          } catch {
            showError('تعذر قراءة الملف، يرجى المحاولة بملف آخر.');
          }
        });
        grid.appendChild(lbl);
      });
      elInputArea.appendChild(grid);
    }
  }

  function initMapPicker() {
    const defaultLat = Number(answers.home_lat) || 30.0444;
    const defaultLng = Number(answers.home_lng) || 31.2357;
    const readout = $('poCoordsReadout');

    if (typeof L === 'undefined') {
      if (readout) readout.textContent = 'تعذر تحميل الخريطة — يمكنك لصق رابط خرائط جوجل بالأسفل أو المتابعة';
      return;
    }

    setTimeout(() => {
      const mapEl = $('poMap');
      if (!mapEl) return;
      try {
        mapInstance = L.map(mapEl, { zoomControl: true }).setView([defaultLat, defaultLng], answers.home_lat ? 14 : 10);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(mapInstance);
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
              showError('تعذر الوصول للـ GPS — اضغط على الخريطة أو الصق رابط جوجل بالأسفل.');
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
    } else if (q.type === 'multi') {
      const val = Array.isArray(answers[q.id]) ? answers[q.id] : [];
      if (q.required && val.length === 0) return 'من فضلك اختر خياراً واحداً على الأقل.';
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

  function computeInternalScores(a, docsObj, meta) {
    const isN = meta?.track === 'nurse';
    const identityScore = (a.full_name && a.phone_primary && a.age && a.address_detail ? 70 : 40)
      + (docsObj.doc_personal_photo ? 10 : 0)
      + (docsObj.doc_national_id_front && docsObj.doc_national_id_back ? 20 : 0);

    let qualificationScore = 0;
    let experienceScore = 0;
    let serviceCapability = 0;

    if (isN) {
      const degMap = { 'بكالوريوس تمريض': 50, 'معهد فني تمريض': 42, 'دبلوم تمريض': 32, 'أخرى': 20 };
      qualificationScore = (degMap[a.education_degree] || 0)
        + (a.syndicate_member === 'نعم' ? 20 : 0)
        + (a.license_status === 'سارٍ' ? 20 : a.license_status === 'يحتاج تجديد' ? 10 : 0)
        + (docsObj.doc_degree ? 5 : 0)
        + (docsObj.doc_license ? 5 : 0);

      const expMap = { 'حديث التخرج': 25, 'أقل من سنة': 40, 'من سنة إلى 3 سنوات': 65, 'من 3 إلى 5 سنوات': 85, 'أكثر من 5 سنوات': 100 };
      experienceScore = expMap[a.years_experience] || 0;

      const svcCount = Array.isArray(a.nurse_services) ? a.nurse_services.length : 0;
      serviceCapability = Math.min(100, svcCount * 8 + (a.has_certs === 'نعم' ? 10 : 0));
    } else {
      qualificationScore = a.cg_rehab_training === 'yes' ? 80 : 60;
      const yesCount = Object.entries(a).filter(([k, v]) => k.startsWith('cg_') && v === 'yes').length;
      experienceScore = Math.min(100, yesCount * 22);
      serviceCapability = Math.min(100, 50 + (Array.isArray(a.cg_child_ages) ? a.cg_child_ages.length * 12 : 25));
    }

    const days = Array.isArray(a.available_days) ? a.available_days.length : 0;
    const shifts = Array.isArray(a.available_shifts) ? a.available_shifts.length : 0;
    const availabilityScore = Math.min(100,
      days * 10 + shifts * 10 + (a.emergency_requests === 'نعم' ? 20 : a.emergency_requests === 'حسب التوقيت والموقع' ? 12 : 0)
    );
    const geoScore = a.has_transport === 'سيارة' ? 95 : a.has_transport === 'دراجة نارية' ? 85 : 65;
    const readinessScore = (a.home_care_exp === 'نعم، بشكل مستمر' ? 95 : a.home_care_exp === 'نعم، من حين لآخر' ? 75 : 55);
    const reliabilityInitial = (a.readiness_commitments === 'نعم' && a.agree_gps_tracking === 'نعم' ? 90 : 40)
      + (a.prior_complaint === 'لا' && a.nurse_cancelled_before === 'لا' ? 10 : 0);

    const total = Math.round(
      identityScore * 0.12 + qualificationScore * 0.18 + experienceScore * 0.15 +
      serviceCapability * 0.12 + availabilityScore * 0.15 + geoScore * 0.08 +
      readinessScore * 0.10 + reliabilityInitial * 0.10
    );

    let recommendedStatus = 'طلب جديد';
    if (isN && a.license_status === 'غير متوفر') recommendedStatus = 'مستندات ناقصة';
    else if (a.readiness_commitments !== 'نعم') recommendedStatus = 'غير موافق على السياسات';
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

  function buildRecord() {
    const meta = getProviderMeta(answers);
    const id = 'CURE-' + Date.now().toString(36).toUpperCase().slice(-6);
    const submittedAt = new Date().toISOString();
    const scores = computeInternalScores(answers, docs, meta);

    const verification = {
      application_id: id,
      submitted_at: submittedAt,
      full_name: answers.full_name || '',
      phone_primary: answers.phone_primary || '',
      track: meta?.track || 'nurse',
      doc_personal_photo_uploaded: Boolean(docs.doc_personal_photo),
      doc_personal_photo_name: docs.doc_personal_photo?.name || '',
      doc_national_id_front_uploaded: Boolean(docs.doc_national_id_front),
      doc_national_id_front_name: docs.doc_national_id_front?.name || '',
      doc_national_id_back_uploaded: Boolean(docs.doc_national_id_back),
      doc_national_id_back_name: docs.doc_national_id_back?.name || '',
      doc_degree_uploaded: Boolean(docs.doc_degree),
      doc_degree_name: docs.doc_degree?.name || '',
      doc_internship_uploaded: Boolean(docs.doc_internship),
      doc_internship_name: docs.doc_internship?.name || '',
      doc_license_uploaded: Boolean(docs.doc_license),
      doc_license_name: docs.doc_license?.name || '',
      doc_syndicate_uploaded: Boolean(docs.doc_syndicate),
      doc_syndicate_name: docs.doc_syndicate?.name || '',
      doc_criminal_record_uploaded: Boolean(docs.doc_criminal_record),
      doc_criminal_record_name: docs.doc_criminal_record?.name || '',
      doc_experience_certs_uploaded: Boolean(docs.doc_experience_certs),
      doc_experience_certs_name: docs.doc_experience_certs?.name || '',
      doc_cv_uploaded: Boolean(docs.doc_cv),
      doc_cv_name: docs.doc_cv?.name || '',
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
      _files_for_upload: Object.entries(docs).map(([k, v]) => ({
        key: k, name: v.name, mimeType: v.mimeType, dataUrl: v.dataUrl
      }))
    };
  }

  async function finishSubmission() {
    elNextBtn.disabled = true;
    clearError();
    const record = buildRecord();

    const endpoint = window.CURE_PROVIDER_CONFIG?.apiUrl || '/api/provider-onboarding';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.saved) {
        throw new Error(data.error || 'server_error');
      }
    } catch {
      elNextBtn.disabled = false;
      showError('تعذر إرسال البيانات إلى جوجل شيت حالياً. من فضلك تأكد من الاتصال بالإنترنت وحاول مرة أخرى.');
      return;
    }

    clearDraft();
    elStage.hidden = true;
    elStepper.hidden = true;
    elTopBar.style.width = '100%';
    elDone.hidden = false;
    elNextBtn.disabled = false;
  }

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

    document.addEventListener('keydown', e => {
      if (elStage.hidden) return;
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        goNext();
      }
    });
  }

  init();
})();
