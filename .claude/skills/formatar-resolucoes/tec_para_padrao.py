#!/usr/bin/env python3
"""Converte o TXT exportado do TEC Concursos para o padrão da plataforma (original.md), SEM alterar o texto.
Uso: python3 tec_para_padrao.py <tec.txt> <saida.md> [--titulo "Banca - Matéria - AAAA-MM-DD"] [--ini N --fim M]
Formato de entrada (um bloco por questão): linha "www.tecconcursos.com.br/questoes/<id>", linha Banca/Cargo, linha Assunto,
"N) ", enunciado em parágrafos, e então "Certo/Errado/Gabarito: X" ou alternativas "a) ..." e "Gabarito: X".
Cabeçalhos repetidos entre páginas ("001 - Matéria", link da lista, "Ordenação: ...") são descartados."""
import re, sys, argparse, collections
ap = argparse.ArgumentParser(); ap.add_argument('entrada'); ap.add_argument('saida'); ap.add_argument('--titulo', default='Lista de questões')
ap.add_argument('--ini', type=int, default=1); ap.add_argument('--fim', type=int, default=10 ** 9)
a = ap.parse_args()
linhas = open(a.entrada, encoding='utf-8').read().replace('\r', '').split('\n')
RUIDO = re.compile(r'^(\d{3} - .+|https://www\.tecconcursos\.com\.br/s/\S+|Ordenação: .*)$')
blocos, atual = [], None
for ln in linhas:
    if re.match(r'^www\.tecconcursos\.com\.br/questoes/\d+\s*$', ln):
        atual = []; blocos.append(atual); continue
    if atual is None or RUIDO.match(ln.strip()): continue
    atual.append(ln.rstrip())
out = ['# ' + a.titulo, '']; problemas = []; n_ok = 0; vistos = set(); avisos_num = []
for b in blocos:
    b = [x for x in b]
    while b and not b[0].strip(): b.pop(0)
    if len(b) < 4: problemas.append('bloco curto'); continue
    banca, assunto = b[0].strip(), b[1].strip()
    m = re.match(r'^(\d+)\)\s*$', b[2].strip())
    if not m: problemas.append(f'sem número: {b[2][:40]}'); continue
    num_tec = int(m.group(1)); corpo = b[3:]
    num = len(vistos) + 1       # numeração sequencial pela ordem do arquivo (o TEC às vezes repete ou pula números)
    if num_tec != num: avisos_num.append((num, num_tec))
    if not (a.ini <= num <= a.fim): continue
    vistos.add(num)
    gi = max((i for i, x in enumerate(corpo) if re.match(r'^Gabarito:\s*\S+\s*$', x.strip())), default=None)
    if gi is None: problemas.append(f'#{num} sem Gabarito'); continue
    gab = re.match(r'^Gabarito:\s*(\S+)', corpo[gi].strip()).group(1)
    corpo = corpo[:gi]
    alts = []; enun_l = []; i0 = None
    for i, x in enumerate(corpo):
        if re.match(r'^[a-eA-E]\)\s+\S', x.strip()): i0 = i; break
    if i0 is not None:
        enun_l = corpo[:i0]
        for x in corpo[i0:]:
            mm = re.match(r'^([a-eA-E])\)\s+(.*)$', x.strip())
            if mm: alts.append([mm.group(1).upper(), mm.group(2).strip()])
            elif x.strip() and alts: alts[-1][1] += ' ' + x.strip()
    else:
        enun_l = list(corpo)
        while enun_l and enun_l[-1].strip() in ('', 'Certo', 'Errado'):
            if enun_l[-1].strip() in ('Certo', 'Errado') and len(enun_l) >= 1: enun_l.pop()
            else: enun_l.pop()
    paras = []; cur = []
    for x in enun_l:
        if x.strip(): cur.append(x.strip())
        elif cur: paras.append(' '.join(cur)); cur = []
    if cur: paras.append(' '.join(cur))
    enun = '\n\n'.join(paras).strip()
    if not enun: problemas.append(f'#{num} enunciado vazio'); continue
    if i0 is not None and len(alts) < 4: problemas.append(f'#{num} só {len(alts)} alternativas')
    if i0 is None and gab not in ('Certo', 'Errado'): problemas.append(f'#{num} gabarito {gab} sem alternativas')
    out += [f'## QUESTÃO {num}', '', f'**Banca/Cargo:** {banca}', f'**Assunto:** {assunto}', '', '### Enunciado', '', enun, '']
    if alts: out += ['### Alternativas', ''] + [f'- **{L})** {t}' for L, t in alts] + ['']
    out += [f'**Gabarito:** {gab}', '', '### Resolução', '', '', '---', '']
    n_ok += 1
open(a.saida, 'w', encoding='utf-8').write('\n'.join(out))
if avisos_num: print(f'AVISO: numeração do TEC difere da sequência em {len(avisos_num)} questões (primeira: posição {avisos_num[0][0]} veio como {avisos_num[0][1]}); usei a sequência.')
print(f'{n_ok} questões gravadas em {a.saida}' + (f'; PROBLEMAS ({len(problemas)}): {problemas[:12]}' if problemas else ''))
