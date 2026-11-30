/* ===================== Ajudants de l'Elf · screens and flow ===================== */
const S = {girl:'nena1', list:[]};
function show(id){
  $$('#app > .screen').forEach(s => s.hidden = s.id !== id);
  const sc = $('#' + id), sl = sc && $('.snowlayer', sc);
  if (sl && !sl.childElementCount) snow(sl);
  $$('.elfhead').forEach(e => e.style.backgroundImage = `url(${ELF['2']})`);
  $('#admGame').hidden = id === 'splash' || id === 'video';
  arm();
}
function toast(txt, ms = 2600){
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = txt; $('#app').appendChild(t);
  setTimeout(() => t.remove(), ms);
}
function bigCard(label, icon, fz = 'M'){
  const c = card({p:0, fz, w:label}); $('.im', c).innerHTML = `<span class="big">${icon}</span>`; return c;
}

/* ===================== PAUSE ===================== */
function setupPause(){
  $$('[data-pause]').forEach(el => { el.setAttribute('data-always', ''); onGaze(el, () => pauseOn()); });
  const r = bigCard('TORNEM-HI', '▶', 'S'); r.setAttribute('data-always', ''); onGaze(r, () => pauseOff());
  $('#resumeSlot').appendChild(r); fitLabels($('#pause'));
}
function pauseOn(){ if (paused) return; paused = true; hush(); $('#pause').hidden = false; fitLabels($('#pause')); arm(); say(D.elf.pause, 'E'); }
function pauseOff(){ paused = false; $('#pause').hidden = true; arm(); say(D.elf.back, 'E'); }

