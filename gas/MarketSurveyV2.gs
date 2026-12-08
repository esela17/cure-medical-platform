const V2_CORE = ['Q01', 'Q02', 'Q03', 'Q04', 'Q05', 'Q06', 'Q07', 'Q08', 'Q09', 'Q10'];
const V2_READABLE = 'شاركنا تجربتك';
const V2_RAW = 'CURE Survey V2';
const V2_HEADERS = ['منطقة الزيارة', 'المستفيد من الخدمة', 'نوع الاحتياج', 'نتيجة آخر محاولة حجز',
  'من يختار ومن يدفع', 'طريقة البحث عن مقدم الخدمة', 'طريقة الحجز', 'عوامل الثقة',
  'طريقة توفير المستلزمات', 'المشكلة أو سبب التردد'];

function saveMarketSurveyV2(survey) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const book = SpreadsheetApp.openById(CONFIG.spreadsheetId);
    const raw = marketV2Sheet(book, V2_RAW, ['response_id', 'received_at', 'version', 'language',
      'started_at', 'duration_seconds', 'seed', 'market', 'segments', 'module', 'unmet_need',
      'path', 'exposed', 'answers', 'details', 'revision', 'pricing_question', 'price_choice']);
    const readable = marketV2Sheet(book, V2_READABLE, ['معرّف الرد', 'وقت الاستلام', 'نوع الرد', 'لغة الاستبيان',
      'نطاق السوق', 'الاحتياج غير الملبّى', ...V2_HEADERS,
      'المسار أو الوحدة', 'إجابات الأسئلة التخصصية', 'اقتراح المشارك']);
    const ageColumn = 20;
    if (!readable.getRange(1, ageColumn).getValue()) {
      readable.getRange(1, ageColumn).setValue('الفئة العمرية').setWrap(true)
        .setBackground('#5256eb').setFontColor('#ffffff').setFontWeight('bold');
      readable.setColumnWidth(ageColumn, 140);
    }
    if (!raw.getRange(1, 16).getValue()) {
      raw.getRange(1, 16, 1, 2).setValues([['revision', 'pricing_question']])
        .setBackground('#5256eb').setFontColor('#ffffff').setFontWeight('bold');
    }
    if (!raw.getRange(1, 18).getValue()) {
      raw.getRange(1, 18).setValue('price_choice')
        .setBackground('#5256eb').setFontColor('#ffffff').setFontWeight('bold');
    }
    if (!readable.getRange(1, 21).getValue()) {
      readable.getRange(1, 21).setValue('اختبار السعر').setWrap(true)
        .setBackground('#5256eb').setFontColor('#ffffff').setFontWeight('bold');
      readable.setColumnWidth(21, 340);
    }
    if (!readable.getRange(1, 22).getValue()) {
      readable.getRange(1, 22, 1, 2).setValues([['شكل الخدمة المفضل', 'طريقة الحجز المفضلة']])
        .setWrap(true).setBackground('#5256eb').setFontColor('#ffffff').setFontWeight('bold');
      readable.setColumnWidths(22, 2, 230);
    }
    const existing = marketV2Find(raw, survey.id);
    if (existing) {
      const row = raw.getRange(existing.getRow(), 1, 1, 17).getValues()[0];
      survey = { ...survey, language: row[3], revision: row[15], answers: JSON.parse(row[13]), details: JSON.parse(row[14]),
        path: JSON.parse(row[11]), assignment: { market: row[7], segments: JSON.parse(row[8]),
          module: row[9], unmet: row[10], pricing: row[16] } };
      marketV2Readable(readable, survey, row[1]);
    } else {
      const received = new Date();
      const { market, module, segments, unmet } = survey.assignment;
      const priceChoice = survey.revision === 'value-pricing'
        ? { '1': 'accept', '2': 'decline', '3': 'unsure' }[survey.answers[survey.assignment.pricing]] : '';
      raw.appendRow([survey.id, received, survey.version, survey.language, new Date(survey.startedAt),
        Math.round((received - Date.parse(survey.startedAt)) / 1000), survey.arm, market, JSON.stringify(segments),
        module, unmet, JSON.stringify(survey.path), JSON.stringify(survey.exposed),
        JSON.stringify(survey.answers), JSON.stringify(survey.details), survey.revision || '', survey.assignment.pricing || '', priceChoice]);
      marketV2Readable(readable, survey, received);
    }
    const pricing = survey.revision === 'value-pricing' ? marketValuePricingSummary(book) : null;
    SpreadsheetApp.flush();
    return jsonResponse({ saved: survey.id, gid: readable.getSheetId(), pricingGid: pricing?.getSheetId() });
  } finally {
    lock.releaseLock();
  }
}

function marketV2Sheet(book, name, headers) {
  const sheet = book.getSheetByName(name) || book.insertSheet(name);
  if (!sheet.getLastRow()) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setWrap(true)
      .setBackground('#5256eb').setFontColor('#ffffff').setFontWeight('bold');
    sheet.setFrozenRows(1);
    if (name === V2_READABLE) {
      sheet.setRightToLeft(true);
      sheet.setRowHeight(1, 60);
      sheet.setColumnWidths(1, headers.length, 170);
      sheet.setColumnWidth(headers.length - 1, 410);
      sheet.setColumnWidth(headers.length, 290);
    }
  }
  return sheet;
}

