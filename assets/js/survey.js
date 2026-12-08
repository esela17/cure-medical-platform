import { bank, hadNeed, isEmergency, orderedOptions, route as surveyRoute, surveyRevision } from './survey-v2.js?v=3';
import { normalizePhone, validPhone } from './survey-contact.js?v=2';

const copy = {
  en: {
    title: 'Home Nursing Survey | CURE', home: 'CURE homepage', website: 'Back to website',
    language: 'Survey language', survey: 'Survey', progress: 'Survey progress', privacy: 'Privacy policy',
    headline: 'Tell us about your experience',
    intro: 'Tell us what you’d look for in a home nursing visit for yourself or someone in your family.',
    meta: 'About 3–4 minutes · No name or phone number needed',
    welcome: 'Share your thoughts',
    story: 'CURE started when our founder, Eslam Hamada, struggled to find reliable home nursing for his grandmother, who lived with chronic illnesses. That experience inspired us to make care at home easier to access by connecting families with trusted medical services and supporting healthcare professionals with AI tools like NUR AI.',
    welcomeHint: 'We’ll use your answers to understand what people need and improve CURE’s services. Taking part is optional.',
    step: (number, total) => `Question ${number} of ${total}`, lastStep: 'Final step',
    emergency: 'If this is an emergency, call emergency services now',
    emergencyHint: 'This is a feedback survey. If you need urgent help, contact emergency services directly.',
    review: 'Ready to send your answers?', reviewHint: 'You can go back and change your answers before sending them.',
    back: 'Previous question', start: 'Start survey', next: 'Next', skip: 'Next or skip',
    submit: 'Send answers', sending: 'Sending your answers…',
    chooseOne: 'Choose an answer to continue.',
    multi: 'Choose all that apply.', optional: 'Optional. You can skip this question.',
    example: 'Imagine a non-emergency home visit for a simple wound dressing. These are hypothetical prices for the survey.',
    hypothetical: 'This is a hypothetical offer for the survey.',
    privateHint: 'Please leave out names, contact details and medical information.',
    specify: 'Please specify (optional)', comment: 'Your suggestion (optional)',
    failed: 'We couldn’t confirm that your answers arrived. They’re still here. Try sending them again.',
    thanks: 'Thanks for your time',
    thanksHint: 'We received your answers. They’ll help us understand what matters to you in a home nursing visit.',
    helpQuestion: 'Would you like to help us?', helpHint: 'Your survey answers have been saved. You can also leave your number so we can follow up.',
    yes: 'Yes', no: 'No', backHelp: 'Back', contactTitle: 'Leave your contact details',
    contactHint: 'We’ll use your details to follow up on your offer to help or your interest in work or training.',
    contactName: 'Name (optional)', contactPhone: 'Phone number', contactWork: 'Would you like to work with us or be considered for training?',
    contactSend: 'Send', contactSending: 'Sending…', invalidPhone: 'Enter a valid Egyptian mobile or landline number.',
    contactFailed: 'We couldn’t confirm that your contact details arrived. Please try again.',
    contactThanks: 'Thanks for offering to help', contactSaved: 'We received your contact details.',
  },
  ar: {
    title: 'استبيان التمريض المنزلي | CURE', home: 'كيور، الصفحة الرئيسية', website: 'الرجوع للموقع',
    language: 'لغة الاستبيان', survey: 'الاستبيان', progress: 'تقدّم الاستبيان', privacy: 'سياسة الخصوصية',
    headline: 'شاركنا تجربتك مع التمريض المنزلي',
    intro: 'احكيلنا عن اختياراتك لو احتجت زيارة تمريض في البيت، ليك أو لحد من أهلك.',
    meta: 'حوالي ٣–٤ دقايق · من غير اسم أو رقم موبايل',
    welcome: 'شاركنا رأيك',
    story: 'كيور بدأت من تجربة شخصية. جدة مؤسس كيور، إسلام حمادة، كانت بتعاني من أمراض مزمنة، وكان صعب عليه يلاقي لها تمريض منزلي يثق فيه. التجربة دي خلّتنا نشتغل على تسهيل الوصول للرعاية في البيت، بربط الأسر بخدمات طبية موثوقة ودعم المتخصصين بأدوات ذكاء اصطناعي زي NUR AI.',
    welcomeHint: 'بنستخدم الإجابات لفهم احتياجات الناس وتطوير خدمات كيور. المشاركة اختيارية.',
    step: (number, total) => `السؤال ${number} من ${total}`, lastStep: 'آخر خطوة',
    emergency: 'لو دي حالة طارئة، اتصل بالطوارئ فورًا',
    emergencyHint: 'الاستبيان لجمع الآراء. لو في حالة طارئة دلوقتي، اطلب المساعدة فورًا.',
    review: 'جاهز تبعت إجاباتك؟', reviewHint: 'تقدر ترجع تعدّل إجاباتك قبل الإرسال.',
    back: 'السؤال اللي فات', start: 'ابدأ الاستبيان', next: 'التالي', skip: 'التالي أو تخطّي',
    submit: 'إرسال الإجابات', sending: 'بنرسل إجاباتك…',
    chooseOne: 'اختار إجابة عشان تكمل.',
    multi: 'اختار كل الإجابات المناسبة ليك.', optional: 'السؤال اختياري وتقدر تعدّيه.',
    example: 'تخيّل زيارة تمريض منزلي غير طارئة لغيار جرح بسيط. الأسعار افتراضية للبحث.',
    hypothetical: 'ده عرض افتراضي لأغراض الاستبيان.',
    privateHint: 'من فضلك بلاش تكتب أسماء أو أرقام تليفون أو معلومات طبية.',
    specify: 'اكتب التفاصيل لو تحب', comment: 'اقتراحك (اختياري)',
    failed: 'ما قدرناش نأكد وصول إجاباتك. إجاباتك لسه موجودة هنا، جرّب الإرسال تاني.',
    thanks: 'شكرًا على وقتك',
    thanksHint: 'إجاباتك وصلت وهتساعدنا نفهم إيه اللي يهمك في زيارة التمريض في البيت.',
    helpQuestion: 'هل تريد مساعدتنا؟', helpHint: 'إجاباتك اتحفظت. لو حابب تساعدنا أكتر، سيب رقمك عشان نقدر نتواصل معاك.',
    yes: 'نعم', no: 'لا', backHelp: 'رجوع', contactTitle: 'سيب لنا بيانات التواصل',
    contactHint: 'هنستخدم بياناتك للتواصل بخصوص مساعدتك أو اهتمامك بفرصة عمل أو تدريب.',
    contactName: 'الاسم (اختياري)', contactPhone: 'رقم الهاتف', contactWork: 'هل تريد العمل معنا أو الحصول على فرصة تدريب؟',
    contactSend: 'إرسال', contactSending: 'جاري الإرسال…', invalidPhone: 'اكتب رقم موبايل أو تليفون أرضي مصري صحيح.',
    contactFailed: 'ما قدرناش نأكد وصول بيانات التواصل. جرّب الإرسال تاني.',
    contactThanks: 'شكرًا إنك حابب تساعدنا', contactSaved: 'بيانات التواصل وصلت.',
  },
};

