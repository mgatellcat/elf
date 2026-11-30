/* ===================== Ajudants de l'Elf · core ===================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickR = a => a[Math.random() * a.length | 0];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D = DATA, F = D.frame;
const VERB = id => D.verbs.find(v => v.id === id);

let RUN = 0;
class Abort extends Error {}
const timers = new Set();
function wait(ms){ const t = RUN; return new Promise((res, rej) => { const id = setTimeout(() => { timers.delete(id); t === RUN ? res() : rej(new Abort()); }, ms); timers.add(id); }); }
function live(t){ if (t !== RUN) throw new Abort(); }
function newRun(){ RUN++; timers.forEach(clearTimeout); timers.clear(); hush(); stopMusic(); paused = false; $('#pause').hidden = true; }

/* ===================== CONFIG ===================== */
const DEF = {v:1, nm1:'', nm2:'', fixChar:'', video:true, logoM:false, fisioM:false,
  people:D.people.map(p => p.id), verbs:D.verbs.map(v => v.id),
  nq:4, qopts:4, ynq:true, qStrip:true, more:true,
  voice:true, voiceName:'__rec', elfPitch:1, rate:1, sound:true, vol:0.85,
  dwell:1500, grace:300, arm:800, act:'both', clock:true, clockCol:'#ffd400', dot:true, dotCol:'#ff2fa0', dotSize:60, dotAlpha:0.35, hideCursor:false};
let cfg = Object.assign({}, DEF);
try { const s = JSON.parse(localStorage.getItem('ajudantsElfCfg') || 'null'); if (s) cfg = Object.assign({}, DEF, s); } catch(e) {}
const saveCfg = () => { try { localStorage.setItem('ajudantsElfCfg', JSON.stringify(cfg)); } catch(e) {} };
function applyCfg(){
  const r = document.documentElement.style;
  r.setProperty('--clk', cfg.clockCol); r.setProperty('--dc', cfg.dotCol);
  r.setProperty('--ds', cfg.dotSize + 'px'); r.setProperty('--da', cfg.dotAlpha);
  document.body.classList.toggle('nocursor', !!cfg.hideCursor);
  if (master) master.gain.value = cfg.sound ? cfg.vol : 0;
}
const GDEF = {nena1:'Lluna', nena2:'Mar'};
const nameOf = c => ((c === 'nena1' ? cfg.nm1 : cfg.nm2) || '').trim() || GDEF[c];
const isCustom = c => nameOf(c) !== GDEF[c];
const anyVoice = () => cfg.voiceName !== '__rec';     // a voice that can say any text (downloaded Ona or a system voice)

/* ===================== GAZE / DWELL ENGINE ===================== */
const G = {x:-9999, y:-9999, cur:null, start:0, seen:0, cool:null};
let lock = false, armAt = 0, paused = false;
const clockEl = $('#clock'), dotEl = $('#dot');
addEventListener('pointermove', e => {
  G.x = e.clientX; G.y = e.clientY;
  if (cfg.dot && e.pointerType !== 'touch') { dotEl.hidden = false; dotEl.style.transform = `translate(${G.x}px,${G.y}px)`; }
});
document.addEventListener('mouseleave', () => { G.x = G.y = -9999; dotEl.hidden = true; });
function onGaze(el, fn){ el.setAttribute('data-gaze', ''); el._gz = fn; return el; }
function offGaze(el){ el.removeAttribute('data-gaze'); el.classList.remove('gz-on'); el._gz = null; if (G.cur === el) clearCur(); }
function clearCur(){ if (G.cur) G.cur.classList.remove('gz-on'); G.cur = null; clockEl.hidden = true; }
function activate(el){ const fn = el && el._gz; if (!fn || lock || (paused && !el.hasAttribute('data-always'))) return; clearCur(); G.cool = el; fn(el); }
function arm(){ armAt = performance.now() + cfg.arm; clearCur(); }
function gazeLoop(t){
  requestAnimationFrame(gazeLoop);
  let raw = null;
  if (G.x > -999 && $('#settings').hidden) { const h = document.elementFromPoint(G.x, G.y); raw = h && h.closest ? h.closest('[data-gaze]') : null; }
  if (G.cool && raw !== G.cool) G.cool = null;
  const el = (raw && raw !== G.cool && (!paused || raw.hasAttribute('data-always'))) ? raw : null;
  if (cfg.act === 'click' || lock || t < armAt) { if (G.cur) clearCur(); return; }
  if (el) {
    if (el !== G.cur) { if (G.cur) G.cur.classList.remove('gz-on'); G.cur = el; G.start = t; el.classList.add('gz-on'); }
    G.seen = t;
  } else if (G.cur) {
    if (t - G.seen > cfg.grace || !G.cur.isConnected || !G.cur.hasAttribute('data-gaze')) { clearCur(); return; }
  }
  if (G.cur) {
    const p = (t - G.start) / cfg.dwell;
    if (cfg.clock) {
      const r = G.cur.getBoundingClientRect();
      const s = clamp(Math.min(r.width, r.height) * .62, 70, 240);
      clockEl.hidden = false; clockEl.style.left = (r.left + r.width / 2) + 'px'; clockEl.style.top = (r.top + r.height / 2) + 'px';
      clockEl.style.width = clockEl.style.height = s + 'px'; clockEl.style.setProperty('--p', Math.min(1, p).toFixed(3));
    }
    if (p >= 1) activate(G.cur);
  }
}
requestAnimationFrame(gazeLoop);
document.addEventListener('click', e => {
  if (cfg.act === 'gaze') return;
  const el = e.target.closest && e.target.closest('[data-gaze]');
  if (el) activate(el);
});
function waitGaze(els){
  const t = RUN; arm();
  return new Promise((res, rej) => {
    els.forEach(el => onGaze(el, hit => { els.forEach(offGaze); if (t !== RUN) return rej(new Abort()); res(hit); }));
  });
}

