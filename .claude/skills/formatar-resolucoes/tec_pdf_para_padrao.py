#!/usr/bin/env python3
"""Converte o PDF (ou o texto do pdftotext -layout) exportado do TEC Concursos para o padrão da plataforma (original.md), SEM alterar o texto.
Uso: python3 tec_pdf_para_padrao.py <lista.pdf|lista.txt> <saida.md> [--titulo "Banca - Matéria - AAAA-MM-DD"]
Formato do PDF do TEC: um bloco por questão ("www.tecconcursos.com.br/questoes/<id>", Banca/Cargo, Assunto, "N) enunciado", alternativas "a) …" ou
Certo/Errado) e, no fim, a tabela "Gabarito" (775) E  776) B  782) Certo …). Mantém o Assunto do TEC (a organização pelo edital é feita depois por rotear_por_edital.js)."""
import re, sys, subprocess, argparse, collections
ap = argparse.ArgumentParser(); ap.add_argument('entrada'); ap.add_argument('saida'); ap.add_argument('--titulo', default='')
a = ap.parse_args()
if a.entrada.lower().endswith('.pdf'): Q = subprocess.run(['pdftotext', '-layout', a.entrada, '-'], capture_output=True, text=True).stdout
else: Q = open(a.entrada, encoding='utf-8').read()
Q = Q.replace('\f', '\n')
if '\nGabarito' not in Q: sys.exit('sem a tabela "Gabarito" no fim: use tec_para_padrao.py (TXT com "Gabarito:" por questão)')
i = Q.rindex('\nGabarito'); gab = {}
for n, g in re.findall(r'(\d+)\)\s+(Certo|Errado|[A-E])\b', Q[i:]): gab[int(n)] = g
Q = Q[:i]
blocos = re.split(r'(?m)^\s*www\.tecconcursos\.com\.br/questoes/\d+\s*$', Q)[1:]
qs = []; problemas = []
for b in blocos:
    L = [x.rstrip() for x in b.strip('\n').split('\n')]
    ne = [k for k, x in enumerate(L) if x.strip()]
    if len(ne) < 3: problemas.append('bloco curto'); continue
    banca, assunto = L[ne[0]].strip(), L[ne[1]].strip(); corpo = L[ne[1] + 1:]
    while corpo and not corpo[0].strip(): corpo.pop(0)
    m = re.match(r'^\s*(\d+)\)\s*(.*)$', corpo[0])
    if not m: problemas.append('sem número: ' + corpo[0][:40]); continue
    num = int(m.group(1)); corpo[0] = m.group(2)
    enun, alts, modo = [], [], 'enun'
    for x in corpo:
        s = x.strip()
        if re.match(r'^[a-e]\)\s', s) and (x.startswith('     ') or modo == 'alts'): modo = 'alts'; alts.append([s[0].upper(), s[2:].strip()]); continue
        if s in ('Certo', 'Errado'): modo = 'ce'; continue
        if modo == 'alts' and s and alts: alts[-1][1] += ' ' + s; continue
        if modo == 'enun': enun.append(s)
    paras, cur = [], []
    for s in enun:
        if s: cur.append(s)
        elif cur: paras.append(' '.join(cur)); cur = []
    if cur: paras.append(' '.join(cur))
    if num not in gab: problemas.append(f'#{num} sem gabarito'); continue
    qs.append(dict(num=num, banca=banca, assunto=assunto, enun='\n\n'.join(paras), alts=alts, gab=gab[num]))
if not a.titulo:
    b0 = collections.Counter(q['banca'].split(' - ')[0].split(' (')[0] for q in qs).most_common(1)[0][0]; a.titulo = f'{b0} - Lista - AAAA-MM-DD'
out = ['# ' + a.titulo, '']
for i, q in enumerate(qs, 1):
    out += [f'## QUESTÃO {i}', '', f'**Banca/Cargo:** {q["banca"]}', f'**Assunto:** {q["assunto"]}', '', '### Enunciado', '', q['enun'], '']
    if q['alts']: out += ['### Alternativas', ''] + [f'- **{L})** {t}' for L, t in q['alts']] + ['']
    out += [f'**Gabarito:** {q["gab"]}', '', '### Resolução', '', '', '---', '']
open(a.saida, 'w', encoding='utf-8').write('\n'.join(out))
print(f'{len(qs)} questões gravadas em {a.saida}; gabaritos na tabela: {len(gab)}' + (f'; PROBLEMAS ({len(problemas)}): {problemas[:8]}' if problemas else ''))
