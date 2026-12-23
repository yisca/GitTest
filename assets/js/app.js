/* =====================================================================
   BE CAL – תוכן והגדרות. כדי להוסיף פרויקט מוסיפים פריט ל-PROJECTS.
   ===================================================================== */
/* כל הפניות (טופס, פרויקטים, כפתור וואטסאפ) מגיעות לישראל מזרחי. הטלפון של יהודה כהן מופיע ב-index.html */
const WA = '972584128725';
/* כתובת ה-Web App של גוגל שיטס (ראו GOOGLE-SHEETS-SETUP.md). כל עוד ריק, הטופס שולח רק לוואטסאפ, והנכסים וההמלצות לא מוצגים. */
const SHEET_URL = '';

const PARTNERS = [ // לפי סדר הנקודות בדירה (assets/js/scene/apartment.js)
  ['מעצבות פנים', 'עיצוב הבית שמתאים בדיוק לאורח החיים שלכם.'],
  ['חברות מטבחים', 'מטבחים בהתאמה אישית, מחומרים ובגימור גבוה.'],
  ['מיזוג אוויר', 'תכנון והתקנה של מערכות אקלים שקטות ויעילות.'],
  ['עורכי דין', 'ליווי משפטי מקצועי בכל עסקת נדל״ן.'],
  ['מתקיני ארונות', 'נגרות מותאמת אישית שמנצלת כל סנטימטר.'],
  ['מתקיני מקלחונים', 'פתרונות זכוכית ואמבטיה ברמה עיצובית גבוהה.'],
  ['בעלי מקצוע נוספים', 'חשמל, שיפוצים, אינסטלציה ועוד. אנשים שסומכים עליהם.']
];
const TONES = [ // שם, צבע לכפתור, נגרות, בדים
  ['נייבי', '#1b426a', 0x173a5c, 0x16385a], ['ירוק מרווה', '#6f8471', 0x5b7160, 0x647b69], ['אגוז', '#7a5234', 0x69452b, 0x8d6747], ['אבן', '#cdbc9d', 0xc4b292, 0xb7a583]
];
const SERVICES = [
  ['שיווק פרויקטים חדשים', 'ליווי יזמים ומפתחים: אסטרטגיה, קמפיינים ומכירות לאורך כל שלבי הפרויקט.', '<rect x="4" y="3" width="16" height="18"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/>'],
  ['מכירת נכסים', 'תמחור מדויק, חשיפה רחבה וניהול משא ומתן שמייצר את העסקה הנכונה.', '<path d="M3 11l9-7 9 7v10H3z"/><path d="M12 11v6M9.500 13.500h5"/>'],
  ['השכרת נכסים', 'איתור שוכרים מתאימים, בדיקות וניהול מלא של תהליך ההשכרה.', '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>'],
  ['ניהול נכסים', 'ניהול שוטף של הנכס שלכם: תחזוקה, שוכרים וגבייה, בשקט ובשקיפות.', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
  ['ליווי משקיעים', 'בחירת נכסים, בחינת תשואה ובניית תוכנית השקעה לאורך זמן.', '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>'],
  ['התאמת נכסים לקונים ולשוכרים', 'התאמה מדויקת בין הצרכים, התקציב והאזור לבין הנכס המתאים באמת.', '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6M15 15l2 2 4-4"/>'],
  ['שיווק ופרסום מקצועי', 'חשיפה ממוקדת ברשתות ובפורטלים, עם מסר שמדבר לקהל הנכון.', '<path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1zM16 8a5 5 0 0 1 0 8"/>'],
  ['צילום נכסים', 'צילום מקצועי שמציג את הנכס בדיוק כפי שהוא צריך להיראות.', '<rect x="3" y="7" width="18" height="13"/><circle cx="12" cy="13.500" r="3.500"/><path d="M8 7l2-3h4l2 3"/>'],
  ['שיתוף פעולה עם מתווכים מקומיים', 'רשת קשרים בשטח שמגדילה את החשיפה ואת סיכויי העסקה.', '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.600 10.600l6.800-3.200M8.600 13.400l6.800 3.200"/>'],
  ['שיתוף פעולה עם עורכי דין', 'ליווי משפטי מקצועי ובדיקות מקיפות בכל שלב של העסקה.', '<path d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0zM8 21h8"/>'],
  ['ליווי עד לקבלת המפתח', 'מהשיחה הראשונה, דרך החוזה והמשכנתא, ועד לרגע קבלת המפתח.', '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13l2 2 4-4"/>'],
  ['חיבור לבעלי מקצוע איכותיים', 'מיזוג, מטבחים, ארונות, מקלחונים ועיצוב. אנשים שעבדנו איתם אישית.', '<path d="M14 6l4 4M4 20l8-8M13 3l8 8-3 3-8-8z"/>']
];
const CITIES = [ // לפי סדר הערים במפה (assets/js/scene/map.js)
  { name: 'ירושלים', sub: 'הפעילות שלנו בשכונת מורדות ארנונה, לאורך השנים ובמתחמים השונים:', ach: [['מעל 80', 'נכסים שהושכרו'], ['מעל 10', 'דירות שנמכרו'], ['מעל 1,000', 'יח״ד במתחם הפעילות']] },
  { name: 'לוד', sub: 'פרויקטים פעילים, מכירה והשכרה.' },
  { name: 'רחובות', sub: 'למעלה מ־60 נכסים שנמכרו בשש השנים האחרונות.' },
  { name: 'בת ים', sub: 'פרויקט יוקרה על קו הים.' }
];
const REFS = ['תל אביב', 'נתב״ג', 'מודיעין'];
const I = 'assets/img/';
const PROJECTS = [
  { city: 0, name: 'גשם, מורדות ארנונה', note: 'שיווק, מכירה והשכרה', imgs: ['geshem.jpg'], desc: ['פרויקט מגורים בשכונת מורדות ארנונה בירושלים, המשלב אדריכלות מודרנית, מרפסות רחבות וסביבת מגורים מטופחת.', 'חברת BE CAL עוסקת בשיווק, מכירה והשכרת נכסים באזור, תוך היכרות עם השכונה וליווי אישי ומקצועי של הלקוחות.', 'מתחם המגורים המוביל בדרום ירושלים, בליווי מלא של שיווק, מכירה והשכרה לאורך כל שלבי הפרויקט.'] },
  { city: 0, name: 'מגדלי הקונסוליה', note: 'שיווק, מכירה והשכרה', imgs: ['consulia.jpg'], desc: ['מתחם המגדלים של איסתא וסלע בירושלים: שיווק, מכירה והשכרה של דירות במתחם מגורים חדש, בליווי אישי לאורך כל התהליך.'] },
  { city: 0, name: 'עמק ארנונה, אבני דרך', note: 'שיווק, מכירה והשכרה', imgs: ['avnei-derech-arnona.jpg'], desc: ['פרויקט מגורים של קבוצת אבני דרך בשכונת מורדות ארנונה בירושלים, המשלב בנייה מודרנית, אבן ירושלמית, מרפסות ונוף פתוח לסביבה ירוקה.', 'לחברת BE CAL ניסיון משמעותי בשיווק, מכירה והשכרת נכסים בשכונה, תוך שיתוף פעולה עם קבוצת אבני דרך.'] },
  { city: 0, name: 'בסר, מחנה יהודה', note: 'תיווך וליווי אישי', imgs: ['bsr-mahane-yehuda.jpg'], desc: ['מתחם מגדלי מגורים בלב ירושלים, בסמוך לשוק מחנה יהודה, המשלב אדריכלות מודרנית, נוף עירוני ומיקום מרכזי באחת הסביבות התוססות בעיר.', 'חברת BE CAL מעניקה שירותי תיווך וליווי אישי ללקוחות המתעניינים בנכסים באזור.'] },
  { city: 1, name: 'רם אדרת, אחיסמך', note: '10 הושכרו, 6 נמכרו', imgs: ['facade-234.jpg', 'facade-front.jpg', 'living-garden.jpg', 'roof-sunset.jpg', 'garden-pergola.jpg', 'penthouse-living.jpg', 'bedroom-patio.jpg', 'roof-bar.jpg', 'street-trees.jpg'], desc: ['פרויקט בוטיק של 88 יחידות דיור בלבד: דופלקסים וטריפלקסים בבניינים נמוכים בסגנון מודרני, עם גינות פרטיות, מרפסות רחבות ומרפסות גג. מגורים בתחושה של בית פרטי.'], stats: ['10 דירות שהושכרו', '6 דירות שנמכרו'] },
  { city: 1, name: 'פרויקט המשולש', note: 'מעל 50 הושכרו', imgs: [], desc: ['שיווק והשכרה בפרויקט המרכזי בלוד, בליווי צמוד של דיירים ומשקיעים.'], stats: ['למעלה מ־50 נכסים שהושכרו', 'מעל 4 דירות שנמכרו'] },
  { city: 1, name: 'אבני דרך, גני אביב', note: 'מעל 50 הושכרו', imgs: [], desc: ['פרויקט מגורים בשכונת גני אביב, עם ביקוש גבוה למכירה ולהשכרה.'], stats: ['למעלה מ־50 דירות שהושכרו', 'מעל 4 נכסים שנמכרו'] },
  { city: 2, name: 'אמפא, חצרות המושבה', note: 'מעל 60 נכסים שהושכרו במתחם', imgs: ['ampa-aerial.jpg', 'ampa-night.jpg', 'ampa-boulevard.jpg', 'ampa-towers.jpg'], desc: ['מתחם מגורים מודרני בשכונת חצרות המושבה ברחובות, המשלב מגדלי מגורים, אדריכלות עכשווית וסביבת מגורים מטופחת.', 'לחברת BE CAL ניסיון רב בשיווק, מכירה והשכרת נכסים ברחובות, עם היכרות מעמיקה עם השכונה והשוק המקומי.'], stats: ['מעל 60 נכסים שהושכרו בחצרות המושבה', 'מעל 60 נכסים שנמכרו ברחובות בשש השנים האחרונות'] },
  { city: 3, name: 'דוידסון, פארק הים', note: '50 דירות הושכרו, 7 נמכרו', imgs: ['davidson-sea.jpg', 'davidson-coast.jpg', 'davidson-tower.jpg', 'davidson-aerial.jpg', 'davidson-entrance.jpg'], desc: ['מגורים על קו הים בבת ים, עם נוף פתוח ואיכות חיים גבוהה.'], stats: ['50 דירות שהושכרו', '7 נכסים שנמכרו'] }
];

/* ===================================================================== */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mark = '<svg aria-hidden="true"><use href="#mark"/></svg>';
  const finger = matchMedia('(pointer: coarse)').matches;
  let scene = null, gone = false;

  /* ---------- content ---------- */
  $('#svc').innerHTML = SERVICES.map(([t, d, i]) => `<li class="rv"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${i}</svg><div><h3>${t}</h3><p>${d}</p></div></li>`).join('');
  $('#pros').innerHTML = PARTNERS.map(([t], i) => `<button type="button" data-spot="${i}">${t}</button>`).join('');
  $('#dots').innerHTML = PARTNERS.map(([t], i) => `<button type="button" class="dot" data-spot="${i}" aria-label="${t}" hidden></button>`).join('');
  $('#tones').insertAdjacentHTML('beforeend', TONES.map(([n, c], i) => `<button type="button" data-tone="${i}" aria-pressed="${!i}" aria-label="${n}" title="${n}"><i style="--c:${c}"></i></button>`).join(''));
  $('#tabs').innerHTML = CITIES.map((c, i) => `<button type="button" role="tab" data-go="${i}" aria-selected="${!i}">${c.name}</button>`).join('');
  $('#cities').innerHTML = CITIES.map((c, ci) => {
    const P = PROJECTS.map((p, i) => [p, i]).filter(([p]) => p.city === ci);
    return `<div class="city${ci ? '' : ' on'}" data-city="${ci}"><p>${c.sub}</p>${c.ach ? `<div class="ach">${c.ach.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>` : ''}
      <div class="cards ${P.length === 1 ? 'one' : P.length === 3 ? 'three' : ''}">${P.map(([p, i]) => `<button type="button" class="card" data-p="${i}" data-tilt="card">${p.imgs.length ? `<img src="${I + p.imgs[0]}" alt="" loading="lazy">` : mark}<span>${p.name}<small>${p.note}</small></span></button>`).join('')}</div></div>`;
  }).join('');
  $('#labels').innerHTML = CITIES.map((c, i) => `<button type="button" class="lbl" data-go="${i}" hidden>${c.name}</button>`).join('') + REFS.map(n => `<span class="lbl ref" hidden>${n}</span>`).join('');
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- choices: these move the model, never the page ---------- */
  function setSpot(i) { $('#proT').textContent = PARTNERS[i][0]; $('#proD').textContent = PARTNERS[i][1]; $$('[data-spot]').forEach(b => b.setAttribute('aria-current', +b.dataset.spot === i)); if (scene) scene.S.spot = i; }
  function setCity(i) { $$('.city').forEach(c => c.classList.toggle('on', +c.dataset.city === i)); $$('#tabs button').forEach(b => b.setAttribute('aria-selected', +b.dataset.go === i)); flyTo(i); }
  function flyTo(i) { $$('#labels button').forEach(b => b.setAttribute('aria-current', +b.dataset.go === i)); $('#whole').hidden = i < 0; if (scene) { scene.S.city = i; scene.S.drag = scene.S.tilt = 0; } }
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-spot],[data-go],[data-tone],[data-day],[data-p],[data-service],[data-proj]'); if (!t) return; const d = t.dataset;
    if (d.spot) setSpot(+d.spot); if (d.go) setCity(+d.go);
    if (d.tone) { press($$('[data-tone]'), t); const c = TONES[+d.tone]; scene?.setPalette({ cab: c[2], sofa: c[3] }); }
    if (d.day) { press($$('[data-day]'), t); root.classList.toggle('day', d.day === '1'); if (scene) scene.S.day = +d.day; }
    if (d.p) openProject(+d.p); if (d.service) $('#f-service').value = d.service; if (d.proj) $('#f-msg').value = 'אשמח לפרטים על: ' + d.proj;
  });
  $('#whole').onclick = () => flyTo(-1);
  $('#open').onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = on ? 'חזרה לבניין' : 'פירוק לקומות'; if (scene) scene.S.open = +on; };
  setSpot(0);
  $('#more').textContent = `לכל ${SERVICES.length} השירותים`; $('#more').onclick = () => $('#svc').classList.add('all');
  const nav = $('#nav'), burger = $('#burger'); burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
  document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); } });

  /* ---------- labels that follow the model ---------- */
  const dots = $$('#dots button'), lbls = $$('#labels button'), refs = $$('#labels .ref');
  const place = (el, p, ok) => { if (el.hidden === ok) el.hidden = !ok; if (ok) el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; };
  const NEAR = [[0, -44], [44, -30], [-14, 34], [-22, -46]], WIDE = [[0, -40], [24, -40], [-6, 70], [0, -40]]; // label positions from each city's tower, on the full map
  function overlay(sc) {
    const box = $('#' + (sc.S.stage === 'apt' ? 's-apt' : 's-map')), w = box.clientWidth, h = box.clientHeight;
    if (sc.S.stage === 'apt') dots.forEach((d, i) => { const p = sc.project(sc.spotPoint(i)); place(d, p, p.on && p.x > 26 && p.x < w - 26 && p.y > 26 && p.y < h - 26); });
    if (sc.S.stage === 'map') {
      const side = w > 900, lim = side ? w * .52 : w - 40, top = side ? 90 : 6;
      lbls.forEach((l, i) => { const p = sc.project(sc.cityPoint(i)); const [dx, dy] = sc.S.city < 0 ? (side ? WIDE : NEAR)[i] : [0, -40]; place(l, { x: p.x + dx, y: p.y + dy }, p.on && p.x > 40 && p.x < lim && p.y + dy > top && p.y < h - 10); });
      refs.forEach((l, i) => { const p = sc.project(sc.refPoint(i)); place(l, { x: p.x + 10, y: p.y - 12 }, p.on && sc.S.city < 0 && side); });
    }
  }

  /* ---------- which window is on screen, and is the page at rest ---------- */
  const slots = Object.fromEntries($$('.slot').map(e => [e.dataset.stage, e])), seen = {};
  let moving = false, timer = 0, dialogOpen = false;
  const best = () => Object.keys(seen).filter(k => seen[k] > 60).sort((a, b) => seen[b] - seen[a])[0];
  function sync() {
    if (!scene) return; const n = best();
    if (!n || document.hidden || gone || dialogOpen || moving) return scene.stop();
    if (scene.slot === n) return scene.start();
    scene.show(n).then(() => { if (scene && best() === n && !moving && !gone) scene.start(); });
  }
  const io = new IntersectionObserver(es => { es.forEach(e => { seen[e.target.dataset.stage] = e.intersectionRect.height; }); sync(); }, { threshold: [0, .1, .25, .5, .75, 1] });
  Object.values(slots).forEach(s => io.observe(s));
  document.addEventListener('visibilitychange', sync);
  /* On a phone the model holds still while the page moves, so the scroll has the whole phone to itself. */
  addEventListener('scroll', () => { if (finger) { if (!moving) { moving = true; scene?.pause(); } clearTimeout(timer); timer = setTimeout(() => { moving = false; sync(); }, 180); } }, { passive: true });
  const idle = async () => { while (moving || document.hidden || gone) await new Promise(r => setTimeout(r, 250)); await new Promise(r => 'requestIdleCallback' in window ? requestIdleCallback(r, { timeout: 800 }) : setTimeout(r, 60)); if (moving) await idle(); };

  /* ---------- turning the model: drag with a mouse, sideways swipe with a finger (the page still scrolls) ---------- */
  Object.values(slots).forEach(el => {
    let from = null, far = 0; const mine = () => scene && scene.slot === el.dataset.stage;
    const start = (x, y) => { from = { x, y, d: scene.S.drag, t: scene.S.tilt }; far = 0; scene.S.held = true; }, move = (x, y, tilt) => { far = Math.max(far, Math.hypot(x - from.x, y - from.y)); scene.S.drag = from.d - (x - from.x) * .0065; if (tilt) scene.S.tilt = clamp(from.t + (y - from.y) * .002, -.1, .4); }, end = () => { if (from && scene) scene.S.held = false; from = null; };
    el.addEventListener('pointerdown', e => { far = 0; if (e.pointerType === 'mouse' && !e.button && mine() && !e.target.closest('button')) start(e.clientX, e.clientY); });
    addEventListener('pointermove', e => { if (from && e.pointerType === 'mouse') move(e.clientX, e.clientY, true); }); addEventListener('pointerup', end);
    el.addEventListener('touchstart', e => { if (mine() && e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    el.addEventListener('touchmove', e => { if (!from) return; const t = e.touches[0], dx = Math.abs(t.clientX - from.x), dy = Math.abs(t.clientY - from.y); if (moving || (!from.on && dy > 10 && dy > dx)) return end(); if (from.on || dx > 14) { from.on = true; move(t.clientX, t.clientY); } }, { passive: true }); el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
    if (el.dataset.stage === 'map') el.addEventListener('click', e => { if (far > 6 || moving || !mine() || e.target.closest('button')) return; const r = el.getBoundingClientRect(), c = scene.pickCity(e.clientX - r.left, e.clientY - r.top); if (c >= 0) setCity(c); });
  });
  if (!finger && !calm) {
    addEventListener('pointermove', e => { if (scene) { scene.S.tmx = e.clientX / innerWidth * 2 - 1; scene.S.tmy = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
    $$('[data-tilt]').forEach(el => {
      const card = el.dataset.tilt === 'card', pl = card ? el : $('.plane', el);
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, k = card ? 7 : 9; pl.style.transform = `rotateY(${x * k}deg) rotateX(${-y * k}deg)`; });
      el.addEventListener('pointerleave', () => { pl.style.transform = ''; });
    });
    const show = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('pre'); show.unobserve(e.target); } }), { rootMargin: '0px 0px 8% 0px' });
    $$('.rv').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('pre'); show.observe(el); } });
  }

  /* ---------- project dialog ---------- */
  const dlg = $('#dlg');
  function openProject(i) {
    const p = PROJECTS[i], many = p.imgs.length > 1;
    $('#dlgB').innerHTML = `<div class="gal"><div class="rail" tabindex="0" aria-label="תמונות">${p.imgs.length ? p.imgs.map((s, k) => `<img src="${I + s}" alt="${esc(p.name)}, תמונה ${k + 1}">`).join('') : `<div class="none">${mark}</div>`}</div>${many ? `<button class="go p" aria-label="הקודמת"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5l7 7-7 7"/></svg></button><button class="go n" aria-label="הבאה"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 5l-7 7 7 7"/></svg></button><span class="cnt">1 מתוך ${p.imgs.length}</span>` : ''}</div>
      <div class="dtx"><div class="c">${CITIES[p.city].name}</div><h3 id="dlgT">${p.name}</h3>${p.desc.map(d => `<p>${d}</p>`).join('')}${p.stats ? `<ul>${p.stats.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}<div class="btns"><a class="btn navy" href="#contact" data-proj="${esc(p.name)}">לפרטים על הפרויקט</a><a class="btn line" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('היי ישראל, אשמח לפרטים על הפרויקט: ' + p.name)}">וואטסאפ</a></div></div>`;
    const rail = $('.rail', dlg), at = () => Math.round(Math.abs(rail.scrollLeft) / rail.clientWidth), go = k => rail.scrollTo({ left: -clamp(at() + k, 0, p.imgs.length - 1) * rail.clientWidth, behavior: 'smooth' });
    if (many) { $('.go.n', dlg).onclick = () => go(1); $('.go.p', dlg).onclick = () => go(-1); rail.onscroll = () => { $('.cnt', dlg).textContent = `${at() + 1} מתוך ${p.imgs.length}`; }; rail.onkeydown = e => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(-1); } }; }
    dlg.showModal(); dlg.scrollTop = 0; dialogOpen = true; sync();
  }
  $('#dlgX').onclick = () => dlg.close();
  dlg.addEventListener('close', () => { dialogOpen = false; sync(); });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('a[href="#contact"]')) dlg.close(); });

  /* ---------- form ---------- */
  const f = $('#lead'), ok = $('#ok');
  f.onsubmit = e => {
    e.preventDefault(); const data = {}, lines = ['היי ישראל, הגעתי מהאתר של BE CAL'];
    new FormData(f).forEach((v, k) => { data[k] = v = String(v).trim(); if (v) lines.push(k + ': ' + v); });
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(lines.join('\n'))}`;
    if (SHEET_URL) { data['עמוד'] = location.href; fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) }).catch(() => {}); }
    ok.innerHTML = `${SHEET_URL ? 'תודה, הפרטים נשלחו. למענה מהיר ' : 'הפנייה מוכנה. '}<a href="${esc(url)}" target="_blank" rel="noopener">${SHEET_URL ? 'שלחו גם בוואטסאפ' : 'לחצו כאן לשליחה בוואטסאפ'}</a>`; ok.hidden = false;
    f.reset(); if (!SHEET_URL) try { window.open(url, '_blank', 'noopener'); } catch {}
  };

  /* ---------- listings and reviews from Google Sheets ---------- */
  const active = x => String(x['פעיל'] || 'כן').trim() !== 'לא', pic = u => /^https:\/\//.test(String(u || '').trim()) ? String(u).trim() : '';
  function listings(L) {
    L = (L || []).filter(x => x['כותרת'] && active(x)); if (!L.length) return;
    $('#lgrid').innerHTML = L.map(x => `<article class="lcard"><div class="im">${pic(x['תמונה']) ? `<img src="${esc(pic(x['תמונה']))}" alt="" loading="lazy">` : ''}${x['סוג'] ? `<span class="deal">${esc(x['סוג'])}</span>` : ''}</div><div class="bd">${x['מחיר'] ? `<div class="pr">${esc(x['מחיר'])}</div>` : ''}<h3>${esc(x['כותרת'])}</h3><div class="loc">${esc([x['פרויקט'], x['עיר']].filter(Boolean).join(', '))}</div><div class="specs">${[x['חדרים'] && x['חדרים'] + ' חדרים', x['שטח'] && x['שטח'] + ' מ״ר', x['קומה']].filter(Boolean).map(s => `<span>${esc(s)}</span>`).join('')}</div><a href="#contact" class="btn line" data-service="התאמת נכס" data-proj="${esc(x['כותרת'])}">אני רוצה פרטים</a></div></article>`).join('');
    $('#lwrap').hidden = false; $('#avail h2').textContent = 'לא מצאתם בדיוק מה שחיפשתם?';
  }
  function reviews(R) {
    R = (R || []).filter(x => x['המלצה'] && x['שם'] && active(x)); if (!R.length) return;
    $('#revs').innerHTML = R.map(x => `<figure><blockquote>${esc(x['המלצה'])}</blockquote><figcaption>${esc(x['שם'])}${x['פרויקט'] ? `<small>${esc(x['פרויקט'])}</small>` : ''}</figcaption></figure>`).join(''); $('#revs').hidden = false;
  }
  if (SHEET_URL) fetch(SHEET_URL + (SHEET_URL.includes('?') ? '&' : '?') + 't=' + Date.now()).then(r => r.json()).then(d => { listings(d.listings); reviews(d.reviews); }).catch(() => {});

  /* ---------- start the 3D; until then, and on devices without it, the slots show pictures of the same model ---------- */
  // software-only graphics would crawl, so those visitors keep the pictures (?3d in the address forces the model)
  const force = /[?&]3d\b/.test(location.search);
  const gl = () => { try { const c = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !force }); c?.getExtension('WEBGL_lose_context')?.loseContext(); return !!c; } catch { return false; } };
  const drop = () => { scene?.quit(); $('#scene')?.remove(); scene = null; root.classList.remove('ready', 'day'); root.classList.add('flat'); return true; };
  async function begin() {
    if (!gl() || navigator.connection?.saveData) return drop();
    try {
      const canvas = document.createElement('canvas'); canvas.id = 'scene'; canvas.setAttribute('aria-hidden', 'true');
      const m = await (window.BECAL_SCENE || import(new URL('assets/js/scene/main.js', document.baseURI))); await idle();
      const sc = await m.createScene(canvas, { calm, touch: finger, slots, onFrame: overlay, onSlow: () => !force && drop() });
      await sc.warm(); await idle(); scene = window.becalScene = sc; let lost = 0;
      canvas.addEventListener('webglcontextlost', () => { sc.stop(); gone = true; const wait = () => { lost = setTimeout(() => document.hidden ? wait() : drop(), 4000); }; wait(); });
      canvas.addEventListener('webglcontextrestored', () => { clearTimeout(lost); setTimeout(() => { gone = false; sc.restore(); sync(); }, 80); }); // three.js has to finish its own recovery first
      if (finger || scrollY > 80) sc.S.build = 1;
      sc.S.day = +root.classList.contains('day'); await sc.show(best() || 'home'); root.classList.add('ready'); sync();
      await sc.prepare(idle);
    } catch (e) { console.warn('3D unavailable', e); drop(); }
  }
  requestAnimationFrame(() => setTimeout(begin, 60));
}