/* ===================== SOUND ===================== */
let actx = null, master = null, musicStop = null;
function ac(){
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); master = actx.createGain(); master.gain.value = cfg.sound ? cfg.vol : 0; master.connect(actx.destination); } catch(e) { return null; } }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
function bell(f, t0 = 0, dur = 1.1, vol = .16){
  const a = ac(); if (!a || !cfg.sound) return; const t = a.currentTime + t0;
  [[1, 1], [2.76, .35], [5.4, .12]].forEach(([k, v]) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f * k;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur / (k > 1 ? 2 : 1));
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
  });
}
function sleigh(t0 = 0, n = 8){ const a = ac(); if (!a || !cfg.sound) return;
  for (let i = 0; i < n; i++) { const t = a.currentTime + t0 + i * .11, len = .08; const b = a.createBuffer(1, a.sampleRate * len, a.sampleRate), d = b.getChannelData(0);
    for (let j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / d.length, 3);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'highpass'; f.frequency.value = 6000; g.gain.value = .12;
    s.buffer = b; s.connect(f); f.connect(g); g.connect(master); s.start(t); }
}
const sfx = {
  select(){ bell(mf(84), 0, .5, .12); bell(mf(91), .07, .6, .1); },
  ok(){ [72, 76, 79, 84].forEach((m, i) => bell(mf(m), i * .11, 1.2, .14)); sleigh(.1, 6); },
  no(){ const a = ac(); if (!a || !cfg.sound) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(150, t + .45); g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .5);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + .55); },
  magic(){ for (let i = 0; i < 12; i++) bell(mf(84 + [0, 2, 4, 7, 9, 12][i % 6] + (i > 5 ? 12 : 0)), i * .06, .7, .07); },
  poof(){ sleigh(0, 4); bell(mf(96), 0, .3, .05); }
};
/* music box tune for the video and the final screen (traditional carol, public domain) */
const TUNE = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[76,1],[74,1],[74,1],[76,1],[74,2],[79,2]];
function playMusic(vol = .05){
  stopMusic(); const a = ac(); if (!a || !cfg.sound) return;
  let stop = false, tm = null; const beat = .26;
  const loop = () => { if (stop) return; let t = 0;
    TUNE.forEach(([m, b]) => { bell(mf(m), t, Math.max(.5, b * beat * 2), vol); if (b >= 2) bell(mf(m - 24), t, 1.4, vol * .6); t += b * beat; });
    tm = setTimeout(loop, (t + .8) * 1000); };
  loop(); musicStop = () => { stop = true; clearTimeout(tm); };
}
function stopMusic(){ if (musicStop) { musicStop(); musicStop = null; } }

/* ===================== VOICE ===================== */
let voices = [];
function loadVoices(){ try { voices = speechSynthesis.getVoices() || []; } catch(e) { voices = []; } fillVoiceSelect(); }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
const vAudio = new Audio();
let clipFin = null;
function playClip(src, pitch){
  return new Promise(res => {
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    try {
      hush(); clipFin = fin; vAudio.src = src; vAudio.volume = clamp(cfg.vol + .15, 0, 1);
      const keep = pitch === 1;
      vAudio.preservesPitch = keep; vAudio.mozPreservesPitch = keep; vAudio.webkitPreservesPitch = keep;
      const r = clamp(cfg.rate * pitch, .5, 2); vAudio.defaultPlaybackRate = r; vAudio.playbackRate = r;
      vAudio.onended = fin; vAudio.onerror = fin; setTimeout(fin, 15000);
      const pr = vAudio.play(); if (pr) pr.catch(fin);
    } catch(e) { fin(); }
  });
}
function sysSay(text, elf){
  if (!('speechSynthesis' in window)) return wait(Math.min(2600, 500 + text.length * 45)).catch(() => {});
  return new Promise(res => {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = voices.find(v => v.name === cfg.voiceName) || voices.find(v => /^ca/i.test(v.lang || ''));
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'ca-ES';
      u.rate = cfg.rate * (elf ? 1.08 : .95); u.pitch = elf ? clamp(1.65 * cfg.elfPitch, 0, 2) : 1.05; u.volume = clamp(cfg.vol + .15, 0, 1);
      let done = false; const fin = () => { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin; setTimeout(fin, 2000 + text.length * 95);
      speechSynthesis.speak(u);
    } catch(e) { res(); }
  });
}
/* kind 'E' = the elf (higher, quicker voice); 'N' = the girl's sentence and the pictogram words */
async function say(text, kind = 'E'){
  if (!cfg.voice) return wait(Math.min(2600, 500 + text.length * 45)).catch(() => {});
  const elf = kind === 'E';
  if (cfg.voiceName === '__ona_dl' && PV.st === 'ready') { try { return await pvSay(text, elf ? 1.24 * cfg.elfPitch : 1); } catch(e) {} }
  if (cfg.voiceName === '__rec' || cfg.voiceName === '__ona_dl') { const src = VOICE[kind + '|' + text]; if (src) return playClip(src, elf ? cfg.elfPitch : 1); }
  return sysSay(text, elf);
}
function hush(){ try { speechSynthesis.cancel(); } catch(e) {} try { vAudio.pause(); } catch(e) {} if (clipFin) { const f = clipFin; clipFin = null; f(); } if (typeof pvStop === 'function') pvStop(); }
function fillVoiceSelect(){
  const sel = $('#c-voiceName'); if (!sel) return;
  const ca = voices.filter(v => /^ca/i.test(v.lang || '')), other = voices.filter(v => /^es/i.test(v.lang || ''));
  let h = `<option value="__rec">Veu catalana gravada (Ona)</option>`;
  if (PV && PV.st === 'ready') h += `<option value="__ona_dl">Veu Ona descarregada (pot dir els noms)</option>`;
  ca.forEach(v => h += `<option value="${esc(v.name)}">Ordinador: ${esc(v.name)}</option>`);
  other.forEach(v => h += `<option value="${esc(v.name)}">Ordinador (castellà): ${esc(v.name)}</option>`);
  sel.innerHTML = h;
  if (![...sel.options].some(o => o.value === cfg.voiceName)) cfg.voiceName = '__rec';
  sel.value = cfg.voiceName;
  const info = $('#voiceInfo');
  if (info) info.textContent = ca.length ? '' : "Aquest ordinador no té cap veu catalana instal·lada: feu servir la veu gravada o la descarregable.";
}

