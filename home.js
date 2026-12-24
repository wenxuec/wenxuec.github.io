/* Homepage: the equation, the live Bayesian update and the wheel of eight chapters. No libraries. */
{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const INK = css('--ink'), ICE = css('--ice'), SEAL = css('--seal'), GLACIER = css('--glacier');
document.documentElement.classList.add('js');

/* ---------- the equation ---------- */
const TERMS = {
  posterior: '<b>Posterior.</b> What to believe once the evidence is in.',
  likelihood: '<b>Likelihood.</b> How well the evidence fits, if the belief were true.',
  prior: '<b>Prior.</b> What was believed before looking.',
  evidence: '<b>Evidence.</b> How expected the observation was, all beliefs considered.'
};
$$('.eq button').forEach(b => b.addEventListener('click', () => {
  $$('.eq button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('.eqsay').innerHTML = TERMS[b.dataset.t];
}));

/* ---------- the live update: normal prior, normal likelihood ---------- */
const PRIOR = {m: 1.2, s: 0.4}, X = [0, 3], SMALL = matchMedia('(max-width:700px)').matches, W = SMALL ? 380 : 720, H = SMALL ? 330 : 400, BASE = H - 50;
$('#plot').setAttribute('viewBox', `0 0 ${W} ${H}`);
const pdf = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
const px = x => 20 + (x - X[0]) / (X[1] - X[0]) * (W - 40);
function curve(m, s, k) {
  const p = [];
  for (let i = 0; i <= 240; i++) { const x = X[0] + (X[1] - X[0]) * i / 240; p.push(`${px(x).toFixed(1)},${(BASE - pdf(x, m, s) * k).toFixed(1)}`); }
  return p;
}
function update() {
  const y = +$('#obs').value, r = +$('#noise').value;
  const w = PRIOR.s ** 2 / (PRIOR.s ** 2 + r ** 2), m = PRIOR.m + w * (y - PRIOR.m), s = Math.sqrt(1 - w) * PRIOR.s;
  const top = Math.max(pdf(0, 0, PRIOR.s), pdf(0, 0, r), pdf(0, 0, s)), k = (BASE - 65) / top;
  const area = (a, b, fill, o) => { const p = curve(a, b, k); return `<polygon points="${px(X[0])},${BASE} ${p.join(' ')} ${px(X[1])},${BASE}" fill="${fill}" fill-opacity="${o}"/><polyline points="${p.join(' ')}" fill="none" stroke="${fill}" stroke-width="3"/>`; };
  let ticks = '';
  for (let x = 0; x <= 3; x += SMALL ? 1 : .5) ticks += `<text x="${px(x)}" y="${BASE + 26}" text-anchor="${x === 0 ? 'start' : x === 3 ? 'end' : 'middle'}" fill="#53626c" font-weight="400">${x.toFixed(1)}${x === 3 ? ' m' : ''}</text>`;
  $('#plot').innerHTML = area(PRIOR.m, PRIOR.s, INK, .1) + area(y, r, GLACIER, .14) + area(m, s, SEAL, .2) +
    `<line x1="20" x2="${W - 20}" y1="${BASE}" y2="${BASE}" stroke="${INK}"/>` + ticks +
    [['Prior', INK], ['Evidence', GLACIER], ['Posterior', SEAL]].map(([t, c], i) => `<circle cx="${32 + i * 118}" cy="16" r="7" fill="${c}"/><text x="${46 + i * 118}" y="21" fill="${INK}">${t}</text>`).join('');
  $('#obsv').textContent = y.toFixed(1) + ' m';
  $('#noisev').textContent = '± ' + r.toFixed(2) + ' m';
  $('.result').innerHTML = `The model expected 1.2 m. The probe says ${y.toFixed(1)} m. The updated estimate is <b>${m.toFixed(2)} ± ${s.toFixed(2)} m</b>, leaning ${Math.round(w * 100)}% on the evidence and ${100 - Math.round(w * 100)}% on the model.`;
}
$$('#obs,#noise').forEach(i => i.addEventListener('input', update));
update();

/* ---------- the wheel: earlier-heaven order, clockwise from the top ---------- */
/* lines run from the centre outwards; 1 is unbroken. Opposite trigrams are complements of each other. */
const RING = [['heaven', '111'], ['wind', '011'], ['water', '010'], ['mountain', '001'], ['earth', '000'], ['thunder', '100'], ['fire', '101'], ['lake', '110']];
const TIME = $$('.ch').map(e => e.id); // the articles stand in order of time
const title = id => $('#' + id).dataset.name;
const lines = (bits, c, w = 46, gap = 12, t = 7) => [...bits].map((b, i) => {
  const y = (1 - i) * gap - t / 2;
  return b === '1' ? `<rect x="${-w / 2}" y="${y}" width="${w}" height="${t}" fill="${c}"/>` : `<rect x="${-w / 2}" y="${y}" width="${w * .42}" height="${t}" fill="${c}"/><rect x="${w * .08}" y="${y}" width="${w * .42}" height="${t}" fill="${c}"/>`;
}).join('');
const at = (r, a) => [r * Math.cos(a), r * Math.sin(a)].map(v => v.toFixed(2)).join(' ');
const STEP = Math.PI / 4, IN = 142, OUT = 312;
const sector = (a, g = .012) => `M${at(IN, a - STEP / 2 + g * 2)}L${at(OUT, a - STEP / 2 + g)}A${OUT} ${OUT} 0 0 1 ${at(OUT, a + STEP / 2 - g)}L${at(IN, a + STEP / 2 - g * 2)}A${IN} ${IN} 0 0 0 ${at(IN, a - STEP / 2 + g * 2)}Z`;
const R = 122;
$('.wheel').innerHTML = `<svg viewBox="-320 -320 640 640" role="group" aria-label="Eight chapters around a taiji">
<g class="turn"><circle r="${R}" fill="#fff"/><path d="M0 ${-R}A${R} ${R} 0 0 1 0 ${R}A${R / 2} ${R / 2} 0 0 1 0 0A${R / 2} ${R / 2} 0 0 0 0 ${-R}Z" fill="${INK}"/><circle cy="${-R / 2}" r="15" fill="${INK}"/><circle cy="${R / 2}" r="15" fill="#fff"/><circle r="${R}" fill="none" stroke="${INK}" stroke-width="2.5"/></g>
${RING.map(([id, bits], i) => {
  const a = -Math.PI / 2 + i * STEP, q = SMALL ? 250 : 262, [tx, ty] = [q * Math.cos(a), q * Math.sin(a)], e = $('#' + id);
  return `<g class="s" data-id="${id}" tabindex="0" role="button" aria-label="${e.dataset.name}, ${e.dataset.years}"><path d="${sector(a)}"/><g transform="translate(${at(SMALL ? 172 : 181, a)}) rotate(${i * 45})" class="tri" data-bits="${bits}"></g><text text-anchor="middle" x="${tx.toFixed(1)}" y="${(ty + (SMALL ? 8 : -2)).toFixed(1)}" font-size="${SMALL ? 24 : 20}" font-weight="700">${e.dataset.name}</text><text text-anchor="middle" x="${tx.toFixed(1)}" y="${(ty + 20).toFixed(1)}" font-size="15.5">${SMALL ? '' : e.dataset.years}</text></g>`;
}).join('')}</svg>`;
RING.forEach(([id, bits]) => { $(`#${id} .el`).insertAdjacentHTML('afterbegin', `<svg viewBox="-23 -18 46 36" aria-hidden="true">${lines(bits, SEAL)}</svg>`); });

function pick(id, move) {
  $$('.ch').forEach(e => e.classList.toggle('on', e.id === id));
  $$('.wheel g.s').forEach((g, i) => {
    const on = g.dataset.id === id, light = RING[i][1][0] === '1'; // an unbroken first line belongs to the light half
    g.setAttribute('aria-pressed', on);
    const bg = on ? SEAL : light ? '#fff' : INK, fg = on || !light ? '#fff' : INK;
    $('path', g).setAttribute('fill', bg);
    if (!g.matches(':focus-visible')) $('path', g).setAttribute('stroke', on ? SEAL : INK);
    $$('text', g).forEach(t => t.setAttribute('fill', fg));
    $('.tri', g).innerHTML = lines(RING[i][1], fg);
  });
  const n = TIME.indexOf(id), r = RING.findIndex(x => x[0] === id), opp = RING[(r + 4) % 8][0];
  $('#prev').disabled = n === 0; $('#next').disabled = n === TIME.length - 1;
  $('#prev').onclick = () => pick(TIME[n - 1]); $('#next').onclick = () => pick(TIME[n + 1]);
  $('#opp').textContent = 'Its opposite: ' + title(opp); $('#opp').onclick = () => pick(opp);
  if (move && matchMedia('(max-width:900px)').matches) $('#' + id).scrollIntoView({block: 'start'});
}
$$('.wheel g.s').forEach((g, i, all) => {
  g.addEventListener('click', () => pick(g.dataset.id, true));
  g.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g.dataset.id); }
    const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
    if (d) { e.preventDefault(); const t = all[(i + d + 8) % 8]; t.focus(); pick(t.dataset.id); }
  });
});
$('.step').hidden = false;
const fromHash = () => { const id = location.hash.slice(1); if (TIME.includes(id)) { pick(id); $('#path').scrollIntoView(); } };
pick('mountain');
addEventListener('hashchange', fromHash);
fromHash();
}
