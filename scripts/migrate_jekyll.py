"""One-time migration of Jekyll posts (_posts/) into the Astro content collection.

usage: python3 -I scripts/migrate_jekyll.py <jekyll_posts_dir> <out_dir> [live_urls.txt]

For each dated post it writes <out_dir>/<slug>.md with the new metadata schema
(title, description, publishedAt, kind, topics, series, language, draft, legacyUrl)
and normalizes kramdown-specific markup. If live_urls.txt (one path per line, from
the old sitemap) is given, every computed legacy URL is checked against it.
"""
import os, re, sys, urllib.parse
import yaml

src, out = sys.argv[1], sys.argv[2]
live = set(open(sys.argv[3]).read().split()) if len(sys.argv) > 3 else None

FILENAME = re.compile(r'^(\d{4})-(\d{2})-(\d{2})-(.+)\.(md|markdown)$')

# Old Jekyll category -> new topic tags (kept deliberately small).
TOPICS = {
    'gpu_programming': ['GPU Programming'], 'kernel_fusion': ['GPU Programming', 'Deep Learning'],
    'dlarchitecture': ['Deep Learning'], 'optimization': ['Deep Learning'], 'pytorch': ['Deep Learning', 'PyTorch'],
    'nlp': ['Deep Learning', 'NLP'], 'huggingface': ['Deep Learning', 'NLP'], 'dls_c2': ['Deep Learning'],
    'dls_c3': ['Deep Learning'], 'deeplearningainlp qa': ['Deep Learning', 'NLP'],
    'standfordml': ['Machine Learning'], 'modeloptimization': ['Machine Learning'],
    'patternrecognitionml': ['Machine Learning'], 'handsonmachinelearning': ['Machine Learning'],
    'linear algebra': ['Mathematics'], 'statistics': ['Mathematics'],
    'algorithm': ['Algorithms'], 'datastructure': ['Algorithms'], 'codinginterview': ['Algorithms'],
    'codingtechnique': ['Algorithms'], 'codingtest': ['Algorithms'],
    'python': ['Python'], 'os': ['Operating Systems'], 'network': ['Networking'],
    'development': ['Software Engineering'], 'ci/cd': ['Software Engineering'], 'tools': ['Software Engineering'],
    'blog jekyll': ['Software Engineering'], 'bigquery': ['Data'], 'data engineering기본': ['Data'],
    'data visualization': ['Data'], 'none': ['Essay'],
}
# Uncategorized posts: topic by folder.
FOLDER_TOPICS = {'DeepLearning': ['GPU Programming', 'Deep Learning'], 'SoftwareEngineering/Tools': ['Software Engineering']}

# Folders whose posts are meant to be read in order.
SERIES = {
    'DeepLearning_ai/DeepLearningSpecialization': 'deep-learning-specialization',
    'Python/Scope and Name': 'python-scope-and-names',
    'SoftwareEngineering/Network': 'computer-networking',
    'SoftwareEngineering/CICD': 'git-and-ci',
}
# Slug clean-ups for filenames with obvious typos (new URLs only; legacy URLs are kept as-is).
SLUG_FIX = {'recursion-vs-iterationmd': 'recursion-vs-iteration', 'unix-commandsmd': 'unix-commands'}


def slugify(s):
    s = s.lower().replace('_', '-').replace(' ', '-')
    s = re.sub(r'[^a-z0-9\-]', '', s)
    s = re.sub(r'-{2,}', '-', s).strip('-')
    return SLUG_FIX.get(s, s)


def split_front_matter(text):
    if text.startswith('---'):
        end = re.search(r'^---\s*$', text[3:], re.M)
        if end:
            fm = yaml.safe_load(text[3:3 + end.start()]) or {}
            return fm, text[3 + end.end():].lstrip('\n')
    return {}, text


def flatten(v):
    if v is None:
        return []
    if isinstance(v, (list, tuple)):
        return [x for i in v for x in flatten(i)]
    return [str(v).strip()] if str(v).strip() else []


def normalize_math(body):
    """kramdown treats a paragraph of the form `$$ ... $$` as display math; remark-math
    needs the `$$` fences on their own lines. Inline `$$x$$` is left alone (remark-math
    reads it as inline math, like kramdown)."""
    out, in_code = [], False
    blocks = re.split(r'(\n\s*\n)', body)
    # A display formula that contains blank lines was split into several blocks: join them back.
    merged, i = [], 0
    while i < len(blocks):
        b = blocks[i]
        st = b.strip()
        if st.startswith('$$') and st.count('$$') == 1:
            j = i + 2
            while j < len(blocks) and blocks[j].strip().count('$$') == 0:
                j += 2
            if j < len(blocks) and blocks[j].strip().endswith('$$') and blocks[j].strip().count('$$') == 1:
                b = '\n'.join(blocks[k].strip('\n') for k in range(i, j + 1, 2) if blocks[k].strip())
                i = j
        merged.append(b)
        i += 1
    blocks = merged
    for b in blocks:
        fences = len(re.findall(r'^\s*(```|~~~)', b, re.M))
        stripped = b.strip()
        if not in_code and stripped.startswith('$$') and stripped.endswith('$$') and len(stripped) > 4 \
                and stripped.count('$$') == 2:
            inner = stripped[2:-2].strip('\n')
            indent = re.match(r'\s*', b).group(0).replace('\n', '')
            b = f'{indent}$$\n{inner.strip()}\n{indent}$$'
        out.append(b)
        if fences % 2:
            in_code = not in_code
    return ''.join(out)


