#!/usr/bin/env python3
"""Gera as apostilas de Direito Tributário (itens do edital que a apostila de 04/09 não cobre) e de Legislação Tributária
(edital SEEC-DF 2019) a partir da lista final de questões e dos textos de lei já carregados na plataforma (js/*-texto.js).
Conteúdo = texto literal dos artigos mais cobrados + regras (📌), armadilhas (🪤) e macetes (💡) das resoluções; nada é inventado.
Saída: apostilas/<slug>/<Nome>_apostila.pdf + .md ao lado e o botão em js/apostilas-dados.js (padrão da Lei 4.717: só PDF + botão).
Uso: python3 tools/gerar_apostila_trib.py <lista_final.md> [dt|lt|todas|cp]   (cp = Contabilidade Pública, só com a lista dela)"""
import re, os, sys, math, json, datetime, unicodedata, subprocess, collections
from urllib.parse import quote
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); HOJE = datetime.date.today()
LISTA = sys.argv[1]; QUAL = sys.argv[2] if len(sys.argv) > 2 else 'todas'
BANCA_ALVO = os.environ.get('BANCA_ALVO', 'CEBRASPE')      # banca da prova: peso 1; as demais valem 0,5 na pontuação do nível
MATERIA_SITE = 'D.Tributário'

def norm(x): return re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in unicodedata.normalize('NFD', x.lower()) if unicodedata.category(c) != 'Mn')).strip()
# ---- edital (SEEC-DF 2019): folhas por matéria ----
emb = open(os.path.join(RAIZ, 'js', 'concursos-embutidos.js'), encoding='utf-8').read()
i0 = emb.index('"id": "seec-2019-afrdf-pre"')
def edital(mat):
    j = emb.index('"%s": [' % mat, i0); k = emb.index('\n     ],', j); out = []
    for n, t, subs in re.findall(r'"n": (\d+),\s*"t": "(.*?)",?(?:\s*"subs": \[(.*?)\])?\s*\}', emb[j:k], re.S):
        ss = [re.sub(r'\s*\.\s*$', '', x) for x in re.findall(r'"(.*?)"', subs or '')]
        out.append((int(n), re.sub(r'\s*\.\s*$', '', t), ss))
    return out
# ---- textos de lei carregados ----
def textos(pedidos):          # {(sigla, n)} -> [linhas]
    js = "const {carrega}=require(%r);const P=%s;const o={};P.forEach(([s,n])=>{try{o[s+'|'+n]=(carrega(s)[n]||null)}catch(e){o[s+'|'+n]=null}});console.log(JSON.stringify(o))" % (
        os.path.join(RAIZ, '.claude/skills/formatar-resolucoes/lei.js'), json.dumps(sorted(pedidos)))
    r = subprocess.run(['node', '-e', js], capture_output=True, text=True); return json.loads(r.stdout)
def sigla(n):
    n = re.sub(r'(?i)^lei complementar', 'LC', n.strip()); n = re.sub(r'(?i)^decreto-lei', 'Decreto-lei', n); return n
# ---- questões ----
bl = re.split(r'(?m)^## QUESTÃO \d+\s*$', open(LISTA, encoding='utf-8').read())[1:]
def banca_ano(b):
    bc = re.search(r'\*\*Banca/Cargo:\*\*\s*(.+)', b).group(1).strip(); an = re.search(r'\*\*Ano:\*\*\s*(\d{4})', b)
    nome = re.split(r'\s*[\(\-—/]', bc, 1)[0].strip() or '?'; ined = nome.lower().startswith('in\u00e9dita')
    y = re.findall(r'/(\d{4})\b', bc); ano = (y[-1] if y else (an.group(1) if an else 's/d'))
    return dict(banca=nome, ano=ano, ined=ined)
Q = []
for b in bl:
    a = re.search(r'\*\*Assunto:\*\*\s*(.+)', b).group(1).strip(); ar = re.search(r'\*\*Artigo:\*\*\s*(.*)', b); res = b[b.index('### Resolução'):] if '### Resolução' in b else ''
    lin = lambda s: [re.sub(r'^' + s + r'\s*', '', l).strip() for l in res.split('\n') if l.startswith(s)]
    arts = []
    if ar:
        for p in ar.group(1).split(';'):
            if ':' in p:
                nm, _, nums = p.rpartition(':')
                for x in re.split(r'[,\s]+', nums.strip()):
                    if x: arts.append((sigla(nm), x))
    chaves = [re.sub(r'\*\*', '', k).strip() for l in lin('🔑') for k in l.split('·')]
    Q.append(dict(ass=a, chaves=[k for k in chaves if k], arts=arts, pt=[x for x in lin('📌') if x], peg=[x for x in lin('🪤') if x], mac=[x for x in lin('💡') if x], **banca_ano(b)))
def rotula(m, itens):         # assunto -> (item, folha)
    d = {}
    for n, t, ss in itens:
        if ss:
            for s in ss: d[norm(s)] = (n, t, s)
        else: d[norm(f'{n} {t}')] = (n, t, f'{n} {t}')
    return d
# folhas já cobertas pela apostila de 04/09 (analisada: itens 1, 3.1–3.4, 4.2, 4.3, 4.6.2 e 5)
COB_BLOCO = {'1.1': 1, '1.2': 1, '3.1': 2, '3.2': 3, '3.3': 3, '3.4': 4, '4.2': 5, '4.3': 5, '4.6.2': 3, '5': 5}   # assunto -> bloco da apostila de 04/09 que o cobre
COBERTAS_DT = set(COB_BLOCO)
ORIG04 = os.path.join(RAIZ, 'apostilas', 'd-tributario-direito-tributario-04-09.pdf'); ORIG_N = 43      # páginas do PDF de 04/09, incluídas sem alteração como Parte I
BLOCO_PAG = {1: 2, 2: 7, 3: 19, 4: 28, 5: 33}               # página (1ª = capa) onde começa cada bloco no PDF original
ORIGS = [(ORIG04, 43)]      # PDFs incluídos sem alteração como Parte I (caminho, nº de páginas); a ordem define as páginas
PI_TIT = 'Parte I — Apostila de estudo ativo (04/09), incluída sem alteração'; PI_NOTA = 'Conteúdo na Parte I (apostila de 04/09), página indicada acima.'; PII_SUB = 'Itens do edital que a apostila de 04/09 não cobre, na ordem do edital.'
PI_MD = 'apostila de estudo ativo de 04/09, sem alteração; só no PDF'
# Direito Civil: 8 PDFs já existentes viram a Parte I (chave = ordem do PDF); assunto -> PDF que o cobre
CIV_PDFS = [('direito-civil-lindb', 23), ('direito-civil-pessoas-naturais', 38), ('direito-civil-domicilio', 10), ('direito-civil-pessoas-juridicas', 22), ('direito-civil-bens', 11),
            ('direito-civil-negocio-juridico', 43), ('direito-civil-atos-juridicos-licitos-e-ilicitos-e-responsabilidade-civil', 25), ('direito-civil-prescricao-e-decadencia', 15)]
