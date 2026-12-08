export const englishQuestions = {
  area: ['Where would you most likely need the visit?', {
    zayed_compound: 'Sheikh Zayed, inside a compound', zayed_district: 'Sheikh Zayed, in a residential neighborhood',
    october_compound: '6th of October City, inside a compound', october_district: '6th of October City, in a residential neighborhood',
    other: 'Another area',
  }],
  role: ['What would your role be if someone in your household needed a visit?', {
    self: 'I’d book for myself', family: 'I’d book for a family member', shared: 'I’d help make the decision', no: 'Someone else would handle the booking',
  }],
  experience: ['Which best describes your experience with home nursing?', {
    recurring: 'We’ve booked more than once', once: 'We’ve booked once', looking: 'I’m looking to book home nursing for the first time',
    never: 'We’ve never booked and don’t need a visit right now now', emergency: 'I’m dealing with an emergency right now',
  }],
  service: ['What kind of visit did you need or are you looking for?', {
    wound: 'Wound dressing or follow-up after surgery', injection: 'A prescribed injection or IV infusion',
    elderly: 'Care or follow-up for an older adult', monitoring: 'Regular health checks and monitoring', other: 'Something else or I’m still deciding',
  }],
  source: ['How did you find your provider the last time you booked?', {
    doctor: 'A doctor or hospital recommended them', personal: 'Someone I know recommended them',
    search: 'An online search', social: 'A social media group or page', pharmacy: 'A pharmacy', other: 'Another way',
  }],
  barrier: ['What would make you hesitate most before booking?', {
    trust: 'I don’t know who will come to my home', cost: 'The cost isn’t clear', time: 'I don’t know when they’ll arrive',
    support: 'I’m not sure I could reach someone if there’s a problem', none: 'None of these',
  }],
  trust: ['What would help you feel comfortable before the first visit?', {
    license: 'Seeing the provider’s qualifications and license', doctor: 'A recommendation from a doctor I know',
    ratings: 'Reading reviews from people who’ve booked before', identity: 'Knowing the provider’s name and seeing their photo before the visit',
    id: 'Seeing an ID badge when they arrive', support: 'Being able to contact the company if there’s a problem',
  }, 'Choose one or two.'],
  channel: ['How would you prefer to start a booking?', {
    whatsapp: 'Message a staff member on WhatsApp', phone: 'Call by phone', website: 'Use the website', app: 'Use an app', no: 'No preference',
  }],
  supplies: ['If the visit requires supplies, how would you prefer to get them?', {
    included: 'Have them included in the visit price', optional: 'Add them when I book', own: 'Buy them myself',
    pharmacy: 'Have a nearby pharmacy prepare them', no: 'It depends on the visit',
  }],
  continuity: ['If you needed repeat visits, what would matter most to you?', {
    same: 'Having the same nurse each time', time: 'Getting an appointment that suits me, even if the nurse changes',
    followup: 'Having someone check in after each visit', no: 'No preference',
  }],
  tradeoff: ['If the same visit were available in two ways, which would you choose?', {
    own: 'Pay less for the visit and arrange the supplies myself', included: 'Pay more for the visit with supplies included',
    neither: 'Neither option',
  }, 'Both options have the same appointment time and standard of care.'],
  payer: ['Did you pay for the visit or know what it cost?', {
    paid: 'I paid for it', know: 'Someone else paid, but I know the cost', no: 'I don’t know the cost',
  }],
  amount: ['About how much did the last visit cost?', {},
    'Enter the cost of one visit in Egyptian pounds. You can skip this if you don’t remember.'],
  bundle: ['What did that amount cover?', {
    both: 'Travel and supplies', transport: 'Travel only', supplies: 'Supplies only',
    service: 'The visit fee only', unknown: 'I don’t remember',
  }],
  booking: ['What would you most want to know before confirming a booking?', {
    cost: 'The full cost', time: 'The arrival time', provider: 'Who’s coming and how much experience they have',
    supplies: 'What I need to prepare', changes: 'How to change or cancel the appointment',
  }],
};
