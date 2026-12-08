const q = (id, ar, en, arabic, english, settings = {}) => {
  const translated = english.split('|');
  const options = arabic ? arabic.split('|').map((label, index) => [
    String(index + 1), label, translated[index],
  ]) : [];
  return { id, title: ar, english: en, options, ...settings };
};

export const bank = Object.fromEntries([
  q('Q01', 'لو احتجت تمريض منزلي، الخدمة غالبًا هتكون فين؟', 'Where would you most likely need a home nursing visit?',
    'الشيخ زايد|٦ أكتوبر|التجمع|وسط البلد|منطقة أخرى', 'Sheikh Zayed|6th of October City|New Cairo (Tagamoa)|Downtown Cairo|Another area', { other: '5', ordered: true }),
  q('Q02', 'عادةً هتطلب الخدمة لمين؟', 'Who would you usually book the service for?',
    'لنفسي|لحد من أسرتي ساكن معايا أو قريب مني|لحد من أسرتي وأنا بعيد عنه داخل مصر|لحد من أسرتي وأنا خارج مصر|لشخص آخر|مش محدد حاليًا',
    'Myself|A family member who lives with or near me|A family member while I’m elsewhere in Egypt|A family member while I’m outside Egypt|Someone else|I haven’t decided', { max: 5, exclusive: ['6'], fixed: ['6'] }),
  q('Q03', 'آخر مرة احتجتوا فيها تمريض منزلي خلال السنة اللي فاتت، كان نوع الخدمة إيه؟', 'What kind of home nursing did you last need in the past year?',
    'زيارة بسيطة، زي حقنة أو غيار جرح|رعاية بعد عملية أو خروج من المستشفى|زيارات متكررة بسبب احتياج مستمر|رعاية كبار السن لفترات طويلة|محتجناش تمريض منزلي خلال السنة اللي فاتت|احتياج آخر|عندي حالة طارئة دلوقتي',
    'A simple visit, such as an injection or wound dressing|Care after surgery or leaving hospital|Repeat visits for an ongoing need|Long-term care for an older adult|We didn’t need home nursing in the past year|Another need|I’m dealing with an emergency right now',
    { max: 5, exclusive: ['5', '7'], other: '6', fixed: ['5', '6', '7'] }),
  q('Q04', 'خلال آخر سنة، هل طلبتوا تمريض منزلي بالفعل؟', 'Did you try to book home nursing in the past year?',
    'أيوه، والخدمة اتنفذت|أيوه، لكن معرفناش نوفر الخدمة|احتجناها لكن اخترنا حل تاني|محتجناش الخدمة',
    'Yes, and we received the service|Yes, but we couldn’t arrange it|We needed it but chose another solution|We didn’t need it', { ordered: true }),
  q('Q05', 'لما بتحتاجوا تمريض في البيت، مين بيختار الخدمة ومين بيدفع؟', 'Who usually chooses the service and who pays?',
    'أنا بختار وبادفع|أنا بختار وحد تاني بيدفع|حد تاني بيختار وأنا بادفع|بنقرر وبنتحمل التكلفة مع بعض|حسب الظروف|حد تاني بيختار وبيدفع',
    'I choose and pay|I choose and someone else pays|Someone else chooses and I pay|We decide together and share the cost|It depends|Someone else chooses and pays', { fixed: ['5'] }),
  q('Q06', 'لو احتجت ممرض، أول مكان هتدور فيه فين؟', 'If you needed a nurse, where would you look first?',
    'الدكتور|الصيدلية|الأهل والأصدقاء|جوجل|فيسبوك وجروبات المنطقة|شركة تمريض أعرفها|تطبيق خدمات طبية|مكان آخر|مش عارف',
    'My doctor|A pharmacy|Family and friends|Google|Facebook or neighborhood groups|A nursing company I know|A healthcare app|Somewhere else|I don’t know',
    { pastTitle: ['آخر مرة احتجت ممرض، بدأت تدور عليه فين؟', 'Where did you start looking the last time you needed a nurse?'], fixed: ['8', '9'] }),
  q('Q07', 'لو لقيت شركة تمريض مناسبة، إيه أسهل طريقة تحجز بيها؟', 'What would be the easiest way to book with a nursing company you like?',
    'واتساب|مكالمة تليفون|الموقع الإلكتروني|تطبيق الموبايل|أي طريقة سهلة ومتاحة',
    'WhatsApp|A phone call|The website|A mobile app|Whatever is easiest and available', { fixed: ['5'] }),
  q('Q08', 'قبل ما تحجز مع شركة تمريض لأول مرة، إيه الحاجات اللي تطمّنك؟', 'What would reassure you before booking with a nursing company for the first time?',
    'معرفة اسم وصورة ومؤهلات الممرض|ترشيح من دكتور أعرفه|تقييمات وتجارب العملاء|وجود شركة مسؤولة أقدر أرجعلها|معرفة السعر النهائي قبل الحجز|إمكانية اختيار الممرض بنفسي|توصية من شخص أعرفه|حاجة تانية',
    'Knowing the nurse’s name, photo and qualifications|A recommendation from a doctor I know|Customer reviews|A company I can contact if there’s a problem|Knowing the final price before booking|Choosing the nurse myself|A recommendation from someone I know|Something else', { max: 8, other: '8', fixed: ['8'] }),
  q('Q09', 'لو الزيارة محتاجة أدوات ومستلزمات طبية، تفضل إيه؟', 'If the visit requires medical supplies, what would you prefer?',
    'أشتري المستلزمات بنفسي|الممرض يجيبها وأدفع تمنها ورسوم توصيل منفصلة|أدفع سعر شامل الخدمة والمستلزمات|يبقى عندي الاختيار وقت الحجز|حسب نوع الخدمة|مش عارف',
    'Buy the supplies myself|Have the nurse bring them and pay separately for the supplies and delivery|Pay one price for the service and supplies|Choose at the time of booking|It depends on the service|I don’t know', { fixed: ['5', '6'] }),
  q('Q10', 'إيه أكتر حاجة ممكن تخليك تتردد في طلب تمريض منزلي؟', 'What might make you hesitate to book home nursing?',
    'صعوبة إيجاد ممرض مناسب|عدم الثقة في الشخص اللي هيدخل البيت|مستوى الخبرة أو جودة الخدمة|التأخير وعدم الالتزام|السعر أو المصاريف غير المتوقعة|صعوبة توفير المستلزمات|الخصوصية أو طريقة التعامل|صعوبة التواصل مع الشركة|مفيش مشكلة أو قلق محدد|حاجة تانية',
    'Finding a suitable nurse|Trusting the person coming into the home|Experience or quality of care|Delays and missed appointments|Price or unexpected costs|Getting the supplies|Privacy or how I’m treated|Reaching the company|No particular concern|Something else',
    { max: 9, exclusive: ['9'], other: '10', fixed: ['9', '10'], pastTitle: ['إيه أكتر مشكلة واجهتك آخر مرة احتجت تمريض منزلي؟', 'What problems did you face the last time you needed home nursing?'] }),
  q('A01', 'لو حجزت ممرض لحد من أسرتك وأنت مش موجود، إيه اللي تحتاج تعرفه؟', 'If you booked a nurse for a family member while you were away, what would you want to know?',
    'إن الممرض وصل في الموعد|إن الخدمة المطلوبة اتنفذت|ملخص حالة المريض بعد الزيارة|أي مشكلة تحتاج تدخلي|إني أقدر أتواصل مع الممرض أو الشركة',
    'That the nurse arrived on time|That the visit was completed|A summary of how the patient is doing|Any issue that needs my attention|How to contact the nurse or company', { max: 5 }),
  q('A02', 'تحب تتابع الزيارة من بعيد إزاي، بموافقة المريض؟', 'With the patient’s consent, how would you like to get updates?',
    'رسالة واتساب بعد الزيارة|مكالمة من مسؤول بالشركة|تقرير داخل التطبيق|متابعة وقت الحاجة فقط', 'A WhatsApp message after the visit|A call from the company|A report in the app|Updates only when needed'),
  q('A03', 'لو فرد من أسرتك محتاج زيارات مستمرة، إيه النظام الأنسب ليك؟', 'If a family member needed ongoing visits, what would suit you best?',
    'أحجز وأدفع كل زيارة لوحدها|أحدد مجموعة زيارات وأدفع مرة واحدة|اشتراك شهري بزيارات محددة|مسؤول من الشركة ينسق الزيارات معايا|حسب احتياج الحالة',
    'Book and pay per visit|Book a set of visits and pay once|A monthly subscription with a set number of visits|A coordinator from the company helps arrange visits|It depends on their needs', { fixed: ['5'] }),
  q('B01', 'تفضل تختار الممرض بنفسك ولا الشركة تختار لك الأنسب؟', 'How would you prefer to choose a nurse?',
    'أشوف بيانات الممرضين وأختار|الشركة ترشح لي شخص وأنا أوافق|الشركة تختار وترسل الممرض المناسب|لا يفرق معايا',
    'Choose from nurse profiles|Have the company recommend someone for me to approve|Let the company choose and send a suitable nurse|No preference', { fixed: ['4'] }),
  q('B02', 'هل عندك تفضيل بخصوص الشخص اللي هيقدم لك الخدمة؟', 'Do you have a preference for who provides the care?',
    'ممرض|ممرضة|حسب نوع الخدمة|لا يفرق، المهم يكون مناسب ومؤهل', 'A male nurse|A female nurse|It depends on the service|No preference, as long as they’re qualified and suitable', { fixed: ['3', '4'] }),
  q('B03', 'إيه أكتر حاجة تسهّل عليك طلب الخدمة؟', 'What would make booking easiest for you?',
    'أكلم موظف يساعدني في الحجز|أحجز بنفسي في خطوات قليلة|أعيد الطلب بضغطة واحدة|أحدد موعد مسبقًا|أحفظ عنواني وبيانات الحجز للمرة الجاية',
    'Getting help from a staff member|Booking myself in a few steps|Rebooking in one tap|Scheduling in advance|Saving my address and booking details for next time'),
  q('C01', 'لو محتاج زيارة تمريضية غير طارئة النهارده، إيه أقصى وقت مناسب لوصول الممرض؟', 'For a non-emergency visit today, how long could you wait for the nurse?',
    '٣٠ دقيقة|ساعة|ساعتين|٤ ساعات|أي وقت خلال اليوم|أفضل أحجز موعد مسبقًا', '30 minutes|One hour|Two hours|Four hours|Any time today|I’d rather book in advance', { ordered: true }),
  q('C02', 'لو نفس الزيارة ونفس الخبرة والمستلزمات، أنهي اختيار أنسب ليك؟', 'For the same visit, staffing and supplies, which option would you choose?',
    'زيارة عادية خلال ٣ ساعات مقابل ٣٥٠ ج.م|زيارة أسرع خلال ساعة مقابل ٤٥٠ ج.م|ولا واحدة منهم',
    'Standard visit within 3 hours for EGP 350|Faster visit within 1 hour for EGP 450|Neither', { example: true, fixed: ['3'] }),
  q('C03', 'لو الممرض مش هيقدر يوصلك في الموعد، تفضل الشركة تعمل إيه؟', 'If the nurse couldn’t arrive on time, what should the company do?',
    'توفر ممرض بديل مؤهل|تبلغني بالموعد الجديد وأقرر|تلغي الطلب وترجع المبلغ|حسب مدى احتياجي للخدمة',
    'Send a qualified replacement|Tell me the new time and let me decide|Cancel and refund the booking|It depends on how soon I need the visit', { fixed: ['4'] }),
  q('D01', 'لو الدكتور طلب زيارات تمريضية بعد العملية، تفضل تنظمها إزاي؟', 'If your doctor recommended nursing visits after surgery, how would you arrange them?',
    'أحجز كل زيارة وقت ما أحتاجها|أحجز كل الزيارات مرة واحدة|الشركة تنسق الجدول حسب تعليمات الدكتور|أطلب من الشركة تساعدني أفهم الخيارات',
    'Book visits as needed|Book all visits at once|Have the company schedule visits based on the doctor’s instructions|Ask the company to explain my options'),
  q('D02', 'في فترة التعافي، تفضل مين يتابعك؟', 'Who would you prefer to see during recovery?',
    'نفس الممرض في كل الزيارات|فريق صغير ثابت يعرف تفاصيل الحالة|أي ممرض مؤهل ومناسب|لا يفرق معايا',
    'The same nurse for each visit|A small, consistent team familiar with my care|Any suitably qualified nurse|No preference', { fixed: ['4'] }),
  q('D03', 'إيه أكتر إضافة هتريحك أثناء فترة التعافي؟', 'What would help you most during recovery?',
    'توفير المستلزمات المناسبة|تنظيم مواعيد الزيارات|سهولة التواصل مع الشركة عند وجود مشكلة|ملخص الزيارة والتعليمات المصرح بها|متابعة تنفيذ خطة الطبيب',
    'Having the right supplies provided|Help scheduling visits|Being able to contact the company if there’s a problem|A visit summary and instructions I’m authorized to receive|Help following the doctor’s care plan'),
  q('E01', 'في الشهر اللي بيكون فيه احتياج للرعاية، بتحتاج الخدمة كام مرة تقريبًا؟', 'In a month when you need care, how often do you need it?',
    'من زيارة إلى ٣ زيارات|من ٤ إلى ٨ زيارات|من ٩ إلى ١٥ زيارة|زيارات شبه يومية|رعاية لفترات طويلة خلال اليوم|مش ثابت',
    '1–3 visits|4–8 visits|9–15 visits|Almost daily visits|Care for long periods during the day|It varies', { ordered: true }),
  q('E02', 'لو بتطلب زيارات بشكل مستمر، أنهي نظام تفضله؟', 'For ongoing visits, who would you prefer to provide the care?',
    'نفس الممرض قدر الإمكان|فريق صغير ثابت|أي ممرض مؤهل حسب المتاح|لا يفرق', 'The same nurse whenever possible|A small, consistent team|Any qualified nurse who’s available|No preference', { fixed: ['4'] }),
  q('E03', 'إيه نظام الدفع الأنسب ليك؟', 'What payment arrangement would suit you best?',
    'أدفع بعد كل زيارة|أشتري باقة زيارات بخصم|اشتراك شهري بعدد زيارات محدد|أحاسب على عدد ساعات الرعاية|حسب التكلفة والاحتياج',
    'Pay after each visit|Buy a discounted visit package|Pay monthly for a set number of visits|Pay by the hour|It depends on the cost and care needs', { fixed: ['5'] }),
  q('F01', 'قبل النهارده، كنت تعرف إنك تقدر تطلب ممرض مؤهل يوصلك للبيت؟', 'Before today, did you know you could book a qualified nurse to come to your home?',
    'أعرف وكنت ممكن أستخدم الخدمة|أعرف لكن مكنتش بفكر فيها|سمعت عنها لكن معرفش التفاصيل|أول مرة أعرف',
    'Yes, and I would consider it|Yes, but I hadn’t considered it|I’d heard about it but didn’t know the details|This is the first I’ve heard of it', { ordered: true }),
  q('F02', 'لو احتجت تمريض منزلي مستقبلًا، إيه اللي ممكن يشجعك تجرب شركة جديدة؟', 'What would encourage you to try a new home nursing company?',
    'ترشيح دكتور أعرفه|تقييمات ناس من منطقتي|معلومات واضحة عن الممرض والخدمة|حجز سهل من غير تحميل تطبيق|عرض مناسب لأول زيارة|أفضل أتعامل مع شخص أعرفه',
    'A recommendation from a doctor I know|Reviews from people in my area|Clear information about the nurse and the service|Easy booking without downloading an app|A good offer for the first visit|I’d prefer someone I already know', { fixed: ['6'] }),
  q('F04', 'لو فكرت تجرّب التمريض المنزلي لأول مرة، إيه اللي يسهّل عليك البداية؟', 'What would make it easier to try home nursing for the first time?',
    'أعرف إيه الخدمات اللي ينفع تتعمل في البيت|أقدر أسأل عن الخدمة قبل ما أحجز|أقدر أجرب زيارة واحدة من غير التزام بباقة|أقدر أغيّر الميعاد أو ألغي بسهولة|عرض مناسب لأول زيارة|أفضل التعامل مع شخص أعرفه',
    'Knowing which services can be provided at home|Being able to ask about the service before booking|Trying one visit without committing to a package|Being able to change or cancel easily|A good offer for the first visit|I’d prefer someone I already know', { fixed: ['6'] }),
  q('F03', 'لو احتجت زيارة تمريضية في الفترة الجاية، قد إيه ممكن تفكر تستخدم شركة متخصصة؟', 'If you needed a home nursing visit soon, how likely would you be to consider a specialist company?',
    'بالتأكيد هفكر فيها|غالبًا هفكر فيها|ممكن حسب الظروف|غالبًا مش هستخدمها|مش عارف',
    'Definitely would consider it|Probably would consider it|It depends|Probably wouldn’t use it|I don’t know', { ordered: true }),
  q('U01', 'أنهي مظهر يخليك ترتاح أكتر لاستقبال الممرض في بيتك؟', 'Which uniform would make you feel more comfortable welcoming a nurse into your home?',
    'زي طبي عليه شعار كيور|زي طبي بدون شعار|لا يفرق', 'Scrubs with the CURE logo|Scrubs without a logo|No preference', { fixed: ['3'] }),
  q('U02', 'أنهي لون تفضل تشوفه على الزي الطبي؟', 'Which scrub color would you prefer?',
    'كحلي|تركواز|أزرق فاتح|أبيض|لا يفرق', 'Navy|Turquoise|Light blue|White|No preference', { fixed: ['5'] }),
  q('U03', 'إيه شكل حقيبة الأدوات اللي تفضله؟', 'What kind of equipment bag would you prefer?',
    'حقيبة طبية موحدة بشعار الشركة|حقيبة طبية منظمة بدون شعار|المهم تكون نظيفة ومناسبة، الشكل مش فارق',
    'A standard medical bag with the company logo|An organized medical bag without a logo|Any clean and suitable bag', { fixed: ['3'] }),
  q('U04', 'لو نفس الزيارة ونفس الخبرة والمستلزمات، هل ممكن تدفع أكتر عشان الممرض يلبس يونيفورم موحّد عليه شعار كيور؟',
    'For the same visit, nurse qualifications and supplies, would you pay more for a CURE-branded uniform?',
    'زيارة بزي طبي بدون شعار مقابل ٣٥٠ ج.م|نفس الزيارة بزي موحّد عليه شعار كيور مقابل ٤٥٠ ج.م|ولا واحدة منهم',
    'EGP 350 with unbranded medical scrubs|EGP 450 for the same visit with a CURE-branded uniform|Neither', { example: true, fixed: ['3'] }),
  q('X01', 'لو نفس الزيارة ونفس الميعاد والمستلزمات، تختار أنهي ممرض؟ الاتنين مرخصين ومؤهلين للخدمة.',
    'For the same visit, appointment time and supplies, which nurse would you choose? Both are licensed and qualified for the visit.',
    'ممرض عنده خبرة ٣ سنين في نفس النوع من الزيارات مقابل ٣٥٠ ج.م|ممرض عنده خبرة ٨ سنين في نفس النوع من الزيارات مقابل ٤٥٠ ج.م|ولا واحدة منهم',
    'A nurse with 3 years of experience in this type of visit for EGP 350|A nurse with 8 years of experience in this type of visit for EGP 450|Neither',
    { example: true, fixed: ['3'] }),
  q('M01', 'لو محتاج زيارة لغيار جرح بسيط، أنهي اختيار هتختاره؟', 'For a simple wound dressing visit, which option would you choose?',
    'زيارة بـ٣٥٠ ج.م وأنا أوفر المستلزمات|نفس الزيارة بـ٤٣٠ ج.م والممرض يجيب المستلزمات|ولا واحدة منهم',
    'EGP 350 for a visit, with supplies I provide|EGP 430 for the same visit, with supplies the nurse brings|Neither', { example: true, fixed: ['3'] }),
  q('M02', 'لو الشركة هتوفر الأدوات، تحب تشوف السعر إزاي؟', 'If the company supplied the equipment, how would you want to see the price?',
    'سعر نهائي شامل كل حاجة|سعر الزيارة وسعر كل مستلزم منفصل|إجمالي السعر مع إمكانية مشاهدة التفاصيل',
    'One total price|Separate prices for the visit and each supply item|A total price with a breakdown available'),
  q('M03', 'لو عندك روشتة أو قائمة مستلزمات، تحب الشركة تنسق توفيرها من صيدلية مرخصة؟', 'Would you want the company to coordinate supplies with a licensed pharmacy if you had a prescription or supply list?',
    'أيوه، لو هتوفر الوقت|أيوه، لو التكلفة مناسبة|أفضل أتعامل مع الصيدلية بنفسي|حسب نوع الخدمة',
    'Yes, if it saves time|Yes, if it’s affordable|I’d rather deal with the pharmacy myself|It depends on the service', { fixed: ['4'] }),
  q('W01', 'أول ما تدخل موقع شركة تمريض منزلي، إيه المعلومات اللي هتدور عليها؟', 'What information would you look for on a home nursing website?',
    'الأسعار|الخدمات المتاحة|المناطق المغطاة|بيانات ومؤهلات الممرضين|تقييمات العملاء|الحجز والتواصل|سرعة الوصول المتوقعة',
    'Prices|Services|Coverage areas|Nurse profiles and qualifications|Reviews|Booking and contact options|Estimated arrival times', { max: 7 }),
  q('W02', 'لو أول مرة تحجز، أنهي طريقة تفضلها؟', 'How would you prefer to book for the first time?',
    'أحجز من غير حساب|أسجل برقم التليفون|أنزل التطبيق وأسجل|أكلم موظف يحجز لي|لا يفرق',
    'Book without an account|Register with a phone number|Download the app and sign up|Ask a staff member to book for me|No preference', { fixed: ['5'] }),
  q('W03', 'تفضل الموقع والتطبيق يكونوا بأي لغة؟', 'What language would you prefer for the website and app?',
    'عربي|إنجليزي|اللغتين مع إمكانية التبديل', 'Arabic|English|Both, with a language switch', { ordered: true }),
  q('WA01', 'لما تبعت رسالة لشركة تمريض، تفضل إيه؟', 'When you message a nursing company, how would you prefer to get help?',
    'موظف يرد عليا|مساعد آلي يخلص الحجز بسرعة|مساعد آلي مع إمكانية التواصل مع موظف|لا يفرق طالما الموضوع سهل',
    'A staff member replies|An automated assistant books the visit quickly|An automated assistant with the option to speak to a person|No preference, as long as it’s easy', { fixed: ['4'] }),
  q('WA02', 'لو بتستفسر عن حجز غير طارئ أثناء ساعات العمل، أقصى وقت مناسب للرد كام؟', 'During business hours, how long would you wait for a reply about a non-emergency booking?',
    'دقيقة|٥ دقائق|١٥ دقيقة|٣٠ دقيقة|مش مستعجل', 'One minute|Five minutes|15 minutes|30 minutes|I’m not in a rush', { ordered: true }),
  q('WA03', 'بعد الحجز، إيه المعلومات اللي تحب توصلك في رسالة واحدة؟', 'Which details would you like in your booking confirmation?',
    'اسم وصورة الممرض|السعر النهائي|موعد الوصول|تفاصيل الخدمة|المستلزمات المطلوبة|رقم التواصل مع الشركة',
    'The nurse’s name and photo|The final price|The arrival time|The service details|The supplies needed|The company’s phone number', { max: 6 }),
  q('P01', 'تفضل تدفع تكلفة الزيارة إزاي؟', 'How would you prefer to pay for the visit?',
    'كاش|InstaPay|بطاقة بنكية|محفظة إلكترونية|رابط دفع إلكتروني|لا يفرق',
    'Cash|InstaPay|Bank card|Digital wallet|Online payment link|No preference', { fixed: ['6'] }),
  q('P02', 'إمتى تفضل تدفع تكلفة الخدمة؟', 'When would you prefer to pay?',
    'بعد انتهاء الزيارة|عند الحجز|جزء عند الحجز والباقي بعد الزيارة|حسب الخدمة وسياسة الإلغاء',
    'After the visit|When booking|A deposit when booking and the rest after the visit|It depends on the service and cancellation policy', { fixed: ['4'] }),
  q('DMO01', 'حضرتك في أنهي فئة عمرية؟', 'What is your age group?',
    '١٨–٢٤ سنة|٢٥–٣٤ سنة|٣٥–٤٤ سنة|٤٥–٥٤ سنة|٥٥–٦٤ سنة|٦٥ سنة أو أكثر|أفضل عدم الإجابة',
    '18–24|25–34|35–44|45–54|55–64|65 or older|Prefer not to answer', { optional: true, ordered: true }),
  q('DMO02', 'إيه أقرب وصف لطبيعة يومك؟', 'Which best describes your typical day?',
    'موظف أو عندي شغل بدوام ثابت|صاحب عمل أو شغل حر|مسؤول عن المنزل والأسرة|متقاعد|طالب|أخرى',
    'I work regular hours|I run a business or freelance|I look after the household or family|I’m retired|I’m a student|Other', { optional: true, fixed: ['6'] }),
  q('DMO03', 'لو تحب تجاوب، متوسط دخل الأسرة الشهري في حدود كام؟', 'If you’d like to answer, what is your household’s approximate monthly income?',
    'أقل من ١٥ ألف جنيه|١٥ إلى أقل من ٣٠ ألف جنيه|٣٠ إلى أقل من ٥٠ ألف جنيه|٥٠ إلى أقل من ١٠٠ ألف جنيه|١٠٠ ألف جنيه أو أكثر|أفضل عدم الإجابة',
    'Under EGP 15,000|EGP 15,000–29,999|EGP 30,000–49,999|EGP 50,000–99,999|EGP 100,000 or more|Prefer not to answer', { optional: true, ordered: true }),
  q('OPEN', 'لو فيه حاجة واحدة تتمنى شركة التمريض المنزلي تعملها بشكل أفضل، هتكون إيه؟',
    'What’s one thing you wish a home nursing company did better?', '', '', { optional: true, text: true }),
].map(item => [item.id, item]));

