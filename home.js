// Home scene: eight little islands on a sea at dusk with an elevated railway between them. Fixed isometric camera.
window.HomeScene = (() => {
const T = THREE, AZ = Math.PI / 4, EL = 0.6;
const C = { ink: '#2c3a55', stone: '#efd9c4', stone2: '#d9b8a3', coral: '#d8674f', ochre: '#e6a950', teal: '#3b8288', sage: '#7f9f7a', moss: '#5d8370', blush: '#eab59c', white: '#fff6ea', slate: '#39425f', glass: '#4d6d8c', wood: '#b9825a' };
const mats = {};
const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new T.MeshStandardMaterial({ color: c, roughness: .82, ...o });
const paint = c => mat(c, { roughness: .32, metalness: .08 });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
function rr(w, d, r) {
  const s = new T.Shape(), x = -w / 2, y = -d / 2; r = Math.min(r, w / 2 - .001, d / 2 - .001);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s;
}
// Rounded slab, bottom at y=0
function slab(w, h, d, r, m, x, y, z, bevel = .03) {
  const b = Math.min(bevel, h / 2 - .001), g = new T.ExtrudeGeometry(rr(w - 2 * b, d - 2 * b, r), { depth: h - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 });
  g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return mesh(g, m, x, y, z);
}
const cyl = (r1, r2, h, m, x, y, z, n = 28) => mesh(new T.CylinderGeometry(r1, r2, h, n), m, x, y + h / 2, z);
// Loft along x: [x, half width, bottom y, top y], superellipse section
function loft(sec, m, p = 3.4, n = 28) {
  const pos = [], idx = [];
  sec.forEach(([x, w, y0, y1]) => { for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = v => Math.sign(v) * Math.abs(v) ** (2 / p); pos.push(x, (y0 + y1) / 2 + f(s) * (y1 - y0) / 2, f(c) * w); } });
  const k = n + 1; for (let j = 0; j < sec.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * k + i; idx.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const o = mesh(g, m); m.side = T.DoubleSide; return o;
}
const smooth = (pts, n = 28) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), h = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[3], 0))); return Array.from({ length: n + 1 }, (_, i) => { const a = c.getPoint(i / n), b = h.getPoint(i / n); return [a.x, Math.max(.002, a.y), a.z, Math.max(a.z + .003, b.y)]; }); };
function wheel(r, w, x, y, z) {
  const g = new T.Group(); const t = mesh(new T.CylinderGeometry(r, r, w, 24), mat(C.ink, { roughness: .9 })); t.rotation.x = Math.PI / 2;
  const h = mesh(new T.CylinderGeometry(r * .55, r * .55, w + .012, 18), mat(C.white, { roughness: .4 })); h.rotation.x = Math.PI / 2; g.add(t, h); g.position.set(x, y, z); return g;
}
function car(color, s = 1) {
  const g = new T.Group();
  g.add(loft(smooth([[-.5, .17, .13, .3], [-.47, .21, .1, .36], [-.2, .225, .09, .38], [.15, .225, .09, .37], [.44, .21, .1, .31], [.5, .16, .13, .26]]), paint(color)));
  g.add(loft(smooth([[-.4, .15, .33, .36], [-.3, .175, .33, .52], [-.08, .18, .33, .57], [.1, .175, .33, .54], [.27, .15, .33, .37]]), mat(C.glass, { roughness: .12, metalness: .3 })));
  g.add(loft(smooth([[-.29, .15, .5, .535], [-.08, .165, .55, .59], [.09, .15, .52, .555]]), paint(color)));
  for (const x of [-.3, .3]) for (const z of [-.2, .2]) g.add(wheel(.105, .07, x, .105, z));
  for (const z of [-.12, .12]) g.add(mesh(new T.SphereGeometry(.035, 10, 8), mat('#fff0c4', { emissive: '#ffd68a', emissiveIntensity: .9 }), .485, .235, z));
  bake(g); g.scale.setScalar(s); return g;
}
function tree(x, z, s = 1, c = C.sage) {
  const g = new T.Group(); g.add(cyl(.025, .035, .2, mat(C.wood), 0, 0, 0, 8));
  const a = mesh(new T.SphereGeometry(.19, 18, 14), mat(c), 0, .36, 0); a.scale.y = 1.25; g.add(a); g.position.set(x, 0, z); g.scale.setScalar(s); return g;
}
const cone = (x, z, s = 1, c = C.moss) => { const g = new T.Group(); g.add(cyl(.02, .03, .12, mat(C.wood), 0, 0, 0, 8), cyl(0, .17, .62, mat(c), 0, .1, 0, 20)); g.position.set(x, 0, z); g.scale.setScalar(s); return g; };
function arch(w, h, t, d, m) { // Archway, width along x
  const s = rr(w, h, .04), o = new T.Path(), r = (w - 2 * t) / 2; o.moveTo(-r, -h / 2 - .1); o.lineTo(-r, h / 2 - t - r); o.absarc(0, h / 2 - t - r, r, Math.PI, 0, true); o.lineTo(r, -h / 2 - .1);
  const q = new T.Shape(); q.moveTo(-w / 2, -h / 2); q.lineTo(-r, -h / 2); q.lineTo(-r, h / 2 - t - r); q.absarc(0, h / 2 - t - r, r, Math.PI, 0, true); q.lineTo(r, -h / 2); q.lineTo(w / 2, -h / 2); q.lineTo(w / 2, h / 2); q.lineTo(-w / 2, h / 2);
  const g = new T.ExtrudeGeometry(q, { depth: d - .04, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 24 }); g.translate(0, h / 2, -d / 2 + .02); return mesh(g, m);
}
function hill(r, h, m, x, z, seed = 1) {
  const g = new T.ConeGeometry(r, h, 9, 5); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > h / 2 - .01) continue; const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .14 * Math.sin(a * 3 + seed + y * 5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  const f = g.toNonIndexed(); f.computeVertexNormals(); return mesh(f, m, x, h / 2, z);
}
function bullet() {
  const g = new T.Group();
  g.add(loft(smooth([[-.7, .2, .1, .52], [-.3, .2, .1, .52], [.1, .2, .1, .52], [.4, .19, .1, .46], [.65, .15, .11, .33], [.84, .05, .14, .2]], 36), paint(C.white)));
  for (const s of [-1, 1]) { g.add(slab(.88, .03, .012, .005, mat(C.coral), -.24, .2, s * .2)); for (let i = 0; i < 5; i++) g.add(slab(.1, .1, .012, .004, mat(C.glass, { roughness: .15 }), -.6 + i * .16, .32, s * .197, .004)); }
  const w = loft(smooth([[.24, .12, .44, .5], [.36, .13, .4, .492], [.52, .1, .34, .418]]), mat(C.ink, { roughness: .1 })); g.add(w); return bake(g);
}
function coach() { const g = new T.Group(); g.add(loft([[-.46, .19, .11, .51], [-.45, .2, .1, .52], [.45, .2, .1, .52], [.46, .19, .11, .51]], paint(C.white))); for (const s of [-1, 1]) { g.add(slab(.9, .03, .012, .005, mat(C.coral), 0, .2, s * .2)); for (let i = 0; i < 5; i++) g.add(slab(.11, .1, .012, .004, mat(C.glass, { roughness: .15 }), -.32 + i * .16, .32, s * .197, .004)); } return bake(g); }
function steam() {
  const g = new T.Group(), red = paint(C.coral), dark = mat(C.ink, { roughness: .4 });
  const b = mesh(new T.CylinderGeometry(.15, .15, .5, 28), red, .1, .3, 0); b.rotation.z = Math.PI / 2; g.add(b);
  const f = mesh(new T.CylinderGeometry(.155, .155, .05, 28), dark, .36, .3, 0); f.rotation.z = Math.PI / 2; g.add(f);
  g.add(slab(.8, .06, .3, .04, dark, 0, .12, 0), slab(.26, .36, .32, .04, red, -.26, .17, 0), slab(.34, .04, .38, .05, dark, -.26, .53, 0), cyl(.055, .04, .17, dark, .24, .42, 0), cyl(.055, .06, .07, mat(C.ochre, { metalness: .5, roughness: .3 }), .06, .43, 0));
  for (const x of [-.24, 0, .24]) for (const z of [-.16, .16]) g.add(wheel(x < 0 ? .115 : .085, .05, x, x < 0 ? .115 : .085, z)); return bake(g);
}
const line = (pts, r, m, closed) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed); return [mesh(new T.TubeGeometry(c, 120, r, 6, closed), m), c]; };
const follow = (o, c, u, y = 0) => { u = ((u % 1) + 1) % 1; const p = c.getPointAt(u), t = c.getTangentAt(u); o.position.set(p.x, p.y + y, p.z); o.rotation.y = Math.atan2(-t.z, t.x); };

