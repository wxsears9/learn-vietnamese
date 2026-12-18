// Shared bits for typing Vietnamese: Telex, the tone/letter buttons, and forgiving grading with feedback.
import { glossHTML } from './gloss.js';
import { attachTelex, attachAccentBar, gradeVi, diffVi, toneHTML, esc } from './viet.js';
import { get } from './store.js';

export const typeHint = () => (get().settings.telex
  ? 'Type a word, then tap a tone or letter. Telex also works: <b>aa</b>→â <b>ow</b>→ơ <b>dd</b>→đ, then <b>s f r x j</b> for á à ả ã ạ.'
  : 'Type a word, then tap a tone or letter button.');

/** Telex + tone/letter buttons on a Vietnamese text box. Returns the button row. */
export function wireViInput(inp) {
  attachTelex(inp, () => get().settings.telex);
  return attachAccentBar(inp);
}

const vi = (t) => `<span class="vi" lang="vi">${toneHTML(t)}</span>`;

/**
 * Grade typed Vietnamese and build the feedback.
 * Returns { ok, level, target, warn, html } — warn is a short heading for passes with slips.
 */
export function gradeTyped(typed, targets, en = '') {
  const g = gradeVi(typed, targets);
  const enPart = en ? ` <span class="sol-en">${esc(en)}</span>` : '';
  if (g.level === 'exact') return { ...g, warn: null, html: `${glossHTML(g.target) || vi(g.target)}${enPart}` };
  const diff = `<span class="vi diff" lang="vi">${diffVi(typed, g.target)}</span>${enPart}`;
  if (g.level === 'tones') return { ...g, warn: 'Almost: check the tones', html: `${diff}<br><small class="muted">Words with a wavy line need a different tone or accent.</small>` };
  if (g.level === 'typo') {
    const tonesToo = /d-tone/.test(diff);
    return { ...g, warn: tonesToo ? 'Close: a spelling slip, and check the tones' : 'Close: a small spelling slip', html: `${diff}<br><small class="muted">You wrote <span lang="vi">${esc(typed)}</span>. Red = spelling${tonesToo ? ', wavy line = tone or accent' : ''}.</small>` };
  }
  return { ...g, warn: null, html: `You wrote <span lang="vi">${esc(typed)}</span><br>${diff}` };
}