/* ===================== VIDEO (made from the school's elf photos) ===================== */
function classroomSVG(){
  const locker = x => `<rect x="${x}" y="232" width="116" height="528" rx="6" fill="#3f7fd6" stroke="#1d3d73" stroke-width="5"/>`
    + [0, 1, 2, 3].map(i => `<rect x="${x + 30}" y="${262 + i * 14}" width="56" height="6" rx="3" fill="#1d3d73"/>`).join('')
    + `<rect x="${x + 92}" y="470" width="10" height="44" rx="5" fill="#d9dbe3" stroke="#1d3d73" stroke-width="3"/>`;
  const bulbs = Array.from({length:15}, (_, i) => { const x = 520 + i * 40, y = 100 + Math.sin(i * 1.1) * 8; return `<circle cx="${x}" cy="${y}" r="9" fill="${['#ffc93c', '#d62839', '#2fae4e', '#7cc8ff'][i % 4]}"/>`; }).join('');
  const stars = Array.from({length:14}, () => `<circle cx="${1190 + Math.random() * 260}" cy="${92 + Math.random() * 250}" r="${1 + Math.random() * 2.2}" fill="#fff" opacity="${.5 + Math.random() * .5}"/>`).join('');
  return `<svg class="bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4a80"/><stop offset="1" stop-color="#1b2f55"/></linearGradient>
  <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1430"/><stop offset="1" stop-color="#28467e"/></linearGradient>
  <radialGradient id="vg" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>
  <rect width="1600" height="900" fill="url(#wl)"/>
  <rect y="640" width="1600" height="122" fill="#203a68"/><rect y="636" width="1600" height="8" fill="#16294d"/>
  <rect y="760" width="1600" height="140" fill="#7a5340"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 220 - 60} 900 L${i * 220 + 40} 760" stroke="#5e3e30" stroke-width="4"/>`).join('')}<rect y="756" width="1600" height="8" fill="#5e3e30"/>
  <rect x="1180" y="80" width="280" height="290" rx="10" fill="url(#sk)" stroke="#f3eee2" stroke-width="16"/><path d="M1320 80 V370 M1180 225 H1460" stroke="#f3eee2" stroke-width="10"/>
  <circle cx="1410" cy="135" r="26" fill="#fff6d5"/><circle cx="1422" cy="128" r="22" fill="#0e1a3a"/>${stars}
  <path d="M1172 370 H1468 L1480 388 H1160 Z" fill="#f3eee2"/>
  <rect x="510" y="110" width="580" height="310" rx="10" fill="#8a5a3a"/><rect x="530" y="128" width="540" height="272" rx="4" fill="#1f5e3b"/>
  <path d="M560 160 Q700 150 820 170 M600 360 Q760 350 960 372" stroke="#2f7a52" stroke-width="10" fill="none" opacity=".5"/>
  <rect x="500" y="406" width="600" height="16" rx="4" fill="#6e452c"/><rect x="560" y="398" width="34" height="10" rx="3" fill="#fff"/><rect x="610" y="398" width="24" height="10" rx="3" fill="#ffc93c"/>
  <path d="M510 98 Q800 130 1090 98" stroke="#1d3d22" stroke-width="5" fill="none"/><g class="lights">${bulbs}</g>
  ${locker(60)}${locker(178)}${locker(296)}
  <g class="tp">
    <path pathLength="1" d="M240 228 C226 300 262 352 234 424 S214 520 250 600 S228 700 246 762" stroke="#c9cfdc" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path pathLength="1" d="M240 228 C226 300 262 352 234 424 S214 520 250 600 S228 700 246 762" stroke="#fff" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path pathLength="1" d="M236 228 C196 262 146 304 138 384 S118 500 152 566 S120 680 130 744" stroke="#c9cfdc" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path pathLength="1" d="M236 228 C196 262 146 304 138 384 S118 500 152 566 S120 680 130 744" stroke="#fff" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path pathLength="1" d="M244 228 C292 262 344 322 330 402 S352 520 320 602 S334 700 314 756" stroke="#c9cfdc" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path pathLength="1" d="M244 228 C292 262 344 322 330 402 S352 520 320 602 S334 700 314 756" stroke="#fff" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path pathLength="1" d="M70 236 Q160 320 238 236 Q320 320 410 236" stroke="#c9cfdc" stroke-width="26" fill="none" stroke-linecap="round"/>
    <path pathLength="1" d="M70 236 Q160 320 238 236 Q320 320 410 236" stroke="#fff" stroke-width="18" fill="none" stroke-linecap="round"/>
  </g>
  <rect x="1080" y="598" width="460" height="30" rx="6" fill="#b07a4f" stroke="#6e452c" stroke-width="5"/>
  <rect x="1110" y="628" width="400" height="132" fill="#9a6a43" stroke="#6e452c" stroke-width="5"/>
  <path d="M1452 598 L1480 520 L1508 598 Z" fill="#2fae4e" stroke="#1d5e33" stroke-width="4"/><path d="M1480 506 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z" fill="#ffc93c"/>
  <rect x="1216" y="640" width="190" height="112" fill="#fffdf6" stroke="#d7cfbd" stroke-width="3"/><rect x="1288" y="632" width="46" height="16" fill="#f2e6a6" opacity=".9"/>
  <g class="drawn">
    <circle pathLength="1" cx="1252" cy="672" r="16" stroke="#f2b500" stroke-width="6" fill="none"/>
    <path pathLength="1" d="M1252 646 V638 M1252 698 V706 M1226 672 H1218 M1278 672 H1286" stroke="#f2b500" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path pathLength="1" d="M1312 742 V704 L1340 682 L1368 704 V742 Z" stroke="#d62839" stroke-width="6" fill="none" stroke-linejoin="round"/>
    <path pathLength="1" d="M1332 742 V722 H1348 V742" stroke="#2f7fe0" stroke-width="5" fill="none"/>
    <path pathLength="1" d="M1232 740 Q1260 716 1288 740 T1300 728" stroke="#2fae4e" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path pathLength="1" d="M1384 668 C1374 654 1358 664 1384 686 C1410 664 1394 654 1384 668 Z" stroke="#e0479e" stroke-width="5" fill="none"/>
  </g>
  <rect width="1600" height="900" fill="url(#vg)"/>
  </svg>`;
}
const POS = {
  intro:{n:3, left:46, top:32, h:60}, lockers:{n:1, left:10, top:3, h:29}, desk:{n:2, left:86.5, top:34.5, h:32},
  board:{n:4, left:55, top:17.5, h:30}, helpers:{n:3, left:45.5, top:37, h:52}
};
async function runVideo(){
  const tk = RUN;
  show('video');
  const st = $('#stage');
  st.innerHTML = classroomSVG() + `<div class="board" id="boardTxt"></div><img class="elf" id="vElf" alt="L'elf de Nadal"><div class="girl" id="vG1" style="left:-22%">${girlSVG('nena1', {hat:false})}</div><div class="girl" id="vG2" style="left:112%">${girlSVG('nena2', {hat:false})}</div><div class="banner" id="vBanner">AJUDANTS DE L'ELF</div><div class="subs" id="vSubs"></div>`;
  const elf = $('#vElf'), subs = $('#vSubs');
  const sub = txt => subs.innerHTML = txt ? `<span>${esc(txt.toUpperCase())}</span>` : '';
  const line = async txt => { sub(txt); await say(txt, 'E'); live(tk); };
  const place = p => { elf.src = ELF[String(p.n)]; elf.style.left = p.left + '%'; elf.style.top = p.top + '%'; elf.style.height = p.h + '%'; };
  const move = async p => { elf.classList.remove('on'); sfx.poof(); await wait(380); place(p); await wait(60); elf.classList.add('on'); await wait(200); burstEl(elf, 22); };
  playMusic(.04);
  await wait(800);
  place(POS.intro); await wait(50); elf.classList.add('on'); sfx.magic(); burstEl(elf, 30);
  await line(D.elf.v1);
  elf.classList.add('wiggle'); await line(D.elf.v2); elf.classList.remove('wiggle');
  await move(POS.lockers); $('.tp', st).classList.add('go'); sleigh(0, 10);
  await line(D.elf.v3); await wait(500);
  await move(POS.desk); $('.drawn', st).classList.add('go');
  await line(D.elf.v4); await wait(400);
  await move(POS.board);
  const msg = "BON NADAL! L'ELF HA ESTAT AQUÍ. HI, HI, HI!", bt = $('#boardTxt');
  let i = 0; const typer = setInterval(() => { if (RUN !== tk || i >= msg.length) return clearInterval(typer); bt.textContent = msg.slice(0, ++i); }, 70);
  await line(D.elf.v5); await wait(900);
  await move(POS.helpers);
  await line(D.elf.v6);
  $('#vG1').style.left = '17%'; $('#vG2').style.left = '68%'; sleigh(0, 14);
  await wait(2300);
  const both = !isCustom('nena1') && !isCustom('nena2');
  await line(both || anyVoice() ? `${nameOf('nena1')} i ${nameOf('nena2')}! Voleu ser les meves ajudants?` : D.elf.v7);
  ['#vG1', '#vG2'].forEach(s => $(s).classList.add('bounce'));
  sub(D.girl.yes); await say(D.girl.yes, 'N'); live(tk);
  ['#vG1', '#vG2'].forEach(s => { $(s + ' svg').setAttribute('class', 'hatpop'); burstEl($(s), 30); });
  sfx.magic(); confetti(160); $('#vBanner').classList.add('on');
  await line(D.elf.v9); sub('');
  await wait(1800);
  stopMusic();
}

