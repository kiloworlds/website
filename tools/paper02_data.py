"""Writes paper 02's figure data and replay clips from the run files.

  python tools/paper02_data.py

Reads tools/data/paper02/ (copied from the lab's evaluation and recording runs):
  milestones/*.json   per-run results of each saved agent on the same untouched runs
  builds/c*.jsonl     the final agents' build entering every wave, and every purchase
  replays/*.jsonl     full recordings of single runs, one frame per agent decision
Writes src/paper-02.data.js and public/assets/data/brotato-replays.json.
No number on the page is typed by hand; numbers quoted in the text are printed here to check against.
"""
import json, math, pathlib, statistics as st
from collections import Counter, defaultdict

here = pathlib.Path(__file__).resolve().parent
D = here / 'data' / 'paper02'
SRC, PUB = here.parent / 'src', here.parent / 'public'
NAMES = ['Bull', 'Knight', 'Demon', 'Well-Rounded', 'Ranger']
ORDER = [1, 0, 2, 3, 4]                        # Knight, Bull, Demon, Well-Rounded, Ranger: final win rate order
EVENT = {11, 12, 14, 15, 17, 18}               # Danger 5 elite or horde waves (one in each pair per run)

def wilson(k, n, z=1.96):
    p = k / n; den = 1 + z * z / n; c = (p + z * z / (2 * n)) / den
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return round(100 * (c - h), 1), round(100 * (c + h), 1)

def rows_of(path, split):
    d = json.loads(path.read_text())
    return [dict(zip(d['fields'], r)) for r in d[split]['rows']]

out = {}

# ---- Fig. 1: every saved milestone replayed on the same 2,500 untouched runs ----
MS = [  # tag, label, hours after the first benchmark (file times of the saved agents; first benchmark Dec 7 22:29)
    ('m0_readable', 'Readable controllers', 0.0),
    ('m1_shop_net', 'Learned shopping, old steering', 4.6),
    ('m2_steer_net', 'Learned steering', 5.8),
    ('m3_cotrain', 'Shopping retrained with the new steering', 10.3),
    ('m4', 'Steering retrained on corrected hit shapes', 17.0),
    ('m5', 'Offers tried in a copy of the run', 30.4),
    ('m6', 'Promotion on separate 600-run sets', 38.1),
    ('final', 'Final agents', 42.0),
]
prog = []
for tag, label, h in MS:
    rs = rows_of(D / 'milestones' / f'{tag}.json', 'holdout500')
    per = [sum(r['win'] for r in rs if r['character'] == c) for c in range(5)]
    waves = sum(r['waves_cleared'] for r in rs) / len(rs)
    prog.append([label, h, per, round(waves, 2)])
    print(f'{label:32s} {sum(per):5d}/2500 {100*sum(per)/2500:5.1f}%  ', per, f'waves {waves:.2f}')
out['progress'] = prog

# ---- Table 1 and Fig. 2-3: the final agents on 3,500 untouched runs ----
hold = rows_of(D / 'milestones' / 'final.json', 'holdout500')
xval = rows_of(D / 'milestones' / 'final.json', 'xval200')
allr = hold + xval
table = []
for c in ORDER:
    h = sum(r['win'] for r in hold if r['character'] == c)
    x = sum(r['win'] for r in xval if r['character'] == c)
    lo, hi = wilson(h + x, 700)
    table.append([NAMES[c], x, h, h + x, lo, hi])
    print(f'{NAMES[c]:13s} xval {x}/200 hold {h}/500 all {h+x}/700 {100*(h+x)/700:.1f}% ({lo}-{hi})')
W = sum(r['win'] for r in allr)
print('all', W, '/3500', round(100 * W / 3500, 2), wilson(W, 3500))
out['table'] = table
deaths = {NAMES[c]: Counter(r['end_wave'] for r in allr if r['character'] == c and not r['win']) for c in range(5)}
out['deaths'] = {k: {str(w): n for w, n in sorted(v.items())} for k, v in deaths.items()}
L = [r for r in allr if not r['win']]
print('losses', len(L), 'before 11:', sum(r['end_wave'] < 11 for r in L), 'event waves:', sum(r['end_wave'] in EVENT for r in L),
      'other 13/16/19:', sum(r['end_wave'] in (13, 16, 19) for r in L), 'boss:', sum(r['end_wave'] == 20 for r in L))
