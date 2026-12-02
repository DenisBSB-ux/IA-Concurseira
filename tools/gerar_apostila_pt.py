#!/usr/bin/env python3
"""Gera, a partir de tools/apostila_pt_dados.py, tudo da apostila de Português no PADRÃO das demais matérias:
  teoria/portugues/base.json + perfil-<concurso>.json   (teoria-base única + perfil por edital; ver teoria/LEIAME.md)
  js/doutrina-pt.js e o bloco PT_BLOCO de js/teoria.js   (pop-up 📖 por assunto da questão)
  apostilas/portugues/Portugues_apostila.pdf (+ .md)     (capítulos = itens do edital, como a apostila de Redes)
Uso: python3 tools/gerar_apostila_pt.py <lista_final.md>   (a lista dá a frequência dos assuntos)"""
import re, sys, json, os, collections, unicodedata, importlib.util, datetime
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('d', os.path.join(RAIZ, 'tools', 'apostila_pt_dados.py')); d = importlib.util.module_from_spec(spec); spec.loader.exec_module(d)
def norm(x): return ''.join(c for c in unicodedata.normalize('NFD', x.lower()) if unicodedata.category(c) != 'Mn')
def slug(x): return re.sub(r'[^a-z0-9]+', '-', norm(x)).strip('-')[:48]
HOJE = datetime.date.today().isoformat()

# ---- frequência dos assuntos na lista ----
q = re.split(r'(?m)^## QUESTÃO (\d+)\s*$', open(sys.argv[1], encoding='utf-8').read())
cont = collections.Counter(); assuntos = collections.defaultdict(collections.Counter)
for i in range(1, len(q), 2):
    a = re.search(r'\*\*Assunto:\*\* (.*)', q[i + 1]).group(1).split(' - ', 1)[-1]; na = norm(a); ficha = 'geral'
    for rx, k in d.MAPA:
        if re.search(rx, na): ficha = k; break
    cont[ficha] += 1; assuntos[ficha][a] += 1
total = sum(cont.values())
def plano(t, manter_negrito=False):     # *exemplo* -> “exemplo”; ==x== e **x** só ficam onde o leitor os desenha
    if not manter_negrito:
        t = re.sub(r'==(.+?)==', r'\1', t); t = re.sub(r'\*\*(.+?)\*\*', r'\1', t)
    return re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)', r'“\1”', t)


# ---- estrutura em folhas (subitens do edital) por concurso ----
FICHA_PADRAO = {'interpretacao': '1', 'tipologia': '2', 'ortografia': '3', 'coesao': '4.1', 'verbos': '4.2', 'morfologia': '5.1', 'sintaxe': '5.2', 'oracoes': '5.3', 'pontuacao': '5.4', 'concordancia': '5.5',
                'regencia': '5.6', 'crase': '5.6', 'colocacao': '5.8', 'semantica': '6.1', 'figuras': '6.1', 'reescrita': '6.2', 'geral': '7'}
MAPA_FINO = [(r'coordenad', '5.2'), (r'acentuacao', '5.7'), (r'paralel', '6.3'), (r'linguagem formal|registro|nivel de formalidade', '6.4')]
def folhas(c):
    its = c['topicosComuns']['Língua Portuguesa']; L = []
    for it in its:
        if it.get('subs'):
            for sb in it['subs']:
                m = re.match(r'^(\d+\.\d+)\s+(.*?)\.?\s*$', sb); L.append((m.group(1), m.group(2)))
        else: L.append((str(it['n']), it['t'].rstrip('.')))
    ac = any(re.match(r'^Acentua', t) for n, t in L); cr = any(re.search(r'crase', t, re.I) for n, t in L); R = []
    for n, t in L:
        if n == '1': r = [('interpretacao', None)]
        elif n == '2': r = [('tipologia', None)]
        elif n == '3': r = [('ortografia', [1, 2, 3] + ([] if ac else [0]))]
        elif n == '4.1': r = [('coesao', None)]
        elif n == '4.2': r = [('verbos', None)]
        elif n == '5.1': r = [('morfologia', None)]
        elif n == '5.2': r = [('oracoes', [0]), ('sintaxe', None)]
        elif n == '5.3': r = [('oracoes', [1, 2, 3])]
        elif n == '5.4': r = [('pontuacao', None)]
        elif n == '5.5': r = [('concordancia', None)]
        elif n == '5.6': r = [('regencia', None)] + ([] if cr else [('crase', None)])
        elif n == '5.7': r = [('crase', None)] if cr else [('ortografia', [0])]
        elif n == '5.8': r = [('colocacao', None)]
        elif n == '6.1': r = [('semantica', None), ('figuras', None)]
        elif n == '6.2': r = [('reescrita', [0, 1])]
        elif n == '6.3': r = [('reescrita', [2])]
        elif n == '6.4': r = [('reescrita', [3])]
        else: r = []
        R.append((n, t, r))
    return R

