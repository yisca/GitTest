import * as THREE from 'three';
import { Batch, rng, tile, glowTexture, clamp, span, smooth, easeOut } from './util.js';

/* A relief model from the coast to the Jerusalem hills, on the same round plinth as the logo model.
   City positions are real coordinates; heights are exaggerated and the ridges are illustrative. */
const LON0 = 34.985, LAT0 = 31.895, K = 9 / .315, KX = K * Math.cos(LAT0 * Math.PI / 180), R = 9;
export const toMap = (lon, lat) => [(lon - LON0) * KX, -(lat - LAT0) * K];
const COAST = [[31.55, 34.50], [31.70, 34.585], [31.80, 34.645], [31.90, 34.695], [32.0, 34.735], [32.08, 34.765], [32.25, 34.825]];
function coastX(z) { const lat = LAT0 - z / K; for (let i = 1; i < COAST.length; i++) if (lat <= COAST[i][0]) { const [a, x] = COAST[i - 1], [b, y] = COAST[i]; return (x + (y - x) * (lat - a) / (b - a) - LON0) * KX; } return (34.825 - LON0) * KX; }

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const ridge = (x, y) => { let a = .6, f = 1, s = 0; for (let o = 0; o < 4; o++) { s += a * (1 - Math.abs(noise(x * f, y * f) * 2 - 1)); a *= .5; f *= 2.05; } return s; };

export const CITIES = [
  { id: 'jlm', lon: 35.214, lat: 31.765, n: 4 },
  { id: 'lod', lon: 34.890, lat: 31.951, n: 4 },
  { id: 'rehovot', lon: 34.803, lat: 31.890, n: 1 },
  { id: 'batyam', lon: 34.748, lat: 32.012, n: 1 }
];
const cityXZ = CITIES.map(c => toMap(c.lon, c.lat));

export function ground(x, z) {
  const cx = coastX(z), inland = x - cx;
  if (inland < 0) return Math.max(-.12, .02 + inland * .22);
  const plain = smooth(span(inland, 0, 6)) * .2 + noise(x * .8, z * .8) * .08 * span(inland, .2, 2);
  const hills = smooth(span(x, 1.2, 6.2)) * (1 - .5 * smooth(span(x, 7, 10)));
  let h = plain + hills * (.5 + 1.35 * ridge(x * .34 + 3.1, z * .42 + 7.7) * .85);
  for (const [px, pz] of cityXZ) { const d = Math.hypot(x - px, z - pz), k = 1 - smooth(span(d, .75, 1.7)); if (k > 0) h = h * (1 - k) + k * cityH(px, pz); }
  return h * smooth(span(inland, 0, .35)) + .02;
}
const hc = new Map();
function cityH(px, pz) { const k = px + '|' + pz; if (!hc.has(k)) { const hills = smooth(span(px, 1.2, 6.2)); hc.set(k, .14 + hills * 1.35); } return hc.get(k); }

