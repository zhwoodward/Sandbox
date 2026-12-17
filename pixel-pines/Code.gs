// Pixel Pines: CSS Selectors. Free Google backend (Woodward Interactive)
// Lives in Extensions > Apps Script of your own Google Sheet.
// Setup guide: https://zhwoodward.github.io/Sandbox/pixel-pines/setup.html

// 1. Change this to your own teacher key before you deploy.
const TEACHER_KEY = 'CHANGE-ME';

const VERSION = '1.2';
const CODE_CHARS = 'ABCDEFGHJKMNPQRTUVWXYZ2346789'; // no look-alikes (O/0, I/1, S/5)
const MAX_WORK_CHARS = 45000;   // a Sheet cell holds 50,000 characters
const SHEET_EVERY_MS = 30000;   // student work is copied to the Sheet at most this often (the cache is live)
const LESSON_EVERY_MS = 15000;  // same for the teacher's lesson state
const HOURS6 = 21600;           // longest time Google's cache keeps anything

const TABS = {
  Classes: ['code', 'name', 'created', 'session', 'hidden'],
  Lesson: ['code', 'session', 'time', 'state'],
  Work: ['code', 'session', 'device', 'name', 'time', 'screen', 'work'],
  Survey: ['code', 'session', 'time', 'feel', 'most fun', 'confusing', 'again']
};

// Where the lesson page lives. Students and teachers open this page, not the script link.
const PAGE_URL = 'https://zhwoodward.github.io/Sandbox/pixel-pines/';

function doGet() {
  // Optional: if you also added an HTML file named Index, the script link serves the lesson itself.
  try {
    return HtmlService.createHtmlOutputFromFile('Index')
      .setTitle('Pixel Pines: CSS Selectors')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  } catch (e) {
    const link = PAGE_URL + '#teacher';
    return HtmlService.createHtmlOutput('<p style="font:18px sans-serif;padding:24px">Your Pixel Pines class server is running. Open the <a href="' + link + '" target="_top">teacher page</a> and paste this page\'s address (the one ending in /exec) to connect.</p>')
      .setTitle('Pixel Pines class server');
  }
}

// Lets the page run from another site (e.g. GitHub Pages) and talk to this script.
function doPost(e) {
  let out;
  try {
    out = api(JSON.parse((e && e.postData && e.postData.contents) || '{}'));
  } catch (err) {
    out = { error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out === undefined ? null : out)).setMimeType(ContentService.MimeType.JSON);
}

// The page calls this one function for everything.
function api(req) {
  req = req || {};
  switch (req.action) {
    // students (no key)
    case 'health': return health_();
    case 'checkCode': return checkCode_(req.code);
    case 'join': return join_(req);
    case 'sync': return sync_(req);
    case 'leave': return leave_(req);
    // teacher (key)
    case 'checkKey': checkKey_(req.key); return { ok: true, now: Date.now() };
    case 'classes': checkKey_(req.key); return classes_();
    case 'newClass': checkKey_(req.key); return newClass_(req.name);
    case 'renameClass': checkKey_(req.key); return renameClass_(req.code, req.name);
    case 'hideClass': checkKey_(req.key); return hideClass_(req.code);
    case 'open': checkKey_(req.key); return open_(req.code);
    case 'newSession': checkKey_(req.key); return newSession_(req.code, req.state);
    case 'setState': checkKey_(req.key); return setState_(req.code, req.state);
    case 'class': checkKey_(req.key); return class_(req.code, Number(req.since) || 0);
    case 'kick': checkKey_(req.key); return kick_(req.code, req.dev);
  }
  throw new Error('Unknown action');
}