export const core = ['Q01', 'Q02', 'Q03', 'Q04', 'Q05', 'Q06', 'Q07', 'Q08', 'Q09', 'Q10'];
const pilot = [
  q('R01','خلال آخر ٦ شهور، احتجت تمريض في البيت ليك أو لأسرتك؟','In the last six months, did you or your family need home nursing?','أيوه|لا|عندي حالة طارئة دلوقتي','Yes|No|I’m dealing with an emergency now',{ordered:true}),
  q('R02','آخر مرة كانت الخدمة مطلوبة فين؟','Where was care needed the last time?', 'الشيخ زايد|٦ أكتوبر|التجمع|وسط البلد|منطقة أخرى','Sheikh Zayed|6th of October City|New Cairo|Downtown Cairo|Another area',{other:'5',ordered:true}),
  q('R03','إيه أبعد خطوة وصلت لها في المرة دي؟','How far did you get that time?','احتجتها وما دورتش|دورت بس ما تواصلتش|تواصلت من غير عرض سعر|وصلني عرض سعر وما حجزتش|حجزت والزيارة ما تمتش|الزيارة تمّت','Needed care but didn’t search|Searched without contacting anyone|Contacted someone without getting a quote|Got a quote but didn’t book|Booked but the visit didn’t happen|The visit happened',{ordered:true}),
  q('R04','وقت آخر احتياج، الخدمة كانت لمين؟','Who needed care that time?','لنفسي|لقريب ساكن معايا أو قريب مني|لقريب وأنا بعيد عنه داخل مصر|لقريب وأنا خارج مصر|لشخص آخر','Myself|A relative living with or near me|A relative while I was elsewhere in Egypt|A relative while I was outside Egypt|Someone else'),
  q('R05','مين كان مسؤول عن اختيار مقدم الخدمة؟','Who was responsible for choosing the provider?','أنا|المستفيد|قريب أو شخص تاني|قرار مشترك|ما وصلناش لقرار','Me|The person receiving care|Another relative or person|A shared decision|We didn’t reach a decision'),
  q('R06','مين دفع تمن الزيارة؟','Who paid for the visit?','أنا|المستفيد|قريب أو شخص تاني|اتشاركنا التكلفة|جهة تأمين أو مؤسسة|ما اتدفعش أو مش عارف','Me|The person receiving care|Another relative or person|We shared the cost|An insurer or organization|No payment or I don’t know'),
  q('R07','بدأت تدور على مقدم خدمة فين؟','Where did you first look for a provider?','طبيب أو مستشفى|صيدلية|الأهل والأصدقاء|جوجل|جروب أو صفحة|شركة أو تطبيق أعرفه|غير كده','Doctor or hospital|Pharmacy|Family and friends|Google|Social media group or page|A provider or app I knew|Somewhere else'),
  q('R08','أول تواصل مع مقدم الخدمة كان إزاي؟','How did you first contact the provider?','واتساب|مكالمة|موقع أو تطبيق|مقابلة في المكان|غير كده','WhatsApp|Phone call|Website or app|In person|Another way'),
  q('R09','إيه السبب الرئيسي اللي أثّر على قرارك في المحاولة دي؟','What was the main factor that affected your decision that time?','ملقتش مقدم مناسب|ما كنتش مطمّن لهوية الممرض|المؤهلات ما كانتش واضحة|السعر أو مصاريف مش متوقعة|المواعيد أو التأخير|المستلزمات|التواصل أو الخصوصية|مفيش مشكلة محددة|سبب تاني','Couldn’t find a suitable provider|Uncertainty about the nurse’s identity|Unclear qualifications|Price or unexpected costs|Timing or delays|Supplies|Communication or privacy|No specific problem|Another reason',{other:'9',fixed:['8','9']}),
  q('R10','لو احتجت زيارة مستقبلًا، الخدمة غالبًا هتكون فين؟','If you needed a visit in the future, where would it most likely be?', 'الشيخ زايد|٦ أكتوبر|التجمع|وسط البلد|منطقة أخرى|مش محدد','Sheikh Zayed|6th of October City|New Cairo|Downtown Cairo|Another area|Not sure',{other:'5',ordered:true}),
  q('R11','كان نوع الخدمة المطلوبة إيه؟','What kind of care did you need?','زيارة بسيطة زي حقنة أو غيار جرح|رعاية بعد عملية أو خروج من المستشفى|زيارات متكررة|رعاية لفترة طويلة في اليوم|حاجة تانية','A simple visit such as an injection or wound dressing|Care after surgery or leaving hospital|Repeat visits|Care for long periods during the day|Something else',{other:'5'}),
  q('R12','لو فاكر، كام جنيه اتقال لك في عرض السعر؟ واكتب إذا كان شامل المستلزمات أو لأ.','If you remember, what was the quote in Egyptian pounds? Tell us whether it included supplies.','','',{text:true,optional:true}),
  q('R13','لو هتحجز تمريض في البيت، أنهي شكل خدمة أنسب لاحتياجك؟','If you booked home nursing, which service format would suit your needs best?',
    'زيارة واحدة لمهمة محددة|زيارات متعددة أحجز كل واحدة وقت ما أحتاجها|باقة زيارات بمواعيد أرتبها من البداية|رعاية لعدة ساعات في اليوم|لسه مش محدد',
    'One visit for a specific task|Repeat visits booked one at a time|A package of visits scheduled in advance|Care for several hours in the day|I’m not sure yet',{fixed:['5']}),
  ...[[350,1],[450,1],[350,3],[450,3]].map(([price,hours], i) => q(
    'T0'+(i+1), `لو زيارة غيار جرح غير طارئة بـ${price} جنيه ووصول خلال ${hours===1?'ساعة':'٣ ساعات'}، هل كنت هتحجز؟`,
    `Would you book a non-emergency wound dressing visit for EGP ${price}, with arrival within ${hours} ${hours===1?'hour':'hours'}?`,
    'كنت هحجز|كنت هرفض أو أشوف بديل|مش متأكد','I would book|I would decline or look for an alternative|I’m not sure',{example:true,ordered:true})),
];
Object.assign(bank,Object.fromEntries(pilot.map(item=>[item.id,item])));

