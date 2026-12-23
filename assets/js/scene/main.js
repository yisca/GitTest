import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { makeComplex, TOWERS } from './complex.js';
import { SPOTS } from './apartment.js';
import { clamp, lerp, span, smooth } from './util.js';

/* One renderer, four stages: the building, an apartment in it, the relief map and the key. The page tells it which one is on screen. */
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export async function createScene(canvas, opts = {}) {
  const small = Math.min(innerWidth, innerHeight) < 620, calm = !!opts.calm;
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

  /* The page has a few windows ("slots") for the model. The one canvas lives in the slot that is on screen;
     every slot it leaves keeps a still of its last frame, so the page itself is plain and scrolls freely. */
  const slots = opts.slots; let slot = '', W = 0, H = 0, sized = '';
  function resize() {
    const el = slots[slot]; if (!el) return;
    const w = el.clientWidth, h = el.clientHeight, id = w + 'x' + h + '@' + dpr + !!composer; if (!w || !h || id === sized) return; sized = id; W = w; H = h;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); if (composer) { composer.setPixelRatio(dpr); composer.setSize(W, H); }
    camera.aspect = W / H; if (cam) cam.set = false;
  }
  function still() {
    const el = slots[slot]; if (!el) return; let c = el.querySelector('.still');
    if (!c) { c = document.createElement('canvas'); c.className = 'still'; canvas.before(c); }
    if (c.width !== canvas.width || c.height !== canvas.height) { c.width = canvas.width; c.height = canvas.height; }
    step(0); c.getContext('2d').drawImage(canvas, 0, 0);
  }
  function mount(name) {
    if (slot === name) return; if (slot && sized) still();
    slot = name; S.stage = name; slots[name].querySelector('.still') ? slots[name].querySelector('.still').after(canvas) : slots[name].prepend(canvas); resize();
  }

  /* palettes */
  const NIGHT = { a: 0x0a1c30, b: 0x1c4163, c: 0x071524, fog: 0x12304c }, DAY = { a: 0xa6c9e0, b: 0xe9eef0, c: 0xcfd6d8, fog: 0xe4eaed }, ROOM = { a: 0xeee8de, b: 0xf1ebe1, c: 0xe2d8c8, fog: 0xeee7dc };
  const c1 = new THREE.Color(), c2 = new THREE.Color(), U = sky.material.uniforms;
  const mix = (k, p, q, t) => c1.setHex(p[k]).lerp(c2.setHex(q[k]), t);
  function paint(p, q, t) { for (const k of ['a', 'b', 'c']) U[k].value.copy(mix(k, p, q, t)); scene.fog.color.copy(mix('fog', p, q, t)); }

  /* state shared with the page. open: floors apart, 0..1 · spot: place in the apartment · city: -1 the whole map */
  const S = { stage: '', open: 0, day: 0, spot: 0, city: -1, build: calm ? 1 : 0, drag: 0, tilt: 0, tmx: 0, tmy: 0, held: false };
  const now = { p: 0, day: 0, drag: 0, tilt: 0, mx: 0, my: 0 };
  const touch = !!opts.touch;
  const cam = { pos: V(0, 5, 26), tgt: V(0, 2.6, 0), fov: 32, sx: 0, sy: 0, set: false };
  const out = { pos: V(), tgt: V() };
  let running = false, dead = false, last = 0, time = 0, shadowKey = '', settle = 90, slow = 0, frames = 0, drawn = 0;

  const orbit = (tgt, dist, yaw, pitch, o = out.pos) => o.set(tgt.x + Math.sin(yaw) * Math.cos(pitch) * dist, tgt.y + Math.sin(pitch) * dist, tgt.z + Math.cos(yaw) * Math.cos(pitch) * dist);

  /* the building; the floors drift apart on request */
  function homeStage(dt) {
    const port = W / H < .95, wide = port ? 1.52 : 1, e = smooth(span(now.p, .02, .98)), night = 1 - now.day;
    complex.pose({ build: S.build, open: e, out: 0, time }); complex.light(night); complex.apt.mark(SPOTS[0].pos, time, 0, camera); paint(NIGHT, DAY, now.day);
    const yaw = now.drag + (calm ? 0 : Math.sin(time * .16) * .16) + now.mx * .1, a = V(.1, port ? 3.1 : 3.4, 0), b = V(.4, 6, 0);
    out.pos.lerpVectors(orbit(a, 23.6 * wide, yaw - .32, .115 + now.tilt - now.my * .03, V()), orbit(b, 30 * wide, yaw + .62, .1 + now.tilt, V()), e); out.tgt.lerpVectors(a, b, e); cam.fov = 32;
    scene.fog.near = 46; scene.fog.far = 95; scene.environmentIntensity = lerp(.34, .75, now.day);
    if (night > .5) sun.color.setHex(0xbfd6f5); else sun.color.setHex(0xffe3b8);
    sun.intensity = lerp(1.15, 3.2, now.day); rim.intensity = lerp(2.2, .5, now.day); hemi.intensity = lerp(.42, .85, now.day); if (bloom) bloom.strength = lerp(.42, .1, now.day);
    sun.position.set(-9, 15, 11); sun.target.position.set(0, 3, 0); frustum(11, 40);
    follow(port ? 0 : lerp(-.195, -.2, e), port ? lerp(-.17, -.2, e) : 0, dt, 12); return S.build < 1 || e > .01;
  }

  /* inside the apartment, looking at the chosen spot */
  function aptStage(dt) {
    complex.pose({ build: 1, open: 1, out: 1, time }); complex.light(0); paint(ROOM, ROOM, 0);
    const c = complex.aptCenter, s = complex.aptScale, q = SPOTS[S.spot], k = 1.16 / Math.min(1, W / H / 1.25), turn = clamp(now.drag, -.7, .7) + now.mx * .08, cos = Math.cos(turn), sin = Math.sin(turn);
    out.tgt.set(c.x + q.pos[0] * s, c.y + q.pos[1] * s, c.z + q.pos[2] * s);
    out.pos.set(out.tgt.x + (q.cam[0] * cos + q.cam[2] * sin) * s * k, out.tgt.y + (q.cam[1] - now.my * .3) * s * k, out.tgt.z + (q.cam[2] * cos - q.cam[0] * sin) * s * k); cam.fov = 32;
    complex.apt.mark(q.pos, time, 1, camera);
    scene.fog.near = 3.4; scene.fog.far = 9; scene.environmentIntensity = .62; sun.color.setHex(0xffe3b8); sun.intensity = 2.9; rim.intensity = .2; hemi.intensity = .95; if (bloom) bloom.strength = .06;
    sun.position.set(c.x - 1.6, c.y + 4.4, c.z + 3); sun.target.position.copy(c); frustum(1.7, 9);
    follow(0, 0, dt, 3.4); return false;
  }

  function mapStage(dt) {
    const side = W > 900, a = W / H; paint(NIGHT, NIGHT, 0);
    map.update(time, S.city, 1);
    const k = side ? 1.08 : Math.max(.92, 1.06 / a), sway = calm ? 0 : Math.sin(time * .2) * .05;
    if (S.city < 0) { out.tgt.set(.2, side ? .2 : -.3, .2); orbit(out.tgt, 36 * k, .06 + now.mx * .12 + now.drag + sway, .82 + now.tilt - now.my * .04); }
    else { const c = map.anchors[S.city]; out.tgt.set(c.x, c.y + .75, c.z); orbit(out.tgt, side ? 11.5 : 10 / Math.min(1, a), [-.35, .35, .3, .45][S.city] + now.mx * .13 + now.drag + sway, .5 + now.tilt - now.my * .04); }
    cam.fov = 32; scene.fog.near = 34 * k; scene.fog.far = 95 * k; scene.environmentIntensity = .4; sun.color.setHex(0xffe0b0); sun.intensity = 3.1; rim.intensity = 1.6; hemi.intensity = .35; if (bloom) bloom.strength = .36;
    sun.position.set(-9, 9, -5); sun.target.position.set(0, 0, 0); frustum(11, 34);
    follow(side ? (S.city < 0 ? -.23 : -.25) : 0, side ? -.045 : 0, dt, 2.8); return false;
  }

  function keyStage(dt) {
    const side = W > 900; paint(NIGHT, NIGHT, 0); key.update(time, now.drag * 1.6 - .35 + (calm ? 0 : Math.sin(time * .5) * .55) + now.mx * .35, side ? .16 : 1.32);
    out.tgt.set(side ? 0 : 1.9, side ? .3 : 1.5, 0); out.pos.set(out.tgt.x + now.mx * .7, out.tgt.y + .4 - now.my * .5, side ? 17 : Math.max(11.5, 19 / (W / H))); cam.fov = 32;
    scene.fog.near = 60; scene.fog.far = 140; scene.environmentIntensity = .95; sun.color.setHex(0xffe6bd); sun.intensity = 2.2; rim.intensity = 2.6; hemi.intensity = .3; if (bloom) bloom.strength = .4;
    sun.position.set(-5, 8, 9); sun.target.position.set(0, 0, 0); frustum(7, 26);
    follow(side ? -.24 : 0, 0, dt, 6); return true;
  }

  let fr = '';
  function frustum(r, far) { const id = r + '|' + far; if (id === fr) return; fr = id; const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = .1; c.far = far; c.updateProjectionMatrix(); sun.shadow.normalBias = r < 3 ? .004 : .025; }
  function follow(sx, sy, dt, speed) {
    const k = cam.set ? 1 - Math.exp(-dt * speed) : 1; cam.set = true;
    cam.pos.lerp(out.pos, k); cam.tgt.lerp(out.tgt, k); cam.sx = lerp(cam.sx, sx, k); cam.sy = lerp(cam.sy, sy, k);
    rest = cam.pos.distanceTo(out.pos) < .03 * cam.pos.distanceTo(cam.tgt) / 10;
    camera.position.copy(cam.pos); camera.lookAt(cam.tgt); camera.fov = cam.fov;
    // moves the model aside, so the text gets its own half of the screen (text sits on the right)
    camera.setViewOffset(W, H, -cam.sx * W, -cam.sy * H, W, H); sky.position.copy(cam.pos);
  }

  let stageNow = '', rest = false, owed = 0;
  function frame(t) {
    if (!running) return; requestAnimationFrame(frame);
    const raw = (t - last) / 1000 || .016; last = t;
    // a phone at rest gets every second frame: same slow sway, half the heat
    owed += raw; if (touch && rest && S.build >= 1 && !S.held && !(frames++ % 2)) return;
    const dt = Math.min(.06, owed); owed = 0; time += dt;
    // if this device can't keep up: drop the glow pass, then the resolution, then stay with the stills
    if (++drawn > 12 && raw > .042 && raw < 1.5) { slow += raw; if (slow > 1.4) { slow = 0; if (composer) { composer = bloom = null; resize(); } else if (dpr > .8) { dpr = Math.max(.8, dpr * .7); resize(); } else if (raw > .09 && opts.onSlow?.()) return; } } else slow = Math.max(0, slow - raw);
    step(dt);
  }
  function step(dt) {
    if (S.stage !== stageNow) { stageNow = S.stage; cam.set = false; S.drag = S.tilt = now.drag = now.tilt = 0; complex.group.visible = S.stage === 'home' || S.stage === 'apt'; if (map) map.group.visible = S.stage === 'map'; if (key) key.group.visible = S.stage === 'key'; settle = 90; }
    const to = (k, v, speed) => { now[k] += (v - now[k]) * (calm && k !== 'drag' ? 1 : 1 - Math.exp(-dt * speed)); };
    to('p', S.open, 2.4); to('day', S.day, 2.6); to('drag', S.drag, 9); to('tilt', S.tilt, 9); to('mx', S.tmx, 3.5); to('my', S.tmy, 3.5);
    if (S.build < 1) S.build = Math.min(1, S.build + dt / 2.6);
    tint();
    const moving = S.stage === 'map' ? mapStage(dt) : S.stage === 'key' ? keyStage(dt) : S.stage === 'apt' ? aptStage(dt) : homeStage(dt);
    const sk = S.stage + now.p.toFixed(3) + S.city + fr; if (sk !== shadowKey) { shadowKey = sk; settle = 90; }
    if (moving || settle > 0) { settle--; renderer.shadowMap.needsUpdate = true; }
    composer ? composer.render(dt) : renderer.render(scene, camera);
    opts.onFrame && opts.onFrame(api);
  }

  let pal = null; const cur = {};
  function tint() { if (!pal) return; for (const k in pal) { const m = complex.apt.mats[k]; cur[k] ||= new THREE.Color(pal[k]); cur[k].setHex(pal[k]); m.color.lerp(cur[k], .12); } }

  /* screen position of a model point, for the labels that the page draws */
  const v = V(); const project = p => { v.copy(p).project(camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, on: v.z < 1 }; };
  const api = {
    S, SPOTS, now, project,
    start() { if (!running && slot) { running = true; last = performance.now(); owed = 0; requestAnimationFrame(frame); } }, stop() { running = false; }, quit() { running = false; dead = true; }, get running() { return running; }, get slot() { return slot; },
    /* moves the model to another window of the page */
    async show(name) { await need(name); if (!dead) mount(name); },
    /* the visitor started to scroll: finish what was moving and leave a clean picture */
    pause() { if (running && S.build < 1) { S.build = 1; cam.set = false; step(0); } running = false; },
    setPalette(p) { pal = p; },
    spotPoint(i) { const a = complex.aptCenter, q = SPOTS[i].pos, k = complex.aptScale; return V(a.x + q[0] * k, a.y + q[1] * k, a.z + q[2] * k); },
    cityPoint: i => map ? map.anchors[i].clone().add(V(0, 2.1, 0)) : null, refPoint: i => map ? map.refAnchors[i] : null,
    pickCity(x, y) { if (!map) return -1; const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), camera); const h = rc.intersectObjects(map.pins.map(q => q.hit)); return h.length ? h[0].object.userData.city : -1; },
    /* compiles the shaders ahead of time, for the same target that will be drawn to */
    async warm() { renderer.setRenderTarget(composer ? composer.renderTarget1 : null); const done = renderer.compileAsync(scene, camera); renderer.setRenderTarget(null); await done; },
    /* makes a still for every window ahead of time; idle() waits until the visitor is not scrolling */
    async prepare(idle) {
      for (const name of ['apt', 'map', 'key', 'home']) {
        await idle(); if (dead) return; await need(name); await api.warm(); await idle(); if (dead) return;
        if (slot === name || slots[name].querySelector('.still')) continue;
        const back = slot, build = S.build; S.build = 1; mount(name); still(); mount(back); S.build = build; step(0);
      }
    },
    /* iPhones drop the graphics of a page left in the background: put back what three.js doesn't restore itself */
    restore() { sun.shadow.map?.dispose(); sun.shadow.map = null; scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; settle = 90; sized = ''; resize(); }
  };
  const ro = new ResizeObserver(() => { const was = sized; resize(); if (sized !== was && !running && slot && !dead) step(0); }); Object.values(slots).forEach(e => ro.observe(e));
  return api;
}
