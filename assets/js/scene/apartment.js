import * as THREE from 'three';
import { Batch, rng, tile, speckle, glowTexture } from './util.js';

/* A furnished apartment in metres, open from above. Every professional in the BE CAL network has a place in it. */
export const APT_W = 12, APT_D = 9.4;
const W = APT_W / 2, D = APT_D / 2;

/** pos = where the marker sits, cam = camera offset from the marker (metres) */
export const SPOTS = [
  { id: 'design', pos: [-3.1, .75, 2.1], cam: [2.2, 3.5, 5.4] },
  { id: 'kitchen', pos: [-3.7, 1.0, -2.0], cam: [3.6, 2.9, 4.8] },
  { id: 'ac', pos: [-5.7, 2.15, 1.7], cam: [5.4, 1.5, 3.0] },
  { id: 'law', pos: [-.35, .85, -.35], cam: [1.2, 2.7, 4.3] },
  { id: 'closet', pos: [3.6, 1.3, .62], cam: [-1.2, 3.0, 4.9] },
  { id: 'shower', pos: [5.0, 1.15, -3.45], cam: [-2.0, 3.0, 4.9] },
  { id: 'pros', pos: [.85, 1.2, -4.45], cam: [1.0, 2.4, 5.2] }
];

export function makeApartment() {
  const r = rng(77), b = new Batch();
  const oak = tile(512, 512, (x, w, h) => {
    const rows = 8;
    for (let i = 0; i < rows; i++) { let px = -r() * 200; while (px < w) { const len = 150 + r() * 160, l = 58 + r() * 9; x.fillStyle = `hsl(32,${32 + r() * 8}%,${l}%)`; x.fillRect(px, i * h / rows, len - 1.5, h / rows - 1.5); for (let k = 0; k < 7; k++) { x.fillStyle = `rgba(95,60,25,${.03 + r() * .06})`; x.fillRect(px, i * h / rows + r() * h / rows, len, 1 + r() * 2); } px += len; } }
  }, { rx: .42, ry: .42 });
  const marble = tile(512, 512, (x, w, h) => { x.fillStyle = '#ece6dc'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(130,115,95,${.05 + r() * .14})`; x.lineWidth = .6 + r() * 2; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 9; k++) { px += 30 + r() * 50; py += (r() - .5) * 70; x.lineTo(px, py); } x.stroke(); } }, { rx: .4, ry: .4 });
  const tiles = tile(256, 256, (x, w, h) => { x.fillStyle = '#d9cfbf'; x.fillRect(0, 0, w, h); speckle(x, w, h, 2200, ['rgba(110,90,60,.18)', 'rgba(255,255,255,.4)'], r, 1.6); x.strokeStyle = 'rgba(120,105,85,.35)'; x.lineWidth = 2; x.strokeRect(0, 0, w, h); }, { rx: 1.3, ry: 1.3 });
  const rug = tile(256, 256, (x, w, h) => { x.fillStyle = '#d8cbb4'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(15,41,67,.28)'; x.lineWidth = 3; for (let i = -8; i < 9; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + w, h); x.moveTo(i * 32 + w, 0); x.lineTo(i * 32, h); x.stroke(); } speckle(x, w, h, 5000, ['rgba(255,255,255,.12)', 'rgba(80,60,30,.08)'], r, 1.5); }, { rx: .7, ry: .7 });
  const std = (color, roughness = .8, metalness = 0, extra) => new THREE.MeshStandardMaterial({ color, roughness, metalness, vertexColors: true, ...extra });
  const mats = {
    oak: std(0xffffff, .55, 0, { map: oak }), tiles: std(0xffffff, .4, 0, { map: tiles }), rug: std(0xffffff, 1, 0, { map: rug }), marble: std(0xffffff, .22, 0, { map: marble }),
    wall: std(0xf4ede0, .92), cap: std(0x12304d, .55), paint: std(0xffffff, .75), fabric: std(0xffffff, .95), cab: std(0x173a5c, .6), sofa: std(0x16385a, .95), gold: new THREE.MeshStandardMaterial({ color: 0xd9a652, roughness: .26, metalness: 1, envMapIntensity: 1.4 }),
    dark: std(0x14202c, .35, .3), glass: new THREE.MeshStandardMaterial({ color: 0xd3e8f2, roughness: .04, metalness: .1, transparent: true, opacity: .24, depthWrite: false }),
    rail: new THREE.MeshStandardMaterial({ color: 0xc8dfea, roughness: .05, transparent: true, opacity: .22, depthWrite: false }),
    water: new THREE.MeshBasicMaterial({ color: 0xd8f0ff, transparent: true, opacity: .55 }), lit: new THREE.MeshBasicMaterial({ vertexColors: true }), leaf: std(0xffffff, .9), slab: std(0xe3d4b8, .9)
  };

  /* slab and floors */
  b.box('slab', APT_W + .5, .3, APT_D + .5, 0, -.17, 0); b.box('gold', APT_W + .54, .05, APT_D + .54, 0, -.05, 0);
  b.box('oak', APT_W, .04, APT_D, 0, 0, 0);
  b.box('tiles', 2.9, .05, 3.7, 4.5, .004, -2.8, null, 0x8fa3b3);
  b.box('slab', 7.2, .26, 1.5, -2.35, -.17, D + .95); b.box('tiles', 7, .05, 1.35, -2.35, -.02, D + .92);

  /* walls: tall at the back and left, cut low towards the viewer */
  const wall = (x1, z1, x2, z2, h, t = .16) => { const len = Math.hypot(x2 - x1, z2 - z1), hor = Math.abs(z1 - z2) < .01; b.box('wall', hor ? len + t : t, h, hor ? t : len + t, (x1 + x2) / 2, h / 2, (z1 + z2) / 2); b.box('cap', hor ? len + t + .01 : t + .01, .03, hor ? t + .01 : len + t + .01, (x1 + x2) / 2, h + .015, (z1 + z2) / 2); };
  const H = 2.6, L = 1.0;
  wall(-W, -D, .35, -D, H); wall(1.45, -D, W, -D, H); b.box('wall', 1.3, .45, .16, .9, 2.375, -D); b.box('cap', 1.3, .03, .17, .9, 2.615, -D);
  wall(-W, -D, -W, D, H);
  wall(W, -D, W, D, L); wall(1.5, D, W, D, L); wall(-W, D, -W + .35, D, L);
  wall(1.5, .3, 1.5, D, L); wall(1.5, .3, 2.0, .3, 1.9); wall(3.0, .3, W, .3, 1.9);
  wall(3.0, -D, 3.0, -2.6, 1.5); wall(3.0, -1.7, 3.0, -.95, 1.5); wall(3.0, -.95, W, -.95, 1.5);
  /* sliding doors to the balcony */
  for (let i = 0; i < 4; i++) { b.box('glass', 1.72, 1.0, .03, -4.7 + i * 1.78, .5, D + (i % 2) * .05); b.box('dark', .05, 1.02, .07, -5.58 + i * 1.78, .5, D + .02); }
  b.box('dark', 7.1, .05, .09, -2.05, 1.02, D + .02);
  b.box('rail', 7, .8, .025, -2.35, .4, D + 1.6); b.box('gold', 7, .035, .05, -2.35, .82, D + 1.6);
  for (const s of [-5.85, 1.15]) { b.box('rail', .025, .8, 1.45, s, .4, D + .9); b.box('gold', .05, .035, 1.5, s, .82, D + .87); }
  /* window on the left wall */
  b.box('dark', .2, 1.3, 1.9, -W, 1.45, 3.55); b.box('lit', .22, 1.16, 1.76, -W, 1.45, 3.55, null, 0xcfe4f0); b.box('dark', .24, 1.2, .05, -W, 1.45, 3.55);

  /* living room */
  b.box('rug', 4.0, .03, 2.9, -3.1, .035, 2.25);
  const cush = 0xc79c57;
  b.soft('sofa', 3.1, .34, 1.0, -3.2, .3, 1.05, .1); b.soft('sofa', 3.1, .55, .28, -3.2, .62, .62, .1);
  b.soft('sofa', .26, .5, 1.0, -4.72, .42, 1.05, .1); b.soft('sofa', 1.0, .34, 1.5, -1.7, .3, 1.7, .1);
  for (let i = 0; i < 3; i++) b.soft('sofa', .92, .16, .72, -4.12 + i * .95, .53, 1.13, .07, null, 0xf2f6ff);
  b.soft('fabric', .5, .42, .16, -4.3, .78, .86, .07, [-.25, .15, .1], cush); b.soft('fabric', .46, .4, .15, -2.3, .77, .86, .07, [-.25, -.2, -.1], 0xf0e6d3); b.soft('fabric', .44, .36, .15, -3.85, .75, .95, .07, [-.3, .1, -.15], 0xf0e6d3);
  b.cyl('marble', .62, .62, .06, -3.3, .4, 2.5, 40); b.cyl('gold', .06, .06, .36, -3.3, .2, 2.5, 12); b.cyl('gold', .34, .34, .03, -3.3, .06, 2.5, 32);
  b.cyl('dark', .3, .3, .05, -2.55, .3, 2.85, 32); b.cyl('gold', .025, .025, .28, -2.55, .15, 2.85, 8);
  b.soft('paint', .34, .05, .24, -3.45, .455, 2.45, .01, [0, .4, 0], 0x0f2943); b.soft('paint', .28, .04, .2, -3.43, .5, 2.45, .01, [0, .1, 0], 0xe9dcc4);
  /* tv wall */
  b.soft('paint', .42, .42, 2.7, -5.68, .32, 1.7, .03, null, 0xcdb48a); b.box('gold', .44, .02, 2.72, -5.68, .54, 1.7); b.box('dark', .06, .92, 1.6, -5.86, 1.28, 1.7); b.box('lit', .065, .84, 1.52, -5.855, 1.28, 1.7, null, 0x1c3d5c);
  /* air conditioner */
  b.soft('paint', .26, .32, 1.15, -5.78, 2.17, 1.7, .07, null, 0xffffff); b.box('dark', .05, .03, 1.0, -5.65, 2.04, 1.7); b.box('lit', .02, .03, .1, -5.645, 2.2, 2.1, null, 0x9fe6ff);
  /* armchair, lamp, plants */
  b.soft('fabric', .82, .3, .8, -5.0, .34, 3.55, .12, [0, 2.3, 0], 0xb98f4e); b.soft('fabric', .82, .55, .22, -5.28, .62, 3.82, .1, [0, 2.3, 0], 0xb98f4e);
  b.cyl('gold', .2, .2, .03, -5.35, .05, .35, 24); b.cyl('gold', .014, .014, 1.6, -5.35, .85, .35, 8); b.cyl('lit', .13, .22, .28, -5.35, 1.7, .35, 24, null, 0xffdca0);
  const plant = (x, z, s) => { b.cyl('paint', .2 * s, .14 * s, .36 * s, x, .2 * s, z, 20, null, 0xf1e8d8); for (let i = 0; i < 13; i++) { const a = r() * 6.28, l = .2 + r() * .35; b.ball('leaf', .16 * s, x + Math.cos(a) * l * .7 * s, (.6 + r() * .62) * s, z + Math.sin(a) * l * .7 * s, new THREE.Color().setHSL(.27 + r() * .05, .3, .26 + r() * .14), 1, .32, .65); } };
  plant(-.2, 4.1, 1.15); plant(-5.45, D + 1.1, .9); plant(.7, D + 1.15, .9);
  /* balcony */
  for (const [x, a] of [[-3.4, .5], [-1.5, -.5]]) { b.soft('fabric', .7, .14, .66, x, .36, D + .85, .06, [0, a, 0], 0xf2e8d6); b.soft('fabric', .7, .42, .12, x - Math.sin(a) * .28, .58, D + .85 - Math.cos(a) * .28, .05, [0, a, 0], 0xf2e8d6); b.cyl('gold', .25, .25, .28, x, .15, D + .85, 20); }
  b.cyl('marble', .3, .3, .04, -2.45, .42, D + .95, 28); b.cyl('dark', .03, .03, .4, -2.45, .2, D + .95, 8);

  /* kitchen */
  
  b.soft('cab', 4.4, .86, .62, -3.6, .45, -4.3, .02); b.box('marble', 4.45, .05, .66, -3.6, .9, -4.29);
  for (let i = 0; i < 6; i++) { b.box('dark', .012, .74, .01, -5.35 + i * .73, .46, -3.985); b.box('gold', .2, .018, .03, -5.0 + i * .73, .78, -3.975); }
  b.soft('paint', 2.6, .62, .36, -4.0, 1.86, -4.45, .02, null, 0xe8dcc6); b.box('lit', 2.5, .015, .05, -4.0, 1.545, -4.33, null, 0xffdfa6); b.box('marble', 4.4, .6, .03, -3.6, 1.22, -4.6);
  b.soft('cab', .85, 2.1, .66, -1.0, 1.06, -4.28, .02); b.box('gold', .02, .9, .03, -1.32, 1.1, -3.935);
  b.box('dark', .66, .02, .46, -4.2, .93, -4.28); for (const [x, z] of [[-4.36, -4.38], [-4.04, -4.38], [-4.36, -4.18], [-4.04, -4.18]]) b.add('gold', new THREE.TorusGeometry(.08, .008, 6, 24), x, .943, z, [Math.PI / 2, 0, 0]);
  b.box('dark', .5, .02, .36, -2.6, .925, -4.26); b.cyl('gold', .014, .014, .3, -2.6, 1.06, -4.45, 8); b.box('gold', .02, .02, .18, -2.6, 1.2, -4.37);
  b.soft('paint', 2.5, .88, .95, -3.7, .45, -2.25, .02, null, 0xe6d8bf); b.box('marble', 2.72, .06, 1.1, -3.7, .92, -2.25); b.box('gold', 2.52, .05, .97, -3.7, .06, -2.25);
  for (let i = 0; i < 3; i++) { const x = -4.5 + i * .8; b.cyl('fabric', .19, .17, .09, x, .68, -1.45, 24, null, 0xc79c57); b.cyl('gold', .018, .018, .62, x, .33, -1.45, 8); b.cyl('gold', .17, .17, .02, x, .03, -1.45, 24); }
  b.cyl('paint', .16, .1, .1, -3.3, 1.0, -2.3, 24, null, 0xffffff); for (let i = 0; i < 5; i++) b.ball('paint', .05, -3.3 + Math.cos(i * 1.3) * .07, 1.08, -2.3 + Math.sin(i * 1.3) * .07, 0xd98a3a);
  for (let i = 0; i < 3; i++) { const x = -4.4 + i * .7; b.cyl('gold', .006, .006, .7, x, 2.15, -2.25, 5); b.ball('lit', .1, x, 1.78, -2.25, 0xffe0a8); }

  /* table with a contract on it */
  b.soft('paint', 1.9, .07, .95, -.35, .76, -.35, .03, null, 0x8a6238); for (const s of [-1, 1]) b.soft('dark', .08, .72, .7, -.35 + s * .7, .37, -.35, .02);
  for (const [x, z, a] of [[-.85, -1.05, 0], [.15, -1.05, 0], [-.85, .35, Math.PI], [.15, .35, Math.PI]]) { b.soft('fabric', .46, .08, .44, x, .47, z, .04, null, 0xefe4d0); b.soft('fabric', .46, .46, .07, x, .72, z + (a ? .22 : -.22), .03, null, 0xefe4d0); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.cyl('gold', .012, .012, .45, x + i * .18, .22, z + j * .17, 6); }
  b.box('paint', .3, .008, .42, -.6, .8, -.3, [0, .12, 0], 0xffffff); b.box('paint', .3, .008, .42, -.18, .8, -.34, [0, -.08, 0], 0xffffff);
  for (let i = 0; i < 8; i++) { b.box('dark', .2, .003, .008, -.61, .806, -.43 + i * .035, [0, .12, 0]); b.box('dark', .2, .003, .008, -.18, .806, -.47 + i * .035, [0, -.08, 0]); }
  b.cyl('gold', .009, .009, .2, .12, .815, -.3, 8, [Math.PI / 2, 0, .6]); b.cyl('gold', .045, .045, .02, -.6, .812, -.13, 20); b.cyl('paint', .045, .035, .09, .42, .84, -.55, 16, null, 0xffffff);

  /* entrance and electrical panel */
  b.soft('cab', 1.02, 2.1, .08, .9, 1.06, -4.66, .02); b.box('gold', .03, .34, .05, .52, 1.08, -4.6); b.box('oak', 1.3, .03, .7, .9, .03, -4.2, null, 0x9a8a70);
  b.soft('paint', .42, .56, .06, 1.95, 1.55, -4.58, .02, null, 0xf8f3ea); for (let i = 0; i < 5; i++) b.box('dark', .045, .1, .02, 1.81 + i * .07, 1.62, -4.545); b.box('lit', .03, .03, .02, 1.95, 1.42, -4.545, null, 0x8dffb0);
  b.soft('paint', .9, .42, .36, 2.3, .24, -4.4, .03, null, 0xcdb48a); b.soft('dark', .5, .24, .24, 2.25, .58, -4.4, .03, null, 0xb98f4e); b.add('gold', new THREE.TorusGeometry(.1, .014, 6, 20, Math.PI), 2.25, .7, -4.4);

  /* bedroom */
  b.box('rug', 3.2, .03, 2.4, 4.1, .035, 2.95); b.soft('fabric', 1.95, .3, 2.1, 4.1, .22, 3.1, .06, null, 0xcbb084); b.soft('fabric', 1.85, .22, 2.0, 4.1, .46, 3.06, .09, null, 0xffffff);
  b.soft('sofa', 1.92, .1, 1.35, 4.1, .55, 2.74, .05); b.soft('fabric', 2.1, 1.0, .14, 4.1, .55, 4.2, .06, null, 0xcbb084);
  for (const s of [-.46, .46]) { b.soft('fabric', .7, .18, .42, 4.1 + s, .66, 3.8, .08, [.18, 0, 0], 0xf6efe2); b.soft('fabric', .44, .15, .3, 4.1 + s * .8, .74, 3.52, .07, [.3, 0, 0], 0xc79c57); }
  for (const s of [-1.35, 1.35]) { b.soft('cab', .46, .42, .42, 4.1 + s, .23, 4.0, .02); b.cyl('gold', .06, .08, .16, 4.1 + s, .52, 4.0, 16); b.cyl('lit', .1, .15, .18, 4.1 + s, .7, 4.0, 20, null, 0xffdca0); }
  /* wardrobe */
  b.soft('paint', 2.7, 2.0, .58, 4.55, 1.0, .7, .02, null, 0xe8dcc6); for (let i = 1; i < 4; i++) b.box('dark', .012, 1.86, .01, 3.2 + i * .675, 1.0, 1.0); for (let i = 0; i < 4; i++) b.box('gold', .022, .62, .035, 3.46 + i * .675 + (i % 2 ? -.18 : .18), 1.05, 1.01);
  b.box('dark', .66, 1.86, .02, 3.54, 1.0, .985); b.box('lit', .6, .02, .02, 3.54, 1.86, 1.0, null, 0xffdfa6); b.cyl('gold', .01, .01, .6, 3.54, 1.7, 1.02, 8, [0, 0, Math.PI / 2]);
  [0x16385a, 0xf0e6d3, 0xb98f4e, 0x8aa3b8, 0xffffff, 0x3a4653].forEach((c, i) => b.soft('fabric', .055, .72, .06, 3.31 + i * .092, 1.31, 1.02, .02, null, c));

  /* bathroom */
  b.box('marble', 1.5, .06, 1.35, 5.18, .05, -3.95); b.box('glass', 1.5, 1.9, .03, 5.18, 1.0, -3.27); b.box('gold', .03, .03, 1.35, 4.43, 1.96, -3.93); b.box('paint', .5, .03, .3, 4.0, .05, -3.0, null, 0xf0e6d3); b.box('glass', .03, 1.9, .5, 4.43, 1.0, -4.35); b.box('gold', 1.52, .03, .04, 5.18, 1.96, -3.27); b.box('gold', .03, 1.9, .03, 4.43, 1.0, -3.27); b.box('gold', .02, .3, .05, 4.85, 1.05, -3.24);
  b.cyl('gold', .016, .016, 1.3, 5.75, 1.5, -4.4, 8); b.cyl('gold', .014, .014, .4, 5.57, 2.13, -4.4, 8, [0, 0, Math.PI / 2]); b.cyl('gold', .15, .15, .025, 5.38, 2.08, -4.4, 28); b.box('tiles', 1.55, 2.5, .04, 5.16, 1.27, -4.6, null, 0x2b5478); b.box('tiles', .04, .96, 1.4, 5.9, .5, -3.95, null, 0x2b5478); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = .02 + (i % 5) * .026; b.cyl('water', .004, .004, 1.5 + (i % 3) * .15, 5.38 + Math.cos(a) * q, 1.28, -4.4 + Math.sin(a) * q, 4); }
  b.soft('cab', .5, .5, 1.3, 5.68, .5, -1.95, .02); b.box('marble', .54, .05, 1.34, 5.68, .78, -1.95); b.cyl('paint', .2, .14, .12, 5.66, .86, -1.95, 28, null, 0xffffff); b.cyl('gold', .014, .014, .2, 5.86, .9, -1.95, 8);
  b.soft('paint', .38, .36, .52, 3.62, .22, -4.2, .09, null, 0xffffff); b.soft('paint', .42, .5, .2, 3.62, .42, -4.52, .05, null, 0xffffff);

  const group = new THREE.Group();
  const model = b.build(mats, { noCast: ['lit', 'rail', 'glass', 'oak', 'tiles', 'rug'] });
  group.add(model);

  /* gold halo that marks the active spot */
  const halo = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.36, .018, 10, 60), new THREE.MeshBasicMaterial({ color: 0xffcf7d, depthTest: false, transparent: true }));
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true }));
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xffb95e, transparent: true, opacity: .7, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(1.5);
  halo.add(glow, ring, dot); halo.renderOrder = 20; [ring, dot, glow].forEach(m => { m.renderOrder = 20; }); halo.visible = false; group.add(halo);

  function light(night) { mats.lit.color.setScalar(.9 + night * .35); }
  function mark(pos, time, amount, camera) {
    halo.visible = amount > .02; if (!halo.visible) return;
    halo.position.lerp(new THREE.Vector3(...pos), halo.userData.set ? .14 : 1); halo.userData.set = true;
    halo.quaternion.copy(camera.quaternion);
    ring.scale.setScalar(.82 + Math.sin(time * 2.4) * .1); ring.material.opacity = amount; dot.material.opacity = amount; glow.material.opacity = amount * .12;
  }
  return { group, light, mark, mats };
}
