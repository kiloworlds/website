"""Builds the site into public/.

  python build.py            build
  python build.py --serve    build, then serve public/ on http://localhost:8080

Pages are src/*.html dropped into src/base.html. The lab's name, email and domain
are set once, below, and so is RESEARCH, the list of everything the lab has published. Paper 01's text, tables and data live in src/paper-01.body.html
and src/paper-01.data.js; they were lifted from the run-backed draft by
tools/lift_paper.py and are included as they are, never retyped. Paper 02 is
src/paper-02.html; its figure data, src/paper-02.data.js, and its replay clips,
public/assets/data/brotato-*.json, are written by tools/paper02_data.py from the
run files, never typed by hand.
"""
import pathlib, re, sys

LAB = 'Playform Research Lab'
LAB_LINES = ('Playform', 'Research Lab')      # the two lines of the logo
LAB_LINES_SHOUT = ('PLAYFORM', 'RESEARCH LAB')   # the two lines of the poster's headline
EMAIL = 'hello@playformlab.com'
ORIGIN = 'https://playformlab.com'            # no trailing slash

here = pathlib.Path(__file__).resolve().parent
src, out = here / 'src', here / 'public'
read = lambda name: (src / name).read_text(encoding='utf-8')

def shout(lines, taper):
    """The poster's headline, the lab's name: one span per letter, each a little smaller than the last,
    so a line tapers to the right the way the poster's lettering does."""
    html = ''
    for n, (text, t) in enumerate(zip(lines, taper), 1):
        last = len(text) - 1
        letters = ''.join(
            '<i class="sp"> </i>' if c == ' ' else f'<i style="--k:{i / last * t:.3f}">{c}</i>'
            for i, c in enumerate(text))
        html += f'<span class="ln ln{n}" aria-hidden="true">{letters}</span>'
    return f'<h1 class="shout" id="shout" aria-label="{LAB}">{html}</h1>'

# Everything the lab publishes, newest first. An entry added here shows up on the research page, in the
# poster's "latest" note and in the sitemap. kind is one of KINDS. Work with a page on this site gives
# slug and src (and scripts if it needs them); work hosted elsewhere gives href instead. 'also' is an
# optional list of (label, url) pairs, such as ('Code', 'https://...') or ('Video', 'https://...').
KINDS = {'Report': 'Read', 'Experiment': 'Read', 'Note': 'Read', 'Demo': 'Open', 'Video': 'Watch', 'Code': 'View'}
RESEARCH = [
    dict(no='02', kind='Report', when='December 2026', slug='learning-to-play-brotato', src='paper-02.html',
         title='Learning to play Brotato on its hardest difficulty',
         desc='Report 02. Agents for five Brotato characters win 93% of 3,500 unseen Danger 5 runs in a community simulator. What broke on the way, what the runs show about the Ranger, and what we have not checked in the real game.',
         scripts='<script src="{{ROOT}}assets/js/paper-02.js" defer></script>'),
    dict(no='01', kind='Report', when='December 2026', slug='learning-to-play-unsupervised-magic', src='paper-01.html',
         title='Learning to play Unsupervised Magic',
         desc='Report 01. Agents for the four characters of our 20-wave roguelite win 73% of 1,536 unseen runs in simulation. Their runs show a weak character, a weak opener, and what a December 5 patch changed.',
         scripts='<script src="{{ROOT}}assets/js/paper.js" defer></script>'),
]
assert all(e['kind'] in KINDS and ('src' in e) != ('href' in e) for e in RESEARCH)

def ledger():
    """The research list: one row per entry, and a filter by kind once there is more than one kind."""
    rows = ''
    for e in RESEARCH:
        href = e.get('href') or f"{{{{ROOT}}}}research/{e['slug']}/"
        also = ''.join(f'<a href="{u}">{label}<i aria-hidden="true"> ↗</i></a>' for label, u in e.get('also', ()))
        rows += (f'\n      <li data-kind="{e["kind"].lower()}"><a class="entry" href="{href}"><span class="no">{e["no"]}</span>'
                 f'<span class="t">{e["title"]}</span><span class="when"><b>{e["kind"]}</b>{e["when"]}</span>'
                 f'<span class="go">{KINDS[e["kind"]]}<i aria-hidden="true"> →</i></span></a>'
                 + (f'<p class="also">{also}</p>' if also else '') + '</li>')
    kinds = list(dict.fromkeys(e['kind'] for e in RESEARCH))
    pick = ''
    if len(kinds) > 1:      # shown by site.js; without scripts every entry is listed
        pick = ('<div class="kinds" role="group" aria-label="Show" hidden><button type="button" aria-pressed="true" data-kind="">All</button>'
                + ''.join(f'<button type="button" aria-pressed="false" data-kind="{k.lower()}">{k}</button>' for k in kinds) + '</div>\n    ')
    return pick + '<ol class="ledger full">' + rows + '\n    </ol>'

