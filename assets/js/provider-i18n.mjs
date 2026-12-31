/* ═══════════════════════════════════════════════════════════════
   CURE — Full 4-Language Translation Dictionary (AR / EN / FR / DE)
   Translates every question, stage, option, skill, SJT, and helper
   while keeping canonical Arabic values for server scoring & Sheets.
   ═══════════════════════════════════════════════════════════════ */

const DICT = {
  // Stages
  'الأهلية والمسار': { en: 'Eligibility & Track', fr: 'Éligibilité & Parcours', de: 'Eignung & Bereich' },
  'المسار': { en: 'Track', fr: 'Parcours', de: 'Bereich' },
  'البيانات الشخصية': { en: 'Personal Details', fr: 'Identité', de: 'Persönliches' },
  'الهوية': { en: 'Identity', fr: 'Identité', de: 'Identität' },
  'التخصص ونمط العمل': { en: 'Specialty & Mode', fr: 'Spécialité', de: 'Fachbereich' },
  'التخصص': { en: 'Specialty', fr: 'Spécialité', de: 'Fachbereich' },
  'المؤهلات والشهادات': { en: 'Credentials', fr: 'Diplômes', de: 'Qualifikation' },
  'المؤهلات': { en: 'Credentials', fr: 'Diplômes', de: 'Qualifikation' },
  'الخبرة والمراجع': { en: 'Experience', fr: 'Expérience', de: 'Erfahrung' },
  'الخبرة': { en: 'Experience', fr: 'Expérience', de: 'Erfahrung' },
  'المهارات العملية': { en: 'Practical Skills', fr: 'Compétences', de: 'Fähigkeiten' },
  'المهارات': { en: 'Skills', fr: 'Compétences', de: 'Fähigkeiten' },
  'مواقف ميدانية': { en: 'Field Scenarios', fr: 'Mises en situation', de: 'Praxisfälle' },
  'مواقف': { en: 'Scenarios', fr: 'Situations', de: 'Fälle' },
  'الالتزام والنزاهة': { en: 'Reliability', fr: 'Fiabilité', de: 'Zuverlässigkeit' },
  'النزاهة': { en: 'Integrity', fr: 'Intégrité', de: 'Integrität' },
  'المناطق والتوافر': { en: 'Zones & Schedule', fr: 'Zones & Horaires', de: 'Gebiete & Zeiten' },
  'التوافر': { en: 'Schedule', fr: 'Horaires', de: 'Zeiten' },
  'تطبيق CURE': { en: 'CURE App', fr: 'App CURE', de: 'CURE App' },
  'التطبيق': { en: 'App', fr: 'App', de: 'App' },
  'المستندات والإرسال': { en: 'Documents & Submit', fr: 'Documents & Envoi', de: 'Dokumente' },
  'المستندات': { en: 'Docs', fr: 'Docs', de: 'Doku' },

  // Question Titles
  'ما نوع العمل الذي تتقدم له في كيور؟': { en: 'Which provider track are you applying for?', fr: 'Pour quel parcours postulez-vous chez CURE ?', de: 'Für welchen Bereich bewerben Sie sich bei CURE?' },
  'شروط الانضمام الأساسية (1 من 2)': { en: 'Basic Eligibility Requirements (1 of 2)', fr: 'Conditions d’éligibilité (1 sur 2)', de: 'Grundvoraussetzungen (1 von 2)' },
  'شروط الانضمام الأساسية (2 من 2)': { en: 'Basic Eligibility Requirements (2 of 2)', fr: 'Conditions d’éligibilité (2 sur 2)', de: 'Grundvoraussetzungen (2 von 2)' },
  'الاسم وتاريخ الميلاد والنوع': { en: 'Full Name, Date of Birth & Gender', fr: 'Nom complet, date de naissance et genre', de: 'Vollständiger Name, Geburtsdatum & Geschlecht' },
  'أرقام التواصل واللغات': { en: 'Contact Numbers & Languages', fr: 'Téléphones et langues', de: 'Kontaktnummern & Sprachen' },
  'محافظة السكن ووسيلة المواصلات': { en: 'Governorate & Residential Area', fr: 'Gouvernorat et lieu de résidence', de: 'Gouvernement & Wohnort' },
  'تفاصيل العنوان والمواصلات': { en: 'Address Details & Transportation', fr: 'Adresse détaillée et transport', de: 'Adressdetails & Transportmittel' },
  'تحديد موقعك على الخريطة (اختياري)': { en: 'Pin Your Location on Map (Optional)', fr: 'Localisation sur la carte (Optionnel)', de: 'Standort auf Karte markieren (Optional)' },
  'ما أبرز تخصصاتك التمريضية؟': { en: 'What are your primary nursing specialties?', fr: 'Quelles sont vos spécialités infirmières ?', de: 'Was sind Ihre pflegerischen Schwerpunkte?' },
  'نظام العمل الذي تفضله كمرافق كبار سن': { en: 'Preferred Elderly Caregiver Work Mode', fr: 'Mode de travail souhaité (Accompagnateur)', de: 'Bevorzugtes Arbeitsmodell (Seniorenbegleiter)' },
  'المؤهل الدراسي': { en: 'Academic Qualification', fr: 'Diplôme académique', de: 'Ausbildung & Abschluss' },
  'الشهادات المعتمدة وبيانات النقابة': { en: 'Certifications & Syndicate Details', fr: 'Certificats et syndicat', de: 'Zertifikate & Registrierung' },
  'الدورات والتدريبات (اختياري)': { en: 'Training & Courses (Optional)', fr: 'Formations et cours (Optionnel)', de: 'Kurse & Schulungen (Optional)' },
  'خبرتك العملية الحالية': { en: 'Current Work Experience', fr: 'Expérience professionnelle actuelle', de: 'Aktuelle Berufserfahrung' },
  'خبرتك مع كبار السن والزهايمر': { en: 'Elderly & Dementia Care Experience', fr: 'Expérience auprès des seniors et Alzheimer', de: 'Erfahrung mit Senioren & Demenz' },
  'آخر مكان عملت أو تدربت به (اختياري)': { en: 'Most Recent Workplace or Training (Optional)', fr: 'Dernier lieu de travail ou stage (Optionnel)', de: 'Letzter Arbeits- oder Ausbildungsplatz (Optional)' },
  'مرجع مهني للتأكيد (اختياري)': { en: 'Professional Reference (Optional)', fr: 'Référence professionnelle (Optionnel)', de: 'Berufliche Referenz (Optional)' },
  'تقييم مهاراتك العملية': { en: 'Rate Your Practical Skills', fr: 'Évaluez vos compétences pratiques', de: 'Bewerten Sie Ihre praktischen Fähigkeiten' },
  'الالتزام بالمواعيد وسجل العمل': { en: 'Punctuality & Reliability History', fr: 'Ponctualité et fiabilité', de: 'Pünktlichkeit & Zuverlässigkeit' },
  'مبادئ العمل والسلامة': { en: 'Professional Integrity & Safety', fr: 'Intégrité professionnelle et sécurité', de: 'Berufliche Integrität & Sicherheit' },
  'مناطق العمل التي تستطيع الوصول إليها': { en: 'Service Zones You Can Cover', fr: 'Zones d’intervention disponibles', de: 'Einsatzgebiete, die Sie abdecken können' },
  'أيامك وفتراتك المتاحة في الأسبوع': { en: 'Weekly Availability Schedule', fr: 'Disponibilités hebdomadaires', de: 'Wöchentliche Verfügbarkeit' },
  'تفاصيل التوافر وسرعة البدء': { en: 'Availability Details & Start Date', fr: 'Détails de disponibilité et début', de: 'Verfügbarkeit & Starttermin' },
  'العمل عبر تطبيق CURE (1 من 2)': { en: 'Working via CURE App (1 of 2)', fr: 'Utilisation de l’application CURE (1/2)', de: 'Arbeiten mit der CURE App (1 von 2)' },
  'استلام المستحقات والتقييم (2 من 2)': { en: 'Payouts & Quality Ratings (2 of 2)', fr: 'Paiements et évaluations (2/2)', de: 'Auszahlung & Bewertungen (2 von 2)' },
  'ارفع مستنداتك المتاحة الآن': { en: 'Upload Your Available Documents', fr: 'Téléversez vos documents disponibles', de: 'Laden Sie Ihre Dokumente hoch' },
  'الخطوة الأخيرة: الموافقة وإرسال الطلب': { en: 'Final Step: Review & Submit', fr: 'Dernière étape : Validation et envoi', de: 'Letzter Schritt: Zustimmen & Absenden' },

  // Tracks & Descriptions
  'ممرض / ممرضة مرخص': { en: 'Licensed Nurse (Track A)', fr: 'Infirmier(ère) diplômé(e) (A)', de: 'Examinierte Pflegekraft (Track A)' },
  'معك بكالوريوس أو معهد تمريض + ترخيص مزاولة مهنة من وزارة الصحة': { en: 'Nursing degree/institute + valid Ministry of Health license', fr: 'Diplôme en soins infirmiers + licence officielle du ministère', de: 'Pflegestudium/-abschluss + gültige Berufszulassung' },
  'فني / مساعد تمريض أو طالب تمريض': { en: 'Nursing Assistant or Nursing Student (Track B)', fr: 'Aide-soignant(e) ou Étudiant(e) en soins (B)', de: 'Pflegehelfer oder Pflegeschüler/-student (Track B)' },
  'طلاب كليات ومعاهد التمريض، أو خريجو دبلوم التمريض، أو من لا يحمل ترخيص مزاولة بعد': { en: 'Nursing college/institute students, diploma holders, or unlicensed assistants', fr: 'Étudiants en soins infirmiers, diplômés sans licence complète', de: 'Pflegestudenten/-schüler oder Fachkräfte ohne volle Zulassung' },
  'مرافق كبار سن (غير طبي)': { en: 'Elderly Caregiver — Non-Medical (Track C)', fr: 'Accompagnateur Seniors — Non médical (C)', de: 'Seniorenbegleiter — Nicht-medizinisch (Track C)' },
  'رعاية يومية، حركة، نظافة وتغذية وزهايمر — بدون أي حقن أو إجراءات طبية': { en: 'Daily care, mobility, hygiene, meals & dementia — strictly no medical procedures', fr: 'Soins quotidiens, mobilité, hygiène, repas & Alzheimer — sans actes médicaux', de: 'Alltagshilfe, Mobilität, Hygiene, Ernährung & Demenz — keine medizinischen Eingriffe' },

  // Common Hints & Helpers
  'اختر المسار المناسب لك من القائمة، ثم اضغط على زر التالي بالأسفل.': { en: 'Select your track below, then click Next.', fr: 'Sélectionnez votre parcours puis cliquez sur Suivant.', de: 'Wählen Sie Ihren Bereich und klicken Sie auf Weiter.' },
  'أجب بنعم أو لا على كل سؤال للتأكد من استيفاء شروط العمل في كيور.': { en: 'Answer Yes or No to confirm basic requirements.', fr: 'Répondez par Oui ou Non pour vérifier les conditions.', de: 'Beantworten Sie jede Frage mit Ja oder Nein.' },
  'هذه الشروط مطلوبة لسلامة المرضى وتوزيع الطلبات القريبة منك.': { en: 'Required for patient safety and matching nearby visits.', fr: 'Requis pour la sécurité des patients et les visites proches.', de: 'Erforderlich für Patientensicherheit und lokale Einsätze.' },
  'اكتب اسمك الرباعي تماماً كما هو مكتوب في بطاقة الرقم القومي.': { en: 'Enter your full legal name exactly as shown on your National ID.', fr: 'Saisissez votre nom complet tel qu’il figure sur votre carte d’identité.', de: 'Geben Sie Ihren vollständigen Namen wie im Ausweis an.' },
  'سنتواصل معك عبر واتساب أو الهاتف لتحديد موعد المقابلة.': { en: 'We will contact you via WhatsApp or phone to schedule your interview.', fr: 'Nous vous contacterons par WhatsApp ou téléphone pour l’entretien.', de: 'Wir kontaktieren Sie per WhatsApp oder Telefon für das Gespräch.' },
  'اضغط على محافظتك مباشرة من الخيارات بالأسفل.': { en: 'Tap your governorate directly from the options below.', fr: 'Sélectionnez votre gouvernorat ci-dessous.', de: 'Tippen Sie unten auf Ihr Gouvernement.' },
  'معرفة وسيلة تنقلك تساعدنا في ترشيح الزيارات المناسبة لك.': { en: 'Helps us match visits that fit your commute.', fr: 'Nous aide à proposer des visites adaptées à vos déplacements.', de: 'Hilft uns, passende Einsätze für Ihren Arbeitsweg zu finden.' },
  'اضغط "تحديد موقعي" أو ضع الدبوس على الخريطة لتصلك أقرب الطلبات. يمكنك تخطي هذه الخطوة بالضغط على التالي.': { en: 'Tap Locate Me or click the map, or click Next to skip.', fr: 'Cliquez sur Me localiser ou sur la carte, ou Suivant pour passer.', de: 'Tippen Sie auf Standort bestimmen oder klicken Sie Weiter.' },
  'اختر تخصصاً واحداً أو اثنين بحد أقصى حسب خبرتك الأقوى.': { en: 'Choose up to 2 specialties matching your strongest experience.', fr: 'Choisissez jusqu’à 2 spécialités selon votre expérience.', de: 'Wählen Sie maximal 2 Schwerpunkte.' },
  'لكل مهارة، اضغط على الرقم من 0 إلى 4 الذي يصف خبرتك الفعلية في آخر سنة.': { en: 'For each skill, select 0–4 based on your actual hands-on experience in the past 12 months.', fr: 'Pour chaque compétence, choisissez de 0 à 4 selon votre pratique des 12 derniers mois.', de: 'Wählen Sie pro Fähigkeit 0–4 basierend auf den letzten 12 Monaten.' },
  'اقرأ الموقف واختر التصرف الأصح لسلامة المريض، ثم اضغط التالي.': { en: 'Read the scenario and choose the safest professional response, then click Next.', fr: 'Lisez la situation et choisissez la réponse la plus sûre, puis Suivant.', de: 'Lesen Sie die Situation, wählen Sie die sicherste Reaktion und klicken Sie Weiter.' },
  'اقرأ كل جملة واختر مدى موافقتك عليها بضغطة واحدة.': { en: 'Read each statement and tap how much you agree.', fr: 'Lisez chaque affirmation et choisissez votre niveau d’accord.', de: 'Lesen Sie jede Aussage und wählen Sie Ihre Zustimmung.' },
  'اضغط على كل المناطق والكمبوندات القريبة منك (اختر منطقة واحدة على الأقل).': { en: 'Select all areas and compounds you can easily reach (at least 1).', fr: 'Sélectionnez les zones et résidences accessibles (au moins 1).', de: 'Wählen Sie alle erreichbaren Gebiete (mindestens 1).' },
  'اضغط على الخانات التي تكون متاحاً فيها (اختر فترة واحدة على الأقل).': { en: 'Tap the time slots when you are available (at least 1).', fr: 'Cliquez sur vos créneaux disponibles (au moins 1).', de: 'Tippen Sie auf Ihre verfügbaren Schichten (mindestens 1).' },
  'اضغط على أي مستند لاختيار صورة واضحة من هاتفك (يمكن استكمال الأوراق غير الجاهزة لاحقاً في المقابلة).': { en: 'Tap any document to upload a clear photo/PDF (missing docs can be completed later).', fr: 'Cliquez pour téléverser une photo/PDF claire (complétable lors de l’entretien).', de: 'Tippen Sie zum Hochladen eines Fotos/PDFs (fehlendes kann nachgereicht werden).' },
  'اقرأ النقاط السريعة التالية وضع علامة صح للموافقة ثم اضغط إرسال الطلب.': { en: 'Review the points below, check all consents, and click Submit.', fr: 'Lisez les points ci-dessous, cochez les accords puis cliquez sur Envoyer.', de: 'Prüfen Sie die Punkte, stimmen Sie zu und senden Sie ab.' },

  // Common Field Labels
  'هل عمرك 21 سنة أو أكثر؟': { en: 'Are you 21 years old or older?', fr: 'Avez-vous 21 ans ou plus ?', de: 'Sind Sie mindestens 21 Jahre alt?' },
  'هل معك بطاقة رقم قومي سارية؟': { en: 'Do you have a valid National ID?', fr: 'Avez-vous une carte d’identité valide ?', de: 'Haben Sie einen gültigen Personalausweis?' },
  'هل معك هاتف ذكي وإنترنت دائم لتشغيل تطبيق CURE؟': { en: 'Do you have a smartphone with reliable internet for the CURE app?', fr: 'Disposez-vous d’un smartphone avec internet pour l’app CURE ?', de: 'Haben Sie ein Smartphone mit Internet für die CURE App?' },
  'هل تستطيع العمل في القاهرة أو الجيزة أو أكتوبر أو زايد أو الفيوم؟': { en: 'Can you work in Cairo, Giza, 6th of October, Sheikh Zayed, or Fayoum?', fr: 'Pouvez-vous travailler au Caire, Gizeh, Octobre, Zayed ou Fayoum ?', de: 'Können Sie in Kairo, Gizeh, 6. Oktober, Zayed oder Fayoum arbeiten?' },
  'ما حالة ترخيص مزاولة المهنة الخاص بك؟': { en: 'What is your nursing license status?', fr: 'Quel est le statut de votre licence ?', de: 'Wie ist der Status Ihrer Berufszulassung?' },
  'هل يمكنك تقديم فيش جنائي حديث خلال 14 يوماً بعد القبول؟': { en: 'Can you provide a recent criminal record check within 14 days?', fr: 'Pouvez-vous fournir un casier judiciaire sous 14 jours ?', de: 'Können Sie innerhalb von 14 Tagen ein Führungszeugnis vorlegen?' },
  'الاسم الرباعي بالكامل': { en: 'Full Legal Name', fr: 'Nom complet', de: 'Vollständiger Name' },
  'تاريخ الميلاد': { en: 'Date of Birth', fr: 'Date de naissance', de: 'Geburtsdatum' },
  'النوع': { en: 'Gender', fr: 'Genre', de: 'Geschlecht' },
  'رقم الموبايل الأساسي (11 رقم)': { en: 'Primary Mobile Number (11 digits)', fr: 'Mobile principal (11 chiffres)', de: 'Haupt-Mobilnummer (11 Ziffern)' },
  'رقم واتساب': { en: 'WhatsApp Number', fr: 'Numéro WhatsApp', de: 'WhatsApp-Nummer' },
  'اللغات التي تتحدثها': { en: 'Languages Spoken', fr: 'Langues parlées', de: 'Gesprochene Sprachen' },
  'محافظة سكنك الحالية': { en: 'Current Governorate', fr: 'Gouvernorat actuel', de: 'Aktuelles Gouvernement' },
  'المدينة أو المركز': { en: 'City / District Center', fr: 'Ville / Centre', de: 'Stadt / Bezirk' },
  'الحي أو الكمبوند': { en: 'Neighborhood / Compound', fr: 'Quartier / Résidence', de: 'Stadtteil / Compound' },
  'العنوان بالتفصيل': { en: 'Detailed Street Address', fr: 'Adresse détaillée', de: 'Genaue Adresse' },
  'كيف تتنقل للزيارات؟': { en: 'How do you commute to visits?', fr: 'Quel est votre moyen de transport ?', de: 'Wie kommen Sie zu den Einsätzen?' },

  // Common Option Values
  'نعم': { en: 'Yes', fr: 'Oui', de: 'Ja' },
  'لا': { en: 'No', fr: 'Non', de: 'Nein' },
  'نعم، أوافق': { en: 'Yes, I agree', fr: 'Oui, j’accepte', de: 'Ja, ich stimme zu' },
  'لا أوافق': { en: 'Disagree', fr: 'Pas d’accord', de: 'Stimme nicht zu' },
  'ذكر': { en: 'Male', fr: 'Homme', de: 'Männlich' },
  'أنثى': { en: 'Female', fr: 'Femme', de: 'Weiblich' },
  'سيارة خاصة': { en: 'Private Car', fr: 'Voiture personnelle', de: 'Eigenes Auto' },
  'موتوسيكل / سكوتر': { en: 'Motorcycle / Scooter', fr: 'Moto / Scooter', de: 'Motorrad / Roller' },
  'مواصلات عامة': { en: 'Public Transit', fr: 'Transports en commun', de: 'Öffentliche Verkehrsmittel' },
  'أخرى': { en: 'Other', fr: 'Autre', de: 'Sonstiges' },
  'لا يوجد': { en: 'None', fr: 'Aucun', de: 'Keine' },
  'غالباً': { en: 'Usually', fr: 'Généralement', de: 'Meistens' },
  'دائماً': { en: 'Always', fr: 'Toujours', de: 'Immer' },
  'فوراً': { en: 'Immediately', fr: 'Immédiatement', de: 'Sofort' },
  'خلال أسبوع': { en: 'Within 1 week', fr: 'Sous 1 semaine', de: 'Innerhalb 1 Woche' },
  'خلال أسبوعين': { en: 'Within 2 weeks', fr: 'Sous 2 semaines', de: 'Innerhalb 2 Wochen' },
  'خلال شهر': { en: 'Within 1 month', fr: 'Sous 1 mois', de: 'Innerhalb 1 Monat' },

  // BARS Levels
  'لم أنفذها': { en: 'Never done', fr: 'Jamais fait', de: 'Nie gemacht' },
  'تحت إشراف فقط': { en: 'Supervised only', fr: 'Sous supervision', de: 'Unter Aufsicht' },
  'بمفردي، أقل من 20 مرة': { en: 'Solo (<20x)', fr: 'Seul (<20x)', de: 'Allein (<20x)' },
  'بمفردي، أكثر من 20 مرة': { en: 'Solo (20+x)', fr: 'Seul (20+x)', de: 'Allein (20+x)' },
  'بثقة وأدرّب غيري': { en: 'Expert / Trainer', fr: 'Expert / Formateur', de: 'Experte / Trainer' },

  // Likert
  'أوافق بشدة': { en: 'Strongly Agree', fr: 'Tout à fait d’accord', de: 'Stimme voll zu' },
  'أوافق': { en: 'Agree', fr: 'D’accord', de: 'Stimme zu' },
  'محايد': { en: 'Neutral', fr: 'Neutre', de: 'Neutral' },
  'لا أوافق بشدة': { en: 'Strongly Disagree', fr: 'Pas du tout d’accord', de: 'Stimme gar nicht zu' },

  // Days & Shifts
  'السبت': { en: 'Sat', fr: 'Sam', de: 'Sa' },
  'الأحد': { en: 'Sun', fr: 'Dim', de: 'So' },
  'الاثنين': { en: 'Mon', fr: 'Lun', de: 'Mo' },
  'الثلاثاء': { en: 'Tue', fr: 'Mar', de: 'Di' },
  'الأربعاء': { en: 'Wed', fr: 'Mer', de: 'Mi' },
  'الخميس': { en: 'Thu', fr: 'Jeu', de: 'Do' },
  'الجمعة': { en: 'Fri', fr: 'Ven', de: 'Fr' },
  'صباحي 8-4': { en: 'Morning 8-4', fr: 'Matin 8-16', de: 'Früh 8-16' },
  'مسائي 4-12': { en: 'Evening 4-12', fr: 'Soir 16-00', de: 'Spät 16-24' },
  'ليلي 12-8': { en: 'Night 12-8', fr: 'Nuit 00-8', de: 'Nacht 0-8' },
  'اليوم': { en: 'Day', fr: 'Jour', de: 'Tag' },
  'متاح ✓': { en: 'Open ✓', fr: 'Libre ✓', de: 'Frei ✓' },
  'نفس رقم الموبايل الأساسي': { en: 'Same as primary mobile', fr: 'Même numéro principal', de: 'Wie Hauptnummer' },
  'تحديد موقعي الحالي': { en: 'Locate Me (GPS)', fr: 'Me localiser (GPS)', de: 'Standort bestimmen' },
  'اختر ملف': { en: 'Choose file', fr: 'Choisir', de: 'Datei wählen' },
  'تم الرفع ✓': { en: 'Uploaded ✓', fr: 'Ajouté ✓', de: 'Hochgeladen ✓' },
  '(اختياري)': { en: '(Optional)', fr: '(Optionnel)', de: '(Optional)' },
  '(موصى به)': { en: '(Recommended)', fr: '(Recommandé)', de: '(Empfohlen)' },
  '(اختياري الآن)': { en: '(Optional now)', fr: '(Optionnel)', de: '(Jetzt optional)' },
};

