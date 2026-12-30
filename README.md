# Học Tiếng Việt: Learn Vietnamese

An installable web app (PWA) for iPhone, Android and Mac. It works offline after a one-time download.

**Live app:** https://wxsears9.github.io/learn-vietnamese/

## Publishing changes

The site is served by GitHub Pages from the `gh-pages` branch, which holds the contents of `app/`. After editing, bump `VERSION` in `app/sw.js`, commit, then:

```bash
git push origin main && git push origin $(git subtree split --prefix app):refs/heads/gh-pages
```

## What's in it

- **The map**: the app opens on Vietnam's north to south railway. Each of the 24 days (and day 0) is a stop, from Bắc Ninh to Sài Gòn. The train waits at the next day to do, and finishing it moves the train on. Any stop can be tapped and started at any time, in any order. Swipe sideways to go from stop to stop.
- **Four tabs**: Map, Explore (everything else in the app), Album and Dictionary.
- **Album**: the 164 picture words and the towns passed so far. A word's photo turns from grey to colour once it's learned.
- **31 lessons in 9 units**: tones, greetings, numbers, family, food and restaurants, time, verbs and tenses, classifiers, shopping, directions, weather, health, feelings, home, work, hobbies, travel, comparisons, connectors and sentence particles. That's about 550 words and 160 phrases. Each lesson has notes, vocabulary with audio, and exercises: multiple choice, listening, typing and sentence building.
- **Northern and Southern Vietnamese**: switch in Settings. Words that differ (bố/ba, đắt/mắc, bát/chén…) show your dialect first and the other one underneath.
- **Tone colours**: every Vietnamese syllable is coloured by its tone, and there is a tone trainer with pitch-contour drawings.
- **Flashcards with spaced repetition** (SM-2 style): words from finished lessons, plus any word you save from the dictionary.
- **Beginner** (the first tab in Lessons): day 0 on who to call what, and a 10-part guide to word order. Sentences sit in columns with each word's meaning under it, so a question and its answer can be compared slot by slot. Each part has three optional quick questions.
- **Key words**: 149 words in 13 groups. First the grammar glue words (không, chưa, rồi, là, ở, đã, đang, sẽ, được, phải, gì, đâu, nhé, ạ…), then common words by topic. Each has a note on how to use it, patterns and example sentences. You learn each sentence and then type it back from memory.
- **Forgiving typing**: tone and letter buttons (á à ả ã ạ ă â ê ô ơ ư đ) under every Vietnamese text box, so no Vietnamese keyboard is needed. Answers with missing tones or a small typo still pass, with the slips marked.
- **Sentence patterns**: 17 core sentence shapes, each drilled by putting the words in order and then typing the sentence.
- **Sounds**: a pronunciation course (tones, a/ă/â, o/ô/ơ, u/ư, ng/nh, t/th/đ, final consonants, Southern sounds) with minimal pairs and listening tests.
- **Practice**: role-play conversations (café, taxi, market, directions, restaurant, hotel…) that you say or type; shadowing with a speech check; listening stories with questions; who-to-call-what (anh, chị, em, cô, chú…); mistake review (anything you got wrong comes back until you get it right); plus tone trainer, listening, speaking, sentence builder, spelling and mixed quiz. Speech checking needs internet.
- **Word-by-word meanings**: each word's direct meaning sits under it in sentences (switch off in Settings). Questions leave it out until you've answered.
- **Listen and speak**: twenty-four days, each in the length you choose (10, 15, 20, 25 or 30 minutes; the longer ones end with handwriting; the second twelve have longer, quicker phrases) of understanding everyday Vietnamese by ear, then answering. Sound first, sound-alike word picks, whole conversations, answers from memory, and a timed round. Starts with day 0, an in-depth lesson on who to call what (pronouns): eight parts with examples, questions and a page to look things up in later. Includes a ready-made message for a free AI voice app, a few lines to learn by heart, and the research behind it.
- **Handwriting**: pen-and-paper practice. Copy a word once with its English next to it, then write it from memory (from the English or from the sound), compare and mark yourself. Letters and accents, five key words and the phrases from day 0 and each of the 24 days, and all the key words, on their own review schedule. Two looks (plain, slate), clear print plus the joined-up style taught in Vietnamese schools, and the research behind it.
- **Pictures**: 164 everyday words in 14 topics (food, home, clothes, getting around, places, Vietnam, animals and more), each with a real photo and an example sentence. Meet four words, pick the photo you hear, then name each photo from memory. Finished topics join the flashcards with their photos, and a mix goes over everything met so far. All the app's photos save themselves for offline use.
- **Carry on**: a button on Map and Explore goes back to the exact question or line you were on, even after closing the app.
- **Real voice**: record someone saying the app's phrases and hear them instead of the device voice. Optionally make an AI copy of their voice on a Mac for the other sentences. Recordings stay on your devices. Only record someone who has agreed to it.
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
  data/keywords.js, patterns.js, sounds.js, pronouns.js, stories.js, dialogues.js   content for the newer sections
  js/extra.js        key words, patterns, sounds, stories, conversations, shadowing, pronouns, mistake review
  data/day0.js, js/day0.js     day 0, who to call what: the lesson, its questions and sources
  data/order.js, js/order.js   Beginner and the word order guide: its parts, example sentences and questions
  data/write.js, js/write.js   handwriting: the words, exercises and review (fonts: Patrick Hand and Playwrite Việt Nam, both SIL OFL, licences in fonts/)
  data/pictures.js, js/pics.js, pics/   picture words: topics and sentences, the exercises, and the photos (560 px squares, named by word id)
  data/pic-credits.json  who took each photo and its licence (shown on the "Who took the photos" page)
  js/map.js          the map, the stop pages, Explore, the Album and word pages
  js/look.js, css/look.css     the photo and colour behind each page, and the full-screen layout
  data/line.js       which photo goes with each day and page, and the towns along the line
  data/map.js        the coast and railway shapes, built by tools/build_map.py
  pics/big/, pics/stop/        full-screen photos and town photos
  data/gloss.js      word meanings, plus fixes for single sentences (rules are in js/gloss.js)
  js/place.js        remembers where you were; js/voice.js, voicepage.js  recordings and AI clips (kept in IndexedDB)
  dict/              dictionary shards built by tools/build_dict.py
  vendor/transformers/  transformers.js 3.8.1 + ONNX runtime (on-device translation)
  sw.js              offline caching (bump VERSION when you change files)