COB_CIV = {'1.1': 1, '1.2': 1, '1.3': 1, '2.1': 2, '2.2': 2, '2.3': 2, '2.4': 2, '2.5': 2, '2.6': 3, '3.1': 4, '3.2': 4, '3.3': 4, '3.4': 4, '3.5': 4, '3.6': 4, '4': 5,
           '5': 6, '6.1': 6, '6.2': 6, '12.3': 7, '7.1': 8, '8': 8}
def num(s): return s.split(' ')[0]
def juntar(textos_, k):       # artigo: linhas -> parágrafos curtos
    return textos_.get(k)
def montar(mat, cobertas):
    itens = edital(mat); mp = rotula(mat, itens); por = collections.OrderedDict()
    for q in Q:
        r = mp.get(norm(q['ass']))
        if r and num(r[2]) not in cobertas: por.setdefault(r[2], []).append(q)
    return itens, mp, por
def dedup(xs, lim, tam=240):
    out = []; vistos = []
    for x in xs:
        k = set(norm(re.sub(r'==|~~|\*\*', '', x)).split())
        if any(len(k & v) / max(1, len(k | v)) > .6 for v in vistos): continue
        vistos.append(k)
        if len(x) <= tam: out.append(x)
        if len(out) >= lim: break
    return out
PARADAS = set('de da do das dos a o e em para por com sem ao aos que ou um uma na no nas nos'.split())
def mais_repetidos(xs):       # ordena pela frequência da regra entre as questões (a mais cobrada primeiro)
    ks = [set(norm(re.sub(r'==|~~|\*\*', '', x)).split()) - PARADAS for x in xs]
    pes = [sum(1 for k2 in ks if len(k & k2) / max(1, len(k | k2)) > .5) for k in ks]
    return [x for _, _, x in sorted(zip([-p for p in pes], range(len(xs)), xs))]
def destacar(txt, chaves):    # marca ==palavra-chave== no texto da lei (só marcação; o texto não muda)
    for k in chaves:
        txt = re.sub(r'(?<![\w=])(%s)(?![\w=])' % re.escape(k), r'==\1==', txt, flags=re.I)
    return txt
def secao(rot, qs, kart, tx, cap=1100, npts=8):
    cont = collections.Counter(a for q in qs for a in q['arts'])
    lei = []; usados = 0
    for (sg, n), _ in cont.most_common(kart):
        linhas = tx.get(f'{sg}|{n}')
        if not linhas: continue
        txt = ''; ls = []
        for l in linhas:
            if sum(len(x) for x in ls) + len(l) > cap: ls.append('(…) trecho; veja o artigo completo no ⚖️ da questão.'); break
            ls.append(l)
        lei.append(re.sub(r'^(Art\.\s*[\w\-º\.]+?\.?)(\s)', r'**\1** · ' + sg + r'\2', ls[0], count=1)); lei += ['• ' + l for l in ls[1:]]; usados += 1
    cc = collections.Counter(k.lower() for q in qs for k in q['chaves'] if len(k) >= 4 and norm(k) not in PARADAS)
    chaves = [k for k, _ in cc.most_common(8)]
    lei = [destacar(l, chaves) if not l.startswith('(…)') else l for l in lei]
    pontos = dedup(mais_repetidos([x for q in qs for x in q['pt']]), npts)
    pontos = [('★ ' if i < 3 else '') + x for i, x in enumerate(pontos)]
    reais = [q for q in qs if not q['ined']]; cb = collections.Counter((q['banca'], q['ano']) for q in reais)
    alvo = sum(1 for q in reais if q['banca'].upper().startswith(BANCA_ALVO.upper())); rec = sum(1 for q in reais if q['ano'].isdigit() and int(q['ano']) >= 2024)
    tema = collections.Counter(q['ass'] for q in qs).most_common(1)[0][0]
    s = dict(recentes=rec, score=alvo + 0.5 * (len(reais) - alvo), tema=tema, chaves=chaves, titulo=rot, lei=lei, pontos=pontos, sem_texto=not lei, n=len(qs), reais=len(reais), ined=len(qs) - len(reais), bancas=cb.most_common())
    pg = dedup([x for q in qs for x in q['peg']], 2, 200); mc = dedup([x for q in qs for x in q['mac']], 2, 120)
    if pg: s['peg'] = ' '.join(pg)
    if mc: s['macete'] = ' '.join(mc)
    return s
def agrupa(bancas):             # [((banca, ano), qtd)] -> [(banca, total, [(ano, qtd)])], mais cobrada primeiro
    g = collections.OrderedDict()
    for (b, a), n in bancas: g.setdefault(b, []).append((a, n))
    return sorted(((b, sum(n for _, n in v), sorted(v, key=lambda t: -t[1])) for b, v in g.items()), key=lambda t: -t[1])
def resumo_bancas(bancas, unica=None, maxn=3):    # 'CEBRASPE: 2022 (17), 2024 (14); FGV: 2023 (1)'; com banca única, só os anos
    if not bancas: return '—'
    gs = agrupa(bancas); anos = lambda v: ', '.join(f'{a} ({n})' for a, n in v[:maxn]) + (f' +{len(v) - maxn}' if len(v) > maxn else '')
    return '; '.join((anos(v) if unica else f'{b}: {anos(v)}') for b, _, v in gs[:3]) + (f'; +{len(gs) - 3} bancas' if len(gs) > 3 else '')
def tabela_bancas(sec, unica=None):     # linhas da tabela: Banca | Anos (quantidade) — o nome da banca aparece uma vez só
    gs = agrupa(sec['bancas'])
    if unica: return [[a, str(n)] for a, n in gs[0][2]]
    return [[b, ', '.join(f'{a} ({n})' for a, n in v) + f' — total {t}'] for b, t, v in gs]
# ---- renderização (mesmo padrão visual da apostila de Direito Penal) ----
def plano(t):
    t = re.sub(r'==(.+?)==', r'\1', t); t = re.sub(r'\*\*(.+?)\*\*', r'\1', t); t = re.sub(r'~~(.+?)~~', r'\1', t); return t
