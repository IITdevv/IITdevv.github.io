// Live 3D scenes, driven by the project simulations (not canned animations).
//   platform  runs the reduced rolling model with the project's LQR + Kalman filter + feedforward, live
//   sphere    replays data exported from the MATLAB rolling-hopping simulator
//   drone     replays data from the Crazyflie tracking simulation, with and without integral action
import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const BALL = 0xf3a23b, TEAL = 0x17877f, STEEL = 0xc9d3d8, DARK = 0x22323d;
const BASE = new URL('../data/', import.meta.url);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// simulation frame (x along track, y sideways, z up) to three.js (y up)
const V = (x, y, z) => new THREE.Vector3(x, z, -y);
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .45, metalness: .15, ...o });
const metal = (color = STEEL, r = .28) => mat(color, { metalness: .85, roughness: r });

function mesh(geo, material, pos, parent, cast = true) {
  const m = new THREE.Mesh(geo, material);
  if (pos) m.position.copy(pos);
  m.castShadow = cast; m.receiveShadow = true;
  parent.add(m); return m;
}
const box = (sx, sy, sz) => new THREE.BoxGeometry(sx, sz, sy);          // sizes given in simulation axes
function rod(r, material, parent) {
  const m = mesh(new THREE.CylinderGeometry(r, r, 1, 18), material, null, parent);
  m.between = (a, b) => { m.position.copy(a).add(b).multiplyScalar(.5); m.scale.y = a.distanceTo(b); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return m; };
  return m;
}

// A path drawn as a thin tube that can be revealed up to any sample.
function ribbon(points, radius, colorAt, parent, opacity = 1) {
  const keep = [], upto = []; points.forEach(p => { if (!keep.length || keep[keep.length - 1].distanceTo(p) > .03) keep.push(p); upto.push(keep.length - 1); });
  const n = keep.length - 1, C = new THREE.Curve(); C.getPoint = t => { const f = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(f); return keep[i].clone().lerp(keep[i + 1], f - i); }; C.getPointAt = C.getPoint; C.getTangentAt = t => C.getTangent(t);
  const g = new THREE.TubeGeometry(C, n, radius, 8), col = new Float32Array((n + 1) * 9 * 3); let j = 0, src = 0;
  for (let i = 0; i <= n; i++) { while (upto[src] < i) src++; const c = colorAt(src); for (let k = 0; k < 9; k++) { col[j++] = c.r; col[j++] = c.g; col[j++] = c.b; } }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); parent.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: opacity < 1, opacity })));
  return (from, to) => { const a = upto[Math.max(0, from)], b = upto[Math.min(points.length - 1, to)]; g.setDrawRange(a * 48, Math.max(0, b - a) * 48); };
}

