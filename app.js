/* Viñas de Oro × Free — datos y lógica (todo simulado en la página)
   v1 publicada: todos los montos en S/ 0.00. Los precios reales quedan fuera del repo (precios-v2.local.json). */
const S = n => 'S/ ' + Number(n).toLocaleString('es-PE', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const $ = s => document.querySelector(s);
const PEND = '<span class="pend">Pendiente</span>';
const XX = '<b class="xx">S/ XX</b> ' + PEND;

/* ---------- PRECIOS (v1 = 0.00) ---------- */
const PERSONAL = [
  {id:'a1',  n:'Anfitriona A1', d:'Perfil top de imagen, experiencia en nightlife y eventos premium. Embajadora de marca.', p2:0, p4:0},
  {id:'a2',  n:'Anfitriona A2', d:'Buena imagen y trato, experiencia en eventos y activaciones.', p2:0, p4:0},
  {id:'imp', n:'Impulsadora',   d:'Venta sugerida en barra y degustación controlada de shots.', p2:0, p4:0},
  {id:'sup', n:'Supervisor de campo', d:'Coordina al personal, controla stock y valida el reporte en la app.', p2:0, p4:0, opt:true},
];
const PHOTO = {p2:0, p4:0};
const DJ = [
  {id:'cablounge', n:'Cabina temática Lounge · Elegante', d:'fabricación, reutilizable', xx:true},
  {id:'cabdisco', n:'Cabina temática Discoteca · Night', d:'fabricación, reutilizable', xx:true},
  {id:'djset', n:'Set DJ completo', d:'DJ + sonido + controladora + operador', p2:0, p4:0},
  {id:'djsolo', n:'Solo DJ (honorarios)', d:'El local pone el sonido', p2:0, p4:0},
  {id:'montaje', n:'Montaje, desmontaje y traslado de cabina', d:'por fecha', fecha:0},
  {id:'djtras', n:'Traslado del DJ', d:'por fecha', pend:true},
];
const EXTRAS = ['Parlante adicional (c/u)', 'Parled inalámbrico (c/u)', 'Grupo electrógeno 5 kW', 'Videógrafo + reel vertical', 'Bartender uniformado 4 h', 'Letrero neón acrílico de marca'];
/* precio unitario a 1,000 unidades; pend = aún sin cotizar con proveedor */
const MERCH = [
  {k:'xyloband', n:'Xylobands', d:'Pulsera LED programable con logo, sincronizada con la música.', p:0},
  {k:'lentes', n:'Lentes de fiesta', d:'Lentes UV400 con logo en la patita.', p:0},
  {k:'tattoo', n:'Tatuajes temporales', d:'Tatuaje con la V de la marca, listo para aplicar.', p:0},
  {k:'lanyard', n:'Lanyards', d:'Cinta sublimada con logo y mosquetón metálico.', p:0},
  {k:'gorra', n:'Gorras', d:'Gorra negra con logo bordado, para staff y premiación.', p:0},
  {k:'sticker', n:'Stickers / posavasos', d:'Troquelados redondos de la marca, full color.', p:0},
  {k:'hielera', n:'Hieleras', d:'Hielera de mesa negra con logo.', pend:true},
  {k:'cubeta', n:'Cubetas para botella', d:'Cubeta metálica negra para servicio de botella en mesa.', pend:true},
  {k:'bandeja', n:'Bandejas de servicio', d:'Bandeja redonda de barra / mesa con logo.', pend:true},
  {k:'porta', n:'Portabotellas LED', d:'Base iluminada para servicio de botella VIP.', pend:true},
];

/* ---------- Render: cotización ---------- */
function renderPrices(){
  $('#tblPersonal').innerHTML = PERSONAL.map(r => `<tr>
    <td class="pname">${r.n}${r.opt ? '<span class="badge">Recomendado</span>' : ''}</td>
    <td class="pdesc">${r.d}</td><td class="num">${S(r.p2)}</td><td class="num">${S(r.p4)}</td></tr>`).join('');
  $('#tblPhoto').innerHTML = `<tr><td>Servicio 2 horas</td><td class="num">${S(PHOTO.p2)}</td></tr>
    <tr><td>Servicio 4 horas</td><td class="num">${S(PHOTO.p4)}</td></tr>`;
  $('#tblDJ').innerHTML = DJ.map(r => `<tr><td>${r.n}<br><small>${r.d}</small></td><td class="num">${
    r.xx ? XX : r.pend ? PEND : r.fecha != null ? S(r.fecha) + '<br><small>por fecha</small>'
    : `${S(r.p2)} <small>2 h</small><br>${S(r.p4)} <small>4 h</small>`}</td></tr>`).join('');
  $('#extrasList').innerHTML = EXTRAS.map(n => `<div><span>${n}</span><b>${S(0)}</b></div>`).join('');
  $('#merchGrid').innerHTML = MERCH.map(m => `<article class="merch">
    <div class="mock"><img src="img/merch/${m.k}.jpg" alt="${m.n} Viñas de Oro" loading="lazy"></div>
    <div class="mbody"><h5>${m.n}</h5><p>${m.d}</p>
    <div class="mprice">${m.pend ? PEND + '<span>x 1,000 und</span>' : `<b>${S(m.p)}</b><span>c/u · x 1,000 und</span>`}</div></div></article>`).join('');
}

/* ---------- Calculadora ---------- */
let H = 2;
const CALC = [
  {id:'a1', n:'Anfitriona A1', q:2, by:'h'}, {id:'a2', n:'Anfitriona A2', q:0, by:'h'},
  {id:'imp', n:'Impulsadora', q:2, by:'h'}, {id:'sup', n:'Supervisor de campo', q:1, by:'h'},
  {id:'photo', n:'Photobooth', q:0, by:'h'}, {id:'djset', n:'Set DJ completo', q:1, by:'h'},
  {id:'montaje', n:'Montaje y traslado de cabina', q:1, by:'fecha'},
];
function unitPrice(id){
  const p = PERSONAL.find(x => x.id === id); if (p) return H === 2 ? p.p2 : p.p4;
  if (id === 'photo') return H === 2 ? PHOTO.p2 : PHOTO.p4;
  const d = DJ.find(x => x.id === id); if (d) return d.fecha != null ? d.fecha : (H === 2 ? d.p2 : d.p4) || 0;
  return 0;
}
function renderCalc(){
  $('#calcRows').innerHTML = CALC.map((r, i) => `<div class="crow">
    <div>${r.n}<small>${S(unitPrice(r.id))} ${r.by === 'fecha' ? 'por fecha' : `por ${H} h · por fecha`}</small></div>
    <input type="number" min="0" value="${r.q}" data-i="${i}" aria-label="Cantidad ${r.n}">
    <div class="ctot" id="ct${i}"></div></div>`).join('') +
    `<div class="crow"><div>Cabina temática (Lounge o Discoteca)<small>fabricación única</small></div><span></span><div class="ctot">${PEND}</div></div>`;
  $('#calcRows').querySelectorAll('input').forEach(inp => inp.addEventListener('input', e => {
    CALC[e.target.dataset.i].q = Math.max(0, +e.target.value || 0); calcTotals();
  }));
  calcTotals();
}
function calcTotals(){
  const f = Math.max(1, +$('#calcFechas').value || 1);
  let sub = 0;
  CALC.forEach((r, i) => { const t = unitPrice(r.id) * r.q * f; sub += t; $('#ct' + i).textContent = S(t); });
  const fee = sub * .10, igv = (sub + fee) * .18;
  $('#cSub').textContent = S(sub); $('#cFee').textContent = S(fee);
  $('#cIgv').textContent = S(igv); $('#cTot').textContent = S(sub + fee + igv);
}
document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x === b));
  H = +b.dataset.h; renderCalc();
}));
$('#calcFechas').addEventListener('input', calcTotals);