const valueProfiles = [
  { ar: 'العرض الأساسي', hours: 3, includesSupplies: false, years: 3 },
  { ar: 'وصول أسرع', hours: 1, includesSupplies: false, years: 3 },
  { ar: 'المستلزمات مشمولة', hours: 3, includesSupplies: true, years: 3 },
  { ar: 'خبرة أطول في نفس الخدمة', hours: 3, includesSupplies: false, years: 8 },
];

export const valuePricingCells = valueProfiles.flatMap((profile, index) => [350, 450].map((price, tier) => ({
  ...profile, price, id: 'V0' + (index * 2 + tier + 1),
})));

for (const { id, price, hours, includesSupplies, years } of valuePricingCells) {
  const arPrice = new Intl.NumberFormat('ar-EG').format(price);
  const arYears = new Intl.NumberFormat('ar-EG').format(years);
  const offer = [
    `زيارة غيار جرح غير طارئة بسعر ${arPrice} جنيه. الوصول خلال ${hours === 1 ? 'ساعة' : '٣ ساعات'}، مع ممرض مرخص ومؤهل عنده خبرة ${arYears} سنين في النوع ده من الزيارات. ${includesSupplies ? 'الممرض هيجيب المستلزمات الأساسية وسعرها مشمول.' : 'هتوفّر المستلزمات الأساسية بنفسك وتكلفتها خارج سعر الزيارة.'}`,
    `A non-emergency wound dressing visit for EGP ${price}. A licensed, qualified nurse with ${years} years of experience in this type of visit arrives within ${hours} ${hours === 1 ? 'hour' : 'hours'}. ${includesSupplies ? 'The nurse brings basic supplies, included in the price.' : 'You provide the basic supplies separately, at your own cost.'}`,
  ];
  bank[id] = q(id, 'لو العرض ده متاح، هل كنت هتحجز؟', 'If this offer were available, would you book it?',
    'أيوه، كنت هحجز|لا، كنت هرفض أو أشوف بديل|مش متأكد',
    'Yes, I would book it|No, I would decline or look for an alternative|I’m not sure',
    { offer, ordered: true });
}
const modules = Object.fromEntries(['A', 'B', 'C', 'D', 'E', 'F', 'U', 'M', 'W', 'WA', 'P', 'DMO']
  .map(group => [group, Array.from({ length: group === 'P' ? 2 : 3 }, (_, i) => group + '0' + (i + 1))]));
