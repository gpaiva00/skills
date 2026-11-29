"""Conta o que o leitor vê em um texto. Uso: pbpaste | python3 -I evals/scripts/count.py
Cole a resposta do agente no stdin (macOS: pbpaste; Linux: xclip -o)."""
import re, sys
raw = sys.stdin.read()
t = re.sub(r'```.*?```', '', raw, flags=re.S); L = t.split('\n')
body = [re.sub(r'^\s*([-*•]|\d+[.)])\s+', '', l) for l in L if l.strip() and not re.match(r'\s*(\||#)', l)]
sents = [s for l in body for s in re.split(r'(?<=[.!?:])\s+', l) if s.split()]
print(f"palavras={len(raw.split())}  frases={len(sents)}  frases>20={sum(len(s.split())>20 for s in sents)}  "
      f"negrito={len(re.findall(r'\*\*[^*\n]+\*\*', t))}  cabecalhos={sum(bool(re.match(r'\s*#{1,6}\s', l)) for l in L)}  "
      f"itens_lista={sum(bool(re.match(r'\s*([-*•]|\d+[.)])\s+', l)) for l in L)}  linhas_tabela={sum(bool(re.match(r'\s*\|', l)) for l in L)}  "
      f"travessao={t.count('—')}")
