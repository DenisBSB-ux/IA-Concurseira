#!/usr/bin/env python3
"""Gera a apostila de AFO (Contabilidade Pública: MCASP e NBC TSP) a partir de tools/apostila_afo_dados.py:
  teoria/afo/base.json + perfil-dpdf-2026-analista.json (itens reais do edital de Contabilidade Pública), TEORIA_BASE_INDICE,
  js/doutrina-afo.js + bloco AFO_BLOCO de js/teoria.js (pop-up 📖 por assunto da questão),
  apostilas/afo/AFO_apostila_MCASP.pdf (+ .md) e o botão em js/apostilas-dados.js (junto às apostilas já existentes de AFO).
Uso: python3 tools/gerar_apostila_afo.py"""
import re, os, json, datetime, unicodedata, importlib.util
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); HOJE = datetime.date.today().isoformat()
spec = importlib.util.spec_from_file_location('d', os.path.join(RAIZ, 'tools', 'apostila_afo_dados.py')); d = importlib.util.module_from_spec(spec); spec.loader.exec_module(d)
def norm(x): return ''.join(c for c in unicodedata.normalize('NFD', x.lower()) if unicodedata.category(c) != 'Mn')
def slug(x): return re.sub(r'[^a-z0-9]+', '-', norm(x)).strip('-')[:48]
def plano(t, manter=False):
    if not manter: t = re.sub(r'==(.+?)==', r'\1', t); t = re.sub(r'\*\*(.+?)\*\*', r'\1', t)
    t = re.sub(r'~~(.+?)~~', r'\1', t) if not manter else t
    return re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)', r'“\1”', t)
