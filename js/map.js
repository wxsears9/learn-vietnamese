// The map the app opens on, a full-screen page for each stop, Explore, the album and its words.
// The railway is real: data/map.js. Which day stops where, and its photos: data/line.js.
import * as S from './store.js';
import * as P from './place.js';
import * as Y from './sync.js';
import { toneHTML, esc } from './viet.js';
import { dayList, hearNext, half, lengths, mins } from './hear.js';
import { albumTopics, albumItem, album, sentence, savePhotos } from './pics.js';
import { bg, calm, dayPhoto, morph, setTint, tint, town, wide } from './look.js';

const MAP = window.MAP, STOPS = MAP.stops.map(([name, x, y, at, side]) => ({ name, x, y, at, side }));
const RAIL = MAP.rail, LEN = STOPS[STOPS.length - 1].at, LAST = STOPS.length - 1;
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const HERE = 'htv-map-here'; // where the train was, and which stops were done, last time the map was looked at
const ALBUM = 'htv-album-seen';
const vi = (t) => `<span class="vi" lang="vi">${toneHTML(t)}</span>`;
const svg = (d, fill = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${fill}</svg>`;
const I = {
  list: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  out: svg('<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>'),
  train: svg('<path d="M20 4L4 11l7 2 2 7z" fill="currentColor"/>'),
  map: svg('<path d="M9 5L3.5 7.5v12L9 17l6 2.5 5.5-2.5V5L15 7.5zM9 5v12M15 7.5v12"/>'),
  prev: svg('<path d="M14.5 5L7.5 12l7 7"/>'), next: svg('<path d="M9.5 5l7 7-7 7"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'), gear: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
};
let C = null;

const goUrl = (id) => `/practice/hear/${id}/go`;
const dayText = (n) => (n ? `Day ${n} of ${LAST}` : 'Day 0');
const daysInRow = (n) => `${n} ${n === 1 ? 'day' : 'days'} in a row`;
const ticks = (list, at) => `<div class="ticks" aria-hidden="true">${list.map((d, i) => `<i class="${d.done ? 'on' : ''}${i === at ? ' at' : ''}"></i>`).join('')}</div>`;
/** Where the train is: the first stop not done yet. */
const trainAt = () => { const n = hearNext(); return n.zero ? 0 : n.n; };

/** What's half done elsewhere, or being read. A lesson opened with nothing answered yet isn't worth going back to. */
const goingOn = () => { const c = P.current(); return c && c.n !== 1 ? c : null; };

// ---------- the line ----------
const run = [0];
for (let i = 1; i < RAIL.length; i++) run.push(run[i - 1] + Math.hypot(RAIL[i][0] - RAIL[i - 1][0], RAIL[i][1] - RAIL[i - 1][1]));
const SCALE = run[run.length - 1] / LEN; // the points are rounded, so the two lengths differ by a hair
/** The point `s` pixels along the line, and which way the track is heading there. */
function spot(s) {
  s = Math.max(0, Math.min(LEN, s)) * SCALE;
  let a = 0, b = run.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (run[m] <= s) a = m; else b = m; }
  const t = (s - run[a]) / (run[b] - run[a] || 1), p = RAIL[a], q = RAIL[b];
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, Math.atan2(q[1] - p[1], q[0] - p[0])];
}
const path = (p) => 'M' + p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L');
const upTo = (s) => path([...RAIL.filter((_, i) => run[i] < s * SCALE), spot(s)]);

// ---------- the map ----------
let el = null, map = null, ride = null, panel = null, out = false, shownAt = null, moving = 0;
function build() {
  el = document.createElement('div');
  el.className = 'journey';
  const seas = [[19.6, 107], [17.6, 108.2], [15.2, 109.75], [12.6, 110.1], [10.1, 108.6]].map(([la, lo]) => [(lo - 101.6) * 360 * .961, (23.7 - la) * 360]);
  el.innerHTML = `<div class="ride" tabindex="-1"><div class="view"><div class="map" style="width:${MAP.w}px;height:${MAP.h}px">
      <svg viewBox="0 0 ${MAP.w} ${MAP.h}" width="${MAP.w}" height="${MAP.h}" aria-hidden="true">
        <g class="c2"><path d="${MAP.oth}"/><path d="${MAP.vn}"/></g><g class="c1"><path d="${MAP.oth}"/><path d="${MAP.vn}"/></g>
        <path class="oth" d="${MAP.oth}"/><path class="vn" d="${MAP.vn}"/>
        <path class="r0" d="${path(RAIL)}"/><path class="r1" d="${path(RAIL)}"/><path class="r2" d="${path(RAIL)}"/><path class="r3"/><path class="r4"/></svg>
      ${seas.map(([x, y]) => `<span class="sea" lang="vi" style="left:${x}px;top:${y}px">Biển Đông</span>`).join('')}
      ${STOPS.map((s, i) => `<div class="stop ${s.side}${[1, 11, 13, 20, 24].includes(i) ? ' big' : ''}" data-n="${i}" style="left:${s.x}px;top:${s.y}px"><button type="button"><i>${town(i) ? '' : i}</i>${town(i) ? `<b style="${town(i)}"></b>` : ''}</button><span lang="vi">${s.name}</span></div>`).join('')}
      <div class="car"></div><div class="car"></div><div class="car"></div></div></div><div class="len"></div></div>
    <div class="m-top"><button type="button" class="streak glass"></button>
      <div class="keys glass"><a href="#/practice/hear" aria-label="All the stops as a list">${I.list}</a><button type="button" class="k-out" aria-label="See the whole line">${I.out}</button><button type="button" class="k-train" aria-label="Back to the train">${I.train}</button></div></div>
    <section class="panel glass"></section>`;
  const $ = (q) => el.querySelector(q);
  map = $('.map'); ride = $('.ride'); panel = $('.panel');
  $('.len').style.height = `${LEN}px`;
  let tick = 0;
  ride.addEventListener('scroll', () => { if (out || moving) return; cancelAnimationFrame(tick); tick = requestAnimationFrame(() => { if (!moving) cam(ride.scrollTop); }); }, { passive: true });
  $('.k-out').onclick = () => (out ? zoom(false, STOPS[trainAt()].at) : zoom(true));
  $('.k-train').onclick = () => { stopRide(); const at = STOPS[trainAt()].at; if (out) zoom(false, at); else ride.scrollTo({ top: at, behavior: calm ? 'auto' : 'smooth' }); };
  $('.streak').onclick = () => (panel.dataset.show === 'week' ? home() : week());
  $('.view').onclick = (e) => {
    stopRide();
    if (out) return zoom(false, STOPS[near(e)].at);
    const b = e.target.closest('.stop');
    if (b) openStop(+b.dataset.n);
  };
  panel.onclick = (e) => { if (e.target.closest('.shut')) home(); };
  addEventListener('resize', () => { if (el.isConnected) cam(ride.scrollTop); });
}
const near = (e) => { let best = 0, m = 1e9; el.querySelectorAll('.stop').forEach((x, i) => { const r = x.getBoundingClientRect(), d = Math.hypot(r.x - e.clientX, r.y - e.clientY); if (d < m) { m = d; best = i; } }); return best; };
/** Where on the screen the train should sit: the middle of what the panel leaves free. */
function focus() {
  if (wide()) return [500 + (innerWidth - 500) / 2, innerHeight / 2 - 30];
  const top = panel.getBoundingClientRect().top || innerHeight * .55;
  return [innerWidth / 2, Math.max(150, (top + 60) / 2)];
}
/** Point the map at a place on the line, or fit the whole country in. */
function cam(s) {
  const [fx, fy] = focus();
  if (out) {
    const w = wide(), left = w ? 500 : 0, top = w ? 40 : 76, low = w ? innerHeight - 40 : panel.getBoundingClientRect().top - 14;
    const k = Math.min((innerWidth - left - 20) / 2900, (low - top) / 5500);
    map.style.setProperty('--k', 1 / k);
    map.style.transform = `translate(${left + (innerWidth - left) / 2 - 1500 * k}px,${top + (low - top - 5500 * k) / 2}px) scale(${k})`;
    return;
  }
  let x = 0, y = 0;
  for (let j = -3; j <= 3; j++) { const p = spot(s + j * 34); x += p[0] / 7; y += p[1] / 7; }
  map.style.setProperty('--k', 1);
  map.style.transform = `translate3d(${(fx - x).toFixed(1)}px,${(fy - y).toFixed(1)}px,0)`;
}
let zoomT = 0;
function zoom(on, s = ride.scrollTop) {
  map.classList.add('ease'); out = on;
  ride.style.overflowY = on ? 'hidden' : '';
  el.classList.toggle('out', on);
  if (!on) ride.scrollTop = s;
  cam(s);
  clearTimeout(zoomT); zoomT = setTimeout(() => map.classList.remove('ease'), 1050);
}
function marks(train, days) {
  el.querySelectorAll('.stop').forEach((e, i) => {
    e.classList.toggle('done', days[i].done); e.classList.toggle('now', i === train);
    e.firstChild.setAttribute('aria-label', `${STOPS[i].name}, ${i ? `day ${i}` : 'day 0'}${days[i].done ? ', done' : i === train ? ', next' : ''}`);
  });
  track(STOPS[train].at);
}
const track = (s) => { const d = upTo(s); el.querySelector('.r3').setAttribute('d', d); el.querySelector('.r4').setAttribute('d', d); };

// ---------- the panel on the map ----------
function home() {
  const n = hearNext(), at = trainAt(), days = dayList(), s = STOPS[at], url = goUrl(n.id), on = half(n.id), cur = goingOn();
  const other = cur && cur.hash !== url ? cur : null; // something else left half done, or a page being read
  const all = !n.zero && n.done === n.of;
  setTint(tint(dayPhoto(days[at].id)));
  panel.dataset.show = 'home';
  panel.innerHTML = `<p class="n"><span>${all ? 'You\'ve reached the end of the line' : dayText(at)}</span><span>${n.doneToday ? 'Done for today' : `${n.mins} minutes`}</span></p>
    <h1 lang="vi">${s.name}</h1>
    ${n.mix ? `<p class="e">Mixed review: phrases you've met, brought back.</p>` : ''}
    ${ticks(days, at)}
    <a class="cta" href="#${url}">${on ? `Carry on (${on.n} of ${on.of})` : n.doneToday ? 'Do another one' : 'Start'}</a>
    ${other ? `<a class="sub-cta" href="#${esc(other.hash)}">Back to ${esc(placeName(other))}</a>` : ''}
    <p class="tip">Or tap any stop on the map to do its lesson.</p>`;
  const k = S.streak();
  el.querySelector('.streak').innerHTML = k ? `<b>${k}</b> ${k === 1 ? 'day' : 'days'} in a row` : 'No streak yet';
}
/** A plain name for what's half done, like "Flashcards, 5 of 20". */
const placeName = (c) => `${c.title === 'Listen and speak' ? c.kind : c.title}${c.of ? `, ${c.n} of ${c.of}` : ''}`;
function week() {
  const k = S.streak(), xp = S.xpToday(), goal = S.get().settings.goal, dow = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  panel.dataset.show = 'week';
  panel.innerHTML = `<button type="button" class="shut" aria-label="Close">${I.close}</button><h1 class="long">${k ? daysInRow(k) : 'No streak yet'}</h1>
    <p class="e">${xp ? 'Today counts already.' : k ? 'One lesson today keeps it going.' : 'One lesson starts it.'}</p>
    <div class="week">${S.lastDays(7).map((d) => `<span class="${d.xp > 0 ? 'met' : ''}${d.day === S.today() ? ' now' : ''}" title="${d.day}: ${d.xp} XP">${dow[d.dow]}</span>`).join('')}</div>
    <p class="tip">${xp} of ${goal} XP today. <a href="#/settings">Change the goal</a></p>`;
}

// ---------- riding ----------
const stopRide = () => { moving = 0; el?.classList.remove('moving'); };
/** Take the train from one stop to the next, colouring in the track behind it. */
async function travel(from, to) {
  const id = (moving = Date.now()), a = STOPS[from].at, b = STOPS[to].at, T = Math.min(4200, 2200 + (b - a) * 1.6);
  const cars = [...el.querySelectorAll('.car')], now = el.querySelectorAll('.stop')[to];
  now.classList.remove('now');
  track(a); cam(a);
  await new Promise((r) => setTimeout(r, 500));
  if (moving !== id) return;
  el.classList.add('moving');
  await new Promise((done) => {
    const t0 = performance.now();
    const step = (t) => {
      if (moving !== id || !el.isConnected) return done();
      const u = Math.min(1, (t - t0) / T), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, s = a + (b - a) * e;
      cars.forEach((c, i) => { const p = spot(s - i * 29); c.style.transform = `translate(${p[0]}px,${p[1]}px) rotate(${p[2]}rad)`; });
      track(s); cam(s);
      if (u < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });
  now.classList.add('now'); track(b);
  if (moving === id) { ride.scrollTop = b; stopRide(); cam(b); }
}
/** A stop done out of turn: show it filling in, then come back to the train. */
async function popThenBack(n, train) {
  const id = (moving = Date.now()), e = el.querySelectorAll('.stop')[n];
  cam(STOPS[n].at);
  e.classList.remove('done');
  await new Promise((r) => setTimeout(r, 450));
  e.classList.add('done');
  await new Promise((r) => setTimeout(r, 1200));
  if (moving !== id || !el.isConnected) return;
  map.classList.add('ease'); cam(STOPS[train].at); ride.scrollTop = STOPS[train].at;
  setTimeout(() => { map.classList.remove('ease'); if (moving === id) stopRide(); }, 1050);
}
function openStop(n) {
  shownAt = n;
  morph(el.querySelectorAll('.stop')[n].querySelector('b'), () => C.jump(`#/practice/hear/${dayList()[n].id}`));
}

