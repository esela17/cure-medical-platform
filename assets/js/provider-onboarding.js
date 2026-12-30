/* ═══════════════════════════════════════════════════════════════
   CURE — Scientific Provider Recruitment Engine (v2)
   3 Tracks (A: Licensed Nurse, B: Assistant Nurse, C: Elderly Caregiver)
   11-Stage Flow · Knock-outs · BARS Matrix · Randomized SJT ·
   Integrity + Attention Check · Zones + Schedule Grid · RJP
   ═══════════════════════════════════════════════════════════════ */
import {
  SCHEMA_VERSION,
  TRACKS,
  A_SPECIALTIES,
  ZONES,
  DAYS,
  SHIFTS,
  LEVELS,
  skillsFor,
  sjtFor,
  LIKERT,
  INTEGRITY,
  docsFor,
  zonesCount,
  knockout,
  evaluate,
} from './provider-schema.mjs';

const DRAFT_KEY = 'cure_provider_draft_v3';

const EGYPT_GOVS = [
  'الفيوم', 'الجيزة', 'القاهرة', 'الإسكندرية', 'القليوبية', 'الدقهلية',
  'الشرقية', 'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ', 'دمياط',
  'بورسعيد', 'الإسماعيلية', 'السويس', 'بني سويف', 'المنيا', 'أسيوط',
  'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'مطروح',
  'الوادي الجديد', 'شمال سيناء', 'جنوب سيناء',
];

const STAGES_META = {
  '00': { chip: '00 · بوابة الأهلية', short: 'الأهلية' },
  '01': { chip: '01 · البيانات الشخصية', short: 'الهوية' },
  '02': { chip: '02 · المسار والتخصص', short: 'المسار' },
  '03': { chip: '03 · المؤهلات والتراخيص', short: 'المؤهلات' },
  '04': { chip: '04 · السجل المهني', short: 'السجل المهني' },
  '05': { chip: '05 · مصفوفة المهارات (BARS)', short: 'المهارات' },
  '06': { chip: '06 · مواقف ميدانية (SJT)', short: 'مواقف ميدانية' },
  '07': { chip: '07 · الالتزام والنزاهة', short: 'الموثوقية' },
  '08': { chip: '08 · مناطق التغطية والتوافر', short: 'المناطق والتوافر' },
  '09': { chip: '09 · جاهزية تطبيق CURE', short: 'تطبيق CURE' },
  '10': { chip: '10 · المستندات والموافقات', short: 'المستندات' },
};

const isA = a => a.track === 'A';
const isAB = a => a.track === 'A' || a.track === 'B';
const isC = a => a.track === 'C';

// Deterministic per-session shuffle for SJT options so order varies per applicant
const sjtOrderCache = new Map();
function shuffledOptions(item) {
  if (!sjtOrderCache.has(item.id)) {
    const copy = item.options.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    sjtOrderCache.set(item.id, copy);
  }
  return sjtOrderCache.get(item.id);
}

