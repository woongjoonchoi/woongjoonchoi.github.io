"""Checks the built site in dist/.

usage: python3 -I scripts/check_dist.py [dist] [old_urls.txt] [--strict]

With --strict, exits non-zero on broken links, math errors or missing old URLs.

- every internal link and image resolves to a file in dist/
- KaTeX parse errors and leftover `$$` per post
- (optional) every URL of the old site has a page (redirect) in dist/
"""
import os, re, sys, urllib.parse
from html.parser import HTMLParser

strict = '--strict' in sys.argv
args = [a for a in sys.argv[1:] if a != '--strict']
dist = args[0] if args else 'dist'
old_urls = open(args[1]).read().split() if len(args) > 1 else []


class Refs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.ids = [], set()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'):
            self.ids.add(a['id'])
        for key in ('href', 'src'):
            if a.get(key) and tag in ('a', 'img', 'link', 'script', 'source'):
                self.refs.append(a[key])


def resolves(path):
    p = os.path.join(dist, urllib.parse.unquote(path).lstrip('/'))
    return os.path.isfile(p) or os.path.isfile(os.path.join(p, 'index.html'))


broken, math_errors, leftover = [], {}, {}
pages = 0
for root, _, files in os.walk(dist):
    for f in files:
        if not f.endswith('.html'):
            continue
        pages += 1
        path = os.path.join(root, f)
        html = open(path, encoding='utf-8').read()
        page = '/' + os.path.relpath(path, dist).replace(os.sep, '/').removesuffix('index.html')
        parser = Refs()
        parser.feed(html)
        for ref in parser.refs:
            u = urllib.parse.urlparse(ref)
            if u.scheme or u.netloc or ref.startswith(('mailto:', 'data:', '#')):
                continue
            target = urllib.parse.urljoin(page, u.path)
            if not resolves(target):
                broken.append((page, ref))
        if '/writing/' in page and not page.endswith('/writing/'):
            n = html.count('class="katex-error"') + html.count('color:#cc0000')  # red: a command KaTeX does not know
            if n:
                math_errors[page] = n
            body = re.sub(r'<(pre|code|script|annotation)[\s\S]*?</\1>', '', html)
            body = re.sub(r'<[^>]+>', '', body)
            m = body.count('$$')
            if m:
                leftover[page] = m

print(f'{pages} HTML pages')
print(f'broken internal links/images: {len(broken)}')
for page, ref in broken[:30]:
    print(f'  {page} -> {ref}')
print(f'posts with KaTeX errors: {len(math_errors)} ({sum(math_errors.values())} formulas)')
for page, n in sorted(math_errors.items(), key=lambda x: -x[1]):
    print(f'  {n:3d}  {page}')
print(f'posts with leftover $$ in text: {len(leftover)}')
for page, n in sorted(leftover.items(), key=lambda x: -x[1]):
    print(f'  {n:3d}  {page}')
if old_urls:
    missing = [u for u in old_urls if not resolves(u)]
    print(f'old URLs with a page: {len(old_urls) - len(missing)}/{len(old_urls)}')
    for u in missing:
        print('  missing:', u)
else:
    missing = []

if strict and (broken or math_errors or leftover or missing):
    sys.exit(1)