/* ===================== PICK: who are you today? ===================== */
async function pickGirl(){
  const tk = RUN; show('pick');
  const box = $('#pickOpts'); box.innerHTML = '';
  const cards = ['nena1', 'nena2'].map(id => {
    const c = card({p:0, fz:'P', w:nameOf(id).toUpperCase()}); $('.im', c).innerHTML = girlSVG(id, {hat:true}); c._girl = id; box.appendChild(c); return c;
  });
  fitLabels(box);
  const pr = waitGaze(cards);
  say(D.elf.who, 'E');
  const hit = await pr; live(tk);
  hit.classList.add('chosen'); sfx.select(); burstEl(hit, 34);
  cards.forEach(c => c !== hit && c.classList.add('dim'));
  const id = hit._girl;
  if (!isCustom(id) || anyVoice()) await say(nameOf(id), 'N');
  live(tk); await wait(400);
  return id;
}

/* ===================== GAME: build the prank sentence ===================== */
function optionsGrid(items, {strip = true} = {}){
  const box = $('#gameOpts'); box.innerHTML = '';
  box.className = `opts n${items.length}${strip ? '' : ' nostrip'}`;
  const cards = items.map(it => { const c = card(it); box.appendChild(c); return c; });
  layoutGrid(box); fitLabels(box);
  return cards;
}
/* fit the option cards to the free space: try every column count, keep the biggest card (portrait cards, label on top) */
function layoutGrid(box){
  const n = box.children.length; if (!n) return;
  const cs = getComputedStyle(box), gap = parseFloat(cs.rowGap) || 16;
  const W = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const H = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  if (W <= 0 || H <= 0) return;
  let best = null;
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    let w = (W - gap * (cols - 1)) / cols, h = (H - gap * (rows - 1)) / rows;
    const ar = .86; if (w / h > ar) w = h * ar; else h = w / ar;
    w = Math.min(w, W * .34); h = w / ar;
    if (!best || w > best.w + 1) best = {cols, rows, w, h};
  }
  box.style.gridTemplateColumns = `repeat(${best.cols}, ${Math.floor(best.w)}px)`;
  box.style.gridTemplateRows = `repeat(${best.rows}, ${Math.floor(best.h)}px)`;
}
addEventListener('resize', () => { const b = $('#gameOpts'); if (b && b.children.length) { layoutGrid(b); fitLabels(b); } });
function setQ(text, qp){
  $('#gameQ').textContent = text.toUpperCase();
  const im = $('#gameQp'); if (qp) { im.src = picSrc(qp); im.hidden = false; } else im.hidden = true;
}
const enabledPeople = () => { const l = D.people.map(p => p.id).filter(id => cfg.people.includes(id)); return l.length >= 2 ? l : D.people.map(p => p.id); };
const enabledVerbs = () => { const l = D.verbs.map(v => v.id).filter(id => cfg.verbs.includes(id)); return l.length >= 2 ? l : D.verbs.map(v => v.id); };
const itemPerson = id => { const p = personOf(id); return {id, p:p.p, fz:'P', w:p.w, s:p.s}; };
const itemVerb = id => { const v = VERB(id); return {id, p:v.p, fz:'V', w:v.w, s:v.s}; };
const itemObj = id => { const o = D.objs[id]; return {id, p:o.p, fz:'N', w:o.w, s:o.s}; };
const itemPlace = id => { const o = D.places[id]; return {id, p:o.p, fz:'N', w:o.w, s:o.s}; };

