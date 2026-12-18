"""Build offline snapshots from the source files described in data/SOURCES.md."""
import collections
import gzip
import json
import lzma
import pathlib
import re
import sys
import tarfile
import unicodedata
import zipfile

source = pathlib.Path(sys.argv[1])
output = pathlib.Path('public/data')
output.mkdir(parents=True, exist_ok=True)
han = re.compile(r'[\u3400-\u9fff\U00020000-\U000323af]')
han_word = re.compile(rf'{han.pattern}+')

def write(name, value):
    (output / f'{name}.json').write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n')

def is_han(value):
    return bool(han_word.fullmatch(value))

with zipfile.ZipFile(source / 'Unihan.zip') as unihan:
    variants = unihan.read('Unihan_Variants.txt').decode().splitlines()
pairs = [line.split('\t') for line in variants if line and not line.startswith('#')]
def unihan_chars(properties):
    return {chr(int(code[2:], 16)) for code, prop, _ in pairs if prop in properties}

# Prefer the source headword's Taiwan form when Unihan lists a character as a
# simplified variant only. Some standard Taiwan forms are shared by both scripts.
simplified = unihan_chars({'kTraditionalVariant'}) - unihan_chars({'kSimplifiedVariant'})
simplified.difference_update('后余干于里谷分斗面出只制范征才丑伙系板舍姜升冬周采咸王土布弦卷欲昆松冲朴仆云卜万几么准杰征復匯')
# Additional forms excluded by editorial review. Store their Unicode scalar
# values so the excluded glyphs never appear in any shipped display data.
simplified.update(map(chr, (
    0x7b80, 0x4f53, 0x56fd, 0x8fd9, 0x4e3a, 0x4e2a, 0x5b66, 0x8bf4, 0x5199, 0x8bfb, 0x4e66, 0x542c, 0x8bdd, 0x8ba4, 0x8bc6, 0x6c49,
    0x8bed, 0x4e1c, 0x95e8, 0x8f66, 0x9a6c, 0x9c7c, 0x9e1f, 0x4e70, 0x5356, 0x89c1, 0x957f, 0x53d1, 0x53d8, 0x8fb9, 0x8fc7, 0x8fd8,
    0x8fdb, 0x5bf9, 0x70b9, 0x7535, 0x6c14, 0x7ecf, 0x7ebf, 0x98ce, 0x30edd,
)))
simplified.difference_update('后么台')  # shared or accepted Taiwan forms
def safe(value):
    return not any(char in simplified for char in value)

def tidy_gloss(value):
    # CEDICT sometime annotates its English gloss with cross references or
    # Traditional/Simplified pairs. Only retain script-safe display segments.
    value = re.sub(r'([^\s\[/|]+)\|[^\s\[/]+', r'\1', value)
    return ' / '.join(
        gloss.strip() for gloss in value.split('/')
        if gloss.strip() and safe(gloss) and not gloss.startswith('CL:')
    )

frequency = collections.Counter()
for row in (source / 'freq.txt').read_text().splitlines():
    term, count = row.rsplit(' ', 1)
    if is_han(term) and safe(term):
        frequency[term] += int(count)
weights = collections.Counter()
for term, count in frequency.items():
    for char in term:
        weights[char] += count

with lzma.open(source / 'moe.xz', mode='rt') as file:
    moe = {row['title']: row for row in json.load(file) if is_han(row['title']) and safe(row['title'])}

def readings(term):
    row = moe.get(term, {})
    return next((
        (item['bopomofo'], item['pinyin']) for item in row.get('heteronyms', [])
        if re.fullmatch(r'[ㄅ-ㄩˊˇˋ˙\s]+', item.get('bopomofo', ''))
        and item.get('pinyin')
        and safe(item['pinyin'])
    ), None)

def normalize(value):
    return ''.join(c for c in unicodedata.normalize('NFD', value.lower()) if c.isalpha())