cont_f = collections.Counter()
for i in range(1, len(q), 2):
    a_ = norm(re.search(r'\*\*Assunto:\*\* (.*)', q[i + 1]).group(1).split(' - ', 1)[-1]); f_ = None
    for rx, n_ in MAPA_FINO:
        if re.search(rx, a_): f_ = n_; break
    if not f_:
        for rx, k in d.MAPA:
            if re.search(rx, a_): f_ = FICHA_PADRAO.get(k); break
    cont_f[f_ or '7'] += 1

# ---- 1) teoria-base + perfis ----
def n_do_item(k):
    for n, t, fs in d.EDITAL:
        if k in fs: return n
    return 7
topicos = []; ids_por_ficha = collections.OrderedDict()
for k in [f for _, _, fs in d.EDITAL for f in fs] + d.ANEXO:
    f = d.FICHAS[k]; ids = []; n = n_do_item(k)
    for j, s in enumerate(f['secs']):
        tid = f'pt.{n}.{k}.{slug(s["titulo"])}'; ids.append(tid)
        lei = [plano(x, True) for x in s['lei']]
        palavras = []
        for x in s['lei']:
            for m_ in re.findall(r'\*\*(.+?)\*\*|==(.+?)==', x):
                for w in m_:
                    if w and 3 <= len(w) <= 40 and w not in palavras: palavras.append(w)
        t = {'id': tid, 't': s['titulo'], 'resumo': lei[0]}
        if len(lei) > 1: t['pontos'] = lei[1:]
        if s.get('tabelas'): t['tabelas'] = [{'titulo': tb['titulo'], 'cab': tb['cab'], 'linhas': tb['linhas']} for tb in s['tabelas']]
        if s.get('macete'): t['macete'] = plano(s['macete'], True)
        if s.get('peg'): t['pegadinhas'] = plano(s['peg'], True)
        if palavras[:8]: t['palavras'] = palavras[:8]
        t['origem'] = 'questoes' if k in ('interpretacao', 'geral') else 'externa'
        topicos.append(t)
    ids_por_ficha[k] = ids
fontes = []; vistos = set()
for k in ids_por_ficha:
    for r, u in d.FICHAS[k]['fontes']:
        if (r, u) not in vistos and u: vistos.add((r, u)); fontes.append([r, u])