/* ---- Downloadable Ona voice (Piper in the browser), same engine as Mira i Brilla and PictoEscriu ----
   The engine comes from jsDelivr/unpkg at fixed versions and is checked with SHA-256; the voice comes from
   Hugging Face (rhasspy/piper-voices). Everything stays in the browser's Cache Storage and then works offline. */
var PV = {
  CACHE:'ajudants-elf-veus-1', KEY:'https://ajudants-elf.local/veus/',
  CDN:['https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/'],
  HF:['https://huggingface.co/rhasspy/piper-voices/resolve/main/', 'https://huggingface.co/diffusionstudio/piper-voices/resolve/main/'],
  ENGINE:[
    {k:'ort.js', p:'onnxruntime-web@1.18.0/dist/ort.wasm.min.js', size:142930, sha:'kFM6P9cAbff4l8DWPEaJltpcjkMOOZZNkuvlhsSZZhQ=', type:'text/javascript'},
    {k:'ort-wasm-simd.wasm', p:'onnxruntime-web@1.18.0/dist/ort-wasm-simd.wasm', size:10595041, sha:'9TO18heQVj11VsYRw4NaxlhI7jJtomiarFTtfZzIxqQ=', type:'application/wasm'},
    {k:'piper_phonemize.js', p:'@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.js', size:120714, sha:'/vDC/EQtJP3vXHx8w31dojFEB2QP4Rqxv+NHxyPf8Zs=', type:'text/javascript'},
    {k:'piper_phonemize.wasm', p:'@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.wasm', size:635212, sha:'t3fNEHqR0rzGoepG8sJqZip0BzlP6EWJGYrqqD3XqdY=', type:'application/wasm'},
    {k:'piper_phonemize.data', p:'@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.data', size:18077249, sha:'KfECXrI6W1wZLNFKbvvORQlAL/JlQFBy7m99Ggm3j4w=', type:'application/octet-stream'}],
  MODEL:{path:'ca/ca_ES/upc_ona/medium/ca_ES-upc_ona-medium', size:63201294},
  st:'none', got:0, need:1, abort:null, engine:null, sess:null, cfg:null, ph:null, phOut:[], src:null, done:null, tok:0, mem:new Map()
};
const pvCanStore = () => typeof caches !== 'undefined' && !!(window.crypto && crypto.subtle);
const pvKey = k => PV.KEY + k;
const pvFiles = () => { const base = PV.MODEL.path.split('/').pop();
  return [{k:base + '.onnx.json', p:PV.MODEL.path + '.onnx.json', hf:true, size:5000, type:'application/json'}, {k:base + '.onnx', p:PV.MODEL.path + '.onnx', hf:true, size:PV.MODEL.size, type:'application/octet-stream'}]; };