/* ------------------------------------------------------------------ moving ball-balancing platform */
class PlatformSim {
  constructor() {
    this.C = { g: 9.81, gamma: 5 / 7, tau: .04, rate: 8, tilt: .2618, Ts: .02, amax: 2, jmax: 20, kx: 3.068585822391725, kv: 1.1191487143791599, kp: .386565262385225, kvel: 4.699324478489761, noise: .001 };
    Object.assign(this, { x: 0, y: 0, vx: 0, vy: 0, a: 0, b: 0, ac: 0, vc: 0, xc: 0, t: 0, acc: 0, est: null, u: [0, 0], lastAc: 0, seed: 90210 });
  }
  rand() { let s = this.seed; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.seed = s; return (s >>> 0) / 4294967296; }
  noise() { return this.C.noise * Math.sqrt(-2 * Math.log(Math.max(1e-9, this.rand()))) * Math.cos(2 * Math.PI * this.rand()); }
  plan(time) {
    const t = time % 6.8; let x = 0;
    for (const [t0, from, to] of [[0, 0, .14], [1.65, .14, 0], [3.4, 0, -.14], [5.05, -.14, 0]]) {
      if (t < t0) break; const T = 1.4, d = to - from, u = (t - t0) / T;
      if (u < 1) return [from + d * (10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5), d * (30 * u * u - 60 * u ** 3 + 30 * u ** 4) / T, d * (60 * u - 180 * u * u + 120 * u ** 3) / (T * T)];
      x = to;
    }
    return [x, 0, 0];
  }
  control() {
    const C = this.C, m = [this.x + this.noise(), this.y + this.noise()], k = C.gamma * C.g, T = C.Ts;
    if (!this.est) this.est = [m[0], m[1], 0, 0];
    else {
      const e = this.est, xp = e[0] + T * e[2] + .5 * k * T * T * this.u[0] - .5 * C.gamma * this.lastAc * T * T, yp = e[1] + T * e[3] + .5 * k * T * T * this.u[1];
      const vx = e[2] + k * T * this.u[0] - C.gamma * this.lastAc * T, vy = e[3] + k * T * this.u[1];
      this.est = [xp + C.kp * (m[0] - xp), yp + C.kp * (m[1] - yp), vx + C.kvel * (m[0] - xp), vy + C.kvel * (m[1] - yp)];
    }
    const c = v => Math.max(-C.tilt, Math.min(C.tilt, v));
    this.u = [c(-(C.kx * this.est[0] + C.kv * this.est[2]) + Math.atan(this.ac / C.g)), c(-(C.kx * this.est[1] + C.kv * this.est[3]))];
    this.lastAc = this.ac;
  }
  step(h) {
    const C = this.C, [px, pv, pa] = this.plan(this.t), want = Math.max(-C.amax, Math.min(C.amax, pa + 8 * (pv - this.vc) + 16 * (px - this.xc)));
    const old = this.ac; this.ac += Math.max(-C.jmax * h, Math.min(C.jmax * h, want - this.ac));
    this.xc += this.vc * h + (2 * old + this.ac) * h * h / 6; this.vc += (old + this.ac) * h / 2;
    this.acc += h; if (this.acc >= C.Ts - 1e-9) { this.acc -= C.Ts; this.control(); }
    const r = (th, c) => Math.max(-C.rate, Math.min(C.rate, (c - th) / C.tau));
    this.a += h * r(this.a, this.u[0]); this.b += h * r(this.b, this.u[1]);
    const ax = C.gamma * (C.g * Math.sin(this.a) - this.ac * Math.cos(this.a)), ay = C.gamma * (C.g * Math.cos(this.a) * Math.sin(this.b) + this.ac * Math.sin(this.a) * Math.sin(this.b));
    this.vx += h * ax; this.vy += h * ay; this.x += h * this.vx; this.y += h * this.vy; this.t += h;
    const R = .0875; if (Math.abs(this.x) > R || Math.abs(this.y) > R) { this.x = Math.max(-R, Math.min(R, this.x)); this.y = Math.max(-R, Math.min(R, this.y)); this.vx *= -.3; this.vy *= -.3; }
  }
}
// Plate rotation used by the project model: tilt b about x, then a about y.
const rot = (a, b, v) => { const [x, y, z] = v, y1 = Math.cos(b) * y + Math.sin(b) * z, z1 = -Math.sin(b) * y + Math.cos(b) * z; return [Math.cos(a) * x + Math.sin(a) * z1, y1, -Math.sin(a) * x + Math.cos(a) * z1]; };