fontes.insert(0, ['Língua Portuguesa — apostila por assuntos do edital (material da plataforma)', 'apostilas/portugues/Portugues_apostila.pdf'])
VERSAO = 2
base = {'esquema': 1, 'slug': 'portugues', 'materia': 'Português', 'versao': VERSAO, 'atualizado': HOJE, 'fontes': fontes, 'topicos': topicos}
pasta = os.path.join(RAIZ, 'teoria', 'portugues'); os.makedirs(pasta, exist_ok=True)
json.dump(base, open(os.path.join(pasta, 'base.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# perfis: os itens e títulos de cada edital vêm de js/concursos-embutidos.js
src = open(os.path.join(RAIZ, 'js', 'concursos-embutidos.js'), encoding='utf-8').read()
import subprocess
dados = json.loads(subprocess.run(['node', '-e', "global.window={};eval(require('fs').readFileSync('%s','utf8')+';console.log(JSON.stringify(CONCURSOS_EMBUTIDOS))')" % os.path.join(RAIZ, 'js', 'concursos-embutidos.js')], capture_output=True, text=True, check=True).stdout)
def ids_refs(refs):
    out = []
    for k, sj in refs:
        for j, tid in enumerate(ids_por_ficha[k]):
            if (sj is None or j in sj) and tid not in out: out.append(tid)
    return out
for cid in d.CONCURSOS:
    c = next(x for x in dados if x['id'] == cid); fo = folhas(c)
    padrao = [{'n': n, 't': t, 'topicos': ids_refs(rf)} for n, t, rf in fo]
    padrao.append({'n': '7', 't': 'Anexo: lista de verificação de pegadinhas', 'topicos': ids_por_ficha['geral']})
    perfil = {'esquema': 1, 'slug': 'portugues', 'concursoId': cid, 'concurso': c['nome'], 'versao': VERSAO, 'atualizado': HOJE, 'padrao': padrao}
    if cid == d.REFERENCIA: perfil['referencia'] = True
    json.dump(perfil, open(os.path.join(pasta, f'perfil-{cid}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# índice da teoria-base
tb = os.path.join(RAIZ, 'js', 'teoria-base.js'); s = open(tb, encoding='utf-8').read()
linha = "  'portugues': { materia: 'Português', perfis: [" + ', '.join(f"'{c}'" for c in d.CONCURSOS) + "] }"
if "'portugues':" in s: s = re.sub(r"  'portugues': \{.*?\}\n?", linha + "\n", s, count=1, flags=re.S) if False else re.sub(r"  'portugues': \{[^\n]*\}", linha, s, count=1)
else: s = s.replace("  'constitucional': {", linha + ",\n  'constitucional': {", 1)
open(tb, 'w', encoding='utf-8').write(s)

# assuntos do caderno -> item do edital (js/edital.js), pelo mesmo mapa assunto -> ficha da apostila
FO = folhas(next(x for x in dados if x['id'] == d.REFERENCIA))
itens_ed = [f'{n} {t}' for n, t, rf in FO]
ITEM = {n: f'{n} {t}' for n, t, rf in FO}
regras = [[rx, ITEM[n]] for rx, n in MAPA_FINO if n in ITEM] + [[rx, ITEM[FICHA_PADRAO[k]]] for rx, k in d.MAPA if FICHA_PADRAO.get(k) in ITEM]
bl_ed = "  /* PT_EDITAL:INI (gerado por tools/gerar_apostila_pt.py) */\n  'Português': { itens: " + json.dumps(itens_ed, ensure_ascii=False) + ", regras: " + json.dumps(regras, ensure_ascii=False) + ".map(([r,i])=>[new RegExp(r),i]) },\n  /* PT_EDITAL:FIM */"
ej = os.path.join(RAIZ, 'js', 'edital.js'); et = open(ej, encoding='utf-8').read()
et = re.sub(r'  /\* PT_EDITAL:INI.*?PT_EDITAL:FIM \*/', lambda _m: bl_ed, et, flags=re.S); open(ej, 'w', encoding='utf-8').write(et)

# ---- 2) pop-up 📖 por assunto (doutrina-pt.js + bloco PT_BLOCO em teoria.js) ----
ordem = sorted([k for k in d.FICHAS if k != 'geral'], key=lambda k: -cont[k]) + ['geral']
js = {k: {'titulo': d.FICHAS[k]['titulo'], 'secs': [{'titulo': s['titulo'], 'lei': [plano(x) for x in s['lei']], **({'peg': plano(s['peg'])} if s.get('peg') else {})} for s in d.FICHAS[k]['secs']], 'fontes': d.FICHAS[k]['fontes']} for k in ordem}
mapa = [[rx, k] for rx, k in d.MAPA]
open(os.path.join(RAIZ, 'js', 'doutrina-pt.js'), 'w', encoding='utf-8').write(
 '/* Doutrina de Língua Portuguesa: apostila própria pelos assuntos cobrados na lista (gerada por tools/gerar_apostila_pt.py a partir de tools/apostila_pt_dados.py).\n   Carregado só ao abrir o pop-up (o mapa assunto -> ficha fica em js/teoria.js, bloco PT_BLOCO). */\nconst DOUTRINA_PT = ' + json.dumps(js, ensure_ascii=False, indent=1) + ';\n')
bloco = '/* PT_BLOCO:INI (gerado por tools/gerar_apostila_pt.py) */\nconst PT_MAPA = ' + json.dumps(mapa, ensure_ascii=False) + '.map(([r,k])=>[new RegExp(r),k]);\nconst PT_TITULOS = ' + json.dumps({k: d.FICHAS[k]['titulo'] for k in ordem}, ensure_ascii=False) + ';\n/* PT_BLOCO:FIM */'
tj = os.path.join(RAIZ, 'js', 'teoria.js'); tt = open(tj, encoding='utf-8').read()
tt = re.sub(r'/\* PT_BLOCO:INI.*?PT_BLOCO:FIM \*/', lambda _m: bloco, tt, flags=re.S); open(tj, 'w', encoding='utf-8').write(tt)

# ---- 3) apostila em PDF (mesmo padrão da apostila de Redes) e .md (fonte para o NotebookLM) ----
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, PageBreak, Table, TableStyle, KeepTogether, ListFlowable, ListItem
from reportlab.pdfgen import canvas as rl_canvas
FD = '/usr/share/fonts/truetype/dejavu/'
pdfmetrics.registerFont(TTFont('DJ', FD + 'DejaVuSans.ttf')); pdfmetrics.registerFont(TTFont('DJ-B', FD + 'DejaVuSans-Bold.ttf'))
pdfmetrics.registerFontFamily('DJ', normal='DJ', bold='DJ-B', italic='DJ', boldItalic='DJ-B')      # sem itálico instalado
INK = colors.HexColor('#1b2430'); AZ = colors.HexColor('#1f4e8c'); CZ = colors.HexColor('#5b6577'); AM = colors.HexColor('#fff3b0'); BORDA = colors.HexColor('#c9d3e0'); FUNDO = colors.HexColor('#eef3fa'); PEG = colors.HexColor('#fdf2e3')
def S(n, **k):
    k.setdefault('fontName', 'DJ'); k.setdefault('textColor', INK); return ParagraphStyle(n, **k)
st = {
 'kick': S('kick', fontSize=8.5, leading=11, textColor=CZ, spaceAfter=26), 'capa': S('capa', fontName='DJ-B', fontSize=30, leading=36, textColor=AZ, spaceAfter=6),
 'sub': S('sub', fontSize=13, leading=18, textColor=INK, spaceAfter=18), 'meta': S('meta', fontSize=10, leading=15, textColor=CZ, spaceAfter=4), 'txt': S('txt', fontSize=10, leading=15.5, spaceAfter=5),
 'h1': S('h1', fontName='DJ-B', fontSize=18, leading=23, textColor=AZ, spaceAfter=2), 'sel': S('sel', fontSize=8.5, leading=12, textColor=CZ, spaceAfter=10),
 'h2': S('h2', fontName='DJ-B', fontSize=12.5, leading=17, textColor=INK, spaceBefore=10, spaceAfter=4), 'sum': S('sum', fontSize=11, leading=19, leftIndent=4),
 'cel': S('cel', fontSize=8.8, leading=12), 'celb': S('celb', fontName='DJ-B', fontSize=8.8, leading=12, textColor=colors.white), 'box': S('box', fontSize=9.6, leading=14.5), 'tt': S('tt', fontName='DJ-B', fontSize=9.5, leading=13, spaceBefore=6, spaceAfter=3)}
def rich(t):
    t = t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    t = re.sub(r'==(.+?)==', r'<b><font backColor="#fff3b0">\1</font></b>', t); t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    return re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)', r'“\1”', t)
class Num(rl_canvas.Canvas):
    def __init__(s, *a, **k): rl_canvas.Canvas.__init__(s, *a, **k); s._p = []
    def showPage(s): s._p.append(dict(s.__dict__)); s._startPage()
    def save(s):
        n = len(s._p)
        for p in s._p:
            s.__dict__.update(p); s.setFont('DJ', 8); s.setFillColor(CZ)
            s.drawCentredString(A4[0] / 2, 12 * mm, f'Língua Portuguesa — apostila por assuntos do edital · página {s._pageNumber} de {n}'); rl_canvas.Canvas.showPage(s)
        rl_canvas.Canvas.save(s)
def caixa(rotulo, texto, cor):
    t = Table([[Paragraph(f'<b>{rotulo}</b> {rich(texto)}', st['box'])]], colWidths=[170 * mm])
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), cor), ('BOX', (0, 0), (-1, -1), 0.5, BORDA), ('LEFTPADDING', (0, 0), (-1, -1), 8), ('RIGHTPADDING', (0, 0), (-1, -1), 8), ('TOPPADDING', (0, 0), (-1, -1), 6), ('BOTTOMPADDING', (0, 0), (-1, -1), 6)])); return t
def tabela(tb):
    larg = 170 * mm; n = len(tb['cab']); pesos = [1.0] * n
    if n == 3: pesos = [0.9, 1.3, 1.1]
    if n == 2: pesos = [1, 1.35]
    cw = [larg * p / sum(pesos) for p in pesos]
    dados = [[Paragraph(rich(c), st['celb']) for c in tb['cab']]] + [[Paragraph(rich(c), st['cel']) for c in l] for l in tb['linhas']]
    t = Table(dados, colWidths=cw, repeatRows=1)
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), AZ), ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, FUNDO]), ('GRID', (0, 0), (-1, -1), 0.4, BORDA), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                           ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4)])); return t
doc = BaseDocTemplate(os.path.join(RAIZ, 'apostilas', 'portugues', 'Portugues_apostila.pdf'), pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm,
                      title='Língua Portuguesa — Apostila', author='IAC', subject='Apostila organizada pela sequência dos assuntos do edital')
doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')])])
E = []
nomes_ed = [c['nome'].split(' — ')[0] for c in dados if c['id'] in d.CONCURSOS]
E += [Spacer(1, 30 * mm), Paragraph('M A T E R I A L &nbsp; D E &nbsp; E S T U D O &nbsp;·&nbsp; L Í N G U A &nbsp; P O R T U G U E S A', st['kick']), Paragraph('Língua Portuguesa', st['capa']),
      Paragraph('Apostila organizada pela sequência dos assuntos do edital', st['sub']),
      Paragraph('Itens de Língua Portuguesa comuns aos editais cadastrados: ' + ' · '.join(nomes_ed), st['meta']),
      Paragraph(f'Matéria do edital: Língua Portuguesa ({len(FO)} assuntos: itens 1 a 6 e subitens)', st['meta']), Spacer(1, 10 * mm),
      Paragraph(f'Teoria objetiva, tabelas de consulta rápida e as pegadinhas que mais aparecem nas questões de Português. Baseada nos {total} assuntos da lista de Português da plataforma. Complementa a lista de questões de Português.', st['txt']), PageBreak()]
E += [Paragraph('Sumário — assuntos do edital', st['h1']), Spacer(1, 6)]
TOPO = {str(it['n']): it['t'] for it in next(x for x in dados if x['id'] == d.REFERENCIA)['topicosComuns']['Língua Portuguesa']}
def pai(n): return n.split('.')[0]
vistos_pai = set()
for n, t, rf in FO:
    if pai(n) != n and pai(n) not in vistos_pai: vistos_pai.add(pai(n)); E.append(Paragraph(f'{pai(n)}. {TOPO[pai(n)]}', st['sum']))
    E.append(Paragraph(('&nbsp;&nbsp;&nbsp;&nbsp;' if pai(n) != n else '') + f'{n}. {t}' if pai(n) != n else f'{n}. {t}', st['sum']))
