import * as THREE from 'three';
import { Batch, rng, tile, speckle, glowTexture, clamp, span, easeOut } from './util.js';
import { makeApartment, APT_W } from './apartment.js';

/* The Lahav logo as an architect's model: a steel blade for a tower, and beside it the orange house.
   All outlines come from the logo file itself (assets/logo/lahav-icon-light.svg), in its own units. */
export const HEIGHT = 10.6;
const U = HEIGHT / 766, X = x => (x - 1769) * U, Y = y => (896 - y) * U;
const OUTER = [[1555, 614.9], [1555, 428.1], [1617.8, 262.6], [1759.5, 130]], RIDGE = [[1664.6, 557.4], [1664.6, 286.6], [1740.9, 164.6], [1759.5, 130]], EDGE = 1759.5;
const at = (P, t, k) => (1 - t) ** 3 * P[0][k] + 3 * (1 - t) ** 2 * t * P[1][k] + 3 * (1 - t) * t * t * P[2][k] + t ** 3 * P[3][k];
/** x of a logo curve at a height: straight up to the curve's start, then along the curve */
function curveX(P, y) { if (y >= P[0][1]) return P[0][0]; let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (at(P, m, 1) > y) a = m; else b = m; } return at(P, (a + b) / 2, 0); }

/** The blade: four faces that meet on a ridge, so it is sharp from every side. */
export function bladeFaces(depth = 1.05, rows = 90) {
  const cut = []; // left edge, front ridge, right edge, back ridge at every height
  for (let i = 0; i <= rows; i++) {
    const y = 896 - 766 * (1 - (1 - i / rows) ** 1.35), l = curveX(OUTER, y), m = curveX(RIDGE, y), d = depth * ((EDGE - l) / 204.5) ** .85;
    cut.push([[X(l), 0], [X(m), d], [X(EDGE), 0], [X(m), -d]].map(([x, z]) => [x, Y(y), z]));
  }
  return [0, 1, 2, 3].map(f => {
    const pos = [], idx = [], g = new THREE.BufferGeometry();
    cut.forEach(c => pos.push(...c[f], ...c[(f + 1) % 4]));
    for (let i = 0; i < rows; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  });
}
export function ridgeLine(depth = 1.05, r = .016) {
  const p = []; for (let i = 0; i <= 80; i++) { const y = 896 - 764 * i / 80, l = curveX(OUTER, y); p.push(new THREE.Vector3(X(curveX(RIDGE, y)), Y(y), depth * ((EDGE - l) / 204.5) ** .85)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 160, r, 6);
}
const PANES = [[1835, 677, 1878, 737], [1894, 677, 1937.5, 737], [1835, 759, 1878, 814], [1894, 759, 1937.5, 814]];
/** The house: a slanted roof and four windows cut right through. */
export function houseGeometry(depth = 2, bevel = .035) {
  const p = (x, y) => new THREE.Vector2(X(x), Y(y)), s = new THREE.Shape([p(1788.5, 896), p(1983, 896), p(1983, 658.5), p(1788.5, 441)]);
  s.holes = PANES.map(([a, b, c, d]) => new THREE.Path([p(a, d), p(a, b), p(c, b), p(c, d)]));
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3 }); g.translate(0, 0, -depth / 2 + bevel); return g;
}

export const STEEL = plain => {
  if (plain) return new THREE.MeshPhysicalMaterial({ color: 0xced3d9, metalness: 1, roughness: .3, envMapIntensity: 1.5 });
  // a slow run of light and shade up the metal, one tile for the whole height
  const sheen = tile(8, 512, (x, w, h) => { const g = x.createLinearGradient(0, h, 0, 0); [[0, '#a8adb4'], [.1, '#83898f'], [.26, '#a4a9b0'], [.44, '#f6f7f8'], [.54, '#ffffff'], [.66, '#c6cacf'], [.82, '#8b9198'], [1, '#eceef0']].forEach(([t, c]) => g.addColorStop(t, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); }, { rx: 1, ry: 1 / HEIGHT });
  return new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: sheen, metalness: 1, roughness: .3, envMapIntensity: 1.5 });
};
/** A photo studio for the metal to reflect: a big soft light on the left, a narrow one on the right, night around them. */
export function studio(renderer) {
  const s = new THREE.Scene(), box = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: 0x39424f, side: THREE.BackSide })));
  box(13, 15, -11, 3, 7, 0xffffff, 1.75); box(4, 15, 12, 2, 3, 0xf0f3f7, 1.3); box(9, 12, 6, 2, 13, 0x97a1ae, .6); box(16, 6, 0, 14, 0, 0xffffff, 1.5); box(14, 8, 0, 3, -14, 0xbfd0e6, 1.4);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .03).texture; return t;
}
export const ORANGE = () => new THREE.MeshPhysicalMaterial({ color: 0xdb5a1e, metalness: .12, roughness: .42, clearcoat: .55, clearcoatRoughness: .3, envMapIntensity: 1.25 });

