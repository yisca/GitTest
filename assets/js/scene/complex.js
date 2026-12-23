import * as THREE from 'three';
import { Batch, rng, tile, speckle, glowTexture, clamp, span, easeOut, smooth } from './util.js';
import { makeApartment, APT_W, APT_D } from './apartment.js';

/* The BE CAL logo as an architect's model: an open gold ring around four slanted-roof buildings.
   Proportions are taken from the logo itself (ring radius = 5 units). */
const FH = .36;
export const TOWERS = [
  // x, z, width, depth, floors, roof height at the left and right edge
  { id: 'a', x: -1.56, z: 2.15, w: 2.15, d: 1.6, n: 6, l: .32, r: .78 },
  { id: 'b', x: -.47, z: .15, w: 2.1, d: 1.6, n: 10, l: .28, r: .78 },
  { id: 'c', x: .52, z: -1.9, w: 2.15, d: 1.7, n: 15, l: .8, r: .26 },
  { id: 'd', x: 2.13, z: -.35, w: 1.06, d: 1.5, n: 7, l: .46, r: .24 }
];
export const PICK = { tower: 2, floor: 12 };
const APT_SCALE = 2.2 / APT_W;

function materials(env) {
  const r = rng(4);
  const course = tile(256, 256, (x, w, h) => {
    x.fillStyle = '#ecd9b4'; x.fillRect(0, 0, w, h);
    const rows = 8;
    for (let i = 0; i < rows; i++) for (let j = -1; j < 5; j++) {
      const bw = w / 4, bh = h / rows, ox = (i % 2) * bw / 2, v = r();
      x.fillStyle = `rgba(${150 + v * 70},${120 + v * 60},${80 + v * 45},${.1 + v * .16})`;
      x.fillRect(j * bw + ox + 1, i * bh + 1, bw - 2, bh - 2);
    }
    speckle(x, w, h, 1400, ['rgba(120,90,50,.16)', 'rgba(255,255,255,.3)'], r);
  }, { rx: 3.2, ry: 3.2 });
  const deck = tile(256, 256, (x, w, h) => { x.fillStyle = '#16314d'; x.fillRect(0, 0, w, h); speckle(x, w, h, 5000, ['rgba(255,255,255,.035)', 'rgba(0,0,0,.09)'], r, 1.2); }, { rx: .6, ry: .6 });
  return {
    stone: new THREE.MeshStandardMaterial({ map: course, bumpMap: course, bumpScale: .6, roughness: .82, vertexColors: true }),
    glass: new THREE.MeshStandardMaterial({ color: 0x1b3550, roughness: .1, metalness: .6, envMapIntensity: 1.1 }),
    lit: new THREE.MeshBasicMaterial({ vertexColors: true }),
    rail: new THREE.MeshStandardMaterial({ color: 0xbfd8ea, roughness: .06, metalness: .2, transparent: true, opacity: .26, depthWrite: false }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd9a652, roughness: .24, metalness: 1, envMapIntensity: 1.7 }),
    deck: new THREE.MeshStandardMaterial({ map: deck, roughness: .62, metalness: .1, envMapIntensity: .5 }),
    path: new THREE.MeshStandardMaterial({ map: course, color: 0xcdbd9f, roughness: .9 }),
    leaf: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x5b4431, roughness: .8 }),
    water: new THREE.MeshStandardMaterial({ color: 0x2f7f98, roughness: .05, metalness: .3, emissive: 0x0d4a60, emissiveIntensity: .8 })
  };
}

const WARM = [0xffd28a, 0xffc56e, 0xffe2b0, 0xffb95e];

/** One storey: slab, stone piers, glazing, some lit rooms, balconies on the front. */
function floorBatch(t, seed, lit) {
  const b = new Batch(), r = rng(seed), { w, d } = t;
  b.box('stone', w + .1, .055, d + .1, 0, .0275, 0);
  b.box('glass', w - .24, FH - .055, d - .24, 0, FH / 2 + .0275, 0);
  const y = .055 + (FH - .055) / 2, ph = FH - .055;
  const face = (len, place, balcony) => {
    const bays = Math.max(3, Math.round(len / .3)), step = len / bays;
    for (let i = 0; i <= bays; i++) place('stone', .075, ph, .1, -len / 2 + i * step, 0);
    for (let i = 0; i < bays; i++) {
      const cx = -len / 2 + (i + .5) * step;
      if (r() < lit) place('lit', step - .1, ph - .07, .012, cx, -.055, WARM[(r() * 4) | 0]);
      else if (r() < .35) place('stone', step - .02, ph * .4, .05, cx, -.03, undefined, -ph * .3);
    }
    if (balcony) {
      const bw = len * .42, sx = (r() < .5 ? -1 : 1) * len * .22;
      place('stone', bw, .035, .3, sx, .16, undefined, -ph / 2 - .01);
      place('rail', bw, .15, .012, sx, .3, undefined, -ph / 2 + .085);
      place('gold', bw + .01, .012, .018, sx, .3, undefined, -ph / 2 + .165);
    }
  };
  const put = (sx, sz, rot, off) => (key, w0, h0, d0, along, out, color, dy = 0) => {
    const o = off - .05 + out;
    const x = rot ? sx * o : along, z = rot ? along : sz * o;
    b.box(key, rot ? d0 : w0, h0, rot ? w0 : d0, x, y + dy, z, null, color ?? (key === 'stone' ? 0xffffff : undefined));
  };
  face(w - .04, put(0, 1, false, d / 2), true);
  face(w - .04, put(0, -1, false, d / 2), false);
  face(d - .04, put(1, 0, true, w / 2), false);
  face(d - .04, put(-1, 0, true, w / 2), false);
  // the gold corner lines draw the logo when the floors are stacked
  for (const s of [-1, 1]) b.box('gold', .05, FH + .002, .05, s * (w / 2 + .045), FH / 2, d / 2 + .06);
  return b;
}