overrides = {
    '我': ('ㄨㄛˇ', 'wǒ'),
    '日': ('ㄖˋ', 'rì'),
    '樣': ('ㄧㄤˋ', 'yàng'),
    '大家': ('ㄉㄚˋ ㄐㄧㄚ', 'dà jiā'),
    '車': ('ㄔㄜ', 'chē'),
    '怎': ('ㄗㄣˇ', 'zěn'),
    '它們': ('ㄊㄚ ˙ㄇㄣ', 'tā men'),
    '次': ('ㄘˋ', 'cì'),
    '錯': ('ㄘㄨㄛˋ', 'cuò'),
    '請': ('ㄑㄧㄥˇ', 'qǐng'),
    '麼': ('˙ㄇㄜ', 'me'),
    '個': ('ㄍㄜˋ', 'gè'),
    '子': ('ㄗˇ', 'zǐ'),
    '只': ('ㄓˇ', 'zhǐ'),
    '現場': ('ㄒㄧㄢˋ ㄔㄤˇ', 'xiàn chǎng'),
    '法': ('ㄈㄚˇ', 'fǎ'),
    '作': ('ㄗㄨㄛˋ', 'zuò'),
    '你好': ('ㄋㄧˊ ㄏㄠˇ', 'ní hǎo'),
    '的': ('˙ㄉㄜ', 'de'), '了': ('˙ㄌㄜ', 'le'), '嗎': ('˙ㄇㄚ', 'ma'),
    '和': ('ㄏㄜˊ', 'hé'), '學校': ('ㄒㄩㄝˊ ㄒㄧㄠˋ', 'xué xiào'),
    '校': ('ㄒㄧㄠˋ', 'xiào'), '臺灣': ('ㄊㄞˊ ㄨㄢ', 'tái wān'),
    '捷運': ('ㄐㄧㄝˊ ㄩㄣˋ', 'jié yùn'), '便利商店': ('ㄅㄧㄢˋ ㄌㄧˋ ㄕㄤ ㄉㄧㄢˋ', 'biàn lì shāng diàn'),
    '飯糰': ('ㄈㄢˋ ㄊㄨㄢˊ', 'fàn tuán'), '加辣': ('ㄐㄧㄚ ㄌㄚˋ', 'jiā là'),
    '內用': ('ㄋㄟˋ ㄩㄥˋ', 'nèi yòng'), '外帶': ('ㄨㄞˋ ㄉㄞˋ', 'wài dài'),
    '轉乘': ('ㄓㄨㄢˇ ㄔㄥˊ', 'zhuǎn chéng'), '加值': ('ㄐㄧㄚ ㄓˊ', 'jiā zhí'),
    '無障礙': ('ㄨˊ ㄓㄤˋ ㄞˋ', 'wú zhàng ài'), '通勤': ('ㄊㄨㄥ ㄑㄧㄣˊ', 'tōng qín'),
    '改期': ('ㄍㄞˇ ㄑㄧˊ', 'gǎi qí'), '星期': ('ㄒㄧㄥ ㄑㄧˊ', 'xīng qí'),
    '垃圾': ('ㄌㄜˋ ㄙㄜˋ', 'lè sè'), '角色': ('ㄐㄧㄠˇ ㄙㄜˋ', 'jiǎo sè'),
    '訊息': ('ㄒㄩㄣˋ ㄒㄧˊ', 'xùn xí'), '等一下': ('ㄉㄥˇ ㄧˊ ㄒㄧㄚˋ', 'děng yí xià'),
    '一下': ('ㄧˊ ㄒㄧㄚˋ', 'yí xià'), '一起': ('ㄧˋ ㄑㄧˇ', 'yì qǐ'),
    '不是': ('ㄅㄨˊ ㄕˋ', 'bú shì'), '不用': ('ㄅㄨˊ ㄩㄥˋ', 'bú yòng'),
}

