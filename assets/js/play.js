// Small hands-on demos: skills map, material flow, rotor balancing, car steering. Each one starts only when it is on screen.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const AMBER = '#ffb057', ICE = '#bfe6e8', INKY = 'rgba(255,255,255,.22)';
// canvas that keeps its drawing units: w x h units, sharp on every screen
function board(cv, w, h, tick) {
  const g = cv.getContext('2d'), fit = () => { const r = Math.min(devicePixelRatio, 2), W = cv.clientWidth; cv.width = W * r; cv.height = W * h / w * r; }; let on = false, last = 0;
  const frame = dt => { const s = cv.width / w; g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, w, h); tick(g, dt); };
  new ResizeObserver(() => { fit(); frame(0); }).observe(cv); fit();
  const loop = n => { if (!on) return; frame(Math.min(.05, (n - last) / 1000)); last = n; requestAnimationFrame(loop); };
  if (calm) frame(0); else new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); } else if (!e.isIntersecting) on = false; }).observe(cv);
  const at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * w, (e.clientY - b.top) / b.height * h]; };
  cv._frame = frame; return { frame, at };
}
const label = (g, s, x, y, c = '#fff', size = 15, weight = 560, align = 'center') => { g.font = `${weight} ${size}px Archivo,sans-serif`; g.fillStyle = c; g.textAlign = align; g.fillText(s, x, y); };

/* ---------- skills: pick a skill, see which projects used it */
export function skills(root) {
  const data = JSON.parse(root.querySelector('script').textContent), keys = [...root.querySelectorAll('[data-skill]')], cards = [...root.querySelectorAll('[data-used]')], say = root.querySelector('[data-say]'), first = say.innerHTML; let cur = null;
  const pick = k => { cur = cur === k ? null : k; keys.forEach(b => b.setAttribute('aria-pressed', b.dataset.skill === cur)); const s = data[cur]; root.classList.toggle('picked', !!s); cards.forEach(c => c.classList.toggle('lit', !!s && s.p.includes(c.dataset.used))); if (s) { say.replaceChildren(Object.assign(document.createElement('b'), { textContent: s.n }), ' ' + s.d); } else say.innerHTML = first; };
  keys.forEach(b => b.addEventListener('click', () => pick(b.dataset.skill))); root._pick = pick;
}

/* ---------- material flow: the same four stations, fed in batches or one part at a time */
export function flow(root) {
  const cv = root.querySelector('canvas'), btn = [...root.querySelectorAll('[data-mode]')], out = root.querySelector('output'), names = ['Machining', 'Inspection', 'Assembly', 'Test'], X = [130, 300, 470, 640], TIME = [1, 1.15, 1.3, 1.1]; let parts, busy, t, next, mode = 'batch', wait = 0, id = 0;
  const reset = () => { parts = []; busy = [null, null, null, null]; t = 0; next = 0; wait = 0; };
  const step = dt => {
    t += dt; if (t >= next) { const n = mode === 'batch' ? 6 : 1; id++; for (let i = 0; i < n; i++) parts.push({ b: id, s: 0, st: 'queue', x: -10 - i * 20, y: 130, k: 0 }); next = t + (mode === 'batch' ? 9 : 1.5); }
    for (let s = 0; s < 4; s++) { const q = parts.filter(p => p.s === s && p.st === 'queue'); q.forEach((p, i) => { const tx = X[s] - 56 - (i % 3) * 22, ty = 130 - Math.floor(i / 3) * 22; p.x += clamp(tx - p.x, -150 * dt, 150 * dt); p.y += clamp(ty - p.y, -150 * dt, 150 * dt); p.home = Math.abs(tx - p.x) < 3; }); if (!busy[s] && q[0] && q[0].home && !parts.some(p => p.b === q[0].b && p.s < s)) { busy[s] = q[0]; q[0].st = 'work'; q[0].k = 0; }
      const b = busy[s]; if (b) { b.x += (X[s] - b.x) * Math.min(1, dt * 9); b.y += (104 - b.y) * Math.min(1, dt * 9); b.k += dt / TIME[s]; if (b.k >= 1) { busy[s] = null; b.s++; b.st = b.s > 3 ? 'out' : 'queue'; } } }
    parts.forEach(p => { if (p.st === 'out') { p.x += 150 * dt; p.y += (130 - p.y) * Math.min(1, dt * 6); } }); parts = parts.filter(p => p.x < 790);
    const n = parts.filter(p => p.st === 'queue' && p.home).length; wait += (n - wait) * Math.min(1, dt * 1.2);
  };
  reset(); for (let i = 0; i < 500; i++) step(.03);
  board(cv, 740, 250, (g, dt) => {
    step(dt); g.save(); g.translate(0, 40); g.strokeStyle = INKY; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 141); g.lineTo(740, 141); g.stroke();
    X.forEach((x, s) => { const b = busy[s]; g.beginPath(); g.roundRect(x - 39, 62, 78, 80, 15); g.fillStyle = b ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.09)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; g.stroke(); if (b) { g.strokeStyle = AMBER; g.lineWidth = 5; g.beginPath(); g.arc(x, 104, 26, -Math.PI / 2, -Math.PI / 2 + TAU * b.k); g.stroke(); } label(g, names[s], x, 178, '#fff', 22); });
    parts.forEach(p => { g.fillStyle = p.st === 'queue' && p.home ? AMBER : ICE; g.beginPath(); g.roundRect(p.x - 9, p.y - 9, 18, 18, 5); g.fill(); }); g.restore();
  });
  let shown = ''; const tell = () => { const s = wait > 1 ? `About ${Math.round(wait)} parts are waiting` : 'Almost nothing is waiting'; if (s !== shown) out.textContent = shown = s; }; tell(); if (!calm) setInterval(tell, 700);
  const set = m => { mode = m; btn.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); reset(); for (let i = 0; i < (calm ? 500 : 60); i++) step(.03); if (calm) { cv._frame(0); tell(); } }; btn.forEach(b => b.addEventListener('click', () => set(b.dataset.mode))); root._set = set; root._wait = () => wait; root._step = step;
}