// ---------- helpers ----------
function tab_(name) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    const head = TABS[name];
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), head.length).setNumberFormat('@'); // plain text only
  } else if (sh.getLastColumn() < TABS[name].length) {
    // an older copy of this script: add the new columns on the right
    sh.getRange(1, 1, 1, TABS[name].length).setValues([TABS[name]]).setFontWeight('bold');
  }
  return sh;
}
// The first w columns of every row, as text.
function rows_(name, w) {
  const sh = tab_(name), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, w || TABS[name].length).getValues().map(function (r) { return r.map(String); });
}
function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function checkKey_(k) {
  if (TEACHER_KEY === 'CHANGE-ME' || String(k || '') !== TEACHER_KEY) throw new Error('Wrong teacher key');
}
// Short, single-line text that a spreadsheet will never read as a formula.
function clean_(s, n) {
  s = String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  return /^[=+\-@']/.test(s) ? "'" + s : s;
}
function plain_(s) { return String(s).replace(/^'/, ''); }
function norm_(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); }
function dev_(d) { return String(d || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40); }
function cache_() { return CacheService.getScriptCache(); }
function getJ_(k) { const v = cache_().get(k); if (!v) return null; try { return JSON.parse(v); } catch (e) { return null; } }
function putJ_(k, o) { cache_().put(k, JSON.stringify(o), HOURS6); }

// ---------- classes ----------
function findClass_(code) {
  code = norm_(code);
  const hit = getJ_('C:' + code);
  if (hit) return hit;
  const r = rows_('Classes');
  for (let i = 0; i < r.length; i++) {
    if (r[i][0] === code) {
      const c = { row: i + 2, code: code, name: plain_(r[i][1]), session: Number(r[i][3]) || 1, hidden: r[i][4] === '1' };
      cache_().put('C:' + code, JSON.stringify(c), 600);
      return c;
    }
  }
  return null;
}
function needClass_(code) {
  const c = findClass_(code);
  if (!c || c.hidden) throw new Error('Unknown class code');
  return c;
}
function classes_() {
  let r = rows_('Classes').filter(function (v) { return v[4] !== '1'; });
  if (!r.length) { newClass_('Class 1'); r = rows_('Classes').filter(function (v) { return v[4] !== '1'; }); }
  return {
    url: ScriptApp.getService().getUrl(), now: Date.now(),
    classes: r.map(function (v) {
      const n = (getJ_('R:' + v[0] + ':' + v[3]) || []).length;
      return { code: v[0], name: plain_(v[1]), t: Number(v[2]) || 0, session: Number(v[3]) || 1, n: n };
    })
  };
}
function newClass_(name) {
  return withLock_(function () {
    const all = rows_('Classes'), have = all.map(function (v) { return v[0]; });
    let code;
    do {
      code = '';
      for (let i = 0; i < 4; i++) code += CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length));
    } while (have.indexOf(code) >= 0);
    const nm = clean_(name, 30) || 'Class ' + (all.length + 1);
    tab_('Classes').appendRow([code, nm, String(Date.now()), '1', '']);
    return { code: code, name: plain_(nm), session: 1, n: 0 };
  });
}
function renameClass_(code, name) {
  const c = needClass_(code), nm = clean_(name, 30);
  if (nm) { tab_('Classes').getRange(c.row, 2).setValue(nm); cache_().remove('C:' + c.code); }
  return { code: c.code, name: nm ? plain_(nm) : c.name };
}
// Hides a class from the list. Its rows stay in the Sheet.
function hideClass_(code) {
  const c = needClass_(code);
  tab_('Classes').getRange(c.row, 5).setValue('1');
  cache_().remove('C:' + c.code);
  return { ok: true };
}
function checkCode_(code) {
  const c = needClass_(code);
  return { code: c.code, name: c.name };
}

