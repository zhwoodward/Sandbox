/**
 * Script Speedrun: teacher backend (Google Sheet + Apps Script).
 *
 * Students' Script Speedrun (the SCORM package in Canvas) sends progress and work here.
 * Everything lands in YOUR Google Sheet. Nothing goes anywhere else.
 *
 * Tabs this creates:
 *   Students  one row per student, updated as they work
 *   Settings  the Canvas submit link and the sync key
 *   Survey    one row per student who sends the end-of-lesson review
 *
 * Menu: Script Speedrun > Open dashboard
 */

const TAB_STUDENTS = 'Students';
const TAB_SETTINGS = 'Settings';
const COLS = ['Student ID', 'Name', 'Hidden', 'Step', 'Step name', 'Progress %', 'Topic', 'Question',
  'Words', 'Est. seconds', 'Read aloud', 'Downloaded', 'Submit clicked', 'Started', 'Last active', 'Script', 'Sources'];
const C = {}; COLS.forEach((c, i) => C[c] = i);
const TAB_SURVEY = 'Survey';
const SCOLS = ['Student ID', 'Name', 'Sent', 'Helped (1-5)', 'Easy (1-5)', 'Helped most', 'Got stuck on', 'Would change'];

/* ---------- menu and setup ---------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Script Speedrun')
    .addItem('Open dashboard', 'openDashboard')
    .addItem('Set up tabs', 'setup')
    .addToUi();
}

function setup() {
  const ss = SpreadsheetApp.getActive();
  let st = ss.getSheetByName(TAB_STUDENTS);
  if (!st) st = ss.insertSheet(TAB_STUDENTS);
  if (st.getLastRow() === 0) {
    st.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold');
    st.setFrozenRows(1);
  }
  let sv = ss.getSheetByName(TAB_SURVEY);
  if (!sv) sv = ss.insertSheet(TAB_SURVEY);
  if (sv.getLastRow() === 0) {
    sv.getRange(1, 1, 1, SCOLS.length).setValues([SCOLS]).setFontWeight('bold');
    sv.setFrozenRows(1);
  }
  let se = ss.getSheetByName(TAB_SETTINGS);
  if (!se) se = ss.insertSheet(TAB_SETTINGS);
  if (se.getLastRow() === 0) {
    se.getRange(1, 1, 3, 2).setValues([
      ['Setting', 'Value'],
      ['Submit link', ''],
      ['Sync key', Utilities.getUuid().slice(0, 8)]
    ]);
    se.getRange(1, 1, 1, 2).setFontWeight('bold');
    se.setColumnWidth(1, 140); se.setColumnWidth(2, 420);
  }
  return { ok: true, key: getSetting_('Sync key') };
}

function openDashboard() {
  setup();
  const html = HtmlService.createHtmlOutputFromFile('Dashboard').setWidth(1180).setHeight(760);
  SpreadsheetApp.getUi().showModalDialog(html, 'Script Speedrun: class progress');
}

/* ---------- settings ---------- */
function getSetting_(name) {
  const se = SpreadsheetApp.getActive().getSheetByName(TAB_SETTINGS);
  if (!se) return '';
  const rows = se.getDataRange().getValues();
  for (const r of rows) if (r[0] === name) return String(r[1] || '');
  return '';
}
function setSetting_(name, value) {
  const se = SpreadsheetApp.getActive().getSheetByName(TAB_SETTINGS);
  const rows = se.getDataRange().getValues();
  for (let i = 0; i < rows.length; i++) if (rows[i][0] === name) { se.getRange(i + 1, 2).setValue(value); return; }
  se.appendRow([name, value]);
}

/* ---------- student endpoint (web app) ---------- */
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'config';
  if (action === 'config') return json_({ submitUrl: getSetting_('Submit link') });
  return json_({ ok: true });
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad json' }); }
  const key = getSetting_('Sync key');
  if (key && d.key !== key) return json_({ ok: false, error: 'bad key' });
  if (!d.id) return json_({ ok: false, error: 'no id' });
  upsert_(d);
  if (d.survey && d.survey.at) upsertSurvey_(d);
  return json_({ ok: true });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

const clip_ = (v, n) => String(v == null ? '' : v).slice(0, n || 45000);