const pvCache = () => caches.open(PV.CACHE);
async function pvMissing(){ const c = await pvCache(), out = []; for (const f of [...PV.ENGINE, ...pvFiles()]) if (!(await c.match(pvKey(f.k)))) out.push(f); return out; }
async function pvCheck(){
  if (!pvCanStore()) { PV.st = 'unsupported'; pvUI(); return; }
  try { if (PV.st !== 'downloading') PV.st = (await pvMissing()).length ? 'none' : 'ready'; } catch(e) { PV.st = 'none'; }
  if (PV.st !== 'ready' && cfg.voiceName === '__ona_dl') { cfg.voiceName = '__rec'; saveCfg(); }
  pvUI(); fillVoiceSelect();
}
async function pvSha(blob){ const h = new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())); let b = ''; h.forEach(x => b += String.fromCharCode(x)); return btoa(b); }
async function pvFetch(f, signal){
  let last = null;
  for (const base of (f.hf ? PV.HF : PV.CDN)) {
    const before = PV.got;
    try {
      const r = await fetch(base + f.p, {signal}); if (!r.ok) throw new Error('http ' + r.status);
      if (!r.body || !r.body.getReader) { const b = await r.blob(); PV.got += b.size; pvUI(); return b; }
      const rd = r.body.getReader(), parts = [];
      for (;;) { const {done, value} = await rd.read(); if (done) break; parts.push(value); PV.got += value.length; pvUI(); }
      return new Blob(parts);
    } catch(e) { if (signal.aborted) throw e; last = e; PV.got = before; }
  }
  throw last || new Error('net');
}
async function pvDownload(){
  if (!pvCanStore() || PV.st === 'downloading') return;
  const ab = new AbortController(); PV.abort = ab;
  PV.st = 'downloading'; PV.err = ''; PV.got = 0; PV.need = 1; pvUI();
  try {
    const c = await pvCache(), files = await pvMissing();
    PV.need = files.reduce((n, f) => n + f.size, 0) || 1; pvUI();
    for (const f of files) {
      const blob = await pvFetch(f, ab.signal);
      if (f.sha && await pvSha(blob) !== f.sha) throw new Error('integrity');
      await c.put(pvKey(f.k), new Response(blob, {headers:{'Content-Type':f.type}}));
    }
    PV.st = 'ready';
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch(e) {}
    cfg.voiceName = '__ona_dl'; saveCfg();
  } catch(e) {
    PV.st = ab.signal.aborted ? 'none' : 'error';
    PV.err = ab.signal.aborted ? '' : (e && e.message === 'integrity' ? "Un fitxer baixat no és l'original: no s'ha fet servir." : "No s'ha pogut baixar. Cal internet (i que la xarxa del centre deixi entrar a huggingface.co i cdn.jsdelivr.net).");
  }
  PV.abort = null; pvUI(); fillVoiceSelect(); syncInputs();
}
async function pvRemove(){
  pvStop();
  try { await caches.delete(PV.CACHE); } catch(e) {}
  PV.sess = null; PV.engine = null; PV.mem.clear(); PV.st = 'none';
  if (cfg.voiceName === '__ona_dl') { cfg.voiceName = '__rec'; saveCfg(); }
  pvUI(); fillVoiceSelect(); syncInputs();
}
function pvUI(){
  const dl = $('#pvDl'), del = $('#pvDel'), info = $('#pvInfo'), bar = $('#pvBar'); if (!dl) return;
  dl.hidden = PV.st === 'ready'; del.hidden = PV.st !== 'ready'; bar.hidden = PV.st !== 'downloading';
  dl.disabled = PV.st === 'downloading' || PV.st === 'unsupported';
  dl.textContent = PV.st === 'downloading' ? 'Baixant…' : '⬇ Descarregar la veu Ona';
  if (PV.st === 'downloading') { bar.value = Math.min(1, PV.got / PV.need); info.textContent = Math.round(PV.got / 1e6) + ' de ' + Math.round(PV.need / 1e6) + ' MB'; }
  else info.textContent = PV.st === 'ready' ? '✔ Veu Ona descarregada en aquest navegador' : PV.st === 'error' ? PV.err : PV.st === 'unsupported' ? 'Aquest navegador no pot guardar la veu. Obriu el joc amb Chrome o Edge.' : '';
}
async function pvBlobURL(k){ const r = await (await pvCache()).match(pvKey(k)); if (!r) throw new Error('missing ' + k); return URL.createObjectURL(await r.blob()); }
function pvScript(url){ return new Promise((res, rej) => { const el = document.createElement('script'); el.src = url; el.onload = res; el.onerror = () => rej(new Error('script')); document.head.appendChild(el); }); }
async function pvNewPhonemizer(){
  const wasm = await pvBlobURL('piper_phonemize.wasm'), data = await pvBlobURL('piper_phonemize.data');
  PV.ph = await createPiperPhonemize({print:l => PV.phOut.push(l), printErr:() => {}, locateFile:f => f.endsWith('.wasm') ? wasm : f.endsWith('.data') ? data : f});
}
function pvEngine(){
  return PV.engine || (PV.engine = (async () => {
    if (!window.ort) await pvScript(await pvBlobURL('ort.js'));
    ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false;
    ort.env.wasm.wasmPaths = {'ort-wasm-simd.wasm':await pvBlobURL('ort-wasm-simd.wasm')};
    if (!window.createPiperPhonemize) await pvScript(await pvBlobURL('piper_phonemize.js'));
    await pvNewPhonemizer();
  })().catch(e => { PV.engine = null; throw e; }));
}
function pvSession(){
  return PV.sess || (PV.sess = (async () => {
    await pvEngine();
    const c = await pvCache(), [cf, md] = pvFiles();
    PV.cfg = await (await c.match(pvKey(cf.k))).json();
    return ort.InferenceSession.create(await (await c.match(pvKey(md.k))).arrayBuffer(), {executionProviders:['wasm']});
  })().catch(e => { PV.sess = null; throw e; }));
}
function pvPhonemize(text){
  const run = () => { PV.phOut = []; PV.ph.callMain(['-l', (PV.cfg.espeak && PV.cfg.espeak.voice) || 'ca', '--input', JSON.stringify([{text}]), '--espeak_data', '/espeak-ng-data']);
    const out = []; for (const l of PV.phOut) { try { const j = JSON.parse(l); if (j.phoneme_ids && j.phoneme_ids.length) out.push(j.phoneme_ids); } catch(e) {} } return out; };
  try { return run(); } catch(e) { return []; }
}
async function pvSynth(text){
  const key = cfg.rate + '|' + text;
  if (PV.mem.has(key)) return PV.mem.get(key);
  const sess = await pvSession(), inf = PV.cfg.inference || {};
  let lines = pvPhonemize(text);
  if (!lines.length) { await pvNewPhonemizer(); lines = pvPhonemize(text); }
  if (!lines.length) throw new Error('phonemes');
  const pcms = [];
  for (const ids of lines) {
    const out = await sess.run({input:new ort.Tensor('int64', BigInt64Array.from(ids, x => BigInt(x)), [1, ids.length]),
      input_lengths:new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
      scales:new ort.Tensor('float32', Float32Array.from([inf.noise_scale ?? 0.667, (inf.length_scale ?? 1) / cfg.rate, inf.noise_w ?? 0.8]), [3])});
    pcms.push(Object.values(out)[0].data);
  }
  const pcm = new Float32Array(pcms.reduce((n, x) => n + x.length, 0)); let o = 0; pcms.forEach(x => { pcm.set(x, o); o += x.length; });
  const res = {pcm, sr:(PV.cfg.audio && PV.cfg.audio.sample_rate) || 22050};
  PV.mem.set(key, res); if (PV.mem.size > 200) PV.mem.delete(PV.mem.keys().next().value);
  return res;
}
function pvSay(text, pitch = 1){
  return new Promise(async (res, rej) => {
    const my = ++PV.tok; let fin = false;
    const done = () => { if (fin) return; fin = true; if (PV.done === done) PV.done = null; res(); };
    if (PV.done) PV.done(); PV.done = done;
    try {
      const {pcm, sr} = await pvSynth(text);
      if (my !== PV.tok) return done();
      const a = ac(); if (!a) throw new Error('audio');
      const buf = a.createBuffer(1, Math.max(1, pcm.length), sr); buf.getChannelData(0).set(pcm);
      const src = a.createBufferSource(), g = a.createGain(); g.gain.value = clamp(cfg.vol + .15, 0, 1);
      src.buffer = buf; src.playbackRate.value = pitch; src.connect(g); g.connect(a.destination); PV.src = src;
      src.onended = () => { if (PV.src === src) PV.src = null; done(); };
      src.start();
      setTimeout(() => { if (PV.src === src) PV.src = null; done(); }, buf.duration / pitch * 1000 + 2000);
    } catch(e) { fin = true; if (PV.done === done) PV.done = null; rej(e); }
  });
}
function pvStop(){ PV.tok++; const src = PV.src; PV.src = null; if (src) { try { src.onended = null; src.stop(); } catch(e) {} } if (PV.done) PV.done(); }

