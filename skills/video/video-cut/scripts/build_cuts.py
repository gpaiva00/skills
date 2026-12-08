"""Gera a decupagem: cortes, legendas por palavra e marcas de tempo.

Uso: python3 build_cuts.py FRASES.json PASTA_SAIDA [--pad 0.12] [--maxgap 0.45]
FRASES.json: lista de [inicio, fim, "texto falado corrigido"] em segundos do bruto,
na ordem do vídeo final. Deixe fora as frases erradas e as tomadas repetidas.

Saída em PASTA_SAIDA:
- cuts.ts: KEEP (trechos mantidos do bruto), TOTAL_SEC, CAPTIONS (@remotion/captions),
  AT e END (início e fim de cada frase no vídeo final, por índice).
- decupagem.md: tabela legível com tempo no bruto, tempo final e texto.
"""
import json, os, sys

def arg(name, default):
    return float(sys.argv[sys.argv.index(name) + 1]) if name in sys.argv else default

phrases, outdir = json.load(open(sys.argv[1])), sys.argv[2]
PAD, MAXGAP = arg("--pad", 0.12), arg("--maxgap", 0.45)
os.makedirs(outdir, exist_ok=True)

# trechos mantidos: cada frase com folga; junta frases quando a pausa entre elas é curta
keep = []
for a, b, _ in phrases:
    a0, b0 = max(0, a - PAD), b + PAD
    if keep and a0 - keep[-1][1] < MAXGAP and a0 >= keep[-1][0]:
        keep[-1][1] = max(keep[-1][1], b0)
    else:
        keep.append([a0, b0])

def out(t):
    acc = 0.0
    for a, b in keep:
        if t <= b:
            return acc + max(0.0, t - a)
        acc += b - a
    return acc

# tempo por palavra: divide a frase pelo tamanho de cada palavra
words = []
for a, b, txt in phrases:
    ws = txt.split(); tot = sum(len(w) + 1 for w in ws); t = a
    for w in ws:
        d = (b - a) * (len(w) + 1) / tot
        s0, s1 = round(out(t) * 1000), round(out(t + d) * 1000)
        words.append({"text": (" " if words else "") + w, "startMs": s0, "endMs": s1, "timestampMs": (s0 + s1) // 2, "confidence": None})
        t += d

total = sum(b - a for a, b in keep)
AT = {str(i): round(out(a), 2) for i, (a, b, _) in enumerate(phrases)}
END = {str(i): round(out(b), 2) for i, (a, b, _) in enumerate(phrases)}
ts = [
    "// Gerado por video-cut/build_cuts.py. Não edite à mão: edite FRASES.json e rode de novo.",
    'import type { Caption } from "@remotion/captions";',
    f"export const KEEP: [number, number][] = {json.dumps([[round(a, 2), round(b, 2)] for a, b in keep])};",
    f"export const TOTAL_SEC = {round(total, 2)};",
    f"export const CAPTIONS: Caption[] = {json.dumps(words, ensure_ascii=False)};",
    f"export const AT = {json.dumps(AT)} as Record<string, number>;",
    f"export const END = {json.dumps(END)} as Record<string, number>;",
]
open(f"{outdir}/cuts.ts", "w").write("\n".join(ts) + "\n")

md = ["# Decupagem", "", f"- Trechos mantidos: {len(keep)}", f"- Duração final: {total:.1f} s", "", "| # | Bruto | Final | Fala |", "|---|---|---|---|"]
for i, (a, b, t) in enumerate(phrases):
    md.append(f"| {i} | {a:.2f}–{b:.2f} | {out(a):.2f}–{out(b):.2f} | {t} |")
open(f"{outdir}/decupagem.md", "w").write("\n".join(md) + "\n")
print(f"{len(keep)} trechos, {total:.1f} s -> {outdir}/cuts.ts e decupagem.md")
