// The Workbench: a robot arm on a rail that follows the visitor's cursor and hands out models of every project.
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const AMBER = 0xf0962e, INK = 0x1c2a34, TEAL = 0x3d7f7e, WHITE = 0xf3f6f7;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI;
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .22, metalness: .02, clearcoat: 1, clearcoatRoughness: .06, ...o });
const glass = (color, opacity = .5, o = {}) => new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity, roughness: .04, metalness: 0, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.5, depthWrite: false, ...o });
const steel = mat(0xd3dbde, { metalness: .9, roughness: .24, clearcoat: 0 }), brass = mat(0xd8a648, { metalness: .9, roughness: .3, clearcoat: 0 }), dark = mat(INK, { roughness: .5 }), black = mat(0x1b1e21, { roughness: .75, clearcoat: 0 }), white = mat(WHITE), amber = mat(AMBER, { roughness: .3, clearcoat: .8 }), teal = mat(TEAL);
const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const cyl = (r, h, r2 = r, n = 40) => new THREE.CylinderGeometry(r2, r, h, n), ball = r => new THREE.SphereGeometry(r, 40, 28), tor = (r, t, a = 2 * PI) => new THREE.TorusGeometry(r, t, 14, 72, a);
const bar = (p, a, b, r, m) => { const o = add(p, cyl(r, a.distanceTo(b), r, 16), m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize()); return o; };
const wire = (p, pts, r, m) => add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => V(...a))), 40, r, 8), m);
// rounded slab: w along x, h along y, d along z
const round = (w, h, d, r = .04) => { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, 1.5 * PI); s.absarc(x, -y, r, 1.5 * PI, 2 * PI); const b = Math.min(.025, d / 4), g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b * .8, bevelThickness: b, bevelSegments: 3, curveSegments: 14 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };
const slab = (w, h, d, r) => { const g = round(w, d, h, r); g.rotateX(PI / 2); return g; };       // rounded when seen from above
const onX = (o) => { o.rotation.z = PI / 2; return o; }, onZ = (o) => { o.rotation.x = PI / 2; return o; };

