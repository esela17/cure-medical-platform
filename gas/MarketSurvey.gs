const MARKET_SURVEY_ANSWER_IDS = ['area', 'role', 'experience', 'service', 'source', 'barrier', 'trust',
  'channel', 'supplies', 'continuity', 'tradeoff', 'payer', 'amount', 'bundle', 'booking'];

function saveMarketSurvey(params) {
  const token = PropertiesService.getScriptProperties().getProperty('SURVEY_INGEST_TOKEN');
  if (!token || token !== params.token) return jsonResponse({ error: 'unauthorized' });
  const survey = JSON.parse(params.survey_payload);
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const book = SpreadsheetApp.openById(CONFIG.spreadsheetId);
    const sheet = book.getSheetByName('CURE Survey') || book.insertSheet('CURE Survey');
    if (!sheet.getLastRow()) {
      sheet.appendRow(['response_id', 'version', 'received_at', 'started_at', 'duration_seconds',
        'arm', 'reverse_tradeoff', 'status', 'quality_flags', 'path', 'exposed', ...MARKET_SURVEY_ANSWER_IDS]);
      sheet.setFrozenRows(1);
    }
    const count = sheet.getLastRow() - 1;
    const existing = count > 0 && sheet.getRange(2, 1, count, 1).createTextFinder(survey.id).matchEntireCell(true).findNext();
    if (existing) {
      const row = sheet.getRange(existing.getRow(), 1, 1, 11 + MARKET_SURVEY_ANSWER_IDS.length).getValues()[0];
      saveReadableSurveyRows(book, [row]);
      SpreadsheetApp.flush();
      return jsonResponse({ saved: survey.id });
    }
    const received = new Date();
    const seconds = Math.round((received.getTime() - Date.parse(survey.startedAt)) / 1000);
    const row = [survey.id, survey.version, received, new Date(survey.startedAt), seconds,
      survey.arm, survey.reverseTradeoff, 'completed', seconds < 20 ? 'short_duration' : '',
      JSON.stringify(survey.path), JSON.stringify(survey.exposed),
      ...MARKET_SURVEY_ANSWER_IDS.map(id => Array.isArray(survey.answers[id]) ? JSON.stringify(survey.answers[id]) : (survey.answers[id] || '')),
    ];
    sheet.appendRow(row);
    saveReadableSurveyRows(book, [row]);
    SpreadsheetApp.flush();
    return jsonResponse({ saved: survey.id });
  } finally {
    lock.releaseLock();
  }
}
