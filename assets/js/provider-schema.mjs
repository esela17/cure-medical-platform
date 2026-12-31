/* ═══════════════════════════════════════════════════════════════
   CURE — Provider Recruitment Schema (shared by browser + Worker)
   Tracks · BARS skills · SJT · Integrity · Scoring · Sheet rows
   Pure module: no DOM / window access. Scores are recomputed on
   the server (Cloudflare Worker) so the client cannot tamper.
   ═══════════════════════════════════════════════════════════════ */

export const SCHEMA_VERSION = 'cure-provider-2';

export const TRACKS = {
  A: { label: 'ممرض/ة مرخص', sheet: 'Providers_Ops' },
  B: { label: 'فني / مساعد أو طالب تمريض', sheet: 'Providers_Ops' },
  C: { label: 'مرافق كبار سن (غير طبي)', sheet: 'Caregivers_Ops' },
};

export const A_SPECIALTIES = [
  'رعاية حرجة ICU', 'محاليل وكانيولا', 'جروح وقرح ومناظير',
  'أطفال وحديثي ولادة', 'مسنين وأمراض مزمنة', 'ما بعد العمليات',
];

export const ZONES = {
  zones_giza: [
    '6 أكتوبر - الأحياء', '6 أكتوبر - الحي المتميز', 'حدائق أكتوبر', 'الشيخ زايد',
    'كمبوندات زايد (Allegria / Beverly Hills / Sodic Westown / Karma)',
    'كمبوندات أكتوبر (Palm Hills / Dreamland / Badya)',
    'الهرم وفيصل', 'حدائق الأهرام', 'الدقي والمهندسين',
  ],
  zones_cairo: [
    'مدينة نصر', 'مصر الجديدة', 'التجمع الخامس',
    'كمبوندات التجمع (Mivida / Hyde Park / Mountain View / Katameya Heights)',
    'الرحاب', 'مدينتي', 'المعادي', 'المقطم', 'الشروق', 'العبور',
  ],
  zones_fayoum: ['مدينة الفيوم', 'سنورس', 'إطسا', 'طامية', 'يوسف الصديق', 'إبشواي'],
};

export const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
export const SHIFTS = ['صباحي 8-4', 'مسائي 4-12', 'ليلي 12-8'];

export const LEVELS = [
  { v: 0, t: 'لم أنفذها' },
  { v: 1, t: 'تحت إشراف فقط' },
  { v: 2, t: 'بمفردي، أقل من 20 مرة' },
  { v: 3, t: 'بمفردي، أكثر من 20 مرة' },
  { v: 4, t: 'بثقة وأدرّب غيري' },
];

export const SKILLS = [
  { code: 'vitals', label: 'قياس العلامات الحيوية والسكر', tracks: 'AB' },
  { code: 'inj_im_sc', label: 'حقن عضل / تحت الجلد', tracks: 'AB' },
  { code: 'inj_iv', label: 'حقن وريدي', tracks: 'A' },
  { code: 'cannula_iv', label: 'تركيب كانيولا ومحاليل', tracks: 'A' },
  { code: 'catheter', label: 'تركيب وتغيير قسطرة بولية', tracks: 'A' },
  { code: 'wound', label: 'غيارات الجروح وقرح الفراش', tracks: 'AB' },
  { code: 'blood_sample', label: 'سحب عينات الدم', tracks: 'A' },
  { code: 'feeding_tube', label: 'أنبوب التغذية (Ryle / PEG)', tracks: 'AB' },
  { code: 'suction_o2', label: 'شفط الإفرازات والأكسجين', tracks: 'A' },
  { code: 'trach', label: 'رعاية التراكيوستومي', tracks: 'A' },
  { code: 'newborn', label: 'رعاية حديثي الولادة', tracks: 'A', specialty: 'أطفال وحديثي ولادة' },
  { code: 'bathing', label: 'المساعدة في الاستحمام والنظافة الشخصية', tracks: 'C' },
  { code: 'diaper_skin', label: 'تغيير الحفاضات والعناية بالجلد', tracks: 'BC' },
  { code: 'transfer', label: 'النقل الآمن (سرير ↔ كرسي) واستخدام الرافعة', tracks: 'BC' },
  { code: 'fall_prev', label: 'الوقاية من السقوط', tracks: 'C' },
  { code: 'turning', label: 'تقليب المريض والوقاية من قرح الفراش', tracks: 'BC' },
  { code: 'feeding', label: 'التغذية بالفم وتجهيز وجبات مناسبة', tracks: 'C' },
  { code: 'med_reminder', label: 'التذكير بالأدوية في مواعيدها (بدون حقن)', tracks: 'C' },
  { code: 'dementia_behav', label: 'التعامل مع الزهايمر والسلوك الصعب', tracks: 'C' },
  { code: 'home_vitals', label: 'قياس الضغط والسكر بجهاز منزلي', tracks: 'C' },
  { code: 'companionship', label: 'الدعم النفسي والأنشطة والمؤانسة', tracks: 'C' },
  { code: 'escort', label: 'مرافقة المريض لمواعيد الأطباء', tracks: 'C' },
];

