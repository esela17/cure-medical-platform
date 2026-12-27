// ═══════════════════════════════════════════════════════════════════
//   CURE — Provider Onboarding Google Apps Script Module
//   أضف هذا الملف داخل نفس مشروع Apps Script مع Code.gs
//   ثم أضف داخل doPost(e) في Code.gs:
//     if (formType === 'provider_onboarding') return saveProviderOnboarding(params);
//
//   ينشئ تلقائياً 3 شيتات منفصلة طبقاً لسياسة الأمان والحوكمة:
//   1. Providers_Ops          (الممرضين + المؤشرات الـ 8 + حالة القبول — بدون مستندات)
//   2. Caregivers_Ops         (المرافقين غير الطبيين — تقييم منفصل تماماً عن الممرضين)
//   3. Providers_Verification (روابط المستندات الحساسة في Drive للجنة التحقق فقط)
// ═══════════════════════════════════════════════════════════════════

const PROVIDER_DRIVE_FOLDER_ID = ''; // اختياري: ضع ID مجلد Drive الخاص بمستندات التحقق

function saveProviderOnboarding(params) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const rec = JSON.parse(params.provider_payload || '{}');
    if (!rec.id || !rec.answers) return jsonResponse({ error: 'invalid_payload' });

    const book = SpreadsheetApp.openById(CONFIG.spreadsheetId);
    const a = rec.answers || {};
    const s = rec.scores || {};
    const v = rec.verification || {};
    const join = val => Array.isArray(val) ? val.join(' | ') : (val || '');

    // 1. Operational Sheet (Separated: Nurses vs Caregivers)
    if (rec.track === 'caregiver') {
      const sheet = getOrCreateSheet(book, 'Caregivers_Ops', [
        'رقم الطلب', 'تاريخ التقديم', 'حالة القبول', 'التوصية الداخلية',
        'الاسم بالكامل', 'الهاتف الأساسي', 'هاتف الطوارئ', 'تاريخ الميلاد', 'النوع',
        'المحافظة', 'المدينة / المركز', 'المنطقة / الحي', 'Lat', 'Lng',
        'نوع المرافق (غير طبي)',
        'خبرة كبار السن', 'محدودي الحركة', 'المساعدة بالحركة', 'الأنشطة اليومية', 'الزهايمر',
        'خبرة الأطفال', 'فئات أعمار الأطفال', 'الالتزام بجدول يومي', 'ذوي الاحتياجات الخاصة',
        'فئات التأهيل', 'خبرة التوحد', 'إعاقات حركية/ذهنية', 'تدريبات متخصصة', 'تنفيذ خطة المختص',
        'نظام العمل', 'الأيام المتاحة', 'الفترات المتاحة', 'أقصى مسافة', 'زمن الوصول', 'وسيلة الانتقال',
        'Identity Verification', 'Availability', 'Geographic Coverage', 'Professional Readiness',
        'Reliability (Initial)', 'Initial Score (/100)'
      ]);
      sheet.appendRow([
        rec.id, rec.submitted_at, 'طلب جديد', s.internal_recommendation || '',
        a.full_name || '', a.phone_primary || '', a.phone_emergency || '', a.dob || '', a.gender || '',
        a.governorate || '', a.city_center || '', a.district || '', a.home_lat || '', a.home_lng || '',
        rec.provider_type_label || '',
        a.cg_elderly_exp || '', a.cg_elderly_mobility_pts || '', a.cg_elderly_transfer || '', a.cg_elderly_adl || '', a.cg_elderly_dementia || '',
        a.cg_child_exp || '', join(a.cg_child_ages), a.cg_child_schedule || '', a.cg_child_special || '',
        a.cg_rehab_groups || '', a.cg_rehab_autism || '', a.cg_rehab_disabilities || '', a.cg_rehab_training || '', a.cg_rehab_plan || '',
        a.work_mode || '', join(a.available_days), join(a.available_shifts), a.max_distance || '', a.arrival_time || '', a.has_transport || '',
        s.identity_verification || '', s.availability || '', s.geographic_coverage || '', s.professional_readiness || '',
        s.reliability_initial || '', s.initial_score_100 || ''
      ]);
    } else {
      const sheet = getOrCreateSheet(book, 'Providers_Ops', [
        'رقم الطلب', 'تاريخ التقديم', 'حالة القبول', 'التوصية الداخلية',
        'الاسم بالكامل', 'الهاتف الأساسي', 'هاتف الطوارئ', 'تاريخ الميلاد', 'النوع',
        'المحافظة', 'المدينة / المركز', 'المنطقة / الحي', 'العنوان التفصيلي', 'Lat', 'Lng',
        'التصنيف', 'المؤهل الدراسي', 'مقيد بالنقابة', 'حالة الترخيص', 'سنوات الخبرة',
        'جهات العمل السابقة', 'يعمل حالياً بجهة أخرى', 'الخدمات المتقنة', 'شهادات/دورات', 'تفاصيل الدورات',
        'نظام العمل', 'الأيام المتاحة', 'الفترات المتاحة', 'يستقبل طوارئ', 'أقصى مسافة', 'انتقال خارج المنطقة',
        'زمن الوصول', 'وسيلة الانتقال',
        'خبرة رعاية منزلية', 'التصرف في التدهور', 'الموافقة على الشروط', 'رابط الخريطة',
        'Identity Verification', 'Qualification', 'Experience', 'Service Capability',
        'Availability', 'Geographic Coverage', 'Professional Readiness', 'Reliability (Initial)', 'Initial Score (/100)'
      ]);
      sheet.appendRow([
        rec.id, rec.submitted_at, 'طلب جديد', s.internal_recommendation || '',
        a.full_name || '', a.phone_primary || '', a.phone_emergency || '', a.dob || '', a.gender || '',
        a.governorate || '', a.city_center || '', a.district || '', a.address_detail || '', a.home_lat || '', a.home_lng || '',
        rec.provider_type_label || '', a.education_degree || '', a.syndicate_member || '', a.license_status || '', a.years_experience || '',
        join(a.previous_workplaces), a.currently_employed || '', join(a.nurse_services), a.has_certs || '', a.certs_detail || '',
        a.work_mode || '', join(a.available_days), join(a.available_shifts), a.emergency_requests || '', a.max_distance || '', a.outside_area || '',
        a.arrival_time || '', a.has_transport || '',
        a.readiness_home_exp || '', a.handle_deterioration || '',
        (a.readiness_commitments === true || a.readiness_commitments === 'yes') ? 'موافق' : 'غير موافق',
        a.home_maps_link || '',
        s.identity_verification || '', s.qualification || '', s.experience || '', s.service_capability || '',
        s.availability || '', s.geographic_coverage || '', s.professional_readiness || '', s.reliability_initial || '', s.initial_score_100 || ''
      ]);
    }

    // 2. Save sensitive documents into private Drive folder (if configured)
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

    // 3. Separate Verification Sheet (Restricted to Verification Team)
    const verSheet = getOrCreateSheet(book, 'Providers_Verification', [
      'رقم الطلب', 'تاريخ التقديم', 'الاسم بالكامل', 'الهاتف الأساسي', 'المسار',
      'صورة المؤهل', 'رابط المؤهل', 'إثبات القيد/الترخيص', 'رابط الترخيص',
      'بطاقة الهوية', 'رابط الهوية', 'حالة التحقق', 'ملاحظات اللجنة'
    ]);
    verSheet.appendRow([
      rec.id, rec.submitted_at, v.full_name || a.full_name || '', v.phone_primary || a.phone_primary || '', rec.track || '',
      v.doc_degree_uploaded ? 'نعم' : 'لا', fileLinks.doc_degree || v.doc_degree_name || '',
      v.doc_license_uploaded ? 'نعم' : 'لا', fileLinks.doc_license || v.doc_license_name || '',
      v.doc_national_id_uploaded ? 'نعم' : 'لا', fileLinks.doc_national_id || v.doc_national_id_name || '',
      'قيد مراجعة البيانات', ''
    ]);

    SpreadsheetApp.flush();
    return jsonResponse({ saved: rec.id });
  } finally {
    lock.releaseLock();
  }
}

function getOrCreateSheet(book, name, headers) {
  let sheet = book.getSheetByName(name);
  if (!sheet) {
    sheet = book.insertSheet(name);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}