async function buildTrastada(first){
  const tk = RUN, tr = {};
  show('game'); $('#gameStrip').hidden = false;
  const steps = [
    {key:'person', q:() => D.elf.qQui, qp:() => F.qui.p, items:() => enabledPeople().map(itemPerson)},
    {key:'verb', q:() => D.elf.qVerb, qp:() => F.que2.p, items:() => enabledVerbs().map(itemVerb)},
    {key:'obj', q:() => VERB(tr.verb).qObj, qp:() => F.que2.p, items:() => VERB(tr.verb).objs.map(itemObj)},
    {key:'place', q:() => VERB(tr.verb).qPlace, qp:() => VERB(tr.verb).amb ? F.que2.p : F.on.p, items:() => VERB(tr.verb).places.map(itemPlace)}
  ];
  renderStrip($('#gameStrip'), tr, {now:'person'});
  if (first) {
    setQ(`HOLA, ${nameOf(S.girl)}!`, null); $('#gameOpts').innerHTML = '';
    await say(!isCustom(S.girl) || anyVoice() ? `Hola, ${nameOf(S.girl)}! Ara ets ajudant de l'elf!` : D.elf.hi, 'E'); live(tk);
  }
  for (const st of steps) {
    const q = st.q();
    setQ(q, st.qp());
    renderStrip($('#gameStrip'), tr, {now:st.key});
    const cards = optionsGrid(st.items());
    const pr = waitGaze(cards);
    say(q, 'E');
    const hit = await pr; live(tk);
    tr[st.key] = hit._item.id;
    hit.classList.add('chosen'); sfx.select(); burstEl(hit, 26);
    cards.forEach(c => c !== hit && c.classList.add('dim'));
    await say(hit._item.s, 'N'); live(tk);
    renderStrip($('#gameStrip'), tr, {pop:st.key});
    if (Math.random() < .45) { await say(D.elf['re' + (1 + (Math.random() * 4 | 0))], 'E'); live(tk); } else await wait(450);
  }
  return tr;
}

/* ===================== THE SENTENCE ===================== */
async function sentenceScreen(tr){
  const tk = RUN; show('sentence');
  const strip = $('#sentStrip'); renderStrip(strip, tr);
  $('#sentText').textContent = sentenceText(tr);
  $('#sentDuo').innerHTML = `<div class="av">${girlSVG(S.girl, {hat:true})}</div><img alt="" src="${ELF['1']}">`;
  const acts = $('#sentActs'); acts.innerHTML = '';
  const listen = bigCard('ESCOLTAR', '🔊', 'M'), go = bigCard('CONTINUAR', '➜', 'S');
  acts.append(listen, go); fitLabels(acts);
  await say(D.elf.listen, 'E'); live(tk);
  await readSentence(tr, strip); live(tk);
  sfx.ok(); confetti(90);
  for (;;) {
    const hit = await waitGaze([listen, go]); live(tk);
    sfx.select();
    if (hit === listen) { await readSentence(tr, strip, false); live(tk); continue; }
    break;
  }
}