/* ---------- rotor balancing: place one weight so the pulls cancel */
export function rotor(root) {
  const cv = root.querySelector('canvas'), ang = root.querySelector('[data-angle]'), mass = root.querySelector('[data-mass]'), out = root.querySelector('output'), again = root.querySelector('[data-again]'), CX = 170, CY = 170, R = 112; let heavy, t = 0, drag = false, done = false;
  const left = () => { const a = ang.value * Math.PI / 180, m = mass.value / 100; return [heavy.m * Math.cos(heavy.a) + m * Math.cos(a), heavy.m * Math.sin(heavy.a) + m * Math.sin(a)]; }, size = () => Math.hypot(...left());
  const tell = () => { const p = Math.round(size() / heavy.m * 100); done = p <= 8; out.textContent = done ? `Balanced. Vibration down to ${p}%` : `Vibration at ${p}% of the start`; out.classList.toggle('ok', done); if (calm) cv._frame?.(0); };
  const fresh = () => { heavy = { a: Math.random() * TAU, m: .45 + Math.random() * .4 }; ang.value = Math.round(((heavy.a * 180 / Math.PI + 90) % 360)); mass.value = 0; tell(); };
  fresh();
  const b = board(cv, 640, 340, (g, dt) => {
    t += dt; const [x, y] = left(), s = Math.hypot(x, y), ph = t * 26, ox = calm ? 0 : 13 * s * Math.cos(ph), oy = calm ? 0 : 13 * s * Math.sin(ph), cx = CX + ox, cy = CY + oy;
    g.save(); g.translate(cx, cy); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; g.strokeStyle = i % 2 ? 'rgba(191,230,232,.8)' : 'rgba(255,255,255,.75)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(62 * Math.cos(a), 62 * Math.sin(a)); g.lineTo(R * Math.cos(a + .13), R * Math.sin(a + .13)); g.stroke(); }
    g.beginPath(); g.arc(0, 0, 64, 0, TAU); g.fillStyle = '#4d6f80'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fillStyle = '#dfe8ea'; g.fill();
    if (s > .04) { const a = Math.atan2(y, x), L = 24 + 60 * s; g.strokeStyle = g.fillStyle = '#ff8f70'; g.lineWidth = 6; g.beginPath(); g.moveTo(24 * Math.cos(a), 24 * Math.sin(a)); g.lineTo((L + 12) * Math.cos(a), (L + 12) * Math.sin(a)); g.stroke(); g.save(); g.rotate(a); g.beginPath(); g.moveTo(L + 30, 0); g.lineTo(L + 9, -11); g.lineTo(L + 9, 11); g.fill(); g.restore(); }
    const a = ang.value * Math.PI / 180, r = 9 + mass.value * .11; g.beginPath(); g.arc((R + 16) * Math.cos(a), (R + 16) * Math.sin(a), r, 0, TAU); g.fillStyle = AMBER; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); g.restore();
    label(g, 'Vibration sensor', 360, 72, '#fff', 19, 560, 'left'); g.strokeStyle = INKY; g.lineWidth = 2; g.beginPath(); g.moveTo(360, 170); g.lineTo(620, 170); g.stroke(); g.strokeStyle = done ? ICE : '#ff8f70'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 130; i++) { const v = 170 - 78 * s * Math.sin(i * .2 - ph * .35); i ? g.lineTo(360 + i * 2, v) : g.moveTo(360, v); } g.stroke(); label(g, 'Red arrow: which way it pulls', 360, 288, '#ffb7a3', 17, 500, 'left'); label(g, 'Amber: your weight', 360, 314, AMBER, 17, 500, 'left');
  });
  const put = e => { const [x, y] = b.at(e); ang.value = Math.round((Math.atan2(y - CY, x - CX) * 180 / Math.PI + 360) % 360); if (+mass.value < 5) mass.value = 30; tell(); };
  cv.addEventListener('pointerdown', e => { const [x, y] = b.at(e); if (Math.hypot(x - CX, y - CY) > R + 46) return; drag = true; cv.setPointerCapture(e.pointerId); put(e); }); cv.addEventListener('pointermove', e => { if (drag) put(e); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag = false; });
  ang.addEventListener('input', tell); mass.addEventListener('input', tell); again.addEventListener('click', fresh); root._solve = () => { ang.value = Math.round((heavy.a * 180 / Math.PI + 180) % 360); mass.value = Math.round(heavy.m * 100); tell(); }; root._size = size;
}