gloss_overrides = {
    '個': 'common measure word for people and objects',
    '麼': 'suffix in question words such as 什麼 and 怎麼',
    '只': 'only; just',
    '法': 'law; rule; method',
    '作': 'to do; to make; to create',
    '錯': 'wrong; mistaken; a mistake',
}

decomposition = {}
for line in (source / 'decomposition.txt').read_text().splitlines():
    row = json.loads(line)
    parts = list(dict.fromkeys(re.findall(han, row.get('decomposition', ''))))
    parts = [part for part in parts if safe(part)]
    if parts:
        decomposition[row['character']] = parts

radical_hints = dict(口='常和說話、嘴巴或聲音有關。', 心='常和感受、想法或心理有關。',
                     水='常和水或液體有關。', 木='常和樹木、木材有關。', 人='常和人或人的動作有關。',
                     言='常和說話或語言有關。', 手='常和手的動作有關。', 食='常和食物或進食有關。',
                     艸='常和草木植物有關。', 金='常和金屬或器具有關。', 糸='常和絲線或繫綁有關。',
                     足='常和腳、走路或移動有關。', 目='常和眼睛或觀看有關。', 火='常和火或熱有關。',
                     日='常和太陽、光線或時間有關。', 女='有時和人物或親屬稱呼有關。')
metadata = {}
for char, row in moe.items():
    if len(char) != 1 or not row.get('radical'):
        continue
    radical = row['radical'].strip()
    if not safe(radical):
        continue
    parts = decomposition.get(char, [radical])
    metadata[char] = {'radical': radical, 'components': '、'.join(parts),
                      'hint': radical_hints.get(radical, f'留意{radical}部在字中的位置，再和其他部件一起辨認。')}
    if row.get('stroke_count'):
        metadata[char]['strokes'] = row['stroke_count']

english = collections.defaultdict(list)
with gzip.open(source / 'cedict.gz', mode='rt') as file:
    for line in file:
        match = re.match(r'^([^ ]+) [^ ]+ \[+([^\]]+)\]+ /(.*)/\s*$', line)
        if not match:
            continue
        term, reading, gloss = match.groups()
        if (term in moe or term in overrides) and (gloss := tidy_gloss(gloss)):
            english[term].append((normalize(reading), gloss))

def make_entry(term, meaning=None, gloss=None):
    reading = overrides.get(term) or readings(term)
    if not reading and meaning:
        parts = [overrides.get(char) or readings(char) for char in term]
        if all(parts):
            reading = tuple(' '.join(item[index] for item in parts) for index in range(2))
    if not reading:
        return None
    zhuyin, pinyin = reading
    gloss = gloss or gloss_overrides.get(term)
    if not gloss and english.get(term):
        matched = next((value for key, value in english[term] if key == normalize(pinyin)), english[term][0][1])
        gloss = matched[:230]
    if not (meaning or gloss):
        return None
    return {'term': term, 'zhuyin': zhuyin.strip(), 'pinyin': pinyin.strip(),
            'meaning': meaning or gloss, 'english': gloss or '', **metadata.get(term, {})}

dictionary = {}
for term in sorted(english, key=lambda term: (-frequency[term], len(term), term)):
    entry = make_entry(term)
    if entry:
        dictionary[term] = entry

course = []
for line in pathlib.Path('data/course.tsv').read_text().splitlines():
    if not line or line.startswith('#'):
        continue
    level, term, meaning, gloss, example, components, hint, similar = (line.split('|') + [''] * 8)[:8]
    entry = make_entry(term, meaning, gloss)
    if not entry or not safe(line):
        raise ValueError(f'Missing Taiwan reading or unexpected form: {term} ({readings(term)})')
    if level == '0':
        dictionary[term] = entry
        continue
    entry.update(level=int(level), example=example)
    if components:
        entry.update(components=components, hint=hint, similar=similar.split(','))
    course.append(entry)