rl = [r for r in L if r['character'] == 4]
print('ranger losses', len(rl), 'event', sum(r['end_wave'] in EVENT for r in rl), 'boss', sum(r['end_wave'] == 20 for r in rl),
      'boss in first 30s', sum(r['end_wave'] == 20 and r['end_time_left'] >= 60 for r in rl))
# strands: one entry per run, the wave it ended on (21 = won), grouped by character
out['ends'] = {NAMES[c]: sorted(21 if r['win'] else r['end_wave'] for r in allr if r['character'] == c) for c in range(5)}
out['elapsed'] = round(json.loads((D / 'milestones' / 'final.json').read_text())['holdout500']['elapsed_s']
                       + json.loads((D / 'milestones' / 'final.json').read_text())['xval200']['elapsed_s'], 1)
print('elapsed for 3,500 runs', out['elapsed'], 's')

# ---- Fig. 4: builds entering the wave a run was lost, against runs that won, same wave ----
runs = []
for f in sorted((D / 'builds').glob('c*.jsonl')):
    runs += [json.loads(l) for l in f.read_text().splitlines() if l.strip()]
print('build traces', len(runs))
def at(run, w):
    for b in run['builds']:
        if b['wave'] == w:
            return b
cmp_ = {}
for c in ORDER:
    cr = [r for r in runs if r['c'] == c]
    won = [r for r in cr if r['win']]
    lost = [r for r in cr if not r['win'] and len(r['builds']) > 1]
    rowsx = []
    for stat in ['dps', 'hp', 'speed', 'armor']:
        pairs = []
        for r in lost:
            w = r['builds'][-1]['wave']                        # the wave it was lost on, build as it entered
            ref = [at(x, w)[stat] for x in won if at(x, w)]
            if ref:
                pairs.append((r['builds'][-1][stat], st.median(ref)))
        if not pairs:
            continue
        rowsx.append([stat, round(st.median(m for m, _ in pairs), 1), round(st.median(x for _, x in pairs), 1),
                      sum(m < x for m, x in pairs), len(pairs),
                      round(st.median(m / x for m, x in pairs if x > 0), 3) if stat in ('dps', 'hp') else None])
    cmp_[NAMES[c]] = rowsx
    print(NAMES[c], rowsx)
out['compare'] = cmp_

# Table 2: winning builds entering waves 11 and 20, medians, so the characters can be compared at the same point of a run
t2 = ''
for c in ORDER:
    won = [r for r in runs if r['c'] == c and r['win']]
    m = lambda w, k: st.median(at(r, w)[k] for r in won if at(r, w))
    t2 += (f'<tr><td>{NAMES[c]}</td><td class="n">{m(11,"hp"):.0f}</td><td class="n">{m(11,"armor"):.0f}</td><td class="n">{m(11,"dodge"):.0f}%</td>'
           f'<td class="n">{m(20,"hp"):.0f}</td><td class="n">{m(20,"armor"):.0f}</td><td class="n">{m(20,"dodge"):.0f}%</td><td class="n">{m(20,"dps"):,.0f}</td></tr>')
(SRC / 'paper-02.table2.html').write_text(t2 + '\n', encoding='utf-8', newline='\n')

# ---- Fig. 5: what each character's agent buys ----
buys = {}
for c in range(5):
    cr = [r for r in runs if r['c'] == c]
    items, weapons = Counter(), Counter()
    for r in cr:
        seen_i, seen_w = set(), set()
        for w, what in r['buys']:
            if what.startswith('weapon_'):
                fam = what[7:].rsplit('_', 1)[0]
                seen_w.add(fam)
            else:
                seen_i.add(what)
        items.update(seen_i); weapons.update(seen_w)
    n = len(cr)
    if not n:
        continue
    buys[NAMES[c]] = {'n': n, 'items': [[k, v] for k, v in items.most_common(8)], 'weapons': [[k, v] for k, v in weapons.most_common(5)]}
    print(NAMES[c], n, items.most_common(8), weapons.most_common(5))
