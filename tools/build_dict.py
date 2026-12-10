"""Build the app's offline dictionary shards.

Sources, in order of trust:
  1. The app's own lesson vocabulary (hand-checked), shown first as "everyday meaning".
  2. Wiktionary's Vietnamese entries (CC BY-SA 4.0, extracted by kaikki.org).
  3. The Free Vietnamese Dictionary Project (FVDP, GPL): the full English->Vietnamese
     dictionary, plus Vietnamese->English entries for words Wiktionary lacks and
     example sentences.

usage:
  python3 -I build_dict.py <fvdp ev.txt> <fvdp ve.txt> <kaikki Vietnamese .jsonl> \
      <lesson words .json> <english frequency list> <out_dir>

The lesson words file comes from tools/export_lesson_words.mjs.
"""
import json, re, sys, unicodedata, collections, os

ev_path, ve_path, wikt_path, lessons_path, freq_path, out = sys.argv[1:7]

VI_LETTERS = 'aàáảãạăằắẳẵặâầấẩẫậbcdđeèéẻẽẹêềếểễệghiìíỉĩịklmnoòóỏõọôồốổỗộơờớởỡợpqrstuùúủũụưừứửữựvxyỳýỷỹỵ'
VI_WORD_RE = re.compile(r'[' + VI_LETTERS + VI_LETTERS.upper() + r']+')
VI_PHRASE_RE = re.compile(r'[' + VI_LETTERS + VI_LETTERS.upper() + r' \-]+')


def nfc(s):
    return unicodedata.normalize('NFC', s)


def fold(s):
    s = s.lower().replace('đ', 'd')
    s = unicodedata.normalize('NFD', s)
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')


def one_line(s):
    return re.sub(r'\s+', ' ', s).strip()


def split_outside(g):
    """Split on , and ; that are not inside brackets or quotes."""
    parts, depth, cur = [], 0, ''
    for ch in g:
        if ch in '(“[':
            depth += 1
        elif ch in ')”]':
            depth = max(0, depth - 1)
        if ch in ',;' and depth == 0:
            parts.append(cur)
            cur = ''
        else:
            cur += ch
    parts.append(cur)
    return [p for p in parts if p.strip()]


def shard_key(s):
    c = s[:1]
    return c if 'a' <= c <= 'z' else '0'


OVERRIDES = {}
for line in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'common_en_vi.tsv'), encoding='utf-8'):
    if line.strip() and not line.startswith('#'):
        en_w, vi_list = line.rstrip('\n').split('\t')
        OVERRIDES[en_w.strip().lower()] = [nfc(v.strip()) for v in vi_list.split(';') if v.strip()]

en_rank = {}
for i, line in enumerate(open(freq_path, encoding='utf-8')):
    en_rank.setdefault(line.strip().lower(), i + 1)


# ---------------------------------------------------------------- FVDP
IPA_LINE = re.compile(r"^- \S*[ʌəɔɑæɜʊɪŋθðʃʒˈ:'][^ ]*/\s*$")

def read_fvdp(path):
    text = open(path, encoding='utf-8', errors='replace').read().lstrip('﻿')
    entries = []
    for block in re.split(r'\n(?=@)', text):
        block = block.strip('\n')
        if not block.startswith('@'):
            continue
        head, _, body = block.partition('\n')
        head = head[1:].strip()
        if head.startswith('00-database'):
            continue
        # normalise "-hang" to "- hang"
        body = re.sub(r'(?m)^-(?=\S)', '- ', body.strip())
        body = '\n'.join(l for l in body.split('\n') if not IPA_LINE.match(l))
        head = head.split(' = ')[0].strip()
        entries.append((nfc(head), nfc(body)))
    return entries


ev = read_fvdp(ev_path)
ve = read_fvdp(ve_path)

# Repair a known corruption in the FVDP EN->VI text where "ã" became "â" (e.g. "quâng").
ve_text = '\n'.join(h + '\n' + b for h, b in ve)
ev_text = '\n'.join(b for _, b in ev)
freq = collections.Counter(w.lower() for w in VI_WORD_RE.findall(ve_text + '\n' + ev_text))
ve_freq = collections.Counter(w.lower() for w in VI_WORD_RE.findall(ve_text))
fixes = {w: w.replace('â', 'ã', 1) for w, n in freq.items()
         if 'â' in w and freq.get(w.replace('â', 'ã', 1), 0) >= 3 * n and ve_freq.get(w, 0) == 0}