/* ===================== FX: sparkles and confetti ===================== */
const fxC = $('#fx'), fxX = fxC.getContext('2d');
let parts = [], fxOn = false, DPR = 1;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function fxSize(){ DPR = Math.min(2, window.devicePixelRatio || 1); fxC.width = innerWidth * DPR; fxC.height = innerHeight * DPR; }
addEventListener('resize', fxSize); fxSize();
const PAL = ['#ffc93c', '#ffffff', '#d62839', '#2fae4e', '#7cc8ff', '#ff8fc8'];
function burst(x, y, n = 26){ if (reduce) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 6;
  parts.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - 2, r:4 + Math.random() * 6, c:pickR(PAL), life:1, star:Math.random() < .6, rot:Math.random() * 6}); } fxRun(); }
function burstEl(el, n){ if (!el) return; const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, n); }
function confetti(n = 140){ if (reduce) return; for (let i = 0; i < n; i++) parts.push({x:Math.random() * innerWidth, y:-20 - Math.random() * innerHeight * .4, vx:(Math.random() - .5) * 2, vy:2 + Math.random() * 3, r:5 + Math.random() * 6, c:pickR(PAL), life:1.6, star:Math.random() < .4, rot:Math.random() * 6, slow:true}); fxRun(); }
function fxRun(){ if (!fxOn) { fxOn = true; requestAnimationFrame(fxStep); } }
function star(c, r){ c.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .45 : r, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); }
function fxStep(){
  fxX.setTransform(DPR, 0, 0, DPR, 0, 0); fxX.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
  parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += p.slow ? .02 : .18; p.life -= p.slow ? .006 : .018; p.rot += .08;
    fxX.save(); fxX.globalAlpha = clamp(p.life, 0, 1); fxX.translate(p.x, p.y); fxX.rotate(p.rot); fxX.fillStyle = p.c;
    if (p.star) { star(fxX, p.r); fxX.fill(); } else fxX.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); fxX.restore(); });
  if (parts.length) requestAnimationFrame(fxStep); else { fxOn = false; fxX.clearRect(0, 0, innerWidth, innerHeight); }
}
function snow(el, n = 34){ if (reduce || !el) return; let h = ''; for (let i = 0; i < n; i++) h += `<i style="left:${(Math.random() * 100).toFixed(1)}%;--s:${(3 + Math.random() * 6).toFixed(1)}px;--d:${(7 + Math.random() * 9).toFixed(1)}s;--dl:-${(Math.random() * 14).toFixed(1)}s;--dx:${((Math.random() - .5) * 12).toFixed(1)}vw"></i>`; el.innerHTML = h; }