/* ---------- DASHBOARD (simulado) ---------- */
const PRODUCTS = ['Quebranta', 'Acholado', 'Italia', 'Mosto Verde'];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const FOTOS = Array.from({length: 10}, (_, i) => `img/fotos/f${i + 1}.jpg`);
const pick = a => a[rnd(0, a.length - 1)];

/* Hoy domingo: 3 activaciones en vivo */
const TODAY = [
  {id:'d1', n:'Discoteca 1', z:'Asia', staff:'2 anfitrionas A1', sup:'Rodrigo', cab:'Cabina Discoteca', in:'22:02'},
  {id:'d2', n:'Discoteca 2', z:'Centro de Lima', staff:'2 anfitrionas A1', sup:'Marco', cab:'Cabina Discoteca', in:'22:10'},
  {id:'d3', n:'Discoteca 3', z:'Miraflores', staff:'2 anfitrionas A2 + 1 impulsadora', sup:'Diego', cab:'Cabina Lounge', in:'22:25'},
];
TODAY.forEach(v => {
  v.ini = PRODUCTS.map(() => 24);
  v.sold = v.ini.map(x => Math.floor(x * (0.15 + Math.random() * .3)));
  v.shots = rnd(60, 140); v.contacts = rnd(30, 80);
  v.photos = Array.from({length: rnd(3, 5)}, () => ({src: pick(FOTOS), t: '23:' + String(rnd(0, 39)).padStart(2, '0')}));
});
/* Noches anteriores de la campaña */
const HIST = [
  ['sáb 16', 'Bar 1', 'San Isidro', 96, 34], ['sáb 16', 'Discoteca 4', 'Barranco', 188, 61], ['sáb 16', 'Bar 2', 'Miraflores', 74, 22],
  ['vie 15', 'Discoteca 2', 'Centro de Lima', 171, 55], ['vie 15', 'Bar 3', 'Barranco', 69, 19], ['vie 15', 'Discoteca 5', 'Surco', 142, 47],
  ['jue 14', 'Bar 1', 'San Isidro', 58, 17], ['jue 14', 'Lounge 1', 'San Isidro', 81, 26], ['sáb 9', 'Discoteca 1', 'Asia', 203, 72],
  ['sáb 9', 'Discoteca 3', 'Miraflores', 156, 49], ['vie 8', 'Bar 2', 'Miraflores', 77, 24], ['vie 8', 'Discoteca 4', 'Barranco', 164, 52],
];
const PAST = {acts: HIST.length + 3, contacts: HIST.reduce((a, h) => a + h[3], 0), bottles: HIST.reduce((a, h) => a + h[4], 0), photos: 214};
const VENUES_ALL = new Set([...HIST.map(h => h[1] + h[2]), ...TODAY.map(v => v.n + v.z)]);
const WAREHOUSE = PRODUCTS.map(() => rnd(160, 260));
let clock = new Date(2027, 0, 17, 23, 40);
const hhmm = d => d.toTimeString().slice(0, 5);
const DAYS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const FEED = [];
const sum = a => a.reduce((x, y) => x + y, 0);