def repair(s):
    def sub(m):
        w = m.group(0)
        f = fixes.get(w.lower())
        return w if not f else (f.capitalize() if w[0].isupper() else f)
    return VI_WORD_RE.sub(sub, s)


ev = [(h, repair(b)) for h, b in ev]
print('repaired syllables:', len(fixes))

fvdp_ve = {}
for head, body in ve:
    if head and head not in fvdp_ve:
        fvdp_ve[head] = body


def split_head(head):
    m = re.match(r'^(.*?)\s*(/.*)?$', head)
    return m.group(1).strip(), (m.group(2) or '').strip()


# ---------------------------------------------------------------- lessons (hand-checked)
lesson_words = json.load(open(lessons_path, encoding='utf-8'))
curated = collections.defaultdict(list)          # vi (lower) -> [english gloss, ...]


def gloss_parts(g):
    return {one_line(re.sub(r'\([^)]*\)', '', x)).lower() for x in split_outside(g)} - {''}


def add_curated(key, gloss):
    """Keep a lesson gloss only if it adds a meaning the word doesn't already have."""
    have = set().union(*[gloss_parts(g) for g in curated[key]]) if curated[key] else set()
    new = gloss_parts(gloss)
    if new <= have:
        return
    for g in list(curated[key]):
        if gloss_parts(g) < new:
            curated[key].remove(g)
    curated[key].append(gloss)
for w in lesson_words:
    if '…' in w['vi']:
        continue
    vi = nfc(w['vi']).strip()
    en = one_line(w['en'])
    add_curated(vi.lower(), en)
    if w.get('s'):
        s = nfc(w['s']).strip()
        if s.lower() != vi.lower():
            add_curated(s.lower(), en + ' (Southern)')


# ---------------------------------------------------------------- Wiktionary
POS_NAMES = {
    'noun': 'noun', 'verb': 'verb', 'adj': 'adjective', 'adv': 'adverb', 'pron': 'pronoun',
    'intj': 'interjection', 'num': 'number', 'particle': 'particle', 'classifier': 'classifier',
    'conj': 'conjunction', 'prep': 'preposition', 'phrase': 'phrase', 'proverb': 'proverb',
    'name': 'proper noun', 'det': 'determiner', 'prefix': 'prefix', 'suffix': 'suffix',
    'combining_form': 'combining form', 'postp': 'postposition', 'contraction': 'contraction',
}
SKIP_POS = {'character', 'romanization', 'symbol', 'punct'}
# senses that are poor candidates for "the" translation of an English word
WEAK_TAGS = {'obsolete', 'archaic', 'dated', 'historical', 'rare', 'uncommon', 'literary', 'slang',
             'vulgar', 'offensive', 'derogatory', 'Internet', 'neologism', 'euphemistic', 'humorous',
             'misspelling', 'pronunciation-spelling', 'abbreviation', 'initialism', 'clipping',
             'alt-of', 'form-of', 'no-gloss', 'romanization', 'morpheme', 'in-compounds', 'Chinese',
             'figuratively', 'idiomatic', 'dialectal', 'disapproving', 'letter'}
LATE_TAGS = {'obsolete', 'archaic', 'dated', 'historical', 'rare', 'uncommon'}
HAN = re.compile(r'[⺀-鿿豈-﫿\U00020000-\U0002ffff]')

wikt = collections.OrderedDict()               # word -> list of (pos, [(text, examples, tags, sense_index)])
for line in open(wikt_path, encoding='utf-8'):
    e = json.loads(line)
    if e.get('lang_code') != 'vi' or e.get('pos') in SKIP_POS:
        continue
    word = nfc(e.get('word', '')).strip()
    if not word or HAN.search(word):
        continue
    senses = []
    for i, s in enumerate(e.get('senses', [])):
        tags = set(s.get('tags', []))
        if tags & {'no-gloss', 'romanization'}:
            continue
        raw = s.get('raw_glosses') or s.get('glosses') or []
        if not raw:
            continue
        text = one_line(nfc(raw[-1]))
        if not text or HAN.search(text) and len(HAN.sub('', text)) < 4:
            continue
        exs = []
        for x in s.get('examples', [])[:2]:
            t, tr = one_line(nfc(x.get('text', ''))), one_line(nfc(x.get('english') or x.get('translation') or ''))
            if t and tr and not HAN.search(t) and len(t) < 160:
                exs.append((t.replace('+', ' cộng '), tr.replace('+', ' plus ')))
        plain = one_line(nfc((s.get('glosses') or raw)[-1]))
        senses.append((text, exs, tags, len(senses), plain))
    if senses:
        wikt.setdefault(word, []).append((e.get('pos'), senses))

