// The look: one photo behind every page, and a dark colour from that photo for the panels on top of it.
// Which photos there are, and their colours, is in data/line.js.
const BIG = window.BIG_PHOTOS, AT = window.PHOTO_AT, TINTS = window.PIC_TINTS, DAY = window.DAY_PHOTOS;

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wide = () => innerWidth >= 900;
export const tint = (id) => `#${BIG[id] || TINTS[id] || '2b2b2e'}`;
/** Where a photo is: the big copy when it's going to fill the screen and there is one. */
export const src = (id, large = false) => `pics/${large && BIG[id] ? 'big/' : ''}${id}.jpg`;
/** The style for an element with a photo in it. */
export const bg = (id, large = false) => `background-color:${tint(id)};background-image:url('${src(id, large)}')${large && AT[id] ? `;background-position:${AT[id]}` : ''}`;
export const townSrc = (n) => (window.TOWNS[n] ? `pics/stop/${n}.jpg` : '');
export const town = (n) => (window.TOWNS[n] ? `background-image:url('${townSrc(n)}')` : '');
export const dayPhoto = (id) => DAY[id] || 'duong2';

// ---------- which photo goes with which page ----------
const LESSON = { tones: 'chua', greet: 'duong2', polite: 'hoasen', num1: 'dongho', num2: 'cho', intro: 'cauthang', family: 'nha', questions: 'sach', food: 'com', restaurant: 'bunbo', days: 'mattroi', months: 'mai', clock: 'dongho', verbs: 'xemay', tense: 'cau', adj: 'o', classifiers: 'but', shopping: 'cho', colors: 'hoasen', directions: 'taxi', places: 'hue', weather: 'mua', body: 'khi', feelings: 'sunset', home: 'cua1', work: 'maytinh', hobbies: 'caphe', travel: 'cau', compare: 'xichlo', connect: 'duong2', particles: 'mattrang' };
const SECTION = [
  [/^\/learn\/course/, 'sach'], [/^\/learn\/words/, 'cau'], [/^\/learn\/patterns/, 'cauthang'], [/^\/learn\/sounds/, 'hoasen'], [/^\/learn/, 'nha'],
  [/^\/review/, 'dongho'], [/^\/practice\/talk/, 'xichlo'], [/^\/practice\/stories/, 'cho'], [/^\/practice\/shadow/, 'mattrang'], [/^\/practice\/write/, 'but'],
  [/^\/practice\/mistakes/, 'taxi'], [/^\/practice\/pronouns/, 'nha'], [/^\/practice\/pics/, 'bunbo'], [/^\/practice\/hear\/ai/, 'maytinh'], [/^\/practice\/hear\/speech/, 'sunset'],
  [/^\/practice\/hear\/why/, 'sach'], [/^\/practice\/hear/, 'duong2'], [/^\/practice/, 'ot'], [/^\/voice/, 'dienthoai'], [/^\/settings/, 'cua1'],
];
export function photoFor(hash) {
  const day = /^\/practice\/(?:hear\/|write\/d-)([\w-]+)/.exec(hash)?.[1];
  if (DAY[day]) return DAY[day];
  const lesson = /^\/lesson\/([^/]+)/.exec(hash)?.[1];
  if (lesson) return LESSON[lesson] || 'sach';
  return (SECTION.find(([re]) => re.test(hash)) || [0, 'duong2'])[1];
}

const SESSION = /^\/(lesson\/[^/]+\/go|practice\/.+\/go|review\/go|learn\/.+\/go|voice\/rec\/)/;
/** What kind of page it is: map, stop (one lesson, full screen), wall (tiles on black), word, session (mid-lesson) or page (text). */
export function kindOf(hash) {
  if (hash === '/home') return 'map';
  if (SESSION.test(hash)) return 'session';
  const day = /^\/practice\/hear\/([\w-]+)$/.exec(hash)?.[1];
  if (DAY[day]) return 'stop';
  if (/^\/(practice|practice\/hear|dict|album(\/\w+)?)$/.test(hash)) return 'wall';
  if (/^\/word\//.test(hash)) return 'word';
  return 'page';
}

const root = document.documentElement, layer = document.getElementById('bg'), bar = document.querySelector('meta[name=theme-color]');
const KINDS = ['map', 'stop', 'wall', 'word', 'session', 'page'];
let shown = '';
export function setTint(t) {
  root.style.setProperty('--tint', t);
  bar.content = document.body.classList.contains('is-map') ? '#a9ccd6' : document.body.classList.contains('is-wall') ? '#000000' : t;
}
/** Dress the page for where you are. Runs before the page is drawn. */
export function dress(hash) {
  const kind = kindOf(hash), id = photoFor(hash);
  for (const k of KINDS) document.body.classList.toggle(`is-${k}`, k === kind);
  document.body.classList.toggle('in-session', kind === 'session');
  if (kind === 'session' || kind === 'page') {
    setTint(tint(id));
    if (shown !== id) {
      const i = document.createElement('i'), old = [...layer.children];
      i.style.cssText = bg(id, true);
      layer.append(i);
      shown = id;
      const clear = () => old.forEach((x) => x.remove());
      if (!old.length || calm) clear(); else i.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }).finished.then(clear, clear);
    }
  } else {
    if (kind === 'wall') setTint('#2f2d2c');
    layer.replaceChildren(); shown = '';
  }
}

/** Change page with the tapped photo growing into the next one, where the browser can. `from` is the photo's element. */
export function morph(from, change) {
  if (!document.startViewTransition || calm || document.hidden) { change(); return; }
  document.querySelectorAll('.vt').forEach((e) => e.classList.remove('vt'));
  from?.classList.add('vt');
  document.startViewTransition(() => { from?.classList.remove('vt'); change(); }).finished.finally(() => document.querySelectorAll('.vt').forEach((e) => e.classList.remove('vt')));
}
