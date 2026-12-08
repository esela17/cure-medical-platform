const q = (id, ar, en, arabic, english, settings = {}) => {
  const translated = english.split('|');
  const options = arabic ? arabic.split('|').map((label, index) => [
    String(index + 1), label, translated[index],
  ]) : [];
  return { id, title: ar, english: en, options, ...settings };
};

export const bank = Object.fromEntries([
  q('Q01', 'لوحت contestant needed a nurse, where would you look first?', 'Where would you most likely need a home nursing visit?',
    'الشيخ زايد|٦ أكتوبر|التجمع|وسط البلد|منطقة أخرى', 'Sheikh Zayed|6th of October City|New Cairo (Tagamoa)|Downtown Cairo|Another area', { other: '5', ordered: true }),
  q('Q02', 'عادةً هتطلب الخدمة لمين؟', 'Who would you usually book the service for?',
    'لنفسي|لحد من أسرتي ساكن معايا أو قريب مني|لحد من أسرتي وأنا بعيد عنه داخل مصر|لحد من أسرتي وأنا خارج مصر|لشخص آخر|مش محدد حاليًا',
    'Myself|A family member who lives with or near me|A family member while I'm elsewhere in Egypt|A family member while I'm outside Egypt|Someone else|I haven't decided', { max: 5, exclusive: ['6'], fixed: ['6'] }),
  q('Q03', 'آخر مرةاحتجتوا فيها تمريض منزلي خلال السنة اللي فاتت، كان نوع الخدمة إيه؟', 'What kind of home nursing did you last need in the past year?',
    'زيارة بسيطة، زي حقنة أو غيار جرح|رعاية بعد عملية أو خروج من المستشفى|زيارات متكررة بسبب احتياج مستمر|رعاية كبار السن لفترات طويلة|محتجناش تمريض منزلي خلال السنة اللي فاتت|احتياج آخر|عندي حالة طارئة دلوقتي',
    'A simple visit, such as an injection or wound dressing|Care after surgery or leaving hospital|Repeat visits for an ongoing need|Long-term care for an older adult|We didn't need home nursing in the past year|Another need|I'm dealing with an emergency right now',
    { max: 5, exclusive: ['5'], other: '6', fixed: ['5'] }),
  q('Q04', 'خلال آخر سنة، هل طلبتوا تمريض منزلي بالفعل؟', 'Did you try to book home nursing in the past year?',
    'أيوه، والخدمة اتنفذت|أيوه، لكن معرفناش نوفر الخدمة|احتجناها لكن اخترنا حل تاني|محتجناش الخدمة',
    'Yes, and we received the service|Yes, but we couldn't arrange it|We needed it but chose another solution|We didn't need it', { ordered: true }),
  q('Q05', 'لما بتحتاجوا تمريض في البيت، مين بيختار الخدمة ومين بيدفع؟', 'Who usually chooses the service and who pays?',
    'أنا بختار وبادفع|أنا بختار وحد تاني بيدفع|حد تاني بيختار وأنا بادفع|بنقرر وبنتحمل التكلفة مع بعض|حسب الظروف|حد تاني بيختار وبيدفع',
    'I choose and pay|I choose and someone else pays|Someone else chooses and I pay|We decide together and share the cost|It depends|Someone else chooses and pays', { fixed: ['5'] }),
  q('Q06', 'أول جهة هتدور عليها لوحت contestant needed a nurse, where would you look first?', 'If you needed a nurse, where would you look first?',
    'الدكتور|الصيدلية|الأهل والأصدقاء|جوجل|فيسبوك وجروبات المنطقة|شركة تمريض أعرفها|تطبيق خدمات طبية|مكان آخر|مش عارف',
    'My doctor|A pharmacy|Family and friends|Google|Facebook or neighborhood groups|A nursing company I know|A healthcare app|Somewhere else|I don\'t know',
    { pastTitle: ['آخر مرة احتجت ممرض، بدأت تدور عليه فين؟', 'Where did you start looking the last time you needed a nurse?'], fixed: ['8', '9'] }),
  q('Q07', 'لو لقيت شركة تمريض مناسبة، إيه أسهل طريقة تحجز بيها؟', 'What would be the easiest way to book with a nursing company you like?',
    'واتساب|مكالمة تليفون|الموقع الإلكتروني|تطبيق الموبايل|أي طريقة سهلة ومتاحة',
    'WhatsApp|A phone call|The website|A mobile app|Whatever is easiest and available', { fixed: ['5'] }),