function materials() {
  const r = rng(4);
  const deck = tile(256, 256, (x, w, h) => { x.fillStyle = '#14263d'; x.fillRect(0, 0, w, h); speckle(x, w, h, 5000, ['rgba(255,255,255,.035)', 'rgba(0,0,0,.09)'], r, 1.2); }, { rx: .6, ry: .6 });
  return {
    steel: STEEL(), orange: ORANGE(),
    trim: new THREE.MeshStandardMaterial({ color: 0xc3ccd6, roughness: .22, metalness: 1, envMapIntensity: 1.8 }),
    line: new THREE.MeshBasicMaterial({ color: 0xf2f6fa }),
    town: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .15, envMapIntensity: .7 }),
    deck: new THREE.MeshStandardMaterial({ map: deck, roughness: .6, metalness: .15, envMapIntensity: .5 }),
    path: new THREE.MeshStandardMaterial({ color: 0x33486a, roughness: .85 }),
    lit: new THREE.MeshBasicMaterial({ vertexColors: true }),
    leaf: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x4a3a2e, roughness: .8 })
  };
}

const APT_SCALE = 2.2 / APT_W, WARM = [0xffd28a, 0xffc56e, 0xffe2b0, 0xffb95e];

export function makeModel() {
  const group = new THREE.Group(), model = new THREE.Group(), mats = materials(), R = 6.1; group.add(model);

  /* plinth, paths, lamps, trees and a small town of the same slanted houses */
  const b = new Batch(), r = rng(12);
  b.cyl('deck', R, R + .2, .5, 0, -.25, 0, 96);
  b.add('orange', new THREE.TorusGeometry(R, .04, 10, 180), 0, 0, 0, [Math.PI / 2, 0, 0]);
  b.add('trim', new THREE.TorusGeometry(R + .22, .025, 10, 180), 0, -.49, 0, [Math.PI / 2, 0, 0]);
  b.box('path', 9.4, .02, .5, 0, .01, 2.7); b.box('path', .5, .02, 3.4, 1.65, .01, 4.1); b.box('path', .42, .02, 7.2, -4.1, .01, -.4); b.box('path', 8.6, .02, .4, 0, .01, -2.6);
  const small = (x, z, w, d, h, flip, turn) => {
    const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h * (flip ? 1 : .56)], [-w / 2, h * (flip ? .56 : 1)]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
    b.add('town', g, x, 0, z, [0, turn, 0], [0x2b3f5e, 0x33486a, 0x3c5478, 0x8d9db3][(r() * 4) | 0]);
    const n = Math.max(1, Math.round(w / .24)), m = Math.max(1, Math.floor(h * .56 / .24)), c = Math.cos(turn), q = Math.sin(turn);
    for (const side of [1, -1]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (r() < .5) { const lx = (i + .5) * w / n - w / 2, lz = side * (d / 2 + .004); b.box('lit', .09, .11, .01, x + lx * c + lz * q, .13 + j * .22, z - lx * q + lz * c, [0, turn, 0], WARM[(r() * 4) | 0]); }
  };
  const taken = [];
  const free = (x, z, d) => Math.hypot(x, z) < R - .45 && !(Math.abs(x) < 3.35 && z > -1.7 && z < 5.2) && Math.abs(z - 2.7) > .38 + d && Math.abs(x + 4.1) > .3 + d && Math.abs(z + 2.6) > .3 + d && !taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + d);
  for (let i = 0; i < 900 && taken.length < 34; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * R, x = Math.cos(a) * q, z = Math.sin(a) * q, w = .5 + r() * .45; if (!free(x, z, w * .62)) continue; taken.push([x, z, w * .62]); small(x, z, w, .45 + r() * .35, .55 + r() * r() * 1.9, r() < .5, (r() - .5) * .25); }
  const tree = (x, z, s, tall) => {
    b.cyl('wood', .02 * s, .03 * s, .28 * s, x, .14 * s, z, 6); const c = new THREE.Color().setHSL(.33 + r() * .08, .2 + r() * .1, .13 + r() * .08);
    if (tall) b.ball('leaf', .15 * s, x, .52 * s, z, c, 1, 3, 1); else { b.ball('leaf', .23 * s, x, .42 * s, z, c, 1, .85, 1); b.ball('leaf', .16 * s, x + .13 * s, .35 * s, z + .07 * s, c, 1, .85, 1); }
  };
  const clear = (x, z) => Math.hypot(x, z) < R - .25 && !(x > -3.2 && x < 3.2 && z > -1.35 && z < 1.35) && Math.abs(z - 2.7) > .4 && !(Math.abs(x - 1.65) < .42 && z > 2.4) && Math.abs(x + 4.1) > .33 && Math.abs(z + 2.6) > .32 && !taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + .14);
  for (let i = 0; i < 190; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * R, x = Math.cos(a) * q, z = Math.sin(a) * q; if (clear(x, z)) tree(x, z, .65 + r() * .5, r() < .4); }
  const glow = glowTexture(), lamps = new THREE.Group();
  [[-3.2, 2.35], [-1.6, 2.35], [0, 2.35], [2.3, 2.35], [3.9, 2.35], [1.25, 3.6], [2.05, 4.6], [-3.75, .6], [-3.75, -1.2]].forEach(([x, z]) => {
    b.cyl('trim', .012, .016, .5, x, .25, z, 6); b.ball('lit', .035, x, .52, z, 0xffdfa6);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xff9a52, transparent: true, opacity: .42, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(.9); s.position.set(x, .5, z); lamps.add(s);
  });
  model.add(b.build(mats, { noCast: ['lit', 'line'] }), lamps);

  /* the blade is drawn up out of the ground; what is still below is cut away */
  const ground = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)]; for (const m of [mats.steel, mats.line]) m.clippingPlanes = ground;
  const bb = new Batch(); bladeFaces().forEach(g => bb.add('steel', g)); bb.add('line', ridgeLine());
  const blade = bb.build(mats, { noCast: ['line'] }); model.add(blade);
  const hb = new Batch(); hb.add('orange', houseGeometry());
  hb.box('lit', X(1937.5) - X(1835) + .1, Y(677) - Y(814) + .1, .05, (X(1937.5) + X(1835)) / 2, (Y(677) + Y(814)) / 2, -.25, null, 0xffc77e);
  const house = hb.build(mats); model.add(house);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xff8f45, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(3.6); halo.position.set((X(1937.5) + X(1835)) / 2, (Y(677) + Y(814)) / 2, 1.15); house.add(halo);

  /* one light travels up the ridge, like light along a knife */
  const glint = new THREE.PointLight(0xdfeaff, 0, 9, 1.5); model.add(glint);

  const apt = makeApartment(); apt.group.scale.setScalar(APT_SCALE); apt.group.visible = false; group.add(apt.group);
  const center = new THREE.Vector3(0, 0, 0);

  /** build 0..1 = the logo rising out of the plinth */
  function pose({ build = 1, time = 0 }) {
    model.visible = true; apt.group.visible = false;
    const k = easeOut(span(build, .05, .8)), h = easeOut(span(build, .5, 1));
    blade.position.y = -(1 - k) * (HEIGHT + .1); house.position.y = (1 - h) * 3.4; house.scale.setScalar(.001 + .999 * clamp(h * 1.4)); house.visible = h > .001;
    const g = (time * .16) % 1, y = g * 1.5 * HEIGHT; glint.position.set(X(1700) - .9, y, 2.6); glint.intensity = build < 1 ? 0 : 13 * Math.sin(Math.min(1, y / HEIGHT) * Math.PI);
    lamps.children.forEach(s => { s.material.opacity = .4; }); mats.lit.color.setScalar(1.35);
  }
  function inside() { model.visible = false; apt.group.visible = true; apt.light(0); }
  return { group, pose, inside, apt, aptScale: APT_SCALE, aptCenter: center, mats };
}
