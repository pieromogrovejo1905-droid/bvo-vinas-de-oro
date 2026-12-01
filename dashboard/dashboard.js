/* Dashboard móvil Viñas de Oro × Free — DEMO, datos simulados.
   El acceso es una puerta de demostración (se valida en el navegador), no una seguridad real. */
const USERS = {
  vinasdeoro: {pass: 'VdO2027', role: 'cliente'},
  rodrigo:    {pass: 'Free2027', role: 'supervisor'},
};
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[rnd(0, a.length - 1)];
const sum = a => a.reduce((x, y) => x + y, 0);

/* ---------- Login ---------- */
function show(role){
  $('#login').hidden = true;
  $('#panel').hidden = role !== 'cliente';
  $('#sup').hidden = role !== 'supervisor';
  if (role === 'cliente') startPanel(); else startSup();
}
$('#lgForm').addEventListener('submit', e => {
  e.preventDefault();
  const u = $('#lgUser').value.trim().toLowerCase(), p = $('#lgPass').value;
  if (USERS[u] && USERS[u].pass === p) { sessionStorage.setItem('bvo-role', USERS[u].role); show(USERS[u].role); }
  else $('#lgErr').textContent = 'Usuario o contraseña incorrectos.';
});
document.querySelectorAll('[data-out]').forEach(b => b.addEventListener('click', () => { sessionStorage.removeItem('bvo-role'); location.reload(); }));

/* ---------- Datos ---------- */
const PRODUCTS = ['Quebranta', 'Acholado', 'Italia', 'Mosto Verde'];
const FOTOS = Array.from({length: 10}, (_, i) => `../img/fotos/f${i + 1}.jpg`);
const TODAY = [
  {n:'Discoteca 1', z:'Asia', staff:'2 anfitrionas A1', sup:'Rodrigo', cab:'Cabina Discoteca', in:'22:02'},
  {n:'Discoteca 2', z:'Centro de Lima', staff:'2 anfitrionas A1', sup:'Marco', cab:'Cabina Discoteca', in:'22:10'},
  {n:'Discoteca 3', z:'Miraflores', staff:'2 anfitrionas A2 + 1 impulsadora', sup:'Diego', cab:'Cabina Lounge', in:'22:25'},
];
function seed(){
  return TODAY.map((v, k) => ({
    ini: PRODUCTS.map(() => 24),
    sold: PRODUCTS.map(() => rnd(4, 10)),
    shots: rnd(60, 140), contacts: rnd(30, 80),
    photos: Array.from({length: rnd(3, 5)}, () => ({src: pick(FOTOS), t: '23:' + String(rnd(0, 39)).padStart(2, '0')})),
  }));
}
/* Estado compartido entre pestañas del mismo navegador (supervisor ↔ panel) */
let ST = JSON.parse(localStorage.getItem('bvo-state') || 'null') || {night: seed(), feed: [], clock: +new Date(2027, 0, 17, 23, 40)};
const save = () => localStorage.setItem('bvo-state', JSON.stringify(ST));
const HIST = [
  ['sáb 16', 'Bar 1', 'San Isidro', 96, 34], ['sáb 16', 'Discoteca 4', 'Barranco', 188, 61], ['sáb 16', 'Bar 2', 'Miraflores', 74, 22],
  ['vie 15', 'Discoteca 2', 'Centro de Lima', 171, 55], ['vie 15', 'Bar 3', 'Barranco', 69, 19], ['vie 15', 'Discoteca 5', 'Surco', 142, 47],
  ['jue 14', 'Bar 1', 'San Isidro', 58, 17], ['jue 14', 'Lounge 1', 'San Isidro', 81, 26], ['sáb 9', 'Discoteca 1', 'Asia', 203, 72],
  ['sáb 9', 'Discoteca 3', 'Miraflores', 156, 49], ['vie 8', 'Bar 2', 'Miraflores', 77, 24], ['vie 8', 'Discoteca 4', 'Barranco', 164, 52],
];
const PAST = {acts: HIST.length + 3, contacts: sum(HIST.map(h => h[3])), bottles: sum(HIST.map(h => h[4])), photos: 214};
const VENUES = new Set([...HIST.map(h => h[1] + h[2]), ...TODAY.map(v => v.n + v.z)]).size;
const WAREHOUSE = PRODUCTS.map(() => rnd(160, 260));
const DAYS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const hhmm = () => new Date(ST.clock).toTimeString().slice(0, 5);