/* ===================== DRAWINGS: the two helpers in their wheelchairs ===================== */
const PL = '#3a2140';
const ST = `stroke="${PL}" stroke-width="3" stroke-linejoin="round"`;
const GIRLS = {
  nena1:{skin:'#b0744a', skinD:'#8c5533', hair:'#1d1420', hairL:'#4a3a55', eyes:'almond', glasses:false,
    top:'#ff5fa8', topD:'#d93a8a', sleeves:'short', pants:'#ff9ccc', pantsD:'#e86aa6', jeans:false, shoes:'#ffffff', chair:'#e5262f', chairD:'#a3141c', scrunch:'#ff5fa8'},
  nena2:{skin:'#f8dcca', skinD:'#e3b296', hair:'#8a5530', hairL:'#c8915e', eyes:'round', glasses:true,
    top:'#9aa5bd', topD:'#6f7a93', sleeves:'long', pants:'#3f6db3', pantsD:'#2b5190', jeans:true, shoes:'#f4f4f4', chair:'#2f7fe0', chairD:'#1b4f9e', scrunch:'#2f80ed'}
};
const heartPath = (cx, cy, s) => `M${cx} ${cy + s * .9} C${cx - s * 1.5} ${cy - s * .1} ${cx - s * .9} ${cy - s * 1.3} ${cx} ${cy - s * .45} C${cx + s * .9} ${cy - s * 1.3} ${cx + s * 1.5} ${cy - s * .1} ${cx} ${cy + s * .9}Z`;
function girlSVG(id, o = {}){
  const g = GIRLS[id], SK = g.skin, SKD = g.skinD, HR = g.hair, C = g.chair, CD = g.chairD;
  const tube = (d, w = 11) => `<path d="${d}" stroke="${PL}" stroke-width="${w}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${C}" stroke-width="${w - 5}" stroke-linecap="round" fill="none"/>`;
  const castor = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#8d8f99" stroke="${PL}" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="${r * .42}" fill="#fff"/>`;
  let s = `<ellipse cx="150" cy="432" rx="118" ry="8" fill="#000" opacity=".22"/>`;
  // wheelchair behind her
  s += tube('M104 296 L98 150') + tube('M196 296 L202 150');
  s += `<rect x="88" y="138" width="18" height="26" rx="8" fill="#2a2433" ${ST}/><rect x="194" y="138" width="18" height="26" rx="8" fill="#2a2433" ${ST}/>`;
  s += `<rect x="102" y="164" width="96" height="128" rx="16" fill="${CD}" ${ST}/>`;
  const big = cx => `<ellipse cx="${cx}" cy="340" rx="18" ry="80" fill="#2f2a38" ${ST}/><ellipse cx="${cx}" cy="340" rx="11" ry="68" fill="none" stroke="${C}" stroke-width="5"/><ellipse cx="${cx}" cy="340" rx="5" ry="13" fill="#d9dbe3" stroke="${PL}" stroke-width="2"/>`;
  s += big(76) + big(224);
  s += tube('M112 300 L118 408', 9) + tube('M188 300 L182 408', 9);
  s += castor(114, 422, 8) + castor(186, 422, 8);
  s += `<rect x="106" y="404" width="88" height="9" rx="3" fill="#5d6272" ${ST}/>`;
  // two pigtails behind the head
  s += `<path d="M98 92 Q42 92 40 150 Q42 192 68 204 Q58 154 102 118 Z" fill="${HR}" ${ST}/><path d="M202 92 Q258 92 260 150 Q258 192 232 204 Q242 154 198 118 Z" fill="${HR}" ${ST}/>`;
  s += `<circle cx="150" cy="106" r="67" fill="${HR}" ${ST}/>`;
  // seat, legs, shoes
  s += `<rect x="102" y="280" width="96" height="22" rx="9" fill="${CD}" ${ST}/>`;
  const P = g.pants;
  s += `<rect x="127" y="306" width="22" height="92" rx="8" fill="${P}" ${ST}/><rect x="151" y="306" width="22" height="92" rx="8" fill="${P}" ${ST}/>`;
  s += `<rect x="121" y="282" width="28" height="40" rx="12" fill="${P}" ${ST}/><rect x="151" y="282" width="28" height="40" rx="12" fill="${P}" ${ST}/>`;
  if (g.jeans) s += `<path d="M138 312 V394 M162 312 V394" stroke="#9fc0ee" stroke-width="2" stroke-dasharray="5 4"/><path d="M129 388 H147 M153 388 H171" stroke="${g.pantsD}" stroke-width="4"/>`;
  s += `<ellipse cx="137" cy="406" rx="16" ry="9" fill="${g.shoes}" ${ST}/><ellipse cx="163" cy="406" rx="16" ry="9" fill="${g.shoes}" ${ST}/><path d="M126 410 H148 M152 410 H174" stroke="${g.jeans ? '#2f7fe0' : '#ff5fa8'}" stroke-width="3"/>`;
  // neck, hips, top
  s += `<rect x="139" y="158" width="22" height="42" rx="9" fill="${SKD}"/>`;
  s += `<path d="M116 258 Q150 250 184 258 L184 294 L116 294 Z" fill="${P}" stroke="${PL}" stroke-width="3.5" stroke-linejoin="round"/>`;
  s += `<rect x="117" y="186" width="66" height="84" rx="24" fill="${g.top}" stroke="${PL}" stroke-width="3.5"/>`;
  if (g.sleeves === 'long') s += `<path d="M137 188 Q150 197 163 188" stroke="${g.topD}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M121 261 L179 261" stroke="${g.topD}" stroke-width="5" stroke-linecap="round"/><path d="M126 222 H174 M126 232 H174" stroke="#fff" stroke-width="3" stroke-dasharray="6 5" opacity=".8"/>`;
  else s += `<path d="${heartPath(150, 226, 11)}" fill="#fff" stroke="${PL}" stroke-width="2"/>`;
  // armrests and arms
  s += `<rect x="82" y="252" width="32" height="13" rx="6.5" fill="${C}" ${ST}/><rect x="186" y="252" width="32" height="13" rx="6.5" fill="${C}" ${ST}/>`;
  const armCol = g.sleeves === 'long' ? g.top : SK;
  const arm = (dd, hx, hy) => `<path d="${dd}" stroke="${PL}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="${dd}" stroke="${armCol}" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="10.5" fill="${SK}" ${ST}/>`;
  s += arm('M120 206 Q102 224 100 248', 99, 252);
  s += o.wave === false ? arm('M180 206 Q198 224 200 248', 201, 252) : arm('M180 206 Q206 192 214 160', 215, 154);
  if (g.sleeves === 'short') s += [120, 180].map(x => `<circle cx="${x}" cy="198" r="12" fill="${g.top}" ${ST}/>`).join('');
  // ears: round, or pointy elf ears when she wears the elf hat
  s += `<g class="humanears"><circle cx="88" cy="120" r="12" fill="${SK}" ${ST}/><circle cx="212" cy="120" r="12" fill="${SK}" ${ST}/></g>`;
  s += `<g class="elfears"><path d="M94 108 Q66 92 56 74 Q66 116 92 132 Z" fill="${SK}" ${ST}/><path d="M206 108 Q234 92 244 74 Q234 116 208 132 Z" fill="${SK}" ${ST}/></g>`;
  s += `<circle cx="150" cy="112" r="62" fill="${SK}" ${ST}/>`;
  // face
  if (g.eyes === 'almond') {
    s += `<path d="M114 114 Q124 101 140 108 Q130 120 114 114 Z" fill="${PL}"/><path d="M186 114 Q176 101 160 108 Q170 120 186 114 Z" fill="${PL}"/>`;
    s += `<circle cx="130" cy="108" r="2.6" fill="#fff"/><circle cx="170" cy="108" r="2.6" fill="#fff"/>`;
    s += `<path d="M140 107 L145 103 M160 107 L155 103" stroke="${PL}" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<path d="M116 95 Q127 90 139 94 M161 94 Q173 90 184 95" stroke="${HR}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  } else {
    [127, 173].forEach(x => s += `<ellipse cx="${x}" cy="111" rx="7.5" ry="9.5" fill="${PL}"/><circle cx="${x + 2.6}" cy="106.5" r="3.1" fill="#fff"/><circle cx="${x - 2.2}" cy="115" r="1.5" fill="#fff"/>`);
    s += `<path d="M117 92 Q127 86 137 91 M163 91 Q173 86 183 92" stroke="${HR}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M119 104 L114 100 M181 104 L186 100" stroke="${PL}" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  s += `<ellipse cx="113" cy="131" rx="13" ry="8" fill="#ff6fa3" opacity=".55"/><ellipse cx="187" cy="131" rx="13" ry="8" fill="#ff6fa3" opacity=".55"/>`;
  s += `<path d="M146 123 Q150 127 154 123" stroke="${SKD}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M128 133 Q150 166 172 133 Q150 139 128 133 Z" fill="#8a1f45" ${ST}/><path d="M139 150 Q150 160 161 150 Q150 144 139 150 Z" fill="#ff8fb3"/><path d="M133 135 Q150 140 167 135 L165 139 Q150 144 135 139 Z" fill="#fff"/>`;
  if (g.glasses) s += `<g fill="rgba(255,255,255,.2)" stroke="#2f80ed" stroke-width="5"><circle cx="127" cy="111" r="17"/><circle cx="173" cy="111" r="17"/></g><path d="M144 108 Q150 103 156 108" stroke="#2f80ed" stroke-width="5" fill="none"/><path d="M110 107 L92 103 M190 107 L208 103" stroke="#2f80ed" stroke-width="4" stroke-linecap="round"/>`;
  // fringe and scrunchies
  s += `<path d="M87 120 Q82 44 150 42 Q218 44 213 120 Q206 92 190 82 Q178 98 162 86 Q150 100 138 86 Q122 98 110 84 Q94 94 87 120 Z" fill="${HR}" ${ST}/><path d="M112 62 Q130 52 152 52" stroke="${g.hairL}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  s += `<circle cx="96" cy="90" r="10" fill="${g.scrunch}" ${ST}/><circle cx="204" cy="90" r="10" fill="${g.scrunch}" ${ST}/>`;
  // elf hat
  s += `<g class="hat"><path d="M84 88 Q92 28 160 10 Q212 -4 240 -30 Q230 22 216 88 Z" fill="#d62839" ${ST}/><path d="M150 18 Q190 6 226 -14" stroke="#ff6b6b" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><rect x="78" y="70" width="144" height="28" rx="14" fill="#fff" ${ST}/><circle cx="242" cy="-30" r="15" fill="#fff" ${ST}/><circle cx="104" cy="84" r="3" fill="#ffc93c"/><circle cx="150" cy="84" r="3" fill="#2fae4e"/><circle cx="196" cy="84" r="3" fill="#ffc93c"/></g>`;
  const cls = o.hat === false ? 'nohat' : 'withhat';
  return `<svg viewBox="34 -58 232 498" xmlns="http://www.w3.org/2000/svg" class="${cls}" role="img" aria-label="${esc(nameOf(id))}">${s}</svg>`;
}

/* ===================== PICTOGRAM CARDS (Fitzgerald key) ===================== */
const FZC = {P:'#f5c400', N:'#f08a1c', V:'#2fae4e', Q:'#1e66d0', S:'#e0479e', M:'#9a9aa6'};
const picSrc = p => p === 'elf' ? ELF['3'] : (PICTO[String(p)] || '');
function personOf(id){ const p = D.people.find(x => x.id === id); const male = (id === 'logopeda' && cfg.logoM) || (id === 'fisio' && cfg.fisioM); return male && p.m ? Object.assign({}, p, p.m) : p; }
/* item: {p, fz, w}; the word goes above the image, in capitals */
function card(item, extra = ''){
  const el = document.createElement('div');
  el.className = `card fz${item.fz} ${extra}`;
  const im = item.p ? `<img alt="" src="${picSrc(item.p)}"${item.p === 'elf' ? ' style="height:100%"' : ''}>` : `<span class="word">${esc(item.w)}</span>`;
  el.innerHTML = `<div class="lab"><span>${esc(item.w)}</span></div><div class="im">${im}</div>`;
  el._item = item;
  return el;
}
function fitLabels(root){
  requestAnimationFrame(() => $$('.card .lab span', root).forEach(sp => {
    sp.classList.remove('two'); sp.style.fontSize = '';
    const box = sp.parentElement;
    if (sp.scrollWidth > box.clientWidth * .98 && sp.textContent.includes(' ')) sp.classList.add('two');
    let fs = parseFloat(getComputedStyle(sp).fontSize), n = 0;
    while ((sp.scrollWidth > box.clientWidth * .98 || sp.scrollHeight > box.clientHeight * 1.02) && n++ < 14) { fs *= .92; sp.style.fontSize = fs + 'px'; }
  }));
}
/* the eight parts of the girl's sentence */
function parts8(t){
  const per = t.person ? personOf(t.person) : null, v = t.verb ? VERB(t.verb) : null, o = t.obj ? D.objs[t.obj] : null, pl = t.place ? D.places[t.place] : null;
  return [
    {key:'vull', p:F.vull.p, fz:'V', w:F.vull.w, s:F.vull.s},
    {key:'que', p:0, fz:'M', w:F.que.w, s:F.que.s},
    per ? {key:'person', p:per.p, fz:'P', w:per.ph, s:per.sp} : {key:'person', empty:true, q:F.qui.p},
    {key:'trobi', p:F.trobi.p, fz:'V', w:F.trobi.w, s:F.trobi.s},
    {key:'elf', p:'elf', fz:'P', w:F.elf.w, s:F.elf.s},
    v ? {key:'verb', p:v.p, fz:'V', w:v.g, s:v.sg} : {key:'verb', empty:true, q:F.que2.p},
    o ? {key:'obj', p:o.p, fz:'N', w:o.ph, s:o.sp} : {key:'obj', empty:true, q:F.que2.p},
    pl ? {key:'place', p:pl.p, fz:'N', w:pl.ph, s:pl.sp} : {key:'place', empty:true, q:(v && v.amb) ? F.que2.p : F.on.p}
  ];
}
function renderStrip(el, t, opts = {}){
  el.innerHTML = '';
  parts8(t).forEach(pt => {
    if (pt.empty) { const d = document.createElement('div'); d.className = 'slot' + (opts.now === pt.key ? ' now' : ''); d.innerHTML = `<img alt="" src="${picSrc(pt.q)}">`; d.dataset.key = pt.key; el.appendChild(d); }
    else { const c = card(pt, opts.pop === pt.key ? 'pop' : ''); c.dataset.key = pt.key; el.appendChild(c); }
  });
  fitLabels(el);
}
const sentenceText = t => parts8(t).map(p => p.w).join(' ') + '.';
async function readSentence(t, stripEl, words = true){
  const tk = RUN, ps = parts8(t), cards = $$('.card', stripEl);
  const mark = i => cards.forEach((c, j) => c.classList.toggle('say', j === i));
  if (words) for (let i = 0; i < ps.length; i++) { mark(i); await say(ps[i].s, 'N'); live(tk); await wait(120); }
  const per = personOf(t.person), v = VERB(t.verb), o = D.objs[t.obj], pl = D.places[t.place];
  cards.forEach((c, j) => c.classList.toggle('say', j < 5));
  await say(`Vull que ${per.sp} es trobi l'elf`, 'N'); live(tk);
  cards.forEach((c, j) => c.classList.toggle('say', j >= 5));
  await say(`${v.sg} ${o.sp} ${pl.sp}`, 'N'); live(tk);
  mark(-1);
}