modules.U.push('U04');
modules.DMO.shift();

export function assignment(answers, seed, revision) {
  if (isEpisodeRevision(revision)) {
    const area = answers.R02 ?? answers.R10;
    return { segments: [], module: 'pilot', market: ['1','2'].includes(area) ? 'core' : 'outside',
      unmet: ['2','3','4','5'].includes(answers.R03),
      pricing: revision === surveyRevision ? valuePricingCells[seed % valuePricingCells.length].id : 'T0'+(seed % 4 + 1) };
  }
  const roles = Array.isArray(answers.Q02) ? answers.Q02 : [];
  const needs = Array.isArray(answers.Q03) ? answers.Q03 : [];
  const recent = answers.Q04 && answers.Q04 !== '4';
  const segments = [];
  if (roles.some(value => ['3', '4'].includes(value))) segments.push('A');
  if (roles.includes('1')) segments.push('B');
  if (recent && needs.includes('1')) segments.push('C');
  if (recent && needs.includes('2')) segments.push('D');
  if (recent && needs.some(value => ['3', '4'].includes(value))) segments.push('E');
  if (answers.Q04 === '4') segments.push('F');
  const eligible = [
    { options: segments, weight: 300 },
    { options: answers.Q07 === '1' ? ['WA'] : ['W'], weight: ['1', '3', '4'].includes(answers.Q07) ? 180 : 100 },
    { options: ['U'], weight: 100 }, { options: ['M'], weight: 100 },
    { options: ['P'], weight: 75 }, { options: ['DMO'], weight: 75 },
  ].filter(group => group.options.length);
  const total = eligible.reduce((sum, group) => sum + group.weight, 0);
  let pick = seed / 65536 * total;
  const group = eligible.find(group => (pick -= group.weight) < 0);
  const module = group.options[(seed >>> 3) % group.options.length];
  return { segments, module, market: ['1', '2'].includes(answers.Q01) ? 'core' : 'outside',
    unmet: answers.Q04 === '2' };
}