/* ---------- models: origin on the bench, returns the height where the arm holds them */
export const MINI = {
  'moving-ball-balancer'(g) {
    add(g, slab(1.42, .05, .74, .06), dark, 0, .025); for (const z of [-.25, .25]) bar(g, V(-.64, .13, z), V(.64, .13, z), .032, steel); for (const x of [-.65, .65]) add(g, round(.08, .17, .7, .02), mat(0x8c9ba2, { metalness: .6 }), x, .12);
    for (let i = 0; i < 22; i++) add(g, new THREE.BoxGeometry(.025, .012, .08), black, -.58 + i * .055, .06);
    const c = new THREE.Group(); g.add(c); add(c, slab(.5, .07, .62, .05), glass(0x3d7f7e, .78), 0, .2); for (const x of [-.15, .15]) for (const z of [-.25, .25]) onZ(onX(add(c, cyl(.055, .14), steel, x, .13, z))).rotation.set(0, 0, PI / 2);
    for (const [x, z] of [[.13, .02], [-.06, .16]]) add(c, round(.13, .15, .1, .015), black, x, .3, z); add(c, cyl(.08, .03), steel, 0, .25); bar(c, V(0, .2, 0), V(0, .56, 0), .03, steel); bar(c, V(.2, .31, .06), V(.33, .57, .06), .013, steel); bar(c, V(-.06, .31, .23), V(-.06, .57, .34), .013, steel);
    const t = new THREE.Group(); t.position.y = .59; c.add(t); add(t, slab(.9, .03, .9, .05), mat(0x8fdbe6, { transparent: true, opacity: .55, roughness: .06, clearcoat: 1 })); for (const s of [-1, 1]) { add(t, round(.96, .07, .035, .015), white, 0, .02, s * .46); add(t, round(.035, .07, .96, .015), white, s * .46, .02); } const ring = add(t, tor(.1, .007), white, 0, .02); ring.rotation.x = PI / 2; const b = add(t, ball(.105), amber, 0, .12);
    g.live = k => { c.position.x = .2 * Math.sin(k * 1.5); t.rotation.z = -.16 * Math.sin(k * 1.5); t.rotation.x = .05 * Math.sin(k * 2.2); b.position.x = .07 * Math.sin(k * 1.5 + .9); }; return .84;
  },
  'soft-gripper'(g) {
    const m = mat(0xeef3f4, { roughness: .28, transparent: true, opacity: .9 }), F = []; add(g, slab(.9, .05, .9, .42), dark, 0, .025); add(g, cyl(.3, .22, .27, 6), m, 0, .17); add(g, round(.2, .1, .13, .02), mat(0x3b6fb4), 0, .31); add(g, cyl(.05, .05), white, .04, .38); add(g, round(.16, .02, .04, .01), white, .04, .41);
    for (let i = 0; i < 3; i++) { const a = new THREE.Group(); a.rotation.y = i * 2.0944 + .52; g.add(a); let p = a; const q = []; for (let k = 0; k < 5; k++) { const j = new THREE.Group(), w = .2 - k * .012; j.position.set(k ? .165 : .26, k ? 0 : .2, 0); p.add(j); add(j, round(.145, .13, w, .045), m, .085); add(j, round(.05, .07, w * .7, .02), mat(0xcfd9dc), 0); if (k) bar(j, V(-.02, .075, 0), V(.16, .075, 0), .009, black); q.push(j); p = j; } F.push(q); }
    wire(g, [[.1, .3, -.1], [.4, .28, -.34], [.62, .06, -.5], [.8, .03, -.42]], .013, mat(0xd2452f)); wire(g, [[.12, .3, -.06], [.44, .26, -.3], [.66, .06, -.44], [.84, .03, -.36]], .013, mat(0xe0872a));
    g.live = k => { const c = .2 + .13 * Math.sin(k * 1.6); F.forEach(q => q.forEach((j, n) => { j.rotation.z = n ? c : .62 + c * .5; })); }; g.live(0); return 1.0;
  },
  'autonomous-car'(g) {
    const G = glass(0x35805c, .84, { depthWrite: true }), Y = mat(0xd9ad3c), B = mat(0x34619a), eye = new THREE.Group(), wh = [];
    add(g, slab(1.05, .06, .66, .05), G, 0, .44); for (const z of [-.33, .33]) add(g, round(1.05, .1, .04, .02), G, 0, .41, z); add(g, round(.04, .1, .66, .02), G, .53, .41);
    for (const s of [-1, 1]) for (const x of [-.4, .4]) { const l = add(g, round(.13, .34, .045, .03), G, x, .28, s * .39); l.rotation.x = -s * .32; const w = new THREE.Group(); w.position.set(x, .175, s * .5); g.add(w); onZ(add(w, cyl(.175, .075), black)); onZ(add(w, cyl(.115, .085), mat(0xb9c1c4))); for (let i = 0; i < 5; i++) { const p = add(w, new THREE.BoxGeometry(.03, .2, .09), steel); p.rotation.z = i * PI / 5; } onZ(add(w, cyl(.028, .1), Y)); wh.push(w); if (x > 0) add(g, round(.34, .15, .13, .03), Y, .33, .2, s * .37); }
    add(g, slab(.42, .05, .36, .02), white, -.25, .5); add(g, slab(.3, .03, .22, .01), mat(0x2b7a5a), -.25, .54); add(g, round(.08, .04, .06, .01), black, -.22, .57); add(g, slab(.2, .04, .24, .01), mat(0xb4564a), .06, .49, -.14); add(g, round(.09, .1, .07, .01), black, .06, .55, -.16); add(g, round(.17, .16, .12, .015), B, .36, .55); add(g, cyl(.05, .04), white, .36, .65);
    eye.position.set(.36, .68, 0); g.add(eye); add(eye, round(.035, .2, .5, .02), mat(0x3b6fb4), 0, .1); for (const z of [-.13, .13]) { onX(add(eye, cyl(.092, .12), steel, .07, .1, z)); onX(add(eye, cyl(.072, .13), black, .07, .1, z)); }
    for (const [a, b, c, h] of [[-.32, .1, 0xd2452f, .9], [-.22, .04, 0xf0b429, .98], [-.14, -.04, 0x2f6fd0, 1.02], [-.3, -.1, 0x7a3fa0, .86]]) wire(g, [[a, .55, b], [a + .16, h, b * 1.6], [a + .42, h - .08, b * 1.2], [.33, .78, b * .4]], .011, mat(c));
    g.live = k => { eye.rotation.y = .8 * Math.sin(k * 2.1); wh.forEach(w => { w.rotation.z = -k * 1.2; }); }; return .92;
  },
  'spherical-robot'(g) {
    const s = new THREE.Group(); s.position.y = .56; g.add(s); const base = add(g, tor(.2, .045), dark, 0, .05); base.rotation.x = PI / 2; const c = add(s, ball(.52), new THREE.MeshPhysicalMaterial({ color: 0xd2f1f3, transparent: true, opacity: .2, roughness: .02, clearcoat: 1, depthWrite: false })); c.castShadow = false;
    for (const k of [0, 1, 2, 3]) { const t = add(s, tor(.52, .02), k % 2 ? white : teal); t.rotation.y = k * PI / 4; } const eq = add(s, tor(.52, .026), teal); eq.rotation.x = PI / 2; for (const y of [-1, 1]) add(s, cyl(.09, .04), dark, 0, y * .52); onX(bar(s, V(-.46, 0, 0), V(.46, 0, 0), .013, steel)); bar(s, V(0, -.5, 0), V(0, .5, 0), .016, steel); const w = add(s, ball(.15), amber); const cl = add(s, tor(.152, .022), brass); cl.rotation.x = PI / 2;
    g.live = k => { s.rotation.z = -.35 * Math.sin(k); s.rotation.y = k * .6; w.position.set(.15 * Math.cos(k), -.1, 0); cl.position.copy(w.position); }; return 1.1;
  },
  'earth-air-heat-exchanger'(g) {
    const soil = glass(0x94745a, .6), grass = glass(0x6d8f62, .88), p = mat(0xe6edf0), zf = .3; add(g, round(1.25, .4, .34, .02), soil, 0, .2, -.26); add(g, round(1.25, .08, .62, .02), glass(0x86664b, .6), 0, .04, .2); for (const x of [-.6, .6]) add(g, round(.05, .4, .6, .02), soil, x, .2, .2); add(g, round(1.26, .06, .36, .02), grass, 0, .42, -.26); for (const x of [-.6, .6]) add(g, round(.06, .06, .6, .02), grass, x, .42, .2);
    const P = [[-.42, .74, -.2], [-.42, .5, -.1], [-.42, .22, .1], [-.36, .17, zf], [0, .17, zf], [.3, .17, zf], [.36, .22, .1], [.34, .5, -.1], [.34, .56, -.2]], C = new THREE.CatmullRomCurve3(P.map(a => V(...a)), false, 'catmullrom', .25); add(g, new THREE.TubeGeometry(C, 90, .062, 16), p); for (const u of [.4, .58]) { const r = add(g, tor(.064, .012), steel); r.position.copy(C.getPointAt(u)); r.rotation.y = PI / 2; }
    add(g, round(.5, .4, .38, .015), glass(0xf2f7f8, .8, { depthWrite: true }), .3, .66, -.27); add(g, round(.58, .05, .46, .02), mat(0xb9c6cc), .3, .88, -.27); add(g, round(.16, .16, .02, .01), mat(0x2b5b78, { roughness: .1, clearcoat: 1 }), .22, .68, -.075); add(g, round(.1, .22, .02, .01), mat(0x6b4a33), .43, .57, -.075);
    const f = mat(0x3f7f5d); onZ(add(g, cyl(.15, .13), f, -.42, .86, -.22)); onZ(add(g, cyl(.06, .15), black, -.42, .86, -.2)); add(g, round(.1, .2, .1, .02), f, -.42, .76, -.2); const D = []; for (let i = 0; i < 9; i++) { const o = add(g, ball(.027), new THREE.MeshBasicMaterial({ color: 0xffffff })); o.castShadow = false; D.push(o); }
    g.live = k => D.forEach((d, i) => { const u = (k * .16 + i / 9) % 1, q = C.getPointAt(u); d.position.set(q.x, q.y + .05, q.z + .06); d.material.color.setRGB(1 - .75 * u, .38 + .35 * u, .12 + .88 * u); }); return .93;
  },
  'bladed-disk'(g) {
    const st = new THREE.Group(), b = mat(0x7fa9c2, { metalness: .9, roughness: .16 }), b2 = mat(0x4f7d99, { metalness: .9, roughness: .2 }), r = new THREE.Group(); add(g, slab(.62, .06, .5, .08), dark, 0, .03); bar(g, V(0, .05, -.12), V(0, .5, -.1), .045, dark); st.position.set(0, .56, 0); st.rotation.x = -.72; g.add(st); st.add(r);
    onZ(add(r, cyl(.36, .09), b2)); onZ(add(r, cyl(.19, .16), b)); onZ(add(r, cyl(.1, .3), steel)); onZ(add(r, cyl(.055, .31), black)); add(r, tor(.36, .05), b); add(r, tor(.19, .02), steel, 0, 0, .08); for (let i = 0; i < 12; i++) onZ(add(r, cyl(.028, .1), black, .275 * Math.cos(i * PI / 6), .275 * Math.sin(i * PI / 6)));
    const s = new THREE.Shape(); s.moveTo(0, -.034); s.quadraticCurveTo(.13, -.05, .27, -.026); s.lineTo(.27, .026); s.quadraticCurveTo(.13, .05, 0, .034); const bg = new THREE.ExtrudeGeometry(s, { depth: .014, bevelSize: .005, bevelThickness: .005, bevelSegments: 1 }); for (let i = 0; i < 24; i++) { const a = new THREE.Group(); a.rotation.z = i * PI / 12; r.add(a); const w = add(a, bg, i % 2 ? b : mat(0xa9cbdd, { metalness: .9, roughness: .14 }), .38); w.rotation.x = .75; }
    g.live = k => { r.rotation.z = k * .9; }; return 1.02;
  },
  'crazyflie'(g) {
    const s = new THREE.Group(), P = []; s.position.y = .4; g.add(s); add(s, slab(.4, .035, .4, .06), black); add(s, slab(.36, .02, .36, .05), glass(0x37605f, .85), 0, .03); add(s, slab(.42, .11, .25, .03), mat(0xdfe7ea, { metalness: .35, roughness: .15 }), 0, .1); add(s, slab(.14, .012, .26, .01), amber, .05, .16); for (const x of [-.15, .15]) add(s, round(.03, .05, .3, .01), black, x, .05);
    for (const x of [-1, 1]) for (const z of [-1, 1]) { bar(s, V(x * .12, 0, z * .12), V(x * .42, 0, z * .42), .03, black); add(s, cyl(.065, .13), black, x * .42, .01, z * .42); add(s, cyl(.052, .17), steel, x * .42, .05, z * .42); const p = new THREE.Group(); p.position.set(x * .42, .16, z * .42); p.d = x * z; s.add(p); P.push(p); for (const e of [0, PI]) { const bl = add(p, slab(.26, .012, .055, .027), x > 0 ? amber : white, .13 * Math.cos(e)); bl.rotation.x = e ? -.2 : .2; } add(p, cyl(.026, .04), black); const d = add(s, cyl(.275, .003), new THREE.MeshBasicMaterial({ color: x > 0 ? 0xffb65c : 0xe6f4f6, transparent: true, opacity: .17, depthWrite: false }), x * .42, .165, z * .42); d.castShadow = d.receiveShadow = false; const l = add(s, ball(.022), new THREE.MeshBasicMaterial({ color: x > 0 ? 0x35e08a : 0xff4d4d }), x * .3, .035, z * .3); l.castShadow = false; }
    bar(g, V(0, .03, 0), V(0, .4, 0), .02, steel); add(g, cyl(.2, .05, .15), dark, 0, .025); g.live = k => { P.forEach(p => { p.rotation.y = k * 15 * p.d; }); s.position.y = .42 + .025 * Math.sin(k * 2.2); s.rotation.z = .05 * Math.sin(k * 1.7); s.rotation.x = .05 * Math.cos(k * 1.3); }; return .62;
  },
};