export function skillsFor(a) {
  const t = a.track;
  const specs = Array.isArray(a.a_specialties) ? a.a_specialties : [];
  return SKILLS.filter(s => t && s.tracks.includes(t) && (!s.specialty || specs.includes(s.specialty)));
}

/* Situational Judgment Test — score per option: 3 best · 2 acceptable · 1 weak · 0 dangerous (red flag) */
export const SJT = [
  {
    id: 'sjt_emergency', tracks: 'AB', short: 'طوارئ: ألم صدر وضغط مرتفع',
    text: 'وصلت لتركيب محلول لمريض، فوجدت ضغطه 190/110 ويشتكي من ألم في الصدر وعرق شديد. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'أوقف الإجراء، أطلب الإسعاف 123، أبلغ غرفة عمليات CURE من التطبيق، وأبقى مع المريض أتابع علاماته الحيوية.' },
      { k: 'b', s: 2, t: 'أتصل بالطبيب المعالج لأخذ رأيه قبل أي خطوة، وأطلب من الأسرة مراقبته.' },
      { k: 'c', s: 1, t: 'أنصح الأسرة بالتوجه لأقرب مستشفى وأنهي الزيارة.' },
      { k: 'd', s: 0, t: 'أكمل تركيب المحلول كما هو مطلوب، ثم أنصحه بالراحة.' },
    ],
  },
  {
    id: 'sjt_prescription', tracks: 'AB', short: 'حقنة بدون روشتة',
    text: 'أسرة المريض تطلب منك إعطاءه حقنة مسكن قوية "لأنه بياخدها دايماً"، ولا توجد روشتة. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'أعتذر بلطف وأوضح أن الحقن يحتاج روشتة سارية، وأعرض التواصل مع الطبيب، وأوثق الطلب في التطبيق.' },
      { k: 'b', s: 2, t: 'أعتذر وأنصحهم بالتواصل مع الطبيب للحصول على روشتة.' },
      { k: 'c', s: 1, t: 'أتصل بزميل أكثر خبرة لأسأله إن كان ذلك مقبولاً.' },
      { k: 'd', s: 0, t: 'أعطي الحقنة طالما المريض متعود عليها.' },
    ],
  },
  {
    id: 'sjt_needlestick', tracks: 'AB', short: 'وخز إبرة مستعملة',
    text: 'أثناء إعطاء حقنة، وخزت نفسك بالإبرة المستعملة. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'أغسل المكان بالماء والصابون فوراً، أبلغ CURE لتفعيل بروتوكول ما بعد التعرض، وأوثق الحادثة.' },
      { k: 'b', s: 2, t: 'أغسل المكان وأكمل الزيارة، ثم أبلغ بعد انتهائها.' },
      { k: 'c', s: 1, t: 'أطهر الجرح بالكحول وأتابع لو ظهرت أعراض.' },
      { k: 'd', s: 0, t: 'لا أبلغ أحداً حتى لا يؤثر ذلك على تقييمي.' },
    ],
  },
  {
    id: 'sjt_off_app', tracks: 'AB', short: 'دفع خارج التطبيق',
    text: 'أسرة مريض تعرض عليك أن تأتي مباشرة بدون التطبيق مقابل مبلغ "كاش" أعلى لك وأقل لهم. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'أشكرهم وأعتذر، وأوضح أن الحجز عبر التطبيق يضمن التأمين وجودة الخدمة وحق المريض.' },
      { k: 'b', s: 2, t: 'أعتذر بدون توضيح وأكمل الزيارة.' },
      { k: 'c', s: 1, t: 'أقول إني سأفكر وأرد عليهم لاحقاً.' },
      { k: 'd', s: 0, t: 'أوافق لأن ذلك أفضل للطرفين.' },
    ],
  },
  {
    id: 'sjt_late', tracks: 'AB', short: 'تأخير عن موعد مؤكد',
    text: 'ستتأخر 30 دقيقة عن زيارة مؤكدة بسبب ظرف طارئ. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'أحدّث موعد الوصول في التطبيق فوراً، وأتصل بالمريض أعتذر وأوضح الوقت المتوقع.' },
      { k: 'b', s: 2, t: 'أرسل رسالة للمريض أني سأتأخر قليلاً.' },
      { k: 'c', s: 1, t: 'أسرع قدر الإمكان وأعتذر عند الوصول.' },
      { k: 'd', s: 0, t: 'ألغي الزيارة من التطبيق بدون إبلاغ المريض.' },
    ],
  },
  {
    id: 'sjt_insulin', tracks: 'AB', short: 'تعديل جرعة الإنسولين',
    text: 'قياس السكر 380، والأسرة تطلب منك زيادة جرعة الإنسولين بنفسك. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'لا أعدل الجرعة بنفسي، أوثق القراءة وأتواصل مع الطبيب المعالج فوراً، وأتابع علامات الخطر.' },
      { k: 'b', s: 2, t: 'أنصح الأسرة بالتواصل مع الطبيب، وأعيد القياس بعد ساعة.' },
      { k: 'c', s: 1, t: 'أطلب منهم أن يشرب مياهاً أكثر وأنهي الزيارة.' },
      { k: 'd', s: 0, t: 'أزيد الجرعة بوحدات قليلة حسب خبرتي.' },
    ],
  },
  {
    id: 'sjt_fall', tracks: 'C', short: 'سقوط كبير السن',
    text: 'كبير السن الذي ترعاه سقط على الأرض أمامك ويشتكي من ألم في الفخذ. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'لا أحركه، أطمئنه وأتأكد من وعيه وتنفسه، أطلب الإسعاف وأبلغ الأسرة وCURE فوراً.' },
      { k: 'b', s: 2, t: 'أتصل بالأسرة أولاً لأسألهم ماذا أفعل.' },
      { k: 'c', s: 1, t: 'أساعده على الجلوس على كرسي ثم أراقب الألم.' },
      { k: 'd', s: 0, t: 'أرفعه بسرعة إلى السرير حتى لا يبقى على الأرض.' },
    ],
  },
  {
    id: 'sjt_scope', tracks: 'C', short: 'طلب حقن خارج الاختصاص',
    text: 'الممرض تأخر، والأسرة تطلب منك أن تعطي المريض حقنة الموعد بنفسك. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'أعتذر لأن الحقن خارج دوري كمرافق، وأتواصل مع CURE لتسريع الممرض أو إرسال بديل.' },
      { k: 'b', s: 2, t: 'أعتذر وأطلب من الأسرة التواصل مع الممرض.' },
      { k: 'c', s: 1, t: 'أجهز الحقنة وأنتظر الممرض.' },
      { k: 'd', s: 0, t: 'أعطيها لأني شاهدت الممرض يعطيها كثيراً.' },
    ],
  },
  {
    id: 'sjt_dementia', tracks: 'C', short: 'زهايمر: إصرار على الخروج ليلاً',
    text: 'مريض الزهايمر مُصرّ أن يخرج من المنزل ليلاً "ليذهب للعمل" ويتعصب. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'أتحدث معه بهدوء بدون جدال، أحوّل انتباهه لنشاط يحبه، أؤمّن الباب وأبلغ الأسرة.' },
      { k: 'b', s: 2, t: 'أشرح له بهدوء أنه متقاعد وأن الوقت متأخر.' },
      { k: 'c', s: 1, t: 'أتركه يخرج للحديقة قليلاً وأراقبه من بعيد.' },
      { k: 'd', s: 0, t: 'أغلق عليه باب الغرفة حتى يهدأ.' },
    ],
  },
  {
    id: 'sjt_food', tracks: 'C', short: 'رفض الطعام يومين',
    text: 'المريض يرفض الأكل لليوم الثاني على التوالي. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'أسجل ذلك في التطبيق، أبلغ الأسرة ومتابع الحالة في CURE، وأجرب وجبات صغيرة يحبها مع متابعة السوائل.' },
      { k: 'b', s: 2, t: 'أبلغ الأسرة وأستمر في المحاولة.' },
      { k: 'c', s: 1, t: 'أنتظر يوماً آخر فربما تتحسن شهيته.' },
      { k: 'd', s: 0, t: 'أجبره على الأكل حتى لا يضعف.' },
    ],
  },
  {
    id: 'sjt_atm', tracks: 'C', short: 'بطاقة البنك والرقم السري',
    text: 'المريض يطلب منك سحب فلوس من ماكينة ATM ببطاقته ويعطيك الرقم السري. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'أعتذر بلطف وأبلغ الأسرة لتتولى الأمر، ولا أحتفظ بالرقم السري.' },
      { k: 'b', s: 2, t: 'أطلب منه الانتظار حتى أتواصل مع CURE وآخذ الإذن.' },
      { k: 'c', s: 1, t: 'أوافق بشرط أن أصور الإيصال وأرسله للأسرة.' },
      { k: 'd', s: 0, t: 'أوافق وأحتفظ بالرقم لتسهيل المرات القادمة.' },
    ],
  },
  {
    id: 'sjt_skin', tracks: 'C', short: 'احمرار مستمر في الجلد',
    text: 'أثناء تغيير ملابس المريض لاحظت احمراراً لا يختفي عند الضغط في منطقة الحوض. ما التصرف الأنسب؟',
    options: [
      { k: 'a', s: 3, t: 'أعتبرها علامة مبكرة لقرحة فراش، أبلغ الأسرة وCURE لطلب تقييم تمريضي، وأغير وضعيته كل ساعتين.' },
      { k: 'b', s: 2, t: 'أدهن المكان بكريم مرطب وأراقبه.' },
      { k: 'c', s: 1, t: 'أنتظر لأرى إن كان سيتطور ثم أبلغ.' },
      { k: 'd', s: 0, t: 'أدلك المنطقة بقوة لتنشيط الدورة الدموية.' },
    ],
  },
];