# Add high-frequency characters with two common containing words to each band.
seen = {entry['term'] for entry in course}
word_candidates = collections.defaultdict(list)
for term, _ in frequency.most_common():
    if len(term) != 2 or term not in dictionary:
        continue
    for char in set(term):
        word_candidates[char].append(term)
candidates = [char for char, _ in weights.most_common() if char not in seen and char in dictionary and char in metadata]
for level in range(1, 5):
    for char in candidates[(level - 1) * 42:level * 42]:
        course.append(dict(dictionary[char], level=level))
        seen.add(char)
        for term in [word for word in word_candidates[char] if word not in seen][:2]:
            course.append(dict(dictionary[term], level=level))
            seen.add(term)

by_radical = collections.defaultdict(list)
for char, _ in weights.most_common():
    if char in metadata and char in dictionary:
        by_radical[metadata[char]['radical']].append(char)
for entry in [*dictionary.values(), *course]:
    term = entry['term']
    if len(term) == 1 and 'radical' in entry:
        scores = by_radical[entry['radical']]
        parts = set(decomposition.get(term, []))
        candidates = sorted(
            (other for other in scores if other != term),
            key=lambda other: (-len(parts.intersection(decomposition.get(other, []))),
                               abs(entry.get('strokes', 0) - metadata[other].get('strokes', 0))),
        )
        entry.setdefault('similar', candidates[:3])
        entry['related'] = word_candidates[term][:4]

# Only offer animations for Traditional headwords with a matching MOE count.
# Store files in Unicode buckets so no third-party runtime requests are needed.
stroke_chunks = collections.defaultdict(dict)
with tarfile.open(source / 'strokes.tgz') as archive:
    wanted = set(dictionary) | {entry['term'] for entry in course}
    for member in archive:
        if not re.search(r'/data/[^/]+\.json$', member.name):
            continue
        char = pathlib.PurePosixPath(member.name).stem
        if char not in wanted or len(char) != 1 or char not in metadata:
            continue
        stroke = json.load(archive.extractfile(member))
        if len(stroke['strokes']) == metadata[char].get('strokes'):
            stroke.pop('radStrokes', None)
            stroke_chunks[ord(char) // 256][char] = stroke

for bucket, items in stroke_chunks.items():
    write(f'strokes-{bucket}', items)
for entry in [*dictionary.values(), *course]:
    term = entry['term']
    if len(term) == 1 and term not in stroke_chunks.get(ord(term) // 256, {}):
        entry.pop('strokes', None)

chunks = [list(dictionary.values())[index:index + 2500] for index in range(0, len(dictionary), 2500)]
for index, items in enumerate(chunks):
    write(f'dictionary-{index}', items)

# Coverage tracks every accepted Han character occurrence in the corpus.
write('course', {
    'entries': sorted(course, key=lambda entry: entry['level']),
    'weights': weights,
    'totalWeight': sum(weights.values()),
    'dictionaryChunks': len(chunks),
    'simplified': [ord(char) for char in sorted(simplified)],
})
print(f'{len(course)} course cards, {len(dictionary)} dictionary entries, '
      f'{sum(map(len, stroke_chunks.values()))} stroke animations')

# Keep the hand-segmented passage dictionary small enough to load on its own.
reader_source = pathlib.Path('src/data/passages.ts')
if reader_source.exists():
    terms = dict.fromkeys(
        term for group in re.findall(r'lines: \[(.*?)\] \}', reader_source.read_text(), re.S)
        for line in re.findall(r"'([^']*)'", group) for term in line.split('|') if is_han(term)
    )
    course_terms = {entry['term'] for entry in course}
    missing = [term for term in terms if term not in dictionary and term not in course_terms]
    if missing:
        raise ValueError(f'Reading passages are missing dictionary entries: {missing}')
    write('reading', [dictionary[term] for term in terms if term not in course_terms])