out['buys'] = buys
bc = [r for r in runs if any(what == 'ball_and_chain' for _, what in r['buys'])]
print('runs that bought ball_and_chain', len(bc), Counter(NAMES[r['c']] for r in bc))
rr = Counter()
for r in runs:
    for k, v in r['acts'].items():
        rr[(r['c'], k)] += v
print('shop rerolls per run', {NAMES[c]: round(rr[(c, '1:4')] / max(1, sum(1 for r in runs if r['c'] == c)), 1) for c in range(5)})

ev = [json.loads(l) for l in (D / 'replays' / 'c1_s900000.jsonl').read_text().splitlines()]
fr = [e for e in ev if e['t'] == 'f']
out['cover'] = {'W': 512, 'H': 384, 'n': len(fr), 'p': [v for e in fr[::2] for v in (round(e['p'][0] / 4), round(e['p'][1] / 4), e['wv'])]}
print('cover points', len(fr) // 2)

# Table 1 as HTML, so the page reads without scripts
tr = ''.join(f'<tr><td>{n}</td><td class="n">{x} / 200</td><td class="n">{h} / 500</td><td class="n"><b>{100*a/700:.1f}%</b></td><td class="n">{lo}% to {hi}%</td></tr>' for n, x, h, a, lo, hi in table)
lo, hi = wilson(W, 3500)
tr += f'<tr><td><b>All five</b></td><td class="n">{sum(r["win"] for r in xval)} / 1,000</td><td class="n">{sum(r["win"] for r in hold):,} / 2,500</td><td class="n"><b>{100*W/3500:.1f}%</b></td><td class="n">{lo}% to {hi}%</td></tr>'
(SRC / 'paper-02.table1.html').write_text(tr + '\n', encoding='utf-8', newline='\n')

(SRC / 'paper-02.data.js').write_text('/* written by tools/paper02_data.py from the run files; do not edit by hand */\nconst D=' +
                                     json.dumps(out, separators=(',', ':')) + ';\n', encoding='utf-8', newline='\n')

# ---- replays: one frame per agent decision, positions quartered to keep the file small ----
CLIPS = [  # file, label, which wave, seconds to keep (from the end of that wave)
    ('c1_s900000', 'Knight · wave 20 · won', 20, 30),
    ('c4_s904015', 'Ranger · wave 20 · lost', 20, 30),
    ('c4_s904081', 'Ranger · wave 11 · lost', 11, 30),
    ('c3_s903081', 'Well-Rounded · wave 19 · lost', 19, 30),
    ('c0_s900000', 'Bull · wave 20 · won', 20, 30),
]
q = lambda v: int(round(v / 4))
clips = []
for name, label, wave, keep in CLIPS:
    ev = [json.loads(l) for l in (D / 'replays' / f'{name}.jsonl').read_text().splitlines()]
    fr = [e for e in ev if e['t'] == 'f' and e['wv'] == wave]
    fr = fr[-keep * 15:]
    build = [b for b in ev if b['t'] == 'build' and b['wave'] == wave][0]
    end = [e for e in ev if e['t'] == 'end'][0]
    frames = []
    for f in fr:
        e = f['e']
        norm, elite = [], []
        for i in range(0, len(e), 3):
            (elite.extend([q(e[i]), q(e[i + 1]), e[i + 2]]) if e[i + 2] else norm.extend([q(e[i]), q(e[i + 1])]))
        frames.append([round(f['tl'] * 10), q(f['p'][0]), q(f['p'][1]), round(f['hp']), round(f['mhp']), f['k'], norm, elite, [q(v) for v in f['q']]])
    clips.append({'label': label, 'char': NAMES[ev[0]['char']], 'seed': ev[0]['seed'], 'wave': wave, 'won': end['win'],
                  'W': 512, 'H': 384, 'fps': 15, 'build': {k: build[k] for k in ('hp', 'armor', 'dodge', 'speed', 'dps', 'w')}, 'frames': frames})
    print('clip', label, len(frames), 'frames', 'start', fr[0]['tl'], 'end', fr[-1]['tl'])
(PUB / 'assets' / 'data').mkdir(parents=True, exist_ok=True)
p = PUB / 'assets' / 'data' / 'brotato-replays.json'
p.write_text(json.dumps({'clips': clips}, separators=(',', ':')), encoding='utf-8', newline='\n')
print('replays', p.stat().st_size // 1024, 'KB')