// ---------- lesson state (the teacher's screen) ----------
function lesson_(c) {
  let L = getJ_('L:' + c.code);
  if (L && L.session === c.session) return L;
  const r = rows_('Lesson');
  for (let i = 0; i < r.length; i++) {
    if (r[i][0] === c.code && Number(r[i][1]) === c.session) {
      try { L = { session: c.session, v: 1, state: JSON.parse(r[i][3]) }; putJ_('L:' + c.code, L); return L; } catch (e) {}
    }
  }
  return { session: c.session, v: 0, state: null };
}
function saveLessonRow_(c, state, force) {
  const k = 'LS:' + c.code, last = Number(cache_().get(k)) || 0, t = Date.now();
  if (!force && t - last < LESSON_EVERY_MS) return;
  cache_().put(k, String(t), HOURS6);
  const s = JSON.stringify(state);
  if (s.length > MAX_WORK_CHARS) return;
  withLock_(function () {
    const sh = tab_('Lesson'), r = rows_('Lesson', 2);
    for (let i = 0; i < r.length; i++) {
      if (r[i][0] === c.code && Number(r[i][1]) === c.session) { sh.getRange(i + 2, 3, 1, 2).setValues([[String(t), s]]); return; }
    }
    sh.appendRow([c.code, String(c.session), String(t), s]);
  });
}
function setState_(code, state) {
  const c = needClass_(code);
  if (!state || typeof state !== 'object') throw new Error('Missing lesson state');
  const old = getJ_('L:' + c.code), v = (old && old.session === c.session ? old.v : 0) + 1;
  putJ_('L:' + c.code, { session: c.session, v: v, state: state });
  saveLessonRow_(c, state, false);
  return { v: v, now: Date.now() };
}
function open_(code) {
  const c = needClass_(code), L = lesson_(c);
  return { code: c.code, name: c.name, session: c.session, v: L.v, state: L.state, now: Date.now() };
}
// Fresh responses for a new class period. Older rows stay in the Sheet.
function newSession_(code, state) {
  const c = needClass_(code);
  const s = withLock_(function () {
    const n = c.session + 1;
    tab_('Classes').getRange(c.row, 4).setValue(String(n));
    cache_().remove('C:' + c.code);
    return n;
  });
  const c2 = needClass_(code);
  putJ_('L:' + c2.code, { session: s, v: 1, state: state || null });
  if (state) saveLessonRow_(c2, state, true);
  return { code: c2.code, name: c2.name, session: s, v: 1, state: state || null, now: Date.now() };
}