/* ===================== THE ELF ASKS QUESTIONS ===================== */
function sample(pool, correct, n){
  const others = shuffle(pool.filter(x => x !== correct)).slice(0, Math.max(1, n - 1));
  return shuffle([correct, ...others]);
}
async function quiz(tr){
  const tk = RUN; show('game');
  const stripEl = $('#gameStrip'); stripEl.hidden = !cfg.qStrip; renderStrip(stripEl, tr);
  setQ(D.elf.qIntro, null); $('#gameOpts').innerHTML = '';
  await say(D.elf.qIntro, 'E'); live(tk);
  let list = ['person', 'verb', 'obj', 'place'];
  if (cfg.ynq) list.splice(1 + (Math.random() * 4 | 0), 0, 'yn');
  if (cfg.nq < list.length) { const keep = new Set(shuffle(list.map((_, i) => i)).slice(0, cfg.nq)); list = list.filter((_, i) => keep.has(i)); }
  const v = VERB(tr.verb), n = +cfg.qopts;
  for (const kind of list) {
    let text, qp, items, correct, slot;
    if (kind === 'person') { text = D.elf.aQui; qp = F.qui.p; correct = tr.person; items = sample(enabledPeople(), correct, n).map(itemPerson); slot = 'person'; }
    else if (kind === 'verb') { text = D.elf.aVerb; qp = F.que2.p; correct = tr.verb; items = sample(enabledVerbs(), correct, n).map(itemVerb); slot = 'verb'; }
    else if (kind === 'obj') { text = v.qObj; qp = F.que2.p; correct = tr.obj; items = sample(v.objs, correct, n).map(itemObj); slot = 'obj'; }
    else if (kind === 'place') { text = v.qPlace; qp = v.amb ? F.que2.p : F.on.p; correct = tr.place; items = sample(v.places, correct, n).map(itemPlace); slot = 'place'; }
    else {
      const truth = Math.random() < .5;
      if (Math.random() < .5) { const id = truth ? tr.person : pickR(enabledPeople().filter(x => x !== tr.person)); text = personOf(id).yn; slot = 'person'; }
      else { const id = truth ? tr.verb : pickR(enabledVerbs().filter(x => x !== tr.verb)); text = VERB(id).yn; slot = 'verb'; }
      qp = null; correct = truth ? 'si' : 'no';
      items = [{id:'si', p:F.si.p, fz:'S', w:F.si.w, s:F.si.s}, {id:'no', p:F.no.p, fz:'S', w:F.no.w, s:F.no.s}];
    }
    setQ(text, qp);
    let cards = optionsGrid(items, {strip:cfg.qStrip});
    let pr = waitGaze(cards);
    say(text, 'E');
    let misses = 0;
    for (;;) {
      const hit = await pr; live(tk);
      if (hit._item.id === correct) {
        hit.classList.add('chosen'); sfx.ok(); burstEl(hit, 36);
        cards.forEach(c => c !== hit && c.classList.add('dim'));
        await say(hit._item.s, 'N'); live(tk);
        await say(D.elf['ok' + (1 + (Math.random() * 4 | 0))], 'E'); live(tk);
        await wait(300);
        break;
      }
      misses++;
      hit.classList.add('wrong', 'dim'); sfx.no();
      cards = cards.filter(c => c !== hit);
      const sl = $(`[data-key="${slot}"]`, stripEl); if (sl && cfg.qStrip) sl.classList.add('say');
      if (misses >= 2 || cards.length === 1) cards.forEach(c => c._item.id === correct && c.classList.add('hint'));
      pr = waitGaze(cards);
      await say(D.elf.ko, 'E');
      if (sl) sl.classList.remove('say');
    }
  }
}
async function askMore(){
  const tk = RUN; show('game'); $('#gameStrip').hidden = true;
  setQ('VOLS FER UNA ALTRA TRASTADA?', null);
  const cards = optionsGrid([{id:'si', p:F.si.p, fz:'S', w:F.si.w, s:F.si.s}, {id:'no', p:F.no.p, fz:'S', w:F.no.w, s:F.no.s}], {strip:false});
  const pr = waitGaze(cards);
  say(D.elf.more, 'E');
  const hit = await pr; live(tk);
  hit.classList.add('chosen'); sfx.select();
  await say(hit._item.s, 'N'); live(tk);
  return hit._item.id === 'si';
}

