#!/usr/bin/env python3
"""Gera as apostilas de Direito Tributário (itens do edital que a apostila de 04/09 não cobre) e de Legislação Tributária
(edital SEEC-DF 2019) a partir da lista final de questões e dos textos de lei já carregados na plataforma (js/*-texto.js).
Conteúdo = texto literal dos artigos mais cobrados + regras (📌), armadilhas (🪤) e macetes (💡) das resoluções; nada é inventado.
Saída: apostilas/<slug>/<Nome>_apostila.pdf + .md ao lado e o botão em js/apostilas-dados.js (padrão da Lei 4.717: só PDF + botão).
Uso: python3 tools/gerar_apostila_trib.py <lista_final.md> [dt|lt|todas]"""
import re, os, sys, json, datetime, unicodedata, subprocess, collections
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); HOJE = datetime.date.today()
LISTA = sys.argv[1]; QUAL = sys.argv[2] if len(sys.argv) > 2 else 'todas'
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
COBERTAS_DT = {'1.1', '1.2', '3.1', '3.2', '3.3', '3.4', '4.2', '4.3', '4.6.2', '5'}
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
    s = dict(chaves=chaves, titulo=rot, lei=lei, pontos=pontos, sem_texto=not lei, n=len(qs), reais=len(reais), ined=len(qs) - len(reais), bancas=cb.most_common())
    pg = dedup([x for q in qs for x in q['peg']], 2, 200); mc = dedup([x for q in qs for x in q['mac']], 2, 120)
    if pg: s['peg'] = ' '.join(pg)
    if mc: s['macete'] = ' '.join(mc)
    return s
def resumo_bancas(bancas, maxn=3):      # [((banca, ano), qtd)] -> 'CEBRASPE 2024 (3); FGV 2023 (1)'
    return '; '.join(f'{b} {a} ({n})' for (b, a), n in bancas[:maxn]) + (f'; +{len(bancas) - maxn} outras' if len(bancas) > maxn else '') if bancas else '—'
def tabela_bancas(sec, maxl=8):        # linhas Banca | Ano | Quantidade (questões de prova real)
    ls = [[b, a, str(n)] for (b, a), n in sec['bancas'][:maxl]]
    r = sum(n for _, n in sec['bancas'][maxl:])
    if r: ls.append(['Demais', '—', str(r)])
    return ls
# ---- renderização (mesmo padrão visual da apostila de Direito Penal) ----
def plano(t):
    t = re.sub(r'==(.+?)==', r'\1', t); t = re.sub(r'\*\*(.+?)\*\*', r'\1', t); t = re.sub(r'~~(.+?)~~', r'\1', t); return t