const nodes = Object.fromEntries(
  ['progress', 'step', 'bar', 'question', 'story', 'hint', 'choices', 'feedback', 'back', 'next', 'survey-form',
    'help-choice', 'help-no', 'help-yes', 'help-form', 'help-back', 'help-send', 'help-feedback']
    .map(id => [id, document.getElementById(id)]),
);
const form = nodes['survey-form'];
const contactForm = nodes['help-form'];
const languages = document.getElementById('survey-languages');
const format = { en: new Intl.NumberFormat('en'), ar: new Intl.NumberFormat('ar-EG') };
const draftKey = 'cure-survey-state';
const savedState = readSurveyState();
const arm = savedState?.arm ?? crypto.getRandomValues(new Uint16Array(1))[0];
const answers = savedState?.answers ?? {};
const details = savedState?.details ?? {};
const exposed = new Set(savedState?.exposed ?? []);
const currentRoute = () => surveyRoute(answers, arm, surveyRevision);
let index = savedState ? Math.min(savedState.index, currentRoute().length) : -1;
let language = savedState?.language ?? 'en';
let attempt = savedState?.attempt;
let startedAt = savedState?.startedAt;
let feedbackKey;
let afterSurvey;
let contactFeedback;
let contactAttempt;

function readSurveyState() {
  try {
    const state = JSON.parse(localStorage.getItem(draftKey));
    if (state?.revision === surveyRevision && Number.isInteger(state.index) && state.index >= 0 &&
        Number.isInteger(state.arm) && state.arm >= 0 && state.arm <= 65535 &&
        ['ar', 'en'].includes(state.language) && state.answers && state.details &&
        Array.isArray(state.exposed) && Number.isFinite(Date.parse(state.startedAt)) &&
        Date.now() - state.updatedAt < 24 * 60 * 60 * 1000) return state;
    localStorage.removeItem(draftKey);
  } catch {
    // Browsers can block access to local storage.
  }
}