def render(ap, pdf, md):
    lg_ = ap['leg']; un_ = lg_['unica']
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
    def S(n, **k): k.setdefault('fontName', 'DJ'); k.setdefault('textColor', INK); return ParagraphStyle(n, **k)
    st = {'kick': S('kick', fontSize=8.5, leading=11, textColor=CZ, spaceAfter=26), 'capa': S('capa', fontName='DJ-B', fontSize=26, leading=32, textColor=AZ, spaceAfter=6), 'sub': S('sub', fontSize=13, leading=18, spaceAfter=18),
          'meta': S('meta', fontSize=10, leading=15, textColor=CZ, spaceAfter=4), 'txt': S('txt', fontSize=9.6, leading=14.5, spaceAfter=4), 'h1': S('h1', fontName='DJ-B', fontSize=16, leading=21, textColor=AZ, spaceAfter=2),
          'sel': S('sel', fontSize=8.5, leading=12, textColor=CZ, spaceAfter=8), 'h2': S('h2', fontName='DJ-B', fontSize=12, leading=16, spaceBefore=9, spaceAfter=4), 'h3': S('h3', fontName='DJ-B', fontSize=9.6, leading=13, textColor=CZ, spaceBefore=4, spaceAfter=2),
          'sum': S('sum', fontSize=10, leading=16, leftIndent=4), 'box': S('box', fontSize=9.4, leading=14)}
    COR = {1: colors.HexColor('#fde2e2'), 2: colors.HexColor('#fff4c2'), 3: colors.HexColor('#dff3e4'), 4: colors.HexColor('#e9ebef')}; BAR = {1: colors.HexColor('#d64545'), 2: colors.HexColor('#d9a300'), 3: colors.HexColor('#3a9d5d'), 4: colors.HexColor('#9aa3b2')}
    lg = ap['leg']; UN = lg['unica']
    def faixa(lv, flow, larg=170):     # linha colorida (fundo claro + barra lateral) para item/índice
        t = Table([[flow]], colWidths=[larg * mm]); t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), COR[lv]), ('LINEBEFORE', (0, 0), (0, -1), 3, BAR[lv]), ('LEFTPADDING', (0, 0), (-1, -1), 7), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3)])); return t
    def link(id_, txt): return f'<a href="#{id_}" color="#1f4e8c">{txt}</a>'
    def rich(t):
        t = t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        t = re.sub(r'==(.+?)==', r'<b><font backColor="#fff3b0">\1</font></b>', t); t = re.sub(r'~~(.+?)~~', r'<u>\1</u>', t); return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    TOT = [0]      # total de páginas (vem da 1ª passagem). Canvas comum: o canvas "numerado" (showPage adiado) fazia todos os links internos apontarem para a página 1
    def rodape(c, d):
        i0 = PAG.get('pIstart')
        if i0 and i0 <= c.getPageNumber() < i0 + ORIG_N: return
        c.saveState(); c.setFont('DJ', 8); c.setFillColor(CZ); c.drawCentredString(A4[0] / 2, 12 * mm, f'{ap["nome"]} — edital SEEC-DF · página {c.getPageNumber()} de {TOT[0] or "?"}'); c.restoreState()
    def tabela_cp(tb):
        n = len(tb['cab']); pesos = {3: [0.9, 1.1, 1.1], 2: [1, 1.6]}.get(n, [1.0] * n); cw = [170 * mm * p_ / sum(pesos) for p_ in pesos]
        stc = ParagraphStyle('cel', parent=st['box'], fontSize=8.6, leading=12); stb = ParagraphStyle('celb', parent=stc, fontName='DJ-B', textColor=colors.white)
        t = Table([[Paragraph(rich(c), stb) for c in tb['cab']]] + [[Paragraph(rich(c), stc) for c in l] for l in tb['linhas']], colWidths=cw, repeatRows=1)
        t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), AZ), ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, FUNDO]), ('GRID', (0, 0), (-1, -1), 0.4, BORDA), ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4)])); return t
    def caixa(rot, texto, cor):
        t = Table([[Paragraph(f'<b>{rot}</b> {rich(texto)}', st['box'])]], colWidths=[170 * mm])
        t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), cor), ('BOX', (0, 0), (-1, -1), 0.5, BORDA), ('LEFTPADDING', (0, 0), (-1, -1), 8), ('RIGHTPADDING', (0, 0), (-1, -1), 8), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5)])); return t
    PAG = {}
    ANX = bool(ap.get('anexo_blocos'))      # apostilas originais em anexo, convertidas em TEXTO editável (Direito Civil): os assuntos seguem o padrão novo e linkam a teoria do anexo
    EMJ = re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F]+')
    limpa = lambda t: re.sub(r'\s{2,}', ' ', EMJ.sub('', t)).strip()
    EXT = any(x.get('ext') for c in ap['caps'] for x in c['secs'])      # há Parte I (PDF de 04/09 incorporado)?
    tid = lambda x: ('pI%d' % x['ext']) if x.get('ext') else x['id']      # destino do link do assunto
    def anc(id_): m = Spacer(1, 0.1); m.anc = id_; return m      # marcador sem altura: registra a página do assunto (afterFlowable)
    class Doc(BaseDocTemplate):
        def afterFlowable(self, f):
            a = getattr(f, 'anc', None)
            if a: PAG[a] = self.page
    doc = Doc(pdf, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm, title=f'{ap["nome"]} — Apostila do edital SEEC-DF', author='IAC')
    doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')], onPage=rodape)])
    def treino(x, md=False):       # link para o app (relativo ao PDF/.md): inicia só as questões do assunto
        u = '../../index.html?treinar=' + quote(ap.get('site', MATERIA_SITE) + '||' + x['tema'], safe='')
        return f'[🎯 Treinar este assunto]({u})' if md else f'<a href="{u}" color="#1f4e8c">➤ Treinar este assunto</a>'
    def pg(id_): return f'p. {PAG.get(id_, 0):>2}'
    def construir_E():
        E = [Spacer(1, 30 * mm), Paragraph('M A T E R I A L &nbsp; D E &nbsp; E S T U D O', st['kick']), Paragraph(ap['nome'], st['capa']), Paragraph(ap['sub'], st['sub']),
             Paragraph(f'Organizada pelos itens do edital de {ap["materia"]} (SEEC-DF 2019, Auditor Fiscal da Receita do DF). Conferido em {HOJE.strftime("%d/%m/%Y")}.', st['meta']), Spacer(1, 8 * mm)]
        for p_ in ap['intro']: E.append(Paragraph(rich(p_), st['txt']))
        E += [PageBreak(), Paragraph('<a name="sumario"/>Sumário — itens do edital (clique para ir ao assunto)', st['h1']), Spacer(1, 4)]
        ft = faixas_txt(lg)
        leg_ = Table([[Paragraph(f'<b>{n}</b>', st['box']) for n in ('1º nível — alta', '2º nível — média', '3º nível — baixa', 'Questões Inéditas')], [Paragraph(x, st['box']) for x in list(ft) + ['sem questão de prova real']]], colWidths=[42 * mm] * 4)
        leg_.setStyle(TableStyle([('BACKGROUND', (0, 0), (0, -1), COR[1]), ('BACKGROUND', (1, 0), (1, -1), COR[2]), ('BACKGROUND', (2, 0), (2, -1), COR[3]), ('BACKGROUND', (3, 0), (3, -1), COR[4]), ('GRID', (0, 0), (-1, -1), 0.4, BORDA)]))
        E += [Paragraph(f'Cinza = só questões inéditas (não contam). Cores pela amplitude da pontuação por assunto com prova real (mínimo {fmt(lg["lo"])}, máximo {fmt(lg["hi"])}), em 3 faixas iguais. Pontuação = questões de prova real da banca da prova ({BANCA_ALVO}) + metade das demais. ▲ = com questões de 2024 a 2026.', st['sel']), leg_, Spacer(1, 6)]
        def entrada(x): return faixa(x['lv'], Paragraph(link(tid(x), rich(x['titulo'])) + f' <font size=8 color="#5b6577">· {"Questões Inéditas" if x["lv"] == 4 else str(x["reais"]) + " questões"}{" · ▲" + str(x["recentes"]) if x["recentes"] else ""} · {pg(tid(x))}</font>', ParagraphStyle('is', parent=st['sum'], fontSize=9, leading=12.5)), 160)
        if EXT:
            E += [Spacer(1, 6), Paragraph('<b>' + PI_TIT + '</b>', ParagraphStyle('pp', parent=st['h2'], textColor=AZ))]
            E += [entrada(x) for c in ap['caps'] for x in c['secs'] if x.get('ext')]
            E += [Spacer(1, 6), Paragraph('<b>Parte II — Itens complementares do edital</b>', ParagraphStyle('pp2', parent=st['h2'], textColor=AZ))]
        for c in ap['caps']:
            ss = [x for x in c['secs'] if not x.get('ext')]
            if not ss: continue
            E.append(Paragraph(f'<b>{link(c["id"], str(c["n"]) + ". " + rich(c["t"]))}</b>', st['sum']))
            E += [entrada(x) for x in ss]
        E += [Spacer(1, 6), caixa('Como usar.', 'Estude o conteúdo do assunto, leia as regras que a banca cobra e resolva em seguida as questões do mesmo assunto (botão ➤ Treinar em cada assunto). Valores e prazos mudam por reforma: **confira o vigente** na fonte oficial antes da prova.', FUNDO)]
        if ap.get('rank'):
            E += [PageBreak(), Paragraph('Assuntos mais cobrados', st['h1']), Paragraph('Ordem pela pontuação (questões de prova real; as inéditas não entram). Estude primeiro o topo da lista.' + (f' Banca: {UN} (todas as questões).' if UN else ''), st['sel'])]
            dados = [[Paragraph(f'<b>{c}</b>', st['box']) for c in ('Assunto', 'Qtd', '▲ 24-26', ('Ano (quantidade)' if UN else 'Banca: ano (quantidade)'))]] + [[Paragraph(link(tid(x), rich(x['titulo'])[:100]) + f' <font size=7 color="#5b6577">{pg(tid(x))}</font>', st['box']), Paragraph(str(x['reais']), st['box']), Paragraph(str(x['recentes'] or '—'), st['box']), Paragraph(rich(resumo_bancas(x['bancas'], UN)), st['box'])] for x in ap['rank']]
            t = Table(dados, colWidths=[66 * mm, 13 * mm, 17 * mm, 74 * mm], repeatRows=1)
            t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#dfe8f5')), ('GRID', (0, 0), (-1, -1), 0.4, BORDA), ('VALIGN', (0, 0), (-1, -1), 'TOP')] + [('BACKGROUND', (0, k + 1), (-1, k + 1), COR[x['lv']]) for k, x in enumerate(ap['rank'])])); E.append(t)
        E += [PageBreak()]
        if EXT:       # Parte I: páginas em branco aqui, substituídas pelas páginas do PDF de 04/09 no fim (pypdf)
            for k in range(1, ORIG_N + 1):
                bl = [b for b, pgn in BLOCO_PAG.items() if pgn == k]
                E += ([anc('pIstart')] if k == 1 else []) + [Paragraph(''.join(f'<a name="pI{b}"/>' for b in bl) + '&nbsp;', st['txt'])] + [anc(f'pI{b}') for b in bl] + [PageBreak()]
            E += [Spacer(1, 50 * mm), Paragraph('Parte II — Itens complementares', st['capa']), Paragraph(PII_SUB, st['sub']), PageBreak()]
        pa = None
        for c in ap['caps']:
            if c.get('parte') and c['parte'] != pa: pa = c['parte']; E += [Spacer(1, 50 * mm), Paragraph(pa, st['capa']), Paragraph('Itens na ordem do edital.', st['sub']), PageBreak()]
            c = dict(c, secs=[x for x in c['secs'] if not x.get('ext')])
            if not c['secs']: continue
            h = Paragraph(f'<a name="{c["id"]}"/>{c["n"]}. {c["t"]}', st['h1'])
            E += [anc(c['id']), h, Paragraph(f'Assunto {c["n"]} do edital · {link("sumario", "↑ sumário")}', st['sel'])]
            for s in c['secs']:
                kt = KeepTogether([anc(s['id']), faixa(s['lv'], [Paragraph(f'<a name="{s["id"]}"/>{rich(s["titulo"])}', ParagraphStyle('h2c', parent=st['h2'], spaceBefore=0, spaceAfter=1)), Paragraph(f'<b>{s["nivel"]}</b>{"" if s["lv"] == 4 else " · " + str(s["reais"]) + " questões de prova real"}{" · <b>▲ " + str(s["recentes"]) + " de 2024–26</b>" if s["recentes"] else ""} · {s["ined"]} inéditas · {link("sumario", "↑ sumário")} · {treino(s)}', st['sel'])])]); E.append(kt)
                if s.get('anexo'): E.append(Paragraph(f'<b>Teoria completa nas apostilas originais:</b> {link("pI%d" % s["anexo"], "Anexo, p. " + str(PAG.get("pI%d" % s["anexo"], 0)))}', st['txt']))
                for bq in s.get('blocos', []):      # conteúdo autoral por subtópico (Contabilidade Pública): texto, tabelas, macete e pegadinha
                    E.append(Paragraph(rich(bq['titulo']), st['h3']))
                    if bq.get('atualizado'): E.append(Paragraph(f'⚠️ <b>Atualizado em {bq["atualizado"]}:</b> {rich(bq.get("motivo", ""))}', st['txt']))
                    for jj, x in enumerate(bq['lei']): E.append(Paragraph(('' if jj == 0 else '•&nbsp; ') + rich(destacar(x, s['chaves'])), st['txt'] if jj == 0 else ParagraphStyle('li', parent=st['txt'], leftIndent=10, firstLineIndent=-8)))
                    for tb_ in bq.get('tabelas', []): E += [Paragraph(rich(tb_['titulo']), st['h3']), tabela_cp(tb_), Spacer(1, 4)]
                    if bq.get('macete'): E += [caixa('Macete.', bq['macete'], colors.HexColor('#e8f5ee')), Spacer(1, 3)]
                    if bq.get('peg'): E += [caixa('Pegadinha.', bq['peg'], PEG), Spacer(1, 3)]
                if s['lei']:
                    E.append(Paragraph('Texto da lei', st['h3']))
                    for x in s['lei']: E.append(Paragraph(rich(x), ParagraphStyle('li', parent=st['txt'], leftIndent=8 if x.startswith('•') else 0)))
                elif s.get('aviso'): E.append(caixa('Atenção.', s['aviso'], PEG))
                if s['chaves']: E += [Spacer(1, 2), caixa('Palavras-chave.', ' · '.join('==' + k + '==' for k in s['chaves']), colors.HexColor('#fffbe6'))]
                if s['bancas']:
                    E.append(Paragraph('Banca / ano / quantidade', st['h3']))
                    cab = ['Ano', 'Quantidade'] if UN else ['Banca', 'Anos (quantidade)']
                    tb = Table([[Paragraph(f'<b>{c_}</b>', st['box']) for c_ in cab]] + [[Paragraph(c_, st['box']) for c_ in l] for l in tabela_bancas(s, UN)], colWidths=[40 * mm, 60 * mm] if UN else [35 * mm, 135 * mm], hAlign='LEFT')
                    tb.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#dfe8f5')), ('GRID', (0, 0), (-1, -1), 0.4, BORDA)])); E.append(tb)
                if s['pontos']:
                    E.append(Paragraph('O que a banca cobra <font size=8 color="#5b6577">(★ = pontos mais repetidos nas questões)</font>', st['h3']))
                    for x in s['pontos']: E.append(Paragraph('•&nbsp; ' + rich(x), ParagraphStyle('li2', parent=st['txt'], leftIndent=10, firstLineIndent=-8)))
                if s.get('macete'): E += [Spacer(1, 3), caixa('Macete.', s['macete'], colors.HexColor('#e8f5ee'))]
                if s.get('peg'): E += [Spacer(1, 3), caixa('Pegadinha.', s['peg'], PEG)]
            E.append(PageBreak())
        # revisão final: só os assuntos do 1º nível, com palavras-chave e os pontos ★
        E += [Paragraph('<a name="revisao"/>Revisão final — assuntos do 1º nível', st['h1']), Paragraph('Para a véspera da prova: palavras-chave e os pontos mais repetidos dos assuntos de cobrança alta.', st['sel'])]
        for c in ap['caps']:
            for s in c['secs']:
                if s['lv'] != 1: continue
                bl = [Paragraph(f'<b>{link(tid(s), rich(s["titulo"])[:120])}</b> <font size=8 color="#5b6577">· {s["reais"]} questões · {pg(tid(s))}</font>', st['box'])]
                if s['chaves']: bl.append(Paragraph('<b>Chaves:</b> ' + rich(' · '.join('==' + k + '==' for k in s['chaves'][:6])), st['box']))
                for x in [y for y in s['pontos'] if y.startswith('★')][:3]: bl.append(Paragraph('•&nbsp; ' + rich(x[2:]), ParagraphStyle('rv', parent=st['box'], leftIndent=8, firstLineIndent=-8)))
                if s.get('ext'): bl.append(Paragraph(PI_NOTA, st['box']))
                E += [faixa(1, bl), Spacer(1, 3)]
        E += [PageBreak(), Paragraph('Fontes', st['h1']), Spacer(1, 6)] + [Paragraph('•&nbsp; ' + rich(f), st['txt']) for f in ap['fontes']]
        if ANX:       # Anexo: as 8 apostilas antigas convertidas em texto (títulos, parágrafos, destaques e tabelas), editáveis como o resto
            E += [PageBreak(), Spacer(1, 40 * mm), Paragraph('Anexo — Apostilas originais', st['capa']), Paragraph(PII_SUB, st['sub'])]
            for i, ax in enumerate(ap['anexo_blocos'], 1):
                E += [PageBreak(), anc(f'pI{i}'), Paragraph(f'<a name="pI{i}"/>{i}. {rich(ax["titulo"])}', st['h1']), Paragraph(f'Anexo · {link("sumario", "↑ sumário")}', st['sel'])]
                for b in ax['blocos']:
                    if b[0] == 'h': E.append(Paragraph(rich(limpa(b[2])), st['h3'] if b[1] <= 3 else ParagraphStyle('h4a', parent=st['txt'], fontName='DJ-B', spaceBefore=4)))
                    elif b[0] == 'p': E.append(Paragraph(rich(limpa(b[1])), st['txt']))
                    elif b[0] == 'q': E += [caixa('', limpa(b[1]), FUNDO), Spacer(1, 3)]
                    elif b[0] == 't':
                        rows = b[1]; n_ = max(len(r) for r in rows)
                        dados = [[Paragraph(('<b>%s</b>' if k == 0 else '%s') % rich(limpa(c)), st['box']) for c in r + [''] * (n_ - len(r))] for k, r in enumerate(rows)]
                        tb = Table(dados, colWidths=[170 * mm / n_] * n_, repeatRows=1)
                        tb.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#dfe8f5')), ('GRID', (0, 0), (-1, -1), 0.4, BORDA), ('VALIGN', (0, 0), (-1, -1), 'TOP')])); E += [tb, Spacer(1, 4)]
        return E
    doc.build(construir_E()); TOT[0] = doc.page      # 1ª passagem: descobre a página de cada assunto e o total
    doc = Doc(pdf, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm, title=f'{ap["nome"]} — Apostila do edital SEEC-DF', author='IAC')
    doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')], onPage=rodape)])
    for _k in range(3):      # 2ª passagem em diante: sumário e ranking com o nº da página; repete se o total de páginas mudar
        doc = Doc(pdf, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm, title=f'{ap["nome"]} — Apostila do edital SEEC-DF', author='IAC')
        doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')], onPage=rodape)])
        ant = TOT[0]; doc.build(construir_E()); TOT[0] = doc.page
        if TOT[0] == ant: break
    if EXT:
        from pypdf import PdfReader, PdfWriter
        w = PdfWriter(clone_from=PdfReader(pdf)); i0 = PAG['pIstart'] - 1
        os_ = []
        for pth, n_ in ORIGS:
            r_ = PdfReader(pth); assert len(r_.pages) == n_, 'o PDF incluído mudou de tamanho: ' + pth; os_ += list(r_.pages)
        from pypdf.generic import NameObject
        extra = []
        for k in range(ORIG_N):       # conteúdo e recursos da página original passam para a página em branco (anotações/links do sumário ficam); um só conjunto de fontes
            src = w.add_page(os_[k]); ph = w.pages[i0 + k]
            ph[NameObject('/Contents')] = src.raw_get('/Contents'); ph[NameObject('/Resources')] = src.raw_get('/Resources'); extra.append(len(w.pages) - 1)
        for ix in sorted(extra, reverse=True): w.remove_page(ix)
        w.compress_identical_objects(remove_identicals=True, remove_orphans=True)      # fontes repetidas das 43 páginas viram uma só
        w.write(pdf)
    EM = {1: '🔴', 2: '🟡', 3: '🟢', 4: '⚪'}
    def slug(t): return re.sub(r'\s+', '-', re.sub(r'[^\w\s-]', '', plano(t).lower().strip()))
    L = [f'# {ap["nome"]}', '', '## Sumário', '', f'🔴 1º nível: {faixas_txt(lg_)[0]} · 🟡 2º nível: {faixas_txt(lg_)[1]} · 🟢 3º nível: {faixas_txt(lg_)[2]} · ⚪ Questões Inéditas: só inéditas, sem prova real (pontuação por assunto: questões de prova real da banca {BANCA_ALVO} + metade das demais; ▲ = com questões de 2024 a 2026)', '']
    if EXT: L += ['**Parte I** (' + PI_MD + '):', ''] + [f'- {EM[x["lv"]]} {plano(x["titulo"])} · {"Questões Inéditas" if x["lv"] == 4 else x["reais"]}{" · ▲" + str(x["recentes"]) if x["recentes"] else ""}' for c in ap['caps'] for x in c['secs'] if x.get('ext')] + ['', '**Parte II** (itens complementares):', '']
    pa = None
    for c in ap['caps']:
        if c.get('parte') and c['parte'] != pa: pa = c['parte']; L += ['', f'**{pa}**', '']
        ss = [x for x in c['secs'] if not x.get('ext')]
        if not ss: continue
        L.append(f'- **[{c["n"]}. {c["t"]}](#{slug(str(c["n"]) + ". " + c["t"])})**')
        L += [f'  - {EM[x["lv"]]} [{plano(x["titulo"])}](#{slug(x["titulo"])}) · {"Questões Inéditas" if x["lv"] == 4 else x["reais"]}{" · ▲" + str(x["recentes"]) if x["recentes"] else ""}' for x in ss]
    L.append('')
    if ap.get('rank'): L += ['## Assuntos mais cobrados', '', '| Assunto | Qtd | ▲ 2024–26 | ' + ('Ano (quantidade)' if un_ else 'Banca: ano (quantidade)') + ' |', '|---|---|---|---|'] + [f'| {EM[x["lv"]]} {plano(x["titulo"])[:110]} | {x["reais"]} | {x["recentes"] or "—"} | {resumo_bancas(x["bancas"], un_)} |' for x in ap['rank']] + ['']
    pa = None
    for c in ap['caps']:
        if c.get('parte') and c['parte'] != pa: pa = c['parte']; L += [f'## {pa}', '']
        if not [x for x in c['secs'] if not x.get('ext')]: continue
        L += [f'## {c["n"]}. {c["t"]}', '']
        for s in [x for x in c['secs'] if not x.get('ext')]:
            L += [f'### {s["titulo"]}', '', f'{EM[s["lv"]]} **{s["nivel"]}**{"" if s["lv"] == 4 else " · " + str(s["reais"]) + " questões de prova real"}{" · ▲ " + str(s["recentes"]) + " de 2024–26" if s["recentes"] else ""} · {s["ined"]} inéditas · {treino(s, True)}', '']
            if s.get('anexo'): L += [f'**Teoria completa:** [apostila original no Anexo](#{slug(str(s["anexo"]) + ". " + ap["anexo_blocos"][s["anexo"] - 1]["titulo"])})', '']
            if s['chaves']: L += ['**Palavras-chave:** ' + ' · '.join(s['chaves']), '']
            if s['bancas']: L += ['**Banca / ano / quantidade**', '', '| ' + ' | '.join(['Ano', 'Quantidade'] if un_ else ['Banca', 'Anos (quantidade)']) + ' |', '|---|---|'] + ['| ' + ' | '.join(l) + ' |' for l in tabela_bancas(s, un_)] + ['']
            for bq in s.get('blocos', []):
                L += [f'**{plano(bq["titulo"])}**', ''] + ([f'⚠️ **Atualizado em {bq["atualizado"]}:** {plano(bq.get("motivo", ""))}', ''] if bq.get('atualizado') else []) + [f'- {plano(x)}' for x in bq['lei']] + ['']
                for tb_ in bq.get('tabelas', []): L += [f'**{plano(tb_["titulo"])}**', '', '| ' + ' | '.join(tb_['cab']) + ' |', '|' + '---|' * len(tb_['cab'])] + ['| ' + ' | '.join(plano(x) for x in l) + ' |' for l in tb_['linhas']] + ['']
                if bq.get('macete'): L += [f'> Macete: {plano(bq["macete"])}', '']
                if bq.get('peg'): L += [f'> Pegadinha: {plano(bq["peg"])}', '']
            if s['lei']: L += ['**Texto da lei**', ''] + [('  - ' + plano(x[1:].strip()) if x.startswith('•') else '- ' + plano(x)) for x in s['lei']] + ['']
            elif s.get('aviso'): L += [f'> Atenção: {plano(s["aviso"])}', '']
            if s['pontos']: L += ['**O que a banca cobra**', ''] + [f'- {plano(x)}' for x in s['pontos']] + ['']
            if s.get('macete'): L += [f'> Macete: {plano(s["macete"])}', '']
            if s.get('peg'): L += [f'> Pegadinha: {plano(s["peg"])}', '']
    if ap.get('anexo_blocos'):
        import importlib.util
        sp_ = importlib.util.spec_from_file_location('pdfb', os.path.join(RAIZ, 'tools', 'pdf_para_blocos.py')); pdfb = importlib.util.module_from_spec(sp_); sp_.loader.exec_module(pdfb)
        L += ['', '## Anexo — Apostilas originais', '', PII_SUB, '']
        for i, ax in enumerate(ap['anexo_blocos'], 1): L += [f'### {i}. {ax["titulo"]}', '', pdfb.blocos_para_md([tuple(b) for b in ax['blocos']], base=2), '']
    open(md, 'w', encoding='utf-8').write('\n'.join(L))