/* ===================== FINAL: all the pranks + PDF ===================== */
async function finalScreen(){
  const tk = RUN; show('final');
  $('#finalQ').textContent = `LES TRASTADES DE ${nameOf(S.girl).toUpperCase()}`;
  const list = $('#finalList'); list.innerHTML = '';
  S.list.forEach(tr => {
    const row = document.createElement('div'); row.className = 'row';
    const st = document.createElement('div'); st.className = 'strip'; renderStrip(st, tr);
    const tx = document.createElement('div'); tx.className = 'fulltext'; tx.textContent = sentenceText(tr);
    row.append(st, tx); list.appendChild(row);
    onGaze(row, async () => { try { await readSentence(tr, st, false); } catch(e) {} });
  });
  const acts = $('#finalActs'); acts.innerHTML = '';
  const pdf = bigCard('IMPRIMIR (PDF)', '📄', 'M'), again = bigCard('UNA ALTRA VEGADA', '↺', 'S');
  acts.append(pdf, again); fitLabels(acts);
  confetti(160); sfx.ok();
  say(D.elf.end, 'E');
  for (;;) {
    const hit = await waitGaze([pdf, again]); live(tk);
    sfx.select();
    if (hit === pdf) { await savePdf(); continue; }
    return 'again';
  }
}

