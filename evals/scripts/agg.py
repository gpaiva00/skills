"""Agrega o juiz cego. Uso: python3 -I agg.py LANG"""
import json, glob, re, os, sys, collections, statistics as st
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
lang = sys.argv[1]
sub = sys.argv[2] if len(sys.argv) > 2 else lang
agg = collections.defaultdict(collections.Counter); sc = collections.defaultdict(lambda: collections.defaultdict(list)); bad = 0
for f in sorted(glob.glob(f'{ROOT}/out/{sub}/judge/*.json')):
    x, p, o = os.path.basename(f)[:-5].split('__'); o = o[1]
    m = re.search(r'\{.*\}', open(f).read(), flags=re.S)
    try: d = json.loads(m.group(0))
    except Exception: bad += 1; continue
    w = d['vencedora']; agg[x]['empate' if w == 'empate' else ('base' if w == o else 'variante')] += 1
    a = '1' if o == '1' else '2'; b = '2' if o == '1' else '1'
    for k in ('correcao', 'clareza'):
        sc[x][k + '_base'].append(d[k + '_' + a]); sc[x][k + '_var'].append(d[k + '_' + b])
print('julgamentos inválidos:', bad)
out = {}
for x in agg:
    out[x] = dict(vitorias=dict(agg[x]), medias={k: round(st.mean(v), 2) for k, v in sc[x].items()})
    print(x.ljust(18), out[x])
json.dump(out, open(f'{ROOT}/results/{sub}_judge.json', 'w'), indent=1, ensure_ascii=False)
