/* ═══════════════════════════════════════════════════════════════
   CURE — Provider Recruitment Engine (v3 UX + 4-Language i18n)
   Compact Mobile-First Cards · High-Contrast Q/A Separation ·
   Custom Pill Pickers (no native <select>) · Scroll-to-Top ·
   Explicit Next-Only Navigation · Track B includes Students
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
import { tr } from './provider-i18n.mjs';

const DRAFT_KEY = 'cure_provider_draft_v3';
const LANG_KEY = 'cure_provider_lang_v1';

const PRIORITY_GOVS = ['القاهرة', 'الجيزة', 'الفيوم', 'الإسكندرية', 'القليوبية'];
const OTHER_GOVS = [
  'الدقهلية', 'الشرقية', 'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ',
  'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'بني سويف', 'المنيا',
  'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر',
  'مطروح', 'الوادي الجديد', 'شمال سيناء', 'جنوب سيناء',
];

const I18N = {
  ar: {
    dir: 'rtl',
    header_sub: 'بوابة مقدمي الخدمة',
    back_careers: 'الوظائف',
    intro_badge: 'كيور CURE للرعاية الطبية المنزلية',
    intro_title: 'انضم إلى أقوى شبكة <span>رعاية منزلية</span> في مصر',
    intro_lead: 'كيور منصة ذكية تربط الممرضين المرخصين، طلاب ومساعدي التمريض، ومرافقي كبار السن بحالات موثقة في القاهرة والجيزة وأكتوبر وزايد والفيوم — بتسعير عادل وحماية كاملة عبر التطبيق.',
    feat1_t: 'حالات قريبة منك',
    feat1_d: 'نرشح لك الطلبات داخل نطاقك ومناطقك فقط.',
    feat2_t: 'دخل مرن ومضمون',
    feat2_d: 'اختر أيامك وفتراتك واستلم مستحقاتك بانتظام.',
    feat3_t: 'بيئة عمل آمنة وموثقة',
    feat3_d: 'دعم فوري من غرفة العمليات وتدريب مستمر.',
    resume_msg: 'لديك طلب غير مكتمل محفوظ على هذا الجهاز.',
    resume_btn: 'استكمال الطلب',
    reset_btn: 'البدء من جديد',
    start_btn: 'ابدأ التقديم الآن',
    intro_note: 'بطاقات قصيرة وسريعة · يتم حفظ إجاباتك تلقائياً',
    prev_btn: 'السابق',
    next_btn: 'التالي',
    submit_btn: 'إرسال الطلب',
    sending_btn: 'جارٍ إرسال الطلب...',
    done_title: 'تم استلام طلبك بنجاح',
    done_sub: 'سيقوم فريق التوظيف والجودة الطبية في كيور بمراجعة ملفك والتواصل معك عبر واتساب أو الهاتف خلال 48 ساعة.',
    wa_btn: 'تواصل معنا على واتساب',
    fb_btn: 'تابعنا على فيسبوك',
    privacy: 'سياسة الخصوصية',
    ref_prefix: 'رقم طلبك المرجعي:',
    prog_start: 'بداية سريعة',
    prog_mid: 'تقدم ممتاز!',
    prog_near: 'قربت تخلص!',
    prog_last: 'آخر خطوة!',
    err_pick_one: 'من فضلك اختر إجابة واحدة ثم اضغط التالي.',
    err_pick_multi: 'من فضلك اختر خياراً واحداً على الأقل.',
    err_fill: 'من فضلك أكمل:',
    err_send: 'تعذر إرسال الطلب حالياً. تأكد من الإنترنت وحاول مرة أخرى.',
    show_more_govs: 'عرض باقي المحافظات',
    hide_more_govs: 'إخفاء باقي المحافظات',
  },
  en: {
    dir: 'ltr',
    header_sub: 'Provider Portal',
    back_careers: 'Careers',
    intro_badge: 'CURE Home Healthcare Network',
    intro_title: 'Join Egypt’s Smart <span>Home Care</span> Network',
    intro_lead: 'CURE connects licensed nurses, nursing students & assistants, and elderly caregivers with verified cases across Cairo, Giza, 6th of October, Sheikh Zayed, and Fayoum — with fair pay and full app protection.',
    feat1_t: 'Nearby Requests',
    feat1_d: 'Receive visits matched to your chosen zones.',
    feat2_t: 'Flexible, Fair Pay',
    feat2_d: 'Choose your days & shifts with reliable payouts.',
    feat3_t: 'Safe & Verified',
    feat3_d: '24/7 operations support and continuous training.',
    resume_msg: 'You have an unfinished application saved on this device.',
    resume_btn: 'Resume Application',
    reset_btn: 'Start Over',
    start_btn: 'Start Application',
    intro_note: 'Short quick cards · Your answers auto-save',
    prev_btn: 'Back',
    next_btn: 'Next',
    submit_btn: 'Submit Application',
    sending_btn: 'Submitting...',
    done_title: 'Application Received',
    done_sub: 'CURE’s medical recruitment team will review your profile and reach out via WhatsApp or phone within 48 hours.',
    wa_btn: 'Chat on WhatsApp',
    fb_btn: 'Follow on Facebook',
    privacy: 'Privacy Policy',
    ref_prefix: 'Reference ID:',
    prog_start: 'Quick start',
    prog_mid: 'Great progress!',
    prog_near: 'Almost done!',
    prog_last: 'Final step!',
    err_pick_one: 'Please choose one option, then tap Next.',
    err_pick_multi: 'Please select at least one option.',
    err_fill: 'Please complete:',
    err_send: 'Could not submit right now. Check your internet connection and retry.',
    show_more_govs: 'Show other governorates',
    hide_more_govs: 'Hide other governorates',
  },
  fr: {
    dir: 'ltr',
    header_sub: 'Portail Prestataires',
    back_careers: 'Carrières',
    intro_badge: 'CURE Soins Médicaux à Domicile',
    intro_title: 'Rejoignez le réseau <span>Soins à Domicile</span> CURE',
    intro_lead: 'CURE relie les infirmiers diplômés, étudiants/aides-soignants et accompagnateurs seniors à des demandes vérifiées au Caire, Gizeh, Octobre, Zayed et Fayoum.',
    feat1_t: 'Visites proches',
    feat1_d: 'Recevez uniquement des demandes dans vos zones.',
    feat2_t: 'Revenus flexibles',
    feat2_d: 'Choisissez vos horaires avec paiements réguliers.',
    feat3_t: 'Sécurité & Suivi',
    feat3_d: 'Support opérationnel et formation continue.',
    resume_msg: 'Vous avez une candidature en cours enregistrée sur cet appareil.',
    resume_btn: 'Reprendre',
    reset_btn: 'Recommencer',
    start_btn: 'Commencer maintenant',
    intro_note: 'Cartes courtes · Sauvegarde automatique',
    prev_btn: 'Précédent',
    next_btn: 'Suivant',
    submit_btn: 'Envoyer la candidature',
    sending_btn: 'Envoi en cours...',
    done_title: 'Candidature reçue',
    done_sub: 'Notre équipe médicale examinera votre dossier et vous contactera sous 48h via WhatsApp ou téléphone.',
    wa_btn: 'Contacter sur WhatsApp',
    fb_btn: 'Suivre sur Facebook',
    privacy: 'Confidentialité',
    ref_prefix: 'Référence :',
    prog_start: 'Bon début',
    prog_mid: 'Très bien !',
    prog_near: 'Presque fini !',
    prog_last: 'Dernière étape !',
    err_pick_one: 'Veuillez choisir une réponse puis cliquer sur Suivant.',
    err_pick_multi: 'Veuillez sélectionner au moins une option.',
    err_fill: 'Veuillez compléter :',
    err_send: 'Échec de l’envoi. Vérifiez votre connexion et réessayez.',
    show_more_govs: 'Afficher les autres gouvernorats',
    hide_more_govs: 'Masquer les autres gouvernorats',
  },
  de: {
    dir: 'ltr',
    header_sub: 'Anbieter-Portal',
    back_careers: 'Karriere',
    intro_badge: 'CURE Häusliche Pflege & Medizin',
    intro_title: 'Werden Sie Teil des <span>CURE Pflegenetzwerks</span>',
    intro_lead: 'CURE verbindet examinierte Pflegekräfte, Pflegeschüler/-helfer und Seniorenbegleiter mit geprüften Einsätzen in Kairo, Gizeh, 6. Oktober, Scheich Zayed und Fayoum.',
    feat1_t: 'Einsätze in Ihrer Nähe',
    feat1_d: 'Anfragen passend zu Ihren gewählten Gebieten.',
    feat2_t: 'Flexibles Einkommen',
    feat2_d: 'Freie Schichtwahl und zuverlässige Auszahlung.',
    feat3_t: 'Sicher & Geprüft',
    feat3_d: 'Direkter Support und kontinuierliche Schulung.',
    resume_msg: 'Eine unvollständige Bewerbung ist auf diesem Gerät gespeichert.',
    resume_btn: 'Fortsetzen',
    reset_btn: 'Neu starten',
    start_btn: 'Jetzt bewerben',
    intro_note: 'Kurze Karten · Automatische Speicherung',
    prev_btn: 'Zurück',
    next_btn: 'Weiter',
    submit_btn: 'Bewerbung absenden',
    sending_btn: 'Wird gesendet...',
    done_title: 'Bewerbung eingegangen',
    done_sub: 'Unser Recruiting-Team prüft Ihr Profil und meldet sich innerhalb von 48 Stunden per WhatsApp oder Telefon.',
    wa_btn: 'WhatsApp-Kontakt',
    fb_btn: 'Auf Facebook folgen',
    privacy: 'Datenschutz',
    ref_prefix: 'Referenznummer:',
    prog_start: 'Schneller Start',
    prog_mid: 'Guter Fortschritt!',
    prog_near: 'Fast geschafft!',
    prog_last: 'Letzter Schritt!',
    err_pick_one: 'Bitte wählen Sie eine Antwort und klicken Sie auf Weiter.',
    err_pick_multi: 'Bitte wählen Sie mindestens eine Option.',
    err_fill: 'Bitte ausfüllen:',
    err_send: 'Senden fehlgeschlagen. Bitte Internet prüfen und erneut versuchen.',
    show_more_govs: 'Weitere Gouvernements anzeigen',
    hide_more_govs: 'Ausblenden',
  },
};

let currentLang = localStorage.getItem(LANG_KEY) || 'ar';
if (!I18N[currentLang]) currentLang = 'ar';
const t = key => I18N[currentLang]?.[key] || I18N.ar[key] || key;
const L = txt => tr(txt, currentLang);

const STAGES_META = {
  '00': { chip: 'الأهلية والمسار', short: 'المسار' },
  '01': { chip: 'البيانات الشخصية', short: 'الهوية' },
  '02': { chip: 'التخصص ونمط العمل', short: 'التخصص' },
  '03': { chip: 'المؤهلات والشهادات', short: 'المؤهلات' },
  '04': { chip: 'الخبرة والمراجع', short: 'الخبرة' },
  '05': { chip: 'المهارات العملية', short: 'المهارات' },
  '06': { chip: 'مواقف ميدانية', short: 'مواقف' },
  '07': { chip: 'الالتزام والنزاهة', short: 'النزاهة' },
  '08': { chip: 'المناطق والتوافر', short: 'التوافر' },
  '09': { chip: 'تطبيق CURE', short: 'التطبيق' },
  '10': { chip: 'المستندات والإرسال', short: 'المستندات' },
};

const isA = a => a.track === 'A';
const isAB = a => a.track === 'A' || a.track === 'B';
const isC = a => a.track === 'C';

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

// Compact, clear, unambiguous micro-cards (2–3 fields max per screen for zero endless scrolling)
const QUESTIONS = [
  // ── 00: المسار وبوابة الأهلية ──
  {
    id: 'track',
    stage: '00',
    type: 'single',
    title: 'ما نوع العمل الذي تتقدم له في كيور؟',
    hint: 'اختر مسارك ثم اضغط التالي.',
    required: true,
    options: [
      { value: 'A', label: 'ممرض / ممرضة مرخص', sub: 'معك بكالوريوس أو معهد تمريض + ترخيص مزاولة مهنة من وزارة الصحة', icon: 'fa-user-nurse' },
      { value: 'B', label: 'فني / مساعد تمريض أو طالب تمريض', sub: 'طلاب كليات ومعاهد التمريض، أو خريجو دبلوم التمريض، أو من لا يحمل ترخيص مزاولة بعد', icon: 'fa-user-graduate' },
      { value: 'C', label: 'مرافق كبار سن (غير طبي)', sub: 'رعاية يومية، حركة، نظافة وتغذية وزهايمر — بدون أي حقن أو إجراءات طبية', icon: 'fa-person-cane' },
    ],
  },
  {
    id: 'eligibility_1',
    stage: '00',
    type: 'group',
    title: 'شروط الانضمام الأساسية (1 من 2)',
    hint: 'تأكيد السن والهوية والهاتف الذكي.',
    fields: [
      { key: 'ko_age', label: 'هل عمرك 21 سنة أو أكثر؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا' }] },
      { key: 'ko_id', label: 'هل معك بطاقة رقم قومي سارية؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا' }] },
      { key: 'ko_phone', label: 'هل معك هاتف ذكي وإنترنت دائم لتشغيل تطبيق CURE؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا' }] },
    ],
  },
  {
    id: 'eligibility_2',
    stage: '00',
    type: 'group',
    title: 'شروط الانضمام الأساسية (2 من 2)',
    hint: 'تأكيد نطاق العمل والترخيص والفيش.',
    fields: [
      { key: 'ko_area', label: 'هل تستطيع العمل في القاهرة أو الجيزة أو أكتوبر أو زايد أو الفيوم؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا (سجّلني في قائمة الانتظار)' }] },
      { key: 'ko_license', label: 'ما حالة ترخيص مزاولة المهنة الخاص بك؟', helper: 'لو لم تستخرج الترخيص بعد، سنحوّلك تلقائياً لمسار طلاب ومساعدي التمريض.', type: 'radio_cards', required: true, when: isA, options: [{ value: 'ساري', label: 'معي ترخيص ساري' }, { value: 'قيد الاستخراج', label: 'قيد الاستخراج حالياً' }, { value: 'لا', label: 'لا يوجد ترخيص (تحويل لمسار B)' }] },
      { key: 'ko_criminal', label: 'هل يمكنك تقديم فيش جنائي حديث خلال 14 يوماً بعد القبول؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا' }] },
    ],
  },

  // ── 01: البيانات الشخصية (مقسمة لبطاقات قصيرة) ──
  {
    id: 'personal_name',
    stage: '01',
    type: 'group',
    title: 'الاسم وتاريخ الميلاد والنوع',
    hint: 'البيانات المطابقة لبطاقة الرقم القومي.',
    fields: [
      { key: 'full_name', label: 'الاسم الرباعي بالكامل', type: 'text', placeholder: 'مثال: أحمد محمد علي حسن', required: true, minLen: 6 },
      { key: 'birth_date', label: 'تاريخ الميلاد', type: 'date', required: true },
      { key: 'gender', label: 'النوع', type: 'radio_cards', required: true, options: [{ value: 'ذكر', label: 'ذكر' }, { value: 'أنثى', label: 'أنثى' }] },
    ],
  },
  {
    id: 'personal_contact',
    stage: '01',
    type: 'group',
    title: 'أرقام التواصل واللغات',
    hint: 'للتواصل السريع وتحديد موعد المقابلة.',
    fields: [
      { key: 'phone_primary', label: 'رقم الموبايل الأساسي (11 رقم)', type: 'tel', placeholder: '01XXXXXXXXX', required: true, pattern: /^(\+?2)?01[0125]\d{8}$/, patternMsg: 'من فضلك اكتب رقم موبايل مصري صحيح (11 رقم).' },
      { key: 'phone_whatsapp', label: 'رقم واتساب', helper: 'اضغط الزر أسفل الخانة إذا كان نفس رقم الموبايل.', type: 'tel', placeholder: '01XXXXXXXXX', required: true, sameAsPhone: true, pattern: /^(\+?2)?01[0125]\d{8}$/, patternMsg: 'من فضلك اكتب رقم واتساب صحيح (11 رقم).' },
      { key: 'languages', label: 'اللغات التي تتحدثها', helper: 'يمكنك اختيار أكثر من لغة.', type: 'chips_multi', required: true, options: [{ value: 'العربية', label: 'العربية' }, { value: 'الإنجليزية (أساسي)', label: 'إنجليزي بسيط' }, { value: 'الإنجليزية (جيد/ممتاز)', label: 'إنجليزي جيد / ممتاز' }, { value: 'أخرى', label: 'لغة أخرى' }] },
    ],
  },
  {
    id: 'personal_gov',
    stage: '01',
    type: 'group',
    title: 'محافظة السكن والمنطقة',
    hint: 'اختر محافظتك واكتب المدينة والحي.',
    fields: [
      { key: 'governorate', label: 'محافظة سكنك الحالية', type: 'gov_picker', required: true },
      { key: 'city_center', label: 'المدينة أو المركز', type: 'text', placeholder: 'مثال: 6 أكتوبر / الشيخ زايد / الفيوم / مدينة نصر', required: true },
      { key: 'district', label: 'الحي أو الكمبوند', type: 'text', placeholder: 'مثال: الحي المتميز / الحادقة / التجمع الخامس', required: true },
    ],
  },
  {
    id: 'personal_addr_transport',
    stage: '01',
    type: 'group',
    title: 'العنوان ووسيلة المواصلات',
    hint: 'لمطابقة أقرب الزيارات لمنطقتك.',
    fields: [
      { key: 'address_detail', label: 'العنوان بالتفصيل', type: 'text', placeholder: 'اسم الشارع، رقم العمارة، علامة مميزة', required: true },
      {
        key: 'has_transport',
        label: 'كيف تتنقل للزيارات؟',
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
    title: 'موقعك على الخريطة (اختياري)',
    hint: 'حدد موقعك أو اضغط التالي للتخطي.',
    required: false,
  },

  // ── 02: التخصص ونمط العمل ──
  {
    id: 'a_specialties',
    stage: '02',
    when: isA,
    type: 'multi',
    maxSelect: 2,
    title: 'ما أبرز تخصصاتك التمريضية؟',
    hint: 'اختر تخصصاً واحداً أو اثنين بحد أقصى حسب خبرتك الأقوى.',
    required: true,
    options: A_SPECIALTIES.map(s => ({ value: s, label: s })),
  },
  {
    id: 'c_work_mode',
    stage: '02',
    when: isC,
    type: 'group',
    title: 'نظام العمل الذي تفضله كمرافق كبار سن',
    hint: 'اختر كل الأنظمة المناسبة لوقتك وظروفك.',
    notice: 'تذكير مهم: دور مرافق كبار السن غير طبي بالكامل (لا يشمل الحقن أو المحاليل أو تعديل جرعات الأدوية).',
    fields: [
      {
        key: 'c_mode',
        label: 'نظام العمل المناسب لك (يمكن اختيار أكثر من نظام)',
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
        label: 'تفضل رعاية:',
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

  // ── 03: المؤهلات والتراخيص (مقسمة) ──
  {
    id: 'credentials_ab_1',
    stage: '03',
    when: isAB,
    type: 'group',
    title: 'المؤهل الدراسي',
    hint: 'لو ما زلت طالباً في كلية أو معهد تمريض، اختر "طالب تمريض حالياً".',
    fields: [
      {
        key: 'edu_degree',
        label: 'اختر مؤهلك الدراسي',
        type: 'radio_cards',
        required: true,
        options: [
          { value: 'بكالوريوس تمريض', label: 'بكالوريوس تمريض' },
          { value: 'معهد فني تمريض', label: 'معهد فني تمريض' },
          { value: 'دبلوم تمريض', label: 'دبلوم تمريض' },
          { value: 'أخرى', label: 'طالب تمريض حالياً / مؤهل آخر' },
        ],
      },
      { key: 'edu_year', label: 'سنة التخرج (أو السنة المتوقعة للطلاب)', type: 'number', placeholder: 'مثال: 2022 أو 2026', required: true },
      { key: 'internship_done', label: 'هل أنهيت سنة الامتياز؟', type: 'radio_cards', required: true, when: isA, options: [{ value: 'نعم', label: 'نعم' }, { value: 'لا', label: 'لا' }] },
    ],
  },
  {
    id: 'credentials_ab_2',
    stage: '03',
    when: isAB,
    type: 'group',
    title: 'الشهادات المعتمدة وبيانات النقابة',
    hint: 'اختر الشهادات التي حصلت عليها فعلياً (اختيار "لا يوجد" لا يمنع قبولك).',
    fields: [
      {
        key: 'certs',
        label: 'الشهادات أو الدورات التي تحملها',
        type: 'chips_multi',
        required: true,
        options: ['BLS', 'ACLS', 'PALS', 'مكافحة عدوى', 'رعاية جروح', 'رعاية مسنين', 'إسعافات أولية', 'لا يوجد'].map(v => ({ value: v, label: v })),
      },
      { key: 'license_no', label: 'رقم ترخيص مزاولة المهنة', type: 'text', placeholder: 'اتركه فارغاً لو غير متاح الآن', required: false, when: isA, optionalLabel: '(اختياري الآن)' },
      { key: 'syndicate_no', label: 'رقم كارنيه النقابة', type: 'text', placeholder: 'اتركه فارغاً لو غير متاح الآن', required: false, optionalLabel: '(اختياري الآن)' },
    ],
  },
  {
    id: 'credentials_c',
    stage: '03',
    when: isC,
    type: 'group',
    title: 'الدورات والتدريبات (اختياري)',
    hint: 'أي تدريب سابق في رعاية كبار السن أو الإسعافات الأولية يرفع أولوية قبولك.',
    fields: [
      {
        key: 'certs',
        label: 'اختر الدورات التي حصلت عليها',
        type: 'chips_multi',
        required: true,
        options: ['رعاية مسنين', 'إسعافات أولية', 'BLS', 'مكافحة عدوى', 'رعاية مرضى الزهايمر', 'لا يوجد'].map(v => ({ value: v, label: v })),
      },
      { key: 'training_detail', label: 'اسم الجهة التي تدربت بها (اختياري)', type: 'text', placeholder: 'مثال: الهلال الأحمر / مركز رعاية...', required: false, optionalLabel: '(اختياري)' },
    ],
  },

  // ── 04: الخبرة والمراجع (مقسمة) ──
  {
    id: 'experience_summary',
    stage: '04',
    type: 'group',
    title: 'خبرتك العملية الحالية',
    hint: 'اختر الإجابة الأقرب لوضعك الفعلي الآن.',
    fields: [
      {
        key: 'exp_total',
        label: 'إجمالي سنوات خبرتك العملية',
        type: 'radio_cards',
        required: true,
        options: ['أقل من سنة', '1-3 سنوات', '3-5 سنوات', '5-10 سنوات', 'أكثر من 10 سنوات'].map(v => ({ value: v, label: v })),
      },
      {
        key: 'current_status',
        label: 'وضعك الوظيفي الآن',
        type: 'radio_cards',
        required: true,
        options: [
          { value: 'دوام كامل', label: 'أعمل دوام كامل (مستشفى / مركز)' },
          { value: 'دوام جزئي', label: 'أعمل دوام جزئي' },
          { value: 'متفرغ', label: 'متفرغ للرعاية المنزلية / طالب' },
        ],
      },
      {
        key: 'home_care_months',
        label: 'مدة عملك السابق في الرعاية المنزلية',
        type: 'radio_cards',
        required: true,
        options: ['لا يوجد', 'أقل من 6 شهور', '6-24 شهر', 'أكثر من سنتين'].map(v => ({ value: v, label: v })),
      },
    ],
  },
  {
    id: 'caregiver_exp_detail',
    stage: '04',
    when: isC,
    type: 'group',
    title: 'خبرتك مع كبار السن والزهايمر',
    hint: 'هذه المعلومات تساعدنا في ترشيح الحالات المناسبة لخبرتك فقط.',
    fields: [
      { key: 'elderly_cases', label: 'كم عدد حالات كبار السن التي رعيتها من قبل؟', type: 'radio_cards', required: true, options: ['0', '1-3', '4-10', 'أكثر من 10'].map(v => ({ value: v, label: v })) },
      { key: 'dementia_exp', label: 'هل سبق لك رعاية مريض زهايمر أو ضعف ذاكرة؟', type: 'radio_cards', required: true, options: ['نعم، أكثر من 3 شهور', 'نعم، أقل من 3 شهور', 'لا'].map(v => ({ value: v, label: v })) },
    ],
  },
  {
    id: 'job_history_1',
    stage: '04',
    type: 'group',
    title: 'آخر مكان عملت أو تدربت به (اختياري)',
    hint: 'اذكر اسم آخر مستشفى أو مركز أو أسرة عملت معها لتسريع مراجعة ملفك.',
    fields: [
      { key: 'job1_org', label: 'اسم المستشفى أو المركز أو الجهة', type: 'text', placeholder: 'مثال: مستشفى دار الفؤاد / مستشفى الفيوم الجامعي', required: false, optionalLabel: '(موصى به)' },
      { key: 'job1_dept', label: 'القسم أو نوع الحالات', type: 'text', placeholder: 'مثال: طوارئ / عناية مركزة / رعاية مسنين', required: false },
      { key: 'job1_title', label: 'دورك الوظيفي هناك', type: 'text', placeholder: 'مثال: ممرض / طالب امتياز / مرافق', required: false },
    ],
  },
  {
    id: 'references',
    stage: '04',
    type: 'group',
    title: 'مرجع مهني للتأكيد (اختياري)',
    hint: 'إضافة مشرف أو رئيس تمريض أو أسرة سابقة ترفع ثقة لجنة القبول في ملفك.',
    fields: [
      { key: 'ref1_name', label: 'اسم الشخص المرجعي', type: 'text', placeholder: 'اسم المشرف أو رئيس القسم', required: false, optionalLabel: '(اختياري)' },
      { key: 'ref1_phone', label: 'رقم هاتفه', type: 'tel', placeholder: '01XXXXXXXXX', required: false, optionalLabel: '(اختياري)' },
      {
        key: 'ref_consent',
        label: 'هل توافق على تواصل فريق كيور مع المرجع إذا ذكرته؟',
        type: 'radio_cards',
        required: true,
        options: [{ value: 'نعم', label: 'نعم، أوافق' }, { value: 'لا يوجد مراجع حالياً', label: 'لا يوجد مرجع حالياً' }],
      },
    ],
  },

  // ── 05: مصفوفة المهارات BARS (مقسمة لبطاقات قصيرة بحد أقصى 5 مهارات في البطاقة) ──
  {
    id: '__bars_placeholder',
    stage: '05',
    type: 'bars_split',
  },

  // ── 06: مواقف ميدانية SJT ──
  {
    id: '__sjt_placeholder',
    stage: '06',
    type: 'sjt_group',
  },

  // ── 07: الالتزام والنزاهة ──
  {
    id: 'reliability_behavior',
    stage: '07',
    type: 'group',
    title: 'الالتزام بالمواعيد وسجل العمل',
    hint: 'أجب بصراحة؛ نعتمد على الموثوقية والوضوح في بناء فريق كيور.',
    fields: [
      { key: 'missed_shifts_12m', label: 'كم مرة تغيّبت عن عمل مؤكد بدون إشعار مسبق خلال آخر سنة؟', type: 'radio_cards', required: true, options: ['0', '1-2', '3-5', 'أكثر من 5'].map(v => ({ value: v, label: v })) },
      { key: 'cancel_after_accept', label: 'كم مرة ألغيت زيارة بعد موافقتك عليها خلال آخر 3 شهور؟', type: 'radio_cards', required: true, options: ['0', 'مرة واحدة', '2-3 مرات', 'أكثر من 3'].map(v => ({ value: v, label: v })) },
      { key: 'complaints', label: 'هل قُدّمت ضدك شكوى رسمية من مريض أو جهة عمل من قبل؟', type: 'radio_cards', required: true, options: ['لا', 'نعم، وتم حلها', 'نعم، ولم تُحل'].map(v => ({ value: v, label: v })) },
    ],
  },
  {
    id: 'integrity_matrix',
    stage: '07',
    type: 'likert',
    title: 'مبادئ العمل والسلامة',
    hint: 'اقرأ كل جملة واختر مدى موافقتك عليها بضغطة واحدة.',
    required: true,
  },

  // ── 08: مناطق التغطية والتوافر (مقسمة) ──
  {
    id: 'coverage_zones_1',
    stage: '08',
    type: 'group',
    title: 'مناطق العمل التي تستطيع الوصول إليها',
    hint: 'اضغط على كل المناطق والكمبوندات القريبة منك (اختر منطقة واحدة على الأقل).',
    fields: [
      { key: 'zones_giza', label: 'الجيزة و6 أكتوبر والشيخ زايد والكمبوندات', type: 'chips_multi', required: false, options: ZONES.zones_giza.map(v => ({ value: v, label: v })) },
      { key: 'zones_cairo', label: 'القاهرة والتجمع والمدن الجديدة', type: 'chips_multi', required: false, options: ZONES.zones_cairo.map(v => ({ value: v, label: v })) },
      { key: 'zones_fayoum', label: 'الفيوم ومراكزها', type: 'chips_multi', required: false, options: ZONES.zones_fayoum.map(v => ({ value: v, label: v })) },
    ],
  },
  {
    id: 'availability_schedule',
    stage: '08',
    type: 'schedule',
    title: 'أيامك وفتراتك المتاحة في الأسبوع',
    hint: 'اضغط على الخانات التي تكون متاحاً فيها (اختر فترة واحدة على الأقل).',
    required: true,
  },
  {
    id: 'availability_extra',
    stage: '08',
    type: 'group',
    title: 'تفاصيل التوافر وسرعة البدء',
    hint: 'اختر الخيارات التي تناسب وقتك الفعلي.',
    fields: [
      { key: 'max_radius', label: 'أقصى مسافة تقبل السفر لها للزيارة الواحدة', type: 'radio_cards', required: true, options: ['5 كم', '10 كم', '20 كم', '30+ كم'].map(v => ({ value: v, label: v })) },
      { key: 'emergency', label: 'هل تقبل الزيارات العاجلة (الوصول خلال ساعة)؟', type: 'radio_cards', required: true, options: ['دائماً', 'حسب المكان والتوقيت', 'لا'].map(v => ({ value: v, label: v })) },
      { key: 'weekly_hours', label: 'عدد الساعات المتاحة لديك أسبوعياً', type: 'radio_cards', required: true, options: ['أقل من 10', '10-20', '20-40', 'أكثر من 40'].map(v => ({ value: v, label: v })) },
      { key: 'start_date', label: 'متى يمكنك البدء مع كيور؟', type: 'radio_cards', required: true, options: ['فوراً', 'خلال أسبوع', 'خلال أسبوعين', 'خلال شهر'].map(v => ({ value: v, label: v })) },
    ],
  },

  // ── 09: جاهزية تطبيق CURE (مقسمة لبطاقتين قصيرتين) ──
  {
    id: 'cure_app_1',
    stage: '09',
    type: 'group',
    title: 'العمل عبر تطبيق CURE (1 من 2)',
    hint: 'جميع الزيارات وتأكيد المواعيد تُدار بسهولة من تطبيق مقدمي الخدمة.',
    fields: [
      { key: 'app_gps', label: 'هل توافق على تسجيل بداية ونهاية الزيارة بالموقع (GPS) داخل التطبيق؟', helper: 'يُستخدم الموقع أثناء الزيارة فقط لحماية المريض ومقدم الخدمة.', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم، أوافق' }, { value: 'لا', label: 'لا أوافق' }] },
      { key: 'app_response', label: 'عندما تكون (متاح) على التطبيق، هل يمكنك الرد على الطلب خلال 3 دقائق؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'غالباً', label: 'غالباً' }, { value: 'لا', label: 'لا' }] },
      { key: 'app_notes', label: 'هل يمكنك كتابة ملخص قصير للزيارة داخل التطبيق؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم' }, { value: 'أحتاج تدريباً', label: 'أحتاج تدريباً بسيطاً' }, { value: 'لا', label: 'لا' }] },
    ],
  },
  {
    id: 'cure_app_2',
    stage: '09',
    type: 'group',
    title: 'استلام المستحقات والتقييم (2 من 2)',
    hint: 'اختر وسيلة استلام أرباحك المفضلة.',
    fields: [
      { key: 'payout_method', label: 'كيف تفضل استلام مستحقاتك؟', type: 'radio_cards', required: true, options: ['محفظة إلكترونية (فودافون كاش / اتصالات / أورنج)', 'إنستاباي (InstaPay)', 'حساب بنكي'].map(v => ({ value: v, label: v })) },
      { key: 'app_ratings', label: 'هل توافق على نظام تقييم المرضى بعد كل زيارة لتحسين جودة الخدمة؟', type: 'radio_cards', required: true, options: [{ value: 'نعم', label: 'نعم، أوافق' }, { value: 'لا', label: 'لا أوافق' }] },
      { key: 'expected_rate', label: 'الأجر المتوقع للزيارة أو الشيفت (للتحليل فقط — اختياري)', type: 'chips_multi', singleChip: true, required: false, optionalLabel: '(اختياري)', options: ['أقل من 250 ج/زيارة', '250 - 400 ج/زيارة', '400 - 600 ج/زيارة', '600 - 900 ج/شيفت', 'أكثر من 900 ج/شيفت'].map(v => ({ value: v, label: v })) },
    ],
  },

  // ── 10: المستندات والموافقات ──
  {
    id: 'documents_upload',
    stage: '10',
    type: 'uploads',
    title: 'ارفع المستندات الأساسية',
    hint: 'المطلوب أساساً: صورة شخصية والبطاقة، ويمكنك إضافة مستندات أخرى بالأسفل.',
  },
  {
    id: 'rjp_and_consents',
    stage: '10',
    type: 'rjp_consents',
    title: 'الخطوة الأخيرة: الموافقة وإرسال الطلب',
    hint: 'اقرأ النقاط السريعة التالية وضع علامة صح للموافقة ثم اضغط إرسال الطلب.',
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
const elProgressMsg = $('poProgressMsg');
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

function applyLanguage(lang) {
  if (!I18N[lang]) return;
  currentLang = lang;
  localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = I18N[lang].dir;

  document.querySelectorAll('#poLangSwitcher .po-lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const val = t(key);
    if (key === 'intro_title') el.innerHTML = val;
    else el.textContent = val;
  });

  if (!elStage.hidden) renderCurrentQuestion();
}

function activeQuestions() {
  const list = [];
  for (const q of QUESTIONS) {
    if (q.when && !q.when(answers)) continue;
    if (q.type === 'bars_split') {
      const allSkills = skillsFor(answers);
      const chunkSize = 5;
      const totalChunks = Math.max(1, Math.ceil(allSkills.length / chunkSize));
      for (let i = 0; i < allSkills.length; i += chunkSize) {
        const part = Math.floor(i / chunkSize) + 1;
        list.push({
          id: `skills_bars_${part}`,
          stage: '05',
          type: 'bars',
          skillsSlice: allSkills.slice(i, i + chunkSize),
          title: totalChunks > 1 ? `تقييم مهاراتك العملية (${part} من ${totalChunks})` : 'تقييم مهاراتك العملية',
          hint: 'لكل مهارة، اضغط على الرقم من 0 إلى 4 الذي يصف خبرتك الفعلية في آخر سنة.',
          required: true,
        });
      }
    } else if (q.type === 'sjt_group') {
      const items = sjtFor(answers);
      items.forEach((item, idx) => {
        list.push({
          id: item.id,
          stage: '06',
          type: 'sjt',
          sjtItem: item,
          title: `موقف عملي (${idx + 1} من ${items.length}): ${item.short}`,
          hint: 'اقرأ الموقف واختر التصرف الأصح لسلامة المريض، ثم اضغط التالي.',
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

function showError(msg, targetEl) {
  elError.textContent = msg;
  elError.hidden = false;
  document.querySelectorAll('.po-field-error, .po-shake').forEach(el => {
    el.classList.remove('po-field-error', 'po-shake');
  });
  const focusTarget = targetEl || elCard;
  if (focusTarget) {
    focusTarget.classList.add('po-field-error');
    void focusTarget.offsetWidth;
    focusTarget.classList.add('po-shake');
    focusTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const firstInput = focusTarget.querySelector('input[type="text"], input[type="tel"], input[type="date"], input[type="number"], textarea');
    if (firstInput) setTimeout(() => firstInput.focus({ preventScroll: true }), 260);
    setTimeout(() => focusTarget.classList.remove('po-shake'), 600);
  }
}

function clearError() {
  elError.hidden = true;
  elError.textContent = '';
  document.querySelectorAll('.po-field-error, .po-shake').forEach(el => {
    el.classList.remove('po-field-error', 'po-shake');
  });
}

function setBgSlide(idx) {
  const slides = document.querySelectorAll('#poBgStage .po-bg-slide');
  if (!slides.length) return;
  const target = ((idx % slides.length) + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle('active', i === target));
}

function scrollPageTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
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
    return `<div class="po-step-pill ${cls}">${L(meta.short)}</div>`;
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
  elStageChip.textContent = L(STAGES_META[q.stage]?.chip || q.stage);
  elQCounter.textContent = `${pct}%`;

  const remaining = qs.length - (currentIndex + 1);
  if (elProgressMsg) {
    if (remaining === 0) elProgressMsg.textContent = t('prog_last');
    else if (pct >= 70) elProgressMsg.textContent = t('prog_near');
    else if (pct >= 30) elProgressMsg.textContent = t('prog_mid');
    else elProgressMsg.textContent = t('prog_start');
  }

  elQTitle.textContent = L(q.title);
  if (q.hint) {
    elQHint.innerHTML = `<i class="fas fa-circle-info"></i> <span>${L(q.hint)}</span>`;
    elQHint.hidden = false;
  } else {
    elQHint.hidden = true;
  }

  let noticeText = q.notice || '';
  if (answers.track_switched === 'yes' && q.stage === '03') {
    noticeText = 'تم تحويل مسارك تلقائياً إلى مسار (فني / مساعد أو طالب تمريض) لعدم توفر ترخيص مزاولة مهنة حالياً.';
  }
  if (noticeText) {
    elNotice.innerHTML = `<i class="fas fa-triangle-exclamation"></i><span>${noticeText}</span>`;
    elNotice.hidden = false;
  } else {
    elNotice.hidden = true;
  }

  elBackBtn.style.visibility = currentIndex === 0 ? 'hidden' : 'visible';
  elNextLabel.textContent = currentIndex === qs.length - 1 ? t('submit_btn') : t('next_btn');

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
          <strong>${L(opt.label)}</strong>
          ${opt.sub ? `<small>${L(opt.sub)}</small>` : ''}
        </span>
      `;
      label.querySelector('input').addEventListener('change', () => {
        if (q.id === 'track' && answers.track !== opt.value) {
          delete answers.track_switched;
          delete answers.ko_license;
        }
        answers[q.id] = opt.value;
        saveDraft();
        clearError();
        grid.querySelectorAll('.po-choice').forEach(c => c.classList.remove('selected'));
        label.classList.add('selected');
      });
      grid.appendChild(label);
    });
    elInputArea.appendChild(grid);
  } else if (q.type === 'multi') {
    const wrap = document.createElement('div');
    wrap.className = 'po-choices po-grid-2';
    const cur = Array.isArray(answers[q.id]) ? answers[q.id] : [];
    q.options.forEach(opt => {
      const checked = cur.includes(opt.value);
      const label = document.createElement('label');
      label.className = `po-choice${checked ? ' selected' : ''}`;
      label.innerHTML = `
        <input type="checkbox" name="${q.id}" value="${opt.value}" ${checked ? 'checked' : ''} />
        <span class="po-choice-text"><strong>${opt.label}</strong></span>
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
      box.dataset.fieldKey = f.key;
      const optText = f.optionalLabel ? ` <span class="po-opt">${L(f.optionalLabel)}</span>` : '';
      const helperHtml = f.helper ? `<div class="po-field-helper">${L(f.helper)}</div>` : '';
      box.innerHTML = `<div class="po-field-q"><label for="fld_${f.key}">${L(f.label)}${optText}</label>${helperHtml}</div><div class="po-field-a"></div>`;
      const aSlot = box.querySelector('.po-field-a');

      if (f.type === 'gov_picker') {
        const pWrap = document.createElement('div');
        pWrap.className = 'po-gov-picker';
        const makeChip = gov => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `po-gov-btn${answers[f.key] === gov ? ' selected' : ''}`;
          btn.textContent = gov;
          btn.addEventListener('click', () => {
            answers[f.key] = gov;
            pWrap.querySelectorAll('.po-gov-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            clearError();
            saveDraft();
          });
          return btn;
        };
        const topRow = document.createElement('div');
        topRow.className = 'po-gov-row';
        PRIORITY_GOVS.forEach(g => topRow.appendChild(makeChip(g)));
        pWrap.appendChild(topRow);

        const moreRow = document.createElement('div');
        moreRow.className = 'po-gov-row po-gov-more';
        const showInitially = OTHER_GOVS.includes(answers[f.key]);
        moreRow.hidden = !showInitially;
        OTHER_GOVS.forEach(g => moreRow.appendChild(makeChip(g)));

        const toggleMore = document.createElement('button');
        toggleMore.type = 'button';
        toggleMore.className = 'po-same-toggle';
        toggleMore.textContent = showInitially ? t('hide_more_govs') : t('show_more_govs');
        toggleMore.addEventListener('click', () => {
          moreRow.hidden = !moreRow.hidden;
          toggleMore.textContent = moreRow.hidden ? t('show_more_govs') : t('hide_more_govs');
        });
        pWrap.appendChild(toggleMore);
        pWrap.appendChild(moreRow);
        aSlot.appendChild(pWrap);
      } else if (f.type === 'textarea') {
        const ta = document.createElement('textarea');
        ta.id = `fld_${f.key}`;
        ta.className = 'po-textarea';
        ta.placeholder = f.placeholder || '';
        ta.value = answers[f.key] || '';
        ta.addEventListener('input', () => { answers[f.key] = ta.value; saveDraft(); });
        aSlot.appendChild(ta);
      } else if (f.type === 'radio_cards') {
        const rwrap = document.createElement('div');
        rwrap.className = f.options.length <= 3 ? 'po-chips' : 'po-choices';
        f.options.forEach(opt => {
          const checked = answers[f.key] === opt.value;
          const lbl = document.createElement('label');
          lbl.className = f.options.length <= 3 ? 'po-chip' : `po-choice${checked ? ' selected' : ''}`;
          lbl.innerHTML = `<input type="radio" name="fld_${f.key}" value="${opt.value}" ${checked ? 'checked' : ''} /><span>${L(opt.label)}</span>`;
          lbl.querySelector('input').addEventListener('change', () => {
            answers[f.key] = opt.value;
            clearError();
            if (f.options.length > 3) {
              rwrap.querySelectorAll('.po-choice').forEach(c => c.classList.remove('selected'));
              lbl.classList.add('selected');
            }
            saveDraft();
          });
          rwrap.appendChild(lbl);
        });
        aSlot.appendChild(rwrap);
      } else if (f.type === 'chips_multi') {
        const cwrap = document.createElement('div');
        cwrap.className = 'po-chips';
        const cur = f.singleChip ? [answers[f.key]] : (Array.isArray(answers[f.key]) ? answers[f.key] : []);
        f.options.forEach(opt => {
          const checked = cur.includes(opt.value);
          const lbl = document.createElement('label');
          lbl.className = 'po-chip';
          lbl.innerHTML = `<input type="${f.singleChip ? 'radio' : 'checkbox'}" name="fld_${f.key}" value="${opt.value}" ${checked ? 'checked' : ''} /><span>${L(opt.label)}</span>`;
          lbl.querySelector('input').addEventListener('change', e => {
            if (f.singleChip) {
              answers[f.key] = opt.value;
            } else {
              const s = new Set(Array.isArray(answers[f.key]) ? answers[f.key] : []);
              if (e.target.checked) s.add(opt.value); else s.delete(opt.value);
              answers[f.key] = [...s];
            }
            clearError();
            saveDraft();
          });
          cwrap.appendChild(lbl);
        });
        aSlot.appendChild(cwrap);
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
        aSlot.appendChild(inp);

        if (f.sameAsPhone) {
          const toggle = document.createElement('button');
          toggle.type = 'button';
          toggle.className = 'po-same-toggle';
          toggle.innerHTML = `<i class="fab fa-whatsapp"></i> ${L('نفس رقم الموبايل الأساسي')}`;
          toggle.addEventListener('click', () => {
            if (answers.phone_primary) {
              inp.value = answers.phone_primary;
              answers.phone_whatsapp = answers.phone_primary;
              saveDraft();
            }
          });
          aSlot.appendChild(toggle);
        }
      }
      grp.appendChild(box);
    });
    elInputArea.appendChild(grp);
  } else if (q.type === 'bars') {
    const skills = q.skillsSlice || skillsFor(answers);
    if (!answers.skills || typeof answers.skills !== 'object') answers.skills = {};
    const wrap = document.createElement('div');
    wrap.className = 'po-bars-wrap';
    wrap.innerHTML = `
      <div class="po-bars-legend">
        ${LEVELS.map(l => `<span><strong>${l.v}</strong> ${L(l.t)}</span>`).join('')}
      </div>
    `;
    skills.forEach(sk => {
      const row = document.createElement('div');
      row.className = 'po-bars-row';
      row.dataset.skillCode = sk.code;
      const curVal = answers.skills[sk.code];
      row.innerHTML = `<div class="po-bars-label">${L(sk.label)}</div>`;
      const btns = document.createElement('div');
      btns.className = 'po-bars-scale';
      LEVELS.forEach(l => {
        const active = curVal === l.v;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `po-bars-btn${active ? ' selected' : ''}`;
        b.innerHTML = `<strong>${l.v}</strong><small>${L(l.t)}</small>`;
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
        clearError();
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
      row.dataset.likertKey = item.key;
      row.innerHTML = `<div class="po-likert-text">${L(item.text)}</div>`;
      const chips = document.createElement('div');
      chips.className = 'po-chips';
      LIKERT.forEach(opt => {
        const checked = answers[item.key] === opt;
        const lbl = document.createElement('label');
        lbl.className = 'po-chip';
        lbl.innerHTML = `<input type="radio" name="${item.key}" value="${opt}" ${checked ? 'checked' : ''} /><span>${L(opt)}</span>`;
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
      <div class="po-sched-head">${L('اليوم')}</div>
      ${SHIFTS.map(s => `<div class="po-sched-head">${L(s)}</div>`).join('')}
    `;
    DAYS.forEach(day => {
      const dayEl = document.createElement('div');
      dayEl.className = 'po-sched-day';
      dayEl.textContent = L(day);
      tbl.appendChild(dayEl);
      SHIFTS.forEach(shift => {
        const slot = `${day} - ${shift}`;
        const active = cur.has(slot);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `po-sched-cell${active ? ' selected' : ''}`;
        btn.textContent = active ? L('متاح ✓') : '—';
        btn.addEventListener('click', () => {
          if (cur.has(slot)) {
            cur.delete(slot);
            btn.classList.remove('selected');
            btn.textContent = '—';
          } else {
            cur.add(slot);
            btn.classList.add('selected');
            btn.textContent = L('متاح ✓');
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
        <span class="po-field-helper">أو اضغط على الخريطة لوضع الدبوس</span>
      </div>
      <div id="poMap"></div>
      <div class="po-coords-readout${hasCoords ? ' saved' : ''}" id="poCoordsReadout">${hasCoords ? `✓ تم حفظ الموقع: ${answers.home_lat} , ${answers.home_lng}` : 'اضغط على الخريطة أو استخدم الزر بالأعلى لتحديد موقعك'}</div>
    `;
    elInputArea.appendChild(wrap);
    initMapPicker();
  } else if (q.type === 'uploads') {
    const allDocs = docsFor(answers.track);
    const coreKeys = ['doc_personal_photo', 'doc_national_id_front', 'doc_national_id_back'];
    if (!Array.isArray(answers._added_extra_docs)) answers._added_extra_docs = [];

    const grid = document.createElement('div');
    grid.className = 'po-upload-grid';

    const renderDocBox = u => {
      const existing = docs[u.key];
      const lbl = document.createElement('label');
      lbl.className = `po-upload-box${existing ? ' has-file' : ''}`;
      lbl.dataset.docKey = u.key;
      const reqBadge = coreKeys.includes(u.key) ? ' <span style="color:#c62839;font-size:12px;">(أساسي)</span>' : '';
      lbl.innerHTML = `
        <div class="po-upload-info">
          <span class="po-upload-icon"><i class="fas ${existing ? 'fa-check' : u.icon}"></i></span>
          <div>
            <strong>${L(u.label)}${reqBadge}</strong>
            <small id="sub_${u.key}">${existing ? `تم اختيار: ${existing.name} (${Math.round(existing.size / 1024)} KB)` : 'صورة واضحة أو PDF (حتى 6MB)'}</small>
          </div>
        </div>
        <span class="po-upload-badge" id="bdg_${u.key}">${existing ? L('تم الرفع ✓') : L('اختر ملف')}</span>
        <input type="file" accept="image/*,.pdf" />
      `;
      lbl.querySelector('input').addEventListener('change', async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 6 * 1024 * 1024) {
          showError('حجم الملف أكبر من 6 ميجابايت، اختر ملفاً أصغر.', lbl);
          return;
        }
        clearError();
        try {
          const processed = await compressImageIfNeeded(file);
          docs[u.key] = processed;
          lbl.classList.add('has-file');
          lbl.querySelector('.po-upload-icon').innerHTML = '<i class="fas fa-check"></i>';
          document.getElementById(`sub_${u.key}`).textContent = `تم اختيار: ${processed.name} (${Math.round(processed.size / 1024)} KB)`;
          document.getElementById(`bdg_${u.key}`).textContent = L('تم الرفع ✓');
        } catch {
          showError('تعذر قراءة الملف، جرب ملفاً آخر.', lbl);
        }
      });
      return lbl;
    };

    const visibleDocs = allDocs.filter(u => coreKeys.includes(u.key) || answers._added_extra_docs.includes(u.key) || docs[u.key]);
    visibleDocs.forEach(u => grid.appendChild(renderDocBox(u)));
    elInputArea.appendChild(grid);

    const extraDocs = allDocs.filter(u => !coreKeys.includes(u.key));
    if (extraDocs.length > 0) {
      const extraWrap = document.createElement('div');
      extraWrap.className = 'po-extra-docs-wrap';
      extraWrap.innerHTML = `<div class="po-extra-docs-title"><i class="fas fa-plus-circle"></i> إضافة مستندات أخرى (اختياري — اضغط على المستند لإظهار خانة رفعه):</div><div class="po-extra-docs-bar"></div>`;
      const bar = extraWrap.querySelector('.po-extra-docs-bar');
      extraDocs.forEach(u => {
        const isShown = answers._added_extra_docs.includes(u.key) || Boolean(docs[u.key]);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `po-extra-doc-btn${isShown ? ' added' : ''}`;
        btn.textContent = (isShown ? '✓ ' : '+ ') + L(u.label);
        btn.addEventListener('click', () => {
          if (!answers._added_extra_docs.includes(u.key)) {
            answers._added_extra_docs.push(u.key);
            grid.appendChild(renderDocBox(u));
            btn.classList.add('added');
            btn.textContent = '✓ ' + L(u.label);
            saveDraft();
          }
        });
        bar.appendChild(btn);
      });
      elInputArea.appendChild(extraWrap);
    }
  } else if (q.type === 'rjp_consents') {
    const wrap = document.createElement('div');
    wrap.className = 'po-field-group';
    wrap.innerHTML = `
      <div class="po-rjp-box">
        <h4><i class="fas fa-circle-info"></i> طبيعة العمل في كيور (قبل الإرسال)</h4>
        <ul>
          <li>زيارات أو شيفتات داخل مناطقك عبر تطبيق CURE.</li>
          <li>مقابلة قصيرة وتقييم عملي قبل تفعيل الحساب.</li>
          <li>متابعة جودة وتقييم مباشر خلال أول 5 زيارات.</li>
        </ul>
      </div>
    `;
    const consentOptions = [
      'أقر بأن جميع البيانات والمستندات التي قدمتها صحيحة.',
      'أوافق على سياسة الخصوصية ومعالجة بياناتي للتوظيف.',
      'ألتزم بسلامة المريض وحدود دوري المهني في مساري.',
      'أوافق على سياسة قبول وإلغاء الطلبات وتقييم الجودة.',
      'أوافق على التحقق من التراخيص والمراجع والفيش الجنائي.',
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

    const refBox = document.createElement('div');
    refBox.className = 'po-field';
    refBox.innerHTML = `<div class="po-field-q"><label>كيف تعرفت على كيور؟ <span class="po-opt">(اختياري)</span></label></div><div class="po-field-a"><div class="po-chips"></div></div>`;
    const chipsSlot = refBox.querySelector('.po-chips');
    ['Facebook', 'Instagram', 'ترشيح من صديق', 'إعلان توظيف', 'بحث جوجل', 'أخرى'].forEach(src => {
      const lbl = document.createElement('label');
      lbl.className = 'po-chip';
      lbl.innerHTML = `<input type="radio" name="fld_referral_source" value="${src}" ${answers.referral_source === src ? 'checked' : ''} /><span>${src}</span>`;
      lbl.querySelector('input').addEventListener('change', () => { answers.referral_source = src; saveDraft(); });
      chipsSlot.appendChild(lbl);
    });
    wrap.appendChild(refBox);
    elInputArea.appendChild(wrap);
  }
}

function initMapPicker() {
  const defaultLat = Number(answers.home_lat) || 30.0444;
  const defaultLng = Number(answers.home_lng) || 31.2357;
  const readout = $('poCoordsReadout');

  if (typeof L === 'undefined') {
    if (readout) readout.textContent = 'يمكنك المتابعة بالضغط على التالي.';
    return;
  }

  setTimeout(() => {
    const mapEl = $('poMap');
    if (!mapEl) return;
    try {
      mapInstance = L.map(mapEl, { zoomControl: true }).setView([defaultLat, defaultLng], answers.home_lat ? 14 : 10);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(mapInstance);
      setTimeout(() => { if (mapInstance) mapInstance.invalidateSize(); }, 250);

      function setPin(lat, lng) {
        answers.home_lat = Number(lat).toFixed(6);
        answers.home_lng = Number(lng).toFixed(6);
        answers.home_maps_link = `https://www.google.com/maps?q=${answers.home_lat},${answers.home_lng}`;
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
            showError('المتصفح لا يدعم GPS — اضغط على الخريطة أو اضغط التالي.');
            return;
          }
          gpsBtn.disabled = true;
          gpsBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جارٍ التحديد...';
          navigator.geolocation.getCurrentPosition(pos => {
            gpsBtn.disabled = false;
            gpsBtn.innerHTML = '<i class="fas fa-check"></i> تم تحديد موقعك';
            const { latitude, longitude } = pos.coords;
            if (mapInstance) mapInstance.setView([latitude, longitude], 15);
            setPin(latitude, longitude);
          }, () => {
            gpsBtn.disabled = false;
            gpsBtn.innerHTML = '<i class="fas fa-location-crosshairs"></i> إعادة المحاولة';
            showError('تعذر الوصول للـ GPS — اضغط على الخريطة أو اضغط التالي.');
          }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 });
        });
      }
    } catch {
      if (readout) readout.textContent = 'يمكنك المتابعة بالضغط على التالي.';
    }
  }, 80);
}

function validateCurrent(q) {
  if (q.type === 'single' || q.type === 'sjt') {
    if (q.required && !answers[q.id]) return { msg: t('err_pick_one'), targetEl: elInputArea };
  } else if (q.type === 'multi') {
    const val = Array.isArray(answers[q.id]) ? answers[q.id] : [];
    if (q.required && val.length === 0) return { msg: t('err_pick_multi'), targetEl: elInputArea };
  } else if (q.type === 'bars') {
    const skills = q.skillsSlice || skillsFor(answers);
    const missing = skills.find(s => answers.skills?.[s.code] === undefined);
    if (missing) {
      const rowEl = elInputArea.querySelector(`[data-skill-code="${missing.code}"]`);
      return { msg: `${t('err_fill')} ${L(missing.label)}`, targetEl: rowEl || elInputArea };
    }
  } else if (q.type === 'likert') {
    const missing = INTEGRITY.find(i => !answers[i.key]);
    if (missing) {
      const rowEl = elInputArea.querySelector(`[data-likert-key="${missing.key}"]`);
      return { msg: t('err_pick_one'), targetEl: rowEl || elInputArea };
    }
  } else if (q.type === 'schedule') {
    if (!Array.isArray(answers.schedule) || answers.schedule.length === 0) return { msg: t('err_pick_multi'), targetEl: elInputArea };
  } else if (q.type === 'rjp_consents') {
    if (!Array.isArray(answers.consents) || answers.consents.length < 5) return { msg: t('err_pick_multi'), targetEl: elInputArea };
  } else if (q.type === 'group') {
    if (q.id === 'coverage_zones_1' && zonesCount(answers) === 0 && answers.ko_area !== 'لا') {
      return { msg: t('err_pick_multi'), targetEl: elInputArea };
    }
    for (const f of q.fields) {
      if (f.when && !f.when(answers)) continue;
      const v = answers[f.key];
      const isArr = Array.isArray(v);
      const empty = isArr ? v.length === 0 : !String(v || '').trim();
      const fieldEl = elInputArea.querySelector(`[data-field-key="${f.key}"]`);
      if (f.required && empty) return { msg: `${t('err_fill')} ${L(f.label)}`, targetEl: fieldEl };
      if (!empty && f.minLen && String(v).trim().length < f.minLen) return { msg: `${L(f.label)} — short`, targetEl: fieldEl };
      if (!empty && f.pattern && !f.pattern.test(String(v).replace(/\s+/g, ''))) return { msg: f.patternMsg || L(f.label), targetEl: fieldEl };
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
    showError(err.msg, err.targetEl);
    return;
  }
  clearError();

  if (q.id === 'eligibility_2' && answers.track === 'A' && answers.ko_license === 'لا') {
    answers.track = 'B';
    answers.track_switched = 'yes';
  }

  if (q.id === 'eligibility_1' || q.id === 'eligibility_2') {
    const koReason = knockout(answers);
    if (koReason) {
      showKnockoutScreen(koReason);
      scrollPageTop();
      return;
    }
  }

  currentIndex += 1;
  saveDraft();
  renderCurrentQuestion();
  scrollPageTop();
}

function showKnockoutScreen(reason) {
  elCard.innerHTML = `
    <div class="po-ko-box">
      <div class="po-ko-icon"><i class="fas fa-circle-xmark"></i></div>
      <h2>لم تتوفر الشروط الأساسية حالياً</h2>
      <p><strong>السبب:</strong> ${reason}</p>
      <p>يمكنك العودة لتعديل إجابتك إذا أخطأت بالضغط، أو التقديم مرة أخرى عند استيفاء الشرط.</p>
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
    scrollPageTop();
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
  elNextLabel.textContent = t('sending_btn');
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
    if (idEl) idEl.textContent = `${t('ref_prefix')} ${data.saved}`;
  } catch {
    elNextBtn.disabled = false;
    elNextLabel.textContent = t('submit_btn');
    showError(t('err_send'));
    return;
  }

  clearDraft();
  setBgSlide(3);
  elStage.hidden = true;
  elStepper.hidden = true;
  elTopBar.style.width = '100%';
  elDone.hidden = false;
  elNextBtn.disabled = false;
  scrollPageTop();
}

function init() {
  document.querySelectorAll('#poLangSwitcher .po-lang-btn').forEach(btn => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });
  applyLanguage(currentLang);

  const draft = loadDraft();
  if (draft) {
    $('poResumeBanner').hidden = false;
    $('poResumeBtn').addEventListener('click', () => {
      answers = draft.answers || {};
      currentIndex = Math.max(0, Number(draft.currentIndex) || 0);
      elIntro.hidden = true;
      elStage.hidden = false;
      renderCurrentQuestion();
      scrollPageTop();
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
    scrollPageTop();
  });

  elBackBtn.addEventListener('click', goBack);
  elForm.addEventListener('submit', e => {
    e.preventDefault();
    goNext();
  });

  // Strict Next-only: block Enter from advancing accidentally
  elForm.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.type !== 'submit') {
      e.preventDefault();
    }
  });
}

init();