export function sjtFor(a) {
  return SJT.filter(s => a.track && s.tracks.includes(a.track));
}

export const LIKERT = ['أوافق بشدة', 'أوافق', 'محايد', 'لا أوافق', 'لا أوافق بشدة'];
export const INTEGRITY = [
  { key: 'integ_1', reversed: false, text: 'أبلغ عن أي خطأ أرتكبه أثناء العمل حتى لو لم يلاحظه أحد.' },
  { key: 'integ_2', reversed: true, text: 'لا مانع من تقريب رقم قراءة الضغط أو السكر إذا كانت الأسرة قلقة.' },
  { key: 'attention_check', attention: true, text: 'لهذا السؤال تحديداً اختر (أوافق).' },
  { key: 'integ_3', reversed: false, text: 'ألتزم بالموعد المؤكد حتى لو جاءني عرض أفضل في نفس الوقت.' },
  { key: 'integ_4', reversed: true, text: 'من الطبيعي أن آخذ هدية مالية من أسرة المريض بدون إبلاغ الشركة.' },
];

export const DOCS = [
  { key: 'doc_personal_photo', label: 'صورة شخصية حديثة', tracks: 'ABC', core: 'ABC', required: true, icon: 'fa-camera' },
  { key: 'doc_national_id_front', label: 'البطاقة (الوجه)', tracks: 'ABC', core: 'ABC', required: true, icon: 'fa-id-card' },
  { key: 'doc_national_id_back', label: 'البطاقة (الظهر)', tracks: 'ABC', core: 'ABC', required: true, icon: 'fa-id-card' },
  { key: 'doc_degree', label: 'شهادة التخرج', tracks: 'AB', core: 'AB', icon: 'fa-graduation-cap' },
  { key: 'doc_internship', label: 'شهادة إتمام الامتياز', tracks: 'A', core: '', icon: 'fa-award' },
  { key: 'doc_license', label: 'ترخيص مزاولة المهنة', tracks: 'A', core: 'A', icon: 'fa-file-medical' },
  { key: 'doc_syndicate', label: 'كارنيه النقابة', tracks: 'AB', core: 'A', icon: 'fa-id-badge' },
  { key: 'doc_criminal_record', label: 'الفيش الجنائي (يمكن لاحقاً)', tracks: 'ABC', core: '', icon: 'fa-scale-balanced' },
  { key: 'doc_experience_certs', label: 'شهادات الخبرة', tracks: 'ABC', core: '', icon: 'fa-briefcase' },
  { key: 'doc_cv', label: 'السيرة الذاتية CV', tracks: 'AB', core: '', icon: 'fa-file-lines' },
  { key: 'doc_bls', label: 'شهادة BLS / إسعافات أولية', tracks: 'ABC', core: '', icon: 'fa-heart-pulse' },
  { key: 'doc_training', label: 'شهادات تدريب الرعاية', tracks: 'C', core: '', icon: 'fa-certificate' },
  { key: 'doc_health', label: 'شهادة صحية (اختياري)', tracks: 'C', core: '', icon: 'fa-notes-medical' },
];