print('wiktionary words:', len(wikt))


def wikt_body(word):
    lines = []
    for pos, senses in wikt[word]:
        ordered = sorted(senses, key=lambda s: (bool(s[2] & LATE_TAGS), s[3]))
        lines.append('* ' + POS_NAMES.get(pos, pos or 'word'))
        n_ex = 0
        for text, exs, _tags, _i, _plain in ordered[:12]:
            lines.append('- ' + text)
            for t, tr in exs:
                if n_ex < 6:
                    lines.append('=' + t + '+' + tr)
                    n_ex += 1
    return lines


def fvdp_examples(body, limit=6):
    return [l for l in body.split('\n') if l.startswith('=') and '+' in l][:limit]


# ---------------------------------------------------------------- VI -> EN entries
ve_rows = {}
keys = list(wikt.keys()) + [k for k in fvdp_ve if k not in wikt]
seen_lower = set()
for k in keys:
    lines = []
    cur = curated.get(k.lower())
    if cur and k.lower() not in seen_lower:
        lines += ['* everyday meaning'] + ['- ' + g for g in cur]
    if k in wikt:
        lines += wikt_body(k)
        ex = fvdp_examples(fvdp_ve.get(k, ''))
        if ex:
            lines += ['* more examples'] + ex
        lines.append('~Wiktionary')
    else:
        lines += fvdp_ve[k].split('\n')
        lines.append('~Free Vietnamese Dictionary Project')
    seen_lower.add(k.lower())
    ve_rows[k] = '\n'.join(lines)

# lesson words that neither dictionary has
for w in lesson_words:
    for vi in [w['vi']] + ([w['s']] if w.get('s') else []):
        vi = nfc(vi).strip()
        if '…' in vi or vi.lower() in seen_lower or vi in ve_rows:
            continue
        ve_rows[vi] = '\n'.join(['* everyday meaning'] + ['- ' + g for g in curated[vi.lower()]])
        seen_lower.add(vi.lower())

print('vi entries:', len(ve_rows))


# ---------------------------------------------------------------- EN -> VI "common translations"
def clean_part(p, keep_case=False):
    p = re.sub(r'\([^)]*\)|“[^”]*”|"[^"]*"', '', p)
    p = one_line(p).strip(' .!?…')
    p = re.sub(r'^(to|a|an|the) ', '', p, flags=re.I)
    if keep_case and p[:1].isupper():
        return p          # "May", "Monday", "Vietnamese": a different word from "may"
    return p.lower()


# Grammar words: their Vietnamese depends on context, so only the lessons' hand-checked
# translations headline them; the full FVDP entry below covers the rest.
STOP = set("""the a an of to for by at as from on in into onto with without than that this these those it its
is are was were be been being am do does did done have has had having will would shall should can could may
might must ought up out off over under about above below after before so such just even then there here well
right left last next same own both each every any some all more most less least other another only very too
also but or and nor if not no yes though although because since until while when where what which who whom
whose why how i me my mine we us our ours you your yours he him his she her hers they them their theirs one
get got let lets per via etc""".split())

# Candidates per English word:
#   tier 0: the app's lessons (hand-checked)                       order = position in the course
#   tier 1: Wiktionary's first sense, also among FVDP's first four translations
#   tier 2: Wiktionary main sense with no usage labels, only for words FVDP has no translations for
cands = collections.defaultdict(list)
DIALECT = {'Southern', 'Northern', 'Central', 'North', 'Vietnam'}
UNSUITABLE = WEAK_TAGS | {'childish', 'honorific', 'polite', 'familiar', 'endearing', 'onomatopoeic', 'Internet',
                          'reduplication', 'collective', 'broadly', 'literally', 'transitive', 'intransitive'} - {'transitive', 'intransitive'}


def dialect_label(tags):
    regions = [r for r in ('Southern', 'Northern', 'Central') if r in tags or (r == 'Northern' and 'North' in tags)]
    return f' ({"/".join(regions)})' if regions and len(regions) < 3 else ''