export function tr(text, lang) {
  if (!text || lang === 'ar') return text;
  if (DICT[text]?.[lang]) return DICT[text][lang];
  // Pattern translations for dynamic numbered titles like "تقييم مهاراتك العملية (1 من 2)" or "موقف عملي (1 من 6): ..."
  const barsMatch = text.match(/^تقييم مهاراتك العملية \((\d+) من (\d+)\)$/);
  if (barsMatch) {
    const [, a, b] = barsMatch;
    if (lang === 'en') return `Rate Your Practical Skills (${a} of ${b})`;
    if (lang === 'fr') return `Évaluez vos compétences (${a} sur ${b})`;
    if (lang === 'de') return `Praktische Fähigkeiten (${a} von ${b})`;
  }
  const sjtMatch = text.match(/^موقف عملي \((\d+) من (\d+)\): (.+)$/);
  if (sjtMatch) {
    const [, a, b, rest] = sjtMatch;
    const tRest = DICT[rest]?.[lang] || rest;
    if (lang === 'en') return `Field Scenario (${a} of ${b}): ${tRest}`;
    if (lang === 'fr') return `Situation terrain (${a} sur ${b}) : ${tRest}`;
    if (lang === 'de') return `Praxisfall (${a} von ${b}): ${tRest}`;
  }
  return text;
}