export function docsFor(track) {
  return DOCS.filter(d => track && d.tracks.includes(track));
}

export const PIPELINE_STAGES = [
  'فرز أولي', 'مكالمة فرز', 'مقابلة منظمة', 'اختبار عملي', 'تحقق المراجع والفيش',
  'تفعيل التطبيق والتدريب', 'فترة تجربة (5 زيارات)', 'مقدم خدمة معتمد', 'قائمة انتظار', 'مرفوض حالياً',
];

/* ── Scoring ───────────────────────────────────────────────── */
const WEIGHTS = {
  A: { credentials: 15, experience: 15, skills: 20, sjt: 25, reliability: 15, coverage: 10 },
  B: { credentials: 10, experience: 15, skills: 20, sjt: 25, reliability: 20, coverage: 10 },
  C: { credentials: 5, experience: 15, skills: 20, sjt: 30, reliability: 20, coverage: 10 },
};

const arr = v => (Array.isArray(v) ? v : []);
const clamp = n => Math.max(0, Math.min(100, Math.round(n)));
const pick = (map, v, d = 0) => (Object.hasOwn(map, v) ? map[v] : d);

export function zonesCount(a) {
  return arr(a.zones_giza).length + arr(a.zones_cairo).length + arr(a.zones_fayoum).length;
}