let DLp = null;
const getDL = () => DLp || (DLp = (window.claude && typeof window.claude.use === 'function') ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : Promise.resolve(null));
const loadImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
function mixWhite(hex, k){ const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (255 - v) * k)).join(',')})`; }
function rrect(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
async function stripCanvas(tr){
  const ps = parts8(tr), W = 300, H = 370, gap = 18, LB = H * .25;
  const cv = document.createElement('canvas'); cv.width = ps.length * W + (ps.length - 1) * gap; cv.height = H;
  const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i], x = i * (W + gap), col = FZC[p.fz];
    c.save(); rrect(c, x + 6, 6, W - 12, H - 12, 24); c.fillStyle = '#fff'; c.fill(); c.clip();
    c.fillStyle = mixWhite(col, .7); c.fillRect(x, 0, W, LB); c.fillStyle = col; c.fillRect(x, LB - 5, W, 5); c.restore();
    rrect(c, x + 6, 6, W - 12, H - 12, 24); c.lineWidth = 12; c.strokeStyle = col; c.stroke();
    // word in capitals, above the picture
    c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const words = p.w.split(' '); let fs = 52, lines = [p.w];
    const fits = (ls, f) => { c.font = `bold ${f}px Helvetica, Arial, sans-serif`; return ls.every(l => c.measureText(l).width < W - 40) && ls.length * f * 1.05 < LB - 14; };
    for (;;) {
      if (fits([p.w], fs)) { lines = [p.w]; break; }
      let best = null; for (let k = 1; k < words.length; k++) { const ls = [words.slice(0, k).join(' '), words.slice(k).join(' ')]; if (fits(ls, fs)) { best = ls; break; } }
      if (best) { lines = best; break; }
      fs -= 2; if (fs < 16) break;
    }
    c.font = `bold ${fs}px Helvetica, Arial, sans-serif`;
    lines.forEach((l, k) => c.fillText(l, x + W / 2, 6 + (LB - 6) / 2 + (k - (lines.length - 1) / 2) * fs * 1.05));
    const bx = x + 26, by = LB + 14, bw = W - 52, bh = H - LB - 34;
    if (p.p) {
      const im = await loadImg(picSrc(p.p));
      if (im) { const s = Math.min(bw / im.width, bh / im.height), w = im.width * s, h = im.height * s; c.drawImage(im, bx + (bw - w) / 2, by + (bh - h) / 2, w, h); }
    } else { c.font = 'bold 90px Helvetica, Arial, sans-serif'; c.fillStyle = '#444'; c.fillText(p.w, x + W / 2, by + bh / 2); }
  }
  return cv;
}
async function avatarPng(id){
  const svg = girlSVG(id, {hat:true}).replace('<g class="humanears">', '<g display="none">').replace('<g class="elfears">', '<g>');
  const im = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  const cv = document.createElement('canvas'); cv.width = 464; cv.height = 996;
  if (im) cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/png');
}
async function buildPdf(){
  const {jsPDF} = window.jspdf;
  const doc = new jsPDF({orientation:'landscape', unit:'mm', format:'a4'});
  const nm = nameOf(S.girl), date = new Date().toLocaleDateString('ca-ES');
  const av = await avatarPng(S.girl), elf = await loadImg(ELF['3']);
  let elfData = null; if (elf) { const cv = document.createElement('canvas'); cv.width = elf.width; cv.height = elf.height; cv.getContext('2d').drawImage(elf, 0, 0); elfData = cv.toDataURL('image/png'); }
  const foot = () => { doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(90); doc.text("Pictogrames: Sergio Palao. Origen: ARASAAC (arasaac.org). Llicència: CC BY-NC-SA. Propietat: Govern d'Aragó.", 148.5, 204, {align:'center'}); };
  doc.addImage(av, 'PNG', 12, 6, 17, 36.5);
  if (elfData) doc.addImage(elfData, 'PNG', 297 - 12 - 16, 6, 16, 16 * elf.height / elf.width);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(26); doc.setTextColor(158, 20, 36);
  doc.text("LES TRASTADES DE L'ELF", 148.5, 20, {align:'center'});
  doc.setFontSize(14); doc.setTextColor(30, 30, 30);
  doc.text(`AJUDANT DE L'ELF: ${nm.toUpperCase()}   ·   ${date}`, 148.5, 30, {align:'center'});
  let y = 52, onPage = 0;
  const SW = 250, x0 = (297 - SW) / 2;
  for (let i = 0; i < S.list.length; i++) {
    const tr = S.list[i], cv = await stripCanvas(tr), h = SW * cv.height / cv.width;
    if (onPage === 3) { foot(); doc.addPage(); y = 14; onPage = 0; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(158, 20, 36);
    doc.text(`TRASTADA ${i + 1}`, x0, y);
    doc.addImage(cv.toDataURL('image/jpeg', .92), 'JPEG', x0, y + 2, SW, h);
    doc.setFontSize(13); doc.setTextColor(20, 20, 20);
    doc.text(doc.splitTextToSize(sentenceText(tr), SW), 148.5, y + h + 8, {align:'center'});
    y += h + 17; onPage++;
  }
  foot();
  return doc;
}
async function savePdf(){
  toast('Preparant el PDF…', 1800);
  let doc;
  try { doc = await buildPdf(); } catch(e) { toast("No s'ha pogut fer el PDF."); return; }
  const slug = nameOf(S.girl).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-');
  const fn = `trastades-elf-${slug}-${new Date().toISOString().slice(0, 10)}.pdf`;
  const dl = await getDL();
  if (dl) {
    try { await dl.save({filename:fn, data:doc.output('blob')}); toast('PDF desat ✔'); }
    catch(e) { toast(e && e.code === 'declined' ? "No s'ha desat el PDF." : "No s'ha pogut desar el PDF en aquesta vista. Obriu el joc al navegador."); }
  } else { try { doc.save(fn); toast('PDF descarregat ✔'); } catch(e) { toast("No s'ha pogut desar el PDF."); } }
}

/* ===================== FLOW ===================== */
async function startFlow(withVideo){
  newRun(); const tk = RUN;
  ac();
  try {
    if (withVideo && cfg.video) await runVideo();
    live(tk);
    for (;;) {
      S.girl = cfg.fixChar || await pickGirl(); live(tk);
      S.list = [];
      let first = true;
      for (;;) {
        const tr = await buildTrastada(first); first = false; live(tk);
        S.list.push(tr);
        await sentenceScreen(tr); live(tk);
        if (cfg.nq > 0) { await quiz(tr); live(tk); }
        if (!cfg.more || !(await askMore())) break;
        live(tk);
      }
      await finalScreen(); live(tk);
    }
  } catch(e) { if (!(e instanceof Abort)) console.error(e); }
}
function goHome(){ newRun(); show('splash'); }

