"""Independent check of every number in the four SY2627 Term 3 checkers built Dec 3, 2026.
Recomputes each answer from the problem's words (not from the build scripts) and compares it with the
numeric and point answers stored in the built pages, step by step and rung by rung.
Run: python3 tests/verify_term3_math.py   (exit 1 on any mismatch)"""
import json, math, re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
pi = math.pi
bad = []

def load(name):
    s = (root / 'checkers' / name).read_text()
    return {p['id']: p for p in json.loads(re.search(r'K\.run\((\[[\s\S]*?\]), \{ layout', s).group(1))}

def answers(p):
    """every numeric/point answer in the pipeline, parent steps then their rungs, in order"""
    out = []
    for st in p['pipeline']:
        if st['tool'] in ('numeric', 'point'): out.append(st['answer'])
        for r in st.get('sub', []):
            if r['tool'] in ('numeric', 'point'): out.append(r['answer'])
    return out

def same(got, want, tag):
    ok = (got == want) if isinstance(want, list) else abs(got - want) < 1e-9
    if not ok: bad.append(f'{tag}: page has {got}, expected {want}')
    print(('ok   ' if ok else 'FAIL ') + tag + f': {want}')

# ---- Week 1 Day 1: one move each ----
P = load('week1-day1-the-moves.html')
W1 = {'t1': 12 - 7, 't2': 8 + 3, 't3': 28 / 4, 't4': 6 * 5, 'a1': 2 - 9, 'a2': -6 + 10, 'a3': -18 / 3, 'a4': 72 / -8}
for k, v in W1.items():
    same(answers(P[k])[0], v, 'W1D1 ' + k)
# each answer satisfies its printed equation
eqs = {'t1': lambda x: x + 7 == 12, 't2': lambda x: x - 3 == 8, 't3': lambda x: 4 * x == 28, 't4': lambda x: x / 5 == 6,
       'a1': lambda x: x + 9 == 2, 'a2': lambda x: -6 == x - 10, 'a3': lambda x: 3 * x == -18, 'a4': lambda x: -8 * x == 72}
for k, f in eqs.items():
    if not f(W1[k]): bad.append('W1D1 ' + k + ' does not satisfy its equation')

# ---- Week 2 Day 1: translations ----
P = load('week2-day1-translations.html')
T = {'t1': ((1, 4), (5, -3)), 't2': ((-2, 3), (4, 2)), 't3': ((3, -1), (-6, 5)), 't4': ((-1, -2), (-3, 7)),
     'a1': ((0, -4), (-2, -3)), 'a2': ((4, 6), (2, -9)), 'a3': ((-5, -1), (7, -4))}
for k, ((x, y), (a, b)) in T.items():
    got = answers(P[k])                       # point, then the 6a and 6b rungs
    same(got[0], [x + a, y + b], f'W2D1 {k} image')
    same(got[1], x + a, f'W2D1 {k} 6a'); same(got[2], y + b, f'W2D1 {k} 6b')
got = answers(P['a4'])
for i, (x, y) in enumerate([(-3, 1), (0, 1), (-3, 4)]):
    same(got[3 * i], [x + 4, y - 5], f'W2D1 a4 vertex {i + 1}')
# the word problems: 3 left and 7 up; 2 right and 9 down
same(answers(P['t4'])[0], [-1 - 3, -2 + 7], 'W2D1 t4 from the words')
same(answers(P['a2'])[0], [4 + 2, 6 - 9], 'W2D1 a2 from the words')

# ---- Week 7 Day 1: prisms and cylinders ----
P = load('week7-day1-prisms-cylinders.html')
r2 = lambda v: round(v, 2)
W7a = {
    't1': [7 * 5, 7 * 5 * 4, 7 * 5 * 4],                               # B, V (coarse), V (rung)
    't2': [pi * 16 * 10] * 2,
    't3': [8 / 2] + [pi * 4 ** 2 * 11] * 2,                           # 8 cm across -> r = 4
    't4': [9 * 5] + [360 / 45] * 2,                                   # B, then h = V/B
    'a1': [pi * 25 * 9] * 2,                                          # straight height 9, not the slant 12
    'a2': [50 * 30, 50 * 30 * 30, 50 * 30 * 30, 50 * 30 * 30 / 1000], # B, V, V, liters
    'a3': [2000 / (pi * 36)] * 2,                                     # 2 L = 2000 cm³
    'a4': [6 / 2] + [pi * 9 * 1.2] * 2}
for k, want in W7a.items():
    got = answers(P[k])
    if len(got) != len(want): bad.append(f'W7D1 {k}: {len(got)} answers on the page, {len(want)} expected')
    for i, (g, w) in enumerate(zip(got, want)): same(g, w, f'W7D1 {k} answer {i + 1}')
print('W7D1 rounded:', {k: r2(v[-1]) for k, v in W7a.items()})

# ---- Week 7 Day 3: spheres and composites ----
P = load('week7-day3-spheres-composite.html')
ball = lambda r: 4 / 3 * pi * r ** 3
W7c = {
    't1': [ball(7)] * 2, 't2': [9] + [ball(9)] * 2, 't3': [ball(5) / 2] * 2,
    't4': [pi * 9 * 10 + pi * 9 * 4 / 3] * 2,                         # cylinder + cone on top
    'a1': [12] + [ball(12)] * 2,
    'a2': [8 * 8 * 5 - pi * 9 * 5] * 2,                               # block minus the drilled hole
    'a3': [pi * 9 * 10 + ball(3) / 2] * 2,                            # cylinder + dome
    'a4': [pi * 9 * 12 + ball(3)] * 2}                                # cylinder + two half balls
for k, want in W7c.items():
    got = answers(P[k])
    if len(got) != len(want): bad.append(f'W7D3 {k}: {len(got)} answers on the page, {len(want)} expected')
    for i, (g, w) in enumerate(zip(got, want)): same(g, w, f'W7D3 {k} answer {i + 1}')
print('W7D3 rounded:', {k: r2(v[-1]) for k, v in W7c.items()})

# every trap sits outside the passing band of its step
for name in ['week1-day1-the-moves.html', 'week2-day1-translations.html', 'week7-day1-prisms-cylinders.html', 'week7-day3-spheres-composite.html']:
    for p in load(name).values():
        for st in p['pipeline']:
            for s in [st] + st.get('sub', []):
                if s['tool'] == 'numeric':
                    for t in s['traps']:
                        if abs(t['near'] - s['answer']) <= s['tol'] + t['tol']: bad.append(f'{name} {p["id"]}: trap {t["near"]} inside the pass band')

print('\n' + ('ALL NUMBERS VERIFIED' if not bad else 'MISMATCHES:\n' + '\n'.join(bad)))
sys.exit(1 if bad else 0)