const SIZE = { 'moving-ball-balancer': .88, 'earth-air-heat-exchanger': .9, 'crazyflie': 1.1 };

/* ---------- the arm, riding on a rail along the back of the bench */
const L1 = 3.42, L2 = 3.32, TOOL = .9, SH = 1.42, RZ = -1.75;
function makeArm(scene) {
  const pearl = mat(0xeef2f4, { roughness: .16 }), smoke = mat(0x26343e, { roughness: .12 }), inlay = new THREE.MeshPhysicalMaterial({ color: 0xffa640, emissive: 0xd96a00, emissiveIntensity: .35, roughness: .05, clearcoat: 1 });
  const base = new THREE.Group(); base.position.set(0, 0, RZ); scene.add(base);
  add(base, slab(1.7, .16, 1.36, .2), smoke, 0, .3); for (const x of [-.6, .6]) for (const z of [-.42, .42]) add(base, round(.36, .22, .26, .04), steel, x, .18, z); add(base, cyl(.62, .3, .5), pearl, 0, .52); add(base, cyl(.505, .03), inlay, 0, .68);
  const yaw = new THREE.Group(); base.add(yaw); add(yaw, cyl(.45, .16), smoke, 0, .76); add(yaw, round(.74, .86, .62, .3), pearl, 0, 1.2);
  const j = (p, r, w) => { onZ(add(p, cyl(r, w), pearl)); onZ(add(p, cyl(r * .72, w + .04), smoke)); onZ(add(p, cyl(r * .5, w + .06), inlay)); onZ(add(p, cyl(r * .4, w + .08), smoke)); };
  const sh = new THREE.Group(); sh.position.y = SH; yaw.add(sh); j(sh, .4, .86); add(sh, round(L1 + .3, .5, .4, .25), pearl, L1 / 2); add(sh, round(L1 * .56, .15, .43, .075), smoke, L1 / 2); add(sh, round(L1 * .5, .05, .45, .025), inlay, L1 / 2);
  const el = new THREE.Group(); el.position.x = L1; sh.add(el); j(el, .32, .74); const l2 = add(el, cyl(.21, L2 - .28, .145), pearl, L2 / 2); l2.rotation.z = -PI / 2; onX(add(el, cyl(.228, .12), smoke, .5)); onX(add(el, cyl(.222, .03), inlay, .6)); onX(add(el, cyl(.18, .05), steel, L2 - .42));
  const wr = new THREE.Group(); wr.position.x = L2; el.add(wr); j(wr, .2, .46); onX(add(wr, cyl(.13, .3), smoke, .25)); const roll = new THREE.Group(); roll.position.x = .42; wr.add(roll); onX(add(roll, cyl(.16, .07), steel, .02)); onX(add(roll, cyl(.07, .24), pearl, .16)); onX(add(roll, cyl(.09, .18, .19), smoke, .38)); onX(add(roll, cyl(.195, .03), inlay, .465));
  const tip = new THREE.Object3D(); tip.position.x = .48; roll.add(tip); const q = { yaw: 0, a: 0, b: 0 };
  return { q, base, tip, pose(p, spin, phi) {                       // phi: tool angle in the arm's plane, -90 degrees is straight down
    const dx = p.x - base.position.x, dz = p.z - RZ, r = Math.hypot(dx, dz) - TOOL * Math.cos(phi), h = p.y - TOOL * Math.sin(phi) - SH, D = clamp(Math.hypot(r, h), 1, L1 + L2 - .02), e = -Math.acos(clamp((D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1)), a = Math.atan2(h, r) - Math.atan2(L2 * Math.sin(e), L1 + L2 * Math.cos(e));
    yaw.rotation.y = Math.atan2(-dz, dx); sh.rotation.z = a; el.rotation.z = e; wr.rotation.z = phi - a - e; roll.rotation.x = -spin; q.yaw = yaw.rotation.y; q.a = a; q.b = e; } };
}

/* ---------- net on the tool: a glassy bag that opens, then closes around the catch */
function makeNet(tip) {
  const g = new THREE.Group(); tip.add(g); const M = 18, K = 9, geo = new THREE.BufferGeometry(), pos = new Float32Array((M + 1) * (K + 1) * 3), ix = [], li = [], id = (i, k) => k * (M + 1) + i; for (let k = 0; k < K; k++) for (let i = 0; i < M; i++) { ix.push(id(i, k), id(i + 1, k), id(i, k + 1), id(i + 1, k), id(i + 1, k + 1), id(i, k + 1)); li.push(id(i, k), id(i + 1, k + 1), id(i + 1, k), id(i, k + 1)); if (k === K - 1) li.push(id(i, K), id(i + 1, K)); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(ix); const lg = new THREE.BufferGeometry(); lg.setAttribute('position', geo.attributes.position); lg.setIndex(li);
  const skin = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .14, side: THREE.DoubleSide, depthWrite: false })), mesh = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9 })), hoop = new THREE.Mesh(tor(1, .035), new THREE.MeshPhysicalMaterial({ color: 0xffa640, emissive: 0xd96a00, emissiveIntensity: .5, roughness: .1, clearcoat: 1 })); hoop.rotation.y = PI / 2; skin.frustumCulled = mesh.frustumCulled = false; g.add(skin, mesh, hoop); g.visible = false;
  return (open, shut) => { g.visible = open > .02; if (!g.visible) return; const L = 1.25 * open; for (let k = 0; k <= K; k++) { const s = k / K, ro = .74 * Math.sqrt(s) * open, rc = .56 * Math.sin(PI * Math.min(1, s * .97 + .015)) ** .7, rr = ro + (rc - ro) * shut; for (let i = 0; i <= M; i++) { const a = i / M * 2 * PI + s * .5; pos.set([s * L, rr * Math.cos(a), rr * Math.sin(a)], id(i, k) * 3); } } geo.attributes.position.needsUpdate = true; hoop.position.x = L; hoop.scale.setScalar(Math.max(.06, .74 * open * (1 - shut * .93))); };
}

