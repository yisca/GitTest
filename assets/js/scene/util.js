import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const span = (v, a, b) => clamp((v - a) / (b - a));
export const smooth = t => t * t * (3 - 2 * t);
export const easeOut = t => 1 - Math.pow(1 - t, 3);

/** Seeded random, so the model looks the same on every visit. */
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Collects many small parts and merges them into one mesh per material. */
export class Batch {
  constructor() { this.parts = {}; }
  add(key, geo, x = 0, y = 0, z = 0, r, color) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
    const m = new THREE.Matrix4();
    if (r) m.makeRotationFromEuler(new THREE.Euler(r[0] || 0, r[1] || 0, r[2] || 0));
    m.setPosition(x, y, z);
    g.applyMatrix4(m);
    const n = g.attributes.position.count, c = new Float32Array(n * 3), col = new THREE.Color(color === undefined ? 0xffffff : color);
    for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    (this.parts[key] ||= []).push(g);
    return this;
  }
  box(key, w, h, d, x, y, z, r, color) { return this.add(key, new THREE.BoxGeometry(w, h, d), x, y, z, r, color); }
  soft(key, w, h, d, x, y, z, rad = .05, r, color) {
    return this.add(key, new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, w / 2.01, h / 2.01, d / 2.01)), x, y, z, r, color);
  }
  cyl(key, r1, r2, h, x, y, z, seg = 20, r, color) { return this.add(key, new THREE.CylinderGeometry(r1, r2, h, seg), x, y, z, r, color); }
  ball(key, rad, x, y, z, color, sx = 1, sy = 1, sz = 1) { const g = new THREE.SphereGeometry(rad, 14, 10); g.scale(sx, sy, sz); return this.add(key, g, x, y, z, null, color); }
  build(mats, { cast = true, receive = true, noCast = ['lit', 'rail'] } = {}) {
    const group = new THREE.Group();
    for (const key in this.parts) {
      const g = mergeGeometries(this.parts[key], false);
      boxUV(g);
      const mesh = new THREE.Mesh(g, mats[key]);
      mesh.castShadow = cast && !noCast.includes(key);
      mesh.receiveShadow = receive;
      mesh.name = key;
      group.add(mesh);
    }
    return group;
  }
}

/** World-size UVs, so textures keep one scale on every part. */
function boxUV(g) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/** Draws a small tile on a canvas and returns it as a repeating texture. */
export function tile(w, h, draw, { rx = 1, ry = 1, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function speckle(ctx, w, h, n, colors, rnd, size = 1.4) {
  for (let i = 0; i < n; i++) { ctx.fillStyle = colors[(rnd() * colors.length) | 0]; ctx.fillRect(rnd() * w, rnd() * h, size, size); }
}

/** Soft round glow used under lamps and pins. */
export function glowTexture() {
  return tile(128, 128, (x, w) => {
    const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, w);
  });
}