function renderAfterSurvey() {
  const text = copy[language];
  const screens = {
    invite: [text.helpQuestion, text.helpHint],
    contact: [text.contactTitle, text.contactHint],
    saved: [text.contactThanks, text.contactSaved],
    done: [text.thanks, text.thanksHint],
  };
  [nodes.question.textContent, nodes.hint.textContent] = screens[afterSurvey];
  nodes['help-choice'].hidden = afterSurvey !== 'invite';
  contactForm.hidden = afterSurvey !== 'contact';
  nodes.story.hidden = afterSurvey !== 'invite';
  nodes['help-feedback'].textContent = text[contactFeedback] ?? '';
  nodes['help-send'].textContent = nodes['help-send'].disabled ? text.contactSending : text.contactSend;
}

function showAfterSurvey(screen) {
  afterSurvey = screen;
  renderAfterSurvey();
  nodes.question.focus();
}

function updateCopy(path, item) {
  const text = copy[language];
  if (afterSurvey) {
    renderAfterSurvey();
    return;
  }
  const emergency = isEmergency(answers);
  const review = index === path.length;
  const arabic = language === 'ar';
  const title = item?.pastTitle && hadNeed(answers) ? item.pastTitle[arabic ? 0 : 1]
    : arabic ? item?.title : item?.english;
  nodes.feedback.textContent = text[feedbackKey] ?? '';
  nodes.step.textContent = review ? text.lastStep
    : text.step(format[language].format(index + 1), format[language].format(path.length));
  nodes.question.textContent = emergency ? text.emergency
    : title ?? (review ? text.review : text.welcome);
  nodes.hint.textContent = emergency ? text.emergencyHint
    : item ? (item.offer ? item.offer[arabic ? 0 : 1] + ' ' + text.hypothetical
      : item.example ? text.example : item.text ? text.privateHint : item.optional ? text.optional
      : item.max ? text.multi : '')
      : (review ? text.reviewHint : text.welcomeHint);
  nodes.next.textContent = nodes.next.disabled ? text.sending : review ? text.submit : index < 0 ? text.start
    : item?.optional ? text.skip : text.next;
  for (const label of nodes.choices.querySelectorAll('.survey-choice')) {
    const value = label.firstElementChild.value;
    label.querySelector('.survey-option-text').textContent = item.options.find(([key]) => key === value)[arabic ? 1 : 2];
  }
  const followup = nodes.choices.querySelector('.survey-followup');
  if (followup) followup.querySelector('span').textContent = item.text ? text.comment : text.specify;
}

