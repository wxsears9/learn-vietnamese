// Vietnamese text helpers: tones, folding, tone-coloured HTML, Telex typing.

export const TONES = [
  { key: 'ngang', name: 'ngang', en: 'level', mark: '', comb: '' },
  { key: 'huyen', name: 'huyền', en: 'low falling', mark: '◌̀', comb: '̀' },
  { key: 'sac', name: 'sắc', en: 'high rising', mark: '◌́', comb: '́' },
  { key: 'hoi', name: 'hỏi', en: 'dipping', mark: '◌̉', comb: '̉' },
  { key: 'nga', name: 'ngã', en: 'broken rising', mark: '◌̃', comb: '̃' },
  { key: 'nang', name: 'nặng', en: 'low heavy', mark: '◌̣', comb: '̣' },
];
const TONE_COMBS = ['̀', '́', '̉', '̃', '̣'];
const TONE_RE = /[̣̀́̉̃]/g;

const VOWELS = 'aăâeêioôơuưy';
const VI_CHARS = 'a-zA-ZàáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬĐÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴ';
export const WORD_RE = new RegExp('[' + VI_CHARS + ']+', 'g');
const HAS_VI_MARK = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;

export const hasViMarks = (s) => HAS_VI_MARK.test(s);

/** lower-case, strip every diacritic, đ→d */
export function fold(s) {
  return s.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
}
/** strip only tone marks, keep vowel letters like ă/ơ */
export function stripTone(s) {
  return s.normalize('NFD').replace(TONE_RE, '').normalize('NFC');
}
/** tone index (0-5) of one syllable */
export function toneOf(syl) {
  const d = syl.normalize('NFD');
  for (let i = 0; i < TONE_COMBS.length; i++) if (d.includes(TONE_COMBS[i])) return i + 1;
  return 0;
}
export const tonesOf = (text) => (text.match(WORD_RE) || []).map(toneOf);

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export { esc };

/** HTML with each syllable wrapped in a tone-colour span */
export function toneHTML(text) {
  let out = '', last = 0;
  text.replace(WORD_RE, (w, idx) => {
    out += esc(text.slice(last, idx));
    out += `<span class="t${toneOf(w)}">${esc(w)}</span>`;
    last = idx + w.length;
    return w;
  });
  return out + esc(text.slice(last));
}

