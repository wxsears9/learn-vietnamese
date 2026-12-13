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
export function applyTone(word, tone) {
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


// ---------- answer grading (typed or spoken Vietnamese) ----------
function lev(a, b) {
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
/**
 * Grade a typed answer against one or more correct versions.
 * level: 'exact' | 'tones' (only tone/accent marks differ) | 'typo' (a small spelling slip) | 'wrong'.
 * ok is true for everything but 'wrong': tone and spelling slips pass with a note.
 */
export function gradeVi(typed, targets) {
  let best = null;
  for (const t of [].concat(targets).filter(Boolean)) {
    const a = normAnswer(typed), b = normAnswer(t);
    let level;
    if (!a) level = 'wrong';
    else if (a === b) level = 'exact';
    else if (fold(a) === fold(b)) level = checkVi(a, b) === 'exact' ? 'exact' : 'tones';
    else {
      const fb = fold(b), n = fb.replace(/ /g, '').length;
      const allow = n <= 4 ? 0 : n <= 8 ? 1 : n <= 18 ? 2 : n <= 35 ? 3 : 4;
      level = lev(fold(a), fb) <= allow ? 'typo' : 'wrong';
    }
    const rank = { exact: 0, tones: 1, typo: 2, wrong: 3 }[level];
    if (!best || rank < best.rank) best = { level, rank, target: t };
  }
  best = best || { level: 'wrong', rank: 3, target: '' };
  best.ok = best.level !== 'wrong';
  return best;
}
/** Share of the target's words that appear in the answer (ignoring marks), 0..1. */
export function wordRecall(typed, target) {
  const a = fold(normAnswer(typed)).split(' '), b = fold(normAnswer(target)).split(' ').filter(Boolean);
  if (!b.length) return 0;
  const pool = [...a];
  let hit = 0;
  for (const w of b) { const i = pool.indexOf(w); if (i >= 0) { hit++; pool.splice(i, 1); } }
  return hit / b.length;
}
/** Target sentence as HTML, marking words the answer got wrong: d-tone = tone/accent differs, d-miss = missing or misspelled. */
export function diffVi(typed, target) {
  const tw = normAnswer(typed).split(' ').filter(Boolean);
  const words = target.match(/\S+/g) || [];
  const core = (w) => normAnswer(w);
  const A = tw.map(fold), B = words.map((w) => fold(core(w)));
  // longest common subsequence on the unaccented words
  const L = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const match = new Map();
  for (let i = 0, j = 0; i < A.length && j < B.length;) {
    if (A[i] === B[j]) { match.set(j, tw[i]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  return words.map((w, j) => {
    const html = toneHTML(w);
    if (!B[j]) return html;
    if (!match.has(j)) return `<span class="d-miss">${html}</span>`;
    return match.get(j) === core(w) ? html : `<span class="d-tone">${html}</span>`;
  }).join(' ');
}

// ---------- tone & accent buttons (for keyboards without Vietnamese) ----------
const LETTER_BASE = { 'ă': 'a', 'â': 'a', 'ê': 'e', 'ô': 'o', 'ơ': 'o', 'ư': 'u', 'đ': 'd' };
const FAMILY = { a: 'aăâ', e: 'eê', o: 'oôơ', u: 'uư', d: 'dđ' };
const keepCase = (orig, ch) => (orig !== orig.toLowerCase() ? ch.toUpperCase() : ch);
/** Put a tone on a word, or take it off if the word already has that tone. tone: 1 huyền … 5 nặng */
export function toggleTone(word, tone) {
  return toneOf(word) === tone ? stripTone(word) : applyTone(word, tone);
}
/** Turn a letter of the word into ă â ê ô ơ ư or đ (pressing it again turns it back). Null if the word has no such letter. */
export function setLetter(word, ch) {
  const tone = toneOf(word), plain = stripTone(word), lower = plain.toLowerCase(), base = LETTER_BASE[ch];
  if (!base) return null;
  // uo -> ươ together, as in người, được
  if ((ch === 'ư' || ch === 'ơ') && /u[oơ]|ư[oơ]/.test(lower) && !lower.includes('ươ')) {
    const m = lower.search(/[uư][oơ]/);
    const out = plain.slice(0, m) + keepCase(plain[m], 'ư') + keepCase(plain[m + 1], 'ơ') + plain.slice(m + 2);
    return applyTone(out, tone);
  }
  let i = lower.length - 1;
  while (i >= 0 && !FAMILY[base].includes(lower[i])) i--;
  if (i < 0) return null;
  const rep = lower[i] === ch ? base : ch;
  return applyTone(plain.slice(0, i) + keepCase(plain[i], rep) + plain.slice(i + 1), tone);
}
const WORD_END = new RegExp('([' + VI_CHARS + ']+)(\\s*)$');
/** Add a row of tone and letter buttons after a Vietnamese text box. Returns the row (hide it with .hidden). */
export function attachAccentBar(el) {
  const bar = document.createElement('div');
  bar.className = 'accent-bar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Add tones and Vietnamese letters');
  const tones = [[2, 'á', 'sắc'], [1, 'à', 'huyền'], [3, 'ả', 'hỏi'], [4, 'ã', 'ngã'], [5, 'ạ', 'nặng']];
  bar.innerHTML = tones.map(([t, c, n]) => `<button type="button" data-tone="${t}" title="${n} tone" aria-label="${n} tone">${c}</button>`).join('')
    + '<span class="sep" aria-hidden="true"></span>'
    + ['ă', 'â', 'ê', 'ô', 'ơ', 'ư', 'đ'].map((c) => `<button type="button" data-ch="${c}" aria-label="letter ${c}">${c}</button>`).join('');
  // iOS keeps freshly typed letters as unfinished ("marked") text that isn't in el.value yet;
  // blurring and refocusing commits them so the tone lands on the right word
  let composing = false;
  el.addEventListener('compositionstart', () => { composing = true; });
  el.addEventListener('compositionend', () => { composing = false; });
  const apply = (b) => {
    if (composing || !el.value) { el.blur(); el.focus(); composing = false; }
    const pos = el.selectionStart ?? el.value.length, v = el.value;
    const m = v.slice(0, pos).match(WORD_END);
    let next = null, start = pos, end = pos;
    if (m) { start = pos - m[0].length; end = pos - m[2].length; }
    if (b.dataset.tone) {
      if (!m) return;
      next = toggleTone(m[1], +b.dataset.tone);
    } else {
      next = m ? setLetter(m[1], b.dataset.ch) : null;
      if (next === null) { next = b.dataset.ch; start = end = pos; }
    }
    el.value = v.slice(0, start) + next + v.slice(end);
    const caret = start + next.length + (pos - end);
    el.focus();
    el.setSelectionRange(caret, caret);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  bar.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); }); // keep the keyboard and caret in the box
  bar.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
  bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && !el.disabled) apply(b); });
  // on touch screens act on touchend and cancel the rest: the text box keeps focus (keyboard stays up),
  // and fast repeated taps each count once (the page's double-tap helper doesn't see them)
  bar.addEventListener('touchend', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (!el.disabled) apply(b);
  }, { passive: false });
  el.after(bar);
  return bar;
}
