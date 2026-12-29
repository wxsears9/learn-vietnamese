// Word-by-word meanings under Vietnamese text. Data and exceptions are in data/gloss.js.
import { toneHTML, esc } from './viet.js';
import { get } from './store.js';

const DATA = window.GLOSS || { WORDS: '', FIXES: {} };
const norm = (s) => s.toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
const LEX = new Map();
let MAXLEN = 1;
for (const line of DATA.WORDS.split('\n')) {
  const i = line.indexOf('=');
  if (i < 1) continue;
  const raw = line.slice(0, i).trim(), key = norm(raw);
  // names are written with a capital ("Nam", "Hoa") and only match capitalised words
  LEX.set(/^\(name\)/.test(line.slice(i + 1)) ? 'N:' + key : key, line.slice(i + 1).trim());
  MAXLEN = Math.max(MAXLEN, key.split(' ').length);
}
const FIX = new Map(Object.entries(DATA.FIXES).map(([k, v]) => [bare(k), v]));
function bare(s) { return norm(s.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')); }

// Who is speaking decides whether anh, em, con… mean "I" or "you". Sections that know register it here, sentence by sentence.
const HINT = new Map();
// lex: a section's own word list, which comes before the general one in that sentence.
export function hint(text, roles = {}, fix = '', lex = null) { HINT.set(bare(text.normalize('NFC')), { roles, fix, lex }); }

const TOKEN = /[\p{L}\p{M}\p{N}]+/gu;
// after these a new clause starts, so the speaker is "I" and not "me": "rồi anh…", "hôm nay em…"
const OPENERS = new Set('rồi|vậy|mà|thì|là|nên|chắc|mai|buổi sáng|sáng nay|hôm nay|bữa nay|bữa ni|hồi sáng|lát nữa|lúc đó|cuối cùng|bây giờ|chừ|tối mai'.split('|'));
const CALLS = new Set(['em', 'anh', 'chị', 'bác', 'bạn', 'ạ', 'hả']);
// after có in a "có … không?" question these are what's being asked about, so có isn't "have"
const ASKED = new Set('khỏe nói đói biết thích muốn xa vui mệt khát khó bao mang đến ăn cay rảnh bán'.split(' '));

/** Split a sentence into units: [{ text, start, end, en }] */
export function segments(text) {
  text = text.normalize('NFC');
  const toks = [...text.matchAll(TOKEN)].map((m) => ({ w: m[0], l: m[0].toLowerCase(), s: m.index, e: m.index + m[0].length }));
  const out = [], h = HINT.get(bare(text)), own = h?.lex;
  for (let i = 0; i < toks.length;) {
    let n = Math.min(MAXLEN, toks.length - i), en, found = 0;
    if (own) for (let k = Math.min(5, toks.length - i); k && !found; k--) {
      const s = toks[i].s, e = toks[i + k - 1].e, key = toks.slice(i, i + k).map((t) => t.l).join(' ');
      if (own.has(key) && !/[^\s\p{L}\p{M}]/u.test(text.slice(s, e))) { en = own.get(key); found = k; }
    }
    if (found) n = 0;
    for (; n >= 1; n--) {
      const part = toks.slice(i, i + n);
      // a unit can't run across punctuation
      if (n > 1 && /[^\s]/.test(part.slice(1).map((t, k) => text.slice(part[k].e, t.s)).join(''))) continue;
      const key = part.map((t) => t.l).join(' ');
      if (n === 1 && i > 0 && /^\p{Lu}/u.test(part[0].w) && LEX.has('N:' + key)) { en = LEX.get('N:' + key); found = 1; break; }
      if (LEX.has(key)) { en = LEX.get(key); found = n; break; }
    }
    if (!found && LEX.has('N:' + toks[i].l)) { en = LEX.get('N:' + toks[i].l); found = 1; }
    n = found || 1;
    const s = toks[i].s, e = toks[i + n - 1].e;
    out.push({ text: text.slice(s, e), key: toks.slice(i, i + n).map((t) => t.l).join(' '), start: s, end: e, en: en || '' });
    i += n;
  }
  questions(text, out);
  inContext(text, out);
  if (own) for (const u of out) if (own.has(u.key)) u.en = own.get(u.key);
  if (h) joinPhrases(text, out, h.fix);
  if (h) out.forEach((u, i) => {
    const r = h.roles[u.key];
    // "I" at the start of a clause, "me" after something else
    if (r) u.en = r === 'I' && i && !OPENERS.has(out[i - 1].key) && !/[^\s]/.test(text.slice(out[i - 1].end, u.start)) ? 'me' : r;
  });
  const fix = h ? h.fix : FIX.get(bare(text));
  if (fix) {
    for (const part of fix.split(';')) {
      const [k, v] = part.split('=').map((x) => x.trim());
      const [w, nth = '1'] = k.split('#');
      const hit = out.filter((u) => u.key === w.toLowerCase())[+nth - 1];
      if (hit) hit.en = v;
    }
  }
  return out;
}
/** A registered meaning can cover several words ("không sao=no problem"): make them one unit. */
function joinPhrases(text, out, fix) {
  for (const part of fix.split(';')) {
    const w = part.split('=')[0].split('#')[0].trim(), n = w.split(' ').length;
    if (n < 2) continue;
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length && j < i + n; j++) {
      const run = out.slice(i, j + 1);
      if (run.map((u) => u.key).join(' ') !== w || /[^\s\p{L}\p{M}]/u.test(text.slice(run[0].start, run[run.length - 1].end))) continue;
      out.splice(i, run.length, { text: text.slice(run[0].start, run[run.length - 1].end), key: w, start: run[0].start, end: run[run.length - 1].end, en: '' });
      break;
    }
  }
}
/** không and chưa at the end of a question ask it, rather than say "not". */
function questions(text, out) {
  for (let i = 0; i < out.length; i++) {
    const u = out[i];
    if (u.key !== 'không' && u.key !== 'chưa') continue;
    let j = i + 1;
    while (j < out.length && CALLS.has(out[j].key) && !/[.!?]/.test(text.slice(out[j - 1].end, out[j].start))) j++;
    const after = text.slice(out[j - 1].end, out[j] ? out[j].start : text.length);
    if (i === 0 || !/^[^\p{L}]*\?/u.test(after) || /[.!?,]/.test(text.slice(out[i - 1].end, u.start))) continue;
    u.en = u.key === 'chưa' ? 'yet?' : 'or not?';
    if (u.key !== 'không') continue;
    for (let k = i - 1; k >= 0 && !/[.!?]/.test(text.slice(out[k].end, out[k + 1].start)); k--) {
      if (out[k].key === 'có' && ASKED.has(out[k + 1].key.split(' ')[0])) out[k].en = '(do / is)';
    }
  }
}

const PEOPLE = new Set('tôi em anh chị cháu mình bạn bác chúng tôi'.split(' ').concat('chúng tôi'));
const PLACES = new Set(['việt nam', 'hà nội', 'sài gòn', 'đà nẵng', 'đà lạt', 'huế', 'sydney', 'miền bắc', 'miền nam', 'úc']);
const RIDES = new Set(['xe buýt', 'xe khách', 'xe máy', 'taxi', 'máy bay', 'tàu', 'xe đạp', 'ô tô']);
/** Common words whose meaning depends on the words around them. */
function inContext(text, out) {
  const between = (a, b) => text.slice(a ? a.end : 0, b ? b.start : text.length);
  out.forEach((u, i) => {
    const p = out[i - 1], n = out[i + 1], pk = p && !/[.!?,"]/.test(between(p, u)) ? p.key : '', nk = n && !/[.!?,"]/.test(between(u, n)) ? n.key : '';
    const first = !pk, stop = between(u, n), last = !nk || (CALLS.has(nk) && (!out[i + 2] || /[.!?,]/.test(between(n, out[i + 2]))));
    // any earlier word in the same sentence
    const before = (w) => { for (let k = i - 1; k >= 0; k--) { if (/[.!?]/.test(between(out[k], out[k + 1]))) return false; if (w.includes(out[k].key)) return true; } return false; };
    const is = (en) => { u.en = en; };
    switch (u.key) {
      case 'quá': if (['đắt', 'mắc', 'nhanh', 'ngọt'].includes(pk)) is('too'); break;
      case 'đây': if (nk === 'là') is('this'); break;
      case 'cho':
        if (PEOPLE.has(nk) && out[i + 2] && ['xem', 'hỏi', 'đi', 'xuống', 'đến', 'tính tiền'].includes(out[i + 2].key)) is('let');
        else if (pk === 'đừng') is('put in');
        else if (['gọi', 'bán'].includes(pk)) is('to');
        else if (['quà', 'bớt', 'mua', 'làm quà'].includes(pk)) is('for');
        break;
      case 'đi':
        if (RIDES.has(nk)) is('go by');
        else if (!nk && /^[.!,]/.test(stop.trim()) && pk && !['bạn', 'tôi', 'phải', 'không thể', 'sẽ', 'muốn', 'không', 'chưa', 'đã', 'sắp', 'cần'].includes(pk)) is('(go on)');
        break;
      case 'thôi': if (['đi', 'ăn'].includes(pk)) is('let\'s'); else if (first || pk === 'thì') is('never mind'); break;
      case 'được':
        if (['cũng', 'đều'].includes(pk)) is('fine');
        else if (['nghìn', 'ngàn', 'hai trăm', 'một trăm', 'dạ'].includes(pk)) is('OK');
        break;
      case 'có': if (u.en === 'have' && ['ở đây', 'gần đây', 'hôm nay'].includes(pk)) is('there is'); break;
      case 'đến': if (before(['từ'])) is('to'); break;
      case 'bạn': if (nk === 'tôi' || ['nhiều', 'người', 'với'].includes(pk)) is('friend'); break;
      case 'sao': if (pk === 'không') is('matter'); break;
      case 'đâu': if (!/^\?/.test(stop.trim()) && before(['không'])) is('at all'); break;
      case 'rồi': if (!last && !['à', 'mà', 'ạ'].includes(nk)) is('then'); break;
      case 'còn': if (first && nk !== 'phòng') is('and'); break;
      case 'nên': if (!['bạn', 'không'].includes(pk)) is('so'); break;
      case 'hay': if (nk === 'lắm' || nk === 'quá') is('good'); break;
      case 'đường': if (['ít', 'không'].includes(pk)) is('sugar'); break;
      case 'từ': if (['này', 'mới'].includes(nk)) is('word'); break;
      case 'mà': if (!nk) is('(you know!)'); break;
      case 'để': if (first) is('let'); break;
      case 'với': if (!nk) is('(please)'); break;
      case 'bao nhiêu': if (['tuổi', 'cây số', 'người'].includes(nk)) is('how many'); break;
      case 'bằng': if (pk === 'cao') is('equal to'); else if (pk === 'làm') is('from'); else if (nk === 'tiếng việt' || nk === 'tiếng anh') is('in'); break;
      case 'hơn': if (nk && !['không', 'được'].includes(nk)) is('more than'); break;
      case 'cái': if (nk && !['này', 'kia', 'nào', 'gì', 'đó', 'rẻ'].includes(nk)) is('(item)'); break;
      case 'là': if (pk === 'nghĩ') is('that'); break;
      case 'ở': if (PLACES.has(nk)) is('in'); break;
      case 'người': if (nk === 'nước nào') is('person'); break;
      case 'à': if (i === 0) is('ah'); break;
      case 'nói': if (['gì', 'thế nào', 'sao'].includes(nk)) is('say'); break;
      case 'trái': if (['rẽ', 'quẹo'].includes(pk)) is('left'); break;
      case 'phải': if (['rẽ', 'quẹo'].includes(pk)) is('right'); break;
      case 'ngon': if (['ngủ', 'không'].includes(pk) && before(['ngủ'])) is('well'); break;
      case 'làm': if (pk === 'đi') is('work'); break;
      case 'nhà': if (['về', 'ở', 'nhớ'].includes(pk) && (!nk || !PEOPLE.has(nk))) is('home'); break;
      case 'về': if (nk === 'nhà') is('go back'); break;
      case 'lên': case 'qua': if (pk === 'đi') is(u.key === 'lên' ? 'up' : 'across'); break;
      case 'năm': if (nk === 'mới') is('year'); break;
      case 'nghe': if (nk === 'nhạc') is('listen to'); break;
      case 'đọc': if (nk === 'thế nào') is('pronounce'); break;
    }
  });
}

export const glossOn = () => get().settings.gloss !== false;

/**
 * Vietnamese text with each word's meaning under it. `marks` is a list of [start, end] ranges to highlight.
 * Returns null when there's nothing to add (one unit, or meanings are switched off), so callers show plain text.
 */
export function glossHTML(text, marks = []) {
  if (!glossOn()) return null;
  text = text.normalize('NFC');
  const segs = segments(text);
  if (segs.length < 2 || !segs.some((s) => s.en)) return null;
  let out = '', pos = 0;
  segs.forEach((s, i) => {
    // opening quotes go with the next word, everything else with the word before
    const next = segs[i + 1] ? segs[i + 1].start : text.length;
    const gap = text.slice(s.end, next), cut = gap.search(/\s/);
    const lead = text.slice(pos, s.start).trim(), tail = cut < 0 ? gap : gap.slice(0, cut);
    const hit = marks.some(([a, b]) => s.start < b && s.end > a);
    out += `<span class="gw"><span class="gv">${esc(lead)}${hit ? '<mark>' : ''}${toneHTML(s.text)}${hit ? '</mark>' : ''}${esc(tail)}</span><small class="ge" lang="en">${esc(s.en) || '&nbsp;'}</small></span> `;
    pos = s.end + tail.length;
  });
  return `<span class="vi gloss" lang="vi">${out.trim()}</span>`;
}