function feed(txt){ ST.feed.unshift({t: hhmm(), txt}); ST.feed.length = Math.min(ST.feed.length, 10); }
function sell(i){
  const v = ST.night[i], av = PRODUCTS.map((_, j) => j).filter(j => v.ini[j] - v.sold[j] > 0);
  if (!av.length) return null; const j = pick(av); v.sold[j]++; return PRODUCTS[j];
}
function addPhoto(i){ const v = ST.night[i]; v.photos.unshift({src: pick(FOTOS), t: hhmm()}); v.photos.length = Math.min(v.photos.length, 12); }

/* ---------- Panel del cliente ---------- */
function renderPanel(){
  const N = ST.night, d = new Date(ST.clock);
  const tB = sum(N.map(v => sum(v.sold))), tC = sum(N.map(v => v.contacts)), tS = sum(N.map(v => v.shots)), tP = sum(N.map(v => v.photos.length));
  $('#pDate').textContent = `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ene 2027 · ${hhmm()}`;
  $('#kpis').innerHTML = [
    ['Activaciones realizadas', PAST.acts, `en ${VENUES} discotecas y bares`],
    ['Contactos', (PAST.contacts + tC).toLocaleString('es-PE'), 'consumidores'],
    ['Botellas', (PAST.bottles + tB).toLocaleString('es-PE'), 'vendidas'],
    ['Fotos', PAST.photos + tP, 'evidencias'],
    ['Degustaciones', (2140 + tS).toLocaleString('es-PE'), 'shots servidos'],
  ].map(([a, b, c]) => `<div class="kpi"><div><span>${a}</span><b>${b}</b></div><small>${c}</small></div>`).join('');
  $('#todayTitle').textContent = `Hoy ${DAYS[d.getDay()]} · ${TODAY.length} activaciones en vivo`;
  $('#todaySub').textContent = `${tC} contactos · ${tB} botellas · ${tS} degustaciones esta noche`;
  $('#today').innerHTML = TODAY.map((t, i) => { const v = N[i]; return `<article class="tcard">
    <div class="tphoto"><img src="${v.photos[0].src}" alt="Foto de ${t.n}"><span class="st">En vivo</span><span class="tph-t">Última foto ${v.photos[0].t}</span></div>
    <div class="tbody"><h4>${t.n} <small>· ${t.z}</small></h4>
    <p class="staff">${t.staff} · Sup. ${t.sup}<br><small>${t.cab} · check-in ${t.in}</small></p>
    <div class="tnums"><div><b>${v.contacts}</b><span>contactos</span></div><div><b>${sum(v.sold)}</b><span>botellas</span></div><div><b>${v.shots}</b><span>shots</span></div></div>
    <div class="strip">${v.photos.slice(1, 5).map(p => `<img src="${p.src}" alt="">`).join('')}</div></div></article>`; }).join('');
  $('#feed').innerHTML = ST.feed.map(f => `<li><time>${f.t}</time><span>${f.txt}</span></li>`).join('');
  $('#photos').innerHTML = TODAY.flatMap((t, i) => N[i].photos.map(p => ({...p, t2: t}))).sort((a, b) => b.t.localeCompare(a.t))
    .map(p => `<div class="ph"><img src="${p.src}" alt="" loading="lazy"><p>${p.t2.n} · ${p.t2.z}<small>${p.t}</small></p></div>`).join('');
  $('#stock').innerHTML = TODAY.map((t, i) => `<div class="scard"><h4>${t.n} <small>· ${t.z}</small></h4>${PRODUCTS.map((p, j) => {
    const left = N[i].ini[j] - N[i].sold[j], pct = left / N[i].ini[j];
    return `<div class="srow ${pct < .25 ? 'low' : ''}"><span>${p}</span><i><b style="width:${pct * 100}%"></b></i><span>${left}/${N[i].ini[j]}</span></div>`; }).join('')}</div>`).join('');
  $('#wh').innerHTML = PRODUCTS.map((p, j) => `<div><span>${p}</span><b>${WAREHOUSE[j]}</b><span>botellas</span></div>`).join('');
  $('#hist').innerHTML = TODAY.map(t => `<div class="hrow"><time>dom 17</time><div>${t.n}<small>${t.z} · en vivo</small></div><div class="hn">${t.staff.split(' ')[0]} anfitr.</div></div>`).join('') +
    HIST.map(h => `<div class="hrow"><time>${h[0]}</time><div>${h[1]}<small>${h[2]}</small></div><div class="hn">${h[3]} contactos<br>${h[4]} botellas</div></div>`).join('');
}
function tick(){
  ST.clock += 60000;
  const i = rnd(0, 2), t = TODAY[i], v = ST.night[i], r = Math.random();
  if (r < .35) { const p = sell(i); if (p) feed(`${t.n} (${t.z}) · 1 botella ${p}`); }
  else if (r < .6) { const n = rnd(3, 8); v.shots += n; feed(`${t.n} (${t.z}) · ${n} degustaciones`); }
  else if (r < .85) { const n = rnd(1, 4); v.contacts += n; feed(`${t.n} (${t.z}) · ${n} contactos`); }
  else { addPhoto(i); feed(`${t.n} (${t.z}) · nueva foto subida`); }
  save(); renderPanel();
}
function startPanel(){
  if (!ST.feed.length) ['Discoteca 3 (Miraflores) · check-in de Diego', 'Discoteca 2 (Centro de Lima) · 1 botella Acholado', 'Discoteca 1 (Asia) · nueva foto subida'].forEach(feed);
  renderPanel(); setInterval(tick, 4000);
  window.addEventListener('storage', e => { if (e.key === 'bvo-state' && e.newValue) { ST = JSON.parse(e.newValue); renderPanel(); } });
  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.view').forEach(v => v.hidden = v.id !== 't-' + b.dataset.t);
    window.scrollTo(0, 0);
  }));
}