function pushFeed(txt){
  FEED.unshift({t: hhmm(clock), txt}); FEED.length = Math.min(FEED.length, 9);
  $('#feed').innerHTML = FEED.map(f => `<li><time>${f.t}</time><span>${f.txt}</span></li>`).join('');
}
function addPhoto(v){ v.photos.unshift({src: pick(FOTOS), t: hhmm(clock)}); v.photos.length = Math.min(v.photos.length, 12); }

function renderDash(){
  const tBottles = sum(TODAY.map(v => sum(v.sold))), tContacts = sum(TODAY.map(v => v.contacts));
  const tPhotos = sum(TODAY.map(v => v.photos.length)), tShots = sum(TODAY.map(v => v.shots));
  $('#kpis').innerHTML = [
    ['Activaciones', PAST.acts, 'realizadas'],
    ['Locales', VENUES_ALL.size, 'discotecas y bares'],
    ['Contactos', (PAST.contacts + tContacts).toLocaleString('es-PE'), 'consumidores'],
    ['Botellas', (PAST.bottles + tBottles).toLocaleString('es-PE'), 'vendidas'],
    ['Fotos', PAST.photos + tPhotos, 'evidencias'],
  ].map(([a, b, c]) => `<div class="kpi"><span>${a}</span><b>${b}</b><small>${c}</small></div>`).join('');
  $('#todayTitle').textContent = `Hoy ${DAYS[clock.getDay()]} · ${TODAY.length} activaciones en vivo`;
  $('#todaySub').textContent = `${tContacts} contactos · ${tBottles} botellas · ${tShots} degustaciones esta noche`;
  $('#today').innerHTML = TODAY.map(v => `<article class="tcard">
    <div class="tphoto"><img src="${v.photos[0].src}" alt="Foto de ${v.n}"><span class="st live">En vivo</span><span class="tph-t">Última foto ${v.photos[0].t}</span></div>
    <div class="tbody"><h6>${v.n} <small>· ${v.z}</small></h6>
      <p class="tstaff">${v.staff} · Sup. ${v.sup}<br><small>${v.cab} · check-in ${v.in}</small></p>
      <div class="tnums"><div><b>${v.contacts}</b><span>contactos</span></div><div><b>${sum(v.sold)}</b><span>botellas</span></div><div><b>${v.shots}</b><span>shots</span></div></div>
      <div class="tstrip">${v.photos.slice(1, 5).map(p => `<img src="${p.src}" alt="">`).join('')}</div>
    </div></article>`).join('');
  $('#histRows').innerHTML = HIST.slice(0, 7).map(h => `<tr><td>${h[0]}</td><td>${h[1]}<br><small>${h[2]}</small></td><td class="num">${h[3]}</td><td class="num">${h[4]}</td></tr>`).join('');
  $('#photoGrid').innerHTML = TODAY.flatMap(v => v.photos.map(p => ({...p, v}))).sort((a, b) => b.t.localeCompare(a.t))
    .map(p => `<div class="photo"><div class="ph-img"><img src="${p.src}" alt="Foto ${p.v.n}" loading="lazy"></div>
    <div class="cap">${p.v.n} · ${p.v.z}<small>${p.t} · ${p.v.staff}</small></div></div>`).join('');
  $('#invHead').innerHTML = `<tr><th>Local</th>${PRODUCTS.map(p => `<th class="num">${p}</th>`).join('')}</tr>`;
  $('#invRows').innerHTML = TODAY.map(v => `<tr><td>${v.n} <small>· ${v.z}</small></td>${PRODUCTS.map((p, i) => {
    const left = v.ini[i] - v.sold[i], pct = left / v.ini[i];
    return `<td class="num ${pct < .25 ? 'low' : ''}">${left}/${v.ini[i]}<span class="meter"><i style="width:${pct * 100}%"></i></span></td>`;
  }).join('')}</tr>`).join('');
  $('#whRows').innerHTML = PRODUCTS.map((p, i) => `<div><span>${p}</span><b>${WAREHOUSE[i]}</b><span>botellas</span></div>`).join('');
  const me = TODAY[0];
  $('#phStock').innerHTML = PRODUCTS.map((p, i) => `<li><span>${p}</span><b>${me.ini[i] - me.sold[i]} bot.</b></li>`).join('');
  $('#pnDate').textContent = `${DAYS[clock.getDay()].slice(0, 3)} ${clock.getDate()} ene 2027 · ${hhmm(clock)}`;
  $('#phClock').textContent = hhmm(clock);
}

