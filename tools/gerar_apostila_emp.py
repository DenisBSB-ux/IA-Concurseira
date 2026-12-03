#!/usr/bin/env python3
"""Gera a apostila de Direito Empresarial (edital SEEC-DF 2019) a partir de tools/apostila_emp_dados.py:
  teoria/direito-empresarial/base.json + perfil-seec-2019-afrdf-pre.json, TEORIA_BASE_INDICE,
  apostilas/direito-empresarial/Direito_Empresarial_apostila.pdf (+ .md) e o botão em js/apostilas-dados.js.
Uso: python3 tools/gerar_apostila_emp.py"""
import re, os, json, datetime, unicodedata, importlib.util
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); HOJE = datetime.date.today().isoformat()
spec = importlib.util.spec_from_file_location('d', os.path.join(RAIZ, 'tools', 'apostila_emp_dados.py')); d = importlib.util.module_from_spec(spec); spec.loader.exec_module(d)
def norm(x): return ''.join(c for c in unicodedata.normalize('NFD', x.lower()) if unicodedata.category(c) != 'Mn')
def slug(x): return re.sub(r'[^a-z0-9]+', '-', norm(x)).strip('-')[:48]
def plano(t, manter=False):
    if not manter: t = re.sub(r'==(.+?)==', r'\1', t); t = re.sub(r'\*\*(.+?)\*\*', r'\1', t)
    t = re.sub(r'~~(.+?)~~', r'\1', t) if not manter else t
    return re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)', r'“\1”', t)
MAT = 'Direito Empresarial'; SLUG = 'direito-empresarial'; CONC = 'seec-2019-afrdf-pre'
def refs(spec_):          # 'ficha' ou 'ficha:0,1,3' (índices de seção)
    k, _, sj = spec_.partition(':'); return k, ([int(x) for x in sj.split(',')] if sj else None)
def n_do_item(k):
    for n, t, fs in d.EDITAL:
        if any(refs(f)[0] == k for f in fs): return n
    return 0
# ---- 1) teoria-base + perfil ----
topicos = []; ids = {}
for k, f in d.F.items():
    ids[k] = []
    for j, s in enumerate(f['secs']):
        tid = f'em.{n_do_item(k)}.{slug(s["titulo"])}'; ids[k].append(tid)
        lei = [plano(x, True) for x in s['lei']]
        pal = []
        for x in s['lei']:
            for m_ in re.findall(r'\*\*(.+?)\*\*', x):
                if 3 <= len(m_) <= 40 and m_ not in pal: pal.append(m_)
        t = {'id': tid, 't': s['titulo'], 'resumo': lei[0]}
        if len(lei) > 1: t['pontos'] = lei[1:]
        if s.get('tabelas'): t['tabelas'] = [{'titulo': tb['titulo'], 'cab': tb['cab'], 'linhas': tb['linhas']} for tb in s['tabelas']]
        if s.get('macete'): t['macete'] = plano(s['macete'], True)
        if s.get('peg'): t['pegadinhas'] = plano(s['peg'], True)
        if pal[:8]: t['palavras'] = pal[:8]
        t['origem'] = 'externa'; topicos.append(t)
