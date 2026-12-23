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
  let scene = null, flat = false, gone = false;

  /* ---------- content ---------- */
  $('#svc').innerHTML = SERVICES.map(([t, d, i]) => `<li class="rv"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${i}</svg><div><h3>${t}</h3><p>${d}</p></div></li>`).join('');
  $('#pros').innerHTML = PARTNERS.map(([t], i) => `<button type="button" data-spot="${i}">${t}</button>`).join('');
  $('#dots').innerHTML = PARTNERS.map(([t], i) => `<button type="button" class="dot" data-spot="${i}" aria-label="${t}" hidden></button>`).join('');
  $('#tones').insertAdjacentHTML('beforeend', TONES.map(([n, c], i) => `<button type="button" data-tone="${i}" aria-pressed="${!i}" aria-label="${n}" title="${n}"><i style="--c:${c}"></i></button>`).join(''));
  $('#tabs').innerHTML = ['כולם', ...CITIES.map(c => c.name)].map((n, i) => `<button type="button" role="tab" data-go="${i - 1}" aria-selected="${!i}">${n}</button>`).join('');
  $('#cities').innerHTML = CITIES.map((c, ci) => {
    const P = PROJECTS.map((p, i) => [p, i]).filter(([p]) => p.city === ci);
    return `<div class="city" data-city="${ci}"><h2>${c.name}</h2><p>${c.sub}</p>${c.ach ? `<div class="ach">${c.ach.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>` : ''}
      <div class="cards ${P.length === 1 ? 'one' : P.length === 3 ? 'three' : ''}">${P.map(([p, i]) => `<button type="button" class="card" data-p="${i}" data-tilt="card">${p.imgs.length ? `<img src="${I + p.imgs[0]}" alt="" loading="lazy">` : mark}<span>${p.name}<small>${p.note}</small></span></button>`).join('')}</div></div>`;
  }).join('');
  $('#labels').innerHTML = CITIES.map((c, i) => `<button type="button" class="lbl" data-go="${i}" hidden>${c.name}</button>`).join('') + REFS.map(n => `<span class="lbl ref" hidden>${n}</span>`).join('');
  $('#leads').innerHTML = '<path/><circle r="3.500"/>'.repeat(4);
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- scroll: which stage, how far ---------- */
  const secs = $$('[data-stage]'), home = $('#top'), mapS = $('#projects'), keyS = $('#contact');
  const T0 = .48, STEPS = [[0, 0], [.05, 0], [.2, 1], [.3, 1], [.44, 2], [T0, 2.4], [1, 2.4]];
  const homeP = q => { for (let i = 1; i < STEPS.length; i++) if (q <= STEPS[i][0]) { const [a, x] = STEPS[i - 1], [b, y] = STEPS[i]; return x + (y - x) * (q - a) / (b - a); } return 2.4; };
  // measured against the sticky frame, not the window: on a phone the window changes height when the address bar slides away
  const M0 = .1, travel = el => Math.max(1, el.offsetHeight - el.firstElementChild.offsetHeight), prog = el => clamp(-el.getBoundingClientRect().top / travel(el));
  const jump = (el, q) => { const r = el.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + q * travel(el), behavior: calm ? 'auto' : 'smooth' }); };
  const goSpot = i => jump(home, T0 + (i + .5) / 7 * (1 - T0));
  const goCity = i => flat ? setCity(i) : jump(mapS, i < 0 ? .03 : M0 + (i + .5) / 4 * (1 - M0));

  let spot = -1, city = -2, panel = 'hero', wantDay = false, qHome = 0, tourAt = 0, mapAt = -1, movedAt = 0;
  function setSpot(i) { if (i === spot) return; spot = i; $('#proT').textContent = PARTNERS[i][0]; $('#proD').textContent = PARTNERS[i][1];
    $$('[data-spot]').forEach(b => b.setAttribute('aria-current', +b.dataset.spot === i)); const b = $(`#pros [data-spot="${i}"]`), box = $('#pros'); if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: b.offsetLeft - box.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); if (scene) scene.S.spot = i; }
  function setCity(i) { if (i === city) return; city = i; $$('.city').forEach(c => c.classList.toggle('on', +c.dataset.city === i)); $$('#tabs button').forEach(b => b.setAttribute('aria-selected', +b.dataset.go === i)); $$('#labels button').forEach(b => b.setAttribute('aria-current', +b.dataset.go === i)); if (scene) scene.S.city = i; }
  function setDay() { const d = wantDay && qHome < .07; root.classList.toggle('day', d); if (scene) scene.S.dayT = d ? 1 : 0; }

  function onScroll() {
    const vh = innerHeight; let best = '', area = 0;
    for (const s of secs) { const r = s.getBoundingClientRect(), a = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (a > area) { area = a; best = s.dataset.stage; } }
    if (!flat) {
      qHome = prog(home); const n = qHome < .075 ? 'hero' : qHome > .11 && qHome < .32 ? 'nums' : qHome > .41 ? 'tour' : '';
      if (n !== panel) { panel = n; $$('.panel').forEach(p => p.classList.toggle('on', p.dataset.panel === n)); $('#tools').classList.toggle('off', n !== 'hero'); $('#leads').classList.toggle('on', n === 'nums'); $('#shadeTour').classList.toggle('on', n === 'tour'); $('#homeStick').classList.toggle('grab', n === 'hero' || n === 'nums'); }
      const u = (qHome - T0) / (1 - T0) * 7; tourAt = clamp(u - .5, 0, 6); setSpot(clamp(Math.floor(u), 0, 6)); setDay();
      const m = prog(mapS), w = (m - M0) / (1 - M0) * 4; mapAt = w >= .5 ? Math.min(3, w - .5) : clamp((m - M0 * .5) / (M0 * .5 + (1 - M0) / 8)) - 1; setCity(m < M0 ? -1 : clamp(Math.floor(w), 0, 3));
    }
    if (scene) {
      const S = scene.S; S.tft = tourAt; S.cft = mapAt; if (best) { S.stage = best; const r = keyS.getBoundingClientRect(); S.tp = best === 'home' ? homeP(qHome) : best === 'key' ? clamp((vh - r.top) / (r.height + vh)) : 0; if (best === 'home' && qHome > .35) S.dragT = S.tiltT = 0; }
      const near = (el, k) => el.getBoundingClientRect().top < vh * k; if (near(mapS, 3)) scene.need('map'); if (near(keyS, 3)) scene.need('key');
      best && !document.hidden && !gone ? scene.start() : scene.stop();
    }
    if (!calm) for (const el of planes) { const r = el.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue; const t = (r.top + r.height / 2 - vh / 2) / vh, m = el._m || [0, 0]; el.style.transform = `rotateY(${(t * -11 + m[0] * 9).toFixed(2)}deg) rotateX(${(t * 5 - m[1] * 7).toFixed(2)}deg)`; }
  }
  const planes = $$('[data-tilt] .plane');
  let tick = 0; const ask = () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; onScroll(); }); };
  addEventListener('scroll', () => { movedAt = performance.now(); ask(); }, { passive: true }); addEventListener('resize', ask); document.addEventListener('visibilitychange', ask);

  /* ---------- labels that follow the model ---------- */
  const dots = $$('#dots button'), lbls = $$('#labels button'), refs = $$('#labels .ref'), lines = $$('#leads path'), pts = $$('#leads circle'), rows = $$('#nums li');
  let partnersW = 0; const measure = () => { partnersW = $('#partners').offsetWidth; }; measure(); addEventListener('resize', measure);
  const place = (el, p, ok) => { el.hidden = !ok; if (ok) el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; };
  function overlay(sc) {
    const S = sc.S, wide = !matchMedia('(max-width:900px) and (max-aspect-ratio:13/10),(max-aspect-ratio:95/100)').matches;
    if (S.stage === 'home') {
      const show = S.p > 2.05 && panel === 'tour', lim = wide ? innerWidth - partnersW - 70 : innerWidth, low = wide ? innerHeight : innerHeight * .5;
      dots.forEach((d, i) => { const p = show && sc.project(sc.spotPoint(i)); place(d, p, show && p.on && p.x > 20 && p.x < lim && p.y > 84 && p.y < low); });
      if (panel === 'nums' && wide) [15, 11, 7, 3].forEach((lv, i) => { const a = sc.project(sc.floorPoint(lv, 1)), r = rows[i].getBoundingClientRect(), bx = r.left, by = r.bottom - .5, kx = Math.max(a.x + 30, bx - 70); lines[i].setAttribute('d', `M${a.x} ${a.y}L${kx} ${by}H${bx}`); pts[i].setAttribute('cx', a.x); pts[i].setAttribute('cy', a.y); });
    } else if (S.stage === 'map') {
      lbls.forEach((l, i) => { const v = sc.cityPoint(i), p = v && sc.project(v); place(l, p && { x: p.x, y: p.y - 40 }, !!p && p.on && p.y > 118 && p.y < (wide ? innerHeight : innerHeight * .5)); });
      refs.forEach((l, i) => { const v = sc.refPoint(i), p = v && sc.project(v); place(l, p && { x: p.x + 10, y: p.y - 12 }, !!p && p.on && S.city < 0 && wide); });
    }
  }

  /* ---------- clicks, dragging ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-spot],[data-go],[data-tone],[data-day],[data-p],[data-service],[data-proj]'); if (!t) return; const d = t.dataset;
    if (d.spot) goSpot(+d.spot); if (d.go) goCity(+d.go);
    if (d.tone) { $$('[data-tone]').forEach(b => b.setAttribute('aria-pressed', b === t)); const c = TONES[+d.tone]; scene && scene.setPalette({ cab: c[2], sofa: c[3] }); }
    if (d.day) { wantDay = d.day === '1'; $$('[data-day]').forEach(b => b.setAttribute('aria-pressed', b === t)); setDay(); }
    if (d.p) openProject(+d.p); if (d.service) $('#f-service').value = d.service; if (d.proj) $('#f-msg').value = 'אשמח לפרטים על: ' + d.proj;
  });
  const nav = $('#nav'), burger = $('#burger'); burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); const el = $(a.getAttribute('href')); if (!el) return; e.preventDefault(); const y = scrollY + el.getBoundingClientRect().top - (el.matches('.stage') ? 0 : el.matches('.block') ? 26 : 84); scrollTo({ top: y, behavior: calm || Math.abs(y - scrollY) > innerHeight * 3 ? 'auto' : 'smooth' }); });

  /* Mouse: drag turns the model. Finger: the page always scrolls, and only the sideways part of the swipe also turns the model. */
  for (const st of [$('#homeStick'), $('#mapStick')]) {
    const home = st.id === 'homeStick', busy = () => home && qHome > .35, off = e => !scene || e.target.closest('button,a,.panel.on>*,.city.on>*');
    let from = null, moved = 0, finger = null;
    st.addEventListener('pointerdown', e => { moved = 0; if (e.pointerType !== 'mouse' || e.button || off(e)) return; from = { x: e.clientX, y: e.clientY, d: scene.S.dragT, t: scene.S.tiltT }; });
    addEventListener('pointermove', e => { if (!from) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; moved = Math.max(moved, Math.hypot(dx, dy)); if (!scene || busy()) return; scene.S.dragT = from.d - dx * .0062; scene.S.tiltT = clamp(from.t + dy * .002, -.1, .4); });
    addEventListener('pointerup', () => { from = null; });
    st.addEventListener('touchstart', e => { finger = off(e) || e.touches.length > 1 ? null : { x: e.touches[0].clientX, d: scene.S.dragT }; }, { passive: true });
    st.addEventListener('touchmove', e => { if (finger && scene && !busy()) scene.S.dragT = finger.d - (e.touches[0].clientX - finger.x) * .007; }, { passive: true });
    st.addEventListener('click', e => {
      if (off(e) || moved > 6 || performance.now() - movedAt < 400) return; // a tap that only stops the scroll is not a click
      if (!home) { const c = scene.pickCity(e.clientX, e.clientY); if (c >= 0) goCity(c); }
      else if (matchMedia('(hover: hover)').matches && qHome < .075 && e.clientX < innerWidth * .56) goSpot(0);
    });
  }
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm) return; if (scene) { scene.S.tmx = e.clientX / innerWidth * 2 - 1; scene.S.tmy = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  if (!calm && matchMedia('(hover:hover)').matches) $$('[data-tilt]').forEach(el => {
    const card = el.dataset.tilt === 'card', pl = card ? el : $('.plane', el);
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; if (card) pl.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateZ(14px)`; else { pl._m = [x, y]; ask(); } });
    el.addEventListener('pointerleave', () => { if (card) pl.style.transform = ''; else { pl._m = [0, 0]; ask(); } });
  });

  /* ---------- project dialog ---------- */
  const dlg = $('#dlg');
  function openProject(i) {
    const p = PROJECTS[i], many = p.imgs.length > 1;
    $('#dlgB').innerHTML = `<div class="gal"><div class="rail" tabindex="0" aria-label="תמונות">${p.imgs.length ? p.imgs.map((s, k) => `<img src="${I + s}" alt="${esc(p.name)}, תמונה ${k + 1}">`).join('') : `<div class="none">${mark}</div>`}</div>${many ? `<button class="go p" aria-label="הקודמת"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5l7 7-7 7"/></svg></button><button class="go n" aria-label="הבאה"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 5l-7 7 7 7"/></svg></button><span class="cnt">1 מתוך ${p.imgs.length}</span>` : ''}</div>
      <div class="dtx"><div class="c">${CITIES[p.city].name}</div><h3 id="dlgT">${p.name}</h3>${p.desc.map(d => `<p>${d}</p>`).join('')}${p.stats ? `<ul>${p.stats.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}<div class="btns"><a class="btn navy" href="#contact" data-proj="${esc(p.name)}">לפרטים על הפרויקט</a><a class="btn line" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('היי ישראל, אשמח לפרטים על הפרויקט: ' + p.name)}">וואטסאפ</a></div></div>`;
    const rail = $('.rail', dlg), at = () => Math.round(Math.abs(rail.scrollLeft) / rail.clientWidth), go = k => rail.scrollTo({ left: -clamp(at() + k, 0, p.imgs.length - 1) * rail.clientWidth, behavior: 'smooth' });
    if (many) { $('.go.n', dlg).onclick = () => go(1); $('.go.p', dlg).onclick = () => go(-1); rail.onscroll = () => { $('.cnt', dlg).textContent = `${at() + 1} מתוך ${p.imgs.length}`; }; rail.onkeydown = e => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(-1); } }; }
    dlg.showModal(); dlg.scrollTop = 0;
  }
  $('#dlgX').onclick = () => dlg.close();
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

  /* ---------- reveal ---------- */
  if ('IntersectionObserver' in window && !calm) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } }), { threshold: .06 }); $$('.rv').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('pre'); io.observe(el); } }); }

  /* ---------- start the 3D, or fall back to pictures of it ---------- */
  function goFlat() { if (flat) return; const here = [...$$('main > section')].reverse().find(s => s.getBoundingClientRect().top < 100); flat = true; root.classList.add('flat'); setCity(0); setSpot(0); if (scrollY > 60 && here) scrollTo({ top: scrollY + here.getBoundingClientRect().top, behavior: 'instant' }); onScroll(); }
  // software-only graphics would crawl, so those visitors get the pictures (?3d in the address forces the model)
  const force = /[?&]3d\b/.test(location.search);
  const gl = () => { try { const c = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !force }); c?.getExtension('WEBGL_lose_context')?.loseContext(); return !!c; } catch { return false; } };
  onScroll();
  if (!gl() || navigator.connection?.saveData) goFlat();
  else (window.BECAL_SCENE ? Promise.resolve(window.BECAL_SCENE) : import(new URL('assets/js/scene/main.js', document.baseURI))).then(async m => {
    let lost = 0; const drop = () => { if (!scene) return; scene.stop(); scene = null; root.classList.remove('ready', 'day'); goFlat(); };
    $('#scene').addEventListener('webglcontextlost', () => { scene?.stop(); gone = true; const wait = () => { lost = setTimeout(() => document.hidden ? wait() : drop(), 4000); }; wait(); });
    $('#scene').addEventListener('webglcontextrestored', () => { clearTimeout(lost); setTimeout(() => { gone = false; scene?.restore(); onScroll(); }, 80); }); // three.js has to finish its own recovery first
    scene = await m.createScene($('#scene'), { calm, onFrame: overlay, touch: matchMedia('(pointer: coarse)').matches, onSlow() { if (!force && qHome <= .05) drop(); } }); window.becalScene = scene;
    if (qHome > .05) scene.S.build = 1; scene.S.spot = Math.max(0, spot); scene.S.city = city; setDay(); onScroll();
    await scene.warm(); root.classList.add('ready'); onScroll();
    setTimeout(() => scene?.prepare(), 600);
  }).catch(e => { console.warn('3D unavailable', e); goFlat(); });
}
