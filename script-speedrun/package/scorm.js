/* Script Speedrun: SCORM bridge (SCORM 2004, with SCORM 1.2 fallback).
   Finds the LMS API, reads the learner's id and name, and saves the student's work to cmi.suspend_data.
   Exposes window.LMS. If no LMS is found, LMS.ok is false and the app runs as a normal web page. */
(function () {
  function find(win) {
    for (let n = 0; win && n < 12; n++) {
      try {
        if (win.API_1484_11) return { v: 2004, api: win.API_1484_11 };
        if (win.API) return { v: 12, api: win.API };
      } catch (e) { return null; }
      if (win.parent === win) break;
      win = win.parent;
    }
    return null;
  }
  let f = null;
  try { f = find(window) || (window.opener ? find(window.opener) : null); } catch (e) { f = null; }
  const L = { ok: false };
  if (f) {
    const a = f.api, v = f.v;
    const get = k => { try { return String((v === 2004 ? a.GetValue(k) : a.LMSGetValue(k)) || ''); } catch (e) { return ''; } };
    const set = (k, val) => { try { return v === 2004 ? a.SetValue(k, String(val)) : a.LMSSetValue(k, String(val)); } catch (e) { return 'false'; } };
    const commit = () => { try { v === 2004 ? a.Commit('') : a.LMSCommit(''); } catch (e) {} };
    let init = 'false';
    try { init = String(v === 2004 ? a.Initialize('') : a.LMSInitialize('')); } catch (e) {}
    L.ok = init === 'true';
    if (L.ok) {
      const K = v === 2004
        ? { id: 'cmi.learner_id', name: 'cmi.learner_name', sd: 'cmi.suspend_data', loc: 'cmi.location' }
        : { id: 'cmi.core.student_id', name: 'cmi.core.student_name', sd: 'cmi.suspend_data', loc: 'cmi.core.lesson_location' };
      L.v = v;
      L.id = get(K.id) || 'unknown';
      const raw = get(K.name).trim();
      // LMSs usually send "Last, First". Show it as "First Last".
      L.name = raw.includes(',') ? raw.split(',').map(x => x.trim()).filter(Boolean).reverse().join(' ') : raw;
      L.first = (L.name.split(/\s+/)[0] || '');
      L.load = () => { try { const sd = get(K.sd); return sd ? JSON.parse(sd) : null; } catch (e) { return null; } };
      let ct = 0;
      L.save = rec => {
        const r = Object.assign({}, rec, { events: (rec.events || []).slice(-40) });
        let sd = JSON.stringify(r);
        const max = v === 2004 ? 64000 : 4000;
        if (sd.length > max) { r.events = []; sd = JSON.stringify(r); }
        if (sd.length > max) return false;
        set(K.sd, sd); set(K.loc, String(rec.step));
        if (v === 2004 && typeof rec._pct === 'number') set('cmi.progress_measure', Math.min(1, Math.max(0, rec._pct / 100)).toFixed(2));
        clearTimeout(ct); ct = setTimeout(commit, 2500);
        return true;
      };
      L.status = done => {
        if (v === 2004) set('cmi.completion_status', done ? 'completed' : 'incomplete');
        else set('cmi.core.lesson_status', done ? 'completed' : 'incomplete');
        commit();
      };
      if (v === 2004) { if (get('cmi.completion_status') !== 'completed') set('cmi.completion_status', 'incomplete'); set('cmi.exit', 'suspend'); }
      else { const st = get('cmi.core.lesson_status'); if (!st || st === 'not attempted') set('cmi.core.lesson_status', 'incomplete'); set('cmi.core.exit', 'suspend'); }
      commit();
      let done = false;
      L.commit = commit;
      L.finish = () => { if (done) return; done = true; commit(); try { v === 2004 ? a.Terminate('') : a.LMSFinish(''); } catch (e) {} };
      window.addEventListener('beforeunload', L.finish);
    }
  }
  window.LMS = L;
})();