E += [Paragraph('Anexo: lista de verificação de pegadinhas (todas as questões).', st['sum']), Spacer(1, 10),
      caixa('Como usar.', 'Estude cada assunto na ordem do edital e resolva, em seguida, as questões de Português do mesmo tema. Os quadros **Pegadinha** resumem o que as bancas costumam trocar no enunciado. Pontos em que as gramáticas divergem levam **(conferir)**.', FUNDO), PageBreak()]
vistos_pai = set()
for n, t, rf in FO:
    qtd = cont_f[n]
    if pai(n) != n and pai(n) not in vistos_pai:
        vistos_pai.add(pai(n)); E += [Paragraph(f'{pai(n)}. {TOPO[pai(n)]}', st['h1']), Paragraph(f'Assunto {pai(n)} do edital · subitens {pai(n)}.1 em diante', st['sel'])]
    E += [Paragraph(f'{n} {t}', st['h1'] if pai(n) == n else ParagraphStyle('h1b', parent=st['h1'], fontSize=15, leading=20)), Paragraph(f'Assunto {n} do edital · cai em {qtd} das {total} questões da lista ({qtd * 100 // total}%)', st['sel'])]
    m = 0
    for k, sj in rf:
        for j, s_ in enumerate(d.FICHAS[k]['secs']):
            if sj is not None and j not in sj: continue
            m += 1; bloco = [Paragraph(f'{n}.{m} {s_["titulo"]}', st['h2'])]
            for jj, x in enumerate(s_['lei']): bloco.append(Paragraph(('' if jj == 0 else '•&nbsp; ') + rich(x), st['txt'] if jj == 0 else ParagraphStyle('li', parent=st['txt'], leftIndent=10, firstLineIndent=-8)))
            E += [KeepTogether(bloco[:2])] + bloco[2:]
            for tb in s_.get('tabelas', []): E += [Paragraph(tb['titulo'], st['tt']), tabela(tb), Spacer(1, 4)]
            if s_.get('macete'): E += [caixa('Macete.', s_['macete'], colors.HexColor('#e8f5ee')), Spacer(1, 4)]
            if s_.get('peg'): E += [caixa('Pegadinha.', s_['peg'], PEG), Spacer(1, 4)]
    E.append(PageBreak())
