"""Replace the bundle's loading screen (purple 'P' tile + 'Unpacking...') with a plain
background matching the site's light/dark theme. Safe to re-run.

Run from the portfolio folder:  python3 tools/apply_loader.py
"""
import glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARK = '<!-- rsp-loader -->'
HEAD = MARK + '''
  <style id="rsp-loader">
    html, body { background: #FFFFFF !important; }
    html.rsp-dark, html.rsp-dark body { background: #181818 !important; }
    #__bundler_thumbnail { background: transparent !important; }
    #__bundler_thumbnail > * { display: none !important; }
    #__bundler_loading { display: none !important; }
  </style>
  <script>try{if(localStorage.getItem('bkg-theme')==='dark')document.documentElement.className+=' rsp-dark'}catch(e){}</script>
'''

for f in sorted(glob.glob(os.path.join(ROOT, '*.html'))):
    s = open(f, encoding='utf-8').read()
    m = s.find('<script type="__bundler/manifest">')
    if m < 0:
        continue
    outer = s[:m]
    if MARK in outer:
        outer = re.sub(re.escape(MARK) + r'.*?</script>\n', '', outer, flags=re.S)
    k = outer.find('</head>')
    outer = outer[:k] + HEAD + outer[k:]
    open(f, 'w', encoding='utf-8').write(outer + s[m:])
    print('ok', os.path.basename(f))
