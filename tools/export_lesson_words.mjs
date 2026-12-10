// Export the hand-checked lesson vocabulary for build_dict.py.
// usage: node tools/export_lesson_words.mjs app/data/lessons.js lesson_words.json
import fs from 'fs';
const window = {}; eval(fs.readFileSync(process.argv[2], 'utf8'));
const out = [];
for (const [id, l] of Object.entries(window.LESSONS)) for (const w of l.words || []) out.push({ vi: w[0], en: w[1], s: w[2] || '', lesson: id });
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log(out.length, 'lesson words exported');