const QUESTIONS = [
  // ── 00: بوابة الأهلية (Knock-outs + Track) ──
  {
    id: 'track',
    stage: '00',
    type: 'single',
    title: 'اختر المسار المناسب لك في شبكة CURE',
    hint: 'يتم تخصيص الأسئلة والمواقف الميدانية والمستندات تلقائياً حسب مسارك.',
    required: true,
    options: [
      { value: 'A', label: 'المسار A: ممرض / ممرضة مرخص', sub: 'بكالوريوس أو معهد فني تمريض + ترخيص مزاولة مهنة من وزارة الصحة', icon: 'fa-user-nurse' },
      { value: 'B', label: 'المسار B: فني / مساعد تمريض', sub: 'دبلوم تمريض أو خبرة تمريضية موثقة بدون ترخيص مزاولة كامل', icon: 'fa-stethoscope' },
      { value: 'C', label: 'المسار C: مرافق كبار سن (غير طبي)', sub: 'رعاية يومية، مساعدة في الحركة والنظافة والتغذية والزهايمر — بدون إجراءات طبية', icon: 'fa-person-cane' },
    ],
  },
  {
    id: 'eligibility_gate',
    stage: '00',
    type: 'group',
    title: 'بوابة الأهلية السريعة (60 ثانية)',
    hint: 'نتأكد من الشروط الأساسية للانضمام قبل استكمال الاستمارة حتى لا نضيع وقتك.',
    fields: [
      { key: 'ko_age', label: 'هل عمرك 21 سنة أو أكثر؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا' }] },
      { key: 'ko_id', label: 'هل معك بطاقة رقم قومي سارية؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا' }] },
      { key: 'ko_area', label: 'هل تقيم أو تستطيع العمل في إحدى مناطق CURE (الفيوم / القاهرة / الجيزة / 6 أكتوبر / الشيخ زايد)؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا (قائمة انتظار التوسع)' }] },
      { key: 'ko_phone', label: 'هل لديك هاتف ذكي (Android 9+ أو iPhone) وإنترنت دائم لتشغيل تطبيق CURE؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا' }] },
      { key: 'ko_license', label: 'هل لديك ترخيص مزاولة مهنة التمريض ساري أو قيد الاستخراج؟', type: 'radio_cards', required: true, when: isA, options: [{ value: 'ساري', label: 'ساري' }, { value: 'قيد الاستخراج', label: 'قيد الاستخراج' }, { value: 'لا', label: 'لا يوجد (تحويل تلقائي للمسار B)' }] },
      { key: 'ko_criminal', label: 'هل تستطيع تقديم فيش جنائي حديث خلال 14 يوماً من القبول؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا' }] },
    ],
  },

  // ── 01: البيانات الشخصية ──
  {
    id: 'personal_identity',
    stage: '01',
    type: 'group',
    title: 'البيانات الشخصية الأساسية',
    hint: 'أدخل الاسم وتاريخ الميلاد كما في بطاقة الرقم القومي تماماً.',
    fields: [
      { key: 'full_name', label: 'الاسم الرباعي بالكامل', type: 'text', placeholder: 'الاسم رباعي كما في البطاقة', required: true, minLen: 6 },
      { key: 'birth_date', label: 'تاريخ الميلاد', type: 'date', required: true },
      { key: 'gender', label: 'النوع', type: 'radio_cards', required: true, options: [{ value: 'ذكر', label: 'ذكر' }, { value: 'أنثى', label: 'أنثى' }] },
      { key: 'phone_primary', label: 'رقم الهاتف الأساسي', type: 'tel', placeholder: '01XXXXXXXXX', required: true, pattern: /^(\+?2)?01[0125]\d{8}$/, patternMsg: 'من فضلك أدخل رقم موبايل مصري صحيح (11 رقم).' },
      { key: 'phone_whatsapp', label: 'رقم واتساب', type: 'tel', placeholder: '01XXXXXXXXX', required: true, sameAsPhone: true, pattern: /^(\+?2)?01[0125]\d{8}$/, patternMsg: 'من فضلك أدخل رقم واتساب مصري صحيح (11 رقم).' },
      { key: 'languages', label: 'اللغات التي تتحدث بها', type: 'chips_multi', required: true, options: [{ value: 'العربية', label: 'العربية' }, { value: 'الإنجليزية (أساسي)', label: 'الإنجليزية (أساسي)' }, { value: 'الإنجليزية (جيد/ممتاز)', label: 'الإنجليزية (جيد/ممتاز)' }, { value: 'أخرى', label: 'أخرى' }] },
    ],
  },
  {
    id: 'personal_address',
    stage: '01',
    type: 'group',
    title: 'العنوان الحالي ووسيلة المواصلات',
    fields: [
      { key: 'governorate', label: 'المحافظة', type: 'select', required: true, options: EGYPT_GOVS },
      { key: 'city_center', label: 'المدينة / المركز', type: 'text', placeholder: 'مثال: 6 أكتوبر / الشيخ زايد / الفيوم / التجمع الخامس', required: true },
      { key: 'district', label: 'الحي / الكمبوند', type: 'text', placeholder: 'مثال: الحي المتميز / الحادقة / الرحاب', required: true },
      { key: 'address_detail', label: 'العنوان بالتفصيل', type: 'text', placeholder: 'الشارع، رقم العمارة، الدور، علامة مميزة', required: true },
      {
        key: 'has_transport',
        label: 'وسيلة المواصلات المتاحة لديك',
        type: 'radio_cards',
        required: true,
        options: [
          { value: 'سيارة', label: 'سيارة خاصة' },
          { value: 'موتوسيكل', label: 'موتوسيكل / سكوتر' },
          { value: 'مواصلات عامة', label: 'مواصلات عامة' },
          { value: 'أخرى', label: 'أخرى' },
        ],
      },
    ],
  },
  {
    id: 'home_location',
    stage: '01',
    type: 'map',
    title: 'تحديد موقعك على الخريطة (GPS)',
    hint: 'يساعد خوارزمية تطبيق CURE في ترشيح أقرب الزيارات إليك وتقليل وقت الانتقال.',
    required: false,
  },

  // ── 02: التخصص ونمط العمل ──
  {
    id: 'a_specialties',
    stage: '02',
    when: isA,
    type: 'multi',
    maxSelect: 2,
    title: 'اختر تخصصاتك الفرعية (بحد أقصى تخصصين)',
    hint: 'تُستخدم لمطابقة الحالات المناسبة لخبرتك على تطبيق CURE.',
    required: true,
    options: A_SPECIALTIES.map(s => ({ value: s, label: s })),
  },
  {
    id: 'c_work_mode',
    stage: '02',
    when: isC,
    type: 'group',
    title: 'نمط العمل وتفضيلات الرعاية (مرافق كبار سن)',
    notice: 'تنبيه هام حول نطاق العمل: دور مرافق كبار السن في CURE غير طبي بالكامل (ممنوع إعطاء حقن أو محاليل أو تعديل جرعات أدوية).',
    fields: [
      {
        key: 'c_mode',
        label: 'أنماط العمل التي تقبلها (يمكن اختيار أكثر من نمط)',
        type: 'chips_multi',
        required: true,
        options: [
          { value: 'زيارات بالساعة', label: 'زيارات بالساعة' },
          { value: 'شيفت 12 ساعة', label: 'شيفت 12 ساعة' },
          { value: 'مقيم 24 ساعة', label: 'مقيم 24 ساعة' },
        ],
      },
      {
        key: 'c_gender_pref',
        label: 'أقبل رعاية:',
        type: 'radio_cards',
        required: true,
        options: [
          { value: 'رجال', label: 'رجال فقط' },
          { value: 'سيدات', label: 'سيدات فقط' },
          { value: 'الاثنين', label: 'رجال وسيدات' },
        ],
      },
    ],
  },

  // ── 03: المؤهلات والتراخيص ──
  {
    id: 'credentials_ab',
    stage: '03',
    when: isAB,
    type: 'group',
    title: 'المؤهلات الدراسية والتراخيص القانونية',
    fields: [
      {
        key: 'edu_degree',
        label: 'المؤهل الدراسي',
        type: 'radio_cards',
        required: true,
        options: [
          { value: 'بكالوريوس تمريض', label: 'بكالوريوس تمريض' },
          { value: 'معهد فني تمريض', label: 'معهد فني تمريض' },
          { value: 'دبلوم تمريض', label: 'دبلوم تمريض' },
          { value: 'أخرى', label: 'أخرى' },
        ],
      },
      { key: 'edu_year', label: 'سنة التخرج', type: 'number', placeholder: 'مثال: 2021', required: true },
      { key: 'internship_done', label: 'هل أنهيت سنة الامتياز؟', type: 'radio_cards', required: true, when: isA, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا' }] },
      { key: 'license_no', label: 'رقم ترخيص مزاولة المهنة', type: 'text', placeholder: 'اكتب رقم الترخيص إن وجد', required: false, when: isA, optionalLabel: '(إن وجد)' },
      { key: 'license_expiry', label: 'تاريخ انتهاء الترخيص', type: 'date', required: false, when: isA, optionalLabel: '(إن وجد)' },
      { key: 'syndicate_no', label: 'رقم كارنيه نقابة التمريض', type: 'text', placeholder: 'رقم القيد بالنقابة (اختياري لمسار B)', required: false, optionalLabel: '(اختياري)' },
      {
        key: 'certs',
        label: 'الشهادات المعتمدة التي تحملها',
        type: 'chips_multi',
        required: true,
        options: ['BLS', 'ACLS', 'PALS', 'مكافحة عدوى', 'رعاية جروح', 'رعاية مسنين', 'إسعافات أولية', 'لا يوجد'].map(v => ({ value: v, label: v })),
      },
      { key: 'cert_expiry_bls', label: 'تاريخ انتهاء شهادة BLS (إن وجدت)', type: 'date', required: false, optionalLabel: '(اختياري)' },
    ],
  },
  {
    id: 'credentials_c',
    stage: '03',
    when: isC,
    type: 'group',
    title: 'التدريبات والشهادات (اختياري لكنه يرفع تقييمك)',
    fields: [
      {
        key: 'certs',
        label: 'هل حصلت على أي دورات أو شهادات في الرعاية؟',
        type: 'chips_multi',
        required: true,
        options: ['رعاية مسنين', 'إسعافات أولية', 'BLS', 'مكافحة عدوى', 'رعاية مرضى الزهايمر', 'لا يوجد'].map(v => ({ value: v, label: v })),
      },
      { key: 'training_detail', label: 'اذكر جهة التدريب ومدته (إن وجد)', type: 'textarea', placeholder: 'اسم المركز / المستشفى / مدة التدريب', required: false, optionalLabel: '(اختياري)' },
    ],
  },

  // ── 04: السجل المهني القابل للتحقق ──
  {
    id: 'experience_summary',
    stage: '04',
    type: 'group',
    title: 'ملخص الخبرة العملية والرعاية المنزلية',
    fields: [
      {
        key: 'exp_total',
        label: 'إجمالي سنوات الخبرة العملية',
        type: 'radio_cards',
        required: true,
        options: ['أقل من سنة', '1-3 سنوات', '3-5 سنوات', '5-10 سنوات', 'أكثر من 10 سنوات'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'current_status',
        label: 'الوضع الوظيفي الحالي',
        type: 'radio_cards',
        required: true,
        options: [
          { value: 'دوام كامل', label: 'أعمل دوام كامل في مستشفى / مركز' },
          { value: 'دوام جزئي', label: 'أعمل دوام جزئي' },
          { value: 'متفرغ', label: 'متفرغ للعمل الحر / الرعاية المنزلية' },
        ],
      },
      {
        key: 'home_care_months',
        label: 'الخبرة الفعلية في الرعاية المنزلية',
        type: 'radio_cards',
        required: true,
        options: ['لا يوجد', 'أقل من 6 شهور', '6-24 شهر', 'أكثر من سنتين'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'home_care_channel',
        label: 'كيف كنت تحصل على حالات الرعاية المنزلية سابقاً؟',
        type: 'chips_multi',
        required: false,
        optionalLabel: '(إن وجدت)',
        options: ['معارف وترشيحات', 'مراكز ومكاتب تمريض', 'تطبيقات ومنصات', 'سوشيال ميديا', 'لم أعمل رعاية منزلية بعد'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'elderly_cases',
        label: 'كم عدد حالات كبار السن التي قمت برعايتها فعلياً؟',
        type: 'radio_cards',
        required: true,
        when: isC,
        options: ['0', '1-3', '4-10', 'أكثر من 10'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'dementia_exp',
        label: 'هل سبق لك رعاية مريض زهايمر أو خرف؟',
        type: 'radio_cards',
        required: true,
        when: isC,
        options: ['نعم، أكثر من 3 شهور', 'نعم، أقل من 3 شهور', 'لا'].map(v => ({ value: v, label: v })),
      },
    ],
  },
  {
    id: 'job_history',
    stage: '04',
    type: 'group',
    title: 'آخر جهتين عمل (سجل قابل للتحقق)',
    hint: 'اذكر آخر مستشفى / مركز / أسرة عملت معها. هذا يساعد لجنة القبول في تسريع التقييم.',
    fields: [
      { key: 'job1_org', label: 'جهة العمل الأحدث (اسم المستشفى / المركز / المكتب)', type: 'text', placeholder: 'مثال: مستشفى دار الفؤاد / مركز رعاية / عمل حر', required: false, optionalLabel: '(موصى به)' },
      { key: 'job1_dept', label: 'القسم / نوع الرعاية (جهة 1)', type: 'text', placeholder: 'مثال: ICU / طوارئ / باطنة / رعاية مسن مقيم', required: false },
      { key: 'job1_title', label: 'المسمى الوظيفي (جهة 1)', type: 'text', placeholder: 'مثال: ممرض عناية مركزة / مرافق كبار سن', required: false },
      { key: 'job1_from', label: 'من (شهر/سنة)', type: 'month', required: false },
      { key: 'job1_to', label: 'إلى (شهر/سنة — اتركه فارغاً لو ما زلت تعمل)', type: 'month', required: false },
      {
        key: 'job1_leave',
        label: 'سبب ترك العمل (جهة 1)',
        type: 'select',
        required: false,
        options: ['ما زلت أعمل بها', 'انتهاء عقد', 'فرصة أفضل', 'ظروف شخصية', 'إنهاء من الجهة'],
      },
      { key: 'job2_org', label: 'جهة العمل السابقة لها (اختياري)', type: 'text', placeholder: 'اسم الجهة الثانية إن وجدت', required: false, optionalLabel: '(اختياري)' },
      { key: 'job2_dept', label: 'القسم / نوع الرعاية (جهة 2)', type: 'text', placeholder: 'القسم أو طبيعة الحالات', required: false },
      { key: 'job2_title', label: 'المسمى الوظيفي (جهة 2)', type: 'text', required: false },
      { key: 'job2_from', label: 'من (جهة 2)', type: 'month', required: false },
      { key: 'job2_to', label: 'إلى (جهة 2)', type: 'month', required: false },
      {
        key: 'job2_leave',
        label: 'سبب ترك العمل (جهة 2)',
        type: 'select',
        required: false,
        options: ['انتهاء عقد', 'فرصة أفضل', 'ظروف شخصية', 'إنهاء من الجهة'],
      },
    ],
  },
  {
    id: 'references',
    stage: '04',
    type: 'group',
    title: 'المراجع المهنية (Professional References)',
    hint: 'إضافة مشرف أو مدير سابق ترفع موثوقية ملفك وتسرّع القبول.',
    fields: [
      { key: 'ref1_name', label: 'المرجع الأول — الاسم', type: 'text', placeholder: 'اسم المشرف / رئيسة التمريض / فرد من الأسرة', required: false, optionalLabel: '(موصى به)' },
      { key: 'ref1_relation', label: 'صلة العمل (مرجع 1)', type: 'text', placeholder: 'مثال: مشرف قسم الطوارئ / ابن الحالة', required: false },
      { key: 'ref1_phone', label: 'رقم هاتف المرجع الأول', type: 'tel', placeholder: '01XXXXXXXXX', required: false },
      { key: 'ref2_name', label: 'المرجع الثاني — الاسم (اختياري)', type: 'text', required: false, optionalLabel: '(اختياري)' },
      { key: 'ref2_relation', label: 'صلة العمل (مرجع 2)', type: 'text', required: false },
      { key: 'ref2_phone', label: 'رقم هاتف المرجع الثاني', type: 'tel', placeholder: '01XXXXXXXXX', required: false },
      {
        key: 'ref_consent',
        label: 'هل توافق على أن يتواصل فريق التحقق في CURE مع المراجع المذكورة؟',
        type: 'radio_cards',
        required: true,
        options: [{ value: 'نعم', label: 'نعم، أوافق' }, { value: 'لا يوجد مراجع حالياً', label: 'لا يوجد مراجع حالياً' }],
      },
    ],
  },

  // ── 05: مصفوفة المهارات (BARS) ──
  {
    id: 'skills_bars',
    stage: '05',
    type: 'bars',
    title: 'مصفوفة المهارات العملية (BARS)',
    hint: 'اختر المستوى الذي يصف خبرتك الفعلية في آخر 12 شهراً بدقة. المهارات بمستوى 3 أو 4 تُرشَّح تلقائياً لملفك على تطبيق CURE بعد الاختبار العملي.',
    required: true,
  },

  // ── 06: مواقف ميدانية (SJT) — dynamically expanded per track ──
  {
    id: '__sjt_placeholder',
    stage: '06',
    type: 'sjt_group',
  },

  // ── 07: الالتزام والموثوقية والنزاهة ──
  {
    id: 'reliability_behavior',
    stage: '07',
    type: 'group',
    title: 'سجل الالتزام والانضباط',
    fields: [
      {
        key: 'missed_shifts_12m',
        label: 'كم مرة غبت عن شيفت أو زيارة بدون إشعار مسبق في آخر 12 شهراً؟',
        type: 'radio_cards',
        required: true,
        options: ['0', '1-2', '3-5', 'أكثر من 5'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'cancel_after_accept',
        label: 'كم مرة ألغيت طلباً بعد تأكيد قبولك له في آخر 3 شهور؟',
        type: 'radio_cards',
        required: true,
        options: ['0', 'مرة واحدة', '2-3 مرات', 'أكثر من 3'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'complaints',
        label: 'هل سبق أن تلقيت شكوى رسمية من مريض أو جهة عمل؟',
        type: 'radio_cards',
        required: true,
        options: ['لا', 'نعم، وتم حلها', 'نعم، ولم تُحل'].map(v => ({ value: v, label: v })),
      },
    ],
  },
  {
    id: 'integrity_matrix',
    stage: '07',
    type: 'likert',
    title: 'مقياس النزاهة المهنية',
    hint: 'اقرأ كل عبارة بعناية واختر مدى موافقتك عليها.',
    required: true,
  },

  // ── 08: مناطق التغطية والتوافر ──
  {
    id: 'coverage_zones',
    stage: '08',
    type: 'group',
    title: 'مناطق التغطية والكمبوندات',
    hint: 'اختر كل المناطق التي تستطيع الوصول إليها بسهولة (اختر منطقة واحدة على الأقل).',
    fields: [
      { key: 'zones_giza', label: 'الجيزة و6 أكتوبر والشيخ زايد والكمبوندات', type: 'chips_multi', required: false, options: ZONES.zones_giza.map(v => ({ value: v, label: v })) },
      { key: 'zones_cairo', label: 'القاهرة والتجمع والمدن الجديدة والكمبوندات', type: 'chips_multi', required: false, options: ZONES.zones_cairo.map(v => ({ value: v, label: v })) },
      { key: 'zones_fayoum', label: 'الفيوم ومراكزها', type: 'chips_multi', required: false, options: ZONES.zones_fayoum.map(v => ({ value: v, label: v })) },
      {
        key: 'max_radius',
        label: 'أقصى مسافة تقبل الانتقال إليها للزيارة الواحدة',
        type: 'radio_cards',
        required: true,
        options: ['5 كم', '10 كم', '20 كم', '30+ كم'].map(v => ({ value: v, label: v })),
      },
    ],
  },
  {
    id: 'availability_schedule',
    stage: '08',
    type: 'schedule',
    title: 'جدول التوافر الأسبوعي',
    hint: 'اضغط على الفترات التي تكون متاحاً فيها لاستقبال الطلبات (فترة واحدة على الأقل).',
    required: true,
  },
  {
    id: 'availability_extra',
    stage: '08',
    type: 'group',
    title: 'الساعات المتاحة والطلبات العاجلة ودراسة السوق',
    fields: [
      {
        key: 'emergency',
        label: 'هل تقبل الطلبات العاجلة (الوصول خلال 60 دقيقة)؟',
        type: 'radio_cards',
        required: true,
        options: ['دائماً', 'حسب المكان والتوقيت', 'لا'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'weekly_hours',
        label: 'عدد الساعات المتوقع عملها أسبوعياً مع CURE',
        type: 'radio_cards',
        required: true,
        options: ['أقل من 10', '10-20', '20-40', 'أكثر من 40'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'start_date',
        label: 'متى تستطيع البدء؟',
        type: 'radio_cards',
        required: true,
        options: ['فوراً', 'خلال أسبوع', 'خلال أسبوعين', 'خلال شهر'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'expected_rate',
        label: 'السعر المتوقع للزيارة أو الشيفت (للتحليل فقط — لا يؤثر على تقييمك)',
        type: 'select',
        required: false,
        optionalLabel: '(اختياري)',
        options: ['أقل من 250 ج/زيارة', '250 - 400 ج/زيارة', '400 - 600 ج/زيارة', '600 - 900 ج/شيفت 12 ساعة', 'أكثر من 900 ج/شيفت'],
      },
      {
        key: 'home_care_problems',
        label: 'ما أكثر المشاكل التي تواجهك في الرعاية المنزلية؟ (لدراسة السوق — اختياري)',
        type: 'chips_multi',
        required: false,
        optionalLabel: '(اختياري)',
        options: ['عدم مناسبة السعر', 'صعوبة التفاوض مع الأسرة', 'صعوبة الوصول لطلبات', 'بُعد المسافة', 'إلغاء الطلب بعد الاتفاق', 'تأخر الدفع'].map(v => ({ value: v, label: v })),
      },
    ],
  },

  // ── 09: الجاهزية لتطبيق CURE ──
  {
    id: 'cure_app_readiness',
    stage: '09',
    type: 'group',
    title: 'الجاهزية للعمل عبر تطبيق CURE',
    hint: 'تُدار جميع الزيارات والتوثيق والمستحقات داخل تطبيق مقدمي الخدمة الخاص بـ CURE.',
    fields: [
      {
        key: 'app_gps',
        label: 'هل تقبل تسجيل الوصول والانصراف بالموقع الجغرافي (GPS) داخل التطبيق أثناء الزيارة فقط؟',
        type: 'radio_cards',
        required: true,
        options: [{ value: 'نعم', label: 'نعم، أوافق' }, { value: 'لا', label: 'لا أوافق' }],
      },
      {
        key: 'app_response',
        label: 'هل تلتزم بالرد على الطلب خلال 3 دقائق عندما تكون في وضع (متاح) على التطبيق؟',
        type: 'radio_cards',
        required: true,
        options: [{ value: 'نعم', label: 'نعم' }, { value: 'غالباً', label: 'غالباً' }, { value: 'لا', label: 'لا' }],
      },
      {
        key: 'app_notes',
        label: 'هل تقبل كتابة ملاحظات الزيارة إلكترونياً داخل التطبيق (القراءات + صورة الجرح بموافقة المريض)؟',
        type: 'radio_cards',
        required: true,
        options: [{ value: 'نعم', label: 'نعم' }, { value: 'أحتاج تدريباً', label: 'أحتاج تدريباً بسيطاً' }, { value: 'لا', label: 'لا' }],
      },
      {
        key: 'payout_method',
        label: 'الطريقة المفضلة لاستلام مستحقاتك من CURE',
        type: 'radio_cards',
        required: true,
        options: ['محفظة إلكترونية (فودافون كاش / اتصالات / أورنج)', 'حساب بنكي', 'إنستاباي (InstaPay)'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'used_apps',
        label: 'هل استخدمت تطبيقات عمل مشابهة من قبل؟',
        type: 'radio_cards',
        required: true,
        options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا' }],
      },
      { key: 'used_apps_name', label: 'اذكر اسم التطبيق إن وجد', type: 'text', placeholder: 'اختياري', required: false, optionalLabel: '(اختياري)' },
      {
        key: 'app_ratings',
        label: 'هل تقبل أن يقيّمك المرضى بعد كل زيارة وأن يؤثر التقييم على أولوية ظهور الطلبات لك؟',
        type: 'radio_cards',
        required: true,
        options: [{ value: 'نعم', label: 'نعم، أوافق' }, { value: 'لا', label: 'لا أوافق' }],
      },
    ],
  },

  // ── 10: المستندات + RJP + الموافقات ──
  {
    id: 'documents_upload',
    stage: '10',
    type: 'uploads',
    title: 'رفع المستندات المطلوبة لمسارك',
    hint: 'تُحفظ المستندات في مجلد مؤمّن على Google Drive للتحقق من الهوية والمؤهلات فقط. (الحد الأقصى 6MB للملف).',
  },
  {
    id: 'rjp_and_consents',
    stage: '10',
    type: 'rjp_consents',
    title: 'معاينة واقعية للعمل في CURE والموافقات النهائية',
    hint: 'اقرأ المعاينة التالية بوضوح قبل إرسال طلبك.',
  },
];

// ── State & DOM ──────────────────────────────────────────────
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
  const list = [];
  for (const q of QUESTIONS) {
    if (q.when && !q.when(answers)) continue;
    if (q.type === 'sjt_group') {
      const items = sjtFor(answers);
      items.forEach((item, idx) => {
        list.push({
          id: item.id,
          stage: '06',
          type: 'sjt',
          sjtItem: item,
          sjtIndex: idx + 1,
          sjtTotal: items.length,
          title: `موقف ميداني (${idx + 1} من ${items.length}): ${item.short}`,
          hint: 'اختر التصرف المهني الأنسب وفق معايير سلامة المريض وبروتوكول CURE.',
          required: true,
        });
      });
    } else {
      list.push(q);
    }
  }
  return list;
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
  elError.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.76);
        resolve({ name: file.name, mimeType: 'image/jpeg', size: Math.round(dataUrl.length * 0.75), dataUrl });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function setBgSlide(idx) {
  const slides = document.querySelectorAll('#poBgStage .po-bg-slide');
  if (!slides.length) return;
  const target = ((idx % slides.length) + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle('active', i === target));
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
  const stageNum = parseInt(q.stage, 10) || 0;
  const bgIdx = stageNum <= 2 ? 0 : stageNum <= 5 ? 2 : stageNum <= 8 ? 1 : 3;
  setBgSlide(bgIdx);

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

  let noticeText = q.notice || '';
  if (answers.track_switched === 'yes' && q.stage === '03') {
    noticeText = 'تم تحويل مسارك تلقائياً إلى المسار B (فني / مساعد تمريض) لعدم توفر ترخيص مزاولة مهنة حالياً.';
  }
  if (noticeText) {
    elNotice.innerHTML = `<i class="fas fa-triangle-exclamation"></i><span>${noticeText}</span>`;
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
        if (q.id === 'track' && answers.track !== opt.value) {
          delete answers.track_switched;
          delete answers.ko_license;
        }
        answers[q.id] = opt.value;
        saveDraft();
        grid.querySelectorAll('.po-choice').forEach(c => c.classList.remove('selected'));
        label.classList.add('selected');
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
        if (e.target.checked) {
          if (q.maxSelect && set.size >= q.maxSelect) {
            e.target.checked = false;
            showError(`يمكنك اختيار ${q.maxSelect} كحد أقصى.`);
            return;
          }
          clearError();
          set.add(opt.value);
        } else {
          set.delete(opt.value);
        }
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
      if (f.when && !f.when(answers)) return;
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
        if (f.key === 'edu_year') { inp.min = '1970'; inp.max = '2030'; }
        inp.addEventListener('input', () => { answers[f.key] = inp.value; saveDraft(); });
        box.appendChild(inp);

        if (f.sameAsPhone) {
          const toggle = document.createElement('button');
          toggle.type = 'button';
          toggle.className = 'po-same-toggle';
          toggle.innerHTML = '<i class="fab fa-whatsapp"></i> نفس رقم الهاتف الأساسي';
          toggle.addEventListener('click', () => {
            if (answers.phone_primary) {
              inp.value = answers.phone_primary;
              answers.phone_whatsapp = answers.phone_primary;
              saveDraft();
            }
          });
          box.appendChild(toggle);
        }
      }
      grp.appendChild(box);
    });
    elInputArea.appendChild(grp);
  } else if (q.type === 'bars') {
    const skills = skillsFor(answers);
    if (!answers.skills || typeof answers.skills !== 'object') answers.skills = {};
    const wrap = document.createElement('div');
    wrap.className = 'po-bars-wrap';
    wrap.innerHTML = `
      <div class="po-bars-legend">
        ${LEVELS.map(l => `<span><strong>${l.v}</strong> ${l.t}</span>`).join('')}
      </div>
    `;
    skills.forEach(sk => {
      const row = document.createElement('div');
      row.className = 'po-bars-row';
      const curVal = answers.skills[sk.code];
      row.innerHTML = `<div class="po-bars-label">${sk.label}</div>`;
      const btns = document.createElement('div');
      btns.className = 'po-bars-scale';
      LEVELS.forEach(l => {
        const active = curVal === l.v;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `po-bars-btn${active ? ' selected' : ''}`;
        b.title = l.t;
        b.innerHTML = `<strong>${l.v}</strong><small>${l.t}</small>`;
        b.addEventListener('click', () => {
          answers.skills[sk.code] = l.v;
          btns.querySelectorAll('.po-bars-btn').forEach(x => x.classList.remove('selected'));
          b.classList.add('selected');
          clearError();
          saveDraft();
        });
        btns.appendChild(b);
      });
      row.appendChild(btns);
      wrap.appendChild(row);
    });
    elInputArea.appendChild(wrap);
  } else if (q.type === 'sjt') {
    const item = q.sjtItem;
    const scenario = document.createElement('div');
    scenario.className = 'po-sjt-scenario';
    scenario.textContent = item.text;
    elInputArea.appendChild(scenario);

    const grid = document.createElement('div');
    grid.className = 'po-choices';
    shuffledOptions(item).forEach(opt => {
      const checked = answers[item.id] === opt.k;
      const label = document.createElement('label');
      label.className = `po-choice${checked ? ' selected' : ''}`;
      label.innerHTML = `
        <input type="radio" name="${item.id}" value="${opt.k}" ${checked ? 'checked' : ''} />
        <span class="po-choice-text"><strong>${opt.t}</strong></span>
      `;
      label.querySelector('input').addEventListener('change', () => {
        answers[item.id] = opt.k;
        saveDraft();
        grid.querySelectorAll('.po-choice').forEach(c => c.classList.remove('selected'));
        label.classList.add('selected');
      });
      grid.appendChild(label);
    });
    elInputArea.appendChild(grid);
  } else if (q.type === 'likert') {
    const wrap = document.createElement('div');
    wrap.className = 'po-likert-wrap';
    INTEGRITY.forEach(item => {
      const row = document.createElement('div');
      row.className = 'po-likert-row';
      row.innerHTML = `<div class="po-likert-text">${item.text}</div>`;
      const chips = document.createElement('div');
      chips.className = 'po-chips';
      LIKERT.forEach(opt => {
        const checked = answers[item.key] === opt;
        const lbl = document.createElement('label');
        lbl.className = 'po-chip';
        lbl.innerHTML = `<input type="radio" name="${item.key}" value="${opt}" ${checked ? 'checked' : ''} /><span>${opt}</span>`;
        lbl.querySelector('input').addEventListener('change', () => {
          answers[item.key] = opt;
          clearError();
          saveDraft();
        });
        chips.appendChild(lbl);
      });
      row.appendChild(chips);
      wrap.appendChild(row);
    });
    elInputArea.appendChild(wrap);
  } else if (q.type === 'schedule') {
    const cur = new Set(Array.isArray(answers.schedule) ? answers.schedule : []);
    const tbl = document.createElement('div');
    tbl.className = 'po-sched-grid';
    tbl.innerHTML = `
      <div class="po-sched-head">اليوم</div>
      ${SHIFTS.map(s => `<div class="po-sched-head">${s}</div>`).join('')}
    `;
    DAYS.forEach(day => {
      const dayEl = document.createElement('div');
      dayEl.className = 'po-sched-day';
      dayEl.textContent = day;
      tbl.appendChild(dayEl);
      SHIFTS.forEach(shift => {
        const slot = `${day} - ${shift}`;
        const active = cur.has(slot);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `po-sched-cell${active ? ' selected' : ''}`;
        btn.textContent = active ? 'متاح ✓' : '—';
        btn.addEventListener('click', () => {
          if (cur.has(slot)) {
            cur.delete(slot);
            btn.classList.remove('selected');
            btn.textContent = '—';
          } else {
            cur.add(slot);
            btn.classList.add('selected');
            btn.textContent = 'متاح ✓';
          }
          answers.schedule = [...cur];
          clearError();
          saveDraft();
        });
        tbl.appendChild(btn);
      });
    });
    elInputArea.appendChild(tbl);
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
    const list = docsFor(answers.track);
    const grid = document.createElement('div');
    grid.className = 'po-upload-grid';
    list.forEach(u => {
      const existing = docs[u.key];
      const lbl = document.createElement('label');
      lbl.className = `po-upload-box${existing ? ' has-file' : ''}`;
      const reqBadge = u.required ? ' <span style="color:#c62839;font-size:12px;">(مطلوب)</span>' : '';
      lbl.innerHTML = `
        <div class="po-upload-info">
          <span class="po-upload-icon"><i class="fas ${existing ? 'fa-check' : u.icon}"></i></span>
          <div>
            <strong>${u.label}${reqBadge}</strong>
            <small id="sub_${u.key}">${existing ? `تم اختيار: ${existing.name} (${Math.round(existing.size / 1024)} KB)` : 'صورة واضحة أو PDF (حتى 6MB)'}</small>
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
  } else if (q.type === 'rjp_consents') {
    const wrap = document.createElement('div');
    wrap.className = 'po-field-group';
    wrap.innerHTML = `
      <div class="po-rjp-box">
        <h4><i class="fas fa-circle-info"></i> ماذا يعني العمل كمقدم خدمة معتمد في CURE؟</h4>
        <ul>
          <li>العمل بنظام زيارات أو شيفتات في مناطق مختلفة داخل نطاقك الجغرافي عبر تطبيق CURE.</li>
          <li>يخضع كل متقدم لمقابلة منظمة واختبار عملي قصير قبل تفعيل حسابه على التطبيق.</li>
          <li>تخضع أول 5 زيارات لمتابعة جودة وتقييم مباشر من المرضى، ويؤثر التقييم على أولوية الطلبات.</li>
          <li>الالتزام الكامل بحدود نطاق العمل وسلامة المريض وتسجيل الوصول بالـ GPS شرط أساسي للاستمرار.</li>
        </ul>
      </div>
    `;
    const consentOptions = [
      'أقر بأن جميع البيانات والمستندات المقدمة صحيحة بالكامل.',
      'أوافق على سياسة الخصوصية ومعالجة بياناتي لأغراض التوظيف والتشغيل.',
      'ألتزم بميثاق سلامة المريض وحدود نطاق العمل المحددة لمساري.',
      'أوافق على سياسة قبول وإلغاء الطلبات وتقييم الجودة في تطبيق CURE.',
      'أوافق على التحقق من التراخيص والمراجع المهنية وتقديم الفيش الجنائي.',
    ];
    const cur = new Set(Array.isArray(answers.consents) ? answers.consents : []);
    const cBox = document.createElement('div');
    cBox.className = 'po-choices';
    consentOptions.forEach(txt => {
      const checked = cur.has(txt);
      const lbl = document.createElement('label');
      lbl.className = `po-choice${checked ? ' selected' : ''}`;
      lbl.innerHTML = `<input type="checkbox" value="${txt}" ${checked ? 'checked' : ''} /><span class="po-choice-text"><strong>${txt}</strong></span>`;
      lbl.querySelector('input').addEventListener('change', e => {
        if (e.target.checked) cur.add(txt); else cur.delete(txt);
        answers.consents = [...cur];
        lbl.classList.toggle('selected', e.target.checked);
        clearError();
        saveDraft();
      });
      cBox.appendChild(lbl);
    });
    wrap.appendChild(cBox);

    const extra = document.createElement('div');
    extra.className = 'po-field-group';
    extra.innerHTML = `
      <div class="po-field">
        <label for="fld_referral_source">كيف تعرفت على CURE؟</label>
        <select id="fld_referral_source" class="po-select">
          <option value="">— اختر —</option>
          ${['Facebook', 'Instagram', 'ترشيح من صديق', 'إعلان توظيف', 'بحث جوجل', 'أخرى'].map(o => `<option value="${o}" ${answers.referral_source === o ? 'selected' : ''}>${o}</option>`).join('')}
        </select>
      </div>
      <div class="po-field">
        <label for="fld_why_join_cure">لماذا ترغب في الانضمام إلى CURE؟ <span class="po-opt">(اختياري)</span></label>
        <textarea id="fld_why_join_cure" class="po-textarea" placeholder="اكتب دافعك باختصار...">${answers.why_join_cure || ''}</textarea>
      </div>
      <div class="po-field">
        <label for="fld_additional_notes">ملاحظات إضافية <span class="po-opt">(اختياري)</span></label>
        <textarea id="fld_additional_notes" class="po-textarea" placeholder="أي ملاحظات تود مشاركتها مع لجنة القبول...">${answers.additional_notes || ''}</textarea>
      </div>
    `;
    wrap.appendChild(extra);
    elInputArea.appendChild(wrap);
    $('fld_referral_source').addEventListener('change', e => { answers.referral_source = e.target.value; saveDraft(); });
    $('fld_why_join_cure').addEventListener('input', e => { answers.why_join_cure = e.target.value; saveDraft(); });
    $('fld_additional_notes').addEventListener('input', e => { answers.additional_notes = e.target.value; saveDraft(); });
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
  if (q.type === 'single' || q.type === 'sjt') {
    if (q.required && !answers[q.id]) return 'من فضلك اختر إجابة واحدة للمتابعة.';
  } else if (q.type === 'multi') {
    const val = Array.isArray(answers[q.id]) ? answers[q.id] : [];
    if (q.required && val.length === 0) return 'من فضلك اختر خياراً واحداً على الأقل.';
  } else if (q.type === 'bars') {
    const skills = skillsFor(answers);
    const missing = skills.find(s => answers.skills?.[s.code] === undefined);
    if (missing) return `من فضلك قيّم مهارة: ${missing.label}`;
  } else if (q.type === 'likert') {
    const missing = INTEGRITY.find(i => !answers[i.key]);
    if (missing) return 'من فضلك أجب عن جميع عبارات النزاهة المهنية.';
  } else if (q.type === 'schedule') {
    if (!Array.isArray(answers.schedule) || answers.schedule.length === 0) return 'من فضلك اختر فترة واحدة على الأقل في جدول التوافر.';
  } else if (q.type === 'rjp_consents') {
    if (!Array.isArray(answers.consents) || answers.consents.length < 5) return 'من فضلك وافق على جميع البنود الخمسة قبل إرسال الطلب.';
  } else if (q.type === 'group') {
    if (q.id === 'coverage_zones' && zonesCount(answers) === 0 && answers.ko_area !== 'لا') {
      return 'من فضلك اختر منطقة تغطية واحدة على الأقل.';
    }
    for (const f of q.fields) {
      if (f.when && !f.when(answers)) continue;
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

  // Auto-switch Track A → B if no license
  if (q.id === 'eligibility_gate' && answers.track === 'A' && answers.ko_license === 'لا') {
    answers.track = 'B';
    answers.track_switched = 'yes';
  }

  // Immediate Knock-out screen right after eligibility gate (saves applicant time)
  if (q.id === 'eligibility_gate') {
    const koReason = knockout(answers);
    if (koReason) {
      showKnockoutScreen(koReason);
      return;
    }
  }

  currentIndex += 1;
  saveDraft();
  renderCurrentQuestion();
}

function showKnockoutScreen(reason) {
  elCard.innerHTML = `
    <div class="po-ko-box">
      <div class="po-ko-icon"><i class="fas fa-circle-xmark"></i></div>
      <h2>نعتذر، لم تتوفر شروط الأهلية الأساسية حالياً</h2>
      <p><strong>السبب:</strong> ${reason}</p>
      <p>تتطلب سياسة سلامة المرضى والتشغيل في CURE استيفاء الشروط الأساسية قبل بدء التقييم. يمكنك تعديل إجابتك إذا أخطأت، أو التقديم مجدداً عند استيفاء الشرط.</p>
      <div class="po-card-actions" style="justify-content:center;">
        <button type="button" class="po-btn-primary" id="poKoBackBtn">العودة لتعديل الإجابات</button>
      </div>
    </div>
  `;
  $('poKoBackBtn').addEventListener('click', () => {
    window.location.reload();
  });
}

function goBack() {
  if (currentIndex > 0) {
    currentIndex -= 1;
    saveDraft();
    renderCurrentQuestion();
  }
}

function buildPayload() {
  const id = 'CURE-' + Date.now().toString(36).toUpperCase().slice(-6);
  const submitted_at = new Date().toISOString();
  const files = Object.entries(docs).map(([key, v]) => ({
    key, name: v.name, mimeType: v.mimeType, dataUrl: v.dataUrl,
  }));
  const preview = evaluate(answers, files.map(f => f.key));
  return {
    version: SCHEMA_VERSION,
    id,
    submitted_at,
    track: answers.track,
    track_label: TRACKS[answers.track]?.label || '',
    answers: { ...answers },
    files,
    _preview_tier: preview.tier,
  };
}

async function finishSubmission() {
  elNextBtn.disabled = true;
  elNextLabel.textContent = 'جارٍ إرسال الطلب...';
  clearError();
  const record = buildPayload();

  const endpoint = window.CURE_PROVIDER_CONFIG?.apiUrl || '/api/provider-onboarding';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.saved) {
      throw new Error(data.error || 'server_error');
    }
    const idEl = $('poDoneId');
    if (idEl) idEl.textContent = `رقم طلبك المرجعي: ${data.saved}`;
  } catch {
    elNextBtn.disabled = false;
    elNextLabel.textContent = 'إرسال الطلب';
    showError('تعذر إرسال البيانات إلى جوجل شيت حالياً. من فضلك تأكد من الاتصال بالإنترنت وحاول مرة أخرى.');
    return;
  }

  clearDraft();
  setBgSlide(3);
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

  // Prevent Enter key from accidentally advancing — user must click "التالي"
  elForm.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.type !== 'submit') {
      e.preventDefault();
    }
  });
}

init();