/** Normalise for answer checking. */
export function normAnswer(s) {
  return s.toLowerCase().normalize('NFC').replace(/[.,!?;:"'“”‘’…()\-]/g, ' ').replace(/\s+/g, ' ').trim();
}
/** Compare a typed Vietnamese answer. Returns 'exact' | 'tones' (letters right, tones wrong) | 'wrong' */
export function checkVi(typed, target) {
  const a = normAnswer(typed), b = normAnswer(target);
  if (!a) return 'wrong';
  const sa = a.split(' '), sb = b.split(' ');
  if (fold(a) !== fold(b)) return 'wrong';
  // same letters; compare vowel marks and tones per syllable (ignores tone placement style)
  for (let i = 0; i < sb.length; i++) {
    if (stripTone(sa[i]) !== stripTone(sb[i]) || toneOf(sa[i]) !== toneOf(sb[i])) return 'tones';
  }
  return 'exact';
}

// ---------- Telex ----------
const isV = (ch) => VOWELS.includes(stripTone(ch.toLowerCase()));
function applyTone(word, tone) {
  const plain = stripTone(word);
  if (!tone) return plain;
  const lower = plain.toLowerCase();
  const idx = [];
  for (let i = 0; i < lower.length; i++) {
    if (!VOWELS.includes(lower[i])) continue;
    if (lower[i] === 'u' && i > 0 && lower[i - 1] === 'q') continue;
    if (lower[i] === 'i' && i > 0 && lower[i - 1] === 'g' && i + 1 < lower.length && VOWELS.includes(lower[i + 1])) continue;
    idx.push(i);
  }
  // only the first contiguous vowel run
  const run = [];
  for (const i of idx) { if (!run.length || i === run[run.length - 1] + 1) run.push(i); else break; }
  if (!run.length) return plain;
  let pos;
  const marked = run.filter((i) => 'ăâêôơư'.includes(lower[i]));
  const after = lower.slice(run[run.length - 1] + 1);
  if (marked.length) pos = marked.length > 1 ? marked[marked.length - 1] : marked[0];
  else if (run.length === 1) pos = run[0];
  else if (run.length >= 3) pos = run[1];
  else pos = after ? run[1] : run[0];
  const ch = (plain[pos].normalize('NFD') + TONE_COMBS[tone - 1]).normalize('NFC');
  return plain.slice(0, pos) + ch + plain.slice(pos + 1);
}
const TONE_KEYS = { s: 2, f: 1, r: 3, x: 4, j: 5, z: 0 };
const CIRC = { a: 'â', e: 'ê', o: 'ô' };

/** One Telex keystroke: current word + typed char -> new word */
export function telexStep(word, c) {
  const lc = c.toLowerCase();
  const upper = c !== lc;
  const lw = word.toLowerCase();
  const hasVowel = [...lw].some(isV);
  if (lc in TONE_KEYS && hasVowel) {
    const t = TONE_KEYS[lc], cur = toneOf(word);
    if (t === 0 && cur === 0) return word + c;
    if (t !== 0 && cur === t) return stripTone(word) + c;
    return applyTone(word, t);
  }
  const tone = toneOf(word);
  let base = stripTone(word);
  const lb = base.toLowerCase();
  if (lc === 'd' && lb.endsWith('d')) {
    return applyTone(base.slice(0, -1) + (base.endsWith('D') ? 'Đ' : 'đ'), tone);
  }
  if (CIRC[lc]) {
    let i = lb.length - 1;
    while (i >= 0 && !VOWELS.includes(lb[i])) i--;
    if (i >= 0 && lb[i] === lc) {
      const rep = base[i] === base[i].toUpperCase() ? CIRC[lc].toUpperCase() : CIRC[lc];
      return applyTone(base.slice(0, i) + rep + base.slice(i + 1), tone);
    }
  }
  if (lc === 'w') {
    const m = lb.search(/u[oơ]/);
    if (m >= 0) {
      const u = base[m] === 'U' ? 'Ư' : 'ư', o = base[m + 1].toLowerCase() === base[m + 1] ? 'ơ' : 'Ơ';
      return applyTone(base.slice(0, m) + u + o + base.slice(m + 2), tone);
    }
    let i = lb.length - 1;
    while (i >= 0 && !'aou'.includes(lb[i])) { if (VOWELS.includes(lb[i])) { i = -1; break; } i--; }
    if (i >= 0) {
      const map = { a: 'ă', o: 'ơ', u: 'ư' };
      let rep = map[lb[i]];
      if (base[i] !== lb[i]) rep = rep.toUpperCase();
      return applyTone(base.slice(0, i) + rep + base.slice(i + 1), tone);
    }
    return word + (upper ? 'Ư' : 'ư');
  }
  return tone ? applyTone(base + c, tone) : word + c;
}

/** Attach Telex conversion to an <input>/<textarea>. enabled() is checked per keystroke. */
export function attachTelex(el, enabled) {
  el.setAttribute('autocapitalize', 'off');
  el.setAttribute('autocorrect', 'off');
  el.setAttribute('spellcheck', 'false');
  el.addEventListener('beforeinput', (e) => {
    if (!enabled() || e.inputType !== 'insertText' || !e.data || e.data.length !== 1) return;
    if (!/[a-zA-Z]/.test(e.data)) return;
    const { selectionStart: s, selectionEnd: en, value } = el;
    if (s !== en) return;
    const before = value.slice(0, s);
    const m = before.match(new RegExp('[' + VI_CHARS + ']*$'));
    const word = m ? m[0] : '';
    if (!word) return;
    const next = telexStep(word, e.data);
    if (next === word + e.data) return;
    e.preventDefault();
    const start = s - word.length;
    el.value = value.slice(0, start) + next + value.slice(s);
    const pos = start + next.length;
    el.setSelectionRange(pos, pos);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