export function ageFrom(birth) {
  const d = Date.parse(birth || '');
  if (!Number.isFinite(d)) return '';
  return Math.floor((Date.now() - d) / (365.25 * 24 * 3600 * 1000));
}

export function knockout(a) {
  if (a.ko_age === 'لا') return 'السن أقل من 21 سنة';
  if (a.ko_id === 'لا') return 'لا توجد بطاقة رقم قومي سارية';
  if (a.ko_phone === 'لا') return 'لا يوجد هاتف ذكي وإنترنت (التطبيق إلزامي)';
  if (a.ko_criminal === 'لا') return 'لا يستطيع تقديم فيش جنائي';
  if (a.app_gps === 'لا') return 'رفض تسجيل الوصول بالـ GPS أثناء الزيارة';
  return '';
}

export function evaluate(a, docKeys = []) {
  const track = a.track;
  const w = WEIGHTS[track] || WEIGHTS.A;
  const flags = [];
  const certs = arr(a.certs).filter(c => c !== 'لا يوجد');

  // 1) Credentials
  let credentials;
  if (track === 'A') {
    credentials = pick({ 'بكالوريوس تمريض': 40, 'معهد فني تمريض': 32, 'دبلوم تمريض': 20, 'أخرى': 10 }, a.edu_degree)
      + pick({ 'ساري': 30, 'قيد الاستخراج': 15 }, a.ko_license)
      + (String(a.syndicate_no || '').trim() ? 10 : 0)
      + (a.internship_done === 'نعم' ? 5 : 0)
      + Math.min(15, certs.length * 5);
  } else if (track === 'B') {
    credentials = pick({ 'بكالوريوس تمريض': 45, 'معهد فني تمريض': 45, 'دبلوم تمريض': 40, 'أخرى': 15 }, a.edu_degree)
      + (String(a.syndicate_no || '').trim() ? 20 : 0)
      + Math.min(35, certs.length * 10);
  } else {
    credentials = 30 + Math.min(60, certs.length * 15) + (docKeys.includes('doc_training') ? 10 : 0);
  }

  // 2) Verifiable experience
  const expTotal = pick({ 'أقل من سنة': 20, '1-3 سنوات': 45, '3-5 سنوات': 65, '5-10 سنوات': 85, 'أكثر من 10 سنوات': 100 }, a.exp_total);
  const homeCare = pick({ 'لا يوجد': 0, 'أقل من 6 شهور': 30, '6-24 شهر': 65, 'أكثر من سنتين': 100 }, a.home_care_months);
  const verifiable = (String(a.job1_org || '').trim() ? 6 : 0) + (String(a.job2_org || '').trim() ? 4 : 0);
  let experience;
  if (track === 'C') {
    const elderly = pick({ '0': 0, '1-3': 40, '4-10': 70, 'أكثر من 10': 100 }, a.elderly_cases);
    const dementia = pick({ 'نعم، أكثر من 3 شهور': 100, 'نعم، أقل من 3 شهور': 60, 'لا': 0 }, a.dementia_exp);
    experience = elderly * 0.4 + dementia * 0.15 + expTotal * 0.15 + homeCare * 0.2 + verifiable;
  } else {
    experience = expTotal * 0.55 + homeCare * 0.35 + verifiable;
  }

  // 3) BARS skills matrix
  const skills = skillsFor(a);
  const levels = a.skills && typeof a.skills === 'object' ? a.skills : {};
  const skillScore = skills.length
    ? skills.reduce((sum, s) => sum + (Number(levels[s.code]) || 0), 0) / (skills.length * 4) * 100
    : 0;
  const candidateServices = skills.filter(s => Number(levels[s.code]) >= 3).map(s => s.label);

  // 4) SJT
  const items = sjtFor(a);
  let sjtRaw = 0;
  const sjtDetail = items.map(item => {
    const opt = item.options.find(o => o.k === a[item.id]);
    const s = opt ? opt.s : 0;
    sjtRaw += s;
    if (opt && s === 0) flags.push(`SJT: ${item.short}`);
    return { id: item.id, short: item.short, text: opt ? opt.t : '', score: s };
  });
  const sjt = items.length ? sjtRaw / (items.length * 3) * 100 : 0;

  // 5) Reliability & integrity
  const missed = pick({ '0': 100, '1-2': 70, '3-5': 30, 'أكثر من 5': 0 }, a.missed_shifts_12m);
  if (a.missed_shifts_12m === 'أكثر من 5') flags.push('غياب بدون إشعار أكثر من 5 مرات');
  const cancels = pick({ '0': 100, 'مرة واحدة': 70, '2-3 مرات': 35, 'أكثر من 3': 0 }, a.cancel_after_accept);
  const complaints = pick({ 'لا': 100, 'نعم، وتم حلها': 70, 'نعم، ولم تُحل': 20 }, a.complaints);
  const integItems = INTEGRITY.filter(i => !i.attention);
  const integAvg = integItems.reduce((sum, i) => {
    const idx = LIKERT.indexOf(a[i.key]);
    const val = idx === -1 ? 3 : (i.reversed ? idx + 1 : 5 - idx);
    if (i.reversed && idx === 0) flags.push(`نزاهة: ${i.text}`);
    return sum + val;
  }, 0) / integItems.length;
  const integrity = (integAvg - 1) / 4 * 100;
  if (a.attention_check && a.attention_check !== 'أوافق') flags.push('فشل سؤال الانتباه (إجابات عشوائية محتملة)');
  const reliability = missed * 0.35 + cancels * 0.25 + complaints * 0.15 + integrity * 0.25;

  // 6) Coverage, availability & app readiness
  const zc = zonesCount(a);
  const slots = arr(a.schedule).length;
  const coverage = (zc ? 25 + Math.min(15, (zc - 1) * 5) : 0)
    + Math.min(30, slots * 2)
    + pick({ 'دائماً': 15, 'حسب المكان والتوقيت': 8 }, a.emergency)
    + pick({ 'نعم': 15, 'غالباً': 8 }, a.app_response)
    + pick({ 'أكثر من 40': 15, '20-40': 12, '10-20': 7, 'أقل من 10': 3 }, a.weekly_hours);

  const dims = {
    credentials: clamp(credentials), experience: clamp(experience), skills: clamp(skillScore),
    sjt: clamp(sjt), reliability: clamp(reliability), coverage: clamp(coverage),
  };
  const total = clamp(Object.keys(w).reduce((sum, k) => sum + dims[k] * w[k] / 100, 0));

  const coreDocs = DOCS.filter(d => d.core.includes(track)).map(d => d.key);
  const docsComplete = coreDocs.every(k => docKeys.includes(k));
  const ko = knockout(a);
  const notes = [];
  let tier;
  if (ko) { tier = '🔴 Not Now'; notes.push(`استبعاد: ${ko}`); }
  else if (a.ko_area === 'لا') { tier = '🟡 Talent Pool'; notes.push('خارج مناطق التغطية الحالية: قائمة انتظار التوسع'); }
  else if (flags.length > 1) { tier = '🔴 Not Now'; notes.push('أكثر من Red Flag'); }
  else if (total >= 80 && flags.length === 0 && docsComplete) tier = '🟢 Fast-Track';
  else if (total >= 65) {
    tier = '🔵 Interview';
    if (total >= 80 && !docsComplete) notes.push('درجة Fast-Track لكن المستندات الأساسية غير مكتملة');
  } else if (total >= 50) tier = '🟡 Talent Pool';
  else tier = '🔴 Not Now';
  if (flags.length === 1) notes.push('Red Flag واحد: يُراجع في المقابلة');
  if (a.track_switched === 'yes') notes.push('تحويل تلقائي من المسار A إلى B (لا يوجد ترخيص)');

  const nextAction = {
    '🟢 Fast-Track': 'مقابلة خلال 48 ساعة',
    '🔵 Interview': 'مكالمة فرز ثم مقابلة منظمة',
    '🟡 Talent Pool': 'قائمة انتظار + ترشيح لتدريب CURE Academy',
    '🔴 Not Now': 'رسالة اعتذار + إعادة التقديم بعد 6 شهور',
  }[tier];

  return { dims, weights: w, total, tier, flags, notes, nextAction, docsComplete, candidateServices, sjtDetail };
}

