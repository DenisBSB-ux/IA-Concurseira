#!/usr/bin/env python3
"""Converte um PDF de apostila (impresso do navegador) em blocos editáveis: títulos, parágrafos, destaques e tabelas.
Usado por tools/gerar_apostila_trib.py (modo civ) para que o Anexo seja texto editável, não páginas de PDF.
Blocos: ('h', nível, texto) | ('p', texto) | ('q', texto) | ('t', [linhas de células]).
Limpezas: remove cabeçalho/rodapé do navegador e marcas de citação ("[cite: 2]"); não muda o conteúdo."""
import re, logging
import pdfplumber
logging.getLogger('pdfminer').setLevel(logging.ERROR)

CAB = [re.compile(r'^\d{1,2}/\d{1,2}/\d{2,4},? \d{1,2}:\d{2}(\s?[AP]M)?$'), re.compile(r'^Apostila\s+[—-]\s+.*$'), re.compile(r'^Página \d+$'), re.compile(r'^(about:blank|https?://\S+)\s*\d*/?\d*$'),
       re.compile(r'^\d+/\d+$')]
CITE = re.compile(r'\s*\[cite(?:_start)?(?::\s*[\d,\s]*\]?)?\]?')
# a quebra de linha da marca ("[cite:\n2]") é resolvida antes (juntando as linhas); aqui só sobras
INICIO = re.compile(r'^(BLOCO\b|PARTE\b|SEÇÃO\b|SECAO\b|Tabela \d|Art\. ?\d|Arts\. ?\d|§ ?\d|Parágrafo único|[IVXL]+\s?[-–.)]\s|\d+\)\s|\d+\.\s|[•●▪◦]\s?|[-–]\s|[a-z]\)\s|'
                    r'Banca/Ano:|Pergunta:|Gabarito:|Justificativa:|Resumo\b|Checklist|Quadro\b|Obs\.?:|Atenção:|Súmula|Enunciado|Tese\b|\(CEBRASPE|\(FGV|\(CESPE)')
EMOJI = re.compile('[\U0001F000-\U0001FAFF☀-➿️⭐⬆✅❌]+')
DEST = re.compile(r'^(🎯|⚠|📌|🔑|💡|⚖|🪤|✅|❌|📖|📝|🧠|⭐|★)')


def _limpa_linha(l):
    l = l.replace(' ', ' ').strip()
    return l


def _eh_cab(l):
    return any(r.match(l) for r in CAB)


def _tabela(rows):
    """remove colunas/linhas vazias e linhas de estouro (valores None) de uma tabela extraída."""
    rows = [[(c or '').replace('\n', ' ').strip() for c in r] for r in rows]
    ncol = max((len(r) for r in rows), default=0)
    rows = [r + [''] * (ncol - len(r)) for r in rows]
    real = [j for j, c in enumerate(rows[0]) if c] or list(range(ncol))      # colunas "de verdade" = as do cabeçalho; células soltas (mescladas) vão para a coluna real à esquerda
    novas = []
    for r in rows:
        n = [''] * len(real)
        for j, c in enumerate(r):
            if not c: continue
            k = max([i for i, rj in enumerate(real) if rj <= j] or [0]); n[k] = (n[k] + ' ' + c).strip()
        novas.append(n)
    rows = novas
    out = []
    for r in rows:
        if not any(r): continue
        frag = (not r[0]) or (len(r[0]) <= 8 and r[0][:1].islower())      # linha de estouro: continua a anterior (célula vazia ou fragmento no início)
        if out and frag:
            prev = out[-1]
            for j, c in enumerate(r):
                if not c: continue
                if c in prev[j] or prev[j].startswith(c.rstrip(' ,.')): continue      # repetição do que já está na linha anterior
                prev[j] = (prev[j] + ' ' + c).strip()
            continue
        out.append(list(r))
    # colunas duplicadas lado a lado (célula mesclada): junta
    if out:
        w = len(out[0]); j = 0
        while j < w - 1:
            if all((r[j] == r[j + 1]) or not r[j + 1] or not r[j] for r in out) and any(r[j] and r[j + 1] for r in out) is False:
                for r in out: r[j] = r[j] or r[j + 1]; del r[j + 1]
                w -= 1
            else: j += 1
    return [r for r in out if any(r)]


