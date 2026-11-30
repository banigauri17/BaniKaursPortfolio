"""Replace the bundle's loading screen (purple 'P' tile + 'Unpacking...') with a plain
background matching the site's light/dark theme. Safe to re-run.

Run from the portfolio folder:  python3 tools/apply_loader.py
"""
import glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARK = '<!-- rsp-loader -->'
HEAD = MARK + '''
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 100 100%27%3E%3Crect width=%27100%27 height=%27100%27 rx=%2722%27 fill=%27%236D5BB8%27/%3E%3Ccircle cx=%2757%27 cy=%2760%27 r=%2715%27 fill=%27none%27 stroke=%27%233DF58B%27 stroke-width=%2711%27/%3E%3Crect x=%2730%27 y=%2718%27 width=%2711%27 height=%2764%27 rx=%275.5%27 fill=%27%23FFFFFF%27/%3E%3C/svg%3E">
  <style id="rsp-loader">
    html, body { background: #FFFFFF !important; }
    html.rsp-dark, html.rsp-dark body { background: #181818 !important; }
    #__bundler_thumbnail { background: transparent !important; }
    #__bundler_thumbnail > * { display: none !important; }
    #__bundler_loading { display: none !important; }
  </style>
  <script>try{if(localStorage.getItem('bkg-theme')==='dark')document.documentElement.className+=' rsp-dark'}catch(e){}</script>
'''

for f in sorted(glob.glob(os.path.join(ROOT, '_bundles', '*.html'))):
    s = open(f, encoding='utf-8').read()
    m = s.find('<script type="__bundler/manifest">')
    if m < 0:
        continue
    outer = s[:m]
    if MARK in outer:
        outer = re.sub(re.escape(MARK) + r'.*?</script>\n', '', outer, flags=re.S)
    # STRIP the export's placeholder art and label entirely
    outer = re.sub(r'(<div id="__bundler_thumbnail">).*?(</div>)', r'\1\2', outer, count=1, flags=re.S)
    outer = re.sub(r'\s*<div id="__bundler_loading">[^<]*</div>', '', outer, count=1)
    k = outer.find('</head>')
    outer = outer[:k] + HEAD + outer[k:]
    open(f, 'w', encoding='utf-8').write(outer + s[m:])
    print('ok', os.path.basename(f))