/* ---------- butterfly with glass wings */
function makeButterfly(S) {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); S.add(g); const bar1 = add(b, new THREE.CapsuleGeometry(.035, .34, 6, 14), dark); bar1.rotation.x = PI / 2; add(b, ball(.05), steel, 0, 0, -.22); for (const s of [-1, 1]) wire(b, [[0, .02, -.24], [s * .06, .1, -.36], [s * .13, .13, -.44]], .006, dark);
  const wing = (pts) => { const s = new THREE.Shape(); s.moveTo(0, 0); pts.forEach(p => s.bezierCurveTo(...p)); return s; }, W1 = wing([[.1, .34, .42, .62, .66, .5], [.78, .42, .6, .06, .34, -.02], [.2, -.05, .06, -.03, 0, 0]]), W2 = wing([[.18, .04, .5, -.02, .5, -.2], [.5, -.42, .26, -.5, .16, -.36], [.1, -.26, .04, -.1, 0, 0]]), sides = [], art = document.createElement('canvas'); art.width = 512; art.height = 717;
  { const c = art.getContext('2d'), X = x => x / .8 * 512, Y = y => (1 - (y + .5) / 1.12) * 717; for (const [w, rim] of [[W2, 40], [W1, 46]]) { const p = w.getPoints(30), path = new Path2D(); p.forEach((q, i) => i ? path.lineTo(X(q.x), Y(q.y)) : path.moveTo(X(q.x), Y(q.y))); path.closePath(); c.save(); c.clip(path); const g = c.createRadialGradient(0, Y(0), 20, 0, Y(0), 470); g.addColorStop(0, '#b6500f'); g.addColorStop(.35, '#e07a1c'); g.addColorStop(1, '#eb9a35'); c.fillStyle = g; c.fill(path); c.strokeStyle = '#17110d'; c.lineWidth = rim; c.stroke(path); c.lineWidth = 6; for (let k = 3; k < p.length - 4; k += 5) { c.beginPath(); c.moveTo(X(0), Y(0)); c.quadraticCurveTo(X(p[k].x * .5), Y(p[k].y * .62), X(p[k].x), Y(p[k].y)); c.stroke(); } c.fillStyle = '#f6efe4'; for (let k = 2; k < p.length - 2; k += 2) { const n = Math.hypot(p[k].x, p[k].y); if (n < .22) continue; c.beginPath(); c.arc(X(p[k].x * (1 - .022 / n)), Y(p[k].y * (1 - .022 / n)), 4.5, 0, 7); c.fill(); } c.restore(); } }
  const skin = new THREE.CanvasTexture(art); skin.colorSpace = THREE.SRGBColorSpace; skin.anisotropy = 8; skin.repeat.set(1 / .8, 1 / 1.12); skin.offset.set(0, .5 / 1.12);
  for (const s of [-1, 1]) { const w = new THREE.Group(); b.add(w); for (const [sh, c, e] of [[W1, 0x4fa4ee, 0x0b4f9a], [W2, 0x7cc8f5, 0x0e6a9c]]) { const ge = new THREE.ShapeGeometry(sh, 20); ge.rotateX(-PI / 2); if (s < 0) { ge.scale(-1, 1, 1); ge.index.array.reverse(); ge.attributes.normal.array.forEach((v, i, n) => { n[i] = i % 3 === 1 ? 1 : 0; }); } const m = add(w, ge, new THREE.MeshPhysicalMaterial({ map: skin, emissive: 0xffffff, emissiveMap: skin, emissiveIntensity: .22, transparent: true, opacity: .95, side: THREE.DoubleSide, roughness: .5, sheen: .4 })); m.receiveShadow = false; } sides.push(w); }
  b.rotation.x = .62; return { g, b, flap(k, f) { const a = .28 + f * Math.sin(k); sides[0].rotation.z = -a; sides[1].rotation.z = a; } };
}