/* ---------- App del supervisor ---------- */
function renderSup(){
  const v = ST.night[0];
  $('#supStock').innerHTML = PRODUCTS.map((p, j) => `<li><span>${p}</span><b>${v.ini[j] - v.sold[j]} bot.</b></li>`).join('');
  $('#supNums').innerHTML = `<div><b>${sum(v.sold)}</b><span>botellas</span></div><div><b>${v.shots}</b><span>shots</span></div><div><b>${v.contacts}</b><span>contactos</span></div>`;
}
function toast(t){ const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 1800); }
function startSup(){
  renderSup();
  window.addEventListener('storage', e => { if (e.key === 'bvo-state' && e.newValue) { ST = JSON.parse(e.newValue); renderSup(); } });
  document.querySelectorAll('.acts button').forEach(b => b.addEventListener('click', () => {
    const v = ST.night[0], a = b.dataset.act, L = 'Discoteca 1 (Asia)';
    if (a === 'venta') { const p = sell(0); if (p) { feed(`${L} · 1 botella ${p} · Rodrigo`); toast(`Venta registrada: ${p}`); } else toast('Sin stock en barra'); }
    if (a === 'shot') { v.shots++; feed(`${L} · 1 degustación · Rodrigo`); toast('Degustación registrada'); }
    if (a === 'contacto') { v.contacts++; feed(`${L} · contacto registrado · Rodrigo`); toast('Contacto guardado'); }
    if (a === 'foto') { addPhoto(0); feed(`${L} · foto subida por Rodrigo`); toast('Foto enviada al panel'); }
    save(); renderSup();
  }));
}

/* Sesión abierta */
const role = sessionStorage.getItem('bvo-role'); if (role) show(role);