/* ===================== SETTINGS ===================== */
const FMT = {dwell:v => (v / 1000).toFixed(1) + ' s', grace:v => (v / 1000).toFixed(2) + ' s', arm:v => (v / 1000).toFixed(1) + ' s',
  vol:v => Math.round(v * 100) + '%', dotAlpha:v => Math.round(v * 100) + '%', rate:v => '×' + (+v).toFixed(2), elfPitch:v => '×' + (+v).toFixed(2), dotSize:v => v + ' px', nq:v => String(v)};
function syncInputs(){
  $$('#settings [data-k]').forEach(i => {
    const k = i.dataset.k, v = cfg[k];
    if (i.type === 'checkbox') i.checked = !!v;
    else if (i.hasAttribute('data-bool')) i.value = v ? '1' : '';
    else i.value = v;
    const o = $(`#settings output[data-for="${k}"]`); if (o && FMT[k]) o.textContent = FMT[k](v);
  });
  $$('#peopleChecks input').forEach(i => i.checked = cfg.people.includes(i.value));
  $$('#verbChecks input').forEach(i => i.checked = cfg.verbs.includes(i.value));
}
function setupSettings(){
  $('#peopleChecks').innerHTML = D.people.map(p => `<label class="chk"><input type="checkbox" value="${p.id}" id="pp-${p.id}"> ${esc(p.w)}</label>`).join('');
  $('#verbChecks').innerHTML = D.verbs.map(v => `<label class="chk"><input type="checkbox" value="${v.id}" id="vv-${v.id}"> ${esc(v.w)}</label>`).join('');
  $$('#settings [data-k]').forEach(i => {
    const k = i.dataset.k;
    i.addEventListener(i.type === 'text' ? 'input' : 'change', () => upd());
    if (i.type === 'range' || i.type === 'color') i.addEventListener('input', () => upd());
    function upd(){
      let v;
      if (i.type === 'checkbox') v = i.checked;
      else if (i.hasAttribute('data-bool')) v = i.value === '1';
      else if (i.type === 'range' || i.hasAttribute('data-num')) v = +i.value;
      else v = i.value;
      cfg[k] = v; saveCfg(); applyCfg();
      const o = $(`#settings output[data-for="${k}"]`); if (o && FMT[k]) o.textContent = FMT[k](v);
    }
  });
  $('#peopleChecks').addEventListener('change', () => { cfg.people = $$('#peopleChecks input:checked').map(i => i.value); saveCfg(); });
  $('#verbChecks').addEventListener('change', () => { cfg.verbs = $$('#verbChecks input:checked').map(i => i.value); saveCfg(); });
  $('#testElf').addEventListener('click', () => { ac(); say(D.elf.v1, 'E'); });
  $('#testNar').addEventListener('click', () => { ac(); say("Vull que la mestra es trobi l'elf", 'N'); });
  $('#pvDl').addEventListener('click', pvDownload);
  $('#pvDel').addEventListener('click', pvRemove);
  $('#resetCfg').addEventListener('click', () => { const keep = cfg.voiceName === '__ona_dl' ? '__ona_dl' : '__rec'; cfg = Object.assign({}, DEF, {voiceName:keep}); saveCfg(); applyCfg(); fillVoiceSelect(); syncInputs(); });
  $('#closeCfg').addEventListener('click', closeSettings);
  $('#settings').addEventListener('click', e => { if (e.target.id === 'settings') closeSettings(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#settings').hidden) closeSettings(); });
  ['#gear0', '#gear1'].forEach(s => $(s).addEventListener('click', openSettings));
}
function openSettings(){ hush(); fillVoiceSelect(); syncInputs(); pvUI(); $('#settings').hidden = false; clearCur(); }
function closeSettings(){ saveCfg(); applyCfg(); $('#settings').hidden = true; arm(); }

/* ===================== BOOT ===================== */
function boot(){
  $('#splashRow').innerHTML = `<div class="av">${girlSVG('nena1', {hat:true})}</div><img alt="L'elf de Nadal" src="${ELF['3']}"><div class="av">${girlSVG('nena2', {hat:true})}</div>`;
  setupSettings(); setupPause(); applyCfg(); syncInputs(); pvCheck();
  $('#startBtn').addEventListener('click', () => {
    ac();
    try { const el = document.documentElement; if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {}); } catch(e) {}
    startFlow(true);
  });
  $('#skipVideo').addEventListener('click', () => startFlow(false));
  $('#homeBtn').addEventListener('click', goHome);
  show('splash');
}
boot();
