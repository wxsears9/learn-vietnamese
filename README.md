# Học Tiếng Việt: Learn Vietnamese

An installable web app (PWA) for iPhone, Android and Mac. It works offline after a one-time download.

**Live app:** https://wxsears9.github.io/learn-vietnamese/

## Publishing changes

The site is served by GitHub Pages from the `gh-pages` branch, which holds the contents of `app/`. After editing, bump `VERSION` in `app/sw.js`, commit, then:

```bash
git push origin main && git push origin $(git subtree split --prefix app):refs/heads/gh-pages
```

## What's in it

- **31 lessons in 9 units**: tones, greetings, numbers, family, food and restaurants, time, verbs and tenses, classifiers, shopping, directions, weather, health, feelings, home, work, hobbies, travel, comparisons, connectors and sentence particles. That's about 550 words and 160 phrases. Each lesson has notes, vocabulary with audio, and exercises: multiple choice, listening, typing and sentence building.
- **Northern and Southern Vietnamese**: switch in Settings. Words that differ (bố/ba, đắt/mắc, bát/chén…) show your dialect first and the other one underneath.
- **Tone colours**: every Vietnamese syllable is coloured by its tone, and there is a tone trainer with pitch-contour drawings.
- **Flashcards with spaced repetition** (SM-2 style): words from finished lessons, plus any word you save from the dictionary.
- **Practice**: tone trainer, listening, speaking (pronunciation check needs internet), sentence builder, spelling, mixed quiz.
- **Daily goal, XP and streak.**
- **Dictionary**: 106,065 English→Vietnamese and 40,093 Vietnamese→English entries, fully offline. Accents are optional when searching. Vietnamese→English comes mainly from Wiktionary; each English entry starts with its common translations (hand-checked for the most frequent words in `tools/common_en_vi.tsv`, otherwise picked where Wiktionary and FVDP agree).
- **Sentence translator**: online through MyMemory, or on the device with OPUS-MT models (about 210 MB, works with no internet).
- **Saved tab**: star words and translations to keep them as favourites; the last 100 lookups and translations are kept as history. Both sync between devices.
- **Telex typing**: type Vietnamese on any keyboard (`tieengs vieetj` → `tiếng việt`).
- **Sync between phone and Mac**: progress is stored in one private GitHub Gist, using a token that has only the `gist` permission. Export/import backup also works without sync.

## Folder layout

```
app/                 the whole website (deploy this folder)
  index.html, css/, js/, fonts/, icons/
  data/lessons.js    course content (edit here to add lessons)
  dict/              dictionary shards built by tools/build_dict.py
  vendor/transformers/  transformers.js 3.8.1 + ONNX runtime (on-device translation)
  sw.js              offline caching (bump VERSION when you change files)
tools/build_dict.py  rebuilds dict/ from FVDP, Wiktionary (kaikki.org JSONL), the lesson words and tools/common_en_vi.tsv
tools/export_lesson_words.mjs  exports the lesson vocabulary for build_dict.py
```

## Run locally

```bash
python3 -m http.server 8790 --directory app
```

Then open http://localhost:8790.

## Install on your devices

The app has to be served over HTTPS (for example GitHub Pages) to install and work offline on a phone.

- **iPhone/iPad (Safari)**: open the site, tap Share → **Add to Home Screen**.
- **Mac (Safari 17+)**: open the site, choose **File → Add to Dock**.
- **Chrome / Edge / Android**: use the install icon in the address bar or the menu.

Then open the app, go to **Settings → Offline**, and download the dictionary (26 MB) and the sentence translator (about 210 MB).

For voices, make sure a Vietnamese voice is installed:
- iPhone: Settings → Accessibility → Spoken Content → Voices → Vietnamese.
- Mac: System Settings → Accessibility → Spoken Content → System voice → Manage Voices → Vietnamese.

## Credits

- Dictionary: Wiktionary (CC BY-SA 4.0, via kaikki.org) and the Free Vietnamese Dictionary Project (Hồ Ngọc Đức and contributors), GPL.
- Translation models: Helsinki-NLP OPUS-MT (`Xenova/opus-mt-en-vi`, `Xenova/opus-mt-vi-en`), CC-BY 4.0.
- transformers.js (Apache-2.0), Be Vietnam Pro font (OFL).
