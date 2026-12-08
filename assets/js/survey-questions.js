const question = (id, title, options, extra = {}) => ({
  id, title, options: Object.entries(options), ...extra,
});

export const bank = {
  area: question('area', 'غالبًا هتحتاج الزيارة في أنهي منطقة؟', {
    zayed_compound: 'الشيخ زايد، جوّه كمبوند', zayed_district: 'الشيخ زايد، في حي سكني',
    october_compound: '٦ أكتوبر، جوّه كمبوند', october_district: '٦ أكتوبر، في حي سكني',
    other: 'منطقة تانية',
  }),
  role: question('role', 'لو حد عندكم احتاج زيارة، إيه دورك في الحجز؟', {
    self: 'هحجز لنفسي', family: 'هحجز لحد من أهلي', shared: 'بشارك في الاختيار', no: 'حد تاني بيتولى الحجز',
  }),
  experience: question('experience', 'إيه أقرب وصف لتجربتك مع التمريض في البيت؟', {
    recurring: 'طلبناه أكتر من مرة', once: 'طلبناه مرة واحدة', looking: 'بدور عليه لأول مرة',
    never: 'ما طلبناهوش قبل كده ومفيش احتياج حالي', emergency: 'عندي حالة طارئة دلوقتي',
  }),
  service: question('service', 'إيه نوع الزيارة اللي احتجتها أو بتدور عليها؟', {
    wound: 'غيار جرح أو متابعة بعد عملية', injection: 'حقنة أو محلول بوصفة',
    elderly: 'رعاية أو متابعة لكبير سن', monitoring: 'قياسات ومتابعة دورية', other: 'خدمة تانية أو لسه مش محدد',
  }),
  source: question('source', 'آخر مرة، وصلت لمقدم الخدمة إزاي؟', {
    doctor: 'ترشيح طبيب أو مستشفى', personal: 'ترشيح من حد أعرفه', search: 'بحث على الإنترنت',
    social: 'جروب أو صفحة على السوشيال ميديا', pharmacy: 'صيدلية', other: 'طريقة تانية',
  }),
  barrier: question('barrier', 'إيه أكتر حاجة ممكن تخليك تتردد قبل الحجز؟', {
    trust: 'مش عارف مين هييجي البيت', cost: 'التكلفة مش واضحة', time: 'مش عارف هيوصل إمتى',
    support: 'مش ضامن ألاقي حد لو حصلت مشكلة', none: 'مفيش حاجة من دول',
  }),
  trust: question('trust', 'إيه الحاجات اللي تطمّنك قبل أول زيارة؟', {
    license: 'أشوف مؤهلات وترخيص مقدم الخدمة', doctor: 'ترشيح من طبيب أعرفه', ratings: 'أقرأ تجارب ناس حجزت قبل كده',
    identity: 'أعرف الاسم وأشوف الصورة قبل الزيارة', id: 'أشوف كارنيه التعريف عند الوصول',
    support: 'أقدر أكلم الشركة لو حصلت مشكلة',
  }, { max: 2, hint: 'اختار حاجة أو اتنين.' }),
  channel: question('channel', 'لو هتحجز، تحب تبدأ منين؟', {
    whatsapp: 'رسالة واتساب لموظف', phone: 'مكالمة تليفون', website: 'الموقع', app: 'تطبيق', no: 'مفيش طريقة معينة',
  }),
  supplies: question('supplies', 'لو الزيارة محتاجة مستلزمات، تحب تتصرف فيها إزاي؟', {
    included: 'تيجي مع الزيارة بسعر شامل', optional: 'أختار أضيفها وقت الحجز', own: 'أشتريها بنفسي',
    pharmacy: 'تتجهز من صيدلية قريبة', no: 'على حسب الزيارة',
  }),
  continuity: question('continuity', 'لو الزيارة هتتكرر، إيه اللي يفرق معاك أكتر؟', {
    same: 'يجي نفس الممرض في كل مرة', time: 'ألاقي ميعاد يناسبني حتى لو الشخص اتغيّر',
    followup: 'حد يتابع معانا بعد كل زيارة', no: 'مفيش تفضيل معين',
  }),
  tradeoff: question('tradeoff', 'لو نفس الزيارة متاحة بالطريقتين، تختار أنهي واحدة؟', {
    own: 'سعر الزيارة أقل وأنا بجهّز المستلزمات', included: 'سعر الزيارة أعلى والمستلزمات متوفرة',
    neither: 'ولا واحدة من الاتنين',
  }, { hint: 'نفس موعد الزيارة ونفس مستوى الخدمة في الاختيارين.' }),
  payer: question('payer', 'كنت بتدفع تمن الزيارة أو عارف اتدفعت بكام؟', {
    paid: 'أنا اللي دفعت', know: 'حد تاني دفع وأنا عارف السعر', no: 'مش عارف السعر',
  }),
  amount: question('amount', 'آخر زيارة اتدفعت بكام تقريبًا؟', {}, {
    amount: true, hint: 'اكتب تكلفة الزيارة الواحدة بالجنيه المصري، أو عدّي السؤال لو مش فاكر.',
  }),
  bundle: question('bundle', 'المبلغ ده كان شامل إيه؟', {
    both: 'الانتقال والمستلزمات', transport: 'الانتقال بس', supplies: 'المستلزمات بس',
    service: 'أجر الزيارة بس', unknown: 'مش فاكر',
  }),
  booking: question('booking', 'قبل ما تأكد الحجز، إيه أهم حاجة تحب تعرفها؟', {
    cost: 'التكلفة كاملة', time: 'ميعاد الوصول', provider: 'مين هييجي وخبرته إيه',
    supplies: 'إيه المطلوب مني أجهزه', changes: 'إزاي أغيّر أو ألغي الميعاد',
  }),
};

export function route(answers, arm) {
  const ids = ['area', 'role', 'experience'];
  if (answers.experience === 'emergency') return ids;
  const experienced = ['once', 'recurring'].includes(answers.experience);
  if (answers.experience !== 'never') ids.push('service');
  ids.push(experienced ? 'source' : 'barrier', 'trust', 'channel');
  ids.push(arm === 0 ? 'supplies' : 'continuity');
  if (experienced && arm === 0) {
    ids.push('payer');
    if (['paid', 'know'].includes(answers.payer)) ids.push('amount');
    if (ids.includes('amount') && answers.amount) ids.push('bundle');
  } else {
    ids.push(arm === 0 ? 'tradeoff' : 'booking');
  }
  return ids;
}
