function saveMarketSurveyContact(contact) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const book = SpreadsheetApp.openById(CONFIG.spreadsheetId);
    const sheet = marketV2Sheet(book, 'طلبات التواصل', ['معرّف الطلب', 'وقت الإرسال', 'الاسم الاختياري',
      'رقم الهاتف', 'مهتم بالعمل أو التدريب', 'لغة النموذج', 'نوع الطلب']);
    if (!marketV2Find(sheet, contact.id)) {
      const name = /^[=+\-@\t\r\n]/.test(contact.name) ? "'" + contact.name : contact.name;
      sheet.appendRow([contact.id, new Date(), name, "'" + contact.phone,
        contact.opportunity === 'yes' ? 'نعم' : 'لا',
        contact.language === 'ar' ? 'العربية' : 'الإنجليزية',
        contact.id.startsWith('c0de0000-0000-4000-8000-') ? 'رد تجريبي' : 'طلب تواصل']);
      sheet.setRightToLeft(true);
      sheet.getRange(sheet.getLastRow(), 2).setNumberFormat('dd/mm/yyyy hh:mm');
    }
    SpreadsheetApp.flush();
    return jsonResponse({ saved: contact.id, gid: sheet.getSheetId() });
  } finally {
    lock.releaseLock();
  }
}
