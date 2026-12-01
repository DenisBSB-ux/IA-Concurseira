#!/usr/bin/env python3
"""Reescreve SÓ o bloco ⚠️ ERROS de questões de múltipla escolha apontadas por verificar_erros.py (cláusulas repetidas entre letras ou iguais ao 📌).
Uso: python3 erros_reparo.py <lista.md> <saida.md> [--lote 8] [--modelo sonnet]   (pega sozinho as questões com problema)
Cada chamada é isolada (sem ferramentas, sem contexto do projeto). Valida com a mesma regra do verificar_erros.py e tenta de novo 1 vez."""
import re, sys, json, os, subprocess, tempfile, argparse, unicodedata
ap = argparse.ArgumentParser(); ap.add_argument('entrada'); ap.add_argument('saida'); ap.add_argument('--lote', type=int, default=8); ap.add_argument('--modelo', default='sonnet')
a = ap.parse_args()
def toks(t):
    t = unicodedata.normalize('NFD', t.lower()); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn'); return {w for w in re.findall(r'[a-z0-9]{4,}', t)}
def jac(x, y): return len(x & y) / max(1, min(len(x), len(y)))
def igual(x, y): return len(x & y) / max(1, len(x | y))
def problemas(b):
    m = re.search(r'(?m)^⚠️ ERROS\n((?:- .*\n?)+)', b)
    if not m: return []
    pi = re.search(r'(?m)^📌 (.*)$', b); P = toks(pi.group(1)) if pi else set(); cl = []; out = []
    for l in m.group(1).strip().split('\n'):
        mm = re.match(r'^- Letra ([A-E]): (Errada|Certa); (.+)$', l)
        if not mm: out.append('linha fora do formato "Letra X: Errada; motivo": ' + l[:60]); cl.append([]); continue
        cl.append([c.strip() for c in mm.group(3).split(';') if c.strip()])
    for i, x in enumerate(cl):
        for c in x:
            tc = toks(c)
            if len(tc) < 3: continue
            if any(igual(tc, toks(c2)) >= 0.75 for j, z in enumerate(cl) if j != i for c2 in z): out.append('informação repetida entre letras: ' + c[:70])
            if P and jac(tc, P) >= 0.8: out.append('repete o 📌: ' + c[:70]); break
    if re.search(r'\b[Aa]rts?\.|§|\b[Ii]nciso|\b[Aa]l[ií]nea', m.group(1)): out.append('cita artigo/§/inciso')
    if re.search(r'Letra [A-E]\)', m.group(1)): out.append('há ")" depois da letra')
    return out
txt = open(a.entrada, encoding='utf-8').read()
partes = re.split(r'(?m)^(## QUESTÃO \d+\s*)$', txt)
cab = partes[0]; blocos = [[partes[i], partes[i + 1]] for i in range(1, len(partes), 2)]
alvo = [i for i, (h, b) in enumerate(blocos) if problemas(b)]
print(f'{len(alvo)} questões com problema de ERROS em {len(blocos)}')
SIS = """Você reescreve APENAS o bloco de erros de questões de múltipla escolha. Responda SOMENTE com um JSON: {"<n>": {"A": "Errada; motivo.", ...}, ...}.
Regras: uma linha por alternativa que NÃO é o gabarito, com a letra que veio na lista. Formato 'Errada; <motivo>.' (ou 'Certa; <motivo>.' só quando a questão pede a INCORRETA e a letra é verdadeira).
Cada motivo é ESPECÍFICO daquela alternativa (o elemento que a torna errada) e se entende sozinho, em até 25 palavras. NÃO copie nem parafraseie a 📌. NÃO repita a mesma cláusula, nem ideia quase igual, em duas letras: se duas alternativas erram pelo mesmo motivo de fundo, descreva o que cada uma tem de DIFERENTE (por exemplo, qual assertiva ela inclui ou omite e por quê). NÃO reescreva a alternativa. Sem número de artigo, § ou inciso. Nunca escreva ')' logo depois da letra. Use só fatos que decorrem do enunciado, das alternativas e da 📌."""
def chamar(prompt):
    cmd = ['claude', '-p', '--model', a.modelo, '--output-format', 'json', '--tools', '', '--system-prompt', SIS, '--no-session-persistence', '--disable-slash-commands']
    r = subprocess.run(cmd, input=prompt, capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='er_'), timeout=900, env=dict(os.environ, MAX_THINKING_TOKENS='0'))
    if r.returncode: raise RuntimeError((r.stderr or r.stdout)[:300])
    j = json.loads(r.stdout)
    if j.get('is_error'): raise RuntimeError(str(j.get('result'))[:300])
    u = j.get('usage', {}); tot = sum(u.get(k, 0) for k in ('input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens', 'output_tokens'))
    m = re.search(r'\{.*\}', j['result'], re.S)
    return json.loads(m.group(0)), tot