/* ---------- glass bench top, rebuilt when the layout changes */
function table(S, narrow) {
  const g = new THREE.Group(), TW = narrow ? 11.2 : 17.2, Z0 = -3, Z1 = narrow ? 6.1 : 4.75, D = Z1 - Z0, zc = (Z0 + Z1) / 2; S.add(g);
  const top = add(g, slab(TW, .34, D, .7), new THREE.MeshPhysicalMaterial({ color: 0xeff3f3, transmission: 1, roughness: .13, ior: 1.45, thickness: 1.1, attenuationColor: 0x9fadb0, attenuationDistance: 7, clearcoat: .35, clearcoatRoughness: .02, specularIntensity: .12, envMapIntensity: .4 }), 0, -.17, zc); top.castShadow = top.receiveShadow = false;
  const sh = add(g, new THREE.PlaneGeometry(TW - .5, D - .5), new THREE.ShadowMaterial({ color: 0x12191c, opacity: .46 }), 0, .012, zc); sh.rotation.x = -PI / 2; sh.castShadow = false;
  // polished edge
  const pts = []; const rr = .7, hx = TW / 2, hz = D / 2; for (const [cx, cz, a0] of [[hx - rr, hz - rr, 0], [-hx + rr, hz - rr, PI / 2], [-hx + rr, -hz + rr, PI], [hx - rr, -hz + rr, 1.5 * PI]]) for (let i = 0; i <= 8; i++) { const a = a0 + i / 8 * PI / 2; pts.push(V(cx + rr * Math.cos(a), 0, cz + rr * Math.sin(a))); }
  const path = new THREE.CurvePath(); pts.forEach((p, i) => path.add(new THREE.LineCurve3(p, pts[(i + 1) % pts.length]))); for (const [y, m] of [[-.01, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 })], [-.32, new THREE.MeshBasicMaterial({ color: 0xb9cbcb, transparent: true, opacity: .55 })]]) { const e = add(g, new THREE.TubeGeometry(path, 260, .018, 6, true), m, 0, y, zc); e.castShadow = e.receiveShadow = false; }
  for (const z of [-.42, .42]) { bar(g, V(-hx + .5, .13, RZ + z), V(hx - .5, .13, RZ + z), .06, steel); } for (const x of [-hx + .45, hx - .45]) add(g, round(.14, .26, 1.2, .06), mat(0x26343e, { roughness: .12 }), x, .15, RZ);
  for (const x of [-1, 1]) for (const z of [Z0 + .9, Z1 - .9]) add(g, cyl(.13, 9), steel, x * (hx - 1), -4.85, z).castShadow = false;
  g.traverse(o => { if (o.geometry) o.userData.own = true; }); return g;
}

