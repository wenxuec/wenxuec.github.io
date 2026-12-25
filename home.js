/* Homepage: the equation, the live Bayesian update and the small index of eight chapters. No libraries. */
{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const INK = css('--ink'), PRIORC = '#8a7767', SEAL = css('--sun'), GLACIER = css('--ice');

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
  for (let x = 0; x <= 3; x += SMALL ? 1 : .5) ticks += `<text x="${px(x)}" y="${BASE + 26}" text-anchor="${x === 0 ? 'start' : x === 3 ? 'end' : 'middle'}" fill="#6b5e53" font-weight="400">${x.toFixed(1)}${x === 3 ? ' m' : ''}</text>`;
  $('#plot').innerHTML = area(PRIOR.m, PRIOR.s, PRIORC, .14) + area(y, r, GLACIER, .14) + area(m, s, SEAL, .2) +
    `<line x1="20" x2="${W - 20}" y1="${BASE}" y2="${BASE}" stroke="${INK}"/>` + ticks +
    [['Prior', PRIORC], ['Evidence', GLACIER], ['Posterior', SEAL]].map(([t, c], i) => `<circle cx="${32 + i * 118}" cy="16" r="7" fill="${c}"/><text x="${46 + i * 118}" y="21" fill="${INK}">${t}</text>`).join('');
  $('#obsv').textContent = y.toFixed(1) + ' m';
  $('#noisev').textContent = '± ' + r.toFixed(2) + ' m';
  $('.result').innerHTML = `The model expected 1.2 m. The probe says ${y.toFixed(1)} m. The updated estimate is <b>${m.toFixed(2)} ± ${s.toFixed(2)} m</b>, leaning ${Math.round(w * 100)}% on the evidence and ${100 - Math.round(w * 100)}% on the model.`;
}
$$('#obs,#noise').forEach(i => i.addEventListener('input', update));
update();

/* ---------- small taiji index: earlier-heaven order, clockwise from the top ---------- */
/* lines run from the centre outwards; 1 is unbroken */
const RING = [['heaven', '111'], ['wind', '011'], ['water', '010'], ['mountain', '001'], ['earth', '000'], ['thunder', '100'], ['fire', '101'], ['lake', '110']];
const at = (r, a) => [r * Math.cos(a), r * Math.sin(a)].map(v => v.toFixed(1)).join(' '), S = Math.PI / 8;
const lines = bits => [...bits].map((b, i) => (b === '1' ? [[-15, 30]] : [[-15, 12], [3, 12]]).map(([x, w]) => `<rect x="${x}" y="${7 - i * 9}" width="${w}" height="4.5"/>`).join('')).join('');
$('.side').innerHTML = `<svg viewBox="-122 -122 244 244">${RING.map(([id, bits], i) => {
  const a = -Math.PI / 2 + i * 2 * S;
  return `<a href="#${id}" aria-label="${$('#' + id).dataset.name}"><title>${$('#' + id).dataset.name}</title><path d="M${at(60, a - S)}L${at(120, a - S)}A120 120 0 0 1 ${at(120, a + S)}L${at(60, a + S)}A60 60 0 0 0 ${at(60, a - S)}Z"/><g transform="translate(${at(90, a)}) rotate(${i * 45})">${lines(bits)}</g></a>`;
}).join('')}<circle r="44" fill="#fff"/><path d="M0-44A44 44 0 0 1 0 44A22 22 0 0 1 0 0A22 22 0 0 0 0-44Z" fill="#ffd9a3"/><circle cy="-22" r="5.5" fill="#ffd9a3"/><circle cy="22" r="5.5" fill="#fff"/><circle r="44" fill="none" stroke="#eddfcb" stroke-width="2"/></svg><p></p>`;
const jobs = $$('.job'), links = $$('.side a');
function spy() {
  let cur = jobs[0];
  for (const e of jobs) if (e.getBoundingClientRect().top < 130) cur = e;
  links.forEach(l => l.getAttribute('href') === '#' + cur.id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  if ($('.side p').textContent !== cur.dataset.name) $('.side p').textContent = cur.dataset.name;
}
addEventListener('scroll', spy, {passive: true}); addEventListener('resize', spy); spy();
}