// ---------- students ----------
function rosterKey_(c) { return 'R:' + c.code + ':' + c.session; }
function addToRoster_(c, dev, name) {
  const R = getJ_(rosterKey_(c)) || [];
  for (let i = 0; i < R.length; i++) if (R[i].d === dev) { if (name && R[i].n !== name) { return withLock_(function () { const R2 = getJ_(rosterKey_(c)) || R; R2.forEach(function (x) { if (x.d === dev) x.n = name; }); putJ_(rosterKey_(c), R2); }); } return; }
  withLock_(function () {
    const R2 = getJ_(rosterKey_(c)) || rosterFromSheet_(c);
    if (!R2.some(function (x) { return x.d === dev; })) R2.push({ d: dev, n: name });
    putJ_(rosterKey_(c), R2);
  });
}
function join_(req) {
  const c = needClass_(req.code), dev = dev_(req.dev), name = plain_(clean_(req.name, 30));
  if (!dev) throw new Error('Missing device id');
  if (!name) throw new Error('Type your name');
  unmarkGone_(c, dev);
  addToRoster_(c, dev, name);
  putJ_('P:' + c.code + ':' + c.session + ':' + dev, { t: Date.now(), sl: 0, n: name });
  const L = lesson_(c);
  // a student who rejoins on a new device or after a reload gets their saved work back
  const w = getJ_('W:' + c.code + ':' + c.session + ':' + dev);
  // last lesson's town, so Lesson 2 starts from the town each student built before
  const prev = w ? null : prevTown_(c, dev, name);
  return { code: c.code, name: c.name, session: c.session, v: L.v, state: L.state, work: w ? w.w : null, prev: prev, now: Date.now() };
}
// The newest town this student saved in an earlier class period of this class:
// first by this device, then by the same first name (the page asks the student to confirm it).
function prevTown_(c, dev, name) {
  if (c.session < 2) return null;
  const hit = getJ_('PT:' + c.code + ':' + c.session + ':' + dev);
  if (hit) return hit.none ? null : hit;
  const sh = tab_('Work'), n = sh.getLastRow() - 1, nm0 = String(name || '').trim().toLowerCase();
  let byDev = null, byName = null;
  // newest first: Google's cache has the latest copy (the Sheet can be up to 30 seconds behind)
  const fromW = function (w, s) { const css = w && w.s9 && w.s9.css ? String(w.s9.css) : ''; return (css || (w && w.seed)) ? { css: css, seed: (w && w.seed) || 0, s: s } : null; };
  for (let s = c.session - 1; s >= 1 && s >= c.session - 3; s--) {
    const mine = getJ_('W:' + c.code + ':' + s + ':' + dev);
    if (!byDev && mine) byDev = fromW(mine.w, s);
    if (!byName && nm0) {
      const R = getJ_('R:' + c.code + ':' + s) || [];
      for (let i = R.length - 1; i >= 0; i--) {
        if (String(R[i].n || '').trim().toLowerCase() !== nm0 || R[i].d === dev) continue;
        const o = getJ_('W:' + c.code + ':' + s + ':' + R[i].d);
        if (o) { byName = fromW(o.w, s); if (byName) break; }
      }
    }
  }
  if (n >= 1) {
    const r = sh.getRange(2, 1, n, 7).getValues(), nm = nm0;
    for (let i = r.length - 1; i >= 0; i--) {
      const v = r[i];
      if (String(v[0]) !== c.code || !(Number(v[1]) < c.session)) continue;
      const isDev = String(v[2]) === dev, isName = nm && plain_(String(v[3])).trim().toLowerCase() === nm;
      if (!isDev && !isName) continue;
      let w = null;
      try { w = JSON.parse(String(v[6])); } catch (e) { continue; }
      const css = w && w.s9 && w.s9.css ? String(w.s9.css) : '';
      if (!css && !(w && w.seed)) continue;
      const t = { css: css, seed: w.seed || 0, s: Number(v[1]) };
      if (isDev && (!byDev || t.s > byDev.s)) byDev = t;
      if (isName && !isDev && (!byName || t.s > byName.s)) byName = t;
    }
  }
  const out = byDev ? { css: byDev.css, seed: byDev.seed, by: 'device' } : byName ? { css: byName.css, seed: byName.seed, by: 'name' } : null;
  cache_().put('PT:' + c.code + ':' + c.session + ':' + dev, JSON.stringify(out || { none: true }), 600);
  return out;
}
function sync_(req) {
  const c = needClass_(req.code), dev = dev_(req.dev), t = Date.now();
  if (!dev) throw new Error('Missing device id');
  if (Number(req.session) !== c.session) return { stale: true, session: c.session, now: t };
  const name = plain_(clean_(req.name, 30)), sl = Math.max(0, Math.min(40, Number(req.sl) || 0));
  const pre = c.code + ':' + c.session + ':' + dev;
  if (cache_().get('K:' + pre)) return { kicked: true, now: t };
  putJ_('P:' + pre, { t: t, sl: sl, n: name });
  if (req.work && typeof req.work === 'object') {
    const s = JSON.stringify(req.work);
    if (s.length > MAX_WORK_CHARS) throw new Error('Too much work to save');
    putJ_('W:' + pre, { t: t, w: req.work });
    addToRoster_(c, dev, name);
    const last = Number(cache_().get('WS:' + pre)) || 0;
    if (req.imp || t - last > SHEET_EVERY_MS) { cache_().put('WS:' + pre, String(t), HOURS6); saveWorkRow_(c, dev, name, sl, s, t); }
  }
  if (req.survey && typeof req.survey === 'object' && !cache_().get('SV:' + pre)) {
    cache_().put('SV:' + pre, '1', HOURS6);
    const sv = req.survey;
    tab_('Survey').appendRow([c.code, String(c.session), String(t), clean_(sv.feel, 20), clean_(sv.fun, 30), clean_(sv.note, 300), clean_(sv.again, 20)]);
  }
  const L = lesson_(c), out = { v: L.v, now: t };
  if (Number(req.v) !== L.v) out.state = L.state;
  return out;
}
function saveWorkRow_(c, dev, name, sl, s, t) {
  withLock_(function () {
    const sh = tab_('Work'), r = rows_('Work', 3), row = [c.code, String(c.session), dev, clean_(name, 30), String(t), String(sl), s];
    for (let i = r.length - 1; i >= 0; i--) {
      if (r[i][0] === c.code && Number(r[i][1]) === c.session && r[i][2] === dev) { sh.getRange(i + 2, 1, 1, row.length).setValues([row]); return; }
    }
    sh.appendRow(row);
  });
}
// ---------- leaving the class ----------
// A student who taps "Leave this class", or whom the teacher removes, comes off the lobby list.
// Their saved work stays in the Sheet. Joining again puts them back.
function dropFromRoster_(c, dev) {
  withLock_(function () {
    const R = (getJ_(rosterKey_(c)) || rosterFromSheet_(c)).filter(function (x) { return x.d !== dev; });
    putJ_(rosterKey_(c), R);
    const X = getJ_('X:' + c.code + ':' + c.session) || [];
    if (X.indexOf(dev) < 0) { X.push(dev); putJ_('X:' + c.code + ':' + c.session, X); }
  });
  cache_().remove('P:' + c.code + ':' + c.session + ':' + dev);
}
function unmarkGone_(c, dev) {
  const pre = c.code + ':' + c.session + ':' + dev;
  cache_().remove('K:' + pre);
  const X = getJ_('X:' + c.code + ':' + c.session);
  if (X && X.indexOf(dev) >= 0) withLock_(function () { const X2 = (getJ_('X:' + c.code + ':' + c.session) || []).filter(function (d) { return d !== dev; }); putJ_('X:' + c.code + ':' + c.session, X2); });
}
function leave_(req) {
  const c = needClass_(req.code), dev = dev_(req.dev);
  if (!dev) throw new Error('Missing device id');
  if (Number(req.session) === c.session) dropFromRoster_(c, dev);
  return { ok: true, now: Date.now() };
}
function kick_(code, devIn) {
  const c = needClass_(code), dev = dev_(devIn);
  if (!dev) throw new Error('Missing device id');
  dropFromRoster_(c, dev);
  cache_().put('K:' + c.code + ':' + c.session + ':' + dev, '1', HOURS6);
  return { ok: true, now: Date.now() };
}