MAT = 'AFO'; SLUG = 'afo'; CONC = 'dpdf-2026-analista'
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
        tid = f'af.{n_do_item(k)}.{k}.{slug(s["titulo"])}'; ids[k].append(tid)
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
FONTES = [['NBC TSP Estrutura Conceitual (2016): Quadros 1 e 2 e itens do capítulo de mensuração (texto do CFC)', 'https://portalrestore.cfc.org.br/wp-content/uploads/2016/06/ESTRUTURA-CONCEITUAL-minuta-para-consulta-p%C3%BAblica-Vers%C3%A3o-Limpa.doc'], ['NBC TSP 38 — Mensuração, de 09/04/2026 (LegisWeb)', 'https://www.legisweb.com.br/legislacao/?id=494368'], ['MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)', 'https://www.tesourotransparente.gov.br/'], ['AFO — apostila de MCASP e NBC TSP (material da plataforma)', 'apostilas/afo/AFO_apostila_MCASP.pdf']]
VERSAO = 1; pasta = os.path.join(RAIZ, 'teoria', SLUG); os.makedirs(pasta, exist_ok=True)
json.dump({'esquema': 1, 'slug': SLUG, 'materia': MAT, 'versao': VERSAO, 'atualizado': HOJE, 'fontes': FONTES, 'topicos': topicos}, open(os.path.join(pasta, 'base.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def ids_de(fs):
    out = []
    for f in fs:
        k, sj = refs(f)
        for j, tid in enumerate(ids[k]):
            if (sj is None or j in sj) and tid not in out: out.append(tid)
    return out
json.dump({'esquema': 1, 'slug': SLUG, 'concursoId': CONC, 'concurso': 'DPDF 2026 — Analista de Apoio à Assistência Judiciária', 'versao': VERSAO, 'atualizado': HOJE, 'referencia': True,
           'padrao': [{'n': n, 't': t, 'topicos': ids_de(fs)} for n, t, fs in d.EDITAL]}, open(os.path.join(pasta, f'perfil-{CONC}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
tb = os.path.join(RAIZ, 'js', 'teoria-base.js'); s = open(tb, encoding='utf-8').read()
lin = f"  '{SLUG}': {{ materia: '{MAT}', perfis: ['{CONC}'] }}"
if f"  '{SLUG}':" in s: s = re.sub(rf"  '{SLUG}': \{{[^\n]*\}}", lin, s, count=1)
else: s = s.replace("  'constitucional': {", lin + ",\n  'constitucional': {", 1)
open(tb, 'w', encoding='utf-8').write(s)
# ---- 2) pop-up 📖 ----
js = {k: {'titulo': f['titulo'], 'secs': [{'titulo': s_['titulo'], 'lei': [plano(x) for x in s_['lei']] + ([ 'Macete: ' + plano(s_['macete']) ] if s_.get('macete') else []), **({'peg': plano(s_['peg'])} if s_.get('peg') else {}), **({'chaves': d.CHAVES[(k, j_)]} if (k, j_) in d.CHAVES else {})} for j_, s_ in enumerate(f['secs'])], 'fontes': [[r, u] for r, u in FONTES[:2]]} for k, f in d.F.items()}
open(os.path.join(RAIZ, 'js', 'doutrina-afo.js'), 'w', encoding='utf-8').write('/* Doutrina de AFO (Contabilidade Pública: MCASP e NBC TSP): apostila própria pelos assuntos da lista (gerada por tools/gerar_apostila_afo.py a partir de tools/apostila_afo_dados.py).\n   Carregado só ao abrir o pop-up (o mapa assunto -> ficha fica em js/teoria.js, bloco AFO_BLOCO). */\nconst DOUTRINA_AFO = ' + json.dumps(js, ensure_ascii=False, indent=1) + ';\n')
titulos = {k: f['titulo'] for k, f in d.F.items()}
bloco = '''/* AFO_BLOCO:INI (gerado por tools/gerar_apostila_afo.py) */
const AFO_TITULOS = ''' + json.dumps(titulos, ensure_ascii=False) + ''';
function doutrinaAfoDaQuestao(q){
  if(!/\\bAFO\\b/i.test(String(q.materia||''))) return null;
  const tm = doutrinaNorm(String(q.temaOriginal||q.tema||'')).replace(/^afo, direito financeiro e contabilidade publica\\s*-\\s*/, '').trim();
  if(/^demonstracao das variacoes/.test(tm)) return 'afo:dvp';
  if(/^variacoes patrimoniais/.test(tm)) return 'afo:variacoes';
  if(/^bases de mensuracao/.test(tm)) return 'afo:mensuracao';
  if(!/^conceitos, objeto/.test(tm)) return null;
  const t = doutrinaNorm(String(q.q||''));
  if(/caracteristic|relevanc|fidedign|compreensibil|tempestiv|comparabil|verificabil|materialidade|usuario|proposito geral|rcpg|custo.benefic|accountability|transparencia/.test(t)) return 'afo:nbctsp';
  if(/\\bativo\\b|passivo|patrimonio liquido|reconhec|elemento|controle/.test(t)) return 'afo:elementos';
  return 'afo:conceitos';
}
/* AFO_BLOCO:FIM */'''
tj = os.path.join(RAIZ, 'js', 'teoria.js'); tt = open(tj, encoding='utf-8').read()
if 'AFO_BLOCO:INI' in tt: tt = re.sub(r'/\* AFO_BLOCO:INI.*?AFO_BLOCO:FIM \*/', lambda _m: bloco, tt, flags=re.S)
else: tt = tt.replace('function doutrinaDaQuestao(q){', bloco + '\nfunction doutrinaDaQuestao(q){', 1)
if 'doutrinaAfoDaQuestao(q); if(k) return k;' not in tt:
    tt = tt.replace('doutrinaDfDaQuestao(q) || doutrinaDadmDaQuestao(q) || doutrinaPtDaQuestao(q); if(k) return k;', 'doutrinaDfDaQuestao(q) || doutrinaDadmDaQuestao(q) || doutrinaPtDaQuestao(q) || doutrinaAfoDaQuestao(q); if(k) return k;', 1)
if "/^afo:/.test(chave)) return" not in tt:
    tt = tt.replace("  if(/^pt:/.test(chave)) return 'Português · '", "  if(/^afo:/.test(chave)) return 'AFO · ' + (AFO_TITULOS[String(chave).slice(4)] || 'apostila');\n  if(/^pt:/.test(chave)) return 'Português · '", 1)
if 'doutrinaAfoCarregar' not in tt:
    tt = tt.replace('let doutrinaPtPromessa = null;', '''let doutrinaAfoPromessa = null;
function doutrinaAfoCarregar(){
  if(typeof DOUTRINA_AFO!=='undefined') return Promise.resolve();
  if(doutrinaAfoPromessa) return doutrinaAfoPromessa;
  doutrinaAfoPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-afo.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaAfoPromessa = null; falha(new Error('Não foi possível carregar a apostila.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaAfoPromessa;
}
let doutrinaPtPromessa = null;''', 1)
    tt = tt.replace("  } else if(!d && /^pt:/.test(chave)){", """  } else if(!d && /^afo:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaAfoCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_AFO[String(chave).slice(4)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^pt:/.test(chave)){""", 1)
open(tj, 'w', encoding='utf-8').write(tt)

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
            s.drawCentredString(A4[0] / 2, 12 * mm, f'AFO — MCASP e NBC TSP · página {s._pageNumber} de {n}'); rl_canvas.Canvas.showPage(s)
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
pdf = os.path.join(RAIZ, 'apostilas', SLUG, 'AFO_apostila_MCASP.pdf')
doc = BaseDocTemplate(pdf, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm, title='AFO — Contabilidade Pública: MCASP e NBC TSP — Apostila', author='IAC', subject='Contabilidade aplicada ao setor público')
doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')])])
E = [Spacer(1, 30 * mm), Paragraph('M A T E R I A L &nbsp; D E &nbsp; E S T U D O &nbsp;·&nbsp; A F O', st['kick']), Paragraph('Contabilidade Pública: MCASP e NBC TSP', st['capa']),
     Paragraph('Estrutura Conceitual, mensuração, variações patrimoniais e DVP', st['sub']), Paragraph('Organizada pelos itens do edital de Contabilidade Pública (DPDF 2026) cobertos pela lista de AFO da plataforma.', st['meta']),
     Paragraph(f'Matéria do edital: Contabilidade Pública ({len(d.EDITAL)} itens cobertos). Conferido em {datetime.date.today().strftime("%d/%m/%Y")}.', st['meta']), Spacer(1, 10 * mm),
     Paragraph('Resumo objetivo, com tabelas de consulta rápida, macetes e as pegadinhas que a banca explora, a partir das 300 questões de AFO (MCASP, NBC TSP Estrutura Conceitual, bases de mensuração, variações patrimoniais e DVP).', st['txt']), PageBreak(), Paragraph('Sumário — itens do edital', st['h1']), Spacer(1, 6)]
for n, t, fs in d.EDITAL: E.append(Paragraph(f'{n}. {t}' if len(t) < 90 else f'{n}. NBC TSP Estrutura Conceitual', st['sum']))
E += [Spacer(1, 8), caixa('Como usar.', 'Estude cada item e resolva em seguida as questões do mesmo assunto. A mensuração segue a **Estrutura Conceitual de 2016**; a **NBC TSP 38/2026** vale a partir de 2027: **confira** qual norma o edital adota.', FUNDO), PageBreak()]
for n, t, fs in d.EDITAL:
    tit = t if len(t) < 90 else 'NBC TSP Estrutura Conceitual'
    E += [Paragraph(f'{n}. {tit}', st['h1']), Paragraph(f'Assunto {n} do edital de Contabilidade Pública', st['sel'])]
    m = 0
    for f in fs:
        k, sj = refs(f)
        for j, s_ in enumerate(d.F[k]['secs']):
            if sj is not None and j not in sj: continue
            m += 1; bl = [Paragraph(f'{n}.{m} {s_["titulo"]}', st['h2'])]
            for jj, x in enumerate(s_['lei']): bl.append(Paragraph(('' if jj == 0 else '•&nbsp; ') + rich(x), st['txt'] if jj == 0 else ParagraphStyle('li', parent=st['txt'], leftIndent=10, firstLineIndent=-8)))
            E += [KeepTogether(bl[:2])] + bl[2:]
            for tb_ in s_.get('tabelas', []): E += [Paragraph(tb_['titulo'], st['tt']), tabela(tb_), Spacer(1, 4)]
            if s_.get('macete'): E += [caixa('Macete.', s_['macete'], colors.HexColor('#e8f5ee')), Spacer(1, 4)]
            if s_.get('peg'): E += [caixa('Pegadinha.', s_['peg'], PEG), Spacer(1, 4)]
    E.append(PageBreak())
E += [Paragraph('Fontes', st['h1']), Spacer(1, 6)] + [Paragraph(f'•&nbsp; {rich(r)} — {u}', st['txt']) for r, u in FONTES[:-1]]
doc.build(E, canvasmaker=Num)
L = ['# AFO: Contabilidade Pública (MCASP e NBC TSP)', '']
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
open(os.path.join(RAIZ, 'apostilas', SLUG, 'AFO_apostila_MCASP.md'), 'w', encoding='utf-8').write('\n'.join(L))
kb = round(os.path.getsize(pdf) / 1024)
ap = os.path.join(RAIZ, 'js', 'apostilas-dados.js'); a = open(ap, encoding='utf-8').read()
reg = {"m": MAT, "t": "Contabilidade Pública: MCASP e NBC TSP (Estrutura Conceitual, mensuração, variações patrimoniais e DVP)", "id": "", "kb": kb, "url": "apostilas/afo/AFO_apostila_MCASP.pdf", "local": True}
bloco_ap = ' ' + json.dumps(reg, ensure_ascii=False, indent=1).replace('\n', '\n ')
if 'apostilas/afo/AFO_apostila_MCASP.pdf' in a: a = re.sub(r' \{\s*"m": "AFO",\s*"t": "Contabilidade Pública: MCASP.*?\n \},?\n', lambda _m: bloco_ap + ',\n', a, count=1, flags=re.S)
else: a = a.replace('\n];\n', ',\n' + bloco_ap + '\n];\n', 1)
open(ap, 'w', encoding='utf-8').write(a)
print('tópicos:', len(topicos), '| PDF', kb, 'KB')
