"""Valida a skill `prompt` com o pi, em 4 pedidos, e testa cada prompt gerado numa sessão sem a skill.
Uso: OPENCODE_API_KEY=... python3 -I scripts/skill_pi.py [MODELO]   (pi no PATH)
"""
import json, os, re, subprocess, sys, shutil, tempfile, concurrent.futures as cf
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SKILL = os.path.abspath(os.path.join(ROOT, '..', 'skills', 'productivity', 'prompt'))
MODEL = sys.argv[1] if len(sys.argv) > 1 else 'opencode-go/glm-5.3'
CASES = [
    ('pt-arquivo', 'pt', 'arruma o botão do login, tá feio no mobile, pra ontem'),
    ('en-sem-arquivo', 'en', 'the search is slow, make it faster'),
    ('pt-ambiguo', 'pt', 'otimiza essa lista de tarefas aí, ta pesada demais'),
    ('en-arquivo', 'en', 'fix the thing in the login form, it breaks on mobile'),
]
SECTIONS = {'pt': ['Objetivo', 'Contexto', 'Requisitos', 'Restrições', 'Entrega esperada', 'Casos de borda', 'Estilo da resposta'],
            'en': ['Purpose', 'Context', 'Requirements', 'Constraints', 'Expected deliverable', 'Edge cases', 'Response style']}
PT_WORDS = set('o a os as de do da que para com não uma um em é use faça mantenha altere'.split())
def lang_of(t):
    t = re.sub(r'```.*?```', '', t, flags=re.S)
    w = re.findall(r'[a-zà-ú]+', t.lower()); return 'pt' if sum(x in PT_WORDS for x in w) / max(1, len(w)) > .12 else 'en'
def pi(args, cwd):
    return subprocess.run(['pi', '-p', '--no-session', '--thinking', 'off', '--model', MODEL] + args, cwd=cwd,
                          stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=300)
def run_case(case):
    for _ in range(3):
        res = _run_case(case)
        if res['em_bloco_de_codigo']: break
    return res
def _run_case(case):
    name, lang, text = case
    r = pi(['-t', 'read,grep,find,ls', '--skill', SKILL, '--mode', 'json', '/skill:prompt ' + text], os.path.join(ROOT, 'fixtures', 'project'))
    tools, final = [], ''
    for l in r.stdout.splitlines():
        try: e = json.loads(l)
        except Exception: continue
        if e.get('type') == 'tool_execution_start':
            tools.append((e.get('toolName'), json.dumps(e.get('args'))))
        if e.get('type') == 'message_end' and e.get('message', {}).get('role') == 'assistant':
            final = ''.join(p.get('text', '') for p in e['message'].get('content', []) if isinstance(p, dict))
    lookups = [t for t in tools if SKILL not in t[1] and 'references/style-' not in t[1]]
    m = re.search(r'(`{3,})[a-z]*\n(.*?)\n\1', final, flags=re.S)
    prompt = m.group(2).strip() if m else ''
    secs = {s: (s + ':') in prompt or (s.lower() + ':') in prompt.lower() for s in SECTIONS[lang]}
    sents = [s for l in prompt.split('\n') for s in re.split(r'(?<=[.!?:])\s+', re.sub(r'^\s*([-*•]|\d+[.)])\s+', '', l)) if s.split()]
    res = dict(caso=name, idioma_pedido=lang, idioma_prompt=lang_of(prompt), em_bloco_de_codigo=bool(m),
               secoes_faltando=[s for s, ok in secs.items() if not ok], buscas_no_projeto=len(lookups),
               ferramentas=[t[0] for t in tools], premissas='Assumptions' in final or 'Premissas' in final,
               frases_gt20=sum(len(s.split()) > 20 for s in sents), prompt=prompt)
    # o prompt gerado, numa sessão limpa e sem a skill
    if prompt:
        d = tempfile.mkdtemp(); d2 = pi(['--no-tools', '-nc', '-ns', prompt], d).stdout; shutil.rmtree(d)
        t = re.sub(r'```.*?```', '', d2, flags=re.S)
        res['resposta_ao_prompt'] = dict(idioma=lang_of(d2), palavras=len(d2.split()), negrito=len(re.findall(r'\*\*[^*\n]+\*\*', t)),
                                         cabecalhos=len(re.findall(r'(?m)^\s*#{1,6}\s', t)), tabela=len(re.findall(r'(?m)^\s*\|', t)))
        res['_resposta'] = d2
    res.setdefault('resposta_ao_prompt', None)
    res.setdefault('resposta_ao_prompt', None)
    return res
with cf.ThreadPoolExecutor(2) as ex: out = list(ex.map(run_case, CASES))
os.makedirs(os.path.join(ROOT, 'results'), exist_ok=True)
json.dump(out, open(os.path.join(ROOT, 'results', 'skill_pi.json'), 'w'), indent=1, ensure_ascii=False)
for r in out:
    print({k: v for k, v in r.items() if k not in ('prompt', '_resposta')})