FONTES_BASE = ['Textos das leis consolidados e carregados na plataforma (Planalto, Senado e SINJ-DF); o dispositivo citado em cada tópico vem desse texto.',
               'Resoluções das questões da lista de D.Tributário (⚖️ dispositivo, 📌 regra, 🪤 armadilha, 💡 macete).']
def construir_cp():       # Contabilidade Pública: conteúdo autoral de tools/apostila_cp_dados.py + estatística das questões da lista
    import importlib.util
    sp = importlib.util.spec_from_file_location('cpd', os.path.join(RAIZ, 'tools', 'apostila_cp_dados.py')); d = importlib.util.module_from_spec(sp); sp.loader.exec_module(d)
    HJ = HOJE.strftime('%d/%m/%Y'); por = collections.OrderedDict(); caps = collections.OrderedDict()
    for q in Q: por.setdefault(q['ass'].split(' ')[0], []).append(q)
    for n_, t_, fs in d.EDITAL:
        qs = por.get(n_, [])
        if not qs: continue
        rot = f'{n_} {t_}'; cn = int(n_.split('.')[0]); ct = t_.split(':')[0] if ('.' in n_ and ':' in t_) else t_
        sec = secao(rot, qs, 0, {}, 0, 8); sec['nivel'] = None; sec['sem_texto'] = False; sec['blocos'] = []
        for f in fs:
            k, _, sj = f.partition(':'); sel = [int(x) for x in sj.split(',')] if sj else None
            for j, b in enumerate(d.F[k]['secs']):
                if sel is not None and j not in sel: continue
                bq = dict(titulo=b['titulo'], lei=b['lei'], tabelas=b.get('tabelas', []), macete=b.get('macete'), peg=b.get('peg'))
                try:
                    if (HOJE - datetime.date.fromisoformat(b['atualizado'])).days <= 90: bq.update(atualizado=b['atualizado'].split('-')[2] + '/' + b['atualizado'].split('-')[1] + '/' + b['atualizado'].split('-')[0], motivo=b.get('motivo', ''))
                except Exception: pass
                sec['blocos'].append(bq)
        caps.setdefault(cn, dict(n=cn, t=ct, secs=[]))['secs'].append(sec)
    todas = [x for c in caps.values() for x in c['secs']]; leg = niveis(todas)
    for k, x in enumerate(todas): x['id'] = f'scp{k}'
    for c in caps.values(): c['id'] = f'ccp{c["n"]}'
    rank = sorted([x for x in todas if x['reais']], key=lambda x: -x['score'])
    intro = ['Organizada pelos itens e subitens do edital de **Contabilidade Pública** (SEEC-DF 2019). Cada assunto traz o **resumo** da norma, tabelas de consulta, **palavras-chave**, os **pontos mais cobrados (★)**, a **pegadinha**, o **macete** e a estatística **Banca / ano / quantidade** das questões de prova real.']
    fontes = ['MCASP (Manual de Contabilidade Aplicada ao Setor Público), STN/Tesouro Transparente; NBC TSP (Estrutura Conceitual, 01, 03, 07, 08, 11, 12 e demais), CFC; Lei 4.320/1964 e LRF (LC 101/2000), Planalto.',
              f'Conferência em {HJ}: MCASP 11ª edição (Portaria Conjunta STN/SOF 26/2024, Parte I aplicada desde 1/1/2025) confirmada em fonte oficial; não foi possível confirmar se há edição mais nova. NBC TSP 34 (custos, em vigor desde 1/1/2024), conforme CFC.',
              'ATENÇÃO: em março de 2026 o CFC publicou 30 normas NBC TSP revisadas (R1, alinhadas ao Ipsasb), entre elas as NBC TSP 3, 4, 5, 6 e 8 a 33, além da NBC TSP 37 (ativo imobilizado). A página do CFC não informa a data de vigência nem o que mudou: o conteúdo desta apostila segue as versões anteriores e **deve ser conferido** nos textos R1 (cfc.org.br) antes da prova.',
              f'Resoluções das {len(Q)} questões da lista de Contabilidade Pública (⚖️ dispositivo, 📌 regra, 🪤 armadilha, 💡 macete). Conferência das normas em {HJ}; confira sempre a edição vigente antes da prova.']
    return dict(nome='Contabilidade Pública', materia='Contabilidade Pública', site='Contabilidade Pública', sub='MCASP, NBC TSP, Lei 4.320/1964 e LRF, pelos itens do edital', intro=intro, rank=rank, leg=leg, caps=[caps[k] for k in sorted(caps)], fontes=fontes), 'contabilidade-publica', 'Contabilidade_Publica_apostila'