function platform(scene) {
  // Units: 1 = 100 mm. Geometry from the prototype layout: 200 mm plate, pivot 120 mm above the carriage,
  // servo shafts at 45 mm and 40 mm up, 40 mm horns, 80 mm push-rods to joints 85 mm from the centre.
  const sim = new PlatformSim(), root = new THREE.Group(); scene.add(root);
  const alu = mat(0x8f9ea6, { metalness: .6, roughness: .4 }), black = mat(0x18222a, { roughness: .6 }), zb = -.62;
  mesh(box(7.6, 1.7, .14), mat(0x30434f, { metalness: .5 }), V(0, 0, zb - .2), root);
  for (const y of [-.62, .62]) { const r = rod(.065, metal(), root); r.between(V(-3.65, y, zb + .17), V(3.65, y, zb + .17)); }
  for (const x of [-3.62, 3.62]) mesh(box(.28, 1.7, .5), alu, V(x, 0, zb + .12), root);
  const belt = mesh(box(6.9, .12, .035), black, V(0, 0, zb + .2), root), teeth = new THREE.InstancedMesh(box(.05, .13, .03), mat(0x4b5f6a), 46);
  root.add(teeth);
  for (const x of [-3.42, 3.42]) { const p = mesh(new THREE.CylinderGeometry(.13, .13, .2, 24), metal(), V(x, 0, zb + .08), root); p.rotation.x = Math.PI / 2; }
  mesh(box(.5, .5, .5), black, V(3.42, 1.12, zb + .08), root);
  const cart = new THREE.Group(); root.add(cart);
  mesh(box(1.75, 1.6, .1), mat(TEAL, { metalness: .35, roughness: .38 }), V(0, 0, -.06), cart);
  for (const x of [-.55, .55]) for (const y of [-.62, .62]) { const b = mesh(new THREE.CylinderGeometry(.15, .15, .44, 22), metal(0xaab7be), V(x, y, zb + .17), cart); b.rotation.z = Math.PI / 2; mesh(box(.36, .3, .28), alu, V(x, y, -.25), cart); }
  // servos (40 x 20 x 38 mm), output shafts on the pivot axes
  const servoMat = mat(0x24333e, { roughness: .5 }), hornMat = metal(0xe8eef0, .3), pink = mat(BALL, { roughness: .4 });
  mesh(box(.4, .2, .4), servoMat, V(.37, -.22, .36), cart); mesh(box(.4, .2, .03), alu, V(.37, -.22, .17), cart);
  mesh(box(.2, .4, .4), servoMat, V(-.22, .37, .36), cart); mesh(box(.2, .4, .03), alu, V(-.22, .37, .17), cart);
  mesh(box(.3, .16, .3), alu, V(.37, -.22, .07), cart); mesh(box(.16, .3, .3), alu, V(-.22, .37, .07), cart);
  const s1 = rod(.05, hornMat, cart); s1.between(V(.45, -.13, .4), V(.45, .04, .4)); const s2 = rod(.05, hornMat, cart); s2.between(V(-.13, .45, .4), V(.04, .45, .4));
  const h1 = rod(.035, hornMat, cart), h2 = rod(.035, hornMat, cart), r1 = rod(.026, metal(0xdfe7ea, .25), cart), r2 = rod(.026, metal(0xdfe7ea, .25), cart);
  const joints = [0, 1, 2, 3].map(() => mesh(new THREE.SphereGeometry(.045, 18, 14), pink, null, cart));
  const post = rod(.055, metal(), cart); post.between(V(0, 0, 0), V(0, 0, 1.13)); mesh(new THREE.CylinderGeometry(.17, .2, .06, 28), alu, V(0, 0, .02), cart);
  mesh(new THREE.SphereGeometry(.075, 20, 16), metal(0xeef3f4, .2), V(0, 0, 1.2), cart);
  const plate = new THREE.Group(); cart.add(plate); plate.matrixAutoUpdate = false;
  const acrylic = new THREE.MeshPhysicalMaterial({ color: 0x9fd6e2, transparent: true, opacity: .42, roughness: .08, metalness: 0, clearcoat: 1, side: THREE.DoubleSide });
  mesh(box(2, 2, .05), acrylic, V(0, 0, .085), plate, true);
  const rim = mat(0xeaf6f8, { roughness: .25 });
  for (const s of [-1, 1]) { mesh(box(2.04, .035, .09), rim, V(0, s * 1.01, .1), plate); mesh(box(.035, 2.04, .09), rim, V(s * 1.01, 0, .1), plate); }
  mesh(box(.1, .1, .08), alu, V(.85, 0, .03), plate); mesh(box(.1, .1, .08), alu, V(0, .85, .03), plate); mesh(box(.3, .3, .03), alu, V(0, 0, .05), plate);
  const ring = mesh(new THREE.RingGeometry(.1, .115, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .65, side: THREE.DoubleSide }), V(0, 0, .1125), plate, false); ring.rotation.x = -Math.PI / 2;
  const ball = mesh(new THREE.SphereGeometry(.125, 40, 30), mat(BALL, { metalness: .35, roughness: .22 }), null, plate);
  const hornAngle = tip => { // horn angle that keeps the push-rod at 80 mm (bisection on the closure equation)
    const f = p => Math.hypot(tip[0] - (.45 + .4 * Math.cos(p)), tip[1], tip[2] - (.4 + .4 * Math.sin(p))) - .8; let lo = -1.1, hi = 1.1; const s = Math.sign(f(lo));
    for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === s) lo = m; else hi = m; } return (lo + hi) / 2; };
  const M = new THREE.Matrix4(), tm = new THREE.Matrix4();
  const pose = () => {
    cart.position.x = sim.xc * 10;
    const R = v => rot(sim.a, sim.b, v), ex = V(...R([1, 0, 0])), ez = V(...R([0, 0, 1])), ey = V(...R([0, -1, 0]));
    M.makeBasis(ex, ez, ey).setPosition(0, 1.2, 0); plate.matrix.copy(M); plate.matrixWorldNeedsUpdate = true;
    ball.position.copy(V(sim.x * 10, sim.y * 10, .235)); ball.rotation.set(sim.y / .0125, 0, -sim.x / .0125);
    const t1 = R([.85, 0, 0]), t2 = R([0, .85, 0]); t1[2] += 1.2; t2[2] += 1.2;
    const p1 = hornAngle([t1[0], t1[1], t1[2]]), p2 = hornAngle([t2[1], t2[0], t2[2]]);
    const e1 = V(.45 + .4 * Math.cos(p1), 0, .4 + .4 * Math.sin(p1)), e2 = V(0, .45 + .4 * Math.cos(p2), .4 + .4 * Math.sin(p2));
    h1.between(V(.45, 0, .4), e1); h2.between(V(0, .45, .4), e2); r1.between(e1, V(...t1)); r2.between(e2, V(...t2));
    joints[0].position.copy(e1); joints[1].position.copy(e2); joints[2].position.copy(V(...t1)); joints[3].position.copy(V(...t2));
    const sh = ((sim.xc * 10) % .15 + .15) % .15; for (let i = 0; i < 46; i++) { tm.makeTranslation(-3.4 + i * .15 + sh, zb + .225, 0); teeth.setMatrixAt(i, tm); } teeth.instanceMatrix.needsUpdate = true;
  };
  for (let i = 0; i < 180; i++) sim.step(1 / 240);
  pose();
  return { target: new THREE.Vector3(0, .3, 0), camera: new THREE.Vector3(5.6, 3.5, 5.2), size: 6.5, height: 3.7, ground: zb - .28,
    update(dt) { for (let r = dt; r > 0; r -= 1 / 240) sim.step(Math.min(1 / 240, r)); pose(); },
    nudge() { const s = Math.random() * 2 * Math.PI; sim.vx += .2 * Math.cos(s); sim.vy += .2 * Math.sin(s); },
    readout: () => `ball ${(Math.hypot(sim.x, sim.y) * 1000).toFixed(0)} mm from center` };
}

