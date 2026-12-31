// ═══════════════════════════════════════════════════════════════════
//   CURE — Provider Onboarding Google Apps Script Module
//   متوافق مع نموذج انضمام الممرضين الكامل (7 أقسام) + مسار المرافقين
//
//   ينشئ ويحدث تلقائياً 3 شيتات منفصلة:
//   1. Providers_Ops          (بيانات الممرضين الـ 7 أقسام + التقييم)
//   2. Caregivers_Ops         (بيانات المرافقين غير الطبيين)
//   3. Providers_Verification (حالة وروابط المستندات الـ 10 للجنة التحقق)
// ═══════════════════════════════════════════════════════════════════

var PROVIDER_DRIVE_FOLDER_ID = '16QgGtZz9ScJXkAybAXqLpSj_h3UUjnuY'; // مجلد CURE - Provider Verification Docs على Drive
var FALLBACK_SPREADSHEET_ID = '1SVze2npO8mwXgOpGqiYaA_EM4tru-X3p511iXhewmuw';

function _poJson(obj) {
  if (typeof jsonResponse === 'function') return jsonResponse(obj);
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function _poBook() {
  const id = (typeof CONFIG !== 'undefined' && CONFIG.spreadsheetId) ? CONFIG.spreadsheetId : FALLBACK_SPREADSHEET_ID;
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function saveProviderOnboarding(params) {
  params = (params && params.parameter) ? params.parameter : (params || {});
  if (!params.provider_payload) {
    return _poJson({
      error: 'missing_provider_payload',
      hint: 'هذه الدالة تُستدعى عبر POST من الموقع. للاختبار من المحرر، اختر دالة testSaveProviderOnboarding واضغط تشغيل.'
    });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const rec = JSON.parse(params.provider_payload || '{}');
    if (rec.version === 'cure-provider-2' && rec.id && rec.sheets) {
      return saveProviderOnboardingV2_(_poBook(), rec);
    }
    if (!rec.id || !rec.answers) return _poJson({ error: 'invalid_payload' });

    const book = _poBook();
    const a = rec.answers || {};
    const s = rec.scores || {};
    const v = rec.verification || {};
    const join = val => Array.isArray(val) ? val.join(' | ') : (val || '');

    if (rec.track === 'caregiver') {
      const cgHeaders = [
        'رقم الطلب', 'تاريخ التقديم', 'حالة القبول', 'التوصية الداخلية',
        'الاسم بالكامل', 'السن', 'النوع', 'الهاتف الأساسي', 'رقم واتساب',
        'المحافظة', 'المدينة / المركز', 'المنطقة / الحي', 'العنوان بالتفصيل', 'وسيلة المواصلات', 'Lat', 'Lng',
        'نوع المرافق (غير طبي)',
        'خبرة كبار السن', 'محدودي الحركة', 'المساعدة بالحركة', 'الأنشطة اليومية', 'الزهايمر',
        'خبرة الأطفال', 'فئات أعمار الأطفال', 'الالتزام بجدول يومي', 'ذوي الاحتياجات الخاصة',
        'فئات التأهيل', 'خبرة التوحد', 'إعاقات حركية/ذهنية', 'تدريبات متخصصة', 'تنفيذ خطة المختص',
        'مدى التوافر', 'الأيام المتاحة', 'الفترات المتاحة', 'الطلبات الطارئة',
        'تقييم الكفاءة', 'رضا المرضى', 'شكاوى سابقة', 'إلغاء من المقدم', 'إلغاء من المريض', 'المرجع المهني',
        'كيف تعرفت على CURE', 'سبب الانضمام', 'عمل بمنصة رقمية', 'هاتف وإنترنت', 'مشاركة الموقع GPS', 'الالتزام بالسياسات', 'ملاحظات إضافية',
        'Identity Verification', 'Availability', 'Geographic Coverage', 'Professional Readiness',
        'Reliability (Initial)', 'Initial Score (/100)'
      ];
      const sheet = getOrCreateSheet(book, 'Caregivers_Ops', cgHeaders);
      sheet.appendRow([
        rec.id, rec.submitted_at, 'طلب جديد', s.internal_recommendation || '',
        a.full_name || '', a.age || '', a.gender || '', a.phone_primary || '', a.phone_whatsapp || '',
        a.governorate || '', a.city_center || '', a.district || '', a.address_detail || '', a.has_transport || '', a.home_lat || '', a.home_lng || '',
        rec.provider_type_label || '',
        a.cg_elderly_exp || '', a.cg_elderly_mobility_pts || '', a.cg_elderly_transfer || '', a.cg_elderly_adl || '', a.cg_elderly_dementia || '',
        a.cg_child_exp || '', join(a.cg_child_ages), a.cg_child_schedule || '', a.cg_child_special || '',
        a.cg_rehab_groups || '', a.cg_rehab_autism || '', a.cg_rehab_disabilities || '', a.cg_rehab_training || '', a.cg_rehab_plan || '',
        a.availability_frequency || '', join(a.available_days), join(a.available_shifts), a.emergency_requests || '',
        a.self_rating_competence || '', a.patient_satisfaction_rating || '', a.prior_complaint || '', a.nurse_cancelled_before || '', a.patient_cancelled_before || '', a.professional_reference || '',
        a.referral_source || '', a.why_join_cure || '', a.used_digital_platform || '', a.has_smartphone_internet || '', a.agree_gps_tracking || '', a.readiness_commitments || '', a.additional_notes || '',
        s.identity_verification || '', s.availability || '', s.geographic_coverage || '', s.professional_readiness || '',
        s.reliability_initial || '', s.initial_score_100 || ''
      ]);
    } else {
      const nurseHeaders = [
        'رقم الطلب', 'تاريخ التقديم', 'حالة القبول', 'التوصية الداخلية',
        'التصنيف', 'الاسم بالكامل', 'السن', 'النوع', 'الهاتف الأساسي', 'رقم واتساب',
        'المحافظة', 'المدينة / المركز', 'المنطقة / الحي', 'العنوان بالتفصيل', 'وسيلة المواصلات', 'Lat', 'Lng', 'رابط الخريطة',
        'المؤهل الدراسي', 'ترخيص وزارة الصحة', 'كارنيه نقابة التمريض', 'شهادات تدريب تخصصية', 'تفاصيل الشهادات التخصصية',
        'سنوات الخبرة', 'الوضع الوظيفي الحالي', 'الأقسام السابقة', 'أسماء المستشفيات والمراكز', 'شهادات خبرة موثقة',
        'الخبرة في التمريض المنزلي', 'مناطق التمريض المنزلي', 'مشاكل التمريض المنزلي', 'الخدمات التمريضية المتقنة', 'مستوى الخبرة بالخدمات', 'أكثر الخدمات طلباً',
        'مدى التوافر', 'الأيام المتاحة', 'الفترات المتاحة', 'قبول الطلبات الطارئة',
        'تقييم الكفاءة', 'رضا المرضى', 'شكاوى سابقة', 'إلغاء من الممرض', 'إلغاء من المريض', 'المرجع المهني',
        'كيف تعرفت على CURE', 'سبب الانضمام لـ CURE', 'عمل بمنصة رقمية', 'هاتف ذكي وإنترنت', 'مشاركة الموقع GPS', 'الالتزام بسياسات CURE', 'ملاحظات إضافية',
        'Identity Verification', 'Qualification', 'Experience', 'Service Capability',
        'Availability', 'Geographic Coverage', 'Professional Readiness', 'Reliability (Initial)', 'Initial Score (/100)'
      ];
      const sheet = getOrCreateSheet(book, 'Providers_Ops', nurseHeaders);
      sheet.appendRow([
        rec.id, rec.submitted_at, 'طلب جديد', s.internal_recommendation || '',
        rec.provider_type_label || '', a.full_name || '', a.age || '', a.gender || '', a.phone_primary || '', a.phone_whatsapp || '',
        a.governorate || '', a.city_center || '', a.district || '', a.address_detail || '', a.has_transport || '', a.home_lat || '', a.home_lng || '', a.home_maps_link || '',
        a.education_degree || '', a.license_status || '', a.syndicate_member || '', a.has_certs || '', a.certs_detail || '',
        a.years_experience || '', a.currently_employed || '', join(a.worked_departments), a.previous_hospital_names || '', a.has_experience_certs || '',
        a.home_care_exp || '', join(a.home_care_areas), join(a.home_care_problems), join(a.nurse_services), a.services_skill_level || '', a.most_requested_services || '',
        a.availability_frequency || '', join(a.available_days), join(a.available_shifts), a.emergency_requests || '',
        a.self_rating_competence || '', a.patient_satisfaction_rating || '', a.prior_complaint || '', a.nurse_cancelled_before || '', a.patient_cancelled_before || '', a.professional_reference || '',
        a.referral_source || '', a.why_join_cure || '', a.used_digital_platform || '', a.has_smartphone_internet || '', a.agree_gps_tracking || '', a.readiness_commitments || '', a.additional_notes || '',
        s.identity_verification || '', s.qualification || '', s.experience || '', s.service_capability || '',
        s.availability || '', s.geographic_coverage || '', s.professional_readiness || '', s.reliability_initial || '', s.initial_score_100 || ''
      ]);
    }

    // Upload files to Drive folder if configured
    const fileLinks = {};
    if (PROVIDER_DRIVE_FOLDER_ID && Array.isArray(rec._files_for_upload)) {
      const folder = DriveApp.getFolderById(PROVIDER_DRIVE_FOLDER_ID);
      rec._files_for_upload.forEach(f => {
        if (!f || !f.dataUrl) return;
        const parts = String(f.dataUrl).split(',');
        if (parts.length !== 2) return;
        const bytes = Utilities.base64Decode(parts[1]);
        const blob = Utilities.newBlob(bytes, f.mimeType || 'application/octet-stream', rec.id + '_' + f.key + '_' + f.name);
        const saved = folder.createFile(blob);
        fileLinks[f.key] = saved.getUrl();
      });
    }

    // Verification Sheet (all 10 documents)
    const verHeaders = [
      'رقم الطلب', 'تاريخ التقديم', 'الاسم بالكامل', 'الهاتف الأساسي', 'المسار',
      'صورة شخصية', 'رابط الصورة الشخصية',
      'البطاقة (الأمام)', 'رابط البطاقة (الأمام)',
      'البطاقة (الخلف)', 'رابط البطاقة (الخلف)',
      'شهادة التخرج', 'رابط شهادة التخرج',
      'شهادة الامتياز', 'رابط شهادة الامتياز',
      'ترخيص مزاولة المهنة', 'رابط الترخيص',
      'كارنيه النقابة', 'رابط الكارنيه',
      'فيش جنائي', 'رابط الفيش الجنائي',
      'شهادات الخبرة', 'رابط شهادات الخبرة',
      'السيرة الذاتية CV', 'رابط CV',
      'حالة التحقق', 'ملاحظات اللجنة'
    ];
    const verSheet = getOrCreateSheet(book, 'Providers_Verification', verHeaders);
    verSheet.appendRow([
      rec.id, rec.submitted_at, v.full_name || a.full_name || '', v.phone_primary || a.phone_primary || '', rec.track || '',
      v.doc_personal_photo_uploaded ? 'نعم' : 'لا', fileLinks.doc_personal_photo || v.doc_personal_photo_name || '',
      v.doc_national_id_front_uploaded ? 'نعم' : 'لا', fileLinks.doc_national_id_front || v.doc_national_id_front_name || '',
      v.doc_national_id_back_uploaded ? 'نعم' : 'لا', fileLinks.doc_national_id_back || v.doc_national_id_back_name || '',
      v.doc_degree_uploaded ? 'نعم' : 'لا', fileLinks.doc_degree || v.doc_degree_name || '',
      v.doc_internship_uploaded ? 'نعم' : 'لا', fileLinks.doc_internship || v.doc_internship_name || '',
      v.doc_license_uploaded ? 'نعم' : 'لا', fileLinks.doc_license || v.doc_license_name || '',
      v.doc_syndicate_uploaded ? 'نعم' : 'لا', fileLinks.doc_syndicate || v.doc_syndicate_name || '',
      v.doc_criminal_record_uploaded ? 'نعم' : 'لا', fileLinks.doc_criminal_record || v.doc_criminal_record_name || '',
      v.doc_experience_certs_uploaded ? 'نعم' : 'لا', fileLinks.doc_experience_certs || v.doc_experience_certs_name || '',
      v.doc_cv_uploaded ? 'نعم' : 'لا', fileLinks.doc_cv || v.doc_cv_name || '',
      'قيد مراجعة البيانات', ''
    ]);

    SpreadsheetApp.flush();
    return _poJson({ saved: rec.id });
  } finally {
    lock.releaseLock();
  }
}

function saveProviderOnboardingV2_(book, rec) {
  const fileLinks = {};
  let driveError = '';
  if (PROVIDER_DRIVE_FOLDER_ID && Array.isArray(rec.files) && rec.files.length > 0) {
    try {
      const root = DriveApp.getFolderById(PROVIDER_DRIVE_FOLDER_ID);
      const sub = root.createFolder((rec.id + ' - ' + (rec.folder_label || '')).trim().slice(0, 120));
      fileLinks.__folder = sub.getUrl();
      rec.files.forEach(f => {
        if (!f || !f.dataUrl) return;
        const parts = String(f.dataUrl).split(',');
        if (parts.length !== 2) return;
        const bytes = Utilities.base64Decode(parts[1]);
        const blob = Utilities.newBlob(bytes, f.mimeType || 'application/octet-stream', rec.id + '_' + f.key + '_' + f.name);
        fileLinks[f.key] = sub.createFile(blob).getUrl();
      });
    } catch (driveErr) {
      driveError = String(driveErr && driveErr.message ? driveErr.message : driveErr);
      fileLinks.__folder = 'Drive Error: ' + driveError;
      console.error('[Cure] Drive upload failed:', driveError);
    }
  }

  const fileCols = rec.file_columns || {};
  Object.keys(rec.sheets).forEach(sheetName => {
    const pairs = rec.sheets[sheetName];
    if (!Array.isArray(pairs) || pairs.length === 0) return;
    if (sheetName === 'Providers_Verification') {
      pairs.forEach(pair => {
        Object.keys(fileLinks).forEach(fk => {
          if (fileCols[fk] && pair[0] === fileCols[fk]) pair[1] = fileLinks[fk];
        });
      });
    }
    const headers = pairs.map(p => p[0]);
    const sheet = getOrCreateSheet(book, sheetName, headers);
    const allHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const row = new Array(allHeaders.length).fill('');
    pairs.forEach(p => {
      const idx = allHeaders.indexOf(p[0]);
      if (idx !== -1) row[idx] = p[1] === undefined || p[1] === null ? '' : p[1];
    });
    sheet.appendRow(row);

    if (sheetName === 'Providers_Pipeline' && Array.isArray(rec.pipeline_stages) && rec.pipeline_stages.length > 0) {
      const stageCol = allHeaders.indexOf('المرحلة') + 1;
      if (stageCol > 0) {
        const rule = SpreadsheetApp.newDataValidation().requireValueInList(rec.pipeline_stages, true).build();
        sheet.getRange(sheet.getLastRow(), stageCol).setDataValidation(rule);
      }
    }
  });

  SpreadsheetApp.flush();
  return _poJson({ saved: rec.id, version: rec.version });
}

function getOrCreateSheet(book, name, headers) {
  let sheet = book.getSheetByName(name);
  if (!sheet) {
    sheet = book.insertSheet(name);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length)
      .setBackground('#5256eb')
      .setFontColor('#ffffff')
      .setFontWeight('bold');
    return sheet;
  }
  // If sheet already exists, ensure any new columns are appended to Row 1 cleanly
  const lastCol = sheet.getLastColumn();
  const existing = lastCol > 0 ? sheet.getRange(1, 1, 1, lastCol).getValues()[0] : [];
  const missing = headers.filter(h => existing.indexOf(h) === -1);
  if (missing.length > 0) {
    sheet.getRange(1, lastCol + 1, 1, missing.length)
      .setValues([missing])
      .setBackground('#5256eb')
      .setFontColor('#ffffff')
      .setFontWeight('bold');
  }
  return sheet;
}


function testSaveProviderOnboarding() {
  const sample = {
    id: 'CURE-TEST01',
    submitted_at: new Date().toISOString(),
    track: 'nurse',
    provider_type_label: 'ممرض / ممرضة – خبرة 4 سنوات فأكثر',
    answers: {
      full_name: 'اختبار تجربة النظام',
      age: '27',
      gender: 'ذكر',
      phone_primary: '01070203636',
      phone_whatsapp: '01070203636',
      governorate: 'القاهرة',
      city_center: 'مدينة نصر',
      district: 'عباس العقاد',
      address_detail: 'شارع تجريبي',
      has_transport: 'سيارة',
      education_degree: 'بكالوريوس تمريض',
      license_status: 'سارٍ',
      syndicate_member: 'نعم',
      years_experience: 'أكثر من 5 سنوات',
      currently_employed: 'نعم، دوام جزئي',
      worked_departments: ['ICU – العناية المركزة', 'ER – الطوارئ'],
      previous_hospital_names: 'مستشفى تجريبي',
      has_experience_certs: 'نعم',
      home_care_exp: 'نعم، بشكل مستمر',
      home_care_areas: ['مدينة نصر', 'الشيخ زايد'],
      nurse_services: ['تركيب المحاليل الوريدية (IV Cannulation)', 'رعاية كبار السن'],
      availability_frequency: 'متاح يومياً',
      available_days: ['السبت', 'الأحد'],
      available_shifts: ['صباحاً', 'مساءً'],
      emergency_requests: 'نعم',
      self_rating_competence: '5 – ممتاز',
      patient_satisfaction_rating: '5 – راضٍ جداً',
      prior_complaint: 'لا',
      nurse_cancelled_before: 'لا',
      patient_cancelled_before: 'لا',
      referral_source: 'Facebook',
      why_join_cure: 'اختبار الربط مع جوجل شيت',
      used_digital_platform: 'نعم',
      has_smartphone_internet: 'نعم',
      agree_gps_tracking: 'نعم',
      readiness_commitments: 'نعم'
    },
    scores: {
      identity_verification: 90,
      qualification: 95,
      experience: 100,
      service_capability: 80,
      availability: 90,
      geographic_coverage: 95,
      professional_readiness: 95,
      reliability_initial: 100,
      initial_score_100: 93,
      internal_recommendation: 'طلب جديد (أولوية مراجعة عالية)'
    },
    verification: {
      full_name: 'اختبار تجربة النظام',
      phone_primary: '01070203636'
    }
  };
  const res = saveProviderOnboarding({ provider_payload: JSON.stringify(sample) });
  Logger.log(res.getContent());
}