def _pagina(pg):
    """lista de itens ('l', linha) e ('t', linhas) na ordem de leitura."""
    W, H = pg.width, pg.height
    tbs = []
    for t in pg.find_tables():
        x0, y0, x1, y1 = t.bbox
        if (y1 - y0) > 0.75 * H: continue                       # moldura de layout da página inteira
        rows = t.extract()
        if len(rows) < 2 or max(len(r) for r in rows) < 2: continue
        tbs.append((max(y0, 0), min(y1, H), rows))
    tbs.sort()
    # descarta tabelas aninhadas/sobrepostas
    lim = []
    for y0, y1, rows in tbs:
        if lim and y0 < lim[-1][1] - 2: continue
        lim.append((y0, y1, rows))
    itens = []; y = 0
    def texto(a, b):
        if b - a < 3: return
        try: txt = pg.crop((0, max(a, 0), W, min(b, H))).extract_text() or ''
        except Exception: txt = ''
        for l in txt.split('\n'): itens.append(('l', l))
    for y0, y1, rows in lim:
        texto(y, y0); itens.append(('t', _tabela(rows))); y = y1
    texto(y, H)
    return itens


def _blocos(itens):
    out = []; atual = []

    def fecha():
        nonlocal atual
        if atual:
            txt = ' '.join(atual).strip(); txt = re.sub(r'\s+', ' ', txt)
            if txt: out.append(('p', txt))
            atual = []
    prev_len = 0; adj_h = False
    for tp, v in itens:
        if tp == 't':
            fecha()
            if v: out.append(('t', v))
            prev_len = 0; adj_h = False; continue
        l = _limpa_linha(v)
        if not l or _eh_cab(l): continue
        # marca de citação quebrada em duas linhas: "[cite:" + "2]"
        if atual and re.search(r'\[cite(_start)?:?\s*$', atual[-1]): atual[-1] = atual[-1] + ' ' + l; prev_len = len(l); continue
        novo = bool(INICIO.match(l)) or bool(DEST.match(l)) or bool(EMOJI.match(l))
        titulo = (l.isupper() and len(l) > 6 and (not l.endswith(('.', ';', ',')) or bool(re.search(r'\(ARTS?\.$', l)))) or bool(re.match(r'^(BLOCO|PARTE|SEÇÃO)\b', l))
        if titulo and (not atual or prev_len < 85 or novo):
            fecha()
            if out and out[-1][0] == 'h' and adj_h and len(out[-1][2]) >= 40 and not re.match(r'^(BLOCO|PARTE|SEÇÃO)\b', l):      # título quebrado em duas linhas
                out[-1] = ('h', out[-1][1], out[-1][2] + ' ' + l)
            else: out.append(('h', 2 if re.match(r'^(BLOCO|SEÇÃO)\b', l) else 3, l))
            prev_len = 0; adj_h = True; continue
        adj_h = False
        if atual and (novo or prev_len < 80): fecha()
        atual.append(l); prev_len = len(l)
    fecha()
    # pós-processamento: remove marcas de citação, vira destaque (q) e título de artigo (h4)
    res = []
    for b in out:
        if b[0] == 'p':
            t = CITE.sub('', b[1]).strip(); t = re.sub(r'\s+([.,;:)])', r'\1', t)
            if not t: continue
            if DEST.match(t): res.append(('q', t))
            elif re.match(r'^(Art\. ?\d+[ºo°]?[A-Z-]*\.?|Arts\. [\d\s,ºo° e aA-]+)(\s*\([^)]*\))?\.?$', t) and len(t) < 90: res.append(('h', 4, t))
            elif re.match(r'^(Pergunta|Gabarito|Justificativa|Banca/Ano):', t): res.append(('q', t))
            else: res.append(('p', t))
        elif b[0] == 't':
            res.append(('t', [[CITE.sub('', c).strip() for c in r] for r in b[1]]))
        else: res.append(b)
    return res


def pdf_para_blocos(path):
    itens = []
    with pdfplumber.open(path) as pdf:
        for pg in pdf.pages: itens += _pagina(pg)
    return _blocos(itens)


def blocos_para_md(blocos, base=1):
    L = []
    for b in blocos:
        if b[0] == 'h' and b[1] >= 4: L += ['**' + b[2] + '**', '']
        elif b[0] == 'h': L += ['', '#' * min(4, b[1] + base) + ' ' + b[2], '']
        elif b[0] == 'q': L += ['> ' + b[1], '']
        elif b[0] == 'p': L += [b[1], '']
        elif b[0] == 't':
            rows = b[1]; n = len(rows[0]); L.append('| ' + ' | '.join(c.replace('|', '/') for c in rows[0]) + ' |'); L.append('|' + '---|' * n)
            for r in rows[1:]: L.append('| ' + ' | '.join(c.replace('|', '/') for c in r + [''] * (n - len(r))) + ' |')
            L.append('')
    return '\n'.join(L)


if __name__ == '__main__':
    import sys
    print(blocos_para_md(pdf_para_blocos(sys.argv[1])))