FONTES = [['Código Civil (Lei 10.406/2002), arts. 966 a 1.195, 421 a 425, 481 a 532, 887 a 926 e 1.361 a 1.368-B (texto consolidado, Senado)', 'https://legis.senado.leg.br/norma/'], ['Lei 6.404/1976, Lei 11.101/2005, Lei 5.474/1968, Lei 7.357/1985, Lei 9.492/1997, Lei 13.966/2019, LC 123/2006 e Lei 8.078/1990 (texto consolidado, Senado)', 'https://legis.senado.leg.br/'], ['Direito Empresarial — apostila do edital SEEC-DF (material da plataforma)', 'apostilas/direito-empresarial/Direito_Empresarial_apostila.pdf']]
VERSAO = 1; pasta = os.path.join(RAIZ, 'teoria', SLUG); os.makedirs(pasta, exist_ok=True)
json.dump({'esquema': 1, 'slug': SLUG, 'materia': MAT, 'versao': VERSAO, 'atualizado': HOJE, 'fontes': FONTES, 'topicos': topicos}, open(os.path.join(pasta, 'base.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ids_de(fs):
    out = []
    for f in fs:
        k, sj = refs(f)
        for j, tid in enumerate(ids[k]):
            if (sj is None or j in sj) and tid not in out: out.append(tid)
    return out
json.dump({'esquema': 1, 'slug': SLUG, 'concursoId': CONC, 'concurso': 'SEEC-DF 2019 — Auditor Fiscal da Receita do Distrito Federal', 'versao': VERSAO, 'atualizado': HOJE, 'referencia': True,
           'padrao': [{'n': str(n), 't': t, 'topicos': ids_de(fs)} for n, t, fs in d.EDITAL]}, open(os.path.join(pasta, f'perfil-{CONC}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
tb = os.path.join(RAIZ, 'js', 'teoria-base.js'); s = open(tb, encoding='utf-8').read()
lin = f"  '{SLUG}': {{ materia: '{MAT}', perfis: ['{CONC}'] }}"
if f"  '{SLUG}':" in s: s = re.sub(rf"  '{SLUG}': \{{[^\n]*\}}", lin, s, count=1)
else: s = s.replace("  'constitucional': {", lin + ",\n  'constitucional': {", 1)
open(tb, 'w', encoding='utf-8').write(s)
# ---- 3) PDF e .md ----
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, PageBreak, Table, TableStyle, KeepTogether
from reportlab.pdfgen import canvas as rl_canvas
FD = '/usr/share/fonts/truetype/dejavu/'
pdfmetrics.registerFont(TTFont('DJ', FD + 'DejaVuSans.ttf')); pdfmetrics.registerFont(TTFont('DJ-B', FD + 'DejaVuSans-Bold.ttf'))
pdfmetrics.registerFontFamily('DJ', normal='DJ', bold='DJ-B', italic='DJ', boldItalic='DJ-B')
INK = colors.HexColor('#1b2430'); AZ = colors.HexColor('#1f4e8c'); CZ = colors.HexColor('#5b6577'); BORDA = colors.HexColor('#c9d3e0'); FUNDO = colors.HexColor('#eef3fa'); PEG = colors.HexColor('#fdf2e3')
def S(n, **k):
    k.setdefault('fontName', 'DJ'); k.setdefault('textColor', INK); return ParagraphStyle(n, **k)
st = {'kick': S('kick', fontSize=8.5, leading=11, textColor=CZ, spaceAfter=26), 'capa': S('capa', fontName='DJ-B', fontSize=26, leading=32, textColor=AZ, spaceAfter=6), 'sub': S('sub', fontSize=13, leading=18, spaceAfter=18),
      'meta': S('meta', fontSize=10, leading=15, textColor=CZ, spaceAfter=4), 'txt': S('txt', fontSize=10, leading=15.5, spaceAfter=5), 'h1': S('h1', fontName='DJ-B', fontSize=17, leading=22, textColor=AZ, spaceAfter=2),
      'sel': S('sel', fontSize=8.5, leading=12, textColor=CZ, spaceAfter=10), 'h2': S('h2', fontName='DJ-B', fontSize=12.5, leading=17, spaceBefore=10, spaceAfter=4), 'sum': S('sum', fontSize=11, leading=19, leftIndent=4),
      'cel': S('cel', fontSize=8.8, leading=12), 'celb': S('celb', fontName='DJ-B', fontSize=8.8, leading=12, textColor=colors.white), 'box': S('box', fontSize=9.6, leading=14.5), 'tt': S('tt', fontName='DJ-B', fontSize=9.5, leading=13, spaceBefore=6, spaceAfter=3)}
def rich(t):
    t = t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    t = re.sub(r'==(.+?)==', r'<b><font backColor="#fff3b0">\1</font></b>', t); t = re.sub(r'~~(.+?)~~', r'<u>\1</u>', t); t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    return re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)', r'“\1”', t)
class Num(rl_canvas.Canvas):
    def __init__(s, *a, **k): rl_canvas.Canvas.__init__(s, *a, **k); s._p = []
    def showPage(s): s._p.append(dict(s.__dict__)); s._startPage()
    def save(s):
        n = len(s._p)
        for p in s._p:
            s.__dict__.update(p); s.setFont('DJ', 8); s.setFillColor(CZ)
            s.drawCentredString(A4[0] / 2, 12 * mm, f'Direito Empresarial — edital SEEC-DF · página {s._pageNumber} de {n}'); rl_canvas.Canvas.showPage(s)
        rl_canvas.Canvas.save(s)
def caixa(rotulo, texto, cor):
    t = Table([[Paragraph(f'<b>{rotulo}</b> {rich(texto)}', st['box'])]], colWidths=[170 * mm])
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), cor), ('BOX', (0, 0), (-1, -1), 0.5, BORDA), ('LEFTPADDING', (0, 0), (-1, -1), 8), ('RIGHTPADDING', (0, 0), (-1, -1), 8), ('TOPPADDING', (0, 0), (-1, -1), 6), ('BOTTOMPADDING', (0, 0), (-1, -1), 6)])); return t
def tabela(tb):
    n = len(tb['cab']); pesos = [1.0] * n
    if n == 3: pesos = [0.9, 1.1, 1.1]
    if n == 2: pesos = [1, 1.6]
    cw = [170 * mm * p / sum(pesos) for p in pesos]
    dados = [[Paragraph(rich(c), st['celb']) for c in tb['cab']]] + [[Paragraph(rich(c), st['cel']) for c in l] for l in tb['linhas']]
    t = Table(dados, colWidths=cw, repeatRows=1)
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), AZ), ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, FUNDO]), ('GRID', (0, 0), (-1, -1), 0.4, BORDA), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                           ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4)])); return t
os.makedirs(os.path.join(RAIZ, 'apostilas', SLUG), exist_ok=True)
pdf = os.path.join(RAIZ, 'apostilas', SLUG, 'Direito_Empresarial_apostila.pdf')
doc = BaseDocTemplate(pdf, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm, title='Direito Empresarial — Apostila do edital SEEC-DF', author='IAC', subject='Direito empresarial')
doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')])])
E = [Spacer(1, 30 * mm), Paragraph('M A T E R I A L &nbsp; D E &nbsp; E S T U D O &nbsp;·&nbsp; D I R E I T O &nbsp; E M P R E S A R I A L', st['kick']), Paragraph('Direito Empresarial', st['capa']),
     Paragraph('Empresário, títulos de crédito, sociedades, contratos mercantis, falência e comércio eletrônico', st['sub']), Paragraph('Organizada pelos itens do edital de Direito Empresarial (SEEC-DF 2019, Auditor Fiscal da Receita do DF).', st['meta']),
     Paragraph(f'Matéria do edital: Direito Empresarial ({len(d.EDITAL)} itens). Conferido em {datetime.date.today().strftime("%d/%m/%Y")}.', st['meta']), Spacer(1, 10 * mm),
     Paragraph('Resumo objetivo, com tabelas de consulta rápida, macetes e as pegadinhas que a banca explora, com base no texto consolidado das leis e nas questões da lista de Direito Empresarial da plataforma.', st['txt']), PageBreak(), Paragraph('Sumário — itens do edital', st['h1']), Spacer(1, 6)]