/** The slanted glass roof storey. */
function roofBatch(t) {
  const b = new Batch(), { w, d, l, r } = t, W = w / 2;
  const s = new THREE.Shape([new THREE.Vector2(-W + .06, 0), new THREE.Vector2(W - .06, 0), new THREE.Vector2(W - .06, r), new THREE.Vector2(-W + .06, l)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - .12, bevelEnabled: false }); g.translate(0, 0, -(d - .12) / 2);
  b.box('stone', w + .1, .055, d + .1, 0, .0275, 0);
  b.add('glass', g);
  const ang = Math.atan2(r - l, w), len = Math.hypot(w + .1, r - l), my = (l + r) / 2 + .03;
  b.box('stone', len, .06, d + .1, 0, my, 0, [0, 0, ang]);
  b.box('gold', len + .05, .05, .05, 0, my + .01, d / 2 + .06, [0, 0, ang]);
  b.box('gold', .05, l + .06, .05, -W - .045, l / 2 + .02, d / 2 + .06);
  b.box('gold', .05, r + .06, .05, W + .045, r / 2 + .02, d / 2 + .06);
  const n = Math.round(w / .3);
  for (let i = 1; i < n; i++) { const x = -W + i * w / n, h = l + (r - l) * (i / n); b.box('gold', .014, h, .014, x, h / 2, d / 2 - .045); }
  b.box('lit', w - .5, Math.min(l, r) * .5, .012, 0, Math.min(l, r) * .35, d / 2 - .052, null, 0xffcf8c);
  return b;
}

