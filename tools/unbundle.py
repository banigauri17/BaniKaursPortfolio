"""Turn the builder's self-unpacking bundle pages into normal web pages.

Each bundle (a 1-11 MB .html that unpacks itself in the browser) becomes:
  - a small .html page that renders immediately, and
  - shared files in assets/x/ (images, fonts, scripts), named by content hash,
    so a file used by several pages is downloaded once and cached.

Bundles are read from _bundles/ (kept out of the published site).
Run from the portfolio folder:  python3 tools/unbundle.py
"""
import base64, glob, gzip, hashlib, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, '_bundles')
OUT_ASSETS = os.path.join(ROOT, 'assets', 'x')
EXT = {
    'image/png': 'png', 'image/jpeg': 'jpg', 'image/svg+xml': 'svg', 'image/gif': 'gif', 'image/webp': 'webp',
    'font/woff2': 'woff2', 'font/woff': 'woff', 'font/ttf': 'ttf',
    'application/javascript': 'js', 'text/javascript': 'js', 'text/css': 'css', 'text/html': 'html',
}

def block(s, tag):
    a = s.find(tag)
    if a < 0:
        return None
    b = s.find('</script>', a)
    return s[a + len(tag):b]

os.makedirs(OUT_ASSETS, exist_ok=True)
written = set()

for src in sorted(glob.glob(os.path.join(SRC, '*.html'))):
    name = os.path.basename(src)
    s = open(src, encoding='utf-8').read()
    man = json.loads(block(s, '<script type="__bundler/manifest">'))
    ext_res = json.loads(block(s, '<script type="__bundler/ext_resources">') or '[]')
    tpl = json.loads(block(s, '<script type="__bundler/template">'))
    outer = s[:s.find('<script type="__bundler/manifest">')]
    title = re.search(r'<title>(.*?)</title>', outer, re.S)
    icon = re.search(r'<link rel="icon"[^>]*>', outer)

    paths = {}
    for uuid, e in man.items():
        data = base64.b64decode(e['data'])
        if e.get('compressed'):
            data = gzip.decompress(data)
        ext = EXT.get(e.get('mime', ''), 'bin')
        fn = hashlib.sha1(data).hexdigest()[:16] + '.' + ext
        if fn not in written:
            open(os.path.join(OUT_ASSETS, fn), 'wb').write(data)
            written.add(fn)
        paths[uuid] = 'assets/x/' + fn

    for uuid, p in paths.items():
        tpl = tpl.replace(uuid, p)
    # images embedded inline as data: URIs -> files too
    def _inline(m):
        mime, b64 = m.group(1), m.group(2)
        try:
            data = base64.b64decode(b64)
        except Exception:
            return m.group(0)
        fn = hashlib.sha1(data).hexdigest()[:16] + '.' + EXT.get(mime, 'bin')
        if fn not in written:
            open(os.path.join(OUT_ASSETS, fn), 'wb').write(data)
            written.add(fn)
        return 'assets/x/' + fn
    tpl = re.sub(r'data:(image/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]{2000,})', _inline, tpl)
    # local files: subresource-integrity pins are not needed (and break on patched files)
    tpl = re.sub(r'\s(integrity|crossorigin)="[^"]*"', '', tpl)
    tpl = re.sub(r'\s(integrity|crossorigin)(?=[\s>])', '', tpl)
    # images: let the browser defer offscreen ones
    tpl = re.sub(r'<img(?![^>]*\bloading=)', '<img loading="lazy" decoding="async"', tpl)

    res_map = {e['id']: paths[e['uuid']] for e in ext_res if e['uuid'] in paths}
    head_extra = ''
    if title:
        head_extra += '<title>' + title.group(1) + '</title>\n'
    if icon and 'rel="icon"' not in tpl:
        head_extra += icon.group(0) + '\n'
    head_extra += ('<script>window.__resources = ' + json.dumps(res_map).replace('</', '<\\/') + ';</script>\n')
    head_extra += ("<script>try{if(localStorage.getItem('bkg-theme')==='dark')"
                   "document.documentElement.setAttribute('data-theme','dark')}catch(e){}</script>\n")
    tpl = re.sub(r'<title>.*?</title>\s*', '', tpl, flags=re.S)
    m = re.search(r'<head[^>]*>', tpl, re.I)
    tpl = tpl[:m.end()] + '\n' + head_extra + tpl[m.end():]

    open(os.path.join(ROOT, name), 'w', encoding='utf-8').write(tpl)
    print('ok %-24s %6.0f KB page  (%d assets)' % (name, len(tpl.encode()) / 1024, len(paths)))

# remove assets no page uses any more
for f in os.listdir(OUT_ASSETS):
    if f not in written:
        os.remove(os.path.join(OUT_ASSETS, f))
total = sum(os.path.getsize(os.path.join(OUT_ASSETS, f)) for f in written)
print('shared assets: %d files, %.1f MB' % (len(written), total / 1e6))
