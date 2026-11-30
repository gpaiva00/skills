"""Métricas de formatação por condição. Uso: python3 -I score.py LANG"""
import re, glob, sys, os, json, collections, statistics as st
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
lang = sys.argv[1]
sub = sys.argv[2] if len(sys.argv) > 2 else lang
def prose(t): return re.sub(r'```.*?```', '', t, flags=re.S)
def metrics(raw):
    t = prose(raw); lines = t.split('\n')
    bullets = sum(bool(re.match(r'\s*([-*•]|\d+[.)])\s+', l)) for l in lines)
    headers = sum(bool(re.match(r'\s*#{1,6}\s', l)) for l in lines)
    tables = sum(bool(re.match(r'\s*\|', l)) for l in lines)
    bold = len(re.findall(r'\*\*[^*\n]+\*\*', t))
    body = [re.sub(r'^\s*([-*•]|\d+[.)])\s+', '', l) for l in lines if l.strip() and not re.match(r'\s*(\||#)', l)]
    sents = []
    for l in body: sents += [s for s in re.split(r'(?<=[.!?:])\s+', l) if s.split()]
    lens = [len(s.split()) for s in sents]
    if lang == 'pt':
        gerund = len([w for w in re.findall(r'\b\w+(?:ando|endo|indo)\b', t.lower()) if w not in ('quando', 'comando', 'mando', 'sendo')])
        modal = len(re.findall(r'\b(deveria|poderia|seria|teria|talvez|recomenda-se)\b', t.lower()))
        offer = len(re.findall(r'(?i)(se quiser|se você (quiser|me (mostrar|enviar|passar))|cole |posso (também|ajudar|montar|te)|me (mostre|envie|passe)|quer que eu)', t))
    else:
        gerund = len(re.findall(r', \w+ing\b', t))
        modal = len(re.findall(r'\b(should|would|might|could|may)\b', t.lower()))
        offer = len(re.findall(r"(?i)(let me know|if you want|if you'd like|i hope this helps|feel free|happy to help|want me to)", t))
    return dict(palavras=len(raw.split()), frases=len(sents), frases_gt20=sum(l > 20 for l in lens),
                negrito=bold, cabecalho=headers, itens_lista=bullets, linhas_tabela=tables,
                travessao=t.count('—'), gerundio=gerund, modal_vago=modal, oferta_final=offer)
rows = collections.defaultdict(list)
for f in sorted(glob.glob(f'{ROOT}/out/{sub}/*.md')):
    rows[os.path.basename(f).split('__')[0]].append(metrics(open(f).read()))
keys = list(next(iter(rows.values()))[0].keys())
print('cond'.ljust(18) + ''.join(k[:10].rjust(11) for k in keys))
res = {}
for c, ms in rows.items():
    res[c] = {k: round(st.mean(m[k] for m in ms), 2) for k in keys}
    print(c.ljust(18) + ''.join(f'{res[c][k]:11.1f}' for k in keys))
os.makedirs(f'{ROOT}/results', exist_ok=True)
json.dump(res, open(f'{ROOT}/results/{sub}_scores.json', 'w'), indent=1, ensure_ascii=False)