// If Google's cache dropped the class list, rebuild it from the Sheet.
function rosterFromSheet_(c) {
  const sh = tab_('Work'), n = sh.getLastRow() - 1, R = [];
  if (n < 1) return R;
  const r = sh.getRange(2, 1, n, 7).getValues(), gone = {};
  (getJ_('X:' + c.code + ':' + c.session) || []).forEach(function (d) { gone[d] = 1; });
  r.forEach(function (v) {
    if (String(v[0]) === c.code && Number(v[1]) === c.session) {
      const dev = String(v[2]);
      if (gone[dev]) return;
      R.push({ d: dev, n: plain_(String(v[3])) });
      const pre = c.code + ':' + c.session + ':' + dev;
      if (!cache_().get('W:' + pre)) { try { putJ_('W:' + pre, { t: Number(v[4]) || 0, w: JSON.parse(String(v[6])) }); } catch (e) {} }
    }
  });
  return R;
}

// ---------- teacher: who's in and their work ----------
function class_(code, since) {
  const c = needClass_(code);
  let R = getJ_(rosterKey_(c));
  if (!R) { R = withLock_(function () { const r = rosterFromSheet_(c); putJ_(rosterKey_(c), r); return r; }); }
  const keys = [];
  R.forEach(function (x) { const pre = c.code + ':' + c.session + ':' + x.d; keys.push('P:' + pre, 'W:' + pre); });
  const got = keys.length ? cache_().getAll(keys) : {}, t = Date.now(), works = {};
  const roster = R.map(function (x) {
    const pre = c.code + ':' + c.session + ':' + x.d;
    let p = null, w = null;
    try { p = got['P:' + pre] ? JSON.parse(got['P:' + pre]) : null; } catch (e) {}
    try { w = got['W:' + pre] ? JSON.parse(got['W:' + pre]) : null; } catch (e) {}
    if (w && w.t > since) works[x.d] = w;
    return { id: x.d, name: (p && p.n) || x.n, seen: p ? p.t : 0, sl: p ? p.sl : 0, wt: w ? w.t : 0 };
  });
  return { session: c.session, roster: roster, works: works, now: t };
}

function health_() {
  const out = { server: true, version: VERSION, keySet: TEACHER_KEY !== 'CHANGE-ME' && String(TEACHER_KEY).length >= 3, sheet: false, cache: false };
  try { Object.keys(TABS).forEach(tab_); out.sheet = true; } catch (e) { out.sheetErr = String(e.message || e); }
  try { cache_().put('health', '1', 60); out.cache = cache_().get('health') === '1'; } catch (e) { out.cacheErr = String(e.message || e); }
  return out;
}