function setLanguage(nextLanguage) {
  language = nextLanguage;
  const text = copy[language];
  document.documentElement.lang = language === 'ar' ? 'ar-EG' : 'en';
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.title = text.title;
  for (const node of document.querySelectorAll('[data-copy]')) node.textContent = text[node.dataset.copy];
  for (const node of document.querySelectorAll('[data-label]')) node.setAttribute('aria-label', text[node.dataset.label]);
  for (const button of languages.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  const path = currentRoute();
  updateCopy(path, bank[path[index]]);
  saveSurveyState();
}

function render(focus = true) {
  const path = currentRoute();
  const item = bank[path[index]];
  const emergency = isEmergency(answers);
  const totalQuestions = path.length;
  const currentIndex = index + 1; // 1-based for display
  const remaining = totalQuestions - currentIndex;

  document.querySelector('.survey-layout').toggleAttribute('data-started', index >= 0);
  nodes.story.hidden = true;
  feedbackKey = undefined;
  nodes.choices.replaceChildren();
  nodes.choices.classList.toggle('survey-uniform-options', item?.id === 'U01');
  nodes.progress.hidden = index < 0 || emergency;
  nodes.back.hidden = index <= 0;
  nodes.next.hidden = emergency;
  nodes.bar.max = totalQuestions;
  nodes.bar.value = index >= 0 ? index : 0;

  // Update progress text
  const progressText = document.getElementById('step');
  if (index >= 0 && !emergency) {
    progressText.textContent = `${copy[language].step(format[language].format(currentIndex), format[language].format(totalQuestions))} (${remaining} ${remaining === 1 ? 'سؤال تاني' : 'أسئلة تانية'} ${copy[language].skip || 'التالي'})`;
  } else {
    progressText.textContent = '';
  }

  if (item && !emergency) {
    exposed.add(item.id);
    if (!item.text) {
      for (const [value] of orderedOptions(item, arm)) {
        const label = document.createElement('label');
        label.className = 'survey-choice';
        const input = document.createElement('input');
        input.type = item.max ? 'checkbox' : 'radio';
        input.name = 'choice';
        input.value = value;
        input.checked = item.max ? (answers[item.id] ?? []).includes(value) : answers[item.id] === value;
        const caption = document.createElement('span');
        caption.className = 'survey-option-text';
        label.append(input);
        if (item.id === 'U01' && value !== '3') {
          const preview = document.createElement('span');
          preview.className = 'survey-uniform-preview';
          preview.setAttribute('aria-hidden', 'true');
          const photo = document.createElement('img');
          photo.src = 'assets/images/cure-nurse-supplies.jpg';
          photo.alt = '';
          preview.append(photo);
          if (value === '1') {
            const logo = document.createElement('span');
            logo.className = 'survey-uniform-logo';
            logo.textContent = 'CURE';
            preview.append(logo);
          }
          label.classList.add('survey-uniform-choice');
          label.append(preview);
        }
        label.append(caption);
        nodes.choices.append(label);
      }
    }
    if (item.text || item.other) {
      const label = document.createElement('label');
      label.className = 'survey-followup';
      const input = document.createElement(item.text ? 'textarea' : 'input');
      input.name = item.text ? 'choice' : 'detail';
      input.maxLength = item.text ? 1000 : 160;
      input.dir = 'auto';
      input.value = (item.text ? answers[item.id] : details[item.id]) ?? '';
      label.append(document.createElement('span'), input);
      nodes.choices.append(label);
      label.hidden = !item.text && ![answers[item.id]].flat().includes(item.other);
    }
  }
  updateCopy(path, item);
  saveSurveyState();
  if (focus) nodes.question.focus();
}

nodes.back.addEventListener('click', () => {
  if (isEmergency(answers)) {
    // Emergency detected - show CTA to seek help, preserve all answers
    showEmergencyCTA();
    return;
  } else {
    index--;
  }
  render();
});

function showEmergencyCTA() {
  nodes.question.textContent = copy[language].emergency;
  nodes.hint.textContent = copy[language].emergencyHint;
  nodes.back.hidden = true;
  nodes.next.hidden = true;
  nodes.choices.hidden = true;
  // Show emergency resources
  const emergencyDiv = document.createElement('div');
  emergencyDiv.innerHTML = `
    <p>${copy[language].emergency}</p>
    <p>${copy[language].emergencyHint}</p>
    <p>If you need immediate help, call emergency services or go to the nearest hospital.</p>
  `;
  nodes.choices.parentNode.appendChild(emergencyDiv);
}

nodes.choices.addEventListener('change', event => {
  const item = bank[currentRoute()[index]];
  if (!item || event.target.name !== 'choice') return;
  const inputs = [...nodes.choices.querySelectorAll('.survey-choice input')];
  if (event.target.checked && item.exclusive) {
    const exclusive = item.exclusive.includes(event.target.value);
    for (const input of inputs) {
      if (input !== event.target && (exclusive || item.exclusive.includes(input.value))) input.checked = false;
    }
  }
  const followup = nodes.choices.querySelector('.survey-followup');
  if (followup && item.other) followup.hidden = !inputs.some(input => input.checked && input.value === item.other);
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  const path = currentRoute();
  const item = bank[path[index]];
  if (index < 0) {
    startedAt = new Date().toISOString();
  } else if (item) {
    const choices = new FormData(form).getAll('choice');
    if (!item.optional && choices.length === 0) {
      feedbackKey = 'chooseOne';
      updateCopy(path, item);
      return;
    }
    answers[item.id] = item.max ? choices : (choices[0] ?? '').trim();
    if (item.other && choices.includes(item.other)) {
      const detail = new FormData(form).get('detail')?.trim();
      if (detail) details[item.id] = detail;
      else delete details[item.id];
    } else {
      delete details[item.id];
    }
    const nextPath = currentRoute();
    for (const id of Object.keys(answers)) {
      if (!nextPath.includes(id)) {
        delete answers[id];
        delete details[id];
      }
    }
    if (isEmergency(answers)) {
      render();
      return;
    }
  } else {
    await submitAnswers(path);
    return;
  }
  index++;
  render();
});

function saveSurveyState() {
  if (index < 0 || afterSurvey || isEmergency(answers)) return;
  try {
    localStorage.setItem(draftKey, JSON.stringify({
      revision: surveyRevision, updatedAt: Date.now(), index, language, arm, answers,
      details, exposed: [...exposed], startedAt, attempt,
    }));
  } catch {
    // The survey remains usable when local storage is unavailable.
  }
}

async function submitAnswers(path) {
  if (nodes.next.disabled) return;
  const payload = {
    version: 'cure-market-2',
    revision: surveyRevision,
    arm,
    language,
    startedAt,
    path,
    exposed: [...exposed],
    answers: Object.fromEntries(path.map(id => [id, answers[id] ?? ''])),
    details,
  };
  const fingerprint = JSON.stringify([payload.answers, details]);
  if (attempt?.fingerprint !== fingerprint) attempt = { fingerprint, id: crypto.randomUUID(), language };
  saveSurveyState();
  nodes.next.disabled = nodes.back.disabled = true;
  feedbackKey = undefined;
  updateCopy(path);
  try {
    const response = await fetch('/api/survey', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, id: attempt.id, language: attempt.language }),
      signal: AbortSignal.timeout(25000),
    });
    const result = await response.json();
    if (!response.ok || result.saved !== attempt.id) throw new Error('Unconfirmed submission');
    nodes.progress.hidden = true;
    form.hidden = true;
    showAfterSurvey('invite');
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // The submission is confirmed even if local storage is unavailable.
    }
  } catch {
    feedbackKey = 'failed';
  } finally {
    nodes.next.disabled = nodes.back.disabled = false;
    updateCopy(path);
  }
}

