const READABLE_SURVEY_SHEET = 'إجابات الاستبيان';
const SURVEY_CHECK_ID = 'c0de0000-0000-4000-8000-000000000001';

function readableSurveyRow(raw) {
  const path = JSON.parse(raw[9]);
  const answers = MARKET_SURVEY_ANSWER_IDS.map((id, index) => {
    const answer = raw[11 + index];
    if (!path.includes(id)) return 'لم يُعرض';
    if (answer === '') return 'لم يُجب';
    const question = SURVEY_QUESTION_LABELS[id];
    if (id === 'amount') return Number(answer);
    if (id === 'trust') {
      return JSON.parse(answer).map(value => question.options[value] || value).join('، ');
    }
    return question.options[answer] || answer;
  });
  return [raw[2], raw[0] === SURVEY_CHECK_ID ? 'رد تجريبي' : 'رد مشارك', ...answers, raw[0]];
}

function saveReadableSurveyRows(book, rawRows) {
  const sheet = book.getSheetByName(READABLE_SURVEY_SHEET) || book.insertSheet(READABLE_SURVEY_SHEET);
  const headers = ['وقت الاستلام', 'نوع الرد',
    ...MARKET_SURVEY_ANSWER_IDS.map(id => SURVEY_QUESTION_LABELS[id].header), 'معرّف الرد'];
  if (!sheet.getLastRow()) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers])
      .setBackground('#5256eb').setFontColor('#ffffff').setFontWeight('bold').setWrap(true);
    sheet.setRightToLeft(true);
    sheet.setFrozenRows(1);
    sheet.setRowHeight(1, 52);
    sheet.setColumnWidth(1, 158);
    sheet.setColumnWidth(2, 100);
    sheet.setColumnWidths(3, MARKET_SURVEY_ANSWER_IDS.length, 175);
    sheet.setColumnWidth(headers.length, 285);
  }

  const start = sheet.getLastRow() + 1;
  const keyColumn = start > 2 && sheet.getRange(2, headers.length, start - 2, 1);
  const rows = rawRows.filter(raw => raw[0] &&
    !(keyColumn && keyColumn.createTextFinder(raw[0]).matchEntireCell(true).findNext()))
    .map(readableSurveyRow);
  const needed = start + rows.length - 1 - sheet.getMaxRows();
  if (needed > 0) sheet.insertRowsAfter(sheet.getMaxRows(), needed);
  if (rows.length) {
    sheet.getRange(start, 1, rows.length, headers.length).setValues(rows).setWrap(true);
    sheet.getRange(start, 1, rows.length).setNumberFormat('dd/mm/yyyy hh:mm');
  }
  return sheet;
}

function backfillReadableSurvey() {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const book = SpreadsheetApp.openById(CONFIG.spreadsheetId);
    const raw = book.getSheetByName('CURE Survey');
    const rows = raw && raw.getLastRow() > 1
      ? raw.getRange(2, 1, raw.getLastRow() - 1, 11 + MARKET_SURVEY_ANSWER_IDS.length).getValues()
      : [];
    const sheet = saveReadableSurveyRows(book, rows);
    SpreadsheetApp.flush();
    return {
      gid: sheet.getSheetId(),
      sourceRows: rows.length,
      readableRows: sheet.getLastRow() - 1,
      headers: sheet.getRange(1, 1, 1, 3).getDisplayValues()[0],
    };
  } finally {
    lock.releaseLock();
  }
}