def render(ap, pdf, md):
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
    def rich(t):
        t = t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        t = re.sub(r'==(.+?)==', r'<b><font backColor="#fff3b0">\1</font></b>', t); t = re.sub(r'~~(.+?)~~', r'<u>\1</u>', t); return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    class Num(rl_canvas.Canvas):
        def __init__(s, *a, **k): rl_canvas.Canvas.__init__(s, *a, **k); s._p = []
        def showPage(s): s._p.append(dict(s.__dict__)); s._startPage()
        def save(s):
            n = len(s._p)
            for p in s._p:
                s.__dict__.update(p); s.setFont('DJ', 8); s.setFillColor(CZ); s.drawCentredString(A4[0] / 2, 12 * mm, f'{ap["nome"]} — edital SEEC-DF · página {s._pageNumber} de {n}'); rl_canvas.Canvas.showPage(s)
            rl_canvas.Canvas.save(s)
    def caixa(rot, texto, cor):
        t = Table([[Paragraph(f'<b>{rot}</b> {rich(texto)}', st['box'])]], colWidths=[170 * mm])
        t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), cor), ('BOX', (0, 0), (-1, -1), 0.5, BORDA), ('LEFTPADDING', (0, 0), (-1, -1), 8), ('RIGHTPADDING', (0, 0), (-1, -1), 8), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5)])); return t
    doc = BaseDocTemplate(pdf, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm, title=f'{ap["nome"]} — Apostila do edital SEEC-DF', author='IAC')
    doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')])])
    E = [Spacer(1, 30 * mm), Paragraph('M A T E R I A L &nbsp; D E &nbsp; E S T U D O', st['kick']), Paragraph(ap['nome'], st['capa']), Paragraph(ap['sub'], st['sub']),
         Paragraph(f'Organizada pelos itens do edital de {ap["materia"]} (SEEC-DF 2019, Auditor Fiscal da Receita do DF). Conferido em {HOJE.strftime("%d/%m/%Y")}.', st['meta']), Spacer(1, 8 * mm)]
    for p in ap['intro']: E.append(Paragraph(rich(p), st['txt']))
    E += [PageBreak(), Paragraph('Sumário — itens do edital', st['h1']), Spacer(1, 6)] + [Paragraph(f'{c["n"]}. {c["t"]}', st['sum']) for c in ap['caps']]
    if ap.get('rank'):
        E += [PageBreak(), Paragraph('Assuntos mais cobrados', st['h1']), Paragraph('Ordem pela quantidade de questões de prova real (as inéditas não entram). Estude primeiro o topo da lista.', st['sel'])]
        dados = [[Paragraph('<b>Assunto</b>', st['box']), Paragraph('<b>Qtd</b>', st['box']), Paragraph('<b>Banca / ano (quantidade)</b>', st['box'])]] + [[Paragraph(rich(x['titulo'])[:110], st['box']), Paragraph(str(x['reais']), st['box']), Paragraph(rich(resumo_bancas(x['bancas'])), st['box'])] for x in ap['rank'] if x['reais']]
        t = Table(dados, colWidths=[78 * mm, 12 * mm, 80 * mm], repeatRows=1)
        t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#dfe8f5')), ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, FUNDO]), ('GRID', (0, 0), (-1, -1), 0.4, BORDA), ('VALIGN', (0, 0), (-1, -1), 'TOP')])); E.append(t)
    E += [Spacer(1, 8), caixa('Como usar.', 'Estude o texto da lei, leia as regras que a banca cobra e resolva em seguida as questões do mesmo assunto. Valores e prazos mudam por reforma: **confira o vigente** na fonte oficial antes da prova.', FUNDO), PageBreak()]
    for c in ap['caps']:
        E += [Paragraph(f'{c["n"]}. {c["t"]}', st['h1']), Paragraph(f'Assunto {c["n"]} do edital', st['sel'])]
        for s in c['secs']:
            E.append(KeepTogether([Paragraph(s['titulo'], st['h2']), Paragraph(f'<b>{s["nivel"]}</b> · {s["reais"]} questões de prova real · {s["ined"]} inéditas', st['sel'])]))
            if s['lei']:
                E.append(Paragraph('Texto da lei', st['h3']))
                for x in s['lei']: E.append(Paragraph(rich(x), ParagraphStyle('li', parent=st['txt'], leftIndent=8 if x.startswith('•') else 0)))
            elif s.get('aviso'): E.append(caixa('Atenção.', s['aviso'], PEG))
            if s['chaves']: E += [Spacer(1, 2), caixa('Palavras-chave.', ' · '.join('==' + k + '==' for k in s['chaves']), colors.HexColor('#fffbe6'))]
            if s['bancas']:
                E.append(Paragraph('Banca / ano / quantidade', st['h3']))
                tb = Table([[Paragraph('<b>Banca</b>', st['box']), Paragraph('<b>Ano</b>', st['box']), Paragraph('<b>Quantidade</b>', st['box'])]] + [[Paragraph(c, st['box']) for c in l] for l in tabela_bancas(s)], colWidths=[90 * mm, 30 * mm, 30 * mm], hAlign='LEFT')
                tb.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#dfe8f5')), ('GRID', (0, 0), (-1, -1), 0.4, BORDA)])); E.append(tb)
            if s['pontos']:
                E.append(Paragraph('O que a banca cobra <font size=8 color="#5b6577">(★ = pontos mais repetidos nas questões)</font>', st['h3']))
                for x in s['pontos']: E.append(Paragraph('•&nbsp; ' + rich(x), ParagraphStyle('li2', parent=st['txt'], leftIndent=10, firstLineIndent=-8)))
            if s.get('macete'): E += [Spacer(1, 3), caixa('Macete.', s['macete'], colors.HexColor('#e8f5ee'))]
            if s.get('peg'): E += [Spacer(1, 3), caixa('Pegadinha.', s['peg'], PEG)]
        E.append(PageBreak())
    E += [Paragraph('Fontes', st['h1']), Spacer(1, 6)] + [Paragraph('•&nbsp; ' + rich(f), st['txt']) for f in ap['fontes']]
    doc.build(E, canvasmaker=Num)
    L = [f'# {ap["nome"]}', '']
    if ap.get('rank'): L += ['## Assuntos mais cobrados', '', '| Assunto | Qtd | Banca / ano (quantidade) |', '|---|---|---|'] + [f'| {plano(x["titulo"])[:110]} | {x["reais"]} | {resumo_bancas(x["bancas"])} |' for x in ap['rank'] if x['reais']] + ['']
    for c in ap['caps']:
        L += [f'## {c["n"]}. {c["t"]}', '']
        for s in c['secs']:
            L += [f'### {s["titulo"]}', '', f'**{s["nivel"]}** · {s["reais"]} questões de prova real · {s["ined"]} inéditas', '']
            if s['chaves']: L += ['**Palavras-chave:** ' + ' · '.join(s['chaves']), '']
            if s['bancas']: L += ['**Banca / ano / quantidade**', '', '| Banca | Ano | Quantidade |', '|---|---|---|'] + ['| ' + ' | '.join(l) + ' |' for l in tabela_bancas(s)] + ['']
            if s['lei']: L += ['**Texto da lei**', ''] + [('  - ' + plano(x[1:].strip()) if x.startswith('•') else '- ' + plano(x)) for x in s['lei']] + ['']
            elif s.get('aviso'): L += [f'> Atenção: {plano(s["aviso"])}', '']
            if s['pontos']: L += ['**O que a banca cobra**', ''] + [f'- {plano(x)}' for x in s['pontos']] + ['']
            if s.get('macete'): L += [f'> Macete: {plano(s["macete"])}', '']
            if s.get('peg'): L += [f'> Pegadinha: {plano(s["peg"])}', '']
    open(md, 'w', encoding='utf-8').write('\n'.join(L))