def construir(cod):
    global ORIGS, ORIG_N, BLOCO_PAG, PI_TIT, PI_NOTA, PII_SUB, PI_MD
    if cod == 'cp': return construir_cp()
    if cod == 'civ':      # Parte I = os 8 PDFs de Direito Civil já existentes (sem alteração); Parte II = itens do edital que eles não cobrem
        ORIGS = []; ORIG_N = 0; BLOCO_PAG = {}
        PI_TIT = 'Parte I — Apostilas de Direito Civil (8 PDFs), incluídas sem alteração'; PI_NOTA = 'Conteúdo na Parte I (apostila de Direito Civil), página indicada acima.'
        PII_SUB = 'As 8 apostilas de Direito Civil que já existiam (LINDB, pessoas naturais, domicílio, pessoas jurídicas, bens, negócio jurídico, atos ilícitos e responsabilidade civil, prescrição e decadência), convertidas em texto editável.'
    if cod == 'dt':
        mat, cob = 'Direito Tributário', set(); nome = 'Direito Tributário'; slug = 'd-tributario'; arq = 'Direito_Tributario_apostila'
        sub = 'Apostila completa: a apostila de estudo ativo de 04/09 (Parte I, sem alteração) e os itens do edital que ela não cobre (Parte II): CTN, fontes, crédito tributário, lançamento, garantias, administração e dívida ativa'
        intro = ['Reúne em **uma só apostila** o Direito Tributário. A **Parte I** é a apostila de estudo ativo de 04/09, incluída **sem alteração** (itens 1, 3.1 a 3.4, 4.2, 4.3, 4.6.2 e 5). A **Parte II** traz os demais itens do edital, sem repetir o conteúdo da Parte I.',
                 'Na Parte II, cada assunto traz o **texto literal** dos artigos mais cobrados, as **palavras-chave**, as **regras** que a banca explora (★ = mais repetidas), a **pegadinha** e o **macete**, o **nível de cobrança** (vermelho = alta, amarelo = média, verde = baixa), a tabela **Banca / ano / quantidade**, o selo **▲ recente** (2024 a 2026) e o botão **➤ Treinar este assunto**. O sumário e o ranking cobrem os dois blocos, com link para a página.']
        kart, cap, npts = 5, 1100, 8
    elif cod == 'civ':
        mat, cob = 'Direito Civil', set(); nome = 'Direito Civil'; slug = 'direito-civil'; arq = 'Direito_Civil_apostila'
        sub = 'Apostila completa pelos 20 itens do edital, com as 8 apostilas originais em anexo: LINDB, pessoas, bens, negócio jurídico, obrigações, contratos, direitos reais, posse, família e sucessões'
        intro = ['Reúne em **uma só apostila** o Direito Civil, organizada pelos 20 itens do edital. **Todos os assuntos seguem o mesmo padrão**: **nível de cobrança** (vermelho = alta, amarelo = média, verde = baixa; **cinza = só questões inéditas**, que não contam), quantidade de questões de prova real e **Banca / ano / quantidade**, **texto literal** dos artigos mais cobrados, **palavras-chave**, **regras** que a banca explora (★ = mais repetidas), **pegadinha**, **macete** e botão ➤ Treinar.',
                 'As 8 apostilas de Direito Civil que já existiam (LINDB, pessoas naturais, domicílio, pessoas jurídicas, bens, negócio jurídico, atos ilícitos e responsabilidade civil, prescrição e decadência) seguem no **Anexo**, no fim, convertidas em **texto editável** (não são mais páginas de PDF); cada assunto coberto por elas traz o link “Teoria completa” para o texto no Anexo.']
        kart, cap, npts = 8, 1700, 12
    else:
        mat, cob = 'Legislação Tributária', set(); nome = 'Legislação Tributária do DF'; slug = 'legislacao-tributaria'; arq = 'Legislacao_Tributaria_apostila'
        sub = 'Legislação distrital e normas aplicáveis ao DF: LC 4/1994, ICMS, ISS, IPVA, ITCD, ITBI, TLP, CIP, contribuição de melhoria, parcelamento, convênios, Simples Nacional e processo administrativo fiscal'
        intro = ['Organizada pelos 22 itens de **Legislação Tributária** do edital. Cada assunto traz o **texto literal** dos artigos mais cobrados, as **regras** que a banca explora, a **pegadinha** e o **macete**.',
                 '**Atenção às fontes:** o RICMS-DF (Decreto 18.955/1997), o Ajuste SINIEF 07/2005 e o Decreto 23.499/2002 não têm texto oficial integral carregado (o SINJ traz só a redação original do RICMS; o CONFAZ não abriu; o Decreto 23.499 está em compilação não oficial). Nesses assuntos, o conteúdo vem das questões; **confira o texto vigente** na fonte oficial.']
        kart, cap, npts = 8, 1700, 12      # completa: mais artigos, mais texto e mais regras por assunto
    itens, mp, por = montar(mat, cob)
    pedidos = {(sg, n) for qs in por.values() for q in qs for sg, n in q['arts']}; tx = textos(pedidos)
    caps = collections.OrderedDict()
    for rot, qs in por.items():
        n = int(num(rot).split('.')[0]); t = next(tt for nn, tt, ss in itens if nn == n); sec = secao(rot, qs, kart, tx, cap, npts)
        sec['nivel'] = None
        COB_ = COB_BLOCO if cod == 'dt' else {}
        if cod == 'civ' and num(rot) in COB_CIV: sec['anexo'] = COB_CIV[num(rot)]
        if num(rot) in COB_:      # conteúdo já está na Parte I (apostila de 04/09): aqui só estatística, nível e link
            sec.update(ext=COB_[num(rot)], lei=[], pontos=[], chaves=[], sem_texto=False); sec.pop('peg', None); sec.pop('macete', None)
        if sec['sem_texto'] and not sec.get('ext'): sec['aviso'] = 'Texto da norma não carregado na plataforma: o conteúdo abaixo vem das resoluções das questões. Confira o dispositivo na fonte oficial.'
        caps.setdefault(n, dict(n=n, t=t, secs=[]))['secs'].append(sec)
    def chave(s): return [int(x) for x in re.findall(r'\d+', num(s['titulo']))]
    for c in caps.values(): c['secs'].sort(key=chave)
    todas = [x for c in caps.values() for x in c['secs']]; leg = niveis(todas)
    for k, x in enumerate(todas): x['id'] = f's{cod}{k}'
    for c in caps.values(): c['id'] = f'c{cod}{c["n"]}'
    rank = [] if cod == 'civ' else sorted([x for x in todas if x['reais']], key=lambda x: -x['score'])      # Direito Civil: sem páginas de ranking (usuário, 09/12/2026)
    return dict(anexo=(cod == 'civ'), anexo_blocos=(json.load(open(os.path.join(RAIZ, 'tools', 'apostila_civ_anexo.json'), encoding='utf-8')) if cod == 'civ' else None), site=('Direito Civil' if cod == 'civ' else MATERIA_SITE), nome=nome, materia=mat, sub=sub, intro=intro, rank=rank, leg=leg, caps=[caps[k] for k in sorted(caps)], fontes=FONTES_BASE[:1] + ['Resoluções das questões da lista de D.Tributário classificadas nos itens da Legislação Tributária do edital (⚖️ dispositivo, 📌 regra, 🪤 armadilha, 💡 macete).'] * (cod == 'lt') + ([f'Resoluções das questões da lista de Direito Civil (⚖️ dispositivo, 📌 regra, 🪤 armadilha, 💡 macete). Conferência em {HOJE.strftime("%d/%m/%Y")}: o texto do Código Civil carregado é o consolidado vigente (Normas.leg.br, Senado); a reforma do Código Civil (PL 4/2025) segue em tramitação no Senado e **não está em vigor**; não encontrei alteração recente da LINDB. Confira sempre o texto vigente no Planalto antes da prova.'] if cod == 'civ' else FONTES_BASE[1:] * (cod != 'lt')) + (['Texto consolidado dos tributos distritais: SINJ-DF (sinj.df.gov.br), sem as redações revogadas.'] if cod == 'lt' else ['Código Civil (Lei 10.406/2002), LINDB (Decreto-Lei 4.657/1942) e demais normas do edital, texto consolidado (Planalto e Senado).'] if cod == 'civ' else ['Código Tributário Nacional (Lei 5.172/1966) e Constituição Federal, texto consolidado (Planalto e Senado).'])), slug, arq
