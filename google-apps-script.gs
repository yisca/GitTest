/**
 * BE CAL – חיבור האתר לגוגל שיטס
 * ---------------------------------
 * גיליון אחד עם שלוש לשוניות:
 *   פניות   – כל פנייה מהטופס באתר נשמרת כאן אוטומטית
 *   נכסים   – הנכסים הזמינים שמוצגים באתר (אתם ממלאים)
 *   המלצות  – המלצות לקוחות שמוצגות באתר (אתם ממלאים)
 *
 * הוראות התקנה מלאות: GOOGLE-SHEETS-SETUP.md
 */

var SHEETS = {
  leads:    { name: 'פניות',  headers: ['תאריך', 'שם', 'טלפון', 'עיר או אזור', 'שירות מבוקש', 'הודעה', 'עמוד', 'טופל'] },
  listings: { name: 'נכסים',  headers: ['כותרת', 'סוג', 'מחיר', 'פרויקט', 'עיר', 'חדרים', 'שטח', 'קומה', 'תמונה', 'פעיל'] },
  reviews:  { name: 'המלצות', headers: ['שם', 'המלצה', 'פרויקט', 'פעיל'] }
};

/** הפעילו פעם אחת מהעורך: יוצר את הלשוניות והכותרות. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEETS).forEach(function (k) {
    var cfg = SHEETS[k];
    var sh = ss.getSheetByName(cfg.name) || ss.insertSheet(cfg.name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(cfg.headers);
      sh.getRange(1, 1, 1, cfg.headers.length).setFontWeight('bold').setBackground('#0f2943').setFontColor('#ffffff');
      sh.setFrozenRows(1);
      sh.setRightToLeft(true);
    }
  });
}

/** האתר קורא מכאן את הנכסים וההמלצות. */
function doGet() {
  var out = { listings: readSheet_(SHEETS.listings.name), reviews: readSheet_(SHEETS.reviews.name) };
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** האתר שולח לכאן כל פנייה מהטופס. */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var data = {};
    try { data = JSON.parse(e.postData.contents || '{}'); } catch (err) {}
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.leads.name);
    if (!sh) { setup(); sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.leads.name); }
    var clean = function (v) { v = String(v == null ? '' : v).slice(0, 2000); return /^[=+\-@]/.test(v) ? "'" + v : v; };
    sh.appendRow([
      new Date(),
      clean(data['שם']), clean(data['טלפון']), clean(data['עיר או אזור']),
      clean(data['שירות מבוקש']), clean(data['הודעה']), clean(data['עמוד']), ''
    ]);
    notify_(data);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/** שולח מייל על כל פנייה חדשה לבעל הגיליון. למחוק את השורה בתוך doPost אם לא רוצים. */
function notify_(data) {
  try {
    var to = Session.getEffectiveUser().getEmail();
    if (!to) return;
    var body = Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
    MailApp.sendEmail(to, 'פנייה חדשה מהאתר – ' + (data['שם'] || ''), body);
  } catch (err) {}
}

function readSheet_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  var rows = sh.getDataRange().getDisplayValues();
  var head = rows.shift();
  return rows
    .filter(function (r) { return r.join('').trim() !== ''; })
    .map(function (r) { var o = {}; head.forEach(function (h, i) { o[h] = r[i]; }); return o; });
}
