#!/usr/bin/env python3
"""Converte o PDF de uma NBC TG/ITG do CFC (www2.cfc.org.br/sisweb/sre/docs/<sigla>.pdf) em js/nbctg<N>-texto.js.
O PDF do CFC é "consolidado com marcas": o texto antigo aparece RISCADO (retângulo fino sobre o meio da letra) e o novo vem repetido; aqui o riscado é descartado,
ficando só a redação vigente. Parágrafos numerados ("12.", "5.6.5.", "B64.", "AG29.", "SP1.5") viram chaves; alíneas "(a)" e continuação ficam no mesmo parágrafo.
Uso: python3 tools/nbc_pdf_para_texto.py <arquivo.pdf> <GLOBAL> <saida.js> "<cabeçalho do arquivo>"  [--ini N]   (N = página onde começa o texto, 1-based; padrão: acha o 1º "Objetivo")"""
import re, sys, json, pdfplumber, logging
logging.getLogger('pdfminer').setLevel(logging.ERROR)
pdf_path, glob_, saida, cab = sys.argv[1:5]
ini = int(sys.argv[sys.argv.index('--ini') + 1]) if '--ini' in sys.argv else None
RUIDO = re.compile(r'^(SAUS|Telefone:|cfc@cfc|www\.cfc|\d{1,3}$|NBC TG \d+.*\(R\d\)\s*$|CPC \d+)', re.I)
def limpa_pagina(p):
    rects = [r for r in p.rects if (r['bottom'] - r['top']) < 1.6 and (r['x1'] - r['x0']) > 1.5]
    def riscado(c):
        if c['object_type'] != 'char': return False
        h = c['bottom'] - c['top']; cx = (c['x0'] + c['x1']) / 2
        for r in rects:
            if r['x0'] - 0.5 <= cx <= r['x1'] + 0.5:
                y = (r['top'] + r['bottom']) / 2
                if c['top'] + h * 0.35 <= y <= c['bottom'] - h * 0.38: return True      # meio da letra = riscado; linha na base = sublinhado
        return False
    return p.filter(lambda o: not riscado(o))
linhas = []
with pdfplumber.open(pdf_path) as pdf:
    for i, p in enumerate(pdf.pages):
        if ini and i + 1 < ini: continue
        p2 = limpa_pagina(p)
        t = p2.crop((0, 40, p.width, p.height - 38)).extract_text(layout=False) or ''
        for l in t.split('\n'):
            l = l.replace('\u00a0', ' ').strip()
            if l and not RUIDO.match(l): linhas.append(l)
NUM = re.compile(r'^((?:[A-Z]{1,3})?\d+(?:\.\d+)*[A-Z]{0,2})\.?\s+(\S.*)$')
d = {}; atual = None; ult_int = 0; ult_pref = ''
def aceita(k):
    """Só vira novo parágrafo se a numeração faz sentido na sequência (evita 'NBC TG 31 – ...' quebrado na margem virar parágrafo 31)."""
    global ult_int, ult_pref
    m = re.fullmatch(r'([A-Z]{0,3})(\d+)((?:\.\d+)*)([A-Z]{0,2})', k)
    if not m: return False
    pref, n, pontos, suf = m.group(1), int(m.group(2)), m.group(3), m.group(4)
    if k in d: return False
    if not pref and not pontos:                        # inteiro simples, com ou sem letra (3A, 80B)
        if suf: return n == ult_int
        if (n == 1) if ult_int == 0 else (ult_int < n <= ult_int + 10): ult_int = n; return True      # a numeração começa em 1 (o sumário não vira parágrafo)
        return False
    if not pref and pontos:                            # 5.6.5 ou 1.2 (estrutura conceitual): capítulo.parágrafo
        return True
    return True                                        # B64, AG29, SP1.5, IN9, A12
NUMSOLO = re.compile(r'^((?:[A-Z]{1,3})?\d+(?:\.\d+)*[A-Z]{0,2})(\.?)\s*$')
for l in linhas:
    m = NUM.match(l); ms = NUMSOLO.match(l)
    # parágrafo inteiro só vale com o ponto depois do número ("7. Esta norma…"); "15 – Combinação de Negócios" no começo de linha é citação quebrada
    if m and (not re.fullmatch(r'\d+[A-Z]{0,2}', m.group(1)) or re.match(r'^\d+[A-Z]{0,2}\.', l)) and aceita(m.group(1)):
        atual = m.group(1); d[atual] = [m.group(2).strip()]
    elif ms and (ms.group(2) == '.' or not re.fullmatch(r'\d+[A-Z]{0,2}', ms.group(1))) and aceita(ms.group(1)):      # número sozinho na linha: o texto vem nas linhas seguintes (ou foi todo riscado = parágrafo eliminado)
        atual = ms.group(1); d[atual] = ['']
    elif atual:
        if re.match(r'^\([a-z]{1,3}\)\s', l) or re.match(r'^\([ivx]+\)\s', l) or l.startswith(('•', '–')): d[atual].append(l)
        elif d[atual]: d[atual][-1] = ((d[atual][-1] + ' ' + l).strip()) if not d[atual][-1].endswith('-') else d[atual][-1][:-1] + l
d = {k: [x for x in v if x] for k, v in d.items()}
d = {k: v for k, v in d.items() if v and (len(' '.join(v)) >= 12 or re.search(r'Eliminad|Revogad', ' '.join(v)))}   # número solto de tabela (ex.: "2.5") não é parágrafo
txt = '/* ' + cab + ' */\nconst ' + glob_ + ' = ' + json.dumps(d, ensure_ascii=False) + ';\n'
open(saida, 'w', encoding='utf-8').write(txt)
ks = list(d); print(len(ks), 'parágrafos;', ks[:8], '...', ks[-5:])