/* ------------------------------------------------------------------ rolling-hopping spherical robot */
async function sphere(scene) {
  const d = await (await fetch(new URL('sphere.json', BASE))).json(), R = .75, S = 10, root = new THREE.Group(); scene.add(root);
  // terrain ribbon from the simulated course
  const w = 1.5, pos = [], idx = [], col = [], n = d.tx.length, c1 = new THREE.Color(0x35505e), c2 = new THREE.Color(0x6f93a0);
  for (let i = 0; i < n; i++) { const X = d.tx[i] * S, H = d.th[i] * S, c = c1.clone().lerp(c2, Math.min(1, d.th[i] / .1)); for (const [y, z] of [[H, -w], [H, w], [H, w], [-.7, w]]) { pos.push(X, y, z); col.push(c.r, c.g, c.b); } if (i < n - 1) { const a = i * 4, b = a + 4; idx.push(a, a + 1, b, b, a + 1, b + 1, a + 2, a + 3, b + 2, b + 2, a + 3, b + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const ground = mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide }), null, root, false);
  const bot = new THREE.Group(), shell = new THREE.Group(); root.add(bot); bot.add(shell);
  mesh(new THREE.SphereGeometry(R, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0xbfe6ea, transparent: true, opacity: .26, roughness: .1, clearcoat: 1, depthWrite: false }), null, shell);
  for (const k of [0, 1, 2]) { const t = mesh(new THREE.TorusGeometry(R, .028, 10, 72), mat(k ? 0xdfeef0 : TEAL, { roughness: .3 }), null, shell); if (k) t.rotation.y = k * Math.PI / 3 + Math.PI / 6; }
  for (const k of [0, 1]) { const t = rod(.022, metal(), shell); const e = k ? [0, R * .97] : [R * .97, 0]; t.between(new THREE.Vector3(-e[0], -e[1], 0), new THREE.Vector3(e[0], e[1], 0)); }
  const mass = mesh(new THREE.SphereGeometry(.17, 28, 20), mat(BALL, { metalness: .4, roughness: .25 }), null, bot);
  const N = d.x.length, ca = new THREE.Color(BALL), cb = new THREE.Color(0x7fd0cb);
  const trail = ribbon(d.x.map((x, i) => new THREE.Vector3(x * S, d.z[i] * S, 0)), .032, i => d.mode[i] ? ca : cb, root);
  const dt = d.t[1] - d.t[0], T = d.t[N - 1]; let t = 2.2;
  const api = { target: new THREE.Vector3(0, .9, 0), camera: new THREE.Vector3(3.2, 3.4, 7.4), size: 11.5, height: 5.4, ground: -.7, sun: bot,
    update(h) { t += h; if (t > T) t = 0; const f = t / dt, i = Math.min(N - 2, Math.floor(f)), k = f - i, L = q => q[i] + (q[i + 1] - q[i]) * k, X = L(d.x) * S;
      bot.position.set(X, L(d.z) * S, 0); shell.rotation.z = -X / R; mass.position.set(L(d.u) * S, L(d.v) * S, 0); mass.position.clampLength(0, R - .18); trail(i - 190, i); api.follow = X; api.air = d.mode[i]; },
    readout: () => `${api.air ? 'hopping' : 'rolling'} · ${(api.follow / S).toFixed(1)} m travelled` };
  api.update(0); return api;
}

