#!/usr/bin/env python3
"""Gera a apostila de Português (md/docx/pdf) e js/doutrina-pt.js a partir de tools/apostila_pt_dados.py.
Uso: python3 tools/gerar_apostila_pt.py <lista_final.md>   (a lista dá o peso de cada capítulo: nº de questões por assunto)"""
import re, sys, json, os, collections, unicodedata, importlib.util, subprocess
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('d', os.path.join(RAIZ, 'tools', 'apostila_pt_dados.py')); d = importlib.util.module_from_spec(spec); spec.loader.exec_module(d)
def norm(x): return ''.join(c for c in unicodedata.normalize('NFD', x.lower()) if unicodedata.category(c) != 'Mn')
q = re.split(r'(?m)^## QUESTÃO (\d+)\s*$', open(sys.argv[1], encoding='utf-8').read())
cont = collections.Counter(); assuntos = collections.defaultdict(collections.Counter)
for i in range(1, len(q), 2):
    a = re.search(r'\*\*Assunto:\*\* (.*)', q[i + 1]).group(1).split(' - ', 1)[-1]; na = norm(a); ficha = 'geral'
    for rx, k in d.MAPA:
        if re.search(rx, na): ficha = k; break
    cont[ficha] += 1; assuntos[ficha][a] += 1
total = sum(cont.values())
ordem = sorted([k for k in d.FICHAS if k != 'geral'], key=lambda k: -cont[k]) + ['geral']
# ---- js (fichas do pop-up 📖) ----
def plano(t):      # o pop-up mostra texto simples: tira ==, ** e transforma *exemplo* em “exemplo”
    t = re.sub(r'==(.+?)==', r'\1', t); t = re.sub(r'\*\*(.+?)\*\*', r'\1', t); return re.sub(r'\*(.+?)\*', r'“\1”', t)
js = {k: {'titulo': d.FICHAS[k]['titulo'], 'secs': [{'titulo': s['titulo'], 'lei': [plano(x) for x in s['lei']], **({'peg': plano(s['peg'])} if s.get('peg') else {})} for s in d.FICHAS[k]['secs']], 'fontes': d.FICHAS[k]['fontes']} for k in ordem}
mapa = [[rx, k] for rx, k in d.MAPA]
open(os.path.join(RAIZ, 'js', 'doutrina-pt.js'), 'w', encoding='utf-8').write(
 '/* Doutrina de Língua Portuguesa: apostila própria pelos assuntos cobrados na lista (gerada por tools/gerar_apostila_pt.py a partir de tools/apostila_pt_dados.py).\n   Carregado só ao abrir o pop-up (o mapa assunto -> ficha fica em js/teoria.js, bloco PT_BLOCO). */\n'
 'const DOUTRINA_PT = ' + json.dumps(js, ensure_ascii=False, indent=1) + ';\n')
# ---- bloco inline de teoria.js (mapa assunto -> ficha e títulos: precisa existir antes do doutrina-pt.js carregar) ----
bloco = '/* PT_BLOCO:INI (gerado por tools/gerar_apostila_pt.py) */\nconst PT_MAPA = ' + json.dumps(mapa, ensure_ascii=False) + '.map(([r,k])=>[new RegExp(r),k]);\nconst PT_TITULOS = ' + json.dumps({k: d.FICHAS[k]['titulo'] for k in ordem}, ensure_ascii=False) + ';\n/* PT_BLOCO:FIM */'
tj = os.path.join(RAIZ, 'js', 'teoria.js'); tt = open(tj, encoding='utf-8').read()
tt = re.sub(r'/\* PT_BLOCO:INI.*?PT_BLOCO:FIM \*/', lambda _m: bloco, tt, flags=re.S)
open(tj, 'w', encoding='utf-8').write(tt)
# ---- md ----
def m(t): return re.sub(r'==(.+?)==', r'**\1**', t)
L = ['---', 'title: "Língua Portuguesa: apostila pelos assuntos cobrados"', 'subtitle: "IAC · baseada em %d questões da lista Cebraspe/FGV"' % total, 'lang: pt-BR', '---', '',
     '**Como usar.** Os capítulos seguem a **frequência** dos assuntos na lista de questões (do mais cobrado ao menos cobrado). Cada ficha traz a regra, exemplos e as pegadinhas mais comuns. Texto próprio, resumido a partir de material público; pontos em que as gramáticas divergem levam **(conferir)**. Nenhuma frase informa "o que a banca já cobrou" além da contagem da própria lista.', '',
     '## Mapa da apostila', '', '| Capítulo | Questões | % |', '|---|---:|---:|']
n = 0
for k in ordem:
    n += 1; L.append(f'| {n}. {d.FICHAS[k]["titulo"]} | {cont[k]} | {cont[k] * 100 // total}% |')
L += ['', '\\newpage', '']
n = 0
for k in ordem:
    n += 1; f = d.FICHAS[k]
    L += [f'# {n}. {f["titulo"]}', '', f'*Cai em {cont[k]} das {total} questões da lista ({cont[k] * 100 // total}%).*' + (' Assuntos: ' + '; '.join(f'{a} ({c})' for a, c in assuntos[k].most_common(8)) + '.' if k != 'geral' else ''), '']
    for s in f['secs']:
        L += [f'## {s["titulo"]}', '']
        L += [f'- {m(x)}' for x in s['lei']]
        if s.get('peg'): L += ['', f'> **Pegadinha:** {m(s["peg"])}']
        L += ['']
    L += ['**Fontes:** ' + '; '.join((f'[{a}]({b})' if b else a) for a, b in f['fontes']), '', '\\newpage', '']
os.makedirs(os.path.join(RAIZ, 'apostilas', 'portugues'), exist_ok=True)
base = os.path.join(RAIZ, 'apostilas', 'portugues', 'Portugues_apostila')
open(base + '.md', 'w', encoding='utf-8').write('\n'.join(L))
subprocess.run(['pandoc', base + '.md', '-o', base + '.docx'], check=True)
subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', os.path.dirname(base), base + '.docx'], check=True, capture_output=True)
print('capítulos:', len(ordem), '| questões:', total, '|', ', '.join(f'{k} {cont[k]}' for k in ordem))