def niveis(todas):         # nível 1/2/3 pela amplitude (mín–máx) da pontuação, em 3 faixas iguais (banca-alvo = 1 ponto; demais = 0,5)
    com = [x for x in todas if x['reais'] > 0]      # inéditas não contam: item só com inéditas fica cinza e fora da amplitude
    lo = min(x['score'] for x in com); hi = max(x['score'] for x in com); t = (hi - lo) / 3; c1, c2 = hi - t, lo + t
    NOM = {1: '1º nível — cobrança alta', 2: '2º nível — cobrança média', 3: '3º nível — cobrança baixa', 4: 'Questões Inéditas'}
    for x in todas: x['lv'] = 4 if x['reais'] == 0 else (1 if x['score'] >= c1 else (2 if x['score'] >= c2 else 3)); x['nivel'] = NOM[x['lv']]
    un = {b for x in todas for (b, _), _n in x['bancas']}
    return dict(lo=lo, hi=hi, c1=c1, c2=c2, unica=next(iter(un)) if len(un) == 1 else None)
def fmt(v): return str(int(v)) if float(v).is_integer() else f'{v:.1f}'.replace('.', ',')
def faixas_txt(lg):       # texto das 3 faixas de pontuação
    a, b = math.ceil(lg['c2'] * 2) / 2, math.ceil(lg['c1'] * 2) / 2; return (f'{fmt(b)} a {fmt(lg["hi"])} pts', f'{fmt(a)} a {fmt(b - .5)} pts', f'{fmt(lg["lo"])} a {fmt(a - .5)} pts')