def normalize_body(body):
    body = body.replace('\r\n', '\n')
    body = re.sub(r'\{%-?\s*(end)?raw\s*-?%\}', '', body)                       # Liquid raw tags
    body = re.sub(r'^\{:[^}]*\}\s*$', '', body, flags=re.M)                     # kramdown IAL lines
    # Link mistakes that were broken on the old site too
    body = re.sub(r'^(\[[^\]]+\]:\s*)"(https?://[^"\s]+)"\s*$', r'\1\2', body, flags=re.M)  # [id]: "url"
    body = re.sub(r'\]\(!(https?://)', r'](\1', body)                                           # ](!https://
    # KaTeX accepts `aligned` anywhere, `align` only in display mode
    body = re.sub(r'\\(begin|end)\{align\*?\}', r'\\\1{aligned}', body)
    body = re.sub(r'\\assets\\images\\[^\s)"\']+', lambda m: m.group(0).replace('\\', '/'), body)
    return normalize_math(body)


def hangul_ratio(s):
    letters = re.findall(r'[A-Za-z가-힣]', s)
    return sum('가' <= c <= '힣' for c in letters) / max(len(letters), 1)


os.makedirs(out, exist_ok=True)
seen, report = {}, []
for root, _, files in os.walk(src):
    for name in sorted(files):
        m = FILENAME.match(name)
        if not m:
            continue
        y, mo, d, title_part, _ = m.groups()
        path = os.path.join(root, name)
        folder = os.path.relpath(root, src).replace(os.sep, '/')
        folder = '' if folder == '.' else folder
        fm, body = split_front_matter(open(path, encoding='utf-8').read())

        cats = flatten(fm.get('categories'))
        # Jekyll's :title slug turns whitespace runs (and hyphens next to them) into a single '-'
        jekyll_title = re.sub(r'-*\s+-*', '-', title_part)
        legacy = '/' + ''.join(urllib.parse.quote(c.lower()) + '/' for c in cats) \
            + urllib.parse.quote(jekyll_title, safe='()') + '/'

        title = str(fm.get('title') or '').strip()
        if not title:  # posts without front matter used their first heading
            h = re.search(r'^#+\s*(.+)$', body, re.M)
            title = h.group(1).strip() if h else title_part.replace('-', ' ')
            body = body[h.end():].lstrip('\n') if h else body

        topics = []
        for c in cats:
            topics += TOPICS.get(c.lower().strip(), [])
        if not cats:
            topics = FOLDER_TOPICS.get(folder, [])
        topics = list(dict.fromkeys(topics))

        series = next((v for k, v in SERIES.items() if folder.startswith(k)), None)
        slug = slugify(title_part)
        if slug in seen:
            slug = f'{slug}-{y}{mo}{d}'
        seen[slug] = path

        body = normalize_body(body)
        text_len = len(re.sub(r'[#\s]', '', body))
        draft = text_len < 200  # empty stubs stay unpublished

        meta = {
            'title': title,
            'description': str(fm.get('excerpt') or '').strip() or None,
            'publishedAt': f'{y}-{mo}-{d}',
            'kind': 'notes',
            'topics': topics,
            'series': series,
            'language': 'ko' if hangul_ratio(body) > 0.15 else 'en',
            'draft': draft,
            'legacyUrl': legacy,
        }
        meta = {k: v for k, v in meta.items() if v not in (None, [])}
        with open(os.path.join(out, slug + '.md'), 'w', encoding='utf-8') as fh:
            fh.write('---\n' + yaml.safe_dump(meta, allow_unicode=True, sort_keys=False) + '---\n\n' + body.rstrip() + '\n')
        report.append((slug, legacy, draft, live is None or legacy in live))

print(f'{len(report)} posts written, {sum(r[2] for r in report)} marked draft')
if live is not None:
    missing = [r for r in report if not r[3]]
    print(f'legacy URL check: {len(report) - len(missing)}/{len(report)} match the old sitemap')
    for slug, legacy, draft, _ in missing:
        print('  not in sitemap:', legacy, '->', slug, '(draft)' if draft else '')
    unmatched = live - {r[1] for r in report}
    for u in sorted(unmatched):
        print('  sitemap URL with no post:', u)