def enun_alts(b):
    e = re.search(r'### Enunciado\n\n(.*?)(?=\n### Alternativas)', b, re.S); al = re.search(r'### Alternativas\n\n(.*?)\n\n\*\*Gabarito', b, re.S)
    return (e.group(1) if e else ''), (al.group(1) if al else ''), (re.search(r'\*\*Gabarito:\*\* (\S+)', b) or [0, '?'])[1]
def monta(i, extra=''):
    h, b = blocos[i]; n = re.search(r'\d+', h).group(0); e, al, g = enun_alts(b)
    pi = re.search(r'(?m)^📌 (.*)$', b); er = re.search(r'(?m)^⚠️ ERROS\n((?:- .*\n?)+)', b)
    letras = re.findall(r'(?m)^- Letra ([A-E]):', er.group(1))
    return f'#{n} | GABARITO={g} | LETRAS A ESCREVER: {",".join(letras)}\nENUNCIADO:\n{e[-2500:]}\nALTERNATIVAS:\n{al}\n📌: {pi.group(1) if pi else ""}\nERROS ATUAIS (com problema):\n{er.group(1).strip()}{extra}\n'
total = 0; falhas = []
for k in range(0, len(alvo), a.lote):
    grupo = alvo[k:k + a.lote]; pend = list(grupo); extras = {}
    for tent in range(2):
        if not pend: break
        prompt = 'Reescreva o bloco de erros de cada questão abaixo.\n\n' + '\n---\n'.join(monta(i, extras.get(i, '')) for i in pend)
        try: res, tok = chamar(prompt); total += tok
        except Exception as ex: print('  falha na chamada:', str(ex)[:150]); continue
        ainda = []
        for i in pend:
            h, b = blocos[i]; n = re.search(r'\d+', h).group(0); novo = res.get(n)
            er = re.search(r'(?m)^⚠️ ERROS\n((?:- .*\n?)+)', b); letras = re.findall(r'(?m)^- Letra ([A-E]):', er.group(1))
            if not isinstance(novo, dict) or any(l not in novo for l in letras): ainda.append(i); continue
            linhas = ''.join(f'- Letra {l}: {str(novo[l]).strip()}\n' for l in letras)
            b2 = b[:er.start(1)] + linhas + b[er.end(1):]
            pr = problemas(b2)
            if pr: ainda.append(i); extras[i] = '\nPROBLEMAS DA TENTATIVA ANTERIOR (corrija): ' + ' | '.join(pr); continue
            blocos[i][1] = b2
        pend = ainda
    falhas += pend
    print(f'  lote {k // a.lote + 1}: {len(grupo) - len(pend)}/{len(grupo)} reescritas; tokens acumulados {total}')
open(a.saida, 'w', encoding='utf-8').write(cab + ''.join(h + b for h, b in blocos))
print(f'FIM: {len(alvo) - len(falhas)} reparadas, {len(falhas)} ainda com problema: {[re.search(chr(92) + "d+", blocos[i][0]).group(0) for i in falhas]}; tokens {total}')
