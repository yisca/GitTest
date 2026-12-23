import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { makeComplex, TOWERS } from './complex.js';
import { SPOTS } from './apartment.js';
import { clamp, lerp, span, smooth } from './util.js';

/* One renderer, three stages. The page tells it which stage is on screen and how far the visitor has scrolled in it. */
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export async function createScene(canvas, opts = {}) {
  const small = Math.min(innerWidth, innerHeight) < 620, still = !!opts.still, calm = still || !!opts.calm;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: small, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.capture });
  renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
  const maxDpr = small ? 1.6 : 1.75; let dpr = Math.min(devicePixelRatio || 1, maxDpr);

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .05, 160);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .45;
  scene.fog = new THREE.Fog(0x0a1d31, 30, 60);

  /* backdrop: a vertical gradient that follows the time of day */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,c;void main(){float t=p.y;vec3 k=mix(b,a,smoothstep(-.06,.3,t));k=mix(k,c,smoothstep(.06,-.5,t));gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  scene.add(sky);

  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(0x7fb2ff, 1); rim.position.set(-8, 6, -9); scene.add(rim);
  const hemi = new THREE.HemisphereLight(0xbcd6f0, 0x2a2016, .5); scene.add(hemi);

  const complex = makeComplex(); scene.add(complex.group);
  let map, key; // built when first needed
  const need = async name => {
    if (name === 'map' && !map) { map = (await import('./map.js')).makeMap(); map.group.visible = false; scene.add(map.group); }
    if (name === 'key' && !key) { key = (await import('./key.js')).makeKey(); key.group.visible = false; scene.add(key.group); }
  };

  let composer, bloom;
  if (!small) {
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .34, .55, .92); composer.addPass(bloom); composer.addPass(new OutputPass());
  }

  let W = 0, H = 0, sized = '';
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, id = w + 'x' + h + '@' + dpr + !!composer; if (id === sized) return; sized = id; W = w; H = h;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); if (composer) { composer.setPixelRatio(dpr); composer.setSize(W, H); }
    camera.aspect = W / H; dirty = true;
  }

  /* palettes */
  const NIGHT = { a: 0x0a1c30, b: 0x1c4163, c: 0x071524, fog: 0x12304c }, DAY = { a: 0xa6c9e0, b: 0xe9eef0, c: 0xcfd6d8, fog: 0xe4eaed }, ROOM = { a: 0xeee8de, b: 0xf1ebe1, c: 0xe2d8c8, fog: 0xeee7dc };
  const c1 = new THREE.Color(), c2 = new THREE.Color(), U = sky.material.uniforms;
  const mix = (k, p, q, t) => c1.setHex(p[k]).lerp(c2.setHex(q[k]), t);
  function paint(p, q, t) { for (const k of ['a', 'b', 'c']) U[k].value.copy(mix(k, p, q, t)); scene.fog.color.copy(mix('fog', p, q, t)); }

  /* state shared with the page */
  const S = { stage: 'home', p: 0, tp: 0, active: 0, city: -1, day: 0, dayT: 0, build: calm ? 1 : 0, drag: 0, dragT: 0, tilt: 0, tiltT: 0, mx: 0, my: 0, spot: 0, reveal: 0,
    tf: 0, tft: 0, // place in the apartment tour, 0..6, moves with the scroll
    cf: -1, cft: -1 }; // place on the map: -1 the whole country, 0..3 the cities
  const touch = !!opts.touch, hold = x => smooth(span(x, .16, .84)); // rests a little at every stop
  const cam = { pos: V(0, 5, 26), tgt: V(0, 2.6, 0), fov: 32, sx: 0, sy: 0, set: false };
  const out = { pos: V(), tgt: V() };
  let dirty = true, running = false, last = 0, time = 0, shadowKey = '', settle = 90, slow = 0, frames = 0;

  const portrait = () => W / H < .95 || (W <= 900 && W / H < 1.3);
  const orbit = (tgt, dist, yaw, pitch, o = out.pos) => o.set(tgt.x + Math.sin(yaw) * Math.cos(pitch) * dist, tgt.y + Math.sin(pitch) * dist, tgt.z + Math.cos(yaw) * Math.cos(pitch) * dist);

  function home(dt) {
    const p = S.p, port = portrait();
    // 0 hero · 1 floors drift apart · 2 the apartment slides out · 3 tour
    const e = smooth(span(p, .1, 1)) , slide = span(p, 1.12, 2), room = smooth(span(p, 1.25, 1.95));
    complex.pose({ build: S.build, open: e, out: slide, time });
    const night = (1 - S.day) * (1 - room);
    complex.light(night);
    paint(NIGHT, DAY, S.day); if (room > 0) for (const k of ['a', 'b', 'c']) U[k].value.lerp(c1.setHex(ROOM[k]), room); if (room > 0) scene.fog.color.lerp(c1.setHex(ROOM.fog), room);
    const s = complex.aptScale, ac = complex.aptCenter;

    const wide = port ? 1.52 : 1;
    const heroT = V(.1, port ? 3.1 : 3.4, 0), heroD = 23.6 * wide;
    const yaw = S.drag + .0 + (calm ? 0 : Math.sin(time * .16) * .16) * (1 - e) + S.mx * .1, pitch = .115 + S.tilt + S.my * -.03;
    const aP = orbit(heroT, heroD, yaw - .32, pitch, V());
    const bT = V(.4, 6.0, 0), bP = orbit(bT, 30 * wide, yaw + .62, .1 + S.tilt, V());
    out.pos.lerpVectors(aP, bP, e); out.tgt.lerpVectors(heroT, bT, e); cam.fov = 32;
    let sx = port ? 0 : lerp(-.195, -.2, e), sy = port ? lerp(-.17, -.2, e) : 0;
    if (room > 0) {
      const ov = V(ac.x, ac.y, ac.z), ovP = V(ac.x + .55, ac.y + 2.5 * (port ? 1.5 : 1), ac.z + 3.1 * (port ? 1.5 : 1));
      const tour = span(p, 2.02, 2.4), a = Math.floor(S.tf), u = hold(S.tf - a), A = SPOTS[a], B = SPOTS[Math.min(SPOTS.length - 1, a + 1)], at = (q, j) => lerp(A[q][j], B[q][j], u);
      const t = V(ac.x + at('pos', 0) * s, ac.y + at('pos', 1) * s, ac.z + at('pos', 2) * s), k = port ? 1.62 : 1.18;
      const tP = V(t.x + (at('cam', 0) + S.mx * .7) * s * k, t.y + (at('cam', 1) + Math.sin(u * Math.PI) * .5 - S.my * .4) * s * k, t.z + at('cam', 2) * s * k);
      const rt = ov.lerp(t, smooth(tour)), rp = ovP.lerp(tP, smooth(tour));
      out.tgt.lerp(rt, room); out.pos.lerp(rp, room);
      sx = lerp(sx, port ? 0 : -.2, room); sy = lerp(sy, port ? -.2 : 0, room);
      complex.apt.mark(SPOTS[S.spot].pos, time, smooth(tour), camera);
    } else complex.apt.mark(SPOTS[0].pos, time, 0, camera);

    scene.fog.near = lerp(46, 3.4, room); scene.fog.far = lerp(95, 9, room);
    scene.environmentIntensity = lerp(lerp(.34, .75, S.day), .62, room);
    sun.color.set(0xffffff).lerp(c1.setHex(0xffe3b8), Math.max(S.day, room)); if (night > .5) sun.color.setHex(0xbfd6f5);
    sun.intensity = lerp(lerp(1.15, 3.2, S.day), 2.9, room); rim.intensity = lerp(lerp(2.2, .5, S.day), .2, room); hemi.intensity = lerp(lerp(.42, .85, S.day), .95, room);
    if (bloom) bloom.strength = lerp(lerp(.42, .1, S.day), .06, room);
    if (room > .5) { sun.position.set(ac.x - 1.6, ac.y + 4.4, ac.z + 3.0); sun.target.position.copy(ac); frustum(1.7, 9); } else { sun.position.set(-9, 15, 11); sun.target.position.set(0, 3, 0); frustum(11, 40); }
    follow(sx, sy, dt);
    return S.build < 1 || (e > .01 && slide < 1);
  }

  function mapStage(dt) {
    const port = portrait(); paint(NIGHT, NIGHT, 0); S.reveal = calm ? 1 : Math.min(1, S.reveal + dt * .55);
    map.update(time, S.city, S.reveal);
    const k = port ? 1.85 : 1;
    const stop = i => { if (i < 0) return { x: .2, y: .2, z: .2, d: 36 * k, yaw: .06, pitch: .82, sx: -.2, sy: -.17 }; const a = map.anchors[i]; return { x: a.x, y: a.y + .45, z: a.z, d: 11.5 * (port ? 1.35 : 1), yaw: [-.35, .35, .3, .45][i], pitch: .5, sx: -.235, sy: -.24 }; };
    const i = Math.floor(S.cf), u = hold(S.cf - i), A = stop(i), B = stop(Math.min(3, i + 1)), at = q => lerp(A[q], B[q], u);
    out.tgt.set(at('x'), at('y'), at('z')); orbit(out.tgt, at('d') + (i >= 0 ? Math.sin(u * Math.PI) * 3 : 0), at('yaw') + S.mx * .13 + S.drag + Math.sin(time * .2) * .05, at('pitch') + S.tilt - S.my * .04);
    cam.fov = 32; scene.fog.near = 34 * k; scene.fog.far = 95 * k; scene.environmentIntensity = .4; sun.color.setHex(0xffe0b0); sun.intensity = 3.1; rim.intensity = 1.6; hemi.intensity = .35; if (bloom) bloom.strength = .36;
    sun.position.set(-9, 9, -5); sun.target.position.set(0, 0, 0); frustum(11, 34);
    follow(port ? 0 : at('sx'), port ? at('sy') : 0, dt); return S.reveal < 1;
  }

  function keyStage(dt) {
    const port = portrait(); paint(NIGHT, NIGHT, 0); key.update(time, S.drag * 1.6 + S.p * 5 - 2.3 + Math.sin(time * .5) * .25 + S.mx * .35);
    out.tgt.set(0, port ? -.6 : .3, 0); out.pos.set(S.mx * .7, .7 - S.my * .5, port ? 33 : 17); cam.fov = 32;
    scene.fog.near = 60; scene.fog.far = 140; scene.environmentIntensity = .95; sun.color.setHex(0xffe6bd); sun.intensity = 2.2; rim.intensity = 2.6; hemi.intensity = .3; if (bloom) bloom.strength = .4;
    sun.position.set(-5, 8, 9); sun.target.position.set(0, 0, 0); frustum(7, 26);
    follow(port ? 0 : -.24, port ? -.195 : 0, dt); return true;
  }

  let fr = '';
  function frustum(r, far) { const id = r + '|' + far; if (id === fr) return; fr = id; const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = .1; c.far = far; c.updateProjectionMatrix(); sun.shadow.normalBias = r < 3 ? .004 : .025; }
  function follow(sx, sy, dt) {
    const k = cam.set && !still ? 1 - Math.exp(-dt * (touch ? 24 : 14)) : 1; cam.set = true;
    cam.pos.lerp(out.pos, k); cam.tgt.lerp(out.tgt, k); cam.sx = lerp(cam.sx, sx, k); cam.sy = lerp(cam.sy, sy, k);
    camera.position.copy(cam.pos); camera.lookAt(cam.tgt); camera.fov = cam.fov;
    // moves the model aside, so the text gets its own half of the screen (text sits on the right)
    camera.setViewOffset(W, H, -cam.sx * W, -cam.sy * H, W, H); sky.position.copy(cam.pos);
  }

  let stageNow = '';
  function frame(now) {
    if (!running) return; requestAnimationFrame(frame);
    const raw = (now - last) / 1000 || .016, dt = Math.min(.05, raw); last = now; time += dt;
    // if this device can't keep up: first drop the glow pass, then the resolution, then give up on 3D (before drawing, so nothing flashes)
    if (frames++ > 12 && raw > .042 && raw < 1.5) { slow += raw; if (slow > 1.4) { slow = 0; if (composer) { composer = bloom = null; resize(); } else if (dpr > .8) { dpr = Math.max(.8, dpr * .7); resize(); } else if (raw > .09) { opts.onSlow?.(); if (!running) return; } } } else slow = Math.max(0, slow - raw);
    if ((map || S.stage !== 'map') && (key || S.stage !== 'key')) step(dt);
  }
  function step(dt) {
    if (S.stage !== stageNow) { stageNow = S.stage; cam.set = false; S.p = S.tp; S.tf = S.tft; S.cf = S.cft; S.drag = S.dragT = S.tilt = S.tiltT = 0; complex.group.visible = S.stage === 'home'; if (map) map.group.visible = S.stage === 'map'; if (key) key.group.visible = S.stage === 'key'; }
    // a finger wants the model right under it; a mouse wheel jumps in steps and needs more smoothing
    const f = still ? 1 : 1 - Math.exp(-dt * 7), g = still ? 1 : 1 - Math.exp(-dt * (touch ? 18 : 8)); S.p += (S.tp - S.p) * g; S.tf += (S.tft - S.tf) * g; S.cf += (S.cft - S.cf) * g; S.day += (S.dayT - S.day) * (still ? 1 : 1 - Math.exp(-dt * 2.6));
    S.drag += (S.dragT - S.drag) * f; S.tilt += (S.tiltT - S.tilt) * f; S.mx += ((opts.mx || S.tmx || 0) - S.mx) * f * .5; S.my += ((S.tmy || 0) - S.my) * f * .5;
    if (S.build < 1) S.build = Math.min(1, S.build + dt / 3.1);
    tint();
    const moving = S.stage === 'home' ? home(dt) : S.stage === 'map' ? mapStage(dt) : keyStage(dt);
    const sk = S.stage + S.p.toFixed(3) + S.city + fr; if (sk !== shadowKey) { shadowKey = sk; settle = 90; }
    if (moving || settle > 0) { settle--; if (!small || frames % 2 === 0) renderer.shadowMap.needsUpdate = true; }
    composer ? composer.render(dt) : renderer.render(scene, camera);
    opts.onFrame && opts.onFrame(api);
  }

  let pal = null; const cur = {};
  function tint() { if (!pal) return; for (const k in pal) { const m = complex.apt.mats[k]; cur[k] ||= new THREE.Color(pal[k]); cur[k].setHex(pal[k]); m.color.lerp(cur[k], .12); } }

  /* screen position of a model point, for the labels that the page draws */
  const v = V(); const project = p => { v.copy(p).project(camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, on: v.z < 1 }; };
  const api = {
    S, SPOTS, resize, project, need, camera,
    start() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }, stop() { running = false; }, get running() { return running; },
    render() { step(.016); },
    setPalette(p) { pal = p; },
    spotPoint(i) { const a = complex.aptCenter, q = SPOTS[i].pos, k = complex.aptScale; return V(a.x + q[0] * k, a.y + q[1] * k, a.z + q[2] * k); },
    /* compiles the shaders ahead of time, for the same target that will be drawn to */
    async warm() { renderer.setRenderTarget(composer ? composer.renderTarget1 : null); const done = renderer.compileAsync(scene, camera); renderer.setRenderTarget(null); await done; },
    /* builds the map and the key while the visitor is still at the top, so that scrolling never waits for them */
    async prepare() {
      const draw = () => { renderer.shadowMap.needsUpdate = true; composer ? composer.render(.016) : renderer.render(scene, camera); };
      for (const name of ['home', 'map', 'key']) {
        await need(name); await api.warm(); await new Promise(r => setTimeout(r, 60));
        const g = name === 'home' ? complex.apt.group : name === 'map' ? map.group : key.group; if (g.visible) continue;
        // one draw, replaced before it reaches the screen, uploads the textures and shapes
        const was = complex.group.visible, all = []; g.traverse(o => { if (o.frustumCulled) { all.push(o); o.frustumCulled = false; } });
        complex.group.visible = name === 'home'; g.visible = true; draw();
        g.visible = false; complex.group.visible = was; all.forEach(o => { o.frustumCulled = true; }); settle = 4; if (stageNow) draw();
      }
    },
    /* iPhones drop the graphics of a page left in the background: put back what three.js doesn't restore itself */
    restore() { sun.shadow.map?.dispose(); sun.shadow.map = null; renderer.shadowMap.needsUpdate = true; scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; settle = 90; sized = ''; resize(); },
    get info() { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, dpr, bloom: !!composer }; },
    floorPoint(level, side) { // a point on the tall tower, for the figures beside it
      const f = complex.floors.find(q => q.ti === 2 && q.i === level), t = TOWERS[2]; return f.holder.position.clone().add(V(side * (t.w / 2 + .1), .18, t.d / 2 + .1)); },
    cityPoint: i => map ? map.anchors[i].clone().add(V(0, 2.1, 0)) : null, refPoint: i => map ? map.refAnchors[i] : null,
    pickCity(x, y) { if (!map) return -1; const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), camera); const h = rc.intersectObjects(map.pins.map(q => q.hit)); return h.length ? h[0].object.userData.city : -1; }
  };
  addEventListener('resize', resize); resize();
  return api;
}