/* ------------------------------------------------------------------ Crazyflie tracking */
async function drone(scene) {
  const d = await (await fetch(new URL('drone.json', BASE))).json(), S = 22, root = new THREE.Group(); root.position.set(-1.1, 1.1, -1.1); scene.add(root);   // 1 unit is about 45 mm
  const build = ghost => {
    const g = new THREE.Group(), m = (c, o) => { const q = mat(ghost ? 0xf28b7a : c, o); if (ghost) { q.transparent = true; q.opacity = .42; q.depthWrite = false; } return q; };
    const A = .0325 * S, c = !ghost; g.props = [];
    mesh(new THREE.BoxGeometry(.62, .05, .62), m(0x17242d), null, g, c); mesh(new THREE.BoxGeometry(.66, .16, .42), m(0xb9c5cb, { metalness: .5 }), new THREE.Vector3(0, .12, 0), g, c);
    mesh(new THREE.BoxGeometry(.3, .03, .3), m(TEAL), new THREE.Vector3(0, .215, 0), g, c);
    [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([x, z], i) => {
      const arm = rod(.045, m(0x17242d), g); arm.castShadow = c; arm.between(new THREE.Vector3(0, 0, 0), new THREE.Vector3(x * A, 0, z * A));
      mesh(new THREE.CylinderGeometry(.08, .08, .36, 18), m(0x93a3ab, { metalness: .7 }), new THREE.Vector3(x * A, .06, z * A), g, c);
      mesh(new THREE.CylinderGeometry(.5, .5, .008, 36), new THREE.MeshBasicMaterial({ color: ghost ? 0xf28b7a : i < 1 || i === 3 ? BALL : 0xdfeef0, transparent: true, opacity: ghost ? .16 : .24, depthWrite: false }), new THREE.Vector3(x * A, .26, z * A), g, false);
      const p = mesh(new THREE.BoxGeometry(.96, .02, .07), m(0x20303a), new THREE.Vector3(x * A, .26, z * A), g, c); p.dir = i % 2 ? 1 : -1; g.props.push(p);
    });
    root.add(g); return g;
  };
  const A = build(false), B = build(true), P = q => new THREE.Vector3(q[0] * S, q[2] * S, -q[1] * S);
  const tgt = new THREE.Group(); tgt.position.copy(P(d.target)); root.add(tgt);
  for (const k of [0, 1, 2]) { const r = mesh(new THREE.TorusGeometry(.2, .012, 8, 40), new THREE.MeshBasicMaterial({ color: BALL }), null, tgt, false); if (k === 1) r.rotation.x = Math.PI / 2; if (k === 2) r.rotation.y = Math.PI / 2; }
  const c1 = new THREE.Color(0x7fd0cb), c2 = new THREE.Color(0xf28b7a);
  const la = ribbon(d.with.map(P), .022, () => c1, root), lb = ribbon(d.without.map(P), .022, () => c2, root, .75);
  const push = new THREE.Group(); root.add(push); const shaft = rod(.035, new THREE.MeshBasicMaterial({ color: 0xf28b7a }), push); shaft.between(new THREE.Vector3(0, 1.6, 0), new THREE.Vector3(0, .85, 0)); const cone = mesh(new THREE.ConeGeometry(.12, .28, 20), new THREE.MeshBasicMaterial({ color: 0xf28b7a }), new THREE.Vector3(0, .72, 0), push, false); cone.rotation.x = Math.PI;
  const grid = new THREE.GridHelper(14, 28, 0x53707e, 0x2c4450); grid.position.y = -1.65; grid.material.transparent = true; grid.material.opacity = .7; root.add(grid);
  let t = .4; const N = d.with.length, T = (N - 1) * d.dt, E = new THREE.Euler(0, 0, 0, 'YXZ');
  const put = (g, q) => { g.position.copy(P(q)); g.rotation.copy(E.set(q[3], q[5], -q[4])); for (const p of g.props) p.rotation.y += p.dir * 1.1; };
  const api = { target: new THREE.Vector3(.5, 2.75, .3), camera: new THREE.Vector3(4.6, 4.2, 6.4), size: 5.2, height: 4.7, ground: -.56,
    update(h) { t += h; if (t > T + 1.2) t = 0; const i = Math.min(N - 1, Math.floor(t / d.dt)); B.visible = t >= d.force_at - 1; put(A, d.with[i]); put(B, d.without[i]); la(0, i); lb(0, B.visible ? i : 0); push.visible = t >= d.force_at; push.position.copy(A.position); api.i = i; },
    readout: () => { const e = q => Math.abs(d.target[2] - q[2]) * 1000; return t < d.force_at ? 'flying to the target' : `5% downward push · height error ${e(d.with[api.i]).toFixed(1)} mm, or ${e(d.without[api.i]).toFixed(0)} mm without integral action`; } };
  api.update(0); return api;
}