FONTES_BASE = ['Textos das leis consolidados e carregados na plataforma (Planalto, Senado e SINJ-DF); o dispositivo citado em cada tópico vem desse texto.',
               'Resoluções das 1.472 questões da lista de D.Tributário (⚖️ dispositivo, 📌 regra, 🪤 armadilha, 💡 macete).']
def construir(cod):
    if cod == 'dt':
        mat, cob = 'Direito Tributário', COBERTAS_DT; nome = 'Direito Tributário — itens complementares'; slug = 'd-tributario'; arq = 'Direito_Tributario_itens_complementares'
        sub = 'Itens do edital que a apostila de 04/09 não cobre: CTN (obrigação, fato gerador, sujeição passiva, responsabilidade, crédito, lançamento, suspensão, exclusão, extinção, garantias, administração, dívida ativa) e fontes do direito'
        intro = ['Esta apostila **complementa** a apostila "Direito Tributário (04/09)", que já cobre os itens 1 (conceito e fontes), 3.1 a 3.4 (princípios, limitações, competência e repartição), 4.2 e 4.3 (tributo e espécies), 4.6.2 (impostos por ente) e 5 (taxas e contribuição de melhoria). Aqui entram só os demais itens, sem repetir aquele conteúdo.',
                 'Cada assunto traz o **texto literal** dos artigos mais cobrados, as **regras** que a banca explora, a **pegadinha** e o **macete**, extraídos do texto da lei carregado na plataforma e das resoluções das questões.']
        kart, cap, npts = 5, 1100, 8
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
        if sec['sem_texto']: sec['aviso'] = 'Texto da norma não carregado na plataforma: o conteúdo abaixo vem das resoluções das questões. Confira o dispositivo na fonte oficial.'
        caps.setdefault(n, dict(n=n, t=t, secs=[]))['secs'].append(sec)
    def chave(s): return [int(x) for x in re.findall(r'\d+', num(s['titulo']))]
    for c in caps.values(): c['secs'].sort(key=chave)
    todas = [x for c in caps.values() for x in c['secs']]; v = sorted(x['reais'] for x in todas if x['reais'] > 0)
    q3 = v[int(len(v) * .75)] if v else 0; q2 = v[len(v) // 2] if v else 0
    for x in todas: x['nivel'] = 'Mais cobrado' if x['reais'] and x['reais'] >= q3 else ('Cobrança média' if x['reais'] >= q2 and x['reais'] else ('Cobrança baixa' if x['reais'] else 'Sem questão de prova real (só inéditas)'))
    rank = sorted(todas, key=lambda x: -x['reais'])[:15]
    return dict(nome=nome, materia=mat, sub=sub, intro=intro, rank=rank, caps=[caps[k] for k in sorted(caps)], fontes=FONTES_BASE + (['Texto consolidado dos tributos distritais: SINJ-DF (sinj.df.gov.br), sem as redações revogadas.'] if cod == 'lt' else ['Código Tributário Nacional (Lei 5.172/1966) e Constituição Federal, texto consolidado (Planalto e Senado).'])), slug, arq
def publicar(slug, arq, nome, titulo_botao):
    pdf = f'apostilas/{slug}/{arq}.pdf'; kb = round(os.path.getsize(os.path.join(RAIZ, pdf)) / 1024)
    ap = os.path.join(RAIZ, 'js', 'apostilas-dados.js'); a = open(ap, encoding='utf-8').read()
    reg = {"m": "D.Tributário", "t": titulo_botao, "id": "", "kb": kb, "url": pdf, "local": True}
    bloco = ' ' + json.dumps(reg, ensure_ascii=False, indent=1).replace('\n', '\n ')
    if pdf in a: a = re.sub(r' \{\s*"m": "D\.Tributário",\s*"t": "[^"]*",\s*"id": "",\s*"kb": \d+,\s*"url": "%s",\s*"local": true\s*\},?\n' % re.escape(pdf), lambda _m: bloco + ',\n', a, count=1)
    else: a = re.sub(r',?\s*\n\];\n', lambda _m: ',\n' + bloco + '\n];\n', a, count=1)
    open(ap, 'w', encoding='utf-8').write(a); return kb
for cod in (['dt', 'lt'] if QUAL == 'todas' else [QUAL]):
    ap, slug, arq = construir(cod); os.makedirs(os.path.join(RAIZ, 'apostilas', slug), exist_ok=True)
    pdf = os.path.join(RAIZ, 'apostilas', slug, arq + '.pdf'); render(ap, pdf, pdf[:-4] + '.md')
    kb = publicar(slug, arq, ap['nome'], ap['nome'] + ' — apostila por itens do edital')
    print(cod, '| capítulos', len(ap['caps']), '| seções', sum(len(c['secs']) for c in ap['caps']), '| PDF', kb, 'KB')