def publicar(slug, arq, nome, titulo_botao, materia='D.Tributário'):
    pdf = f'apostilas/{slug}/{arq}.pdf'; kb = round(os.path.getsize(os.path.join(RAIZ, pdf)) / 1024)
    ap = os.path.join(RAIZ, 'js', 'apostilas-dados.js'); a = open(ap, encoding='utf-8').read()
    for velho in ANTIGOS: a = re.sub(r' \{\s*"m": "%s",\s*"t": "[^"]*",\s*"id": "[^"]*",\s*"kb": \d+,\s*"url": "%s",\s*"local": true\s*\},?\n' % (re.escape(materia), re.escape(velho)), '', a)
    reg = {"m": materia, "t": titulo_botao, "id": "", "kb": kb, "url": pdf, "local": True}
    bloco = ' ' + json.dumps(reg, ensure_ascii=False, indent=1).replace('\n', '\n ')
    if pdf in a: a = re.sub(r' \{\s*"m": "%s",\s*"t": "[^"]*",\s*"id": "",\s*"kb": \d+,\s*"url": "%s",\s*"local": true\s*\},?\n' % (re.escape(materia), re.escape(pdf)), lambda _m: bloco + ',\n', a, count=1)
    else: a = re.sub(r',?\s*\n\];\n', lambda _m: ',\n' + bloco + '\n];\n', a, count=1)
    open(ap, 'w', encoding='utf-8').write(a); return kb