E += [Paragraph('Anexo: lista de verificação de pegadinhas', st['h1']), Paragraph('Para qualquer questão', st['sel'])]
for s in d.FICHAS['geral']['secs']:
    for x in s['lei']: E.append(Paragraph('•&nbsp; ' + rich(x), ParagraphStyle('li', parent=st['txt'], leftIndent=10, firstLineIndent=-8)))
E += [Spacer(1, 10), Paragraph('<b>Fontes.</b> Síntese própria a partir de material público de gramática e redação (Toda Matéria e referências citadas em cada ficha); consulte o VOLP e o Manual de Redação da Presidência da República nas dúvidas.', st['meta'])]
doc.build(E, canvasmaker=Num)
# md (fonte para o NotebookLM)
L = ['# Língua Portuguesa: apostila por assuntos do edital', '']
vistos_pai = set()
for n, t, rf in FO:
    if pai(n) != n and pai(n) not in vistos_pai: vistos_pai.add(pai(n)); L += [f'## {pai(n)}. {TOPO[pai(n)]}', '']
    L += [f'## {n} {t}' if pai(n) == n else f'### {n} {t}', '']
    m = 0
    for k, sj in rf:
        for j, s_ in enumerate(d.FICHAS[k]['secs']):
            if sj is not None and j not in sj: continue
            m += 1; L += [f'#### {n}.{m} {s_["titulo"]}', ''] + [f'- {plano(x, True)}' for x in s_['lei']] + ['']
            for tb in s_.get('tabelas', []): L += [f'**{tb["titulo"]}**', '', '| ' + ' | '.join(tb['cab']) + ' |', '|' + '---|' * len(tb['cab'])] + ['| ' + ' | '.join(l) + ' |' for l in tb['linhas']] + ['']
            if s_.get('macete'): L += [f'> Macete: {plano(s_["macete"], True)}', '']
            if s_.get('peg'): L += [f'> Pegadinha: {plano(s_["peg"], True)}', '']
L += ['## Anexo: lista de verificação de pegadinhas', ''] + [f'- {plano(x, True)}' for s in d.FICHAS['geral']['secs'] for x in s['lei']] + ['']
open(os.path.join(RAIZ, 'apostilas', 'portugues', 'Portugues_apostila.md'), 'w', encoding='utf-8').write('\n'.join(L))
for ext in ('docx',):
    p = os.path.join(RAIZ, 'apostilas', 'portugues', 'Portugues_apostila.' + ext)
    if os.path.exists(p): os.remove(p)
print('base:', len(topicos), 'tópicos | perfis:', len(d.CONCURSOS), '| questões na lista:', total)