tools/build_map.py   rebuilds data/map.js from Natural Earth map data
tools/build_dict.py  rebuilds dict/ from FVDP, Wiktionary (kaikki.org JSONL), the lesson words and tools/common_en_vi.tsv
tools/export_lesson_words.mjs  exports the lesson vocabulary for build_dict.py
```

## AI copy of a voice

In the app: Explore → Real voice, record the sample and save the file to Downloads. Then double-click `tools/voice/make-voice.command`. It uses VieNeu-TTS v3 Turbo (Apache-2.0), runs on the Mac, and downloads about 1.4 GB the first time into `voice/`, which git ignores. Add the resulting `viet-ai-voice.json` in the app on each device.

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

- Map: Natural Earth (public domain).
- Photos: Wikimedia Commons, by many photographers, under CC0, public domain, CC BY or CC BY-SA. Each was made smaller and most were cropped; every author, licence and source is in `app/data/pic-credits.json` and on the credits page in the app.
- Dictionary: Wiktionary (CC BY-SA 4.0, via kaikki.org) and the Free Vietnamese Dictionary Project (Hồ Ngọc Đức and contributors), GPL.
- Translation models: Helsinki-NLP OPUS-MT (`Xenova/opus-mt-en-vi`, `Xenova/opus-mt-vi-en`), CC-BY 4.0.
- Optional voice copy: VieNeu-TTS (Apache-2.0).
- transformers.js (Apache-2.0), Be Vietnam Pro font (OFL).