for order, w in enumerate(lesson_words):
    if '…' in w['vi']:
        continue
    for vi, south in ((nfc(w['vi']).strip(), False), (nfc(w.get('s') or '').strip(), True)):
        if not vi or (south and vi.lower() == nfc(w['vi']).strip().lower()):
            continue
        raw_parts = split_outside(w['en'])
        for j, rp in enumerate(raw_parts):
            part = clean_part(rp, keep_case=True)
            if not part:
                continue
            qualified = '(' in rp
            # a word whose whole lesson meaning is this English word beats one where it's a side meaning
            cands[part].append((0, (0 if len(raw_parts) == 1 else 1, j, 1 if south else 0, order), vi,
                                ' (Southern)' if south else '', qualified))

RESTRICTED = re.compile(r'^\s*\(|\((with|to|by|of|for|in|on|at|from|into|as|when|while|especially|esp\.|usually|only|mainly|chiefly)\b', re.I)

for word, groups in wikt.items():
    if not VI_PHRASE_RE.fullmatch(word):
        continue
    for pos, senses in groups:
        for text, _exs, tags, idx, plain in senses:
            if tags & UNSUITABLE:
                continue
            if ':' in plain or len(split_outside(plain)) > 4:
                continue          # lists like "the six domestic animals: horse, ox, pig, ..."
            raw_parts = split_outside(plain)
            for rp in raw_parts:
                part = clean_part(rp)
                if not part or len(part.split()) > 3 or RESTRICTED.search(rp):
                    continue      # "to eat (with front teeth)", "(by) water": narrower than the English word
                cands[part].append((None, (idx, len(raw_parts)), word, dialect_label(tags), tags, text != plain))

# FVDP's own Vietnamese translations for each English headword, used to confirm Wiktionary candidates
fvdp_ev_vi = {}
for head, body in ev:
    w, _ = split_head(head)
    lst = fvdp_ev_vi.setdefault(w.lower(), [])
    for line in body.split('\n'):
        if line.startswith('- '):
            for p in re.split(r'[,;]', re.sub(r'\([^)]*\)|\[[^\]]*\]', '', line[2:])):
                p = fold(one_line(p).strip(' .!?…"\''))
                if p and p not in lst:
                    lst.append(p)


def lemmas(w):
    """Possible dictionary forms of a plural / past / -ing English word (Vietnamese doesn't inflect)."""
    out = []
    if w.endswith('ies') and len(w) > 4:
        out.append(w[:-3] + 'y')
    if w.endswith('es') and len(w) > 3:
        out.append(w[:-2])
    if w.endswith('s') and not w.endswith(('ss', 'us', 'is')) and len(w) > 3:
        out.append(w[:-1])
    if w.endswith('ied') and len(w) > 4:
        out.append(w[:-3] + 'y')
    if w.endswith('ed') and len(w) > 4:
        out += [w[:-2], w[:-1]] + ([w[:-3]] if w[-3] == w[-4] else [])
    if w.endswith('ing') and len(w) >= 5:
        out += [w[:-3], w[:-3] + 'e'] + ([w[:-4]] if w[-4] == w[-5] else [])
    return out


LEMMA_OF = {}


def common_for(en, _depth=0):
    if en.lower() in OVERRIDES and not en[:1].isupper():
        return OVERRIDES[en.lower()]
    key = en if en[:1].isupper() and en in cands else en.lower()
    c = cands.get(key) or []
    grammar = en.lower() in STOP or len(en) <= 2
    fvdp = fvdp_ev_vi.get(en.lower(), [])
    lower = en.lower()
    if not fvdp and not _depth and not any(x[0] == 0 for x in c):
        # "hotels", "failed", "continuing": FVDP has no entry, so borrow the dictionary form's translations
        for lem in sorted(dict.fromkeys(lemmas(lower)), key=len, reverse=True):   # "using": use, not us
            if lem in fvdp_ev_vi or lem in OVERRIDES:
                r = common_for(lem, 1)
                if r:
                    LEMMA_OF[lower] = lem
                    return r
        if lower.endswith(('er', 'est')) and any(x in fvdp_ev_vi for x in (lower[:-2], lower[:-3], lower[:-1], lower[:-4])):
            return []     # "smaller", "biggest": Wiktionary's first match is usually unrelated
    if not c:
        return []
    picked = []          # (tier, order, text)
    for cand in c:
        if cand[0] == 0:
            _, order, vi, label, qualified = cand
            if grammar and qualified:
                continue      # "kém: to (minutes before the hour)" is not a translation of "to"
            picked.append((0, order, vi + label))
            continue
        if grammar:
            continue
        _, (idx, nparts), vi, label, tags, qualified = cand
        if idx == 0 and fold(vi) in fvdp[:4]:
            picked.append((1, (fvdp.index(fold(vi)), idx), vi + label))
        elif not fvdp and idx == 0 and nparts <= 3 and not (tags - DIALECT) and not (qualified and not label):
            picked.append((2, (len(vi.split()), vi), vi + label))
    picked.sort(key=lambda x: (x[0], x[1]))
    out_, bases = [], set()
    for tier, _o, text in picked:
        base = re.sub(r'\s+', ' ', fold(re.sub(r' \([A-Za-z/]+\)$', '', text))).strip()
        if base in bases:
            continue
        bases.add(base)
        out_.append(text)
    if out_ and all('-' in t for t in out_) and not grammar and not any(p[0] == 0 for p in picked):
        out_.insert(0, en[:1].upper() + en[1:])   # "Ca-li-phoóc-ni-a": modern writing mostly keeps "California"
    return out_[:4]