ANTIGOS = ['apostilas/d-tributario/Direito_Tributario_itens_complementares.pdf', 'apostilas/d-tributario/Direito_e_Legislacao_Tributaria_apostila.pdf', 'apostilas/d-tributario-direito-tributario-04-09.pdf']      # botões que esta geração substitui
for cod in (['dt', 'lt'] if QUAL in ('todas', 'uni') else [QUAL]):
    ap, slug, arq = construir(cod)
    if cod == 'civ': ANTIGOS += ['apostilas/' + a + '.pdf' for a, _ in CIV_PDFS]
    os.makedirs(os.path.join(RAIZ, 'apostilas', slug), exist_ok=True)
    pdf = os.path.join(RAIZ, 'apostilas', slug, arq + '.pdf'); render(ap, pdf, pdf[:-4] + '.md')
    kb = publicar(slug, arq, ap['nome'], ap['nome'] + (' — apostila completa (04/09 + itens complementares)' if cod == 'dt' else ' — apostila completa (todos os itens do edital + anexo)' if cod == 'civ' else ' — apostila por itens do edital (SEEC-DF)' if cod == 'cp' else ' — apostila por itens do edital'), ap['materia'] if cod in ('cp', 'civ') else 'D.Tributário')
    print(cod, '| capítulos', len(ap['caps']), '| seções', sum(len(c['secs']) for c in ap['caps']), '| PDF', kb, 'KB')
for velho in ['apostilas/d-tributario/Direito_Tributario_itens_complementares', 'apostilas/d-tributario/Direito_e_Legislacao_Tributaria_apostila']:      # arquivos das versões anteriores, substituídos
    for ext in ('.pdf', '.md'):
        f = os.path.join(RAIZ, velho + ext)
        if os.path.exists(f): os.remove(f)
