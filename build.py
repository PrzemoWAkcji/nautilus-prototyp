#!/usr/bin/env python3
"""Składa prototyp: src/*.html + wspólne fragmenty -> *.html w katalogu głównym.
W src/ linki mają docelowe adresy (pod WordPressa); tu zamieniamy je na pliki prototypu."""
import pathlib, re
root = pathlib.Path(__file__).parent
src = root / 'src'
part = {n: (src / f'_{n}.html').read_text() for n in ('header', 'footer', 'head', 'hud')}
import hashlib
def ver(f): return hashlib.md5((root_dir / f).read_bytes()).hexdigest()[:8]
root_dir = src.parent
part['head'] = part['head'].replace('assets/site.css"', f'assets/site.css?v={ver("assets/site.css")}"').replace('assets/site.js"', f'assets/site.js?v={ver("assets/site.js")}"')
part['logo'] = (src / '_logo.svg').read_text()
mapa = (src / '_mapa.svg').read_text()
LINKS = {
    '/': 'index.html',
    '/artykuly': 'artykuly.html',
    '/ufo': 'archiwum-ufo.html',
    '/xxi-pietro': 'xxi-pietro.html',
    '/zglos-zjawisko': 'xxi-pietro.html#formularz',
    '/o-fundacji': 'o-fundacji.html',
    # działy bez własnej podstrony w prototypie -> sekcja na stronie głównej
    '/dziennik-pokladowy': 'index.html#dziennik', '/szalupa-ratunkowa': 'index.html#szalupa', '/recenzje': 'index.html#recenzje',
    '/fn24': 'index.html#fn24', '/zdjecie-dnia': 'index.html#zdjecie-dnia', '/pytania-do-fn': 'index.html#pytania', '/echosonda': 'index.html#echosonda',
    '/filmy': 'index.html#hd', '/audycje': 'index.html#audycje', '/projekty': 'index.html#projekty', '/mapa-zjawisk': 'index.html#mapa', '/archiwum': 'index.html#archiwum',
    '/artykuly/robert-bernatowicz-w-egipcie-eksperyment-telepatyczny': 'artykul.html',
}
for f in sorted(src.glob('[!_]*.html')):
    s = f.read_text()
    s = re.sub(r'<nav class="gauge".*?</nav>\s*<canvas id="plankton"[^>]*></canvas>', '{{HUD}}', s, flags=re.S)
    s = s.replace('{{HUD}}', part['hud'])
    s = s.replace('{{HEADER}}', part['header']).replace('{{MAPA}}', mapa).replace('{{LOGO}}', part['logo'])
    s = s.replace('{{HEAD}}', part['head']).replace('{{HEADER}}', part['header']).replace('{{FOOTER}}', part['footer'])
    s = s.replace('<body>\n', '<body>\n<p class="proto-bar" role="note">Prototyp IT TIMING – nieoficjalna strona</p>\n', 1)
    s = s.replace('{{OGTYPE}}', 'article' if f.name == 'artykul.html' else 'website')
    if f.name != 'index.html':
        s = s.replace('<header class="top">', '<header class="top top-solid">')
    def fix(m):
        url = m.group(1)
        if url in LINKS: return f'href="{LINKS[url]}"'
        base, _, frag = url.partition('#')
        if base in LINKS: return f'href="{LINKS[base]}#{frag}"'
        return 'href="#" data-docelowo="%s"' % url   # podstrony spoza prototypu
    s = re.sub(r'href="(/[^"]*)"', fix, s)
    # zaznacz bieżącą pozycję menu
    def cur(m):
        x = m.group(1)
        # zaznacz tylko linki najwyższego poziomu (nie te w panelu Działy)
        head, sep, tail = x.partition('<div class="dz-panel"')
        pan, sep2, rest = tail.partition('</div>\n        </div>')
        rest = rest.replace(f'href="{f.name}"', f'href="{f.name}" aria-current="page"', 1)
        return head + sep + pan + sep2 + rest
    s = re.sub(r'(<div class="menu" id="menu">.*?</nav>)', cur, s, flags=re.S)
    (root / f.name).write_text(s)
    print('zbudowano', f.name)