PAGES = [
    dict(src='home.html', path='', body='home',
         title=LAB,
         desc='An independent research lab studying artificial intelligence, games and interactive worlds.'),
    dict(src='research.html', path='research/', body='sub', nav='research',
         title=f'Research · {LAB}',
         desc=f'Everything {LAB} has published, newest first: reports, experiments, demos, recordings, code and notes.'),
    *[dict(src=e['src'], path=f"research/{e['slug']}/", body='sub', nav='research', scripts=e.get('scripts', ''),
           title=f"{e['title']} · {LAB}", desc=e['desc']) for e in RESEARCH if 'src' in e],
    dict(src='404.html', path='404.html', body='sub', root='/',
         title=f'Not found · {LAB}', desc='This page does not exist.'),
]
latest = RESEARCH[0]

base = read('base.html')
for p in PAGES:
    depth = p['path'].count('/')
    root = p.get('root', '../' * depth or './')
    html = base.replace('{{CONTENT}}', read(p['src'])).replace('{{SCRIPTS}}', p.get('scripts', ''))
    html = html.replace('{{BAR}}', read('bar.html'))
    html = re.sub(r'\{\{INCLUDE:([\w.-]+)\}\}', lambda m: read(m.group(1)).rstrip('\n'), html)   # generated fragments, e.g. paper 02's tables
    html = html.replace('{{NAV_RESEARCH}}', ' on' if p.get('nav') == 'research' else '')
    html = html.replace('{{HERO_H1}}', shout(LAB_LINES_SHOUT, (.22, -.04)))
    html = html.replace('{{RESEARCH_LEDGER}}', ledger())
    html = html.replace('{{LATEST_TITLE}}', latest['title']).replace('{{LATEST_WHEN}}', latest['when'])
    html = html.replace('{{LATEST_HREF}}', latest.get('href') or f"{{{{ROOT}}}}research/{latest['slug']}/")
    paper = read('paper-01.body.html').rstrip('\n')
    assert paper.count('src="boss.webp"') == 1          # the one file path in the lifted body
    html = html.replace('{{PAPER_BODY}}', paper.replace('src="boss.webp"', 'src="{{ROOT}}assets/img/boss.webp"'))
    for k, v in dict(TITLE=p['title'], DESC=p['desc'], BODY=p['body'], ROOT=root, URL=f"{ORIGIN}/{p['path']}",
                     ORIGIN=ORIGIN, LAB=LAB, LAB_L1=LAB_LINES[0], LAB_L2=LAB_LINES[1], EMAIL=EMAIL).items():
        html = html.replace('{{' + k + '}}', v)
    assert '{{' not in html, (p['src'], html[html.index('{{'):][:40])
    dest = out / p['path'] / 'index.html' if p['path'].endswith('/') or not p['path'] else out / p['path']
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding='utf-8', newline='\n')
    print('built', dest.relative_to(here))

# paper 01's script: the lifted data and chart code, then the page's own drawing code
js = '{\n' + read('paper-01.data.js') + read('paper-01.page.js') + '}\n'
(out / 'assets/js/paper.js').write_text(js, encoding='utf-8', newline='\n')
# paper 02's script: data written by tools/paper02_data.py from the run files, then the drawing code
js = '{\n' + read('paper-02.data.js') + read('paper-02.page.js') + '}\n'
(out / 'assets/js/paper-02.js').write_text(js, encoding='utf-8', newline='\n')

(out / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {ORIGIN}/sitemap.xml\n', encoding='utf-8', newline='\n')
urls = ''.join(f'  <url><loc>{ORIGIN}/{p["path"]}</loc></url>\n' for p in PAGES if p['path'] != '404.html')
(out / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n', encoding='utf-8', newline='\n')

if '--serve' in sys.argv:
    import functools, http.server
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(out))
    print('serving http://localhost:8080')
    http.server.ThreadingHTTPServer(('127.0.0.1', 8080), handler).serve_forever()