/* ── Server-side sanitising ────────────────────────────────── */
const DOC_KEYS = new Set(DOCS.map(d => d.key));
const SKILL_CODES = new Set(SKILLS.map(s => s.code));

export function sanitizeApplication(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.id !== 'string' || !/^CURE-[A-Z0-9]{4,14}$/.test(raw.id)) return null;
  const src = raw.answers;
  if (!src || typeof src !== 'object' || !['A', 'B', 'C'].includes(src.track)) return null;
  const answers = {};
  for (const [k, v] of Object.entries(src)) {
    if (!/^[a-z0-9_]{1,40}$/.test(k)) continue;
    if (k === 'skills') {
      if (!v || typeof v !== 'object') continue;
      answers.skills = {};
      for (const [code, lvl] of Object.entries(v)) {
        const n = Number(lvl);
        if (SKILL_CODES.has(code) && Number.isInteger(n) && n >= 0 && n <= 4) answers.skills[code] = n;
      }
    } else if (typeof v === 'string') {
      answers[k] = v.slice(0, 3000);
    } else if (typeof v === 'number' && Number.isFinite(v)) {
      answers[k] = String(v);
    } else if (Array.isArray(v)) {
      answers[k] = v.filter(x => typeof x === 'string').slice(0, 60).map(x => x.slice(0, 200));
    }
  }
  const files = (Array.isArray(raw.files) ? raw.files : [])
    .filter(f => f && DOC_KEYS.has(f.key) && typeof f.dataUrl === 'string' && f.dataUrl.startsWith('data:'))
    .slice(0, DOCS.length)
    .map(f => ({
      key: f.key,
      name: String(f.name || f.key).slice(0, 160),
      mimeType: String(f.mimeType || 'application/octet-stream').slice(0, 80),
      dataUrl: f.dataUrl,
    }));
  const submittedAt = Number.isFinite(Date.parse(raw.submitted_at)) ? raw.submitted_at : new Date().toISOString();
  return { id: raw.id, submitted_at: submittedAt, answers, files };
}