/* ------------------------------------------------------------------ mounting */
const KINDS = { platform, sphere, drone };
export async function mount(el) {
  const canvas = document.createElement('canvas'); let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { el.classList.add('no-3d'); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  const api = await KINDS[el.dataset.scene](scene);
  const sun = new THREE.DirectionalLight(0xfff3e2, 2.6); sun.position.set(-2.2, 8, 5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 5, bottom: -5, near: 1, far: 22 }); scene.add(sun, sun.target, new THREE.HemisphereLight(0xcfe9ef, 0x2b4350, 1.1));
  if (el.dataset.scene === 'platform') { const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .3 })); f.rotation.x = -Math.PI / 2; f.position.y = api.ground; f.receiveShadow = true; scene.add(f); }
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 120), ctl = new OrbitControls(cam, canvas); ctl.enableZoom = false; ctl.enablePan = false; ctl.enableDamping = true; ctl.minPolarAngle = .35; ctl.maxPolarAngle = 1.5; ctl.target.copy(api.target);
  canvas.style.touchAction = 'pan-y';                      // vertical swipes still scroll the page
  canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', el.dataset.label || ''); el.prepend(canvas);
  const dir = api.camera.clone().sub(api.target).normalize();
  const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; const side = +getComputedStyle(el).getPropertyValue('--shift') || 0, t = Math.tan(cam.fov * Math.PI / 360), dist = Math.max(api.height / 2 / t, api.size / 2 / (t * cam.aspect * (1 - side)));
    const cur = cam.position.clone().sub(ctl.target); cam.position.copy(ctl.target).add((fit.done ? cur.normalize() : dir).clone().multiplyScalar(dist * 1.06)); cam.setViewOffset(w, h, -side * w / 2, 0, w, h); cam.updateProjectionMatrix(); fit.done = true; };
  new ResizeObserver(fit).observe(canvas); fit();
  const out = el.querySelector('[data-readout]'); let last = 0, on = false, f0 = null, tick = 0, play = !reduced;
  const draw = dt => { if (dt) api.update(dt); if (api.follow !== undefined) { const dx = api.follow - (f0 ?? 0); f0 = api.follow; ctl.target.x += dx; cam.position.x += dx; sun.position.x = api.follow - 2.2; sun.target.position.x = api.follow; } ctl.update(); renderer.render(scene, cam); if (out && tick++ % 6 === 0) out.textContent = api.readout(); };
  const loop = now => { if (!on) return; const dt = Math.min(.05, (now - last) / 1000); last = now; draw(play ? dt : 0); requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); } else if (!e.isIntersecting) on = false; }, { rootMargin: '80px' }).observe(el);
  draw(0); el.classList.add('ready');
  const pb = el.querySelector('[data-play]'); if (pb) { const s = () => { pb.textContent = play ? 'Pause' : 'Play'; }; s(); pb.addEventListener('click', () => { play = !play; s(); }); }
  el.querySelector('[data-nudge]')?.addEventListener('click', () => { api.nudge?.(); play = true; if (pb) pb.textContent = 'Pause'; });
  el._scene = { draw, api, renderer, cam }; return el._scene;
}
