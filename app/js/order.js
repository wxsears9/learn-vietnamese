// Beginner (the first tab in Lessons): day 0 on who to call what, and the word order guide. The words are in data/order.js.
import * as S from './store.js';
import * as Y from './sync.js';
import { toneHTML, esc } from './viet.js';
import { hint } from './gloss.js';

const PARTS = window.ORDER;
const key = (p) => 'ord:' + p.id;
const vi = (t) => `<span class="vi" lang="vi">${toneHTML(t)}</span>`;
const NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const cells = (row) => row.split('|').map((c) => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)]; });
/** The whole sentence of a row, for saying aloud. */
const sentence = (row) => cells(row).map(([w]) => w).filter(Boolean).join(' ');
const wordMap = (g) => new Map(g.split(';').map((x) => x.split('=')));

/** A paragraph from the data: <i> marks Vietnamese. */
export const para = (t) => `<p>${t.replace(/<i>(.*?)<\/i>/g, (_, w) => vi(w))}</p>`;

/** Sentences lined up in columns, each word with its meaning under it, then what they mean in English. */
export function slotsHTML({ lead, cols, rows, hi = -1 }, playBtn) {
  const wide = Math.max(...rows.map((r) => cells(r[1]).length));
  const line = ([, row]) => {
    const c = cells(row);
    return `<tr>${Array.from({ length: wide }, (_, i) => `<td${i === hi ? ' class="hi"' : ''}>${c[i] ? `${c[i][0] ? `<span class="sv">${vi(c[i][0])}</span>` : ''}<small${c[i][0] ? '' : ' class="none"'}>${esc(c[i][1])}</small>` : ''}</td>`).join('')}</tr>`;
  };
  return `${lead ? para(lead) : ''}<div class="slots"><table>${cols ? `<thead><tr>${cols.slice(0, wide).map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(line).join('')}</tbody></table>
    <ul>${rows.map(([who, row, en]) => `<li>${playBtn(sentence(row))}<span>${who ? `<b>${esc(who)}</b> ` : ''}${esc(en)}</span></li>`).join('')}</ul></div>`;
}
/** The sentence that starts the question part, for day 0 to explain on the spot. */
export const whereHTML = (playBtn) => {
  const p = PARTS.find((x) => x.id === 'question');
  return `${p.text.map(para).join('')}${slotsHTML(p.sets[0], playBtn)}`;
};

const piecesHTML = ({ rows, en }, playBtn) => `<div class="pieces"><table><tbody>${rows.map(([ask, v, g]) => `<tr><th scope="row">${esc(ask)}</th><td><span class="sv">${vi(v)}</span><small>${esc(g)}</small></td></tr>`).join('')}</tbody></table>
    <ul><li>${playBtn(rows.map((r) => r[1]).join(' '))}<span>${esc(en)}</span></li></ul></div>`;
const tableHTML = (rows, playBtn) => `<h2>The question words</h2><table class="who-table ask-table"><thead><tr><th>Word</th><th>Example</th></tr></thead>
    <tbody>${rows.map(([w, m, v, e]) => `<tr><td>${vi(w)}<small>${esc(m)}</small></td><td><div class="call">${playBtn(v)}<span>${vi(v)}<small>${esc(e)}</small></span></div></td></tr>`).join('')}</tbody></table>`;

/** What the words mean in the "put in order" sentences, where anh is "I" or "my" and em is "you" or "your". */
export function hintOrder() { for (const p of PARTS) hint(p.build.v, {}, '', wordMap(p.build.g)); }
/** Everything said aloud in the guide. */
export const orderPhrases = () => PARTS.flatMap((p) => [
  ...(p.sets || []).flatMap((s) => s.rows.map((r) => sentence(r[1]))), ...(p.pieces || []).map((x) => x.rows.map((r) => r[1]).join(' ')),
  ...(p.table || []).map((r) => r[2]), ...p.q.flatMap((x) => [x.qvi, x.optVi && x.options[x.a]].filter(Boolean)), p.build.v]);

const zeroDone = () => !!S.progress('hear:zero');
/** How much of Beginner is done: day 0 and each part of the guide. */
export const beginner = () => ({ done: PARTS.filter((p) => S.progress(key(p))).length + (zeroDone() ? 1 : 0), of: PARTS.length + 1 });

export function installOrder({ route, go, runSession, view, $, playBtn, ICON, learnTabs }) {
  const tick = (on) => (on ? `<span class="kw-done" title="Done">${ICON.check}</span>` : '');
  const read = (p) => { if (!S.progress(key(p))) { S.markDone(key(p)); Y.scheduleSync(); } };

  route(/^\/learn$/, () => {
    view.innerHTML = `
      <header class="page-head"><h1>Lessons</h1></header>
      ${learnTabs('begin')}
      <p class="sub">Two things that make everything else easier: who to call what, and the order the words go in.</p>
      <h2 class="mode-head">Pronouns</h2>
      <ul class="pat-list hear-days">
        <li><a href="#/practice/hear/zero"><b class="day-n">0</b><div><strong>Who to call what</strong><span class="muted">Day 0. All the words for "I" and "you"</span></div>${tick(zeroDone())}</a></li>
      </ul>
      <p class="hint-line"><a href="#/practice/pronouns">Quick table and practice situations</a></p>
      <h2 class="mode-head">Word order</h2>
      <p class="sub">How sentences are put together, and why they don't match English word for word. Read it in order, or open the part you're stuck on.</p>
      <ol class="pat-list hear-days">${PARTS.map((p, i) => `<li><a href="#/learn/order/${p.id}"><b class="day-n">${i + 1}</b><div><strong>${esc(p.title)}</strong><span class="muted">${esc(p.sum)}</span></div>${tick(S.progress(key(p)))}</a></li>`).join('')}</ol>`;
  });

  route(/^\/learn\/order\/([a-z]+)$/, (id) => {
    const i = PARTS.findIndex((p) => p.id === id), p = PARTS[i], prev = PARTS[i - 1], next = PARTS[i + 1];
    if (!p) return go('#/learn');
    view.innerHTML = `
      <header class="page-head"><a class="back" href="#/learn" aria-label="Beginner">${ICON.back}</a><div><h1>${esc(p.title)}</h1><p class="sub">Word order, part ${i + 1} of ${PARTS.length}</p></div></header>
      <article class="part order-part">
        ${p.text.map(para).join('')}
        ${(p.sets || []).map((s) => slotsHTML(s, playBtn)).join('')}
        ${(p.pieces || []).map((x) => piecesHTML(x, playBtn)).join('')}
        ${p.table ? tableHTML(p.table, playBtn) : ''}
        ${p.after.map(para).join('')}
        <a class="btn primary wide" href="#/learn/order/${id}/go">Try ${p.q.length + 1} quick questions</a>
        <p class="hint-line">Or skip them and carry on reading.</p>
      </article>
      <nav class="pager order-pager">${prev ? `<a href="#/learn/order/${prev.id}">${ICON.back} Part ${i}</a>` : '<span></span>'}<a class="on" href="${next ? `#/learn/order/${next.id}` : '#/learn'}">${next ? esc(next.title) : 'Back to Beginner'} ${NEXT}</a></nav>`;
    $('.pager .on', view).addEventListener('click', () => read(p));
  });

  route(/^\/learn\/order\/([a-z]+)\/go$/, (id) => {
    const i = PARTS.findIndex((p) => p.id === id), p = PARTS[i], next = PARTS[i + 1];
    if (!p) return go('#/learn');
    const { v, e, extra, alt } = p.build;
    runSession([...p.q.map((q) => ({ t: 'choice', label: 'Word order', mistakeKey: `choice:ord:${id}:${q.qvi || q.q}`, ...q })), { t: 'order', vi: v, en: e, extra, alt }], {
      exit: `#/learn/order/${id}`,
      finish: (score, gained) => {
        S.markDone(key(p), score); S.addXP(3 + gained); Y.scheduleSync();
        return { xp: 3 + gained, back: '#/learn', nextEn: true, ...(next ? { nextHref: `#/learn/order/${next.id}`, nextLabel: `Next: ${next.title}` } : {}) };
      },
    });
  });
}