/* ---------- the car idea: one swept distance sensor, two motors */
export function car(root) {
  const cv = root.querySelector('canvas'), out = root.querySelector('output'), clear = root.querySelector('[data-clear]'), W = 900, H = 440, START = [[250, 130, 34], [420, 300, 44], [610, 140, 40], [760, 320, 34], [170, 330, 30]]; let rocks = START.map(r => [...r]), c = { x: 70, y: 220, a: 0, l: 0, r: 0 }, sw = 0, seen = new Array(13).fill(220), trail = [], say = '', back = 0, turn = 1;
  const dist = (x, y, a) => { let d = 4; for (; d < 220; d += 4) { const X = x + d * Math.cos(a), Y = y + d * Math.sin(a); if (X < 12 || Y < 12 || X > W - 12 || Y > H - 12) break; if (rocks.some(r => Math.hypot(X - r[0], Y - r[1]) < r[2])) break; } return d; };
  const A = i => (i - 6) / 6 * 1.25, hit = (x, y, m) => x < 12 + m || y < 12 + m || x > W - 12 - m || y > H - 12 - m || rocks.some(r => Math.hypot(x - r[0], y - r[1]) < r[2] + m);
  const step = dt => {
    sw += dt * 5; const i = Math.round(6 + 6 * Math.sin(sw)); seen[i] = dist(c.x, c.y, c.a + A(i)); for (const j of [i - 1, i + 1]) if (seen[j] !== undefined) seen[j] = dist(c.x, c.y, c.a + A(j)); const front = Math.min(...seen.slice(4, 9)); let l, r;
    if (back > 0) { back -= dt; l = -52 + turn * 34; r = -52 - turn * 34; say = 'Too close: backing up'; }
    else if (front < 34) { back = .8; const L = seen.slice(0, 6).reduce((a, b) => a + b), R = seen.slice(7).reduce((a, b) => a + b); turn = L > R ? 1 : -1; l = r = 0; }
    else { let best = 6, sc = -1; for (let k = 0; k < 13; k++) { const near = Math.min(seen[k], seen[k - 1] ?? 220, seen[k + 1] ?? 220), v = near - Math.abs(k - 6) * 9; if (v > sc) { sc = v; best = k; } } const w = A(best) * (front < 110 ? 2.4 : 1.2), v = clamp(front * .9, 34, 105); l = v - w * 24; r = v + w * 24; say = front > 150 && best === 6 ? 'Clear ahead: going straight' : best < 6 ? 'More room on the left: turning left' : best > 6 ? 'More room on the right: turning right' : 'Slowing down'; }
    c.l += (l - c.l) * Math.min(1, dt * 8); c.r += (r - c.r) * Math.min(1, dt * 8); const v = (c.l + c.r) / 2, x = c.x + v * Math.cos(c.a) * dt, y = c.y + v * Math.sin(c.a) * dt; c.a += (c.r - c.l) / 34 * dt; if (!hit(x, y, 13)) { c.x = x; c.y = y; } else if (back <= 0) { back = .8; turn = Math.random() < .5 ? 1 : -1; } else c.a += turn * -1.6 * dt; if (!trail.length || Math.hypot(trail.at(-1)[0] - c.x, trail.at(-1)[1] - c.y) > 7) { trail.push([c.x, c.y]); if (trail.length > 150) trail.shift(); }
  };
  const b = board(cv, W, H, (g, dt) => {
    for (let d = dt; d > 0; d -= .02) step(Math.min(d, .02)); g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, 20); g.fillStyle = 'rgba(10,20,26,.35)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.stroke();
    g.lineCap = 'round'; trail.forEach((p, i) => { g.fillStyle = `rgba(255,176,87,${i / trail.length * .6})`; g.beginPath(); g.arc(p[0], p[1], 3, 0, TAU); g.fill(); }); rocks.forEach(r => { g.beginPath(); g.arc(r[0], r[1], r[2], 0, TAU); g.fillStyle = 'rgba(255,255,255,.17)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.stroke(); });
    g.beginPath(); g.moveTo(c.x, c.y); seen.forEach((d, i) => { const a = c.a + A(i); g.lineTo(c.x + d * Math.cos(a), c.y + d * Math.sin(a)); }); g.closePath(); g.fillStyle = 'rgba(143,208,214,.15)'; g.fill(); const i = Math.round(6 + 6 * Math.sin(sw)), a = c.a + A(i); g.strokeStyle = ICE; g.lineWidth = 2.5; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + seen[i] * Math.cos(a), c.y + seen[i] * Math.sin(a)); g.stroke();
    g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.fillStyle = '#12181c'; for (const [x, y] of [[-11, -15], [11, -15], [-11, 15], [11, 15]]) { g.beginPath(); g.roundRect(x - 6, y - 3.5, 12, 7, 2); g.fill(); } g.fillStyle = '#4f9a6d'; g.beginPath(); g.roundRect(-18, -12, 36, 24, 5); g.fill(); g.fillStyle = '#f4f6f7'; g.beginPath(); g.roundRect(-12, -6, 13, 12, 2); g.fill(); g.translate(13, 0); g.rotate(A(i)); g.fillStyle = '#3b6fb4'; g.beginPath(); g.roundRect(-3, -9, 7, 18, 2); g.fill(); g.restore();
  });
  cv.addEventListener('click', e => { const [x, y] = b.at(e), k = rocks.findIndex(r => Math.hypot(r[0] - x, r[1] - y) < r[2]); if (k >= 0) rocks.splice(k, 1); else if (Math.hypot(c.x - x, c.y - y) > 62) rocks.push([x, y, 32]); if (calm) b.frame(0); }); clear.addEventListener('click', () => { rocks = START.map(r => [...r]); c = { x: 70, y: 220, a: 0, l: 0, r: 0 }; trail = []; if (calm) b.frame(0); });
  let was = ''; setInterval(() => { if (say !== was) out.textContent = was = say; }, 350); root._car = { step, get c() { return c; }, hit: () => hit(c.x, c.y, 11) };
}
const KIND = { skills, flow, rotor, car }; document.querySelectorAll('[data-play-kind]').forEach(el => { try { KIND[el.dataset.playKind](el); el.classList.add('ready'); } catch (e) { console.warn('demo unavailable', e); } });
