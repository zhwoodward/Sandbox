/* News Script Speedrun: topic to finished script in one class period.
   Six short steps. Each step: a two-line tip, a garden-story example (made up), then the student's own work.
   Saving: this browser only (key nsr-v1). Nothing is sent anywhere. */
{
const CFG = {
  wordsPerMinute: 130,
  minSeconds: 60,               // video length requirement shown in the time meter
  maxSeconds: 90,               // going over is OK; the meter says so
  submitWhere: 'your class assignment page',
  submitUrl: '',                // set by the teacher in the Google Sheet dashboard (SCORM build)
  nextStep: 'Record your A-roll, then edit your video.'
};
const STEPS = [
  { id: 'topic', t: 'Topic', min: 4, h: 'Pick a topic and a question',
    tip: 'Pick something people at your school or in your town would care about. Then turn it into one question you can answer with facts.',
    ex: { lab: 'Garden example', weak: 'Gardens', strong: 'How will the new community garden help families in our town?' } },
  { id: 'sources', t: 'Sources', min: 11, h: 'Find two sources',
    tip: 'Search with keywords, not sentences. For each source, grab who published it and two facts. Write facts in your own words, or copy a great line exactly and put it in "quotes". Quotes can go right into your script.',
    ex: { lab: 'Garden example (made-up source)', card: ['Brookfield Parks Department, "Elm Street Community Garden Fact Sheet"', 'Fact: The garden has 20 raised beds, free for anyone who lives in town.', 'Fact: It opens this Saturday.'] } },
  { id: 'points', t: 'Points', min: 7, h: 'Pick three main points',
    tip: 'Each point is one sentence you want viewers to remember. Back each one with a fact from your sources. Three different points, three different facts.',
    ex: { lab: 'Garden example', weak: 'Gardens are good.', strong: 'Point: The garden gives families a place to grow food. Fact: 20 free raised beds (Parks Department).' } },
  { id: 'open', t: 'Hook', min: 4, h: 'Hook and background',
    tip: 'The hook is your first line: a surprising fact, a question, or a scene. Then give two sentences of background: what, where, when, who.',
    ex: { lab: 'Garden example', weak: 'Hi, today I\'m going to talk about a garden.', strong: 'Forty-five families signed up for a garden plot before a single seed was planted.' } },
  { id: 'write', t: 'Write', min: 5, h: 'Write it to be heard',
    tip: 'Turn each point into one or two sentences you\'d say on camera. Say where the fact came from: "According to…". Use everyday words.',
    ex: { lab: 'Garden example', weak: 'Garden: 20 beds, free (Parks Dept).', strong: 'According to the Brookfield Parks Department, the garden has 20 raised beds, and they\'re free for anyone in town.' } },
  { id: 'close', t: 'Closing', min: 2, h: 'Land the ending',
    tip: 'End with the big takeaway and why it matters to your audience, then sign off with your name.',
    ex: { lab: 'Garden example', weak: 'So yeah, that\'s it.', strong: 'With every plot already claimed, the garden shows how much neighbors want a place to grow food. For the school news, I\'m Alex Rivera.' } },
  { id: 'script', t: 'Your script', min: 2, h: 'Your script',
    tip: 'Read the whole thing out loud once, at recording speed. Fix anything you trip on, then download it and turn it in.' }
];
const IDEAS = [
  ['Something at school', 'What changed at school this year? A rule, schedule, club, food, sport?'],
  ['My town', 'Is something opening, closing or changing near you?'],
  ['Tech and games', 'What app, game or AI tool is everyone using right now?'],
  ['Health and sports', 'How do teens sleep, eat, play or train?'],
  ['Music and art', 'What artist, trend or show are people talking about?'],
  ['Environment', 'A weather event, cleanup, recycling change or local animal story?']
];
/* free question maker: interests -> subtopics -> question frames (no AI) */
const INTERESTS = {
  'Sports': ['high school sports injuries', 'the cost of youth sports', 'esports at school'],
  'Music': ['how teens find new music', 'local live music', 'AI-made music'],
  'Gaming': ['video game prices', 'gaming and sleep', 'esports scholarships'],
  'Social media': ['short-video apps', 'phone rules at school', 'online trends'],
  'Food': ['school lunch', 'food prices', 'local restaurants'],
  'Animals': ['local animal shelters', 'the cost of owning a pet', 'wildlife in town'],
  'Environment': ['recycling at school', 'extreme weather', 'local parks'],
  'Fashion': ['thrift shopping', 'sneaker prices', 'school dress codes'],
  'Tech and AI': ['AI in homework', 'screen time', 'learning to code'],
  'Health': ['teen sleep', 'energy drinks', 'mental health days'],
  'Cars': ['getting a driver\'s license', 'school buses', 'gas prices'],
  'Art and film': ['school art programs', 'movie ticket prices', 'student filmmakers'],
  'Jobs and money': ['teen jobs', 'minimum wage', 'saving money as a teen']
};
const FRAMES = ['How are {w} affected by {s}?', 'What has changed about {s} for {w} this year?', 'What do {w} need to know about {s}?', 'Why should {w} care about {s}?', 'How do {w} feel about {s}, and why?'];
const WHO = { 'Students at my school': 'students at our school', 'Teens': 'teens', 'People in my town': 'people in our town', 'Parents': 'parents' };
/* Ready topics: low-floor lane. Sources checked by hand on Dec 9, 2026. Students still read them and write their own facts. */
const PACKS = [
  { id: 'phones', topic: 'School phone bans', q: 'How do teens really feel about phone bans at school?', src: [
    { title: 'About 4 in 10 teens support cellphone bans in classrooms; fewer back all-day restrictions', publisher: 'Pew Research Center', url: 'https://www.pewresearch.org/short-reads/2026/01/13/about-4-in-10-teens-support-cellphone-bans-in-classrooms-fewer-back-all-day-restrictions/', look: ['What share of teens support a ban during class?', 'How many support a ban for the whole school day?', 'How do teens\' views compare with adults\'?'] },
    { title: 'Survey: Parents and teens support school cellphone bans, and most don\'t perceive major downsides', publisher: 'Brookings Institution', url: 'https://www.brookings.edu/articles/survey-parents-and-teens-support-school-cellphone-bans/', look: ['How many students go to a school with phone rules?', 'How many teens want some kind of limit?', 'How many teens admit using phones when they\'re not supposed to?'] }] },
  { id: 'vaping', topic: 'Teen vaping', q: 'Is teen vaping still going down, and what are teens using now?', src: [
    { title: 'Youth E-Cigarette Use Drops to Lowest Level in a Decade', publisher: 'CDC', url: 'https://www.cdc.gov/media/releases/2024/p0905-youth-ecigarette.html', look: ['How many students vaped in 2023 compared with 2024?', 'Did the drop come from high school or middle school?', 'What other nicotine product is mentioned?'] },
    { title: 'Results from the Annual National Youth Tobacco Survey', publisher: 'U.S. Food and Drug Administration', url: 'https://www.fda.gov/tobacco-products/youth-and-tobacco/results-annual-national-youth-tobacco-survey-nyts', look: ['What share of students vaped in the newest year?', 'How many used nicotine pouches?', 'How many vapers used flavored products?'] }] },
  { id: 'sleep', topic: 'Teen sleep and school start times', q: 'Why are so many high school students short on sleep?', src: [
    { title: 'Sleep (Youth Health in Focus)', publisher: 'CDC', url: 'https://www.cdc.gov/yrbs/youth-health-in-focus/sleep.html', look: ['What share of high schoolers get 8 or more hours on a school night?', 'Has that gone up or down since 2015?', 'Which grades sleep the least?'] },
    { title: 'Sleep and Health', publisher: 'CDC Healthy Schools', url: 'https://www.cdc.gov/healthy-schools/sleep/index.html', look: ['How many hours of sleep do teens need?', 'What start time do doctors recommend for high schools?', 'What happens when schools start later?'] }] },
  { id: 'ai', topic: 'Teens and AI chatbots', q: 'Why are so many teens talking to AI chatbots, and is it safe?', src: [
    { title: 'Nearly 3 in 4 Teens Have Used AI Companions, New National Survey Finds', publisher: 'Common Sense Media', url: 'https://about.commonsensemedia.org/press-room/press-releases/nearly-3-in-4-teens-have-used-ai-companions-new-national-survey-finds', look: ['How many teens have tried an AI companion?', 'How often do they use them?', 'How many felt uncomfortable with something it said?'] },
    { title: 'Most teens have used AI to flirt and chat, but still prefer human interaction', publisher: 'NPR', url: 'https://www.npr.org/2025/07/20/nx-s1-5471268/teens-ai-friends-chat-risks', look: ['What do teens use AI companions for?', 'How many talked to AI about something serious instead of a person?', 'What do the researchers recommend?'] }] },
  { id: 'jobs', topic: 'Teen summer jobs', q: 'Are more teens getting summer jobs than before?', src: [
    { title: 'Is teen summer employment in the U.S. rebounding after a long fade?', publisher: 'Pew Research Center', url: 'https://www.pewresearch.org/short-reads/2026/08/19/after-a-long-fade-is-teen-summer-employment-in-the-us-rebounding/', look: ['What share of teens worked in summer 2026?', 'How does that compare with last summer?', 'What was the highest rate ever, and when?'] },
    { title: 'Employment and Unemployment Among Youth, Summer 2026', publisher: 'U.S. Bureau of Labor Statistics', url: 'https://www.bls.gov/news.release/archives/youth_08202026.htm', look: ['What was the youth unemployment rate in July 2026?', 'How did it change from July 2025?', 'How many young people had jobs?'] }] }
];
const packOf = () => PACKS.find(x => x.id === rec.pack);
function suggestions() {
  const w = WHO[rec.audience] || 'students at our school', subs = [];
  (rec.interests || []).forEach(k => (INTERESTS[k] || []).forEach(x => subs.push(x)));
  if (filled(rec.ownInterest)) subs.unshift(rec.ownInterest.trim().toLowerCase());
  const seed = rec.qseed || 0, out = [];
  subs.forEach((x, i) => { const f = FRAMES[(i + seed) % FRAMES.length]; out.push({ s: x, q: f.replace('{s}', x).replace('{w}', w) }); });
  const rot = seed % Math.max(1, out.length); return out.slice(rot).concat(out.slice(0, rot)).slice(0, 6);
}
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const filled = s => String(s || '').trim().length > 0;
const words = s => (String(s || '').trim().match(/[\w'’-]+/g) || []).length;
const fmt = s => s < 60 ? s + ' sec' : Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' sec';
const secs = w => Math.round(w / CFG.wordsPerMinute * 60);
const now = () => Date.now(), uid = () => 'r' + now().toString(36) + Math.random().toString(36).slice(2, 6);
const clock = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const P = { check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>', arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>', arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>', celebrate: '<path d="M4 20l4-11 7 7z"/><path d="M14 4v2M19 9h2M17.5 5.5l-1.5 1.5M18 13l1.5 1"/><circle cx="11.5" cy="12.5" r="1.3" fill="#e2742b" stroke="none"/>', ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', pencil: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>', speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>', play: '<path d="M7 4.5v15l12-7.5z"/>', pause: '<path d="M8 5v14M16 5v14"/>' };
const ic = (n, s) => '<svg class="ic" width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>';

/* ---------- storage (swap for Apps Script later) ---------- */
/* ---------- LMS (SCORM) + Google Sheet sync. Both are off in the plain web version. ---------- */
const LMS = window.LMS || { ok: false }, SYNC = window.SPEEDRUN_SYNC || {};
if (SYNC.submitUrl) CFG.submitUrl = SYNC.submitUrl;
let syncT = 0;
function payload(kind) {
  const w = words(script());
  return { key: SYNC.key || '', kind, id: LMS.ok ? LMS.id : rec.id, name: rec.name, step: rec.step + 1, stepName: STEPS[rec.step].t, pct: progress(),
    topic: rec.topic, question: rec.question, words: w, secs: secs(w), readAloud: !!rec.readAloud, downloads: rec.downloads || 0, submits: rec.submits || 0,
    started: rec.created, last: now(), script: sections().map(([n, k]) => n + ': ' + (String(get(rec, k) || '').trim() || '-')).join('\n\n'),
    survey: rec.survey && rec.survey.at ? { helpful: rec.survey.helpful || '', easy: rec.survey.easy || '', best: rec.survey.best || '', stuck: rec.survey.stuck || '', more: rec.survey.more || '', at: rec.survey.at } : null,
    sources: rec.sources.map((x, i) => (i + 1) + '. ' + [x.title, x.publisher, x.url].filter(filled).join(', ') + (x.facts.some(filled) ? '\n   Facts: ' + x.facts.filter(filled).join(' | ') : '')).join('\n') };
}
function sync(kind, now2) {
  if (!SYNC.url || !rec) return; clearTimeout(syncT);
  const send = () => { let body; try { body = JSON.stringify(payload(kind)); } catch (e) { return; }
    if (kind === 'leave' && navigator.sendBeacon) { try { navigator.sendBeacon(SYNC.url, new Blob([body], { type: 'text/plain' })); return; } catch (e) {} }
    fetch(SYNC.url, { method: 'POST', mode: 'no-cors', body, keepalive: body.length < 60000 }).catch(() => {}); };
  if (now2) send(); else syncT = setTimeout(send, 8000);
}
function loadConfig() {
  if (!SYNC.url) return;
  fetch(SYNC.url + (SYNC.url.includes('?') ? '&' : '?') + 'action=config').then(r => r.json()).then(c => { if (c && typeof c.submitUrl === 'string' && /^https?:\/\//.test(c.submitUrl)) { CFG.submitUrl = c.submitUrl; if (rec && rec.step === 6) live(); } }).catch(() => {});
}
const Repo = (() => {
  const K = 'nsr-v1:', IDX = 'nsr-v1-index', mem = {}; let ok = true;
  try { localStorage.setItem('nsr-t', '1'); localStorage.removeItem('nsr-t'); } catch (e) { ok = false; }
  const rd = k => { try { return ok ? localStorage.getItem(k) : mem[k] ?? null; } catch (e) { return mem[k] ?? null; } };
  const wr = (k, v) => { mem[k] = v; if (!ok) return false; try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const idx = () => { try { return JSON.parse(rd(IDX) || '[]'); } catch (e) { return []; } };
  return { durable: ok,
    list() { return idx().map(id => this.load(id)).filter(Boolean); },
    load(id) { try { return JSON.parse(rd(K + id) || 'null'); } catch (e) { return null; } },
    save(r) { if (LMS.ok) { r._pct = progress(); LMS.save(r); } const i = idx(); if (!i.includes(r.id)) { i.push(r.id); wr(IDX, JSON.stringify(i)); } return wr(K + r.id, JSON.stringify(r)); } };
})();
const blank = name => ({ id: uid(), app: 'news-script-speedrun', v: '1.0', name, created: now(), lastActive: now(), step: 0, seen: 0,
  topic: '', audience: '', question: '',
  sources: [0, 1].map(() => ({ title: '', publisher: '', url: '', facts: ['', ''], chk: {} })),
  points: [0, 1, 2].map(() => ({ claim: '', fact: '', why: '' })),
  hook: '', background: '', spoken: ['', '', ''], closing: '', readAloud: false, copies: 0, events: [] });
let rec = null, t = null, dirty = false, sure = null;
const get = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
function set(o, p, v) { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach(k => a = a[k]); a[ks[ks.length - 1]] = v; }
function status(txt, bad) { const e = $('#save'); if (e) { e.innerHTML = ic(bad ? 'x' : 'save', 16) + '<span>' + esc(txt) + '</span>'; e.classList.toggle('bad', !!bad); } }
function save() { dirty = true; status('Saving…'); clearTimeout(t); t = setTimeout(flush, 600); }
function flush() { clearTimeout(t); if (!rec || !dirty) return; dirty = false; rec.lastActive = now(); const ok = Repo.save(rec); sync('save'); status(!Repo.durable ? 'Not saving here. Copy your work often.' : ok ? 'Saved ' + clock(now()) : 'Couldn\'t save. Copy your work now.', !ok || !Repo.durable); }
function log(type) { rec.events.push({ t: now(), type, s: rec.step }); if (rec.events.length > 200) rec.events.shift(); }
addEventListener('pagehide', () => { flush(); sync('leave', true); if (LMS.ok) LMS.finish(); }); document.addEventListener('visibilitychange', () => document.hidden && flush());

/* ---------- facts and script ---------- */
const facts = () => rec.sources.flatMap((s, i) => s.facts.map((f, j) => ({ key: i + '.' + j, text: f, src: s.publisher || s.title || 'Source ' + (i + 1) })).filter(f => filled(f.text)));
const factBy = k => facts().find(f => f.key === k);
const sections = () => [['Hook', 'hook'], ['Background', 'background'], ['Point 1', 'spoken.0'], ['Point 2', 'spoken.1'], ['Point 3', 'spoken.2'], ['Closing', 'closing']];
const script = () => sections().map(([, k]) => String(get(rec, k) || '').trim()).filter(Boolean).join('\n\n');
const goodSrc = () => rec.sources.filter(s => (filled(s.title) || filled(s.publisher)) && filled(s.facts[0]) && filled(s.facts[1])).length;
const STAMPS = ['Topic locked', 'Sources found', 'Points picked', 'Hook set', 'Words written', 'Ending landed', 'Script ready'];
const earned = i => i < 6 ? !need(i).length : rec.downloads > 0;
function progress() {
  const f = k => filled(get(rec, k));
  const list = [f('topic'), f('question'), ...rec.sources.flatMap((x, i) => [f('sources.' + i + '.title') || f('sources.' + i + '.publisher'), f('sources.' + i + '.facts.0'), f('sources.' + i + '.facts.1')]),
    ...rec.points.flatMap((x, i) => [f('points.' + i + '.claim'), !!x.fact]), f('hook'), f('background'), ...rec.spoken.map((x, i) => f('spoken.' + i)), f('closing'), !!rec.readAloud, rec.downloads > 0];
  return Math.round(list.filter(Boolean).length / list.length * 100);
}
const stampHTML = (i, on) => '<span class="stamp' + (on ? '' : ' off') + '" aria-label="' + esc(STAMPS[i]) + (on ? ', earned' : ', not yet') + '">' + esc(STAMPS[i]) + '</span>';
const need = i => [
  () => [!filled(rec.topic) && 'your topic', !filled(rec.question) && 'your question'],
  () => [goodSrc() < 2 && 'two sources with two facts each'],
  () => [...rec.points.map((p, j) => (!filled(p.claim) || !p.fact) && 'point ' + (j + 1)), rec.points.every(p => p.fact) && new Set(rec.points.map(p => p.fact)).size < 3 && 'a different fact for each point'],
  () => [!filled(rec.hook) && 'your hook', !filled(rec.background) && 'background'],
  () => rec.spoken.map((s, j) => !filled(s) && 'point ' + (j + 1)),
  () => [!filled(rec.closing) && 'your closing'],
  () => [!rec.readAloud && 'reading it out loud']
][i]().filter(Boolean);

/* ---------- render ---------- */
function shell(inner, foot) {
  const head = '<header class="band"><div class="bar"><div class="brand"><span class="wm">Script Speedrun</span><span class="by">Woodward Interactive</span></div>' + (rec ? '<div class="who"><span class="save" id="save" role="status" aria-live="polite"></span>' + (LMS.ok ? '' : '<button class="btn sm ghost" data-a="switch" aria-label="Switch student">' + ic('user', 18) + '<span class="nm">' + esc(rec.name) + '</span></button>') + '</div>' : '') + '</div>' + (rec ? rail() + '<div class="pbar" aria-hidden="true"><span class="ptrack"><i id="pfill" style="width:' + progress() + '%"></i></span><b id="ptxt">' + progress() + '% done</b></div>' : '') + '</header>';
  $('#app').innerHTML = head + '<main id="main">' + inner + '<footer class="fine"><p>' + (LMS.ok ? 'Your work saves as you go. Come back any time and pick up where you left off.' : 'Your work is saved in this browser on this device only. It is not sent to your teacher. Clearing browser data erases it.') + '</p><p>Garden examples are made up, for practice only.</p></footer></main>' + (foot || '');
  if (rec) status(Repo.durable ? 'Saved ' + clock(rec.lastActive) : 'Not saving here. Copy your work often.', !Repo.durable);
}
function rail() {
  return '<nav class="rail" aria-label="Steps"><ol>' + STEPS.map((s, i) => { const done = !need(i).length, cur = rec.step === i, open = i <= rec.seen;
    return '<li><button data-a="goto" data-i="' + i + '" class="' + (done ? 'done' : 'todo') + (cur ? ' cur' : '') + (open ? '' : ' locked') + '" aria-current="' + (cur ? 'step' : 'false') + '" aria-disabled="' + !open + '"><i>' + (done ? ic('check', 16) : i + 1) + '</i><span>' + s.t + '</span><small class="mn">' + s.min + 'm</small></button></li>'; }).join('') + '</ol></nav>';
}
function render() {
  const y = scrollY;
  if (!rec) return profiles();
  if (rec.step >= STEPS.length) rec.step = STEPS.length - 1;
  const s = STEPS[rec.step], i = rec.step;
  const left = STEPS.slice(i).reduce((a, x) => a + x.min, 0);
  let h = '<div class="mhead"><p class="kick">Step ' + (i + 1) + ' of ' + STEPS.length + ' · ' + ic('clock', 16) + ' ' + s.min + ' min · about ' + left + ' min to done</p><h1>' + esc(s.h) + '</h1>' + (canSpeak ? '<button type="button" class="btn sm ghost say" data-a="say" data-w="step" aria-pressed="false">' + ic('speaker', 18) + '<span>Read this to me</span></button>' : '') + '</div>';
  const tsv = i === 0 && rec.topicSaved && filled(rec.topic) && filled(rec.question);
  const intro = !(rec.got || {})[s.id] && (i === 6 ? !(rec.downloads > 0) : need(i).length > 0) && !tsv;
  if (intro) h += '<div class="card tipc intro"><p class="tipl">' + ic('bulb', 20) + '<span>' + esc(s.tip) + '</span></p>' + (s.ex ? example(s.ex, true) : '') + '<div class="row"><button type="button" class="btn pri" data-a="got" id="gotb">' + ic('check', 18) + '<span>Got it, let\'s go</span></button></div></div>';
  else if (!tsv) h += '<details class="card tipc again"><summary>' + ic('bulb', 18) + ' Instructions' + (s.ex ? ' and example' : '') + '</summary><p class="tipl"><span>' + esc(s.tip) + '</span></p>' + (s.ex ? example(s.ex) : '') + '</details>';
  if (!intro) h += i === 6 ? stScript() : '<div class="card work">' + [stTopic, stSources, stPoints, stOpen, stWrite, stClose][i]() + '</div>';
  const foot = '<nav class="foot" aria-label="Step navigation"><button class="btn ghost" data-a="back"' + (i ? '' : ' disabled') + '>' + ic('arrowL') + '<span>Back</span></button><div class="fmid"><button type="button" class="nxt" id="nxt" data-a="nxt" hidden></button><span class="fmsg" id="fmsg" role="status"></span></div><button class="btn pri" data-a="next"' + (i === 6 || intro ? ' style="visibility:hidden" aria-hidden="true" tabindex="-1"' : '') + '>' + (i === 5 ? 'See my script' : 'Next step') + ic('arrowR') + '</button></nav>';
  shell(h, foot); live(); grow();
  const rl = $('.rail'), c = $('.rail .cur'); if (rl && c) rl.scrollLeft = Math.max(0, c.offsetLeft - (rl.clientWidth - c.offsetWidth) / 2);
  if (!render.top) scrollTo({ top: y }); render.top = false;
}
function example(ex, open) {
  let h = '<details class="exd"' + (open ? ' open' : '') + '><summary>See an example</summary><p class="lab2">' + esc(ex.lab) + '</p>';
  if (ex.card) h += '<div class="excard">' + ex.card.map((c, j) => '<p' + (j ? '' : ' class="b"') + '>' + esc(c) + '</p>').join('') + '</div>';
  else h += '<div class="cmp"><div class="weak"><p class="lab">' + ic('x', 18) + ' Weaker</p><p>' + esc(ex.weak) + '</p></div><div class="strong"><p class="lab">' + ic('check', 18) + ' Stronger</p><p>' + esc(ex.strong) + '</p></div></div>';
  return h + '</details>';
}
const inp = (k, label, ph, opt) => { const id = 'f_' + k.replace(/\./g, '_'); return (opt?.area && canMic ? '<div class="flrow"><label class="fl" for="' + id + '">' + label + '</label><button type="button" class="btn sm ghost mic" data-a="mic" data-k="' + k + '" aria-pressed="false">' + ic('mic', 16) + '<span>Talk it</span></button></div>' : '<label class="fl" for="' + id + '">' + label + '</label>') + (opt?.area ? '<textarea id="' + id + '" class="f" rows="' + (opt.rows || 3) + '" data-bind="' + k + '" placeholder="' + esc(ph) + '">' + esc(get(rec, k)) + '</textarea>' : '<input id="' + id + '" class="f" data-bind="' + k + '" value="' + esc(get(rec, k)) + '" placeholder="' + esc(ph) + '" autocomplete="off"' + (opt?.url ? ' inputmode="url"' : '') + '>'); };
const starters = (k, list) => '<div class="starters">' + list.map(s => '<button type="button" class="chip" data-a="starter" data-k="' + k + '" data-t="' + esc(s) + '">+ ' + esc(s.trim()) + '</button>').join('') + '</div>';
const meta = k => '<p class="meta" data-live="' + k + '"></p>';
function stTopic() {
  if (rec.topicSaved && filled(rec.topic) && filled(rec.question)) return '<div class="tsaved"><p class="kick2">' + ic('check', 18) + ' Topic saved</p><p class="lab2">My topic</p><p class="tbig">' + esc(rec.topic) + '</p><p class="lab2">My question</p><p class="qbig">' + esc(rec.question) + '</p>' + (rec.audience ? '<p class="lab2">Who it\'s for</p><p>' + esc(rec.audience) + '</p>' : '') + '<div class="row wrap"><button type="button" class="btn sm ghost" data-a="tedit">' + ic('pencil', 16) + '<span>Change it</span></button></div><p class="hint">Next up: find two sources that help answer your question.</p></div>';
  const ints = rec.interests || [], sug = suggestions(), m = rec.tmode || '';
  const intsBlock = '<p class="fl">What are you into? <small>Tap up to 3</small></p><div class="ichips">' + Object.keys(INTERESTS).map(k => { const on = ints.includes(k); return '<button type="button" class="chip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-a="int" data-v="' + esc(k) + '">' + esc(k) + '</button>'; }).join('') + '</div>' +
    '<label class="fl" for="f_ownInterest">Something else you\'re into <small>(optional)</small></label><input id="f_ownInterest" class="f" data-bind="ownInterest" value="' + esc(rec.ownInterest || '') + '" placeholder="e.g. skateboarding, anime, cooking" autocomplete="off">';
  let tool = '';
  if (m === 'own') tool = '<p class="hint" style="margin:0">Type your topic and question below. Pick something people at your school or in your town would care about.</p>';
  if (m === 'maker') tool = intsBlock + '<div class="row"><button type="button" class="btn sm" data-a="makeq">Show question ideas</button>' + (sug.length ? '<button type="button" class="btn sm ghost" data-a="moreq">Mix them up</button>' : '') + '</div>' +
    (sug.length && rec.showQ ? '<p class="fl">Tap one to use it, then make it yours: add your school, your town or a detail.</p><div class="fpick">' + sug.map(x => '<button type="button" class="fopt' + (rec.question === x.q ? ' on' : '') + '" data-a="useq" data-s="' + esc(x.s) + '" data-q="' + esc(x.q) + '"><i class="radio">' + (rec.question === x.q ? ic('check', 14) : '') + '</i><span>' + esc(x.q) + '</span></button>').join('') + '</div>' : '');
  if (m === 'ai') tool = intsBlock + '<div id="aiq">' + topicAI() + '</div>';
  if (m === 'ready') tool = '<p class="hint" style="margin-top:0">Each one comes with 2 checked sources. You still read them and write the facts yourself.</p><div class="fpick">' + PACKS.map(x => { const on = rec.pack === x.id; return '<button type="button" class="fopt' + (on ? ' on' : '') + '" data-a="pack" data-v="' + x.id + '"><i class="radio">' + (on ? ic('check', 14) : '') + '</i><span><b>' + esc(x.topic) + '</b><small>' + esc(x.q) + '</small></span></button>'; }).join('') + '</div><p class="iq" id="pq" role="status"></p>';
  const showInputs = m || filled(rec.topic) || filled(rec.question);
  return '<p class="fl" style="margin-top:0">Who is your video for?</p><div class="chiprow">' + ['Students at my school', 'Teens', 'People in my town', 'Parents'].map(o => '<button type="button" class="chip' + (rec.audience === o ? ' on' : '') + '" aria-pressed="' + (rec.audience === o) + '" data-a="aud" data-v="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>' +
    '<p class="fl">How do you want to find your topic?</p><div class="tmodes" role="radiogroup" aria-label="How do you want to find your topic?">' + TMODES.map(([v, t, d, icn]) => '<button type="button" role="radio" aria-checked="' + (m === v) + '" class="tmode' + (m === v ? ' on' : '') + '" data-a="tmode" data-v="' + v + '">' + ic(icn, 22) + '<span><b>' + t + '</b><small>' + d + '</small></span></button>').join('') + '</div>' +
    (tool ? '<div class="tool reveal">' + tool + '<p class="iq" id="iq" role="status"></p></div>' : '<p class="iq" id="iq" role="status"></p>') +
    (showInputs ? inp('topic', 'My topic', 'e.g. Late buses, the new phone rule, a local skate park') +
    inp('question', 'My question', 'How has… Why are… What happens when…', { area: 1, rows: 2 }) + starters('question', ['How has ', 'Why are ', 'What happens when ', 'How does ']) +
    '<div class="tsave"><button type="button" class="btn pri" data-a="tsave">' + ic('save', 18) + '<span>Save topic</span></button><p class="iq" id="tsq" role="status"></p></div>' : '');
}
const TMODES = [['own', 'Choose your own topic', 'You already have an idea.', 'pencil'], ['maker', 'Use the question maker', 'Tap your interests, get question ideas.', 'bulb'], ['ai', 'Use AI', 'Get a prompt that asks AI for ideas.', 'copy'], ['ready', 'Pick a ready topic', 'Comes with 2 checked sources.', 'clock']];
const goodUrl = u => { u = String(u || '').trim(); if (!u || /\s/.test(u)) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { const x = new URL(u); return /\./.test(x.hostname) ? x.href : ''; } catch (e) { return ''; } };
function openBtn(i, u) { const g = goodUrl(u); return '<a class="btn sm ghost openl' + (g ? '' : ' off') + '" id="ol_' + i + '" target="_blank" rel="noopener"' + (g ? ' href="' + esc(g) + '"' : ' aria-disabled="true"') + ' title="Open this link in a new tab" aria-label="Open source ' + (i + 1) + ' link in a new tab">' + ic('ext', 18) + '<span>Open</span></a>'; }
const WHY = {
  who: 'Knowing who made it tells you if you can trust it. A news outlet, a government agency or a school puts its name on its work. If you can\'t find a person or group behind it, anyone could have written it.',
  when: 'News changes fast. Old numbers or rules might not be true anymore, and your video is about what\'s happening now. Look for a date from the last year or two.',
  sell: 'A page that\'s selling something only shows the facts that make its product look good. Watch for ads, "buy now" buttons, or a company talking about itself.'
};
function stSources() {
  const kw = rec.searchKw != null && rec.kwFor === rec.question ? rec.searchKw : keywords(rec.question || rec.topic);
  const pk = packOf(), ready = pk && rec.sources.every((x, j) => x.url === pk.src[j].url);
  let h = '<div class="srchbar"><label class="fl" for="kw">' + ic('search', 18) + ' Search words from your question</label><input id="kw" class="f" data-bind="searchKw" value="' + esc(kw) + '" autocomplete="off"><div class="row wrap" id="slinks">' + slinks(kw) + '</div><p class="hint">Change the words if you want, then tap a search. It opens in a new tab. Adding your town or school name finds local news.</p></div>';
  h += aiBox('s', 'It can suggest 2 sources and what to look for in each. You still read them and pull out the facts.', aiPromptS(), ['Copy this prompt and paste it into the AI you use.', 'Open each link it gives you.', 'Read the source and write the facts below: in your own words, or as an exact quote in "quotes".'], 'AI sometimes makes up articles and links. Open every link yourself. If it doesn\'t load, or doesn\'t say what the AI claimed, don\'t use it.');
  if (ready) h = '<p class="readyn">' + ic('check', 18) + '<span>You picked a ready topic, so your 2 sources are already below. Open each one and write 2 facts from it.</span></p><details class="ideas own"' + (rec.ownOpen ? ' open' : '') + '><summary>' + ic('search', 18) + 'Want to find your own sources instead?</summary>' + h + '</details>';
  h += rec.sources.map((s, i) => '<section class="src2"><h3>Source ' + (i + 1) + '</h3>' + (pk && s.url === pk.src[i].url ? '<div class="look"><p><b>Ready source.</b> <a href="' + esc(s.url) + '" target="_blank" rel="noopener">Open it in a new tab</a>, then look for:</p><ul>' + pk.src[i].look.map(l => '<li>' + esc(l) + '</li>').join('') + '</ul></div>' : '') + '<div class="g2"><div>' + inp('sources.' + i + '.title', 'Title', 'Article or page title') + '</div><div>' + inp('sources.' + i + '.publisher', 'Who published it?', 'e.g. City news, school website') + '</div></div>' + '<label class="fl" for="f_sources_' + i + '_url">Link</label><div class="urlrow"><input id="f_sources_' + i + '_url" class="f" data-bind="sources.' + i + '.url" value="' + esc(s.url) + '" placeholder="Paste the link here" autocomplete="off" inputmode="url">' + openBtn(i, s.url) + '</div>' +
    inp('sources.' + i + '.facts.0', 'Fact 1', 'A fact or number in your own words, or an exact quote in "quotes"', { area: 1, rows: 2 }) + inp('sources.' + i + '.facts.1', 'Fact 2', 'Another fact, number or "quote" from this source', { area: 1, rows: 2 }) +
    '<div class="qck"><span>Quick check:</span>' + [['who', 'I know who made it'], ['when', 'It\'s recent'], ['sell', 'It\'s not selling something']].map(([k, l]) => '<span class="ckw"><label class="ck"><input type="checkbox" data-chk="' + i + '|' + k + '"' + (s.chk[k] ? ' checked' : '') + '><span>' + l + '</span></label><button type="button" class="qi" aria-label="Why does this matter?" aria-describedby="qt_' + i + k + '">?<span class="qtip" role="tooltip" id="qt_' + i + k + '">' + esc(WHY[k]) + '</span></button></span>').join('') + '</div></section>').join('');
  return h;
}
const STOP = new Set('a an the and or of to in on for with how why what when where who which is are was were do does did will would can could should has have had be been being it its this that these those my our your their about from by as at into than then so if not just more most very need know care feel this year affected changed'.split(' '));
function keywords(q) { return (String(q || '').toLowerCase().match(/[a-z0-9'’-]+/g) || []).filter(w => !STOP.has(w) && w.length > 2).slice(0, 6).join(' '); }
function slinks(kw) { const k = encodeURIComponent(String(kw || '').trim()); return [['Google', 'https://www.google.com/search?q=' + k], ['News', 'https://news.google.com/search?q=' + k], ['.gov sites', 'https://www.google.com/search?q=' + k + '+site%3A.gov'], ['.edu sites', 'https://www.google.com/search?q=' + k + '+site%3A.edu']].map(([t, u]) => '<a class="btn sm ghost" href="' + u + '" target="_blank" rel="noopener">' + ic('link', 16) + '<span>' + t + '</span></a>').join(''); }
function stPoints() {
  const fs = facts();
  if (!fs.length) return '<p class="warnl">' + ic('x', 18) + ' You don\'t have any facts yet. <button class="linkb" data-a="goto" data-i="1">Go back to Sources</button> and add two facts from each source.</p>';
  const used = rec.points.map(p => p.fact);
  return rec.points.map((p, i) => '<section class="src2"><h3><span class="pn">' + (i + 1) + '</span> Point ' + (i + 1) + '</h3>' + inp('points.' + i + '.claim', 'What I want viewers to know', 'One sentence', {}) +
    '<p class="fl">The fact that backs it up</p><div class="fpick" role="radiogroup" aria-label="Fact for point ' + (i + 1) + '">' + fs.map(f => { const on = p.fact === f.key, other = !on && used.includes(f.key); return '<button type="button" role="radio" aria-checked="' + on + '" class="fopt' + (on ? ' on' : '') + '" data-a="fact" data-i="' + i + '" data-k="' + f.key + '"><i class="radio">' + (on ? ic('check', 14) : '') + '</i><span>' + esc(f.text) + '<small>' + esc(f.src) + (other ? ' · already used' : '') + '</small></span></button>'; }).join('') + '</div></section>').join('');
}
function stOpen() {
  return inp('hook', 'My hook', 'A surprising fact, a question, or a scene', { area: 1, rows: 2 }) + starters('hook', ['Did you know ', 'What happens when ', 'Picture this: ', 'According to ']) + meta('hook') +
    fieldEx('Hook examples (garden story)', ['Surprising fact: Forty-five families signed up for a garden plot before a single seed was planted.', 'Question: What happens when a town gives away 20 garden plots?', 'Scene: This Saturday, an empty lot on Elm Street becomes 20 places to grow food.']) +
    inp('background', 'Background (2 sentences)', 'What is happening, where, when, and who is involved?', { area: 1, rows: 3 }) + meta('background') +
    fieldEx('Background example (garden story)', ['The Elm Street Community Garden opens Saturday on a lot that sat empty for years. Volunteers built it with help from the Brookfield Parks Department.', 'It answers: what (a community garden), where (Elm Street), when (Saturday) and who (volunteers and the Parks Department).']);
}
function fieldEx(lab, lines) { return '<details class="exd fex"><summary>See an example</summary><p class="lab2">' + esc(lab) + '</p><div class="excard">' + lines.map(l => '<p>' + esc(l) + '</p>').join('') + '</div></details>'; }
function meter(compact) {
  const w = words(script()), t = secs(w), mn = CFG.minSeconds, mx = CFG.maxSeconds, top = Math.max(mx + 30, t), pct = v => Math.min(100, v / top * 100);
  const msg = t < mn ? 'Under ' + mn + ' seconds. Add about ' + Math.ceil((mn - t) * CFG.wordsPerMinute / 60) + ' more words.' : t <= mx ? 'In range: your video should be ' + mn + ' to ' + mx + ' seconds.' : 'Over ' + mx + ' seconds. That\'s OK, just make sure every part needs to be there.';
  const st = t < mn ? 'low' : t <= mx ? 'ok' : 'over';
  return '<div class="meter2 ' + st + (compact ? ' compact' : '') + '" data-live="meter"><div class="mtop"><div><b>' + fmt(t) + '</b><span>estimated time</span></div><div><b>' + w + '</b><span>words</span></div><div><b>' + mn + '–' + mx + ' sec</b><span>video length goal</span></div></div>' +
    '<div class="mbw" tabindex="0"><span class="mtip" role="tooltip"><span><i class="kb"></i>Blue: how long your whole script takes to read out loud right now</span><span><i class="kz"></i>Green zone: the ' + mn + '–' + mx + ' second goal</span></span><div class="mbar" role="img" aria-label="' + esc(fmt(t) + ' of a ' + mn + ' to ' + mx + ' second goal') + '"><span class="mzone" style="left:' + pct(mn) + '%;width:' + (pct(mx) - pct(mn)) + '%"></span><i style="width:' + pct(t) + '%"></i></div></div><div class="mticks" aria-hidden="true"><span style="left:0">0</span><span style="left:' + pct(mn) + '%">' + mn + 's</span><span style="left:' + pct(mx) + '%">' + mx + 's</span></div><p class="mmsg">' + ic(st === 'low' ? 'clock' : 'check', 18) + '<span>' + esc(msg) + '</span></p>' + (compact ? '' : '<p class="cap">Estimate at ' + CFG.wordsPerMinute + ' words a minute. Time yourself reading it out loud to be sure.</p>') + '</div>';
}
const TRANS = [[], ['On top of that, ', 'Another reason: ', 'But that\'s not all. '], ['Finally, ', 'Most importantly, ', 'Looking ahead, ']];
function factLine(i) {
  const f = factBy(rec.points[i].fact); if (!f) return '';
  const body = f.text.trim().replace(/[.!]+$/, '').replace(/^([A-Z])(?![A-Z.])/, c => c.toLowerCase()), sIdx = f.key.split('.')[0];
  const again = rec.points.slice(0, i).some(p => p.fact && p.fact.split('.')[0] === sIdx);
  if (i === 0) return 'According to ' + f.src + ', ' + body + '. ';
  if (i === 1) return (again ? f.src + ' also reports that ' : 'On top of that, ' + f.src + ' reports that ') + body + '. ';
  return 'Finally, ' + f.src + (again ? ' also points out that ' : ' found that ') + body + '. ';
}
const audTxt = () => WHO[rec.audience] || 'students my age';
const myInts = () => [...(rec.interests || []), ...String(rec.ownInterest || '').split(/,|\band\b/).map(x => x.trim()).filter(x => x.length > 1)];
function topicAI() {
  const n = myInts().length, st = (rec.ai || {}).q;
  if (n < 2) return '<p class="ailock">' + ic('bulb', 18) + '<span>Add at least 2 interests above (tap them or type them) to unlock your AI prompt.' + (n ? ' You have 1 so far.' : '') + '</span></p>';
  return aiBox('q', '', aiPromptQ(), ['Copy this prompt and paste it into the AI you use.', 'Read the options and <b>pick one</b>.', 'Type it in <b>My question</b> below and make it yours.'], 'Choose the question yourself. If none of them fit, try the question maker or write your own.', true);
}
function aiPromptQ() {
  const ints = myInts();
  return 'I\'m a high school student making a short news video, 60 to 90 seconds long. I have one class period to pick a question, find two real sources, and write my script. After that I record myself and edit the video with B-roll (extra footage) that I film or find.\n\n' +
    'My audience: ' + audTxt() + '.\n' + 'Things I\'m into: ' + (ints.length ? ints.join(', ') : 'I\'m not sure yet. Pick things most teens care about.') + '.\n\n' +
    'Give me 5 different questions my news video could answer. For each one:\n- The question, in one sentence.\n- One line on why my audience would care.\n- One place I could find facts (for example local news, a .gov site, or a school or city website).\n- One B-roll shot I could film myself with a phone.\n\n' +
    'Rules:\n- Each question must be about something real and current that I can research quickly.\n- Make them specific (a place, a group of people, or something that changed), not huge topics like "climate change".\n- Don\'t write my script, and don\'t pick for me.\n- End by asking me which one I want to use.';
}
function aiPromptS() {
  return 'I\'m a high school student making a 60 to 90 second news video.\nMy question: "' + (rec.question || '').trim() + '"\nMy audience: ' + audTxt() + '.\n\n' +
    'Suggest 2 good sources I could use to answer my question. Pick real, recent articles or pages from trustworthy publishers, like news outlets, government sites, universities, or nonprofits. For each source, give me:\n- The title, who published it, and the link.\n- 3 bullet points on what to look for while I read it (for example a number, a quote, a date, or who is affected). Tell me what to look for, but don\'t give me the answers.\n\n' +
    'Don\'t write my script. If you are not sure an article really exists, say so.';
}
function aiPromptF() {
  const w = words(script());
  return 'I\'m a high school student. Below is the script for my 60 to 90 second news video. I will read it on camera and add B-roll when I edit.\n' +
    'My question: "' + (rec.question || '').trim() + '"\nMy audience: ' + audTxt() + '.\nLength right now: ' + w + ' words, about ' + secs(w) + ' seconds read out loud.\n\n' +
    'Please be my writing coach. Do NOT rewrite my script or write new sentences for me to copy. I want to make the changes myself.\n\n' +
    'Give me feedback in this order:\n1. Two things that already work, and why.\n2. The 3 most important things to fix, most important first. For each one:\n   - Quote the part of my script it\'s about.\n   - Explain the problem in one or two sentences.\n   - Tell me how to fix it, step by step.\n   - If an example would help, make it about a different topic, not mine, so I still write my own version.\n3. One question I should ask myself before I record.\n\n' +
    'Things to check:\n- Does the first sentence grab attention?\n- Does the background say what, where, when and who?\n- Is each point backed by a fact, and does it say where the fact came from?\n- Do the points flow, without saying "according to" every time?\n- Is it easy to say out loud: short sentences and everyday words?\n- Does the closing give a takeaway and a sign-off?\n- Is it close to 60 to 90 seconds?\n\n' +
    'Keep it short and friendly, like a coach, not a grade. Use simple words.\n\nMy script:\n---\n' +
    sections().map(([n, k]) => n.toUpperCase() + ': ' + (String(get(rec, k) || '').trim() || '(not written yet)')).join('\n\n') + '\n---';
}
function aiBox(k, intro, prompt, steps, warn, inline) {
  const st = inline ? 'open' : (rec.ai || {})[k];
  if (inline) return '<div class="aibox inl" id="ai_' + k + '"><ol class="aisteps">' + steps.map(x => '<li>' + x + '</li>').join('') + '</ol><label class="fl" for="aip_' + k + '">Your prompt</label><textarea id="aip_' + k + '" class="f aip" rows="8" readonly>' + esc(prompt) + '</textarea><div class="row wrap"><button type="button" class="btn sm pri" data-a="aicopy" data-k="' + k + '">' + ic('copy', 16) + '<span>Copy prompt</span></button></div><p class="aist" id="aist_' + k + '" role="status"></p><p class="aiwarn">' + ic('x', 16) + '<span>' + warn + '</span></p></div>';
  if (st === 'hide') return '<p class="aire"><button type="button" class="linkb" data-a="aishow" data-k="' + k + '">' + ic('bulb', 16) + ' Want to use AI after all?</button></p>';
  let h = '<div class="aibox" id="ai_' + k + '"><p class="aih">' + ic('bulb', 20) + '<span><b>Psst, want to use AI?</b> ' + esc(intro) + '</span></p>';
  if (st !== 'open') return h + '<div class="row wrap"><button type="button" class="btn sm" data-a="aiopen" data-k="' + k + '">Show me the prompt</button><button type="button" class="btn sm ghost" data-a="aino" data-k="' + k + '">No thanks</button></div></div>';
  return h + '<ol class="aisteps">' + steps.map(x => '<li>' + x + '</li>').join('') + '</ol><label class="fl" for="aip_' + k + '">Your prompt</label><textarea id="aip_' + k + '" class="f aip" rows="8" readonly>' + esc(prompt) + '</textarea>' +
    '<div class="row wrap"><button type="button" class="btn sm pri" data-a="aicopy" data-k="' + k + '">' + ic('copy', 16) + '<span>Copy prompt</span></button><button type="button" class="btn sm ghost" data-a="aino" data-k="' + k + '">Hide this</button></div><p class="aist" id="aist_' + k + '" role="status"></p><p class="aiwarn">' + ic('x', 16) + '<span>' + warn + '</span></p></div>';
}
function stWrite() {
  return rec.points.map((p, i) => { const f = factBy(p.fact);
    return '<section class="src2 two"><div class="ptref"><h3><span class="pn">' + (i + 1) + '</span> Point ' + (i + 1) + '</h3><p>' + (filled(p.claim) ? esc(p.claim) : '<span class="hint">No point yet. <button class="linkb" data-a="goto" data-i="2">Add it</button></span>') + '</p>' + (f ? '<p class="lab2">Fact</p><p>' + esc(f.text) + '<br><small>' + esc(f.src) + '</small></p>' : '') + '</div><div>' +
      inp('spoken.' + i, 'How I\'ll say it', 'According to…', { area: 1, rows: 4 }) +
      (i ? '<p class="fl">Link it to the last point</p><div class="starters">' + TRANS[i].map(x => '<button type="button" class="chip" data-a="trans" data-i="' + i + '" data-t="' + esc(x) + '">' + esc(x.trim()) + '</button>').join('') + '</div>' : '') + (f ? '<div class="starters"><button type="button" class="chip" data-a="usefact" data-i="' + i + '">+ Start with my fact</button><button type="button" class="chip" data-a="starter" data-k="spoken.' + i + '" data-t="This matters because ">+ This matters because</button></div><p class="hint">"Start with my fact" drops in your own note with the source' + (i ? ' and a linking phrase, so it doesn\'t say "according to" every time' : '') + '. Then reword it so it sounds like you talking.</p>' : starters('spoken.' + i, ['According to ', 'This matters because '])) + meta('spoken.' + i) + '</div></section>'; }).join('');
}
function stClose() {
  return inp('closing', 'My closing', 'The big takeaway, why it matters, then your sign-off', { area: 1, rows: 3 }) + starters('closing', ['In the end, ', 'This matters because ', 'For the school news, I\'m ']) + meta('closing');
}
const fileName = () => ((rec.name || 'Student').replace(/[^\w .-]+/g, '').trim() || 'Student') + ' - News Script.docx';
function docHTML() {
  const d = new Date().toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }), w = words(script());
  let h = '<article class="doc" aria-label="Preview of your document"><h2 class="dtitle">' + esc(filled(rec.question) ? rec.question : 'Your question goes here') + '</h2><p class="dmeta"><b>' + esc(rec.name) + '</b> · ' + esc(d) + '<br>Topic: ' + esc(rec.topic || '—') + (rec.audience ? ' · For: ' + esc(rec.audience) : '') + '<br><span data-live="tw">' + w + '</span> words · about <span data-live="tt">' + fmt(secs(w)) + '</span> read aloud</p>';
  h += '<div class="drows">' + sections().map(([n, k], j) => { const v = String(get(rec, k) || '');
    return '<div class="drow"><label class="dh" for="d_' + j + '">' + n + '</label><textarea id="d_' + j + '" class="dt-edit" rows="2" data-bind="' + k + '" placeholder="Not written yet. Type it here.">' + esc(v) + '</textarea></div>'; }).join('') + '</div>';
  const src = rec.sources.filter(x => filled(x.title) || filled(x.publisher));
  h += '<h3 class="dsec">Sources</h3>' + (src.length ? '<ol class="dsrc">' + src.map(x => '<li>' + esc([x.title, x.publisher].filter(filled).join(', ')) + (x.url ? '<br><small>' + esc(x.url) + '</small>' : '') + '</li>').join('') + '</ol>' : '<p class="dt empty">No sources yet.</p>');
  return h + '</article>';
}
const SURVEY = {
  rate: [['helpful', 'How much did this help you write your script?', 'Not at all', 'A lot'], ['easy', 'How easy was it to follow?', 'Really hard', 'Really easy']],
  best: ['Picking a topic', 'Finding sources', 'Picking points', 'Hook and background', 'Writing it to be heard', 'The closing', 'Seeing my whole script', 'The AI prompts', 'Read aloud or Talk it', 'The teleprompter'],
  stuck: ['I didn\'t get stuck', 'Picking a topic', 'Finding sources', 'Picking points', 'Hook and background', 'Writing it to be heard', 'The closing', 'Downloading or submitting']
};
function surveyCard() {
  const v = rec.survey || {}, sent = !!v.at;
  if (sent && !rec.surveyEdit) return '<div class="card survey" id="survey"><h2>Thanks for the review!</h2><p class="hint">' + (SYNC.url ? 'Your answers went to your teacher.' : 'Your answers are saved.') + ' <button type="button" class="linkb" data-a="svedit">Change my answers</button></p></div>';
  const chips = (k, list) => '<div class="chiprow">' + list.map(o => '<button type="button" class="chip' + (v[k] === o ? ' on' : '') + '" aria-pressed="' + (v[k] === o) + '" data-a="svpick" data-k="' + k + '" data-v="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>';
  return '<div class="card survey" id="survey"><h2>Quick review</h2><p class="hint">Tell your teacher what you thought of this tool. It takes about a minute. Be honest, it helps make it better.</p>' +
    SURVEY.rate.map(([k, q, lo, hi]) => '<fieldset class="rate"><legend>' + esc(q) + '</legend><div class="rscale">' + [1, 2, 3, 4, 5].map(n => '<label class="rbox"><input type="radio" name="sv_' + k + '" value="' + n + '"' + (v[k] === n ? ' checked' : '') + ' data-sv="' + k + '"><span>' + n + '</span></label>').join('') + '</div><div class="rends"><span>1 = ' + esc(lo) + '</span><span>5 = ' + esc(hi) + '</span></div></fieldset>').join('') +
    '<p class="fl">What helped the most?</p>' + chips('best', SURVEY.best) +
    '<p class="fl">Where did you get stuck?</p>' + chips('stuck', SURVEY.stuck) +
    '<label class="fl" for="sv_more">Anything you\'d change? <small>(optional)</small></label><textarea id="sv_more" class="f" rows="3" data-svt="more" placeholder="What was confusing, too long, or missing?">' + esc(v.more || '') + '</textarea>' +
    '<div class="row"><button type="button" class="btn pri" data-a="svsend">' + ic('check', 18) + '<span>Send my review</span></button><span class="iq" id="svmsg" role="status"></span></div></div>';
}
function stScript() {
  const miss = STEPS.slice(0, 6).map((x, i) => need(i).length ? i : -1).filter(i => i >= 0);
  let h = meter(false);
  if (miss.length) h += '<p class="warnl">' + ic('x', 18) + '<span>Still missing parts in: ' + miss.map(i => '<button class="linkb" data-a="goto" data-i="' + i + '">' + STEPS[i].t + '</button>').join(', ') + '</span></p>';
  h += '<div class="card"><h2 style="margin-top:0">Preview</h2><p class="hint">This is your whole script, and it\'s what your file will look like. Click into any part and edit it like a normal document. Changes save on their own.</p><div data-live="atip"></div>' + docHTML() +
    aiBox('f', 'Get feedback on your script from AI. It won\'t rewrite it. It tells you what works, what to fix and how, and you make the changes.', aiPromptF(), ['Copy this prompt. Your whole script is already in it.', 'Paste it into the AI you use.', 'Read the feedback, then fix your script <b>yourself</b> right here in the preview.'], 'If the AI rewrites your script anyway, don\'t paste its version in. Use its tips and write the changes in your own words. Your teacher wants to hear you.') + '</div>';
  h += '<div class="card"><div class="row wrap"><button type="button" class="btn" data-a="tele">' + ic('play', 18) + '<span>Practice with teleprompter</span></button>' + (canSpeak ? '<button type="button" class="btn ghost say" data-a="say" data-w="script" aria-pressed="false">' + ic('speaker', 18) + '<span>Hear my script</span></button>' : '') + '</div>' +
    '<label class="ck big"><input type="checkbox" data-a2="read"' + (rec.readAloud ? ' checked' : '') + '><span>I read it out loud and fixed anything I tripped over</span></label>' +
    '<h2>Turn it in</h2><ol class="next"><li><b>Download your script.</b> Downloading does not turn it in.</li><li>' + (CFG.submitUrl ? 'Tap <b>Submit on Canvas</b> and upload the file there.' : 'Upload the file to ' + esc(CFG.submitWhere) + '.') + '</li><li><b>Next:</b> ' + esc(CFG.nextStep) + '</li></ol>' +
    '<div data-live="gate"></div><div class="row wrap"><button class="btn pri" data-a="dl" id="dlb">' + ic('save', 18) + '<span>Download script (.docx)</span></button><button class="btn" data-a="copy" data-w="f">' + ic('copy', 18) + '<span>Copy script and sources</span></button><button class="btn ghost" data-a="copy" data-w="s">' + ic('copy', 18) + '<span>Copy script only</span></button></div><div id="copyout" role="status"></div><div data-live="submit"></div></div>' + surveyCard();
  return h;
}
const EXSCRIPT = [
  ['Hook', 'Forty-five families signed up for a garden plot before a single seed was planted.'],
  ['Background', 'The Elm Street Community Garden opens this Saturday on a lot that sat empty for years. Volunteers built it with help from the Brookfield Parks Department.'],
  ['Point 1', 'According to the Brookfield Parks Department, the garden has 20 raised beds, and they\'re free for anyone who lives in town.'],
  ['Point 2', 'On top of that, the Brookfield Food Pantry reports that one in six families here has trouble paying for fresh vegetables. A free garden bed could help with that.'],
  ['Point 3', 'Finally, volunteer leader Maria Lopez says, "We already have a waiting list, so we\'re planning ten more beds next spring."'],
  ['Closing', 'With every plot already claimed, the garden shows how much neighbors want a place to grow their own food. For the school news, I\'m Alex Rivera.']
];
function exScript() {
  const w = words(EXSCRIPT.map(x => x[1]).join(' '));
  return '<details class="exd fullex"><summary>See a full example script</summary><p class="lab2">Garden example (made up, for practice) · ' + w + ' words · about ' + fmt(secs(w)) + ' read out loud</p><div class="exdoc"><h3>How will the new community garden help families in our town?</h3>' +
    EXSCRIPT.map(([n, t]) => '<div class="drow"><div class="dh">' + n + '</div><div class="dt">' + esc(t) + '</div></div>').join('') +
    '<h4>Sources</h4><ol><li>Elm Street Community Garden Fact Sheet, Brookfield Parks Department</li><li>Fresh Food in Brookfield, Brookfield Food Pantry</li><li>Interview with Maria Lopez, volunteer leader</li></ol></div></details>';
}
function goalCard() {
  return '<div class="card goal"><h2>' + ic('celebrate', 22) + ' What you\'ll walk away with</h2><div class="goalrow"><div class="mini" aria-hidden="true"><b>Your question</b><i></i><i></i><u>Hook</u><i></i><u>Point 1, 2, 3</u><i></i><i></i><u>Closing</u><i></i><u>Sources</u></div><ul><li>A <b>60–90 second</b> news script with your name on it</li><li>3 points, each backed by a real fact</li><li>A file you upload to ' + esc(CFG.submitWhere) + '</li><li>A teleprompter to practice before you record</li></ul></div>' + exScript() + '</div>';
}
function profiles() {
  if (LMS.ok) { shell('<section class="hero"><h1>Script Speedrun</h1><p class="lead">Go from no topic to a finished news script in one class period. Seven quick steps, about 35 minutes.</p></section><div class="startgrid lmsstart">' + goalCard() + '<section class="card namec"><h2>' + (LMS.first ? 'Hi, ' + esc(LMS.first) + '!' : 'Ready?') + '</h2><p>Your work saves as you go, so you can stop and come back later.</p><button class="btn pri big" data-a="lmsstart">Start ' + ic('arrowR') + '</button></section></div>'); return; }
  const ps = Repo.list().sort((a, b) => b.lastActive - a.lastActive);
  let h = '<section class="hero"><h1>Script Speedrun</h1><p class="lead">Go from no topic to a finished news script in one class period. Seven quick steps, about 35 minutes.</p></section><div class="startgrid">' + goalCard() + '<section class="card namec"><h2>Who\'s working?</h2>';
  if (ps.length) h += '<div class="plist">' + ps.map(r => '<button class="prow" data-a="pick" data-id="' + esc(r.id) + '">' + ic('user', 22) + '<span><b>' + esc(r.name) + '</b><small>' + ('On step ' + (Math.min(r.step, 6) + 1) + ': ' + STEPS[Math.min(r.step, 6)].t) + '</small></span>' + ic('arrowR') + '</button>').join('') + '</div><p class="hint">Not you? Start a new one below.</p>';
  h += '<form data-f="new"><label class="fl" for="nm">Your first name or a nickname</label><div class="row" style="margin-top:0"><input id="nm" class="f" maxlength="30" autocomplete="off" required placeholder="e.g. Sam"><button class="btn pri" type="submit">Start ' + ic('arrowR') + '</button></div><p class="hint">This stays on this device. Don\'t use your full name or student ID.</p></form></section></div>';
  shell(h);
}
/* ---------- next-up marker: pulse the one thing to do next (game-style objective marker) ---------- */
function nextTarget() {
  const q = sel => document.querySelector(sel), blank = k => !filled(get(rec, k)), id = STEPS[rec.step].id, B = k => q('[data-bind="' + k + '"]');
  const pick = list => { for (const [cond, el, lab] of list) if (cond && el) return { el, lab }; return null; };
  let t = null;
  if (q('#gotb')) return { el: q('#gotb'), lab: 'Read, then tap Got it' };
  if (id === 'topic') { const m = rec.tmode, done = rec.topicSaved && !blank('topic') && !blank('question');
    t = done ? null : pick([[!m && blank('topic'), q('.tmodes'), 'Pick how to find a topic'], [m === 'maker' && !rec.showQ && blank('question'), q('.ichips'), 'Tap your interests'], [m === 'ai' && myInts().length < 2, q('.ichips'), 'Tap 2 interests'], [m === 'ai' && blank('question') && !(rec.events || []).some(e => e.type === 'ai-q-copy'), q('[data-a=aicopy][data-k=q]'), 'Copy your AI prompt'], [m === 'ready' && !rec.pack, q('.tool .fpick'), 'Pick a ready topic'], [blank('topic'), B('topic'), 'Type your topic'], [blank('question'), B('question'), 'Write your question'], [true, q('[data-a=tsave]'), 'Save your topic']]); }
  if (id === 'sources') t = pick(rec.sources.flatMap((sr, i) => [[blank('sources.' + i + '.title') && blank('sources.' + i + '.publisher'), B('sources.' + i + '.title'), 'Source ' + (i + 1) + ': title'], [blank('sources.' + i + '.facts.0'), B('sources.' + i + '.facts.0'), 'Source ' + (i + 1) + ': fact 1'], [blank('sources.' + i + '.facts.1'), B('sources.' + i + '.facts.1'), 'Source ' + (i + 1) + ': fact 2']]));
  if (id === 'points') t = pick(rec.points.flatMap((pt, i) => [[blank('points.' + i + '.claim'), B('points.' + i + '.claim'), 'Point ' + (i + 1) + ': what to know'], [!pt.fact, q('.fpick[aria-label="Fact for point ' + (i + 1) + '"]'), 'Point ' + (i + 1) + ': pick a fact']]));
  if (id === 'open') t = pick([[blank('hook'), B('hook'), 'Write your hook'], [blank('background'), B('background'), 'Write your background']]);
  if (id === 'write') t = pick(rec.spoken.map((x, i) => [blank('spoken.' + i), B('spoken.' + i), 'Point ' + (i + 1) + ': how you\'ll say it']));
  if (id === 'close') t = pick([[blank('closing'), B('closing'), 'Write your closing']]);
  if (id === 'script') { const g = { 'your hook': 0, 'point 1': 2, 'point 2': 3, 'point 3': 4, 'your closing': 5 }, m = gateMiss();
    t = pick([[m.length, m.length && q('#d_' + g[m[0]]), 'Finish ' + (m[0] || '')], [!rec.readAloud, q('[data-a2=read]')?.closest('label'), 'Read it out loud'], [!(rec.downloads > 0), q('#dlb'), 'Download your script'], [!!CFG.submitUrl && !(rec.submits > 0), q('#subb'), 'Submit on Canvas']]); }
  if (!t && id !== 'script') t = { el: q('[data-a=next]'), lab: 'Step done! Go to the next step', done: 1 };
  return t;
}
function nextUp() {
  if (!rec) return; const t = nextTarget(), old = nextUp.t?.el, nb = $('#nxt');
  if (old && old !== t?.el) old.classList.remove('pulse');
  const ae = document.activeElement, typing = ae && ae.matches && ae.matches('input.f,textarea') && ae !== t?.el;
  if (t) t.el.classList.toggle('pulse', !typing);
  if (nb) { nb.hidden = !t || !!t.done; nb.innerHTML = t && !t.done ? ic('arrowR', 16) + '<span><small>Next up</small>' + esc(t.lab) + '</span>' : ''; }
  const k = rec.step + ':' + (t?.done ? 1 : 0);
  const pc = progress(), pf = $('#pfill'); if (pf) { pf.style.width = pc + '%'; $('#ptxt').textContent = pc + '% done'; }
  $$('.rail button[data-i]').forEach(bt => { const i = +bt.dataset.i, d = !need(i).length; if (d !== bt.classList.contains('done')) { bt.classList.toggle('done', d); bt.classList.toggle('todo', !d); bt.querySelector('i').innerHTML = d ? ic('check', 16) : i + 1; } });
  const nb2 = $('.foot [data-a=next]'), lk = rec.step < 6 && need(rec.step).length > 0; if (nb2) { nb2.classList.toggle('lock', lk); nb2.setAttribute('aria-disabled', lk); nb2.title = lk ? 'Finish this step to unlock' : ''; } if (!lk && $('#fmsg')) $('#fmsg').textContent = '';
  nextUp.k = rec.step + ':' + (t && !t.done ? 0 : 1); nextUp.t = t;
}
function stampPop(i, sub) {
  const old = $('#stampfx'); if (old) old.outerHTML = '';
  const e = document.createElement('div'); e.id = 'stampfx'; e.className = 'stampfx'; e.setAttribute('role', 'status');
  e.innerHTML = stampHTML(i, true) + '<small>' + esc(sub) + '</small>'; document.body.appendChild(e); log('stamp-' + i);
  clearTimeout(stampPop.t); stampPop.t = setTimeout(() => { e.classList.add('out'); setTimeout(() => { e.outerHTML = ''; }, 400); }, 2200);
}
let toastT = 0;
function toast(msg) { let e = $('#toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.className = 'toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); } e.textContent = msg; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2600); }
const gateMiss = () => [['hook', 'your hook'], ['spoken.0', 'point 1'], ['spoken.1', 'point 2'], ['spoken.2', 'point 3'], ['closing', 'your closing']].filter(([k]) => words(get(rec, k)) < 4).map(([, n]) => n);
function grow(el) { (el ? [el] : $$('.dt-edit')).forEach(t => { t.style.height = 'auto'; t.style.height = (t.scrollHeight + t.offsetHeight - t.clientHeight) + 'px'; }); }
function live() {
  const af = $('#aip_f'); if (af) af.value = aiPromptF();
  queueMicrotask(nextUp);
  $$('[data-live]').forEach(e => { const k = e.dataset.live; if (k === 'meter') { e.outerHTML = meter(e.classList.contains('compact')); return; } if (k === 'submit') { e.innerHTML = !CFG.submitUrl ? '' : rec.downloads > 0 ? '<div class="subrow"><a class="btn pri" id="subb" data-a="submit" href="' + esc(CFG.submitUrl) + '" target="_blank" rel="noopener">' + ic('ext', 18) + '<span>Submit on Canvas</span></a><p class="hint">Opens your assignment in a new tab. Upload the file you just downloaded.</p></div>' : '<div class="subrow"><span class="btn pri lock" aria-disabled="true">' + ic('ext', 18) + '<span>Submit on Canvas</span></span><p class="hint">Download your script first, then submit it.</p></div>'; } else if (k === 'stamps') { e.innerHTML = STEPS.map((x, i) => stampHTML(i, earned(i))).join(''); } else if (k === 'gate') { const m = gateMiss(), b = $('#dlb'); if (b) { b.disabled = m.length > 0; b.setAttribute('aria-disabled', m.length > 0); } e.innerHTML = m.length ? '<p class="warnl">' + ic('x', 18) + '<span>Download unlocks when you\'ve written: ' + m.join(', ') + '. You can type right in the preview above.</span></p>' : ''; } else if (k === 'atip') { const n = (script().match(/according to/gi) || []).length; e.innerHTML = n > 1 ? '<p class="tipl atip">' + ic('bulb', 18) + '<span>You say "according to" ' + n + ' times. Try mixing it up: "' + esc(facts()[0]?.src || 'The city') + ' reports…", "A study from… found…", or "…says".</span></p>' : ''; } else if (k === 'tw') e.textContent = words(script()); else if (k === 'tt') e.textContent = fmt(secs(words(script()))); else { const w = words(get(rec, k)); e.textContent = w ? w + ' words · about ' + fmt(secs(w)) : ''; } });
}
function go(i) { setTimeout(() => sync('step', true), 0); nextUp.k = null; nextUp.t = null; { const sf = $('#stampfx'); if (sf) sf.outerHTML = ''; } $('#toast')?.classList.remove('show'); if (canSpeak) speechSynthesis.cancel(); sayBtn = null; if (rc) rc.stop(); rec.step = i; rec.seen = Math.max(rec.seen, Math.min(i, 6)); log('step'); save(); flush(); render.top = true; render(); scrollTo({ top: 0 }); }
async function copy(txt, label) {
  const out = $('#copyout');
  try { await navigator.clipboard.writeText(txt); out.innerHTML = '<p class="fb ok">' + ic('check', 18) + '<span>' + label + ' copied. Paste it into ' + esc(CFG.submitWhere) + '.</span></p>'; return true; }
  catch (e) { out.innerHTML = '<p class="fb no">' + ic('x', 18) + '<span>Your browser blocked copying. Select the text below and copy it yourself.</span></p><textarea class="f" rows="8" readonly id="manual"></textarea>'; const m = $('#manual'); m.value = txt; m.focus(); m.select(); return false; }
}
function full() {
  return (rec.topic ? '# ' + rec.topic + '\n\n' : '') + (rec.question ? 'Question: ' + rec.question + '\n\n' : '') + sections().map(([n, k]) => '## ' + n + '\n' + (String(get(rec, k) || '').trim() || '(not written yet)')).join('\n\n') +
    '\n\n## Sources\n' + rec.sources.filter(s => filled(s.title) || filled(s.publisher)).map((s, i) => (i + 1) + '. ' + [s.title, s.publisher].filter(filled).join(', ') + (s.url ? ' ' + s.url : '')).join('\n') + '\n';
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
  if (a !== 'next' && a !== 'pack') sure = null;
  if (a === 'lmsstart') { rec = blank(LMS.name || 'Student'); rec.id = 'lms-' + LMS.id; log('start'); dirty = true; flush(); sync('start', true); render.top = true; render(); scrollTo({ top: 0 }); return; }
  if (a === 'submit') { rec.submits = (rec.submits || 0) + 1; log('submit'); save(); flush(); sync('submit', true); return; }
  if (a === 'svpick') { const v = rec.survey = rec.survey || {}; v[b.dataset.k] = v[b.dataset.k] === b.dataset.v ? '' : b.dataset.v; save(); $$('[data-a=svpick][data-k="' + b.dataset.k + '"]').forEach(c => { const on = c.dataset.v === v[b.dataset.k]; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); return; }
  if (a === 'svsend') { const v = rec.survey = rec.survey || {}, miss = [!v.helpful && 'how much it helped', !v.easy && 'how easy it was'].filter(Boolean); if (miss.length) { $('#svmsg').textContent = 'Pick a number for ' + miss.join(' and ') + '.'; return; } v.at = now(); rec.surveyEdit = false; log('survey'); save(); flush(); sync('survey', true); const c = $('#survey'); if (c) c.outerHTML = surveyCard(); return; }
  if (a === 'svedit') { rec.surveyEdit = true; save(); const c = $('#survey'); if (c) c.outerHTML = surveyCard(); return; }
  if (a === 'pick') { const r = Repo.load(b.dataset.id); if (r) { rec = r; render.top = true; render(); scrollTo({ top: 0 }); } }
  if (a === 'switch') { flush(); rec = null; render(); }
  if (a === 'goto') { const i = +b.dataset.i; if (i > rec.seen) { $('#fmsg') && ($('#fmsg').textContent = 'Finish the steps before this one first.'); return; } go(i); }
  if (a === 'back') go(rec.step - 1);
  if (a === 'next') { const n = need(rec.step); if (n.length) { $('#fmsg').textContent = 'Still needed: ' + n.join(', ') + '.'; return; } if (rec.step === 0 && filled(rec.topic) && filled(rec.question)) rec.topicSaved = true; go(rec.step + 1); }
  if (a === 'int') { const v = b.dataset.v, l = rec.interests = rec.interests || [], k = l.indexOf(v); if (k >= 0) l.splice(k, 1); else if (l.length < 3) l.push(v); else { $('#iq').textContent = 'Pick up to 3. Tap one to unselect it first.'; return; } rec.showQ = l.length > 0 || filled(rec.ownInterest); save(); render(); }
  if (a === 'makeq') { if (!(rec.interests || []).length && !filled(rec.ownInterest)) { $('#iq').textContent = 'Tap at least one interest, or type one.'; return; } rec.showQ = true; log('question-ideas'); save(); render(); }
  if (a === 'moreq') { rec.qseed = (rec.qseed || 0) + 1; rec.showQ = true; save(); render(); }
  if (a === 'useq') { if (!filled(rec.topic)) rec.topic = b.dataset.s.replace(/^./, c => c.toUpperCase()); rec.question = b.dataset.q; log('question-picked'); save(); render(); const q = $('[data-bind=question]'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); q.scrollIntoView({ block: 'center' }); } }
  if (a === 'idea') { const x = IDEAS[+b.dataset.j]; $('#iq').textContent = x[0] + ': ' + x[1]; $$('.ichips .chip').forEach((c, j) => c.classList.toggle('on', j === +b.dataset.j)); }
  if (a === 'pack') { const x = PACKS.find(y => y.id === b.dataset.v); if (!x) return;
    if (rec.pack === x.id) { rec.pack = ''; save(); render(); return; }
    const mine = rec.sources.some((sr, j) => filled(sr.url) && !PACKS.some(y => y.src[j]?.url === sr.url) || sr.facts.some(filled));
    if (mine && sure !== 'pack' + x.id) { sure = 'pack' + x.id; $('#pq').textContent = 'This will replace the sources you already started. Tap it again to switch.'; return; }
    rec.pack = x.id; rec.topic = x.topic; rec.question = x.q; rec.sources = x.src.map(y => ({ title: y.title, publisher: y.publisher, url: y.url, facts: ['', ''], chk: { who: false, when: false, sell: false } })); log('pack-' + x.id); save(); render(); $('#pq') && ($('#pq').textContent = 'Done. Your topic, question and 2 sources are filled in. You can still change the question.'); }
  if (a === 'got') { (rec.got = rec.got || {})[STEPS[rec.step].id] = true; log('got-' + STEPS[rec.step].id); save(); render(); const w = $('.work') || $('#main .card:not(.tipc)'); if (w) w.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); w?.classList.add('reveal'); return; }
  if (a === 'nxt') { const tg = nextUp.t; if (tg) { tg.el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); (tg.el.matches('input,textarea,button') ? tg.el : tg.el.querySelector('button,input'))?.focus({ preventScroll: true }); } return; }
  if (a === 'say') { speak(b); return; }
  if (a === 'mic') { dictate(b); return; }
  if (a === 'tele') { tele(); return; }
  if (a === 'tclose') { teleStop(true); return; }
  if (a === 'tplay') { teleToggle(); return; }
  if (a === 'tsize') { teleSize(+b.dataset.d); return; }
  if (a === 'tspeed') { teleSpeed(+b.dataset.d); return; }
  if (a === 'tsave') { const m = [!filled(rec.topic) && 'your topic', !filled(rec.question) && 'your question'].filter(Boolean); if (m.length) { $('#tsq').textContent = 'Add ' + m.join(' and ') + ' first.'; return; } rec.topicSaved = true; log('topic-saved'); save(); flush(); render(); $('.tsaved')?.scrollIntoView({ block: 'nearest' }); }
  if (a === 'tedit') { rec.topicSaved = false; save(); render(); $('[data-bind=topic]')?.focus(); }
  if (a === 'tmode') { rec.tmode = b.dataset.v; log('tmode-' + rec.tmode); save(); render(); return; }
  if (a === 'aud') { rec.audience = rec.audience === b.dataset.v ? '' : b.dataset.v; save(); render(); }
  if (a === 'fact') { rec.points[+b.dataset.i].fact = b.dataset.k; save(); render(); }
  if (a === 'starter') ins(b.dataset.k, b.dataset.t);
  if (a === 'usefact') { const i = +b.dataset.i, f = factBy(rec.points[i].fact); if (f) ins('spoken.' + i, factLine(i)); }
  if (a === 'trans') { const i = +b.dataset.i, el = $('[data-bind="spoken.' + i + '"]'); if (!el) return; let v = el.value.replace(/^\s+/, ''); TRANS[i].forEach(x => { if (v.startsWith(x.trim())) v = v.slice(x.trim().length).replace(/^\s+/, ''); }); v = v.replace(/^([A-Z])(?![A-Z.])/, c => c.toLowerCase()); el.value = b.dataset.t + v; el.focus(); el.setSelectionRange(el.value.length, el.value.length); el.dispatchEvent(new Event('input', { bubbles: true })); }
  if (a === 'aiopen' || a === 'aino' || a === 'aishow') { const A = rec.ai = rec.ai || {}, k = b.dataset.k; A[k] = a === 'aiopen' ? 'open' : a === 'aino' ? 'hide' : ''; log('ai-' + k + '-' + (A[k] || 'show')); save(); render(); if (a === 'aiopen') $('#aip_' + k)?.scrollIntoView({ block: 'nearest' }); }
  if (a === 'aicopy') { const k = b.dataset.k, ta = $('#aip_' + k), st = $('#aist_' + k); if (k === 'f') ta.value = aiPromptF(); try { await navigator.clipboard.writeText(ta.value); st.innerHTML = '<span class="fb ok">' + ic('check', 16) + '<span>Copied. Paste it into the AI you use.</span></span>'; } catch (er) { ta.focus(); ta.select(); st.textContent = 'Copying was blocked. The prompt is selected: copy it yourself (Ctrl+C, or long-press on a phone).'; } log('ai-' + k + '-copy'); save(); }
  if (a === 'dl') { if (gateMiss().length) return; await download(); return; }
  if (a === 'copy') { const s = b.dataset.w === 's' ? script() : full(); if (!s) { $('#copyout').innerHTML = '<p class="fb no">' + ic('x', 18) + '<span>Nothing to copy yet.</span></p>'; return; } const ok = await copy(s, 'Script'); if (ok) rec.copies++; log('copy'); save(); flush(); }
});
/* ---------- read aloud, talk it, teleprompter (browser built-ins, free, nothing sent by this page) ---------- */
const canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
const SR = window.SpeechRecognition || window.webkitSpeechRecognition, canMic = !!SR;
let sayBtn = null;
function sayText(w) {
  if (w === 'script') return script() || 'Your script is empty so far.';
  const s = STEPS[rec.step], need0 = need(rec.step);
  const extra = { topic: 'First, pick who your video is for. If you have no idea, open the question maker or pick a ready topic. Then type your topic and your question.', sources: 'Search for two sources. For each one, write the title, who published it, the link, and two facts. Put facts in your own words, or copy an exact quote and put it in quotation marks.', points: 'For each point, write one sentence you want viewers to remember, then tap the fact that backs it up. Use a different fact for each point.', open: 'Write your hook, then two sentences of background.', write: 'For each point, write what you will say on camera. Tap Start with my fact to get going, then reword it.', close: 'Write your big takeaway, why it matters, and your sign-off.', script: 'Read your whole script. Fix anything that sounds wrong by typing in the preview. Then download it and upload the file.' }[s.id];
  return s.h + '. ' + s.tip + ' ' + extra + (need0.length && s.id !== 'script' ? ' Still needed: ' + need0.join(', ') + '.' : '');
}
function speak(b) {
  const ss = window.speechSynthesis, was = sayBtn === b && (ss.speaking || ss.pending);
  ss.cancel(); if (sayBtn) { sayBtn.setAttribute('aria-pressed', 'false'); sayBtn.querySelector('span').textContent = sayBtn.dataset.w === 'script' ? 'Hear my script' : 'Read this to me'; } sayBtn = null;
  if (was) return;
  const u = new SpeechSynthesisUtterance(sayText(b.dataset.w)); u.rate = b.dataset.w === 'script' ? 1 : 0.95;
  u.onend = u.onerror = () => { if (sayBtn === b) { b.setAttribute('aria-pressed', 'false'); b.querySelector('span').textContent = b.dataset.w === 'script' ? 'Hear my script' : 'Read this to me'; sayBtn = null; } };
  sayBtn = b; b.setAttribute('aria-pressed', 'true'); b.querySelector('span').textContent = 'Stop'; ss.speak(u); log('say-' + b.dataset.w);
}
let rc = null, rcBtn = null;
function micMsg(b, txt) { let m = b.closest('.flrow')?.nextElementSibling; if (!m || !m.classList.contains('micmsg')) { m = document.createElement('p'); m.className = 'micmsg'; m.setAttribute('role', 'status'); b.closest('.flrow').after(m); } m.textContent = txt; }
function dictate(b) {
  if (rc) { const same = rcBtn === b; rc.stop(); if (same) return; }
  const k = b.dataset.k; let r; try { r = new SR(); } catch (e) { micMsg(b, 'Talk it doesn\'t work here. Try your device\'s own dictation: Windows key + H, Chromebook Search + D, or the mic on a phone keyboard.'); return; }
  r.lang = document.documentElement.lang || 'en-US'; r.continuous = true; r.interimResults = false;
  r.onresult = ev => { for (let j = ev.resultIndex; j < ev.results.length; j++) if (ev.results[j].isFinal) { let t = ev.results[j][0].transcript.trim(); const el = $('[data-bind="' + k + '"]'); if (!t || !el) continue; if (!filled(el.value) || /[.!?]\s*$/.test(el.value)) t = t.replace(/^./, c => c.toUpperCase()); ins(k, t + ' '); } };
  r.onerror = ev => micMsg(b, ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'The mic is blocked here. Try your device\'s own dictation: Windows key + H, Chromebook Search + D, or the mic on a phone keyboard.' : ev.error === 'no-speech' ? 'I didn\'t hear anything. Tap Talk it and try again.' : 'Talk it stopped. Tap it to try again.');
  r.onend = () => { b.setAttribute('aria-pressed', 'false'); b.classList.remove('on'); b.querySelector('span').textContent = 'Talk it'; if (rc === r) { rc = null; rcBtn = null; } };
  try { r.start(); } catch (e) { micMsg(b, 'Talk it couldn\'t start. Tap it again.'); return; }
  rc = r; rcBtn = b; b.setAttribute('aria-pressed', 'true'); b.classList.add('on'); b.querySelector('span').textContent = 'Stop'; micMsg(b, 'Listening. Say it out loud, then tap Stop. Check the words after.'); log('mic');
}
const TP = { on: false, run: false, size: 40, speed: 1, last: 0, raf: 0 };
function tele() {
  const txt = script(); if (!txt) return;
  const o = document.createElement('div'); o.className = 'tele'; o.id = 'tele'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Teleprompter');
  o.innerHTML = '<div class="tbar"><button class="btn sm" data-a="tplay" id="tplay">' + ic('play', 18) + '<span>Start</span></button><span class="tgrp"><button class="btn sm ghost" data-a="tspeed" data-d="-1" aria-label="Slower">Slower</button><span id="tspd">1x</span><button class="btn sm ghost" data-a="tspeed" data-d="1" aria-label="Faster">Faster</button></span><span class="tgrp"><button class="btn sm ghost" data-a="tsize" data-d="-1" aria-label="Smaller text">A-</button><button class="btn sm ghost" data-a="tsize" data-d="1" aria-label="Bigger text">A+</button></span><button class="btn sm ghost" data-a="tclose">' + ic('x', 18) + '<span>Close</span></button></div><div class="tscroll" id="tscroll"><div class="tline" aria-hidden="true"></div><div class="ttext" id="ttext">' + txt.split(/\n+/).map(x => '<p>' + esc(x) + '</p>').join('') + '</div></div>';
  document.body.appendChild(o); document.body.classList.add('noscroll'); TP.on = true; TP.run = false; TP.speed = 1; teleSize(0); $('#tplay').focus(); log('teleprompter');
}
function teleSize(d) { TP.size = Math.max(24, Math.min(72, TP.size + d * 6)); const t = $('#ttext'); if (t) t.style.fontSize = TP.size + 'px'; }
function teleSpeed(d) { TP.speed = Math.max(0.5, Math.min(2, Math.round((TP.speed + d * 0.25) * 100) / 100)); $('#tspd').textContent = TP.speed + 'x'; }
function teleToggle() { if (TP.done) { TP.done = false; $('#tscroll').scrollTop = 0; } TP.run = !TP.run; const b = $('#tplay'); b.innerHTML = ic(TP.run ? 'pause' : 'play', 18) + '<span>' + (TP.run ? 'Pause' : (($('#tscroll').scrollTop > 0) ? 'Keep going' : 'Start')) + '</span>'; if (TP.run) { TP.last = performance.now(); TP.acc = $('#tscroll').scrollTop; TP.raf = requestAnimationFrame(teleTick); } }
function teleTick(t) {
  if (!TP.on || !TP.run) return; const sc = $('#tscroll'), tx = $('#ttext'); if (!sc) return;
  const total = Math.max(5, secs(words(script()))), dist = tx.offsetHeight, dt = (t - TP.last) / 1000; TP.last = t;
  TP.acc += dist / total * TP.speed * dt; sc.scrollTop = TP.acc;
  if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) { TP.run = false; $('#tplay').innerHTML = ic('play', 18) + '<span>Start over</span>'; TP.done = true; return; }
  TP.raf = requestAnimationFrame(teleTick);
}
function teleStop(close) { TP.run = false; cancelAnimationFrame(TP.raf); if (close) { $('#tele')?.remove(); document.body.classList.remove('noscroll'); TP.on = false; $('[data-a=tele]')?.focus(); } }
document.addEventListener('keydown', e => { if (!TP.on) return; if (e.key === 'Escape') teleStop(true); if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); teleToggle(); } });
let docxReady = null;
function loadDocx() { return docxReady = docxReady || new Promise((ok, no) => { if (window.docx) return ok(window.docx); const sc = document.createElement('script'); sc.src = 'vendor/docx.iife.js'; sc.onload = () => ok(window.docx); sc.onerror = () => { docxReady = null; no(new Error('load')); }; document.head.appendChild(sc); }); }
async function buildDocx() {
  const D = await loadDocx(), { Document, Packer, Paragraph, TextRun, HeadingLevel } = D, w = words(script());
  const para = (t, o) => new Paragraph(Object.assign({ children: [new TextRun({ text: t, size: 24, font: 'Arial' })], spacing: { after: 160 } }, o || {}));
  const kids = [new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: rec.question || 'News script', font: 'Arial', bold: true, size: 40 })], spacing: { after: 200 } }),
    para('Name: ' + rec.name), para('Topic: ' + (rec.topic || '')), ...(rec.audience ? [para('Audience: ' + rec.audience)] : []), para('Date: ' + new Date().toLocaleDateString()),
    para('Length: ' + w + ' words, about ' + fmt(secs(w)) + ' read aloud (goal: ' + CFG.minSeconds + '–' + CFG.maxSeconds + ' seconds)', { spacing: { after: 320 } })];
  sections().forEach(([n, k]) => { kids.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: n, font: 'Arial', bold: true, size: 28 })], spacing: { before: 200, after: 100 } }));
    String(get(rec, k) || '').trim().split(/\n+/).filter(Boolean).forEach(t => kids.push(para(t))); if (!filled(get(rec, k))) kids.push(para('(not written yet)')); });
  kids.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: 'Sources', font: 'Arial', bold: true, size: 28 })], spacing: { before: 320, after: 100 } }));
  rec.sources.filter(x => filled(x.title) || filled(x.publisher)).forEach((x, i) => kids.push(para((i + 1) + '. ' + [x.title, x.publisher].filter(filled).join(', ') + (x.url ? ' ' + x.url : ''))));
  return Packer.toBlob(new Document({ creator: rec.name, title: rec.question || 'News script', sections: [{ properties: { page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } }, children: kids }] }));
}
async function download() {
  const out = $('#copyout'); out.innerHTML = '<p class="hint">Making your file…</p>';
  let blob; try { blob = await buildDocx(); } catch (e) { out.innerHTML = '<p class="fb no">' + ic('x', 18) + '<span>Couldn\'t make the file. Use Copy script and sources instead, and paste it into a doc.</span></p>'; return; }
  let dl = null; try { dl = window.claude?.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; }
  try {
    if (dl) await dl.save({ filename: fileName(), data: blob });
    else { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = fileName(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
    rec.downloads = (rec.downloads || 0) + 1; log('download'); save(); flush(); live(); sync('download', true); if (LMS.ok) LMS.status(true);
    out.innerHTML = '<p class="fb ok">' + ic('check', 18) + '<span>Saved as "' + esc(fileName()) + '". Now upload it to ' + esc(CFG.submitWhere) + '.</span></p>';
  } catch (e) { out.innerHTML = '<p class="fb no">' + ic('x', 18) + '<span>' + (e && e.code === 'declined' ? 'Download canceled. Tap Download again when you\'re ready.' : e && e.code === 'host_unavailable' ? 'This app can\'t save files. Open this page in a web browser, or use Copy script and sources.' : 'The download didn\'t work here. Use Copy script and sources and paste it into a doc.') + '</span></p>'; }
}
function ins(k, txt) {
  const el = document.querySelector('[data-bind="' + k + '"]'); if (!el) return;
  const s = el.selectionStart ?? el.value.length, e2 = el.selectionEnd ?? el.value.length, before = el.value.slice(0, s), pad = before && !/\s$/.test(before) ? ' ' : '';
  el.value = before + pad + txt + el.value.slice(e2); const c = (before + pad + txt).length; el.focus(); el.setSelectionRange(c, c); el.dispatchEvent(new Event('input', { bubbles: true }));
}
document.addEventListener('focusout', () => setTimeout(() => rec && nextUp(), 0));
document.addEventListener('toggle', e => { if (!rec || !e.target.classList?.contains('ideas')) return; if (e.target.classList.contains('ready')) rec.readyOpen = e.target.open; else if (e.target.classList.contains('own')) rec.ownOpen = e.target.open; else rec.makerOpen = e.target.open; }, true);
document.addEventListener('input', e => { const t = e.target; if (t.dataset.svt && rec) { (rec.survey = rec.survey || {})[t.dataset.svt] = t.value.slice(0, 1000); save(); return; } if (t.dataset.bind && rec) { set(rec, t.dataset.bind, t.value); save(); live(); if (t.classList.contains('dt-edit')) grow(t); if (t.dataset.bind === 'ownInterest' && $('#aiq')) $('#aiq').innerHTML = topicAI(); { const m = /^sources\.(\d)\.url$/.exec(t.dataset.bind), o = m && $('#ol_' + m[1]); if (o) o.outerHTML = openBtn(+m[1], t.value); }
    if (t.id === 'kw') { rec.kwFor = rec.question; $('#slinks').innerHTML = slinks(t.value); } } });
document.addEventListener('change', e => { const t = e.target; if (!rec) return;
  if (t.dataset.sv) { (rec.survey = rec.survey || {})[t.dataset.sv] = +t.value; save(); }
  if (t.dataset.chk) { const [i, k] = t.dataset.chk.split('|'); rec.sources[+i].chk[k] = t.checked; save(); }
  if (t.dataset.a2 === 'read') { rec.readAloud = t.checked; save(); nextUp(); } });
document.addEventListener('submit', e => { e.preventDefault(); const n = ($('#nm')?.value || '').trim().slice(0, 30); if (!n) return; rec = blank(n); log('start'); dirty = true; flush(); render.top = true; render(); scrollTo({ top: 0 }); });
if (LMS.ok) { const r = LMS.load() || Repo.load('lms-' + LMS.id); if (r && r.id) { rec = r; if (LMS.name) rec.name = LMS.name; } }
loadConfig();
render();
}
