"""Inject tools/responsive.css + tools/responsive.js into each bundled page's template.

Run from the portfolio folder:  python3 tools/apply_responsive.py
Safe to re-run: replaces any earlier injected block.
"""
import glob, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CSS = open(os.path.join(HERE, 'responsive.css'), encoding='utf-8').read()
JS = open(os.path.join(HERE, 'responsive.js'), encoding='utf-8').read()
TAG = '<script type="__bundler/template">'
ICON = re.search(r'<link rel="icon"[^>]*>', open(os.path.join(HERE, 'apply_loader.py'), encoding='utf-8').read()).group(0)
BLOCK = (ICON.replace('<link ', '<link id="rsp-icon" ') + '\n' + '<style id="rsp-css">' + CSS + '</style>\n'
         '<script id="rsp-js">' + JS + '</script>\n')

for f in sorted(glob.glob(os.path.join(ROOT, '_bundles', '*.html'))):
    s = open(f, encoding='utf-8').read()
    i = s.find(TAG)
    if i < 0:
        print('skip (not a bundle):', os.path.basename(f)); continue
    j = s.find('</script>', i)
    t = json.loads(s[i + len(TAG):j])
    # remove earlier injections
    t = re.sub(r'<style id="(mobile-nav-fix|rsp-css)">.*?</style>\n?', '', t, flags=re.S)
    t = re.sub(r'<script id="rsp-js">.*?</script>\n?', '', t, flags=re.S)
    t = re.sub(r'<link id="rsp-icon"[^>]*>\n?', '', t)
    k = t.find('</head>')
    assert k > 0, f
    t = t[:k] + BLOCK + t[k:]
    raw = json.dumps(t, ensure_ascii=False).replace('</', '<\\u002F').replace('<!--', '<\\u0021--')
    s = s[:i + len(TAG)] + raw + s[j:]
    open(f, 'w', encoding='utf-8').write(s)
    print('ok', os.path.basename(f))