function marketV2Find(sheet, id) {
  const count = sheet.getLastRow() - 1;
  return count > 0 && sheet.getRange(2, 1, count, 1).createTextFinder(id).matchEntireCell(true).findNext();
}

function marketV2Readable(sheet, survey, received) {
  if (marketV2Find(sheet, survey.id)) return;
  const modules = { A: 'الراعي عن بُعد', B: 'المريض المستقل', C: 'زيارة سريعة', D: 'التعافي بعد العملية',
    E: 'الرعاية المستمرة', F: 'بدون احتياج حديث', U: 'الزي والهوية', M: 'المستلزمات',
    W: 'الموقع والتطبيق', WA: 'واتساب', P: 'الدفع', DMO: 'بيانات اختيارية', pilot: 'التجربة البحثية' };
  const question = id => SURVEY_V2_LABELS[id];
  const label = id => {
    const value = survey.answers[id];
    if (value === undefined) return 'لم يُعرض';
    if (value === '') return 'لم يُجب';
    if (id === 'R12') return value;
    const text = [value].flat().map(code => question(id).options[code]).join('، ');
    return survey.details[id] ? text + ' (' + survey.details[id] + ')' : text;
  };
  const pricing = survey.assignment.pricing;
  const specialty = survey.path.filter(id => !V2_CORE.includes(id) && !['DMO01', 'OPEN', 'R13', pricing].includes(id))
    .map(id => question(id).title + '\n' + label(id)).join('\n\n');
  const comment = survey.answers.OPEN || '';
  const literal = /^[=+\-@\t\r\n]/.test(comment) ? "'" + comment : comment;
  const row = [survey.id, received, survey.id.startsWith('c0de0000-0000-4000-8000-') ? 'رد تجريبي' : 'رد مشارك',
    survey.language === 'ar' ? 'العربية' : 'الإنجليزية',
    survey.assignment.market === 'core' ? 'زايد وأكتوبر' : 'خارج السوق الأساسي',
    survey.assignment.unmet ? 'نعم' : 'لا', ...V2_CORE.map(label), modules[survey.assignment.module],
    specialty, literal, label('DMO01'), pricing ? question(pricing).title + '\n' + label(pricing) : '',
    ['service-design', 'value-pricing'].includes(survey.revision) ? label('R13') : '',
    ['service-design', 'value-pricing'].includes(survey.revision) ? label('Q07') : ''];
  sheet.appendRow(row);
  const rowIndex = sheet.getLastRow();
  sheet.getRange(rowIndex, 1, 1, row.length).setWrap(true);
  sheet.getRange(rowIndex, 2).setNumberFormat('dd/mm/yyyy hh:mm');
}

function marketValuePricingSummary(book) {
  const title = 'تحليل التسعير';
  const named = book.getSheetByName(title);
  const name = named && named.getLastRow() && named.getRange('C1').getValue() !== 'رمز العرض'
    ? 'تحليل التسعير CURE' : title;
  const existing = book.getSheetByName(name);
  if (existing?.getRange('D2').getFormula()) return existing;
  const sheet = marketV2Sheet(book, name, ['العرض', 'السعر بالجنيه', 'رمز العرض',
    'عدد الردود', 'هيحجز', 'هيرفض', 'مش متأكد', 'نسبة القبول',
    'أثر الميزة عند نفس السعر (نقطة مئوية)', 'أثر رفع السعر (نقطة مئوية)']);
  const raw = "'" + V2_RAW + "'!";
  const rows = SURVEY_VALUE_CELLS.map(([id, label, price], index) => {
    const row = index + 2;
    const base = (index % 2) + 2;
    const criteria = `${raw}P2:P,"value-pricing",${raw}Q2:Q,C${row},${raw}A2:A,"<>c0de0000-0000-4000-8000-*"`;
    const count = choice => `=COUNTIFS(${criteria},${raw}R2:R,"${choice}")`;
    return [label, price, id, `=SUM(E${row}:G${row})`, count('accept'), count('decline'), count('unsure'),
      `=IF(D${row}=0,"",E${row}/D${row})`,
      index >= 2 ? `=IF(OR(D${row}=0,D${base}=0),"",100*(H${row}-H${base}))` : '',
      index % 2 === 1 ? `=IF(OR(D${row}=0,D${row - 1}=0),"",100*(H${row}-H${row - 1}))` : ''];
  });
  sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
  sheet.setRightToLeft(true);
  sheet.setColumnWidths(1, rows[0].length, 115);
  sheet.setColumnWidth(1, 230);
  sheet.setColumnWidths(9, 2, 160);
  sheet.setRowHeight(1, 58);
  sheet.getRange(2, 8, rows.length, 1).setNumberFormat('0.0%');
  sheet.getRange(2, 9, rows.length, 2).setNumberFormat('0.0');
  return sheet;
}
