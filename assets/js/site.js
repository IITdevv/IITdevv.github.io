// Loads a 3D scene only when it is about to be seen, and plays the short clips only while on screen.
const stages = document.querySelectorAll('[data-scene]');
if (stages.length) {
  let lib; const io = new IntersectionObserver(es => es.forEach(async e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    try { lib ??= import('./scenes.js'); await (await lib).mount(e.target); } catch (err) { console.warn('3D view unavailable', err); e.target.classList.add('no-3d'); }
  }), { rootMargin: '300px' });
  stages.forEach(s => io.observe(s));
}
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const vids = document.querySelectorAll('video[data-loop]');
if (calm) vids.forEach(v => { if (v.closest('.pic')) v.remove(); else v.controls = true; });
else { const vo = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().then(() => e.target.classList.add('on')).catch(() => { if (!e.target.closest('.pic')) e.target.controls = true; }) : e.target.pause()), { threshold: .35 }); vids.forEach(v => vo.observe(v)); }

// Click or press Enter on a figure to see it large.
const figs = document.querySelectorAll('.step .fig img, .plot img');
if (figs.length) {
  const d = document.createElement('dialog'); d.className = 'zoom'; d.innerHTML = '<img alt=""><p></p><button class="btn" type="button">Close</button>'; document.body.append(d);
  const open = i => { d.querySelector('img').src = i.src; d.querySelector('img').alt = i.alt; d.querySelector('p').textContent = i.alt; d.showModal(); };
  d.addEventListener('click', e => { if (e.target !== d.querySelector('img')) d.close(); });
  figs.forEach(i => { i.dataset.zoom = ''; i.tabIndex = 0; i.setAttribute('role', 'button'); i.setAttribute('aria-label', 'Enlarge: ' + i.alt); i.addEventListener('click', () => open(i)); i.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } }); });
}

// Servo dial in the header: one half turn from the top of the page to the bottom.
const dial = () => { const h = document.documentElement, m = h.scrollHeight - innerHeight; h.style.setProperty('--turn', m > 0 ? Math.min(1, scrollY / m).toFixed(4) : 0); };
addEventListener('scroll', dial, { passive: true }); addEventListener('resize', dial); dial();
const bench = document.getElementById('bench');
if (bench) import('./bench.js').then(m => m.mountBench(bench, JSON.parse(document.getElementById('bench-data').textContent))).catch(e => { console.warn('3D bench unavailable', e); bench.classList.add('flat'); });

// Soft light on glass cards under the cursor.
document.addEventListener('pointermove', e => { const c = e.target.closest?.('.card,.step,.pane'); if (c) { const b = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - b.left + 'px'); c.style.setProperty('--my', e.clientY - b.top + 'px'); } }, { passive: true });

// The menu shows which section you are in.
const spots = [...document.querySelectorAll('.bar nav a')].map(a => [a, a.hash && a.pathname === location.pathname ? document.querySelector(a.hash) : null]).filter(x => x[1]);
if (spots.length > 1) { const where = () => { let cur = null; for (const [a, s] of spots) if (s.getBoundingClientRect().top < innerHeight * .45) cur = a; if (innerHeight + scrollY > document.documentElement.scrollHeight - 40) cur = spots.at(-1)[0]; spots.forEach(([a]) => a === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }; addEventListener('scroll', where, { passive: true }); where(); }