export const isEmergency = answers => answers.R01 === '3' || (Array.isArray(answers.Q03) && answers.Q03.includes('7'));
export const hadNeed = answers => Boolean(answers.Q04 && answers.Q04 !== '4');

export const episodeRevision = 'corporate-pilot';
export const productRevision = 'product-research';
const serviceDesignRevision = 'service-design';
export const surveyRevision = 'value-pricing';
export const supportedEpisodeRevisions = [episodeRevision, productRevision, serviceDesignRevision, surveyRevision];
const isEpisodeRevision = revision => supportedEpisodeRevisions.includes(revision);
export const pricingQuestion = seed => ['U04', 'C02', 'X01'][seed % 3];
const replacedQuestions = new Set(['U02', 'U04', 'C02', 'M01']);

export function route(answers, seed, revision) {
  if (isEpisodeRevision(revision)) {
    if (isEmergency(answers)) return ['R01'];
    const step = Number(answers.R03);
    const episode = answers.R01 === '2' ? ['R10','F04'] : ['R02','R03','R11','R04','R05',
      ...(step === 6 ? ['R06'] : []), ...(step >= 2 ? ['R07'] : []), ...(step >= 3 ? ['R08'] : []), 'R09'];
    const productOptions = ['W02', 'Q09', 'B01', 'M02'];
    if (['3', '4'].includes(answers.R04)) productOptions.push('A02');
    if (['3', '4'].includes(answers.R11)) productOptions.push('E03');
    const product = revision === productRevision
      ? ['Q08', productOptions[(seed >>> 2) % productOptions.length]] : [];
    if (revision === surveyRevision || revision === serviceDesignRevision) {
      const questions = ['R01', ...episode, ...(step >= 4 ? ['R12'] : []), 'R13', 'Q07',
        assignment(answers, seed, revision).pricing, 'Q08', 'DMO01',
        ...(answers.R01 === '2' || step < 4 ? ['OPEN'] : [])];
      if (questions.length < 15) {
        const extra = productOptions[(seed >>> (revision === surveyRevision ? 3 : 2)) % productOptions.length];
        questions.splice(questions.indexOf('DMO01'), 0, extra);
      }
      return questions;
    }
    return ['R01', ...episode, ...(step >= 4 ? ['R12'] : []), assignment(answers, seed, revision).pricing, ...product, 'DMO01', ...(step < 4 ? ['OPEN'] : [])];
  }
  if (isEmergency(answers)) return core.slice(0, 3);
  const questions = modules[assignment(answers, seed).module];
  const research = revision === 'universal-pricing'
    ? [...questions.filter(id => !replacedQuestions.has(id)).map(id => id === 'F02' ? 'F04' : id), pricingQuestion(seed)] : questions;
  return [...core, ...research, 'DMO01', 'OPEN'];
}

export function orderedOptions(item, seed) {
  if (item.ordered) return item.options;
  const pool = item.options.filter(([value]) => !item.fixed?.includes(value));
  const fixed = item.options.filter(([value]) => item.fixed?.includes(value));
  let state = seed + [...item.id].reduce((sum, value) => sum * 31 + value.charCodeAt(0), 0);
  for (let i = pool.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return [...pool, ...fixed];
}
