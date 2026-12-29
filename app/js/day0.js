// Day 0, who to call what: the lesson cards and the page. The words are in data/day0.js; js/hear.js runs it as a day.
import { toneHTML, esc } from './viet.js';
import { glossHTML, hint } from './gloss.js';
import { hintOrder, whereHTML } from './order.js';

const Z = window.HEAR.zero;
const vi = (t) => `<span class="vi" lang="vi">${toneHTML(t)}</span>`;

/** Every example says exactly who "I" and "you" are, so the meanings under the words are always right. */
export function hintZero() {
  for (const p of Z.parts) for (const [, , v, , g] of p.says) hint(v, {}, g);
  for (const x of Z.ear) if (x.g) hint(x.audio, {}, x.g);
  hintOrder(); // "Nhà em ở đâu?" is in both, and the guide shows it word by word
}
/** Everything said aloud in the lesson. */
export const zeroPhrases = () => [...Z.parts.flatMap((p) => [...p.says.map((x) => x[2]), ...p.q.map((x) => x.qvi).filter(Boolean)]), ...Z.ear.map((x) => x.audio)];
export const zeroPart = (id) => Z.parts.find((p) => p.id === id) || null;

/** Where a word stands in a sentence, for highlighting it. */
function spots(text, word) {
  if (!word) return [];
  return [...text.normalize('NFC').matchAll(new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, 'giu'))].map((m) => [m.index, m.index + m[0].length]);
}
function table(p, playBtn) {
  const three = p.table.some((r) => r[2]);
  return `<table class="who-table${three ? '' : ' two'}"><thead><tr><th>${three ? 'Who it is' : 'Meaning'}</th><th>${three ? 'Call them' : 'Say'}</th>${three ? '<th>You are</th>' : ''}</tr></thead>
    <tbody>${p.table.map(([who, call, you, extra]) => `<tr><td>${esc(who)}${extra ? `<small>${esc(extra)}</small>` : ''}</td><td><div class="call">${playBtn(call)}${vi(call)}</div></td>${three ? `<td>${vi(you)}</td>` : ''}</tr>`).join('')}</tbody></table>
    ${p.tableNote ? `<p class="hint-line">${esc(p.tableNote)}</p>` : ''}`;
}
/** One part of the lesson, for the session and for the page. */
export function partHTML(p, playBtn) {
  const para = (t) => `<p>${t.replace(/<i>(.*?)<\/i>/g, (_, w) => vi(w))}</p>`;
  return `<div class="part">${p.text.map(para).join('')}
    ${p.table ? table(p, playBtn) : ''}
    <ol class="chat says">${p.says.map(([who, label, v, en, , mark]) => `<li class="${who === 'y' ? 'you' : 'them'}"><div class="bub"><small class="by">${esc(label)}</small><p class="v">${glossHTML(v, spots(v, mark)) || vi(v)}</p><p class="en">${esc(en)}</p></div>${playBtn(v)}</li>`).join('')}</ol>
    ${(p.after || []).map(para).join('')}
    ${p.id === 'rule' ? `<details class="aside"><summary><span>Why does <span lang="vi">Nhà em ở đâu?</span> end with "where"?</span></summary>${whereHTML(playBtn)}<p>There's more on this under Word order, in Lessons.</p></details>` : ''}</div>`;
}
/** All the parts, one under the other and folded up, to look things up in later. */
export const partsHTML = (playBtn) => `<section class="notes parts">${Z.parts.map((p) => `<details data-part="${p.id}"><summary><span><strong>${esc(p.title)}</strong><small>${esc(p.sum)}</small></span></summary>${partHTML(p, playBtn)}</details>`).join('')}
  <details><summary><span><strong>How sure is this?</strong><small>Where it comes from, and what to check with her</small></span></summary>
    <p>It was put together from the sources below. No Vietnamese speaker has checked it yet, and every family has its own habits. What people ask you to call them always wins.</p>
    <ul class="why">${Z.sources.map(([what, sure, link]) => `<li><h3>${esc(what)}</h3><p class="muted">${esc(sure)}${link ? ` <a href="${esc(link)}" target="_blank" rel="noopener">Read the source</a>` : ''}</p></li>`).join('')}</ul></details></section>`;