for n, t, fs in d.EDITAL: E.append(Paragraph(f'{n}. {t}', st['sum']))
E += [Spacer(1, 8), caixa('Como usar.', 'Estude cada item e resolva em seguida as questões do mesmo assunto. O texto segue a lei **consolidada** (Senado); valores e prazos mudam por reforma: **confira o vigente** no Planalto antes da prova.', FUNDO), PageBreak()]
for n, t, fs in d.EDITAL:
    tit = t
    E += [Paragraph(f'{n}. {tit}', st['h1']), Paragraph(f'Assunto {n} do edital', st['sel'])]
    m = 0
    for f in fs:
        k, sj = refs(f)
        for j, s_ in enumerate(d.F[k]['secs']):
            if sj is not None and j not in sj: continue
            m += 1; bl = [Paragraph(s_["titulo"], st['h2'])]
            for jj, x in enumerate(s_['lei']): bl.append(Paragraph(('' if jj == 0 else '•&nbsp; ') + rich(x), st['txt'] if jj == 0 else ParagraphStyle('li', parent=st['txt'], leftIndent=10, firstLineIndent=-8)))
            E += [KeepTogether(bl[:2])] + bl[2:]
            for tb_ in s_.get('tabelas', []): E += [Paragraph(tb_['titulo'], st['tt']), tabela(tb_), Spacer(1, 4)]
            if s_.get('macete'): E += [caixa('Macete.', s_['macete'], colors.HexColor('#e8f5ee')), Spacer(1, 4)]
            if s_.get('peg'): E += [caixa('Pegadinha.', s_['peg'], PEG), Spacer(1, 4)]
    E.append(PageBreak())
