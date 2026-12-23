import * as THREE from 'three';
import { Batch, rng, glowTexture } from './util.js';
import { TOWERS } from './complex.js';

/* The key: its head is the logo ring with the skyline inside. */
export function makeKey() {
  const group = new THREE.Group(), key = new THREE.Group(), b = new Batch();
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xdba750, roughness: .2, metalness: 1, envMapIntensity: 1.9, clearcoat: .5, clearcoatRoughness: .15 });
  b.add('gold', new THREE.TorusGeometry(1.5, .13, 28, 140), 0, 0, 0);
  // skyline, drawn as the logo draws it: outlines only
  const s = .27, by = -.92, line = (x1, y1, x2, y2, z, t = .062) => { const len = Math.hypot(x2 - x1, y2 - y1); b.soft('gold', len + t, t, .1, (x1 + x2) / 2, (y1 + y2) / 2, z, .025, [0, 0, Math.atan2(y2 - y1, x2 - x1)]); };
  TOWERS.forEach((t, i) => { const l = (t.x - t.w / 2) * s, r = (t.x + t.w / 2) * s, h = t.n * .36, z = [.09, .03, -.03, .03][i]; line(l, by, l, by + (h + t.l) * s, z); line(r, by, r, by + (h + t.r) * s, z); line(l, by + (h + t.l) * s, r, by + (h + t.r) * s, z); });
  line(-1.16, by, 1.16, by, 0, .085);
  b.cyl('gold', .13, .13, 3.5, 0, -3.3, 0, 40); b.cyl('gold', .22, .27, .3, 0, -1.72, 0, 40); b.cyl('gold', .2, .2, .09, 0, -2.02, 0, 40); b.cyl('gold', .17, .17, .06, 0, -2.18, 0, 40); b.ball('gold', .15, 0, -5.06, 0);
  b.soft('gold', .82, .24, .13, .42, -4.72, 0, .025); b.soft('gold', .6, .2, .13, .33, -4.36, 0, .025); b.soft('gold', .82, .16, .13, .42, -4.06, 0, .025); b.soft('gold', .13, .34, .13, .76, -4.6, 0, .025);
  b.add('gold', new THREE.TorusGeometry(.2, .045, 14, 40), 0, 1.78, 0);
  key.add(b.build({ gold })); key.position.y = 1.75; group.add(key);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xc78a35, transparent: true, opacity: .13, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(20); glow.position.set(0, .4, -3); group.add(glow);
  const r = rng(3), n = 150, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (r() - .5) * 13; p[i * 3 + 1] = (r() - .5) * 11; p[i * 3 + 2] = (r() - .5) * 8 - 1; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffd794, size: .035, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); group.add(dust);
  function update(time, spin, lean = .16) { key.rotation.order = 'ZYX'; key.rotation.y = spin; key.rotation.z = lean + Math.sin(time * .6) * .025; key.position.y = 1.75 + Math.sin(time * .8) * .07; dust.rotation.y = time * .02; }
  return { group, update };
}