function sell(v, n = 1){
  const avail = PRODUCTS.map((_, i) => i).filter(i => v.ini[i] - v.sold[i] > 0);
  if (!avail.length) return null;
  const i = pick(avail); v.sold[i] += Math.min(n, v.ini[i] - v.sold[i]);
  if ((v.ini[i] - v.sold[i]) / v.ini[i] < .25) setTimeout(() => pushFeed(`⚠ ${v.n}: stock bajo de ${PRODUCTS[i]}`), 400);
  return PRODUCTS[i];
}
function tick(){
  clock = new Date(clock.getTime() + 60000);
  const v = pick(TODAY), r = Math.random();
  if (r < .35) { const n = rnd(1, 2), p = sell(v, n); if (p) pushFeed(`${v.n} (${v.z}) · ${n} ${n > 1 ? 'botellas' : 'botella'} ${p}`); }
  else if (r < .6) { const n = rnd(3, 8); v.shots += n; pushFeed(`${v.n} (${v.z}) · ${n} degustaciones`); }
  else if (r < .85) { const n = rnd(1, 4); v.contacts += n; pushFeed(`${v.n} (${v.z}) · ${n} contactos registrados`); }
  else { addPhoto(v); pushFeed(`${v.n} (${v.z}) · nueva foto subida`); }
  renderDash();
}

/* Botones del teléfono → impactan el panel */
function toast(t){ const el = $('#phToast'); el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 1800); }
document.querySelectorAll('.ph-actions button').forEach(b => b.addEventListener('click', () => {
  const v = TODAY[0], a = b.dataset.act;
  if (a === 'venta') { const p = sell(v, 1); if (p) { pushFeed(`${v.n} (${v.z}) · 1 botella ${p} · Rodrigo`); toast(`Venta registrada: ${p}`); } else toast('Sin stock en barra'); }
  if (a === 'shot') { v.shots++; pushFeed(`${v.n} (${v.z}) · 1 degustación · Rodrigo`); toast('Degustación registrada'); }
  if (a === 'contacto') { v.contacts++; pushFeed(`${v.n} (${v.z}) · contacto registrado · Rodrigo`); toast('Contacto guardado'); }
  if (a === 'foto') { addPhoto(v); pushFeed(`${v.n} (${v.z}) · foto subida por Rodrigo`); toast('Foto enviada al panel'); }
  renderDash();
}));
document.querySelectorAll('.pn-tabs button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.pn-tabs button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.pn-view').forEach(v => v.hidden = v.id !== 'v-' + b.dataset.tab);
}));

/* Arranque */
['Discoteca 3 (Miraflores) · check-in de Diego 22:25', 'Discoteca 2 (Centro de Lima) · 2 botellas Acholado', 'Discoteca 1 (Asia) · nueva foto subida', 'Discoteca 2 (Centro de Lima) · 6 degustaciones'].forEach(t => pushFeed(t));
renderPrices(); renderCalc(); renderDash();
setInterval(tick, 3500);
