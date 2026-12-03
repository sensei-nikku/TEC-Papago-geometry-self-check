"""Screenshot a checker page in states. Usage:
  python3 shoot.py <checker.html> <outdir> <script.json>
script.json: [{"name": "t1-start", "js": "K.navTo(0)"}, ...]  (each js runs, then a screenshot)
"""
import json, sys, pathlib
from playwright.sync_api import sync_playwright

page_path, outdir, script = sys.argv[1], pathlib.Path(sys.argv[2]), json.loads(pathlib.Path(sys.argv[3]).read_text())
outdir.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1280, 'height': 900})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text) if m.type == 'error' else None)
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.goto('file://' + str(pathlib.Path(page_path).resolve()))
    pg.wait_for_timeout(300)
    for s in script:
        if s.get('js'):
            pg.evaluate(s['js'])
            pg.wait_for_timeout(150)
        if s.get('width'):
            pg.set_viewport_size({'width': s['width'], 'height': 900})
            pg.wait_for_timeout(150)
        pg.screenshot(path=str(outdir / (s['name'] + '.png')), full_page=s.get('full', False))
    print('errors:', [e for e in errs if 'fonts.googleapis' not in e and 'ERR_FAILED' not in e])
    b.close()