nodes['help-yes'].addEventListener('click', () => showAfterSurvey('contact'));
nodes['help-no'].addEventListener('click', () => showAfterSurvey('done'));
nodes['help-back'].addEventListener('click', () => showAfterSurvey('invite'));

contactForm.addEventListener('submit', async event => {
  event.preventDefault();
  const send = nodes['help-send'];
  if (send.disabled) return;
  const fields = new FormData(contactForm);
  const phone = normalizePhone(fields.get('phone') ?? '');
  if (!validPhone(phone)) {
    contactFeedback = 'invalidPhone';
    renderAfterSurvey();
    document.getElementById('help-phone').focus();
    return;
  }
  const values = { name: (fields.get('name') ?? '').trim(), phone, opportunity: fields.get('opportunity') };
  const fingerprint = JSON.stringify(values);
  if (contactAttempt?.fingerprint !== fingerprint) contactAttempt = { fingerprint, id: crypto.randomUUID() };
  send.disabled = nodes['help-back'].disabled = true;
  contactFeedback = undefined;
  renderAfterSurvey();
  try {
    const response = await fetch('/api/survey-contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, id: contactAttempt.id, language }),
      signal: AbortSignal.timeout(25000),
    });
    const result = await response.json();
    if (!response.ok || result.saved !== contactAttempt.id) throw new Error('Unconfirmed contact submission');
    contactForm.reset();
    showAfterSurvey('saved');
  } catch {
    contactFeedback = 'contactFailed';
  } finally {
    send.disabled = nodes['help-back'].disabled = false;
    renderAfterSurvey();
  }
});

languages.addEventListener('click', event => {
  const button = event.target.closest('button[data-language]');
  if (button) setLanguage(button.dataset.language);
});
languages.hidden = false;
nodes.next.disabled = false;
setLanguage(language);
render(false);