ev_merged = collections.OrderedDict()          # FVDP lists some words more than once: merge them
for head, body in ev:
    w, ipa = split_head(head)
    if not w:
        continue
    if w not in ev_merged:
        ev_merged[w] = [ipa, []]
    elif not ev_merged[w][0]:
        ev_merged[w][0] = ipa
    if body not in ev_merged[w][1]:
        ev_merged[w][1].append(body)

ev_rows = {}
for w, (ipa, bodies) in ev_merged.items():
    common = common_for(w)
    lines = (['* common translations'] + ['- ' + v for v in common] if common else [])
    for b in bodies:
        if common and not b.startswith('*'):
            lines.append('* dictionary')      # keep FVDP's lines from reading as part of the list above
        lines += b.split('\n')
    lines.append('~Free Vietnamese Dictionary Project' + (' · common translations: lessons and Wiktionary' if common else ''))
    ev_rows[w] = (ipa, '\n'.join(lines))

# English words FVDP lacks but Wiktionary/lessons translate well
have = {w.lower() for w in ev_rows}
added = 0
extra = [k for k in list(OVERRIDES) + list(en_rank) if k not in cands]
for en, c in list(cands.items()) + [(k, []) for k in dict.fromkeys(extra)]:
    if en in have or not re.fullmatch(r"[a-z][a-z '\-]*", en):
        continue
    if not (en in en_rank or en in OVERRIDES or any(x[0] == 0 for x in c)):
        continue
    common = common_for(en)
    if common:
        head = [f'* common translations (form of {LEMMA_OF[en]})'] if en in LEMMA_OF else ['* common translations']
        ev_rows[en] = ('', '\n'.join(head + ['- ' + v for v in common] + ['~Lessons and Wiktionary']))
        added += 1
print('en entries:', len(ev_rows), '(added', added, ')')

# ---------------------------------------------------------------- write shards
manifest = {
    'version': 2,
    'source': 'Wiktionary (CC BY-SA 4.0, via kaikki.org), Free Vietnamese Dictionary Project (GPL), and the app\'s lessons',
    'ev': {}, 've': {},
}
ev_shards, ve_shards = collections.defaultdict(list), collections.defaultdict(list)
for w, (ipa, body) in ev_rows.items():
    ev_shards[shard_key(w[:1].lower())].append([w, ipa, body])
for k, body in ve_rows.items():
    ve_shards[shard_key(fold(k))].append([k, body])

for name, shards, keyf in [('ev', ev_shards, lambda r: r[0].lower()), ('ve', ve_shards, lambda r: fold(r[0]))]:
    d = os.path.join(out, name)
    os.makedirs(d, exist_ok=True)
    for f in os.listdir(d):
        if f.endswith('.json') and f[:-5] not in shards:
            os.remove(os.path.join(d, f))
    for c, rows in sorted(shards.items()):
        rows.sort(key=lambda r: (keyf(r), r[0]))
        data = json.dumps(rows, ensure_ascii=False, separators=(',', ':'))
        open(os.path.join(d, c + '.json'), 'w', encoding='utf-8').write(data)
        manifest[name][c] = {'n': len(rows), 'bytes': len(data.encode())}
manifest['counts'] = {'ev': len(ev_rows), 've': len(ve_rows)}
json.dump(manifest, open(os.path.join(out, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('total bytes:', sum(v['bytes'] for n in ('ev', 've') for v in manifest[n].values()))