export function installMap(ctx) {
  C = ctx;
  const { route, view, $, $$, go, playBtn, viOf, altOf, ICON } = C;

  route(/^\/home$/, () => {
    if (!el) build();
    const days = dayList(), train = trainAt();
    let last = null;
    try { last = JSON.parse(localStorage.getItem(HERE)); } catch {}
    try { localStorage.setItem(HERE, JSON.stringify({ at: train, done: days.filter((d) => d.done).map((d) => d.id) })); } catch {}
    stopRide();
    if (out) { out = false; el.classList.remove('out'); ride.style.overflowY = ''; }
    view.replaceChildren(el);
    marks(train, days); home();
    const back = shownAt; shownAt = null;
    const fresh = last ? days.findIndex((d) => d.done && !last.done.includes(d.id)) : -1;
    if (!calm && last && train > last.at && fresh >= 0) { ride.scrollTop = STOPS[last.at].at; travel(last.at, train); }
    else if (!calm && fresh >= 0 && train === last.at) popThenBack(fresh, train);
    else { const s = STOPS[back ?? train].at; ride.scrollTop = s; cam(s); }
    C.setCleanup(stopRide);
    setTimeout(() => { if (el.isConnected) savePhotos(); }, 2500);
  });

  // ---------- a stop: one photo, one lesson. Swipe for the ones either side ----------
  route(/^\/practice\/hear\/([\w-]+)$/, (id) => {
    const days = dayList();
    let at = days.findIndex((d) => d.id === id);
    if (at < 0) return go('#/practice/hear');
    view.innerHTML = `<div class="pages" tabindex="-1">${days.map((d) => `<div class="pg" style="background:${tint(dayPhoto(d.id))}"><div class="ph"></div></div>`).join('')}</div>
      <div class="s-top"><a class="round" href="#/home" aria-label="Back to the map">${I.map}</a><div><button type="button" class="round prev" aria-label="The stop before">${I.prev}</button><button type="button" class="round next" aria-label="The next stop">${I.next}</button></div></div>
      <section class="panel glass" aria-live="polite"></section>`;
    const pager = $('.pages', view), pgs = $$('.pg', view), card = $('.panel', view);
    const draw = (dir = 0) => {
      const d = days[at], s = STOPS[at], url = goUrl(d.id), on = half(d.id), len = lengths(d.id);
      shownAt = at;
      setTint(tint(dayPhoto(d.id)));
      card.innerHTML = `<div class="slide-in" style="--dir:${dir}"><p class="n"><span><span lang="vi">${s.name}</span>, ${dayText(at).toLowerCase()}</span><span>${d.done ? 'Done' : ''}</span></p>
        <h1 lang="vi" class="${d.vi.length > 26 ? 'long' : d.vi.length > 13 ? 'mid' : ''}">${esc(d.vi)}</h1><p class="e">${esc(d.title)}</p></div>
        ${ticks(days, at)}
        <a class="cta" href="#${url}">${on ? `Carry on (${on.n} of ${on.of})` : d.done ? 'Do it again' : 'Start'}</a>
        ${on ? '<button type="button" class="sub-cta over">Start this one over</button>'
          : `<div class="mins" role="group" aria-label="How long have you got?">${len.all.map((m) => `<button type="button" data-mins="${m}" aria-pressed="${m === len.now}">${m}</button>`).join('')}<span>minutes</span></div>${len.pen ? `<p class="tip">With ${len.pen} to write by hand. Have a pen and paper ready.</p>` : ''}`}
        <a class="more" href="#/practice/hear/${d.id}/more">${at ? 'The phrases and the conversation' : 'Look something up'}</a>`;
      $('.prev', view).disabled = !at; $('.next', view).disabled = at === LAST;
      $$('[data-mins]', card).forEach((b) => (b.onclick = () => { S.setSetting('mins', +b.dataset.mins); Y.scheduleSync(); draw(); $(`[data-mins="${b.dataset.mins}"]`, card).focus({ preventScroll: true }); }));
      const over = $('.over', card);
      if (over) over.onclick = () => { P.restart(url); draw(); };
    };
    const slide = () => {
      const w = pager.clientWidth, x = pager.scrollLeft;
      if (!w) return; // already left the page
      pgs.forEach((p, i) => {
        const o = (i * w - x) / w;
        if (Math.abs(o) > 1.5) return;
        const f = p.firstChild;
        if (!f.style.backgroundImage) f.style.cssText = bg(dayPhoto(days[i].id), true);
        f.style.transform = `translateX(${-o * 13}%) scale(${1 + Math.abs(o) * .04})`;
      });
      const n = Math.max(0, Math.min(LAST, Math.round(x / w)));
      if (n !== at) {
        const dir = n > at ? 1 : -1;
        at = n;
        history.replaceState(null, '', `#/practice/hear/${days[n].id}`); // swiping along the line isn't worth a step in the Back button
        draw(dir);
      }
    };
    const move = (by) => pager.scrollTo({ left: (at + by) * pager.clientWidth, behavior: calm ? 'auto' : 'smooth' });
    const key = (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); move(k); } };
    const size = () => { pager.scrollLeft = at * pager.clientWidth; slide(); };
    pager.scrollLeft = at * pager.clientWidth;
    draw(); slide();
    pgs[at].firstChild.classList.add('vt');
    pager.addEventListener('scroll', () => requestAnimationFrame(slide), { passive: true });
    $('.prev', view).onclick = () => move(-1); $('.next', view).onclick = () => move(1);
    $('.round', view).onclick = (e) => { e.preventDefault(); shownAt = at; morph(pgs[at].firstChild, () => { C.jump('#/home'); el.querySelectorAll('.stop')[at].querySelector('b')?.classList.add('vt'); }); };
    document.addEventListener('keydown', key); addEventListener('resize', size);
    C.setCleanup(() => { document.removeEventListener('keydown', key); removeEventListener('resize', size); });
  });

  // ---------- explore ----------
  route(/^\/practice$/, () => {
    const cur = goingOn(), n = C.counts();
    const tile = (big, photo, href, name, sub) => `<a class="${big ? 'w' : ''}" href="${href}" style="--t:${tint(photo)}"><i style="${bg(photo, true)}"></i><span><b>${name}</b><small>${sub}</small></span></a>`;
    view.innerHTML = `<header class="wall-head"><h1>Explore</h1><p class="sub">Everything else, whenever you feel like it.</p></header>
      ${cur ? `<a class="on-now" href="#${esc(cur.hash)}"><small>Carry on where you were</small><b lang="vi">${esc(placeName(cur))}</b></a>` : ''}
      <div class="photos">
        ${tile(1, 'nha', '#/learn', 'Beginner', `Who to call what, and word order. ${n.begin.done} of ${n.begin.of} done`)}
        ${tile(0, 'dongho', '#/review', 'Flashcards', n.due ? `${n.due} ready` : 'All caught up')}
        ${tile(0, 'xichlo', '#/practice/talk', 'Conversations', 'Play a part')}
        ${tile(0, 'cho', '#/practice/stories', 'Stories', 'Listen, then answer')}
        ${tile(0, 'but', '#/practice/write', 'Handwriting', n.pen ? `${n.pen} to write again` : 'Pen and paper')}
        ${tile(1, 'hoasen', '#/learn/sounds', 'Sounds and tones', 'The letters and tones English doesn\'t have')}
        ${tile(0, 'sach', '#/learn/course', 'Course', `${n.lessons.done} of ${n.lessons.of} lessons done`)}
        ${tile(0, 'cau', '#/learn/words', 'Key words', `${n.words.done} of ${n.words.of} learned`)}
        ${tile(0, 'cauthang', '#/learn/patterns', 'Patterns', 'Build your own sentences')}
        ${tile(0, 'taxi', '#/practice/mistakes', 'Mistakes', n.wrong ? `${n.wrong} to put right` : 'Nothing to put right')}
        ${tile(1, 'ot', '#/practice/drills', 'Quick drills', 'Tones, listening, speaking and spelling, ten questions at a time')}
      </div>
      <ul class="rows"><li><a href="#/voice">Real voice</a></li><li><a href="#/settings">Settings</a></li></ul>
      ${C.installHint()}`;
  });

  // ---------- album ----------
  let filter = 'all', scrolled = {};
  route(/^\/album(?:\/(\w+))?$/, (topic = 'all') => {
    const topics = albumTopics(), t = topics.find((x) => x.id === topic);
    if (topic !== 'all' && !t) return go('#/album');
    filter = topic;
    const all = album(), list = (t ? all.filter((x) => x.topic === t.id) : [...all].sort((a, b) => b.got - a.got)), have = list.filter((x) => x.got).length;
    let seen = null;
    try { seen = new Set(JSON.parse(localStorage.getItem(ALBUM))); } catch {}
    try { localStorage.setItem(ALBUM, JSON.stringify(all.filter((x) => x.got).map((x) => x.id))); } catch {}
    const next = t || topics.find((x) => !x.done), towns = t ? [] : dayList().map((d, i) => [d, i]).filter(([d, i]) => d.done && town(i));
    view.innerHTML = `<header class="wall-head"><h1>Album</h1><p class="sub">${have} of ${list.length} collected. Learn a word and its photo turns to colour.</p></header>
      <nav class="pills" aria-label="Topics"><a href="#/album"${t ? '' : ' aria-current="page"'}>All</a>${topics.map((x) => `<a href="#/album/${x.id}"${x === t ? ' aria-current="page"' : ''}>${esc(x.title)}</a>`).join('')}</nav>
      <div class="wall-do">${next ? `<a class="btn primary" href="#/practice/pics/${next.id}/go">${t?.done ? 'Practise these again' : t ? `Learn these ${t.n} words` : `Learn ${next.n} more: ${esc(next.title.toLowerCase())}`}</a>` : ''}${!t && topics.some((x) => x.done) ? '<a class="btn" href="#/practice/pics/mix/go">Mix of words you\'ve met</a>' : ''}</div>
      ${towns.length ? `<h2 class="wall-h">Places you've passed, ${towns.length}</h2><div class="strip">${towns.reverse().map(([d, i]) => `<a href="#/practice/hear/${d.id}"><i style="${town(i)}"></i><span>${esc(window.TOWNS[i][0])}</span></a>`).join('')}</div><h2 class="wall-h">Words</h2>` : ''}
      <div class="mosaic">${list.map((w, i) => `<a href="#/word/${w.id}" class="${w.got ? `${i % 9 === 0 || i % 9 === 5 ? 'lg' : ''}${seen && !seen.has(w.id) ? ' fresh' : ''}` : 'no'}"><img src="pics/${w.id}.jpg" alt="" loading="lazy" decoding="async"><span lang="vi">${esc(viOf(w.it))}</span></a>`).join('')}</div>
      <p class="wall-foot"><span class="saved-n"></span> <a href="#/practice/pics/credits">Who took the photos</a></p>`;
    $('.pills [aria-current]', view)?.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (scrolled[topic]) { const y = scrolled[topic]; scrolled = {}; requestAnimationFrame(() => scrollTo(0, y)); }
    $('.mosaic', view).onclick = (e) => {
      const a = e.target.closest('a');
      if (!a || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      scrolled = { [topic]: scrollY };
      morph($('img', a), () => C.jump(a.getAttribute('href')));
    };
    const note = $('.saved-n', view);
    savePhotos((s) => { if (note.isConnected) note.textContent = s.have >= s.of ? 'All the photos are saved for offline use.' : s.on ? `Saving photos for offline use: ${s.have} of ${s.of}.` : ''; });
  });

  // ---------- one word, full screen ----------
  route(/^\/word\/(\w+)$/, (id) => {
    const w = albumItem(id);
    if (!w) return go('#/album');
    const x = sentence(w.it), alt = altOf(w.it), word = viOf(w.it), back = `#/album${filter === 'all' ? '' : `/${filter}`}`;
    setTint(tint(id));
    view.innerHTML = `<div class="word-photo vt" style="background-image:url('pics/${id}.jpg')"></div>
      <a class="round w-back" href="${back}" aria-label="Back to the album">${I.prev}</a>
      <section class="panel word-panel"><p class="n"><span>${esc(w.topicTitle)}</span><span>${w.got ? 'Collected' : 'Not collected yet'}</span></p>
        <div class="w-line"><h1 lang="vi" class="${word.length > 13 ? 'mid' : ''}">${vi(word)}</h1>${playBtn(word)}</div><p class="e">${esc(w.it.en)}</p>
        ${alt ? `<p class="alt">${S.get().settings.dialect === 'S' ? 'In the North' : 'In the South'}: ${vi(alt)}</p>` : ''}
        <div class="pic-says">${playBtn(x.text)}<div>${x.html}<p class="en">${esc(w.it.e)}</p></div></div>
        ${w.got ? '' : `<a class="cta" href="#/practice/pics/${w.topic}/go">Learn ${esc(w.topicTitle.toLowerCase())}</a>`}</section>`;
    $('.w-back', view).onclick = (e) => { e.preventDefault(); morph($('.word-photo', view), () => C.jump(back)); };
  });
  route(/^\/practice\/pics(?:\/(\w+))?$/, (t) => (t === 'credits' ? C.credits() : location.replace(`#/album${t ? `/${t}` : ''}`)));
}

/** What a finished day shows: the town it stops at, and the way on. */
export function arrival(id) {
  const days = dayList(), at = days.findIndex((d) => d.id === id), to = trainAt(), next = hearNext();
  const card = at >= 0 && town(at) ? `<figure class="post" style="${town(at)}"><figcaption lang="vi">${STOPS[at].name}<small lang="en">${esc(window.TOWNS[at][0])}</small></figcaption></figure>` : '';
  let was = -1; // where the train stood before this lesson: redoing an old stop doesn't move it
  try { was = JSON.parse(localStorage.getItem(HERE)).at; } catch {}
  const on = at === was && !next.mix && to > at ? `Ride on to ${STOPS[to].name}` : 'Back to the map';
  return { card, on };
}
export const streakLine = () => { const k = S.streak(); return k > 1 ? `${daysInRow(k)}.` : 'Your streak starts today.'; };
