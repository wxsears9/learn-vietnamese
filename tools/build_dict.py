"""Build offline dictionary shards for the app from the FVDP (Free Vietnamese
Dictionary Project, GPL) text dumps.

usage: python3 -I build_dict.py <ev.txt> <ve.txt> <out_dir>
"""
import json, re, sys, unicodedata, collections, os

ev_path, ve_path, out = sys.argv[1:4]
freq_path = sys.argv[4] if len(sys.argv) > 4 else None
import math
en_rank = {}
if freq_path:
    for i, line in enumerate(open(freq_path, encoding='utf-8')):
        en_rank.setdefault(line.strip().lower(), i + 1)

def read_entries(path):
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
        entries.append((head, body.strip()))
    return entries

VI_LETTERS = 'aàáảãạăằắẳẵặâầấẩẫậbcdđeèéẻẽẹêềếểễệghiìíỉĩịklmnoòóỏõọôồốổỗộơờớởỡợpqrstuùúủũụưừứửữựvxyỳýỷỹỵ'
VI_WORD_RE = re.compile(r'[' + VI_LETTERS + VI_LETTERS.upper() + r']+')

def fold(s):
    s = s.lower().replace('đ', 'd')
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return s

def nfc(s):
    return unicodedata.normalize('NFC', s)

ev = [(nfc(h), nfc(b)) for h, b in read_entries(ev_path)]
ve = [(nfc(h), nfc(b)) for h, b in read_entries(ve_path)]

# --- Repair a known corruption in the EN->VI source where "ã" became "â"
# (e.g. "quâng" for "quãng"). Only swap when the ã-form is clearly the norm.
ve_text = '\n'.join(h + '\n' + b for h, b in ve)
ev_text = '\n'.join(b for _, b in ev)
freq = collections.Counter(w.lower() for w in VI_WORD_RE.findall(ve_text + '\n' + ev_text))
ve_freq = collections.Counter(w.lower() for w in VI_WORD_RE.findall(ve_text))
fixes = {}
for w, n in freq.items():
    if 'â' in w:
        alt = w.replace('â', 'ã', 1)
        if freq.get(alt, 0) >= 3 * n and ve_freq.get(w, 0) == 0:
            fixes[w] = alt
def repair(s):
    def sub(m):
        w = m.group(0)
        f = fixes.get(w.lower())
        if not f:
            return w
        return f.capitalize() if w[0].isupper() else f
    return VI_WORD_RE.sub(sub, s)
ev = [(h, repair(b)) for h, b in ev]
print('repaired syllables:', len(fixes), sorted(fixes.items())[:15])

# --- EN -> VI shards
def split_head(head):
    m = re.match(r'^(.*?)\s*(/.*)?$', head)
    word = m.group(1).strip()
    ipa = (m.group(2) or '').strip()
    return word, ipa

def shard_key_en(w):
    c = w[:1].lower()
    return c if 'a' <= c <= 'z' else '0'

ev_shards = collections.defaultdict(list)
ev_words = []
for head, body in ev:
    w, ipa = split_head(head)
    if not w:
        continue
    ev_shards[shard_key_en(w)].append([w, ipa, body])
    ev_words.append((w, ipa, body))

# --- Reverse index VI -> EN derived from the 109K EN->VI entries
rev = collections.defaultdict(dict)
paren = re.compile(r'\([^)]*\)|\[[^\]]*\]')
for w, ipa, body in ev_words:
    if not re.match(r"^[A-Za-z][A-Za-z '\-]*$", w):
        continue
    r = en_rank.get(w.lower(), 60000)
    penalty = (4 if ' ' in w else 0) + (2 if w[0].isupper() else 0) + math.log10(r) * 1.6
    di = 0
    for line in body.split('\n'):
        if not line.startswith('- '):
            continue
        clean = paren.sub('', line[2:])
        for part in re.split(r'[,;]', clean):
            p = part.strip().strip('.!?…"\'').strip().lower()
            p = re.sub(r'\s+', ' ', p)
            if not p or len(p.split()) > 4:
                continue
            if not re.fullmatch(r'[' + VI_LETTERS + r' ]+', p):
                continue
            score = di * 0.6 + penalty
            if w not in rev[p] or rev[p][w] > score:
                rev[p][w] = score
        di += 1

ve_map = {}
for head, body in ve:
    k = head.strip()
    if k:
        ve_map.setdefault(k, body)

keys = set(ve_map) | set(rev)
ve_shards = collections.defaultdict(list)
for k in keys:
    body = ve_map.get(k, '')
    if not body:
        # also check lowercase match for capitalized VE headwords
        pass
    en = rev.get(k.lower(), {})
    en_list = [w for w, _ in sorted(en.items(), key=lambda x: x[1])[:14]]
    if not body and not en_list:
        continue
    f = fold(k)
    c = f[:1]
    c = c if 'a' <= c <= 'z' else '0'
    ve_shards[c].append([k, body, ', '.join(en_list)])

manifest = {'ev': {}, 've': {}, 'source': 'Free Vietnamese Dictionary Project (FVDP), GPL'}
for name, shards, keyf in [('ev', ev_shards, lambda r: r[0].lower()), ('ve', ve_shards, lambda r: fold(r[0]))]:
    os.makedirs(os.path.join(out, name), exist_ok=True)
    total = 0
    for c, rows in sorted(shards.items()):
        rows.sort(key=lambda r: (keyf(r), r[0]))
        data = json.dumps(rows, ensure_ascii=False, separators=(',', ':'))
        open(os.path.join(out, name, c + '.json'), 'w', encoding='utf-8').write(data)
        manifest[name][c] = {'n': len(rows), 'bytes': len(data.encode())}
        total += len(rows)
    print(name, 'entries', total, 'shards', len(shards))
manifest['counts'] = {'ev': sum(v['n'] for v in manifest['ev'].values()), 've': sum(v['n'] for v in manifest['ve'].values()), 've_native': len(ve_map)}
json.dump(manifest, open(os.path.join(out, 'manifest.json'), 'w'), ensure_ascii=False, indent=0)