export async function mountBench(hero, items) {
  const canvas = hero.querySelector('canvas'); let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch { hero.classList.add('flat'); return; }
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1; R.transmissionResolutionScale = .6;
  const load = async s => { const t = await new THREE.TextureLoader().loadAsync(s); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, hall = await load(hero.querySelector('.hall img').src);
  const S = new THREE.Scene(); S.background = hall; S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .03).texture; S.environmentIntensity = .62;
  const key = new THREE.DirectionalLight(0xffe6c6, 3); key.position.set(-9, 12, 3.5); key.target.position.set(0, 0, 1.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -.0004; key.shadow.normalBias = .03; Object.assign(key.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 2, far: 34 }); S.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xd5e8f3, .6); fill.position.set(8, 9, 9); S.add(fill);
  const arm = makeArm(S), net = makeNet(arm.tip), fly = makeButterfly(S), cam = new THREE.PerspectiveCamera(25, 1, .1, 120);
  // Glass screen behind the rail: live view of the controller, which the visitor can retune
  const SW = 4.9, SHH = 2.55, desk = new THREE.Group(), ink = document.createElement('canvas'); ink.width = 1200; ink.height = Math.round(1200 * SHH / SW); const inkT = new THREE.CanvasTexture(ink); inkT.colorSpace = THREE.SRGBColorSpace; inkT.anisotropy = 8; S.add(desk);
  { const p = add(desk, round(SW, SHH, .07, .16), new THREE.MeshPhysicalMaterial({ color: 0xc9d2d6, transmission: 1, roughness: .36, ior: 1.5, thickness: .12, clearcoat: .6, clearcoatRoughness: .03, specularIntensity: .4, envMapIntensity: .4 }), 0, SHH / 2 + .1); p.castShadow = p.receiveShadow = false; const s = new THREE.Mesh(new THREE.PlaneGeometry(SW - .06, SHH - .06), new THREE.MeshBasicMaterial({ map: inkT, transparent: true, depthWrite: false, toneMapped: false })); s.position.set(0, SHH / 2 + .1, .06); desk.add(s); for (const x of [-1.6, 1.6]) add(desk, round(.6, .12, .4, .05), steel, x, .07); }
  const TUNE = { calm: [13, 7.6], quick: [52, 12.8], bouncy: [44, 2.5] }; let tune = 'quick';                      // stiffness and damping of the tip controller
  const knobs = hero.querySelector('.tune'), keys = [...knobs.querySelectorAll('button')]; keys.forEach(b => b.addEventListener('click', () => { tune = b.dataset.tune; keys.forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  const want_ = [], got_ = [], say = { s: '', t: '', m: '' }, log = () => { want_.push(goal.x); got_.push(P.x); if (want_.length > 130) { want_.shift(); got_.shift(); } };
  const paint = () => { const g = ink.getContext('2d'), w = ink.width, h = ink.height, f = (s, wt = 520) => { g.font = `${wt} ${s}px Archivo,sans-serif`; }; g.clearRect(0, 0, w, h); g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 38); g.fillStyle = 'rgba(14,24,31,.46)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; g.stroke(); g.textBaseline = 'alphabetic';
    g.fillStyle = '#fff'; f(narrow ? 76 : 62, 620); g.fillText('Tune my arm', 50, narrow ? 104 : 92);
    if (!narrow) [['Sense', say.s], ['Think', say.t], ['Move', say.m]].forEach(([a, b], i) => { g.fillStyle = '#ffc27a'; f(46, 620); g.fillText(a, 50, 176 + i * 64); g.fillStyle = '#fff'; f(46); g.fillText(b, 206, 176 + i * 64, 470); });
    const x0 = narrow ? 50 : 710, x1 = w - 50, y0 = narrow ? 150 : 130, y1 = narrow ? 400 : 396, n = narrow ? 90 : 130, A = want_.slice(-n), B = got_.slice(-n); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { const y = y0 + (y1 - y0) * i / 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
    const R = narrow ? 5 : 9, line = (d, c, lw, dash) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash); g.lineJoin = 'round'; g.beginPath(); d.forEach((v, k) => { const x = x0 + k / (n - 1) * (x1 - x0), y = clamp((y0 + y1) / 2 - v / R * (y1 - y0) / 2, y0 - 8, y1 + 8); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); };
    line(A, '#ffffff', narrow ? 7 : 4, [14, 10]); line(B, '#ffb057', narrow ? 12 : 8, []);
    if (!narrow) { f(44, 560); g.fillStyle = '#fff'; g.fillText('target', x0 + 4, 88); g.fillStyle = '#ffb057'; g.fillText('arm', x0 + 180, 88); } inkT.needsUpdate = true; };
  const minis = items.map((it, i) => { const g = new THREE.Group(), pad = new THREE.Group(); g.h0 = MINI[it.id](g); g.k = i * 1.7; g.r0 = it.r ?? -.35; S.add(g, pad); const ring = add(pad, tor(.8, .016), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 })); ring.rotation.x = PI / 2; ring.castShadow = false; const hit = new THREE.Mesh(cyl(.95, 1.9), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .85; hit.mini = i; pad.add(hit); g.hit = hit; g.pad = pad; g.ring = ring; return g; });
  const tag = hero.querySelector('.tag'), intro = hero.querySelector('.hi');
  const links = [...hero.querySelectorAll('[data-mini]')], byMini = items.map(x => links.find(a => a.dataset.mini === x.id)), tmp = V(0, 0, 0), up = V(0, 0, 0); let W = 1, H = 1, narrow = null, bench, zone = {}, held = -1;
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; const n = W / H < 1.05; if (n !== narrow) { narrow = n; if (bench) { bench.traverse(o => { if (o.userData.own) o.geometry.dispose(); }); S.remove(bench); } bench = table(S, narrow); }
    const small = W < 620; R.setSize(W, H, false); cam.aspect = W / H;
    minis.forEach((g, i) => { const x = narrow ? [-1.6, 1.6, -2.95, 0, 2.95, -1.6, 1.6][i] : [-6.45, -2.15, -4.3, 0, 4.3, 2.15, 6.45][i], z = narrow ? [.1, .1, 2.35, 2.35, 2.35, 4.55, 4.55][i] : [2.95, 2.95, .35, .35, .35, 2.95, 2.95][i], s = (narrow ? 1.24 : 1.42) * (SIZE[items[i].id] ?? 1); g.home = V(x, .05, z); g.scale.setScalar(s); g.top = g.h0 * s; g.pad.position.set(x, .03, z); g.pad.scale.setScalar(narrow ? .92 : 1.08); if (i !== held) { g.position.copy(g.home); g.rotation.set(0, g.r0, 0); } });
    const t = Math.tan(cam.fov * PI / 360), d = narrow ? (small ? 9.3 : 11.8) / (2 * t * cam.aspect) : Math.max(18.2 / (2 * t * cam.aspect), 10.9 / (2 * t)), el = narrow ? .74 : .68, zc = narrow ? 1.6 : 1; cam.clearViewOffset(); cam.position.set(0, d * Math.sin(el), zc + d * Math.cos(el)); cam.lookAt(0, 0, zc); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const e = V(0, -.34, narrow ? 6.1 : 4.75).project(cam); cam.setViewOffset(W, H, 0, (1 - e.y) / 2 * H - (H - (narrow ? 92 : Math.max(62, H * .085))), W, H); cam.updateProjectionMatrix();
    const A = hall.image.width / hall.image.height, v = W / H, ax = narrow ? .3 : .4, ay = .35; hall.repeat.set(Math.min(1, v / A), Math.min(1, A / v)); hall.offset.set((1 - hall.repeat.x) * ax, (1 - hall.repeat.y) * (1 - ay));
    const ds = narrow ? .9 : 1; desk.scale.setScalar(ds); desk.position.set(narrow ? 2.35 : 5, 0, narrow ? -2.6 : -2.75); desk.rotation.x = -.2; desk.updateMatrixWorld(true);
    const at = (x, y) => { tmp.set(x, y, .06).applyMatrix4(desk.matrixWorld).project(cam); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; }, l = at(-SW / 2 + .16, .5), rr = at(SW / 2 - .16, .5); knobs.style.left = (l[0] + rr[0]) / 2 + 'px'; knobs.style.top = l[1] + 'px'; knobs.style.width = rr[0] - l[0] + 'px';
    zone = narrow ? { x0: -3.5, x1: 3.2, y0: 2, y1: 4.9, a: -3.5, b: 3.2, low: 2.5 } : { x0: -6.2, x1: 6.6, y0: 1.8, y1: 5.2, a: .1, b: 6.4, low: 2.3 };
    tag.style.top = ''; tag.style.top = Math.max(tag.offsetTop, intro.offsetTop + intro.offsetHeight + 14) + 'px';                    // the card always sits below the buttons
    byMini.forEach((a, i) => { tmp.set(minis[i].home.x, .05, minis[i].home.z + (narrow ? 1.12 : 1.24)).project(cam); a.style.left = ((tmp.x + 1) / 2 * W).toFixed(1) + 'px'; a.style.top = ((1 - tmp.y) / 2 * H).toFixed(1) + 'px'; });
  };
  const out = { n: hero.querySelector('[data-score]') };
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), wall = new THREE.Plane(V(0, 0, 1), -.6), floor = new THREE.Plane(UP, -1.3), hitP = V(0, 0, 0); let seen = -9, hover = -1, T = 0;
  const P = V(-.5, 3.6, .6), vel = V(0, 0, 0), goal = V(-.5, 3.6, .6); let spin = 0, want = -1, phase = 'free', clock = 0, next = 0, idle = 1.2, bx = -.5, bv = 0, phi = -PI / 2, shown = 0; size(); const ro = new ResizeObserver(size); ro.observe(canvas); ro.observe(intro);
  // butterfly and net
  const bf = { p: V(1.2, 3.6, .6), v: V(0, 0, 0), to: V(0, 3.4, .6), t: 0, k: 0, state: 'fly', c: 0, hunt: 0, rest: 0 }, tipP = V(0, 0, 0), tipD = V(0, 0, 0), mouth = V(0, 0, 0); let open = 0, shut = 0, score = 0;
  let since = 0; const setHover = i => { if (i !== hover) since = T; hover = i; canvas.style.cursor = i >= 0 ? 'pointer' : ''; };
  const aim = e => { const b = canvas.getBoundingClientRect(); ptr.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(ptr, cam); }, over = () => { const h = ray.intersectObjects(minis.map(m => m.hit))[0]; return h ? h.object.mini : -1; };
  hero.addEventListener('pointermove', e => { aim(e); seen = T; bf.hunt = 0; if (e.target === canvas && e.pointerType !== 'touch') setHover(ray.ray.distanceToPoint(bf.p) < .75 ? -1 : over()); });
  hero.addEventListener('pointerleave', () => { seen = -9; setHover(-1); });
  const touch = matchMedia('(hover: none)').matches;
  canvas.addEventListener('click', e => {
    if (!touch) { if (hover >= 0) location.href = items[hover].href; return; }
    aim(e); const h = over(); setHover(-1); if (ray.ray.distanceToPoint(bf.p) < 1) { bf.hunt = 7; bf.auto = false; seen = -9; want = -1; return; }                     // tap the butterfly: the arm goes after it
    if (h >= 0) { seen = -9; if (h === held) location.href = items[held].href; else want = h; } else seen = T;                                         // first tap picks up, second opens
  });
  links.forEach(a => { const i = items.findIndex(x => x.id === a.dataset.mini); a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') setHover(i); }); a.addEventListener('pointerleave', () => setHover(-1)); a.addEventListener('focus', () => setHover(i)); a.addEventListener('blur', () => setHover(-1)); });
  const deg = r => Math.round(r * 180 / PI) + '°', mark = () => links.forEach(a => a.classList.toggle('on', a.dataset.mini === items[hover >= 0 ? hover : held >= 0 ? held : -1]?.id));
  const show = i => { if (i < 0) { tag.classList.remove('on'); return; } tag.querySelector('b').textContent = items[i].t; tag.querySelector('span').textContent = items[i].d; tag.classList.add('on'); };
  const free = () => T - seen < 2.6;
  function flyStep(dt) {
    bf.c += dt; bf.t -= dt; bf.rest -= dt; const d = mouth.distanceTo(bf.p), ready = phase === 'free' && bf.rest < 0 && (free() || bf.hunt > 0);
    if (bf.state === 'fly') {
      if (bf.t < 0 || bf.p.distanceTo(bf.to) < .4) { const hi = Math.random() < .55, x = hi ? zone.a + Math.random() * (zone.b - zone.a) : zone.x0 + Math.random() * (zone.x1 - zone.x0); bf.to.set(x, zone.y0 + Math.random() * ((hi ? zone.y1 : zone.low) - zone.y0), .6 + (Math.random() - .5) * .3); bf.lazy = !bf.lazy && Math.random() < .42; bf.t = bf.lazy ? .5 + Math.random() * .5 : .7 + Math.random() * .8; }
      tmp.copy(bf.to).sub(bf.p).normalize().multiplyScalar(bf.lazy ? 1.4 : 6.6); if (ready && d < 1.9) tmp.addScaledVector(up.copy(bf.p).sub(mouth).setZ(0).normalize(), bf.lazy ? .8 : 2.2);      // it notices the arm, but it is not faster than it
      if (bf.rest > 0) tmp.set(2.2 * Math.sin(bf.c * 5), 4.6, 0).multiplyScalar(bf.p.y < zone.y1 ? 1 : 0);
      bf.v.lerp(tmp, Math.min(1, dt * 5)); bf.p.addScaledVector(bf.v, dt); bf.p.y += Math.sin(bf.c * 13) * dt * 1.3; bf.p.x = clamp(bf.p.x, zone.x0 - .6, zone.x1 + .6); const top = bf.p.x > zone.a - .3 && bf.p.x < zone.b + .3 ? zone.y1 + .4 : zone.low + .2; bf.p.y = Math.max(zone.y0 - .3, bf.p.y > top ? bf.p.y + (top - bf.p.y) * Math.min(1, dt * 5) : bf.p.y);
      open += ((ready && d < 1.35 ? 1 : 0) - open) * Math.min(1, dt * 11); shut += (0 - shut) * Math.min(1, dt * 9);
      if (ready && d < .62 && open > .45) { bf.state = 'caught'; bf.c = 0; const mine = bf.hunt <= 0 || !bf.auto; bf.hunt = 0; bf.auto = false; if (mine) score++; if (out.n && mine) { out.n.textContent = `Caught ${score}`; out.n.hidden = false; } }
    } else { open += (1 - open) * Math.min(1, dt * 12); shut += (1 - shut) * Math.min(1, dt * 9); bf.p.lerp(mouth, Math.min(1, dt * 14)); if (bf.c > 2.4 || phase !== 'free') { bf.state = 'fly'; bf.c = 0; bf.rest = .8; bf.v.set((Math.random() - .5) * 2, 5.5, 0); } }
    net(open, shut); bf.k += dt * (bf.state === 'caught' ? 30 : 20 + bf.v.length() * 2.2); fly.g.position.copy(bf.p); fly.g.scale.setScalar(bf.state === 'caught' ? .72 : .95); fly.b.rotation.y += ((-bf.v.x * .2) - fly.b.rotation.y) * Math.min(1, dt * 5); fly.b.rotation.z = -bf.v.x * .06; fly.flap(bf.k, bf.state === 'caught' ? .5 : .78);
  }
  function step(dt) {
    T += dt; clock += dt; const following = free(); bf.hunt -= dt;
    let pick = T - since > .16 ? hover : -1; if (pick < 0 && !following && bf.hunt <= 0) { idle += dt; if (held < 0 && phase === 'free' && idle > 1.4 && bf.state === 'fly') { if (shown >= 2) { shown = 0; idle = 0; bf.hunt = 6; bf.auto = true; } else { pick = next; next = (next + 1) % items.length; } } else if (want >= 0) pick = want; } if (following && hover < 0) want = -1; if (pick >= 0) want = pick;
    const m = want >= 0 ? minis[want] : null, near = () => P.distanceTo(goal) < .09 && vel.length() < .5; let ph = -PI / 2;
    if (phase === 'free') {
      if (m) { phase = 'reach'; clock = 0; }
      else { if (bf.hunt > 0 && bf.state === 'fly') goal.copy(bf.p).addScaledVector(tipD, -.45); else if (following) { ray.setFromCamera(ptr, cam); if (ray.ray.intersectPlane(wall, hitP) && hitP.y > 1.3) goal.copy(hitP); else if (ray.ray.intersectPlane(floor, hitP)) goal.set(hitP.x, 1.3, Math.min(hitP.z, narrow ? 5 : 3.8)); } else goal.set(-.9 + .7 * Math.sin(T * .6), 3.9 + .2 * Math.sin(T * 1.1), .6);
        const r = Math.hypot(goal.x - bx, goal.z - RZ), k = clamp((goal.y - 1.5) / 1.5, 0, 1); ph = -PI / 2 + (Math.atan2(goal.y - SH, r) + PI / 2) * k * k * (3 - 2 * k); }                                                   // over the bench it points down, higher up it points at you
    }
    if (phase === 'reach') { if (!m) phase = 'free'; else { const ok = Math.hypot(P.x - m.home.x, P.z - m.home.z) < .18 && phi < -1.45; goal.set(m.home.x, m.home.y + m.top + (ok ? 0 : .7), m.home.z); if (ok && near()) { phase = 'show'; held = want; clock = 0; show(held); } } }
    const h = held >= 0 ? minis[held] : null;
    if (phase === 'show') { goal.set(h.home.x * .97, h.top + .95, h.home.z + .1); if (want !== held || (hover < 0 && clock > 4.2)) { phase = 'return'; clock = 0; show(-1); } }
    if (phase === 'return') { const ok = Math.hypot(P.x - h.home.x, P.z - h.home.z) < .1; goal.set(h.home.x, h.home.y + h.top + (ok ? 0 : .6), h.home.z); if (ok && P.y < h.home.y + h.top + .03) { h.position.copy(h.home); h.rotation.set(0, h.r0, 0); held = -1; phase = 'free'; idle = 0; spin = 0; shown++; if (hover < 0) want = -1; } }
    const busy = phase === 'return' && following, [k, z] = busy ? [90, 17] : phase === 'free' ? TUNE[tune] : [34, 10.6]; for (const a of ['x', 'y', 'z']) { vel[a] += ((goal[a] - P[a]) * k - vel[a] * z) * dt; P[a] += vel[a] * dt; } if (phase === 'free' && P.y < 1.15) { P.y = 1.15; vel.y = Math.abs(vel.y) * .4; } phi += (ph - phi) * Math.min(1, dt * 7);
    const lim = narrow ? [-2.6, .4] : [-6.2, 2.1], bg = clamp(phase === 'free' ? goal.x * .6 - .6 : goal.z < 1 && !narrow ? goal.x - 2.4 * Math.sign(goal.x + .1) : goal.x * (goal.z < 1 ? -.75 : .55), ...lim); bv += ((bg - bx) * 34 - bv * 11.4) * dt; bx += bv * dt; arm.base.position.x = bx;
    if (phase === 'show') spin += dt * .9; else if (phase === 'return') { const e = Math.round(spin / (2 * PI)) * 2 * PI; spin += (e - spin) * Math.min(1, dt * 7); }
    arm.pose(P, spin, phi); arm.tip.updateWorldMatrix(true, false); arm.tip.getWorldPosition(tipP); tipD.set(1, 0, 0).transformDirection(arm.tip.matrixWorld); mouth.copy(tipP).addScaledVector(tipD, .5); flyStep(dt);
    minis.forEach((g, i) => { g.k += dt * (i === held || i === hover ? 1.5 : .6); g.live?.(g.k); const on = i === hover || i === held; g.ring.material.opacity += ((on ? 1 : .55) - g.ring.material.opacity) * dt * 8; g.ring.material.color.set(on ? 0xff9d2e : 0xffffff); });
    if (held >= 0) { const g = minis[held]; g.position.set(P.x, P.y - g.top, P.z); g.rotation.set(clamp(vel.z * .03, -.12, .12), g.r0 + spin, clamp(-vel.x * .035, -.16, .16)); }
  }
  let f = 0; const text = () => { const q = arm.q; mark(); say.s = hover >= 0 ? items[hover].t : bf.hunt > 0 || open > .3 ? 'the butterfly' : free() ? 'your cursor' : 'the bench'; say.t = `${deg(q.yaw)} / ${deg(q.a)} / ${deg(q.b)}`; say.m = phase !== 'free' ? { reach: 'reaching', show: 'showing it to you', return: 'putting it back' }[phase] : bf.state === 'caught' ? 'got it' : bf.hunt > 0 ? 'chasing' : free() ? 'following you' : 'waiting'; paint(); };
  const draw = dt => { for (let r = Math.min(dt, .1); r > 0; r -= 1 / 120) step(Math.min(r, 1 / 120)); if (f % 2 === 0) log(); if (f++ % 4 === 0) text(); R.render(S, cam); };
  let on = false, last = 0; let slow = 0, pr = Math.min(devicePixelRatio, 2);
  const loop = n => { if (!on) return; const ms = n - last; draw(ms / 1000); last = n; if (ms < 250) slow = clamp(slow + (ms > 26 ? 1 : -1), 0, 45); if (slow === 45 && pr > 1) { slow = 0; pr = Math.max(1, pr - .4); R.setPixelRatio(pr); R.transmissionResolutionScale = .4; size(); } requestAnimationFrame(loop); };      // slow device: draw fewer pixels
  if (calm) { setTimeout(() => draw(0), 400); hero.addEventListener('pointermove', () => draw(.03)); } else new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); } else if (!e.isIntersecting) on = false; }).observe(hero);
  draw(0); hero.classList.add('ready'); hero._bench = { draw, bf, get state() { return { phase, held, want, score, fly: bf.state, P: P.toArray().map(v => +v.toFixed(2)), tip: tipP.toArray().map(v => +v.toFixed(2)), phi: +phi.toFixed(2) }; }, poke: (x, y) => { ptr.set(x, y); seen = T; }, tune: k => knobs.querySelector(`[data-tune=${k}]`).click(), hover: setHover, where: () => { const v = bf.p.clone().project(cam); return [v.x, v.y]; } };
}