// Each island: build(g) adds objects to g and returns its per-frame animation
const ISLES = {
  rail(g) {
    const pts = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283; return [Math.cos(a) * 1.02, .05, Math.sin(a) * .98]; });
    const [, c] = line(pts, .01, mat(C.wood), true), wood = mat('#c99a6d');
    const n = 40, sl = new T.InstancedMesh(new T.BoxGeometry(.07, .045, .42), wood, n), d = new T.Object3D(); sl.castShadow = sl.receiveShadow = true;
    for (let i = 0; i < n; i++) { follow(d, c, i / n); d.position.y = .022; d.updateMatrix(); sl.setMatrixAt(i, d.matrix); } g.add(sl);
    for (const o of [-.12, .12]) g.add(line(pts.map(([x, y, z]) => { const k = 1 + o / 1; return [x * k, .06, z * k]; }), .02, mat(C.ink, { metalness: .4, roughness: .4 }), true)[0]);
    g.add(slab(.5, .34, .4, .03, mat(C.white), 0, 0, 0)); const roof = mesh(new T.CylinderGeometry(.001, .42, .3, 4), mat(C.teal), 0, .49, 0); roof.rotation.y = AZ; g.add(roof, tree(.42, .4, .8), tree(-.45, .28, .95, C.moss));
    const l = steam(); l.scale.setScalar(.78); g.add(l); return t => follow(l, c, t * .07, .05);
  },
  wash(g) {
    for (const x of [-.55, 0, .55]) { const a = arch(1.3, 1.15, .16, .16, mat(x ? C.teal : C.white)); a.rotation.y = Math.PI / 2; a.position.x = x; g.add(a); }
    g.add(slab(2.3, .03, .75, .1, mat(C.stone2), 0, 0, 0), tree(-.9, -.95), tree(1, -.85, .8, C.moss));
    const br = [-1, 1].map(s => { const b = cyl(.13, .13, .75, mat(C.blush, { roughness: 1 }), .28, .05, s * .36, 12); g.add(b); return b; });
    const c = car(C.ochre, 1.15); g.add(c);
    const bm = new T.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: .55, roughness: .05 }), bs = Array.from({ length: 12 }, (_, i) => { const b = mesh(new T.SphereGeometry(.05 + (i % 4) * .025, 14, 10), bm); b.castShadow = false; g.add(b); return b; });
    return t => { c.position.x = Math.sin(t * .5) * .75; br.forEach(b => b.rotation.y = t * 4); bs.forEach((b, i) => { const u = (t * .16 + i / 12) % 1; b.position.set(Math.sin(i * 9 + t * .6) * .6, .3 + u * 1.7, Math.cos(i * 5) * .5); b.scale.setScalar(Math.sin(u * 3.14)); }); };
  },
  city(g) {
    const pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, f = v => Math.sign(v) * Math.abs(v) ** .55; pts.push([f(Math.cos(a)) * 1.08, .03, f(Math.sin(a)) * 1.08]); }
    const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), true), rd = rr(2.62, 2.62, .5), h = new T.Path(rr(1.72, 1.72, .3).getPoints(10).reverse()); rd.holes.push(h);
    const rg = new T.ExtrudeGeometry(rd, { depth: .02, bevelEnabled: false }); rg.rotateX(-Math.PI / 2); g.add(mesh(rg, mat(C.slate, { roughness: .95 })));
    const win = mat('#ffe2a8', { emissive: '#ffb95e', emissiveIntensity: .75 });
    [[-.42, -.42, .52, 1.55, C.blush], [.36, -.44, .56, 1.05, C.white], [-.42, .32, .52, .8, C.teal], [.34, .3, .44, .5, C.coral]].forEach(([x, z, w, hh, col], k) => {
      g.add(slab(w, hh, w, .05, mat(col), x, 0, z), slab(w * .5, .08, w * .5, .03, mat(C.stone2), x, hh, z));
      for (let y = .2; y < hh - .15; y += .24) for (const o of [-.13, 0, .13]) { if ((k * 3 + Math.round(y * 9) + Math.round(o * 20)) % 3 === 0) continue; g.add(slab(.075, .11, .01, .004, win, x + o, y, z + w / 2, .002), slab(.01, .11, .075, .004, win, x + w / 2, y, z + o, .002)); }
    });
    g.add(tree(.72, .66, .55), tree(.05, .7, .5, C.moss)); const a = car(C.coral, .72), b = car(C.white, .72); g.add(a, b);
    return t => { follow(a, c, t * .06); follow(b, c, t * .06 + .45); };
  },
  train(g) {
    const st = mat('#8d93a8'), sn = mat(C.white);
    g.add(hill(.95, 1.9, st, -.45, -.65, 1), hill(.6, 1.15, mat('#a3a0ae'), .55, -.95, 3)); const s = hill(.33, .64, sn, -.45, -.65, 1); s.position.y = 1.6; g.add(s);
    g.add(slab(2.75, .1, .5, .03, mat(C.stone2), 0, 0, .42)); for (const z of [.3, .54]) g.add(slab(2.75, .03, .03, .005, mat(C.ink, { metalness: .5 }), 0, .1, z, .004));
    const p = arch(.86, .92, .14, .42, mat(C.stone)); p.rotation.y = Math.PI / 2; p.position.set(-1.05, .08, .42); g.add(p);
    const tr = new T.Group(), b = bullet(), c = coach(); b.position.x = .5; c.position.x = -.68; tr.add(b, c); tr.position.set(0, .13, .42); g.add(tr, cone(1.05, -.4, 1), cone(1.2, -.02, .7, C.sage), cone(-1.15, -.05, .8), cone(.9, 1.05, .6), tree(-.6, 1.08, .6));
    return t => { tr.position.x = .16 + Math.sin(t * .7) * .3; };
  },
  plane(g) {
    g.add(hill(.8, 1, mat('#a5826f'), .2, .1, 2)); const cap = hill(.26, .34, mat(C.white), .2, .1, 2); cap.position.y = .85; g.add(cap, cone(-.7, .5), cone(-.95, .1, .75, C.sage), cone(.95, .75, .8), tree(-.3, 1, .7));
    const cm = mat('#fff7ee', { roughness: 1 }), cl = [[-.8, 1.35, -.5], [.9, 1.05, .55]].map(([x, y, z]) => { const q = new T.Group(); [[0, 0, .24], [.24, -.04, .18], [-.25, -.05, .17], [.06, .1, .18]].forEach(([a, b, r]) => { const m = mesh(new T.SphereGeometry(r, 18, 14), cm, a, b, a * .3); m.scale.y = .8; q.add(m); }); q.position.set(x, y, z); g.add(q); return q; });
    const p = new T.Group(), R = paint(C.coral), W = paint(C.white);
    p.add(loft(smooth([[-.5, .03, .06, .12], [-.3, .07, .02, .15], [.05, .125, -.05, .2], [.32, .12, -.06, .17], [.42, .08, -.02, .12]]), R, 2.3));
    p.add(slab(.24, .03, 1.2, .1, W, .1, .0, 0, .012), slab(.15, .025, .46, .06, W, -.42, .09, 0, .01)); const fin = slab(.16, .025, .22, .05, R, -.43, .2, 0, .01); fin.rotation.x = Math.PI / 2; p.add(fin, mesh(new T.SphereGeometry(.09, 18, 12), mat(C.glass, { roughness: .1 }), .06, .19, 0));
    const pr = new T.Group(); pr.add(mesh(new T.BoxGeometry(.02, .5, .05), mat(C.ink)), mesh(new T.SphereGeometry(.045, 12, 10), mat(C.ochre))); pr.position.set(.45, .05, 0); p.add(pr); const q = new T.Group(); q.add(p); g.add(q); p.scale.setScalar(1.15);
    return t => { const a = t * .55; q.position.set(Math.cos(a) * 1.05, 1.5 + Math.sin(a * 2) * .12, Math.sin(a) * 1.05); q.rotation.y = -a - Math.PI / 2; p.rotation.x = .38; pr.rotation.x = t * 22; cl.forEach((c, i) => c.position.y += Math.sin(t * .8 + i * 2) * .0009); };
  },
  factory(g) {
    const w = mat(C.blush); g.add(slab(1.7, .7, 1.05, .04, w, -.2, 0, -.55));
    for (let i = 0; i < 3; i++) { const s = new T.Shape([[-.28, 0], [.28, 0], [-.28, .36]].map(p => new T.Vector2(...p))), e = new T.ExtrudeGeometry(s, { depth: 1, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }); g.add(mesh(e, mat(C.coral), -.76 + i * .56, .7, -1.05)); }
    g.add(cyl(.11, .14, 1.55, mat(C.white), .95, 0, -.75), cyl(.115, .118, .2, mat(C.coral), .95, 1.2, -.75));
    for (let i = 0; i < 4; i++) g.add(slab(.2, .26, .02, .02, mat('#ffe2a8', { emissive: '#ffb95e', emissiveIntensity: .7 }), -.8 + i * .4, .24, -.02, .005));
    g.add(slab(2.5, .2, .5, .22, mat(C.slate), 0, 0, .55)); const cars = [C.ochre, C.teal, C.white].map(c => { const k = car(c, .72); g.add(k); return k; });
    const gs = new T.Shape(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.283, r = i % 6 < 3 ? .27 : .21; gs[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const hp = new T.Path(); hp.absarc(0, 0, .08, 0, 6.283); gs.holes.push(hp);
    const gear = mesh(new T.ExtrudeGeometry(gs, { depth: .06, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), mat(C.ochre, { metalness: .4, roughness: .35 }), 1.02, .42, .02); g.add(gear);
    const pf = Array.from({ length: 4 }, () => { const m = mesh(new T.SphereGeometry(.14, 14, 10), mat('#fff3e6', { roughness: 1 })); g.add(m); return m; });
    return t => { gear.rotation.z = t; cars.forEach((c, i) => { const u = (t * .09 + i / 3) % 1; c.position.set(-1 + u * 2, .2, .55); c.scale.setScalar(.72 * Math.min(1, Math.sin(u * 3.14) * 5)); }); pf.forEach((m, i) => { const u = (t * .22 + i / 4) % 1; m.position.set(.95 + u * .4, 1.65 + u * .75, -.75); m.scale.setScalar(Math.sin(u * 3.14) * (.6 + u)); }); };
  },
  parking(g) {
    g.add(slab(2.4, .05, 2.4, .2, mat('#707993', { roughness: .95 }), 0, 0, 0));
    const lm = mat(C.white); for (let i = -1; i <= 1; i++) for (const z of [-.98, .98]) if (i !== 9) g.add(slab(.03, .012, .3, .003, lm, i * .78 - .39, .05, z, .002));
    const put = (c, x, z, r, s = .92) => { const k = car(c, s); k.position.set(x, .05, z); k.rotation.y = r; g.add(k); return k; };
    put(C.teal, -.78, -.45, Math.PI / 2); put(C.white, .02, -.85, 0); put(C.ochre, .82, .62, Math.PI / 2); put(C.blush, -.5, .8, 0); const h = put(C.coral, -.35, .1, 0), k = put(C.sage, .82, -.4, Math.PI / 2);
    g.add(cyl(.03, .04, .5, mat(C.ink), 1.12, .05, .32, 10)); return t => { const u = (t * .16) % 1, e = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }; k.position.z = -.4 - .4 * (e(u * 5) - e(u * 5 - 4)); h.position.x = -.2 + .75 * (e(u * 5 - 1) - e(u * 5 - 3)); };
  },
  doodle(g) {
    g.add(slab(2.55, .06, 2.55, .25, mat('#34405c', { roughness: 1 }), 0, 0, 0));
    const pts = [[-.95, .08, .7], [-.9, .08, -.3], [-.35, .08, -.9], [.3, .08, -.85], [.9, .08, -.5], [.75, .08, .1], [.15, .08, .15], [.2, .08, .75], [-.35, .08, .95]]; const [, c] = line(pts, .02, mat(C.white), true);
    { const w = .17, P = [], I = [], N = 200; for (let i = 0; i <= N; i++) { const p = c.getPointAt(i / N % 1), t = c.getTangentAt(i / N % 1); P.push(p.x - t.z * w, .066, p.z + t.x * w, p.x + t.z * w, .066, p.z - t.x * w); if (i < N) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); g.add(mesh(q, new T.MeshStandardMaterial({ color: '#7382a8', roughness: 1, side: T.DoubleSide }))); }
    const n = 260, dot = new T.InstancedMesh(new T.IcosahedronGeometry(.021, 0), new T.MeshBasicMaterial({ color: '#fff1d6' }), n * 2), d = new T.Object3D(); let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < n * 2; i++) { const u = (i % n) / n, p = c.getPointAt(u), t = c.getTangentAt(u), k = i < n ? .19 : -.19; d.position.set(p.x - t.z * k + (rnd() - .5) * .03, .07, p.z + t.x * k + (rnd() - .5) * .03); d.scale.setScalar(.5 + rnd() * .8); d.updateMatrix(); dot.setMatrixAt(i, d.matrix); } g.add(dot);
    const st = (x, z, r, col) => { const h = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.57, q = i % 2 ? r * .45 : r; h[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const m = mesh(new T.ExtrudeGeometry(h, { depth: .05, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), mat(col, { emissive: col, emissiveIntensity: .35 }), x, .35, z); g.add(m); return m; };
    const ss = [st(-.3, -.2, .17, C.ochre), st(.85, .8, .13, C.coral), st(1, -1, .1, C.blush)], k = car(C.ochre, .85); g.add(k); return t => { follow(k, c, t * .06, -.01); ss.forEach((m, i) => { m.rotation.y = t * .8 + i; m.position.y = .35 + Math.sin(t * 1.5 + i * 2) * .06; }); };
  },
};

// Merge static parts by material to cut draw calls
function bake(g, list = [...g.children]) {
  const by = new Map(); g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), n3 = new T.Matrix3(), v = new T.Vector3();
  for (const c of list) { c.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.material.transparent) return; const m = inv.clone().multiply(o.matrixWorld); n3.getNormalMatrix(m);
    const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = q.attributes.position, nn = q.attributes.normal; if (!by.has(o.material)) by.set(o.material, { p: [], n: [] }); const t = by.get(o.material);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); t.p.push(v.x, v.y, v.z); v.fromBufferAttribute(nn, i).applyMatrix3(n3).normalize(); t.n.push(v.x, v.y, v.z); }
  }); g.remove(c); }
  for (const [m, t] of by) { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(t.p, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(t.n, 3)); g.add(mesh(q, m)); }
  return g;
}
function bakeStill(g, anim) {
  const snap = () => g.children.map(c => { c.updateMatrixWorld(true); const a = []; c.traverse(o => a.push(...o.matrixWorld.elements)); return a.join(); });
  const s = [0, 1.3, 3.1, 4.4].map(t => (anim(t), snap()));
  bake(g, g.children.filter((c, i) => !c.isInstancedMesh && !(c.material?.transparent) && s.every(k => k[i] === s[0][i])));
}
return function create(canvas, ids, onLayout) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 120);
  const dir = new T.Vector3(Math.cos(EL) * Math.sin(AZ), Math.sin(EL), Math.cos(EL) * Math.cos(AZ)), R = new T.Vector3(Math.cos(AZ), 0, -Math.sin(AZ)), F = new T.Vector3(-Math.sin(AZ), 0, -Math.cos(AZ));
  cam.position.copy(dir).multiplyScalar(50); cam.lookAt(0, 0, 0);
  scene.add(new T.HemisphereLight('#ffe9d6', '#7b6f9e', 1.75));
  const sun = new T.DirectionalLight('#ffd0a0', 3.6); sun.position.set(-3, 13, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5;
  const sc = sun.shadow.camera; scene.add(sun);
  // Small sky for reflections
  const es = new T.Scene(), eg = new T.SphereGeometry(10, 24, 12), ec = [], p = eg.attributes.position, a = new T.Color('#f7b58f'), b = new T.Color('#8f9cc4'), w = new T.Color('#6f6a8c'); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, c = y > 0 ? a.clone().lerp(b, y) : a.clone().lerp(w, Math.min(1, -y * 3)); ec.push(c.r, c.g, c.b); }
  eg.setAttribute('color', new T.Float32BufferAttribute(ec, 3)); es.add(new T.Mesh(eg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }))); const sb = new T.Mesh(new T.BoxGeometry(4, 2, 4), new T.MeshBasicMaterial({ color: new T.Color(6, 5, 4) })); sb.position.set(-2, 7, 4); es.add(sb);
  const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(es, .04).texture; pm.dispose();
  const sea = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ color: '#4a3f75', opacity: .3 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -.62; sea.receiveShadow = true; scene.add(sea);

  const isles = ids.map((id, i) => {
    const g = new T.Group(), top = new T.Group();
    g.add(slab(3.05, .16, 3.05, .55, mat(['rail', 'plane', 'train', 'city'].includes(id) ? '#a9b48c' : C.stone), 0, -.16, 0, .05), slab(2.95, .3, 2.95, .52, mat(C.stone2), 0, -.44, 0, .05), slab(2.7, .3, 2.7, .48, mat('#b98d86'), 0, -.7, 0, .05));
    bake(g); const anim = ISLES[id](top); bakeStill(top, anim); g.add(top); scene.add(g);
    const hit = new T.Mesh(new T.CylinderGeometry(2, 2, 2.4, 12), new T.MeshBasicMaterial()); hit.visible = false; hit.position.y = .5; g.add(hit); hit.userData.i = i;
    return { id, g, anim, hit, lift: 0, v: 0, target: 0, ph: i * 1.7 };
  });
  // Elevated railway
  const via = new T.Group(); via.rotation.y = AZ; scene.add(via);
  { const st = mat(C.stone); const n = 26, step = 1.5; for (let i = 0; i < n; i++) { const x = (i - n / 2 + .5) * step; const s = arch(step, 1.0, .22, .5, st); s.position.set(x, -.62, 0); via.add(s); }
    via.add(slab(n * step, .08, .62, .02, mat(C.stone2), 0, .38, 0, .02)); for (const z of [-.12, .12]) via.add(slab(n * step, .03, .03, .004, mat(C.ink, { metalness: .5, roughness: .35 }), 0, .46, z, .004)); }
  bake(via); via.position.copy(F).multiplyScalar(-.42 / Math.sin(EL)); const train = new T.Group(), hd = bullet(), tl = bullet(); hd.position.x = 2.1; tl.rotation.y = Math.PI; tl.position.x = -2.1; train.add(hd, tl); for (const x of [-.94, 0, .94]) { const c = coach(); c.position.x = x; train.add(c); } train.position.y = .47; via.add(train);
  const boats = [0, 1, 2].map(i => { const g = new T.Group(); g.add(loft(smooth([[-.35, .1, 0, .16], [0, .14, -.04, .15], [.38, .02, .04, .18]]), mat([C.white, C.coral, C.ochre][i]))); const s = new T.Shape([[0, 0], [.32, 0], [0, .62]].map(p => new T.Vector2(...p))); g.add(mesh(new T.ExtrudeGeometry(s, { depth: .015, bevelEnabled: false }), mat(C.white), .03, .17, 0)); scene.add(g); return g; });

  let W = 1, H = 1, half = 5, cols = 4, zoom = 1, zt = 1, cx = 0, cy = 0, tx = 0, ty = 0, time = 0;
  const at = (x, y, o) => o.position.copy(R).multiplyScalar(x).addScaledVector(F, y / Math.sin(EL));
  function resize() {
    W = innerWidth; H = innerHeight; r.setSize(W, H, false); cols = W > H ? 4 : 2; const rows = 8 / cols, sx = cols === 4 ? 4.6 : 4.9, sy = cols === 4 ? 5.9 : 4.75, extra = cols === 4 ? 0 : 0;
    isles.forEach((s, i) => { const c = i % cols, w = Math.floor(i / cols), x = (c - (cols - 1) / 2) * sx, y = ((rows - 1) / 2 - w) * sy + (cols === 2 ? (w < 2 ? .3 : -.3) : 0); s.x = x; s.y = y; });
    half = Math.max((rows * sy + (cols === 2 ? 2.2 : 1.5)) / 2, (cols * sx + .3) / 2 * H / W); const S = 11.5; Object.assign(sc, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 50 }); sc.updateProjectionMatrix();
    cy = ty = 0; (cols === 4 ? [[-4.6, 1.15], [2.4, -1.5], [4.7, 5.4]] : [[0, 4.6], [-4.2, -5], [4.3, -4.6]]).forEach(([x, y], i) => { at(x, y, boats[i]); boats[i].userData.x = x; boats[i].userData.y = y; }); frame(); layout();
  }
  function frame() { const h = half / zoom, w = h * W / H; cam.left = -w + cx; cam.right = w + cx; cam.top = h + cy; cam.bottom = -h + cy; cam.updateProjectionMatrix(); }
  const toPx = (x, y) => [(x / (half * W / H) + 1) / 2 * W, (1 - y / half) / 2 * H];
  function layout() { onLayout?.(isles.map(s => ({ id: s.id, at: toPx(s.x, s.y - 1.95), size: half * 2 / H }))); }
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  resize(); addEventListener('resize', resize);
  const E2 = v => 1 - (1 - v) ** 3;
  return {
    pick(x, y) { v2.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(isles.map(s => s.hit)); return h[0] ? ids[h[0].object.userData.i] : null; },
    hold(id) { isles.forEach(s => s.target = s.id === id ? .34 : 0); }, enter(id) { const s = isles.find(s => s.id === id); tx = s.x; ty = s.y; zt = 3.4; }, home() { tx = ty = 0; zt = 1; zoom = 1.25; cx = cy = 0; },
    center(id) { const s = isles.find(s => s.id === id); return toPx(s.x, s.y); }, get info() { return r.info.render; },
    render(dt) {
      time += dt; const k = 1 - Math.exp(-dt * 5); zoom += (zt - zoom) * k; cx += (tx - cx) * k; cy += (ty - cy) * k; frame();
      isles.forEach((s, i) => { s.v += ((s.target - s.lift) * 170 - s.v * 11) * dt; s.lift += s.v * dt; at(s.x, s.y, s.g); const u = E2(Math.max(0, Math.min(1, time * 1.1 - i * .09))); s.g.position.y = s.lift + Math.sin(time * .9 + s.ph) * .035 - (1 - u) * 3; s.g.scale.setScalar(.6 + .4 * u); s.anim(time); });
      train.position.x = (time * 2.2 + 8) % 38 - 19; boats.forEach((b, i) => { at(b.userData.x + Math.sin(time * .12 + i) * .5, b.userData.y, b); b.position.y = -.6 + Math.sin(time * 1.3 + i) * .02; b.rotation.set(Math.sin(time + i) * .05, AZ, 0); });
      r.render(scene, cam);
    },
  };
};
})();