E += [Paragraph('Fontes', st['h1']), Spacer(1, 6)] + [Paragraph(f'•&nbsp; {rich(r)} — {u}', st['txt']) for r, u in FONTES[:-1]]
doc.build(E, canvasmaker=Num)
L = ['# Direito Empresarial', '']
for n, t, fs in d.EDITAL:
    L += [f'## {n}. {t}', '']; m = 0
    for f in fs:
        k, sj = refs(f)
        for j, s_ in enumerate(d.F[k]['secs']):
            if sj is not None and j not in sj: continue
            m += 1; L += [f'### {n}.{m} {s_["titulo"]}', ''] + [f'- {plano(x)}' for x in s_['lei']] + ['']
            for tb_ in s_.get('tabelas', []): L += [f'**{tb_["titulo"]}**', '', '| ' + ' | '.join(tb_['cab']) + ' |', '|' + '---|' * len(tb_['cab'])] + ['| ' + ' | '.join(plano(x) for x in l) + ' |' for l in tb_['linhas']] + ['']
            if s_.get('macete'): L += [f'> Macete: {plano(s_["macete"])}', '']
            if s_.get('peg'): L += [f'> Pegadinha: {plano(s_["peg"])}', '']
open(os.path.join(RAIZ, 'apostilas', SLUG, 'Direito_Empresarial_apostila.md'), 'w', encoding='utf-8').write('\n'.join(L))
kb = round(os.path.getsize(pdf) / 1024)
ap = os.path.join(RAIZ, 'js', 'apostilas-dados.js'); a = open(ap, encoding='utf-8').read()
reg = {"m": MAT, "t": "Direito Empresarial — apostila por itens do edital (SEEC-DF)", "id": "", "kb": kb, "url": "apostilas/direito-empresarial/Direito_Empresarial_apostila.pdf", "local": True}
bloco_ap = ' ' + json.dumps(reg, ensure_ascii=False, indent=1).replace('\n', '\n ')
if 'apostilas/direito-empresarial/Direito_Empresarial_apostila.pdf' in a: a = re.sub(r' \{\s*"m": "Direito Empresarial",.*?\n \},?\n', lambda _m: bloco_ap + ',\n', a, count=1, flags=re.S)
else: a = re.sub(r',?\s*\n\];\n', lambda _m: ',\n' + bloco_ap + '\n];\n', a, count=1)
open(ap, 'w', encoding='utf-8').write(a)
print('tópicos:', len(topicos), '| PDF', kb, 'KB')