function upsert_(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActive();
    let st = ss.getSheetByName(TAB_STUDENTS);
    if (!st) { setup(); st = ss.getSheetByName(TAB_STUDENTS); }
    const id = String(d.id);
    const last = st.getLastRow();
    let row = -1, prev = null;
    if (last > 1) {
      const ids = st.getRange(2, 1, last - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) { row = i + 2; break; }
      if (row > 0) prev = st.getRange(row, 1, 1, COLS.length).getValues()[0];
    }
    const out = new Array(COLS.length).fill('');
    out[C['Student ID']] = id;
    out[C['Name']] = clip_(d.name, 200);
    out[C['Hidden']] = prev ? prev[C['Hidden']] : false;
    out[C['Step']] = Number(d.step) || '';
    out[C['Step name']] = clip_(d.stepName, 60);
    out[C['Progress %']] = Number(d.pct) || 0;
    out[C['Topic']] = clip_(d.topic, 500);
    out[C['Question']] = clip_(d.question, 1000);
    out[C['Words']] = Number(d.words) || 0;
    out[C['Est. seconds']] = Number(d.secs) || 0;
    out[C['Read aloud']] = !!d.readAloud;
    out[C['Downloaded']] = Number(d.downloads) || 0;
    out[C['Submit clicked']] = Number(d.submits) || 0;
    out[C['Started']] = prev && prev[C['Started']] ? prev[C['Started']] : (d.started ? new Date(Number(d.started)) : new Date());
    out[C['Last active']] = d.last ? new Date(Number(d.last)) : new Date();
    out[C['Script']] = clip_(d.script);
    out[C['Sources']] = clip_(d.sources, 5000);
    if (row > 0) st.getRange(row, 1, 1, COLS.length).setValues([out]);
    else st.appendRow(out);
  } finally {
    lock.releaseLock();
  }
}

function upsertSurvey_(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActive();
    let sv = ss.getSheetByName(TAB_SURVEY);
    if (!sv) { setup(); sv = ss.getSheetByName(TAB_SURVEY); }
    const v = d.survey, id = String(d.id);
    const out = [id, clip_(d.name, 200), new Date(Number(v.at) || Date.now()), Number(v.helpful) || '', Number(v.easy) || '', clip_(v.best, 100), clip_(v.stuck, 100), clip_(v.more, 1000)];
    const last = sv.getLastRow();
    if (last > 1) {
      const ids = sv.getRange(2, 1, last - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) { sv.getRange(i + 2, 1, 1, SCOLS.length).setValues([out]); return; }
    }
    sv.appendRow(out);
  } finally {
    lock.releaseLock();
  }
}

/* ---------- dashboard (runs as the teacher, inside the Sheet) ---------- */
function getDashboard() {
  setup();
  const st = SpreadsheetApp.getActive().getSheetByName(TAB_STUDENTS);
  const last = st.getLastRow();
  const rows = last > 1 ? st.getRange(2, 1, last - 1, COLS.length).getValues() : [];
  const students = rows.filter(r => r[0] !== '').map(r => ({
    id: String(r[C['Student ID']]), name: String(r[C['Name']]), hidden: r[C['Hidden']] === true || String(r[C['Hidden']]).toUpperCase() === 'TRUE',
    step: Number(r[C['Step']]) || 0, stepName: String(r[C['Step name']]), pct: Number(r[C['Progress %']]) || 0,
    topic: String(r[C['Topic']]), question: String(r[C['Question']]), words: Number(r[C['Words']]) || 0, secs: Number(r[C['Est. seconds']]) || 0,
    readAloud: r[C['Read aloud']] === true || String(r[C['Read aloud']]).toUpperCase() === 'TRUE',
    downloads: Number(r[C['Downloaded']]) || 0, submits: Number(r[C['Submit clicked']]) || 0,
    started: r[C['Started']] instanceof Date ? r[C['Started']].getTime() : 0,
    last: r[C['Last active']] instanceof Date ? r[C['Last active']].getTime() : 0,
    script: String(r[C['Script']]), sources: String(r[C['Sources']])
  }));
  const sv = SpreadsheetApp.getActive().getSheetByName(TAB_SURVEY), sl = sv ? sv.getLastRow() : 0;
  const survey = sl > 1 ? sv.getRange(2, 1, sl - 1, SCOLS.length).getValues().filter(r => r[0] !== '').map(r => ({
    id: String(r[0]), name: String(r[1]), at: r[2] instanceof Date ? r[2].getTime() : 0, helpful: Number(r[3]) || 0, easy: Number(r[4]) || 0,
    best: String(r[5]), stuck: String(r[6]), more: String(r[7]) })) : [];
  return { students, survey, submitUrl: getSetting_('Submit link'), key: getSetting_('Sync key'), now: Date.now() };
}

function setHidden(id, hidden) {
  const st = SpreadsheetApp.getActive().getSheetByName(TAB_STUDENTS);
  const last = st.getLastRow(); if (last < 2) return false;
  const ids = st.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) { st.getRange(i + 2, C['Hidden'] + 1).setValue(!!hidden); return true; }
  return false;
}

function setManyHidden(ids, hidden) {
  ids.forEach(id => setHidden(id, hidden));
  return true;
}

function saveSubmitLink(url) {
  url = String(url || '').trim();
  if (url && !/^https?:\/\//i.test(url)) throw new Error('The link should start with https://');
  setSetting_('Submit link', url);
  return url;
}