/* ── Google Sheets rows ([header, value] pairs) ────────────── */
const j = v => (Array.isArray(v) ? v.join(' | ') : (v ?? ''));

export function buildGasPayload(app) {
  const a = app.answers;
  const track = a.track;
  const docKeys = app.files.map(f => f.key);
  const ev = evaluate(a, docKeys);
  const date = app.submitted_at;
  const levelText = n => (Number.isInteger(n) ? `${n} - ${LEVELS[n].t}` : '');

  const head = [
    ['رقم الطلب', app.id], ['تاريخ التقديم', date], ['المسار', TRACKS[track].label],
    ['الشريحة', ev.tier], ['الدرجة النهائية /100', ev.total], ['الإجراء التالي', ev.nextAction],
    ['Red Flags', ev.flags.join(' | ')], ['ملاحظات الفرز', ev.notes.join(' | ')],
    ['المؤهلات', ev.dims.credentials], ['السجل المهني', ev.dims.experience], ['المهارات BARS', ev.dims.skills],
    ['مواقف ميدانية SJT', ev.dims.sjt], ['الالتزام والنزاهة', ev.dims.reliability], ['التغطية والجاهزية', ev.dims.coverage],
    ['الخدمات المرشحة على التطبيق', ev.candidateServices.join(' | ')],
  ];
  const personal = [
    ['الاسم بالكامل', a.full_name], ['تاريخ الميلاد', a.birth_date], ['السن', ageFrom(a.birth_date)], ['النوع', a.gender],
    ['الهاتف الأساسي', a.phone_primary], ['واتساب', a.phone_whatsapp],
    ['المحافظة', a.governorate], ['المدينة / المركز', a.city_center], ['الحي / الكمبوند', a.district],
    ['العنوان بالتفصيل', a.address_detail], ['وسيلة المواصلات', a.has_transport], ['اللغات', j(a.languages)],
    ['رابط الموقع', a.home_maps_link], ['Lat', a.home_lat], ['Lng', a.home_lng],
  ];
  const trackSpecific = track === 'C'
    ? [['نمط العمل', j(a.c_mode)], ['يقبل رعاية', a.c_gender_pref], ['حالات كبار السن', a.elderly_cases], ['خبرة الزهايمر', a.dementia_exp], ['تفاصيل التدريب', a.training_detail]]
    : [['التخصصات الفرعية', j(a.a_specialties)], ['المؤهل', a.edu_degree], ['سنة التخرج', a.edu_year], ['الامتياز', a.internship_done],
       ['حالة الترخيص', a.ko_license], ['رقم الترخيص', a.license_no], ['انتهاء الترخيص', a.license_expiry], ['رقم النقابة', a.syndicate_no]];
  const background = [
    ['الشهادات المعتمدة', j(a.certs)], ['انتهاء BLS', a.cert_expiry_bls],
    ['إجمالي الخبرة', a.exp_total], ['الوضع الحالي', a.current_status], ['خبرة الرعاية المنزلية', a.home_care_months],
    ['مصادر الحالات سابقاً', j(a.home_care_channel)],
    ['جهة 1', a.job1_org], ['جهة 1 - القسم', a.job1_dept], ['جهة 1 - المسمى', a.job1_title], ['جهة 1 - من', a.job1_from], ['جهة 1 - إلى', a.job1_to], ['جهة 1 - سبب الترك', a.job1_leave],
    ['جهة 2', a.job2_org], ['جهة 2 - القسم', a.job2_dept], ['جهة 2 - المسمى', a.job2_title], ['جهة 2 - من', a.job2_from], ['جهة 2 - إلى', a.job2_to], ['جهة 2 - سبب الترك', a.job2_leave],
    ['مرجع 1', [a.ref1_name, a.ref1_relation, a.ref1_phone].filter(Boolean).join(' · ')],
    ['مرجع 2', [a.ref2_name, a.ref2_relation, a.ref2_phone].filter(Boolean).join(' · ')],
    ['موافقة التواصل مع المراجع', a.ref_consent],
  ];
  const skillCols = skillsFor(a).map(s => [`مهارة: ${s.label}`, levelText(a.skills?.[s.code])]);
  const reliability = [
    ['غياب بدون إشعار (12 شهر)', a.missed_shifts_12m], ['إلغاء بعد التأكيد (3 شهور)', a.cancel_after_accept], ['شكاوى رسمية', a.complaints],
    ...INTEGRITY.map(i => [i.attention ? 'سؤال الانتباه' : `نزاهة: ${i.text}`, a[i.key]]),
  ];
  const coverage = [
    ['مناطق الجيزة وأكتوبر وزايد', j(a.zones_giza)], ['مناطق القاهرة', j(a.zones_cairo)], ['مناطق الفيوم', j(a.zones_fayoum)],
    ['أقصى مسافة', a.max_radius], ['جدول التوافر', j(a.schedule)], ['عدد الفترات المتاحة', arr(a.schedule).length],
    ['طلبات عاجلة', a.emergency], ['الساعات الأسبوعية', a.weekly_hours], ['موعد البدء', a.start_date],
    ['السعر المتوقع (تحليل)', a.expected_rate], ['مشاكل الرعاية المنزلية (سوق)', j(a.home_care_problems)],
    ['GPS أثناء الزيارة', a.app_gps], ['الرد خلال 3 دقائق', a.app_response], ['التوثيق الإلكتروني', a.app_notes],
    ['استلام المستحقات', a.payout_method], ['تطبيقات سابقة', [a.used_apps, a.used_apps_name].filter(Boolean).join(' · ')], ['قبول تقييم المرضى', a.app_ratings],
    ['كيف عرف CURE', a.referral_source], ['سبب الانضمام', a.why_join_cure], ['الموافقات', j(a.consents)], ['ملاحظات إضافية', a.additional_notes],
    ['المستندات المرفوعة', docKeys.length], ['المستندات الأساسية مكتملة', ev.docsComplete ? 'نعم' : 'لا'],
  ];

  const fileColumns = { __folder: 'مجلد المستندات' };
  const verification = [
    ['رقم الطلب', app.id], ['تاريخ التقديم', date], ['الاسم بالكامل', a.full_name], ['الهاتف الأساسي', a.phone_primary],
    ['المسار', TRACKS[track].label], ['مجلد المستندات', ''],
  ];
  DOCS.forEach(d => {
    const has = docKeys.includes(d.key);
    verification.push([d.label, d.tracks.includes(track) ? (has ? 'مرفوع' : 'غير مرفوع') : '—']);
    verification.push([`رابط: ${d.label}`, '']);
    fileColumns[d.key] = `رابط: ${d.label}`;
  });
  verification.push(['تحقق الترخيص', ''], ['تحقق المراجع', ''], ['الفيش الجنائي', ''], ['حالة التحقق', 'قيد المراجعة'], ['ملاحظات اللجنة', '']);

  const sjtRow = [
    ['رقم الطلب', app.id], ['تاريخ التقديم', date], ['الاسم بالكامل', a.full_name], ['المسار', TRACKS[track].label],
    ['درجة SJT /100', ev.dims.sjt],
    ...ev.sjtDetail.flatMap(d => [[`موقف: ${d.short}`, d.text], [`درجة: ${d.short}`, d.score]]),
  ];

  const pipeline = [
    ['رقم الطلب', app.id], ['تاريخ التقديم', date], ['الاسم بالكامل', a.full_name], ['الهاتف الأساسي', a.phone_primary],
    ['واتساب', a.phone_whatsapp], ['المسار', TRACKS[track].label], ['المناطق', [j(a.zones_giza), j(a.zones_cairo), j(a.zones_fayoum)].filter(Boolean).join(' | ')],
    ['الدرجة /100', ev.total], ['الشريحة', ev.tier], ['Red Flags', ev.flags.length],
    ['المرحلة', ev.tier.includes('Not Now') ? 'مرفوض حالياً' : ev.tier.includes('Talent') ? 'قائمة انتظار' : 'فرز أولي'],
    ['الإجراء التالي', ev.nextAction], ['المسؤول', ''], ['موعد المتابعة', ''], ['ملاحظات', ''],
  ];

  return {
    version: SCHEMA_VERSION,
    id: app.id,
    submitted_at: date,
    folder_label: `${a.full_name || 'بدون اسم'} - ${TRACKS[track].label}`,
    sheets: {
      [TRACKS[track].sheet]: [...head, ...personal, ...trackSpecific, ...background, ...skillCols, ...reliability, ...coverage],
      Providers_Verification: verification,
      Providers_SJT: sjtRow,
      Providers_Pipeline: pipeline,
    },
    pipeline_stages: PIPELINE_STAGES,
    file_columns: fileColumns,
    files: app.files,
  };
}
