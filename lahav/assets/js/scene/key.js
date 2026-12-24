import * as THREE from 'three';
import { Batch, rng, glowTexture } from './util.js';
import { bladeFaces, ridgeLine, houseGeometry, STEEL, ORANGE, HEIGHT } from './logo.js';

/* The key: steel, with the logo inside its head and teeth cut on the same slant as the roof. */
export function makeKey() {
  const group = new THREE.Group(), key = new THREE.Group(), b = new Batch();
  const steel = STEEL(true); const orange = ORANGE(), line = new THREE.MeshBasicMaterial({ color: 0xf2f6fa });
  b.add('steel', new THREE.TorusGeometry(1.5, .13, 28, 140), 0, 0, 0);
  const s = .205, by = -1.07, put = (k, g) => { g.scale(s, s, s); b.add(k, g, -.02, by + .02, 0); };
  bladeFaces(.95).forEach(g => put('steel', g)); put('line', ridgeLine(.95, .03)); put('orange', houseGeometry(1.5, .05));
  b.soft('steel', 2.24, .1, .34, 0, by - .03, 0, .03);
  b.cyl('steel', .13, .13, 3.5, 0, -3.3, 0, 40); b.cyl('steel', .22, .27, .3, 0, -1.72, 0, 40); b.cyl('orange', .205, .205, .1, 0, -2.02, 0, 40); b.cyl('steel', .17, .17, .06, 0, -2.18, 0, 40);
  const tooth = (y, w, h, cut) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [w - cut, 0], [w, cut], [w, h], [0, h]].map(p => new THREE.Vector2(...p))), { depth: .1, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }); b.add('steel', g, .05, y, -.05); };
  tooth(-4.98, .86, .3, .2); tooth(-4.5, .62, .24, .16); tooth(-4.1, .8, .2, .13);
  b.cyl('steel', 0, .13, .26, 0, -5.18, 0, 40, [Math.PI, 0, 0]); b.add('steel', new THREE.TorusGeometry(.2, .045, 14, 40), 0, 1.78, 0);
  key.add(b.build({ steel, orange, line }, { noCast: ['line'] })); key.position.y = 1.75; group.add(key);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0x4a6c9c, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(20); glow.position.set(0, .4, -3); group.add(glow);
  const r = rng(3), n = 150, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (r() - .5) * 13; p[i * 3 + 1] = (r() - .5) * 11; p[i * 3 + 2] = (r() - .5) * 8 - 1; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffa06a, size: .035, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); group.add(dust);
  function update(time, spin, lean = .16) { key.rotation.order = 'ZYX'; key.rotation.y = spin; key.rotation.z = lean + Math.sin(time * .6) * .025; key.position.y = 1.75 + Math.sin(time * .8) * .07; dust.rotation.y = time * .02; }
  return { group, update, steel };
}