export function makeMap() {
  const group = new THREE.Group(), r = rng(9);

  /* terrain disc: rings of vertices so the edge is a clean circle */
  const seg = 260, rings = 150, pos = [], idx = [];
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) { const rad = R * i / rings, a = j / seg * Math.PI * 2, x = Math.cos(a) * rad, z = Math.sin(a) * rad; pos.push(x, ground(x, z), z); }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .74, metalness: .1, envMapIntensity: .5 });
  const lines = { value: 1 };
  mat.onBeforeCompile = s => {
    s.uniforms.uLines = lines;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uLines;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float hh = clamp(vP.y / 1.9, 0., 1.);
        diffuseColor.rgb = mix(vec3(.012,.028,.062), vec3(.105,.120,.145), smoothstep(.1, .95, hh));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.34,.33,.32), (1. - smoothstep(0., .06, vP.y - .02)) * .6);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float k = vP.y * 11.; float f = abs(fract(k - .5) - .5) / max(fwidth(k), 1e-4);
        float l = (1. - smoothstep(.35, 1.25, f)) * smoothstep(.02, .1, vP.y) * (1. - smoothstep(.35, .9, fwidth(k)));
        totalEmissiveRadiance += vec3(.30,.44,.66) * l * .7 * uLines;`);
  };
  const terrain = new THREE.Mesh(g, mat); terrain.receiveShadow = terrain.castShadow = true; group.add(terrain);

  /* rim: the cut edge of the model */
  const rim = [], ri = [];
  for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R; rim.push(x, Math.max(ground(x, z), 0), z, x, -.7, z); }
  for (let j = 0; j < seg; j++) { const a = j * 2; ri.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rim, 3)); rg.setIndex(ri); rg.computeVertexNormals();
  group.add(new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: 0x15273f, roughness: .5, metalness: .3, side: THREE.DoubleSide })));
  const steel = new THREE.MeshStandardMaterial({ color: 0xc3ccd6, roughness: .25, metalness: 1, envMapIntensity: 1.6 });
  for (const [rad, y, t] of [[R + .02, -.7, .05], [R + .42, -.72, .03]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(rad, t, 12, 240), steel); m.rotation.x = Math.PI / 2; m.position.y = y; group.add(m); }
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(R + .42, R + .6, .4, 120), new THREE.MeshStandardMaterial({ color: 0x101f34, roughness: .45, metalness: .3 })); plinth.position.y = -.93; plinth.receiveShadow = true; group.add(plinth);

  /* sea */
  const seaMat = new THREE.MeshStandardMaterial({ color: 0x0c2f4f, roughness: .42, metalness: .35, envMapIntensity: .8 }), t0 = { value: 0 };
  seaMat.onBeforeCompile = s => {
    s.uniforms.uT = t0;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uT;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec2 q = vP.xy * 11.; float w1 = cos(q.x * 1.3 + q.y * .7 + uT) + cos(q.x * -.8 + q.y * 1.9 + uT * 1.3); float w2 = cos(q.y * 1.7 - q.x * .5 + uT * .9) + cos(q.x * 2.1 + uT * .7);
        normal = normalize(normal + vec3(w1, w2, 0.) * .007);`);
  };
  const sea = new THREE.Mesh(new THREE.CircleGeometry(R, 120), seaMat); sea.rotation.x = -Math.PI / 2; sea.position.y = 0; sea.receiveShadow = true; group.add(sea);

  /* city clusters: one building for every project */
  const facade = tile(128, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 18; j++) if (r() < .55) { x.fillStyle = ['#ffcf86', '#ffe0ae', '#e9a653'][(r() * 3) | 0]; x.fillRect(4 + i * 15.5, 5 + j * 14, 9, 8); } });
  const roof = new THREE.MeshStandardMaterial({ color: 0xe2602a, roughness: .45, emissive: 0x7a2a0a, emissiveIntensity: .5 });
  const stone = new THREE.MeshStandardMaterial({ color: 0xdfe4ea, roughness: .8 });
  const glowTex = glowTexture(), pins = [];
  const bGeo = new THREE.BoxGeometry(1, 1, 1); bGeo.translate(0, .5, 0);
  CITIES.forEach((c, ci) => {
    const [x, z] = cityXZ[ci], y = ground(x, z), pin = new THREE.Group(); pin.position.set(x, y, z);
    const spots = c.n === 1 ? [[0, 0, 1.25]] : c.n === 3 ? [[-.27, .16, .82], [.27, .2, .62], [.02, -.28, 1.12]] : [[-.32, .2, .78], [.05, .32, .56], [.36, .02, .92], [-.04, -.3, 1.22]];
    const blds = spots.map(([bx, bz, h]) => {
      const fac = new THREE.MeshStandardMaterial({ color: 0xc9d2dd, roughness: .6, emissive: 0xffffff, emissiveMap: facade.clone(), emissiveIntensity: .95 });
      fac.emissiveMap.repeat.set(.6, h * .62); fac.emissiveMap.offset.set(r(), r());
      const m = new THREE.Mesh(bGeo, [fac, fac, stone, stone, fac, fac]); m.scale.set(.27, h, .24); m.position.set(bx, 0, bz); m.castShadow = true; m.userData.h = h;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.08, .025, 1.08), roof); cap.position.y = 1; m.add(cap); pin.add(m); return m;
    });
    for (let i = 0; i < 20; i++) { const a = r() * 6.28, d = .5 + r() * .55, m = new THREE.Mesh(bGeo, stone); m.scale.set(.06 + r() * .07, .05 + r() * .14, .06 + r() * .07); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); m.rotation.y = r(); m.castShadow = true; pin.add(m); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.92, .022, 10, 90), new THREE.MeshBasicMaterial({ color: 0xff8a4a, transparent: true })); ring.rotation.x = Math.PI / 2; ring.position.y = .04; pin.add(ring);
    const pulse = new THREE.Mesh(new THREE.RingGeometry(.97, 1, 80), new THREE.MeshBasicMaterial({ color: 0xff8a4a, transparent: true, side: THREE.DoubleSide, depthWrite: false })); pulse.rotation.x = -Math.PI / 2; pulse.position.y = .05; pin.add(pulse);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff7a35, transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(3.4); halo.position.y = .4; pin.add(halo);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.7, 12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .8; hit.userData.city = ci; pin.add(hit);
    group.add(pin); pins.push({ pin, blds, ring, pulse, halo, hit, k: 0 });
  });

  /* reference points */
  const refs = new Batch(); const other = [[34.782, 32.082], [34.887, 32.003], [35.01, 31.90]];
  other.forEach(([lo, la]) => { const [x, z] = toMap(lo, la); refs.cyl('dot', .05, .05, .05, x, ground(x, z) + .03, z, 16); });
  group.add(refs.build({ dot: new THREE.MeshBasicMaterial({ color: 0xb9c6d6 }) }, { cast: false }));

  /* a thin orange line from the coast up to Jerusalem */
  const order = [3, 2, 1, 0], pts = [];
  order.forEach((ci, i) => { const [x, z] = cityXZ[ci]; if (i) { const [px, pz] = cityXZ[order[i - 1]]; for (let k = 1; k < 26; k++) { const t = k / 26, mx = px + (x - px) * t, mz = pz + (z - pz) * t; pts.push(new THREE.Vector3(mx, Math.max(ground(mx, mz), 0) + .1 + Math.sin(t * Math.PI) * (i === 3 ? 1.1 : .55), mz)); } } pts.push(new THREE.Vector3(x, ground(x, z) + .08, z)); });
  const routeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, .02, 6);
  const route = new THREE.Mesh(routeGeo, new THREE.MeshBasicMaterial({ color: 0xff8242, transparent: true, opacity: .9 })); group.add(route);

  function update(time, active, reveal) {
    t0.value = time * .8;
    routeGeo.setDrawRange(0, Math.floor(routeGeo.index.count * easeOut(clamp(reveal * 1.2)) / 3) * 3);
    pins.forEach((p, i) => {
      const on = active === i ? 1 : 0; p.k += (on - p.k) * .1;
      const grow = easeOut(span(reveal, i * .12, i * .12 + .5));
      p.blds.forEach(m => { m.scale.y = m.userData.h * (.02 + grow * (1 + p.k * .4)); });
      const ph = (time * .5 + i * .25) % 1; p.pulse.scale.setScalar(1 + ph * (.5 + p.k * .6)); p.pulse.material.opacity = (1 - ph) * (.25 + p.k * .6);
      p.ring.material.opacity = .45 + p.k * .55; p.halo.material.opacity = .16 + p.k * .34;
    });
  }
  const anchors = CITIES.map((c, i) => { const [x, z] = cityXZ[i]; return new THREE.Vector3(x, ground(x, z), z); });
  const refAnchors = other.map(([lo, la]) => { const [x, z] = toMap(lo, la); return new THREE.Vector3(x, ground(x, z) + .1, z); });
  return { group, update, anchors, refAnchors, pins };
}