export function makeComplex() {
  const group = new THREE.Group(), mats = materials();
  const litBase = [];

  /* plinth */
  const base = new Batch();
  base.cyl('deck', 6.3, 6.5, .5, 0, -.25, 0, 96);
  base.add('gold', new THREE.TorusGeometry(6.3, .035, 10, 160), 0, 0, 0, [Math.PI / 2, 0, 0]);
  base.add('gold', new THREE.TorusGeometry(6.52, .025, 10, 160), 0, -.49, 0, [Math.PI / 2, 0, 0]);
  base.box('path', 6.2, .02, .5, 0, .01, 3.55); base.box('path', .5, .02, 4.2, 2.95, .01, 1.75); base.box('path', .45, .02, 6, -3.15, .01, .7);
  base.box('path', 6.4, .02, .4, .1, .01, -3.35);
  base.soft('water', 1.9, .03, .8, 1.2, .015, 2.15, .02); base.box('path', 2.2, .03, 1.1, 1.2, .006, 2.15);
  base.box('gold', 6.9, .03, .05, .1, .015, 3.98);
  for (let i = 0; i < 4; i++) base.soft('stone', .16, .035, .34, .5 + i * .42, .04, 2.85, .015);
  const r = rng(12), tree = (x, z, s, cyp) => {
    base.cyl('wood', .02 * s, .03 * s, .28 * s, x, .14 * s, z, 6);
    const c = new THREE.Color().setHSL(.21 + r() * .07, .28 + r() * .1, .15 + r() * .09);
    if (cyp) base.ball('leaf', .15 * s, x, .52 * s, z, c, 1, 3, 1);
    else { base.ball('leaf', .23 * s, x, .42 * s, z, c, 1, .85, 1); base.ball('leaf', .16 * s, x + .13 * s, .35 * s, z + .07 * s, c, 1, .85, 1); base.ball('leaf', .15 * s, x - .12 * s, .36 * s, z - .06 * s, c, 1, .85, 1); }
  };
  const blocked = (x, z) => TOWERS.some(t => Math.abs(x - t.x) < t.w / 2 + .32 && Math.abs(z - t.z) < t.d / 2 + .38) || (Math.abs(x - 1.2) < 1.3 && Math.abs(z - 2.3) < .95);
  for (let i = 0; i < 150; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 5.9, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (blocked(x, z) || Math.abs(z - 3.55) < .4 || Math.abs(x - 2.95) < .36 && z > -.5 || Math.abs(x + 3.15) < .34 || Math.abs(z + 3.35) < .3 || Math.abs(z - 3.98) < .2) continue;
    tree(x, z, .7 + r() * .6, r() < .38);
  }
  group.add(base.build(mats));

  /* street lamps */
  const glow = glowTexture(), lamps = new THREE.Group();
  const lb = new Batch();
  [[-2.6, 3.2], [-1, 3.2], [.6, 3.2], [2.3, 3.2], [3.3, 1.8], [3.3, .3], [-3.5, 2], [-3.5, 0], [-3.5, -2]].forEach(([x, z]) => {
    lb.cyl('gold', .012, .016, .5, x, .25, z, 6); lb.ball('lit', .035, x, .52, z, 0xffdfa6);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffb75c, transparent: true, opacity: .42, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(.9); s.position.set(x, .5, z); lamps.add(s);
  });
  group.add(lb.build(mats), lamps);

  /* ring: open at the bottom, like the logo */
  const R = 5, open = 53.5 * Math.PI / 180, arc = Math.PI * 2 - open * 2;
  const ringGeo = new THREE.TorusGeometry(R, .085, 20, 260, arc);
  const ring = new THREE.Mesh(ringGeo, mats.gold);
  ring.rotation.z = -Math.PI / 2 + open; ring.position.y = R * Math.cos(open) + .02; ring.castShadow = true;
  const ringHolder = new THREE.Group(); ringHolder.add(ring); group.add(ringHolder);

  /* towers */
  const floors = [];
  TOWERS.forEach((t, ti) => {
    const variants = [0, 1, 2, 3].map(v => floorBatch(t, 31 * (ti + 1) + v, .3 + v * .07).build(mats));
    for (let i = 0; i <= t.n; i++) {
      const g = i === t.n ? roofBatch(t).build(mats) : variants[(i * 7 + ti) % 4].clone();
      const holder = new THREE.Group(); holder.add(g); group.add(holder);
      floors.push({ holder, t, ti, i, top: i === t.n });
    }
  });

  /* the apartment lives inside one storey of the tall tower */
  const apt = makeApartment();
  apt.group.scale.setScalar(APT_SCALE); apt.group.visible = false; group.add(apt.group);

  const warm = new THREE.PointLight(0xffb868, 14, 14, 1.6); warm.position.set(.9, 2.2, 7.2); group.add(warm);

  const picked = new THREE.Vector3();
  /** build 0..1 = floors dropping into place, open 0..1 = floors drifting apart, out 0..1 = the apartment sliding out */
  function pose({ build = 1, open: e = 0, out = 0, time = 0 }) {
    for (const f of floors) {
      const { t, ti, i } = f, k = t.n + 1;
      const s = easeOut(span(build, .12 + ti * .05 + (i / 17) * .55, .42 + ti * .05 + (i / 17) * .55));
      const gap = ti === PICK.tower ? 1.15 : .62;
      const y = i * FH * (1 + e * gap) + Math.sin(time * .7 + i * .5 + ti) * .012 * e;
      f.holder.position.set(t.x + (ti === PICK.tower ? 0 : (t.x - .4) * .22 * e), y + (1 - s) * (3 + i * .35), t.z + (ti === PICK.tower ? 0 : (t.z > 0 ? .5 : 0) * e));
      f.holder.rotation.y = (1 - s) * .9 * (i % 2 ? 1 : -1) + Math.sin(i * 1.3 + ti) * .05 * e;
      f.holder.scale.setScalar(.001 + .999 * clamp(s * 1.6));
      f.holder.visible = s > .001 && !(ti === PICK.tower && i === PICK.floor && out > .002);
      if (ti === PICK.tower && i > PICK.floor) f.holder.position.y += out * 1.4;
    }
    const t = TOWERS[PICK.tower], o = smooth(clamp(out));
    apt.group.visible = out > .002;
    apt.group.position.set(t.x + o * 3.3, PICK.floor * FH * (1 + e * 1.15) + .02 + o * .1, t.z + o * 4.2);
    apt.group.rotation.y = 0;
    const rb = easeOut(span(build, 0, .5));
    ringGeo.setDrawRange(0, Math.floor(ringGeo.index.count * rb / 3) * 3);
    const fly = smooth(clamp(out * 1.5)); ringHolder.scale.setScalar(1 + e * .32 + fly * 5); ringHolder.position.y = e * .3 + fly * 9; ringHolder.visible = fly < .995;
    apt.group.getWorldPosition(picked);
  }

  /** night 0..1 */
  function light(night) {
    mats.lit.color.setScalar(.5 + night * 1.0);
    lamps.children.forEach(s => { s.material.opacity = .05 + night * .4; });
    warm.intensity = night * 6;
    mats.glass.color.lerpColors(new THREE.Color(0x7fa6c4), new THREE.Color(0x1b3550), night);
    apt.light(night);
  }

  return { group, pose, light, apt, aptScale: APT_SCALE, aptCenter: picked, floors, mats };
}
export { APT_W, APT_D, FH };
