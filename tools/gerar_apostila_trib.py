#!/usr/bin/env python3
"""Gera as apostilas de Direito Tributário (itens do edital que a apostila de 04/09 não cobre) e de Legislação Tributária
(edital SEEC-DF 2019) a partir da lista final de questões e dos textos de lei já carregados na plataforma (js/*-texto.js).
Conteúdo = texto literal dos artigos mais cobrados + regras (📌), armadilhas (🪤) e macetes (💡) das resoluções; nada é inventado.
Saída: apostilas/<slug>/<Nome>_apostila.pdf + .md ao lado e o botão em js/apostilas-dados.js (padrão da Lei 4.717: só PDF + botão).
Uso: python3 tools/gerar_apostila_trib.py <lista_final.md> [dt|lt|todas|cp]   (cp = Contabilidade Pública, só com a lista dela)"""
import re, os, sys, math, json, datetime, unicodedata, subprocess, collections
from urllib.parse import quote
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); HOJE = datetime.date.today()
LISTA = sys.argv[1]; QUAL = sys.argv[2] if len(sys.argv) > 2 else 'todas'; TCDF_CHAVE = None
BANCA_ALVO = os.environ.get('BANCA_ALVO', 'CEBRASPE')      # banca da prova: peso 1; as demais valem 0,5 na pontuação do nível
MATERIA_SITE = 'D.Tributário'

def norm(x): return re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in unicodedata.normalize('NFD', x.lower()) if unicodedata.category(c) != 'Mn')).strip()
# ---- edital (SEEC-DF 2019): folhas por matéria ----
emb = open(os.path.join(RAIZ, 'js', 'concursos-embutidos.js'), encoding='utf-8').read()
i0 = emb.index('"id": "seec-2019-afrdf-pre"')
EDITAL_RFB = None      # concurso RFB (AFRFB): quando preenchido, os itens da matéria vêm do cadastro da RFB (só folhas), não do edital da SEEC
def edital_rfb(mat):
    L_ = json.loads(emb[emb.index('['):emb.rindex(']') + 1]); c_ = next(x for x in L_ if x['id'].startswith('rfb-2026'))['cargos'][0]; out = []
    for it in c_['topicos'][mat]:
        subs = [re.sub(r'\s*\.\s*$', '', x) for x in it.get('subs', [])]
        folhas = [x for x in subs if not any(o != x and o.split(' ')[0].startswith(x.split(' ')[0] + '.') for o in subs)]      # item que tem subitens (ex.: 3.1, 3.2) não é folha
        out.append((int(it['n']), re.sub(r'\s*\.\s*$', '', it['t']), folhas))
    return out
def edital(mat):
    if EDITAL_RFB: return edital_rfb(mat)
    m_ = re.compile(re.escape('"%s": [' % mat) + r'\s*\{').search(emb, i0)      # a lista de itens (não o dicionário 'itensRepetidos', que usa o mesmo nome)
    j = m_.start() if m_ else emb.index('"%s": [' % mat, i0)
    ind = emb[emb.rfind('\n', 0, j) + 1:j]; k = emb.index('\n' + ind + '],', j); out = []      # o fecho da lista tem o mesmo recuo da abertura
    for n, t, subs in re.findall(r'"n": (\d+),\s*"t": "(.*?)",?(?:\s*"subs": \[(.*?)\])?\s*\}', emb[j:k], re.S):
        ss = [re.sub(r'\s*\.\s*$', '', x) for x in re.findall(r'"(.*?)"', subs or '')]
        out.append((int(n), re.sub(r'\s*\.\s*$', '', t), ss))
    return out
# ---- textos de lei carregados ----
def textos(pedidos):          # {(sigla, n)} -> [linhas]
    js = "const {carrega}=require(%r);const _ex=process.exit;process.exit=()=>{throw new Error('norma nao carregada')};const _er=console.error;console.error=()=>{};const P=%s;const o={};P.forEach(([s,n])=>{try{o[s+'|'+n]=(carrega(s)[n]||null)}catch(e){o[s+'|'+n]=null}});console.log(JSON.stringify(o))" % (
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
    mE = re.search(r'### Enunciado\s*\n(.*?)(?=\n### |\n\*\*Gabarito)', b, re.S); mA = re.search(r'### Alternativas\s*\n(.*?)(?=\n\*\*Gabarito|\n### )', b, re.S); mG = re.search(r'\*\*Gabarito:\*\*\s*(.+)', b)
    limpo = lambda t: re.sub(r'\*\*|==|~~', '', t).strip()
    Q.append(dict(enun=(mE.group(1).strip() if mE else ''), alts=([re.sub(r'\*\*', '', x).strip() for x in mA.group(1).strip().split('\n') if x.strip()] if mA else []), gab=(mG.group(1).strip() if mG else ''), just=limpo((lin('📌') or [''])[0]),
                  res=[l.strip() for l in res.split('### Resumo Flash')[0].split('\n')[1:] if l.strip() and l.strip() != '---'],
                  ass=a, chaves=[k for k in chaves if k], arts=arts, pt=[x for x in lin('📌') if x], peg=[x for x in lin('🪤') if x], mac=[x for x in lin('💡') if x], **banca_ano(b)))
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
DUPNUMS = set()      # números de assunto que se repetem na mesma apostila
def dkey(t): return t if num(t) in DUPNUMS else num(t)
def juntar(textos_, k):       # artigo: linhas -> parágrafos curtos
    return textos_.get(k)
def _paginas(slug_):
    from pypdf import PdfReader
    return len(PdfReader(os.path.join(RAIZ, 'apostilas', slug_ + '.pdf')).pages)
def itens_tcdf(mat, chave):      # edital do TCDF (js/edital.js): os assuntos da lista JÁ são os itens; a ordem vem de 'itens' do edital.js e o resto, da 1ª aparição
    src = open(os.path.join(RAIZ, 'js', 'edital.js'), encoding='utf-8').read(); ord_ = []
    m_ = re.search(r"\n  '%s': \{\s*itens: \[(.*?)\]" % re.escape(chave), src, re.S)
    if m_: ord_ = [a or b for a, b in re.findall(r"'((?:[^'\\]|\\.)*)'|\"([^\"]*)\"", m_.group(1))]
    vistos = []
    for q in Q:
        if q['ass'] not in vistos: vistos.append(q['ass'])
    por_n = {norm(x): x for x in vistos}; labels = []
    for o in ord_:
        if norm(o) in por_n and por_n[norm(o)] not in labels: labels.append(por_n[norm(o)])
    labels += [v for v in vistos if v not in labels]
    itens, mp, grp, idx = [], {}, {}, 0
    for lb in labels:
        mm = re.match(r'^(\d+)[\d.\u2013\-]*\s', lb)
        if mm:
            n = int(mm.group(1)); rot = lb
            if n not in grp: grp[n] = [re.sub(r'^[\d.\u2013\-]+\s*', '', lb), []]; itens.append((n, grp[n][0], grp[n][1]))
            grp[n][1].append(lb)
        else:
            idx += 1; n = idx + (90 if grp else 0); rot = f'{n} {lb}'; itens.append((n, lb, []))
        mp[norm(lb)] = (n, lb, rot)
    return itens, mp
def montar(mat, cobertas):
    if TCDF_CHAVE: itens, mp = itens_tcdf(mat, TCDF_CHAVE); por = collections.OrderedDict(); [por.setdefault(mp[norm(q['ass'])][2], []).append(q) for q in Q if norm(q['ass']) in mp and num(mp[norm(q['ass'])][2]) not in cobertas]; return itens, mp, por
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
STOP_DEST = {'como', 'para', 'onde', 'quando', 'porque', 'sobre', 'entre', 'mais', 'menos', 'isso', 'essa', 'esse', 'este', 'esta', 'pelo', 'pela', 'pelos', 'pelas', 'dos', 'das', 'nos', 'nas', 'com', 'sem', 'por', 'que', 'uma', 'uns', 'são', 'ser', 'foi', 'tem', 'ter', 'não', 'mas', 'ou', 'só', 'já', 'também', 'cada', 'todo', 'toda', 'todos', 'todas', 'qual', 'quais', 'sao', 'nao', 'so', 'ja', 'tambem'}
def enxuga(txt, chaves=(), mx=3):      # destaque enxuto (só nas apostilas com ENXUTO): num parágrafo, no máximo mx termos ficam com a marca amarela (==x==), de preferência os que são palavras-chave das questões; o resto do negrito/marca sai
    if not ENXUTO or not txt: return txt
    pal = {w for k in chaves for w in norm(k).split() if len(w) > 3}
    ach = list(re.finditer(r'(\*\*|==)(.+?)\1', txt))
    if not ach: return txt
    fraco = lambda t: len(norm(t).replace(' ', '')) < 4 or norm(t) in STOP_DEST      # palavra de ligação/curta não é destaque (ex.: "é", "como", "onde")
    ordem = sorted([i for i in range(len(ach)) if not fraco(ach[i].group(2))], key=lambda i: (0 if pal & set(norm(ach[i].group(2)).split()) else 1, i))
    fica = set(ordem[:mx]); out = []; ult = 0
    for i, m in enumerate(ach):
        out += [txt[ult:m.start()], ('==' + m.group(2) + '==') if i in fica else m.group(2)]; ult = m.end()
    return ''.join(out) + txt[ult:]
def sem_sub(t): return re.sub(r'~~(.+?)~~', r'\1', t) if ENXUTO else t      # apostila enxuta: sem sublinhado nos pontos
def destacar(txt, chaves):    # marca ==palavra-chave== no texto da lei (só marcação; o texto não muda)
    for k in chaves:
        txt = re.sub(r'(?<![\w=])(%s)(?![\w=])' % re.escape(k), r'==\1==', txt, flags=re.I)
    return enxuga(txt, chaves)
ARTS_COMPLETOS = 5      # apostila enxuta: quantos artigos por item saem com texto + questão (os demais, uma linha)
def sem_erros(res):      # apostila enxuta: tira da resolução o bloco "⚠️ ERROS" (um motivo por letra); a resolução completa fica na lista
    out = []; pulo = False
    for l in res:
        if re.match(r'^\W*ERROS\b', re.sub(r'^[^\w]+', '', l)) or re.match(r'^[-•]\s*(\*\*)?Letra\s+[A-E]', l): pulo = True; continue
        if pulo and re.match(r'^[⚖️📌🔑🪤💡]', l): pulo = False
        if not pulo: out.append(l)
    return out
def secao(rot, qs, kart, tx, cap=1100, npts=8):
    cont = collections.Counter(a for q in qs for a in q['arts'])
    if ENXUTO: cap = 10 ** 6      # apostila enxuta (usuário, 31/12/2026): o texto de cada artigo citado sai inteiro, sem o corte "(…) trecho"
    lei = []; usados = 0; ad = []
    for (sg, n), _ in cont.most_common(None if ENXUTO else kart):      # apostila enxuta: TODO artigo citado pelas questões aparece (os 5 mais cobrados completos, os demais em uma linha)
        linhas = tx.get(f'{sg}|{n}')
        if not linhas:
            if ENXUTO: ad.append((sg, n, None))      # texto da norma não carregado: entra só a linha com o nº e as questões
            continue
        txt = ''; ls = []
        for l in linhas:
            if sum(len(x) for x in ls) + len(l) > cap: ls.append('(…) trecho; veja o artigo completo no ⚖️ da questão.'); break
            ls.append(l)
        lei.append(re.sub(r'^(Art\.\s*[\w\-º\.]+?\.?)(\s)', r'**\1** · ' + sg + r'\2', ls[0], count=1)); lei += ['• ' + l for l in ls[1:]]; usados += 1; ad.append((sg, n, list(ls)))
    cc = collections.Counter(k.lower() for q in qs for k in q['chaves'] if len(k) >= 4 and norm(k) not in PARADAS)
    chaves = [k for k, _ in cc.most_common(8)]
    lei = [destacar(l, chaves) if not l.startswith('(…)') else l for l in lei]
    usadas = set(); artigos = []
    completos = 0
    for ia_, (sg, n, ls) in enumerate(ad):      # análise artigo por artigo (estrutura das apostilas antigas): texto + 2 questões "como já foi cobrado" + pegadinha provável
        if ENXUTO and (ls is None or completos >= ARTS_COMPLETOS):      # apostila enxuta (usuário, 31/12/2026): do 6º artigo em diante (ou sem texto carregado) só uma linha (nº, norma e início do texto), sem questão
            if ls is not None:      # artigo citado fora dos 5 mais cobrados: texto inteiro, sem questão
                artigos.append(dict(rot=f'Art. {n}', sg=sg, linhas=[destacar(l, chaves) for l in ls], cobradas=[], peg='')); continue
            ls = ['(texto da norma não carregado no site)']
            ncob = sum(1 for q in qs if (sg, n) in q['arts']); curta = re.sub(r'\s+', ' ', re.sub(r'==|\*\*', '', ' '.join([re.sub(r'^Art(?:igo|\.)?\s*[\w\-º\.]+?\.?(?:\s|$)', '', ls[0], flags=re.I)] + [x.lstrip('• ') for x in ls[1:3]]))).strip()
            artigos.append(dict(rot=f'Art. {n}', sg=sg, curto=True, ncob=ncob, linhas=[curta[:150] + ('…' if len(curta) > 150 else '')], cobradas=[], peg='')); continue
        cand = [q for q in qs if (sg, n) in q['arts']]
        cand.sort(key=lambda q: (q['ined'], not q['banca'].upper().startswith(BANCA_ALVO.upper()), -(int(q['ano']) if q['ano'].isdigit() else 0), len(q['enun'])))
        completos += 1
        NQ = 1 if ENXUTO else 2      # apostila enxuta: 1 questão por artigo (as outras estão na lista)
        esc = [q for q in cand if id(q) not in usadas][:NQ] or cand[:NQ]
        if len(esc) < NQ: esc += [q for q in cand if q not in esc][:NQ - len(esc)]
        usadas |= {id(q) for q in esc}
        artigos.append(dict(rot=f'Art. {n}', sg=sg, linhas=[destacar(l, chaves) for l in ls], cobradas=[dict(banca=q['banca'], ano=q['ano'], ined=q['ined'], enun=q['enun'], alts=q['alts'], gab=q['gab'], just=q['just'], res=(sem_erros(q['res']) if ENXUTO else q['res'])) for q in esc], peg=(dedup([x for q in esc for x in q['peg']], 1, 220) or [''])[0]))
    pontos = dedup(mais_repetidos([x for q in qs for x in q['pt']]), npts)
    pontos = [('★ ' if i < 3 else '') + x for i, x in enumerate(pontos)]
    reais = [q for q in qs if not q['ined']]; cb = collections.Counter((q['banca'], q['ano']) for q in reais)
    alvo = sum(1 for q in reais if q['banca'].upper().startswith(BANCA_ALVO.upper())); rec = sum(1 for q in reais if q['ano'].isdigit() and int(q['ano']) >= 2024)
    tema = collections.Counter(q['ass'] for q in qs).most_common(1)[0][0]
    s = dict(artigos=artigos, recentes=rec, score=alvo + 0.5 * (len(reais) - alvo), tema=tema, chaves=chaves, titulo=rot, lei=lei, pontos=pontos, sem_texto=not lei, n=len(qs), reais=len(reais), ined=len(qs) - len(reais), bancas=cb.most_common())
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
def qmd(rot, q_):      # questão no formato das listas (.md): enunciado, alternativas, gabarito e resolução, uma linha por bloco
    L_ = [f'> **{rot}**', '>', '> ' + re.sub(r'\s+', ' ', q_['enun']).strip(), '>']
    for a_ in q_['alts']: L_ += ['> ' + a_, '>']
    L_ += [f'> **Gabarito:** {q_["gab"]}', '>', '> **Resolução**', '>']
    for l_ in q_['res']: L_ += ['> ' + l_, '>']
    return L_ + ['']
def plano(t):
    t = re.sub(r'==(.+?)==', r'\1', t); t = re.sub(r'\*\*(.+?)\*\*', r'\1', t); t = re.sub(r'~~(.+?)~~', r'\1', t); return t
def pm(t):      # texto do .md: mantém ==destaque== e **negrito** (o editor os converte como o PDF)
    return re.sub(r'~~(.+?)~~', r'\1', t)
def lei_md(ls):      # texto da lei como no PDF: "Art. N." em negrito, um parágrafo por linha, incisos/alíneas (•) recuados em lista
    out = []
    for x in ls:
        if x.startswith('•'):
            out.append('  - ' + pm(x.lstrip('• ').strip()))
        else:
            if out and out[-1] != '': out.append('')
            out.append(re.sub(r'^(Art\.\s*[\w\-º\.]+?\.?)(\s)', r'**\1**\2', pm(x), count=1))
    return out + ['']
def render(ap, pdf, md):
    lg_ = ap['leg']; un_ = lg_['unica']
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import mm
    from reportlab.lib import colors
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, PageBreak, Table, TableStyle, KeepTogether, CondPageBreak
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
    limpa_q = lambda t: re.sub(r'\s+', ' ', re.sub(r'\*\*|==|~~', '', t)).strip()
    TOT = [0]      # total de páginas (vem da 1ª passagem). Canvas comum: o canvas "numerado" (showPage adiado) fazia todos os links internos apontarem para a página 1
    def rodape(c, d):
        i0 = PAG.get('pIstart')
        if i0 and i0 <= c.getPageNumber() < i0 + ORIG_N: return
        c.saveState(); c.setFont('DJ', 8); c.setFillColor(CZ); c.drawCentredString(A4[0] / 2, 12 * mm, f'{ap["nome"]} · página {c.getPageNumber()} de {TOT[0] or "?"}'); c.restoreState()
    def tabela_cp(tb):
        n = len(tb['cab']); pesos = {3: [0.9, 1.1, 1.1], 2: [1, 1.6]}.get(n, [1.0] * n); cw = [170 * mm * p_ / sum(pesos) for p_ in pesos]
        stc = ParagraphStyle('cel', parent=st['box'], fontSize=8.6, leading=12); stb = ParagraphStyle('celb', parent=stc, fontName='DJ-B', textColor=colors.white)
        t = Table([[Paragraph(rich(c), stb) for c in tb['cab']]] + [[Paragraph(rich(c), stc) for c in l] for l in tb['linhas']], colWidths=cw, repeatRows=1)
        t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), AZ), ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, FUNDO]), ('GRID', (0, 0), (-1, -1), 0.4, BORDA), ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4)])); return t
    def caixa(rot, texto, cor):
        t = Table([[Paragraph(f'<b>{rot}</b> {rich(texto)}', st['box'])]], colWidths=[170 * mm])
        t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), cor), ('BOX', (0, 0), (-1, -1), 0.5, BORDA), ('LEFTPADDING', (0, 0), (-1, -1), 8), ('RIGHTPADDING', (0, 0), (-1, -1), 8), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5)])); return t
    def rot_res(l_):      # a fonte do PDF não tem os emojis da resolução: troca o símbolo inicial por um rótulo em negrito
        m = re.match(r'^(⚖️?|📌|🔑|⚠️?|🪤|💡)\s*(.*)$', l_)
        if not m: return rich(l_)
        return {'⚖': '⚖', '📌': '<b>Regra:</b>', '🔑': '<b>Palavras-chave:</b>', '⚠': '<b>Atenção:</b>', '🪤': '<b>Armadilha:</b>', '💡': '<b>Macete:</b>'}[m.group(1)[0]] + ' ' + rich(m.group(2))
    def caixa_q(rot, q_):      # questão no formato das listas: enunciado, alternativas (uma por linha), gabarito e resolução (⚖️ 📌 🔑 ⚠️ 🪤 💡)
        sty = ParagraphStyle('qb', parent=st['box'], spaceAfter=2)
        cel = [Paragraph(f'<b>{rot}</b>', sty), Paragraph(rich(re.sub(r'\s+', ' ', q_['enun']).strip()), sty)] + [Paragraph(rich(a_), ParagraphStyle('qa', parent=sty, leftIndent=8)) for a_ in q_['alts']]
        cel += [Paragraph(f'<b>Gabarito:</b> {rich(q_["gab"])}', sty), Paragraph('<b>Resolução</b>', ParagraphStyle('qr', parent=sty, spaceBefore=3))] + [Paragraph(rot_res(l_), sty) for l_ in q_['res']]
        t = Table([[c_] for c_ in cel], colWidths=[170 * mm], splitByRow=1)      # uma linha por bloco: a caixa pode quebrar entre páginas
        t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), FUNDO), ('BOX', (0, 0), (-1, -1), 0.5, BORDA), ('LEFTPADDING', (0, 0), (-1, -1), 8), ('RIGHTPADDING', (0, 0), (-1, -1), 8), ('TOPPADDING', (0, 0), (-1, -1), 1), ('BOTTOMPADDING', (0, 0), (-1, -1), 1), ('TOPPADDING', (0, 0), (-1, 0), 5), ('BOTTOMPADDING', (0, -1), (-1, -1), 5)])); return t
    PAG = {}
    ANX = bool(ap.get('anexo')) and ORIG_N > 0      # apostilas originais em anexo no fim (Direito Civil): os assuntos seguem o padrão novo e linkam a teoria do anexo
    EXT = any(x.get('ext') for c in ap['caps'] for x in c['secs'])      # há Parte I (PDF de 04/09 incorporado)?
    tid = lambda x: ('pI%d' % x['ext']) if x.get('ext') else x['id']      # destino do link do assunto
    def anc(id_): m = Spacer(1, 0.1); m.anc = id_; return m      # marcador sem altura: registra a página do assunto (afterFlowable)
    class Doc(BaseDocTemplate):
        def afterFlowable(self, f):
            a = getattr(f, 'anc', None)
            if a: PAG[a] = self.page
    doc = Doc(pdf, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm, title=f'{ap["nome"]} — Apostila do edital', author='IAC')
    doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')], onPage=rodape)])
    def treino(x, md=False):       # link para o app (relativo ao PDF/.md): inicia só as questões do assunto
        u = '../../index.html?treinar=' + quote(ap.get('site', MATERIA_SITE) + '||' + x['tema'], safe='')
        return f'[🎯 Treinar este assunto]({u})' if md else f'<a href="{u}" color="#1f4e8c">➤ Treinar este assunto</a>'
    def pg(id_): return f'p. {PAG.get(id_, 0):>2}'
    def construir_E():
        E = [Spacer(1, 30 * mm), Paragraph('M A T E R I A L &nbsp; D E &nbsp; E S T U D O', st['kick']), Paragraph(ap['nome'], st['capa']), Paragraph(ap['sub'], st['sub']),
             Paragraph(f'Organizada pelos itens do edital de {ap["materia"]} ({ap.get("edital", "SEEC-DF 2019, Auditor Fiscal da Receita do DF")}). Conferido em {HOJE.strftime("%d/%m/%Y")}.', st['meta']), Spacer(1, 8 * mm)]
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
        if SEM_CAPA: E = []      # abre direto no 1º conteúdo, sem capa, apresentação, sumário nem legenda (usuário, 22/12/2026)
        else: E += [PageBreak()]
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
            E += [anc(c['id']), h, Paragraph(f'Assunto {c["n"]} do edital' + ('' if SEM_CAPA else f' · {link("sumario", "↑ sumário")}'), st['sel'])]
            for si_, s in enumerate(c['secs']):
                if si_:
                    if ENXUTO and s['lv'] != 1 and c['secs'][si_ - 1]['lv'] != 1: E.append(CondPageBreak(70 * mm))      # apostila enxuta: página nova só quando o item (ou o anterior) é do 1º nível; os demais seguem no fluxo
                    else: E.append(PageBreak())      # cada item começa em página nova
                kt = KeepTogether([anc(s['id']), faixa(s['lv'], [Paragraph(f'<a name="{s["id"]}"/>{rich(s["titulo"])}', ParagraphStyle('h2c', parent=st['h2'], spaceBefore=0, spaceAfter=1)), Paragraph(f'<b>{s["nivel"]}</b>{"" if s["lv"] == 4 else " · " + str(s["reais"]) + " questões de prova real"}{" · <b>▲ " + str(s["recentes"]) + " de 2024–26</b>" if s["recentes"] else ""} · {s["ined"]} inéditas · {"" if SEM_CAPA else link("sumario", "↑ sumário") + " · "}{treino(s)}', st['sel'])])]); E.append(kt)
                if s.get('anexo'): E.append(Paragraph(f'<b>Teoria completa nas apostilas originais:</b> {link("pI%d" % s["anexo"], "Anexo, p. " + str(PAG.get("pI%d" % s["anexo"], 0)))}', st['txt']))
                for bq in s.get('blocos', []):      # conteúdo autoral por subtópico (Contabilidade Pública): texto, tabelas, macete e pegadinha
                    E.append(Paragraph(rich(bq['titulo']), st['h3']))
                    if bq.get('atualizado'): E.append(Paragraph(f'⚠️ <b>Atualizado em {bq["atualizado"]}:</b> {rich(bq.get("motivo", ""))}', st['txt']))
                    for jj, x in enumerate(bq['lei']): E.append(Paragraph(('' if jj == 0 else '•&nbsp; ') + rich(destacar(x, s['chaves'])), st['txt'] if jj == 0 else ParagraphStyle('li', parent=st['txt'], leftIndent=10, firstLineIndent=-8)))
                    for tb_ in bq.get('tabelas', []): E += [Paragraph(rich(tb_['titulo']), st['h3']), tabela_cp(tb_), Spacer(1, 4)]
                    if bq.get('macete'): E += [caixa('Macete.', bq['macete'], colors.HexColor('#e8f5ee')), Spacer(1, 3)]
                    if bq.get('peg'): E += [caixa('Pegadinha.', bq['peg'], PEG), Spacer(1, 3)]
                if s.get('merge'):      # estrutura mesclada (apostilas antigas + padrão atual): resumo, tabelas, artigo por artigo, destaques, checklist
                    if s.get('resumo'): E += [Paragraph('Resumo teórico', st['h3']), Paragraph(rich(enxuga(s['resumo'], s['chaves'], 2)), st['txt'])]
                    for tg in s.get('tab_g', []):
                        try:
                            n_ = len(tg['cab']); tb = Table([[Paragraph(f'<b>{rich(str(c_))}</b>', st['box']) for c_ in tg['cab']]] + [[Paragraph(rich(enxuga(str(c_), s['chaves'], 1)), st['box']) for c_ in (r_ + [''] * n_)[:n_]] for r_ in tg['linhas']], colWidths=[170 * mm / n_] * n_, repeatRows=1)
                            tb.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#dfe8f5')), ('GRID', (0, 0), (-1, -1), 0.4, BORDA), ('VALIGN', (0, 0), (-1, -1), 'TOP')])); E += [Paragraph('Tabela comparativa — ' + rich(str(tg.get('titulo', ''))), st['h3']), tb, Spacer(1, 4)]
                        except Exception: pass
                    if s.get('artigos'): E.append(Paragraph('Análise artigo por artigo', st['h3']))
                    for a_ in s.get('artigos', []):
                        if a_.get('curto'):      # artigo fora dos mais cobrados: uma linha
                            E.append(Paragraph(f'•&nbsp; <b>{a_["rot"]} · {a_["sg"]}</b> — {rich(a_["linhas"][0])}' + (f' <font size=8 color="#5b6577">({a_["ncob"]} {"questão" if a_["ncob"] == 1 else "questões"})</font>' if a_.get('ncob') else ''), ParagraphStyle('ac', parent=st['txt'], leftIndent=10, firstLineIndent=-8, spaceAfter=1))); continue
                        E.append(Paragraph(f'<b>{a_["rot"]} · {a_["sg"]}</b>', ParagraphStyle('ah', parent=st['txt'], textColor=AZ, spaceBefore=4)))
                        for jj, l_ in enumerate(a_['linhas']): E.append(Paragraph(rich(re.sub(r'^Art\.\s*[\w\-º\.]+?\.?\s', '', l_)) if jj == 0 else '•&nbsp; ' + rich(l_.lstrip('• ')), ParagraphStyle('al', parent=st['txt'], leftIndent=0 if jj == 0 else 8)))
                        for q_ in a_['cobradas']:
                            E += [caixa_q('Como já foi cobrado' + (' (questão inédita).' if q_['ined'] else f' — {q_["banca"]} / {q_["ano"]}.'), q_), Spacer(1, 4)]
                        if a_.get('peg'): E += [caixa('Pegadinha provável.', a_['peg'], PEG), Spacer(1, 3)]
                elif s['lei']:
                    E.append(Paragraph('Texto da lei', st['h3']))
                    for x in s['lei']: E.append(Paragraph(rich(x), ParagraphStyle('li', parent=st['txt'], leftIndent=8 if x.startswith('•') else 0)))
                elif s.get('aviso'): E.append(caixa('Atenção.', s['aviso'], PEG))
                if s['chaves']: E += [Spacer(1, 2), caixa('Palavras-chave.', ' · '.join((k if ENXUTO else '==' + k + '==') for k in s['chaves']), colors.HexColor('#fffbe6'))]
                if s['pontos']:
                    E.append(Paragraph('O que a banca cobra <font size=8 color="#5b6577">(★ = pontos mais repetidos nas questões)</font>', st['h3']))
                    for x in s['pontos']: E.append(Paragraph('•&nbsp; ' + rich(sem_sub(enxuga(x, s['chaves'], 0))), ParagraphStyle('li2', parent=st['txt'], leftIndent=10, firstLineIndent=-8)))
                if s.get('macete'): E += [Spacer(1, 3), caixa('Macete.', s['macete'], colors.HexColor('#e8f5ee'))]
                if s.get('peg') and not s.get('merge'): E += [Spacer(1, 3), caixa('Pegadinha.', s['peg'], PEG)]
                if s.get('merge_cp') and s.get('cob2'):
                    E.append(Paragraph('Como já foi cobrado', st['h3']))
                    for q_ in s['cob2']:
                        E += [caixa_q('Questão' + (' inédita.' if q_['ined'] else f' — {q_["banca"]} / {q_["ano"]}.'), q_), Spacer(1, 4)]
                if (s.get('merge') or s.get('merge_cp')) and s.get('checklist'): E += [Paragraph('Checklist de fixação', st['h3'])] + [Paragraph('☐&nbsp; ' + rich(enxuga(str(x), s['chaves'], 0)), ParagraphStyle('ck', parent=st['txt'], leftIndent=10, firstLineIndent=-10)) for x in s['checklist']]
            E.append(PageBreak())
        # revisão final: só os assuntos do 1º nível, com palavras-chave e os pontos ★
        E += [Paragraph('<a name="revisao"/>Revisão final — assuntos do 1º nível', st['h1']), Paragraph('Para a véspera da prova: palavras-chave e os pontos mais repetidos dos assuntos de cobrança alta.', st['sel'])]
        for c in ap['caps']:
            for s in c['secs']:
                if s['lv'] != 1: continue
                bl = [Paragraph(f'<b>{link(tid(s), rich(s["titulo"])[:120])}</b> <font size=8 color="#5b6577">· {s["reais"]} questões · {pg(tid(s))}</font>', st['box'])]
                if s['chaves']: bl.append(Paragraph('<b>Chaves:</b> ' + rich(' · '.join((k if ENXUTO else '==' + k + '==') for k in s['chaves'][:6])), st['box']))
                for x in [y for y in s['pontos'] if y.startswith('★')][:3]: bl.append(Paragraph('•&nbsp; ' + rich(x[2:]), ParagraphStyle('rv', parent=st['box'], leftIndent=8, firstLineIndent=-8)))
                if s.get('ext'): bl.append(Paragraph(PI_NOTA, st['box']))
                E += [faixa(1, bl), Spacer(1, 3)]
        E += [PageBreak(), Paragraph('Fontes', st['h1']), Spacer(1, 6)] + [Paragraph('•&nbsp; ' + rich(f), st['txt']) for f in ap['fontes']]
        if ANX:       # Anexo: capa + páginas em branco, substituídas pelas páginas dos PDFs originais (pypdf)
            E += [PageBreak(), Spacer(1, 50 * mm), Paragraph('Anexo — Apostilas originais', st['capa']), Paragraph(PII_SUB, st['sub']), PageBreak()]
            for k in range(1, ORIG_N + 1):
                bl = [b for b, pgn in BLOCO_PAG.items() if pgn == k]
                E += ([anc('pIstart')] if k == 1 else []) + [Paragraph(''.join(f'<a name="pI{b}"/>' for b in bl) + '&nbsp;', st['txt'])] + [anc(f'pI{b}') for b in bl] + ([PageBreak()] if k < ORIG_N else [])
        return E
    doc.build(construir_E()); TOT[0] = doc.page      # 1ª passagem: descobre a página de cada assunto e o total
    doc = Doc(pdf, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm, title=f'{ap["nome"]} — Apostila do edital', author='IAC')
    doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')], onPage=rodape)])
    for _k in range(3):      # 2ª passagem em diante: sumário e ranking com o nº da página; repete se o total de páginas mudar
        doc = Doc(pdf, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm, title=f'{ap["nome"]} — Apostila do edital', author='IAC')
        doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')], onPage=rodape)])
        ant = TOT[0]; doc.build(construir_E()); TOT[0] = doc.page
        if TOT[0] == ant: break
    if EXT or ANX:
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
    if SEM_CAPA: L = [f'# {ap["nome"]}', '']      # sem sumário nem legenda: abre direto no 1º conteúdo
    pa = None
    for c in ap['caps']:
        if c.get('parte') and c['parte'] != pa: pa = c['parte']; L += [f'## {pa}', '']
        if not [x for x in c['secs'] if not x.get('ext')]: continue
        L += [f'## {c["n"]}. {c["t"]}', '']
        for s in [x for x in c['secs'] if not x.get('ext')]:
            L += [f'### {s["titulo"]}', '', f'{EM[s["lv"]]} **{s["nivel"]}**{"" if s["lv"] == 4 else " · " + str(s["reais"]) + " questões de prova real"}{" · ▲ " + str(s["recentes"]) + " de 2024–26" if s["recentes"] else ""} · {s["ined"]} inéditas · {treino(s, True)}', '']
            if s.get('anexo'): L += [f'**Teoria completa nas apostilas originais:** Anexo, p. {PAG.get("pI%d" % s["anexo"], 0)}', '']
            for bq in s.get('blocos', []):
                L += [f'**{plano(bq["titulo"])}**', ''] + ([f'⚠️ **Atualizado em {bq["atualizado"]}:** {plano(bq.get("motivo", ""))}', ''] if bq.get('atualizado') else []) + [f'- {pm(x)}' for x in bq['lei']] + ['']
                for tb_ in bq.get('tabelas', []): L += [f'**{plano(tb_["titulo"])}**', '', '| ' + ' | '.join(tb_['cab']) + ' |', '|' + '---|' * len(tb_['cab'])] + ['| ' + ' | '.join(plano(x) for x in l) + ' |' for l in tb_['linhas']] + ['']
                if bq.get('macete'): L += [f'> Macete: {plano(bq["macete"])}', '']
                if bq.get('peg'): L += [f'> Pegadinha: {plano(bq["peg"])}', '']
            if s.get('merge'):      # estrutura mesclada: resumo, tabelas, artigo por artigo (2 questões), checklist
                if s.get('resumo'): L += ['**Resumo teórico**', '', (pm(enxuga(s['resumo'], s['chaves'])) if ENXUTO else plano(s['resumo'])), '']
                for tg in s.get('tab_g', []):
                    try: L += [f'**Tabela comparativa — {plano(str(tg.get("titulo", "")))}**', '', '| ' + ' | '.join(plano(str(c_)) for c_ in tg['cab']) + ' |', '|' + '---|' * len(tg['cab'])] + ['| ' + ' | '.join(plano(str(c_)) for c_ in (r_ + [''] * len(tg['cab']))[:len(tg['cab'])]) + ' |' for r_ in tg['linhas']] + ['']
                    except Exception: pass
                if s.get('artigos'): L += ['**Análise artigo por artigo**', '']
                for a_ in s.get('artigos', []):
                    if a_.get('curto'): L += [f'- **{a_["rot"]} · {a_["sg"]}** — {pm(a_["linhas"][0])}' + (f' ({a_["ncob"]} {"questão" if a_["ncob"] == 1 else "questões"})' if a_.get('ncob') else '')]; continue
                    L += [f'**{a_["rot"]} · {a_["sg"]}**', ''] + lei_md(a_['linhas']) + ['']
                    for q_ in a_['cobradas']:
                        L += qmd('Como já foi cobrado' + (' (questão inédita)' if q_['ined'] else f' — {q_["banca"]} / {q_["ano"]}'), q_)
                    if a_.get('peg'): L += [f'> **Pegadinha provável:** {plano(a_["peg"])}', '']
            elif s['lei']: L += ['**Texto da lei**', ''] + lei_md(s['lei']) + ['']
            elif s.get('aviso'): L += [f'> Atenção: {plano(s["aviso"])}', '']
            if s['chaves']: L += ['**Palavras-chave:** ' + ' · '.join(s['chaves']), '']
            if s['pontos']: L += ['**O que a banca cobra**', ''] + [f'- {plano(x)}' for x in s['pontos']] + ['']
            if s.get('macete'): L += [f'> Macete: {plano(s["macete"])}', '']
            if s.get('peg') and not s.get('merge'): L += [f'> Pegadinha: {plano(s["peg"])}', '']
            if s.get('merge_cp') and s.get('cob2'):
                L += ['**Como já foi cobrado**', '']
                for q_ in s['cob2']:
                    L += qmd('Questão' + (' inédita' if q_['ined'] else f' — {q_["banca"]} / {q_["ano"]}'), q_)
            if (s.get('merge') or s.get('merge_cp')) and s.get('checklist'): L += ['**Checklist de fixação**', ''] + [f'- [ ] {plano(str(x))}' for x in s['checklist']] + ['']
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
        cand = sorted(qs, key=lambda q: (q['ined'], not q['banca'].upper().startswith(BANCA_ALVO.upper()), -(int(q['ano']) if q['ano'].isdigit() else 0), len(q['enun'])))[:2]      # estrutura mesclada: 2 questões "como já foi cobrado" + checklist de fixação
        sec['merge_cp'] = True; sec['cob2'] = [dict(banca=q['banca'], ano=q['ano'], ined=q['ined'], enun=q['enun'], alts=q['alts'], gab=q['gab'], just=q['just'], res=q['res']) for q in cand]; sec['checklist'] = DADOS['cp'].get(n_, {}).get('checklist', [])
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
    rank = []      # sem páginas de ranking "Assuntos mais cobrados" em nenhuma apostila (usuário, 09/12/2026)
    intro = ['Organizada pelos itens e subitens do edital de **Contabilidade Pública** (SEEC-DF 2019). Cada assunto traz o **resumo** da norma, tabelas de consulta, **palavras-chave**, os **pontos mais cobrados (★)**, a **pegadinha**, o **macete** e **como já foi cobrado** (questões de prova real).']
    fontes = ['MCASP (Manual de Contabilidade Aplicada ao Setor Público), STN/Tesouro Transparente; NBC TSP (Estrutura Conceitual, 01, 03, 07, 08, 11, 12 e demais), CFC; Lei 4.320/1964 e LRF (LC 101/2000), Planalto.',
              f'Conferência em {HJ}: MCASP 11ª edição (Portaria Conjunta STN/SOF 26/2024, Parte I aplicada desde 1/1/2025) confirmada em fonte oficial; não foi possível confirmar se há edição mais nova. NBC TSP 34 (custos, em vigor desde 1/1/2024), conforme CFC.',
              'ATENÇÃO: em março de 2026 o CFC publicou 30 normas NBC TSP revisadas (R1, alinhadas ao Ipsasb), entre elas as NBC TSP 3, 4, 5, 6 e 8 a 33, além da NBC TSP 37 (ativo imobilizado). A página do CFC não informa a data de vigência nem o que mudou: o conteúdo desta apostila segue as versões anteriores e **deve ser conferido** nos textos R1 (cfc.org.br) antes da prova.',
              f'Resoluções das {len(Q)} questões da lista de Contabilidade Pública (⚖️ dispositivo, 📌 regra, 🪤 armadilha, 💡 macete). Conferência das normas em {HJ}; confira sempre a edição vigente antes da prova.']
    return dict(nome='Contabilidade Pública', materia='Contabilidade Pública', site='Contabilidade Pública', sub='MCASP, NBC TSP, Lei 4.320/1964 e LRF, pelos itens do edital', intro=intro, rank=rank, leg=leg, caps=[caps[k] for k in sorted(caps)], fontes=fontes), 'contabilidade-publica', 'Contabilidade_Publica_apostila'
# Modo genérico (padrão mesclado em qualquer matéria com lista): g = código curto; a apostila anterior (PDF) entra sem alteração no Anexo
GERAL = {
    'pen': dict(mat='Direito Penal', nome='Direito Penal', slug='direito-penal', arq='Direito_Penal_apostila', pdfs=[('direito-penal-anterior', 14)],
                fonte='Código Penal (Decreto-Lei 2.848/1940) e Constituição Federal, texto consolidado (Planalto).'),
    'prev': dict(mat='Previdenciário', nome='Previdenciário', slug='previdenciario', arq='Previdenciario_apostila', tcdf='Previdenciário',
                 pdfs=[('previdenciario-seguridade-social-rgps-e-rpps', None), ('previdenciario-rpps-df-lc-769', None), ('previdenciario-previdencia-complementar-lc-108-2001', None), ('previdenciario-previdencia-complementar-lc-109-2001', None), ('previdenciario-previdencia-complementar-lc-932', None)],
                 fonte='Constituição Federal (arts. 40 e 201), Leis 8.212/1991, 8.213/1991 e 9.717/1998, LC 108/2001, LC 109/2001 e LC distrital 769/2008 e 932/2017, texto consolidado.'),
    'lodf': dict(mat='LODF', site='Lei Orgânica do Distrito Federal', nome='Lei Orgânica do Distrito Federal', slug='lodf', arq='LODF_apostila', tcdf='LODF',
                 pdfs=[('lodf-lodf-titulos-i-e-ii', None), ('lodf-lodf-capitulo-iii', None), ('lodf-lodf-capitulos-iv-e-v', None)],
                 fonte='Lei Orgânica do Distrito Federal, texto consolidado (SINJ-DF).'),
    'rju': dict(mat='RJU LC840', nome='RJU LC 840/2011', slug='rju-lc840', arq='RJU_LC840_apostila', tcdf='RJU LC840',
                pdfs=[('rju-lc840-rju-lc-840-capitulos-i-ii-e-iii', None), ('rju-lc840-rju-lc-840-capitulo-iv', None), ('rju-lc840-rju-lc-840-capitulos-v-a-ix', None), ('rju-lc840-comparativa-lc-840-lei-8-112', None)],
                fonte='Lei Complementar distrital 840/2011 (Regime Jurídico dos Servidores do DF), texto consolidado (SINJ-DF), e Lei 8.112/1990 na comparação.'),
    'fin': dict(mat='Direito Financeiro', nome='Direito Financeiro', slug='direito-financeiro', arq='Direito_Financeiro_apostila',
                pdfs=[('afo-lei-4-320-1964', None), ('afo-lei-de-responsabilidade-fiscal-lc-101-2000', None), ('afo-decreto-distrital-32-598-2010', None)],
                fonte='Constituição Federal (arts. 163 a 169), Lei 4.320/1964, Lei Complementar 101/2000 (LRF) e Decreto distrital 32.598/2010, texto consolidado.'),
    'aud': dict(mat='Auditoria Fiscal do ICMS e do ISS', nome='Auditoria Fiscal do ICMS e do ISS', slug='auditoria-icms-iss', arq='Auditoria_ICMS_ISS_apostila', pdfs=[],
                fonte='NBC TA (CFC; 240, 315, 330, 500, 501, 505, 540, 550, 560, 570 e 580), Lei Complementar 87/1996 (Lei Kandir) e Lei Complementar 116/2003 (ISS), texto carregado na plataforma.'),
    'cg': dict(mat='Contabilidade Geral e de Custos', nome='Contabilidade Geral e de Custos', slug='contabilidade-geral-custos', arq='Contabilidade_Geral_Custos_apostila', pdfs=[],
               fonte='Lei 6.404/1976 e Decreto-lei 1.598/1977 (texto carregado), CPC 00 (R2) e CPC 16 (R1) (CPC/CFC), Eliseu Martins (Contabilidade de Custos) e Berbel (Introdução à Contabilidade e Análise de Custos); resumos redigidos por IA só a partir dessas fontes e das resoluções.'),
    'econ': dict(mat='Economia e Finanças Públicas', nome='Economia e Finanças Públicas', slug='economia-financas-publicas-rfb', arq='Economia_Financas_Publicas_RFB_apostila', pdfs=[],
                 apostila_concurso='rfb-2026-carreira-tributaria-aduaneira', rfb='Economia e Finanças Públicas', dados='econrfb', enxuto=True, sem_capa=True, concurso='RFB (Auditor-Fiscal)', edital_nome='RFB 2026, Auditor-Fiscal da Receita Federal do Brasil (AFRFB), matéria 6',      # itens e numeração do edital da RFB (a lista do site já está nessa numeração)
                 fonte='Constituição Federal (arts. 3º e 153), Lei 4.320/1964, Lei Complementar 101/2000 (LRF), Lei Complementar 200/2023 e as leis e decretos-leis dos planos de estabilização (ementas conferidas na base do Senado), texto carregado quando houver; microeconomia, macroeconomia e finanças públicas por doutrina básica (conceitos consagrados); resumos redigidos por IA só a partir dessas fontes e das resoluções.'),
    'cgrfb': dict(mat='Contabilidade Geral e Avançada', nome='Contabilidade Geral e Avançada', slug='contabilidade-geral-avancada-rfb', arq='Contabilidade_Geral_Avancada_RFB_apostila', pdfs=[],
                  apostila_concurso='rfb-2026-carreira-tributaria-aduaneira', rfb='Contabilidade Geral e Avançada', dados='cgrfb', enxuto=True, sem_capa=True, concurso='RFB (Auditor-Fiscal)', edital_nome='RFB 2026, Auditor-Fiscal da Receita Federal do Brasil (AFRFB), matéria 9',      # itens e numeração do edital da RFB (a lista do site já está nessa numeração)
                  fonte='Lei 6.404/1976 e Decreto-lei 1.598/1977 (texto carregado), NBC TG Estrutura Conceitual e NBC TG 01, 03, 04, 06, 07, 09, 12, 15, 16, 18, 20, 23, 25, 26, 27, 28, 31, 32, 33, 39, 41, 46, 47, 48 e 50 e ITG 2000 (CFC; vigentes em 2026), LC 87/1996 e Lei 8.212/1991 (texto carregado); análise das demonstrações, folha e custos por doutrina básica (conceitos consagrados); resumos redigidos por IA só a partir dessas fontes e das resoluções.'),
    'audrfb': dict(mat='Auditoria', nome='Auditoria', slug='auditoria-rfb', arq='Auditoria_RFB_apostila', pdfs=[],
                   apostila_concurso='rfb-2026-carreira-tributaria-aduaneira', rfb='Auditoria', dados='audrfb', enxuto=True, sem_capa=True, concurso='RFB (Auditor-Fiscal)', edital_nome='RFB 2026, Auditor-Fiscal da Receita Federal do Brasil (AFRFB), matéria 10',
                   fonte='NBC TA 200, 210, 220, 230, 240, 250, 260, 265, 300, 315, 320, 330, 402, 450, 500, 501, 505, 510, 520, 530, 540, 550, 560, 570, 580, 600, 610, 700, 701, 705, 706, 710 e 720 (CFC; texto carregado), NBC TG 01, 04, 16, 18, 27, 28, 47, Lei 6.404/1976 e LC 105/2001 (texto carregado); controle interno, auditoria interna e governamental por doutrina básica (conceitos consagrados); resumos redigidos por IA só a partir dessas fontes e das resoluções.'),
    'dtrfb': dict(mat='Direito Tributário', nome='Direito Tributário', slug='direito-tributario-rfb', arq='Direito_Tributario_RFB_apostila', pdfs=[],
                  apostila_concurso='rfb-2026-carreira-tributaria-aduaneira', rfb='Direito Tributário', dados='dtrfb', enxuto=True, sem_capa=True, concurso='RFB (Auditor-Fiscal)', edital_nome='RFB 2026, Auditor-Fiscal da Receita Federal do Brasil (AFRFB), matéria 11',      # itens e numeração do edital da RFB (a lista do site já está nessa numeração)
                  fonte='Constituição Federal, Código Tributário Nacional (Lei 5.172/1966), LC 87/1996, LC 116/2003, LC 123/2006, LC 225/2026, Lei 8.137/1990, Lei 8.397/1992, Lei 11.101/2005 e Decreto 70.235/1972 (texto carregado na plataforma); resumos redigidos por IA só a partir dessas fontes e das resoluções das questões.'),
    'prevrfb': dict(mat='Direito Previdenciário', nome='Direito Previdenciário', slug='direito-previdenciario-rfb', arq='Direito_Previdenciario_RFB_apostila', pdfs=[],
                    apostila_concurso='rfb-2026-carreira-tributaria-aduaneira', rfb='Direito Previdenciário', dados='prevrfb', enxuto=True, sem_capa=True, concurso='RFB (Auditor-Fiscal)', edital_nome='RFB 2026, Auditor-Fiscal da Receita Federal do Brasil (AFRFB), matéria 12',      # itens e numeração do edital da RFB (a lista do site já está nessa numeração)
                    fonte='Constituição Federal, Lei 8.212/1991, Lei 8.213/1991, Decreto 3.048/1999, EC 103/2019, LC 108 e 109/2001, Lei 10.666/2003, CTN, LINDB, súmulas do STJ (PDF oficial do STJ) e estudos do IPEA (item 4.1) (texto carregado na plataforma); resumos redigidos por IA só a partir dessas fontes e das resoluções das questões.'),
    'ltrfb': dict(mat='Legislação Tributária', nome='Legislação Tributária', slug='legislacao-tributaria-rfb', arq='Legislacao_Tributaria_RFB_apostila', pdfs=[],
                  apostila_concurso='rfb-2026-carreira-tributaria-aduaneira', rfb='Legislação Tributária', dados='ltrfb', enxuto=True, sem_capa=True, concurso='RFB (Auditor-Fiscal)', edital_nome='RFB 2026, Auditor-Fiscal da Receita Federal do Brasil (AFRFB), matéria 13',      # itens e numeração do edital da RFB (a lista do site já está nessa numeração)
                  fonte='Constituição Federal, CTN, Lei 7.713/1988, Lei 8.981/1995, Lei 9.249/1995, Lei 9.430/1996, Lei 9.532/1997, Lei 9.718/1998, Lei 10.637/2002, Lei 10.833/2003, Lei 12.973/2014, LC 123/2006, LC 214/2025, Decreto 9.580/2018 (RIR), Decreto 7.212/2010 (RIPI), Decreto 6.306/2007 (RIOF), Lei 9.393/1996, Lei 10.336/2001 e demais normas tributárias federais (texto carregado na plataforma); resumos redigidos por IA só a partir dessas fontes e das resoluções das questões.'),
    'cirfb': dict(mat='Comércio Internacional', nome='Comércio Internacional', slug='comercio-internacional-rfb', arq='Comercio_Internacional_RFB_apostila', pdfs=[],
                  apostila_concurso='rfb-2026-carreira-tributaria-aduaneira', rfb='Comércio Internacional', dados='cirfb', enxuto=True, sem_capa=True, concurso='RFB (Auditor-Fiscal)', edital_nome='RFB 2026, Auditor-Fiscal da Receita Federal do Brasil (AFRFB), matéria 14',      # itens e numeração do edital da RFB (a lista do site já está nessa numeração)
                  fonte='Tratado de Assunção (Decreto 350/1991), Protocolo de Ouro Preto (Decreto 1.901/1996), Protocolo de Olivos (Decreto 4.982/2004), Decreto 8.058/2013 (antidumping), Decreto 9.326/2018 (Facilitação do Comércio), Lei 14.286/2021 (câmbio), Lei 9.019/1995, Lei 4.131/1962, Lei 5.025/1966 e Decreto 660/1992 (texto carregado na plataforma); resumos redigidos por IA só a partir dessas fontes e das resoluções das questões.'),
    'lotcdf': dict(mat='Lei Orgânica do TCDF', nome='Lei Orgânica do TCDF', slug='lei-organica-tcdf', arq='Lei_Organica_TCDF_apostila', tcdf='Lei Orgânica do TCDF',
                   pdfs=[('lei-organica-do-tcdf-lei-organica-do-tcdf-lc-1-1994', None)], fonte='Lei Orgânica do TCDF (LC distrital 1/1994), texto consolidado (SINJ-DF).'),
    'ri': dict(mat='Reg. Interno', nome='Regimento Interno do TCDF', slug='regimento-interno-tcdf', arq='Regimento_Interno_TCDF_apostila', tcdf='Reg. Interno',
               pdfs=[('reg-interno-regimento-interno-do-tcdf-res-296-2016', None)], fonte='Regimento Interno do TCDF (Resolução 296/2016), texto consolidado.'),
    'l14133': dict(mat='Lei 14.133 220', site='Licitações e contratos administrativos', nome='Lei 14.133/2021 (Licitações e Contratos)', slug='lei-14-133', arq='Lei_14133_apostila', tcdf='Lei 14.133 220',
                   pdfs=[('lei-14-133-220-licitacoes-e-contratos-administrativos', None), ('lei-14-133-220-nova-lei-de-licitacoes-e-contratos-lei-14-133-2021', None)],
                   fonte='Lei 14.133/2021 (Nova Lei de Licitações e Contratos Administrativos), texto consolidado (Planalto). Valores atualizados por decreto: confira o decreto do ano.'),
    'pdpm': dict(mat='PDPM Mulheres', nome='PDPM Mulheres (Lei Maria da Penha e PDPM-II DF)', slug='pdpm-mulheres', arq='PDPM_Mulheres_apostila', tcdf='PDPM Mulheres',
                 pdfs=[('pdpm-mulheres-lei-maria-da-penha-lei-11-340-2006', None), ('pdpm-mulheres-pdpm-ii-df-e-decreto-distrital-42-590', None)],
                 fonte='Lei 11.340/2006 (Maria da Penha) e Decreto distrital 42.590, texto consolidado.'),
    'cdf': dict(mat='Conhec. DF', nome='Conhecimentos do Distrito Federal', slug='conhec-df', arq='Conhecimentos_DF_apostila', tcdf='Conhec. DF',
                pdfs=[('conhec-df-conhecimentos-do-df-e-ride-parte-1', None), ('conhec-df-conhecimentos-do-df-e-ride-parte-2', None)],
                fonte='Conhecimentos do DF e da RIDE, conforme o edital do TCDF; confira dados atualizados (população, divisão administrativa) em fonte oficial.'),
    'emp': dict(mat='Direito Empresarial', nome='Direito Empresarial', slug='direito-empresarial', arq='Direito_Empresarial_apostila', pdfs=[('direito-empresarial-anterior', 22)],
                fonte='Código Civil (Lei 10.406/2002), Lei 6.404/1976, Lei 11.101/2005 e demais normas do edital, texto consolidado (Planalto).'),
}
DADOS_ARQ = lambda cod: os.path.join(RAIZ, 'tools', f'apostila_{GERAL[cod].get("dados", cod) if cod in GERAL else cod}_dados.json')
DADOS = {c_: (json.load(open(DADOS_ARQ(c_), encoding='utf-8')) if os.path.exists(DADOS_ARQ(c_)) else {}) for c_ in ('civ', 'dt', 'lt', 'cp') + tuple(GERAL)}      # resumo, tabelas e checklist por assunto (redigidos pelo modo <cod>dados)
_cod_ = QUAL[:-5] if QUAL.endswith('dados') else QUAL
if _cod_ in GERAL and GERAL[_cod_].get('rfb'): EDITAL_RFB = GERAL[_cod_]['rfb']      # liga os itens da RFB antes de montar/gerar
# apostila enxuta (usuário, 22/12/2026): sem capa/apresentação/sumário (abre direto no 1º assunto) e com poucos destaques; só as apostilas com a flag em GERAL
ENXUTO = bool(_cod_ in GERAL and GERAL[_cod_].get('enxuto')); SEM_CAPA = bool(_cod_ in GERAL and GERAL[_cod_].get('sem_capa'))
NOME_MAT = {**{k_: v_['nome'] for k_, v_ in GERAL.items()}, 'civ': 'Direito Civil', 'dt': 'Direito Tributário', 'lt': 'Legislação Tributária do DF', 'cp': 'Contabilidade Pública'}      # resumo, tabelas e checklist por assunto (redigidos pelo modo civdados)
def gerar_dados(cod):      # redige, em lote (sonnet, sem ferramentas), resumo + tabelas comparativas + checklist de cada assunto dos itens 9–20, só a partir do texto da lei carregado e das resoluções
    import tempfile, concurrent.futures as cf
    DADOS_CIV = DADOS[cod]; ap = construir(cod)[0]; secs = [x for c in ap['caps'] for x in c['secs'] if (x.get('merge') or x.get('merge_cp')) and dkey(x['titulo']) not in DADOS_CIV]
    SIS = (f'Você redige material de estudo de {NOME_MAT[cod]} para concurso ({GERAL[cod].get("concurso", "TCDF/SEEC-DF") if cod in GERAL else "TCDF/SEEC-DF"}), ESTRITAMENTE a partir dos textos de lei e das regras fornecidos. '
           'É PROIBIDO inventar número, prazo, valor, artigo ou jurisprudência que não esteja nos textos fornecidos; cite só artigos fornecidos. Português do Brasil, conciso, sem markdown além de **negrito** em termos-chave. '
           'Para cada assunto devolva: "resumo" (3 a 6 frases com a essência do assunto), "tabelas" (0 a 2 tabelas comparativas úteis, cada uma {"titulo","cab":[colunas],"linhas":[[células]]}, só se houver comparação real nos textos; senão []) e '
           '"checklist" (6 a 8 itens curtos de fixação, cada um uma afirmação verdadeira e objetiva que o aluno deve saber). Responda SÓ com um JSON {"<chave do assunto: o texto exato entre colchetes após ASSUNTO>": {"resumo":..., "tabelas":[...], "checklist":[...]}, ...}.')
    def prompt(lote):
        out = []
        for x in lote:
            arts = '\n'.join(f'{a["rot"]} · {a["sg"]}: ' + ' '.join(a['linhas'])[:1500] for a in x['artigos'][:6]) or '\n'.join(' '.join(b_['lei'])[:1500] for b_ in x.get('blocos', [])[:4])
            out.append(f'=== ASSUNTO [{dkey(x["titulo"])}] — {x["titulo"]}\nARTIGOS:\n{arts or "(texto da norma não carregado)"}\nREGRAS DAS QUESTÕES:\n' + '\n'.join('- ' + re.sub(r'==|~~|\*\*', '', y) for y in x['pontos'][:12]) + '\nPALAVRAS-CHAVE: ' + ', '.join(x['chaves']))
        return '\n\n'.join(out)
    def rodar(lote):
        for tent in range(2):
            try:
                r = subprocess.run(['claude', '-p', '--model', 'sonnet', '--output-format', 'json', '--tools', '', '--system-prompt', SIS, '--no-session-persistence', '--disable-slash-commands'], input=prompt(lote), capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='civd_'), timeout=900, env=dict(os.environ, MAX_THINKING_TOKENS='0'))
                t = json.loads(r.stdout)['result']; return json.loads(t[t.index('{'):t.rindex('}') + 1])
            except Exception as e: err = e
        print('falhou o lote', [num(x['titulo']) for x in lote], err); return {}
    lotes = [secs[i:i + 3] for i in range(0, len(secs), 3)]; print(len(secs), 'assuntos em', len(lotes), 'lotes')
    with cf.ThreadPoolExecutor(4) as ex:
        for res in ex.map(rodar, lotes):
            DADOS_CIV.update({k: v for k, v in res.items() if isinstance(v, dict) and v.get('resumo')})
            json.dump(DADOS_CIV, open(DADOS_ARQ(cod), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('gravados', len(DADOS_CIV))
def construir(cod):
    global ORIGS, ORIG_N, BLOCO_PAG, PI_TIT, PI_NOTA, PII_SUB, PI_MD, TCDF_CHAVE
    TCDF_CHAVE = GERAL.get(cod, {}).get('tcdf')
    if cod in GERAL: GERAL[cod]['pdfs'] = [(a, n_ or _paginas(a)) for a, n_ in GERAL[cod]['pdfs']]
    if cod == 'cp': return construir_cp()
    if cod in GERAL:      # Anexo = apostila anterior da matéria (PDF original, sem alteração); todos os assuntos seguem o padrão mesclado
        g_ = GERAL[cod]; ORIGS = [(os.path.join(RAIZ, 'apostilas', a + '.pdf'), n_) for a, n_ in g_['pdfs']]; ORIG_N = sum(n_ for _, n_ in g_['pdfs'])
        BLOCO_PAG = {}; pos = 1
        for i, (_, n_) in enumerate(g_['pdfs'], 1): BLOCO_PAG[i] = pos; pos += n_
        PI_TIT = 'Anexo — apostila anterior'; PI_NOTA = ''; PII_SUB = f'Apostila anterior de {g_["nome"]}, incluída sem alteração (páginas originais em PDF).'
    if cod == 'civ':      # Parte I = os 8 PDFs de Direito Civil já existentes (sem alteração); Parte II = itens do edital que eles não cobrem
        ORIGS = [(os.path.join(RAIZ, 'apostilas', a + '.pdf'), n_) for a, n_ in CIV_PDFS]; ORIG_N = sum(n_ for _, n_ in CIV_PDFS)
        BLOCO_PAG = {}; pos = 1
        for i, (_, n_) in enumerate(CIV_PDFS, 1): BLOCO_PAG[i] = pos; pos += n_
        PI_TIT = 'Parte I — Apostilas de Direito Civil (8 PDFs), incluídas sem alteração'; PI_NOTA = 'Conteúdo na Parte I (apostila de Direito Civil), página indicada acima.'
        PII_SUB = 'As 8 apostilas de Direito Civil, incluídas sem alteração (LINDB, pessoas naturais, domicílio, pessoas jurídicas, bens, negócio jurídico, atos ilícitos e responsabilidade civil, prescrição e decadência).'
    if cod == 'dt':
        mat, cob = 'Direito Tributário', set(); nome = 'Direito Tributário'; slug = 'd-tributario'; arq = 'Direito_Tributario_apostila'
        sub = 'Apostila completa: a apostila de estudo ativo de 04/09 (Parte I, sem alteração) e os itens do edital que ela não cobre (Parte II): CTN, fontes, crédito tributário, lançamento, garantias, administração e dívida ativa'
        intro = ['Reúne em **uma só apostila** o Direito Tributário. A **Parte I** é a apostila de estudo ativo de 04/09, incluída **sem alteração** (itens 1, 3.1 a 3.4, 4.2, 4.3, 4.6.2 e 5). A **Parte II** traz os demais itens do edital, sem repetir o conteúdo da Parte I.',
                 'Na Parte II, cada assunto traz o **texto literal** dos artigos mais cobrados, as **palavras-chave**, as **regras** que a banca explora (★ = mais repetidas), a **pegadinha** e o **macete**, o **nível de cobrança** (vermelho = alta, amarelo = média, verde = baixa), o selo **▲ recente** (2024 a 2026) e o botão **➤ Treinar este assunto**. O sumário e o ranking cobrem os dois blocos, com link para a página.']
        kart, cap, npts = 5, 1100, 8
    elif cod in GERAL:
        g_ = GERAL[cod]; mat, cob = g_['mat'], set(); nome = g_['nome']; slug = g_['slug']; arq = g_['arq']
        sub = f'Apostila pelos itens do edital de {nome}' + (', com a apostila anterior em anexo' if g_['pdfs'] else '')
        intro = [f'Organizada pelos itens do edital de **{nome}**. **Todos os assuntos seguem o mesmo padrão**: **nível de cobrança** (vermelho = alta, amarelo = média, verde = baixa; **cinza = só questões inéditas**, que não contam), quantidade de questões de prova real, resumo teórico, tabelas comparativas, análise **artigo por artigo** com 2 questões reais e a pegadinha provável, **palavras-chave**, pontos ★ e **checklist de fixação**.',
                 ] + ([f'A apostila anterior de {nome} segue **sem alteração no Anexo**, no fim do PDF (páginas originais).'] if g_['pdfs'] else [])
        kart, cap, npts = 8, 1700, 12
    elif cod == 'civ':
        mat, cob = 'Direito Civil', set(); nome = 'Direito Civil'; slug = 'direito-civil'; arq = 'Direito_Civil_apostila'
        sub = 'Apostila completa pelos 20 itens do edital, com as 8 apostilas originais em anexo: LINDB, pessoas, bens, negócio jurídico, obrigações, contratos, direitos reais, posse, família e sucessões'
        intro = ['Reúne em **uma só apostila** o Direito Civil, organizada pelos 20 itens do edital. **Todos os assuntos seguem o mesmo padrão**: **nível de cobrança** (vermelho = alta, amarelo = média, verde = baixa; **cinza = só questões inéditas**, que não contam), quantidade de questões de prova real, **texto literal** dos artigos mais cobrados, **palavras-chave**, **regras** que a banca explora (★ = mais repetidas), **pegadinha**, **macete** e botão ➤ Treinar.',
                 'As 8 apostilas de Direito Civil que já existiam (LINDB, pessoas naturais, domicílio, pessoas jurídicas, bens, negócio jurídico, atos ilícitos e responsabilidade civil, prescrição e decadência) seguem **sem alteração no Anexo**, no fim do PDF; cada assunto coberto por elas traz o link “Teoria completa” para a teoria completa.']
        kart, cap, npts = 8, 1700, 12
    else:
        mat, cob = 'Legislação Tributária', set(); nome = 'Legislação Tributária do DF'; slug = 'legislacao-tributaria'; arq = 'Legislacao_Tributaria_apostila'
        sub = 'Legislação distrital e normas aplicáveis ao DF: LC 4/1994, ICMS, ISS, IPVA, ITCD, ITBI, TLP, CIP, contribuição de melhoria, parcelamento, convênios, Simples Nacional e processo administrativo fiscal'
        intro = ['Organizada pelos 22 itens de **Legislação Tributária** do edital. Cada assunto traz o **texto literal** dos artigos mais cobrados, as **regras** que a banca explora, a **pegadinha** e o **macete**.',
                 '**Atenção às fontes:** o RICMS-DF (Decreto 18.955/1997), o Ajuste SINIEF 07/2005 e o Decreto 23.499/2002 não têm texto oficial integral carregado (o SINJ traz só a redação original do RICMS; o CONFAZ não abriu; o Decreto 23.499 está em compilação não oficial). Nesses assuntos, o conteúdo vem das questões; **confira o texto vigente** na fonte oficial.']
        kart, cap, npts = 8, 1700, 12      # completa: mais artigos, mais texto e mais regras por assunto
    itens, mp, por = montar(mat, cob)
    DUPNUMS.clear(); DUPNUMS.update(n_ for n_, c_ in collections.Counter(num(r_) for r_ in por).items() if c_ > 1)
    pedidos = {(sg, n) for qs in por.values() for q in qs for sg, n in q['arts']}; tx = textos(pedidos)
    caps = collections.OrderedDict()
    for rot, qs in por.items():
        n = int(num(rot).split('.')[0]); t = next(tt for nn, tt, ss in itens if nn == n); sec = secao(rot, qs, kart, tx, cap, npts)
        sec['nivel'] = None
        COB_ = COB_BLOCO if cod == 'dt' else {}
        if cod == 'civ' and num(rot) in COB_CIV: sec['anexo'] = COB_CIV[num(rot)]
        elif (cod in GERAL or cod in ('civ', 'dt', 'lt')) and num(rot) not in COB_:      # estrutura mesclada (resumo, tabelas comparativas, artigo por artigo com 2 questões, checklist) + padrão atual; Parte I (dt) e Anexo (civ) ficam como estão
            sec['merge'] = True; dd = DADOS[cod].get(dkey(rot)) or DADOS[cod].get(rot) or DADOS[cod].get(num(rot), {}); sec['resumo'] = dd.get('resumo', ''); sec['tab_g'] = dd.get('tabelas', []); sec['checklist'] = dd.get('checklist', [])      # chave: número, título inteiro (quando o número se repete) ou, por fim, só o número
        if num(rot) in COB_:      # conteúdo já está na Parte I (apostila de 04/09): aqui só estatística, nível e link
            sec.update(ext=COB_[num(rot)], lei=[], pontos=[], chaves=[], sem_texto=False); sec.pop('peg', None); sec.pop('macete', None)
        if sec['sem_texto'] and not sec.get('ext'): sec['aviso'] = 'Texto da norma não carregado na plataforma: o conteúdo abaixo vem das resoluções das questões. Confira o dispositivo na fonte oficial.'
        caps.setdefault(n, dict(n=n, t=t, secs=[]))['secs'].append(sec)
    def chave(s): return [int(x) for x in re.findall(r'\d+', num(s['titulo']))]
    for c in caps.values(): c['secs'].sort(key=chave)
    todas = [x for c in caps.values() for x in c['secs']]; leg = niveis(todas)
    for k, x in enumerate(todas): x['id'] = f's{cod}{k}'
    for c in caps.values(): c['id'] = f'c{cod}{c["n"]}'
    rank = []      # sem páginas de ranking "Assuntos mais cobrados" em nenhuma apostila (usuário, 09/12/2026)
    return dict(anexo=(cod == 'civ' or cod in GERAL), site=('Direito Civil' if cod == 'civ' else GERAL[cod].get('site', GERAL[cod]['mat']) if cod in GERAL else MATERIA_SITE), nome=nome, materia=mat, sub=sub, intro=intro, rank=rank, leg=leg, caps=[caps[k] for k in sorted(caps)], fontes=FONTES_BASE[:1] + ['Resoluções das questões da lista de D.Tributário classificadas nos itens da Legislação Tributária do edital (⚖️ dispositivo, 📌 regra, 🪤 armadilha, 💡 macete).'] * (cod == 'lt') + ([f'Resoluções das questões da lista de Direito Civil (⚖️ dispositivo, 📌 regra, 🪤 armadilha, 💡 macete). Conferência em {HOJE.strftime("%d/%m/%Y")}: o texto do Código Civil carregado é o consolidado vigente (Normas.leg.br, Senado); a reforma do Código Civil (PL 4/2025) segue em tramitação no Senado e **não está em vigor**; não encontrei alteração recente da LINDB. Confira sempre o texto vigente no Planalto antes da prova.'] if cod == 'civ' else FONTES_BASE[1:] * (cod != 'lt')) + (['Texto consolidado dos tributos distritais: SINJ-DF (sinj.df.gov.br), sem as redações revogadas.'] if cod == 'lt' else ['Código Civil (Lei 10.406/2002), LINDB (Decreto-Lei 4.657/1942) e demais normas do edital, texto consolidado (Planalto e Senado).'] if cod == 'civ' else ['Código Tributário Nacional (Lei 5.172/1966) e Constituição Federal, texto consolidado (Planalto e Senado).'])), slug, arq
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
def publicar(slug, arq, nome, titulo_botao, materia='D.Tributário', conc=None):      # conc = id do concurso: a apostila só aparece nele (campo "c" do registro) e, nele, substitui a genérica da matéria
    pdf = f'apostilas/{slug}/{arq}.pdf'; kb = round(os.path.getsize(os.path.join(RAIZ, pdf)) / 1024)
    ap = os.path.join(RAIZ, 'js', 'apostilas-dados.js'); a = open(ap, encoding='utf-8').read()
    for velho in ANTIGOS: a = re.sub(r' \{\s*"m": "[^"]*",\s*"t": "[^"]*",\s*"id": "[^"]*",\s*"kb": \d+,\s*"url": "%s",\s*"local": true\s*\},?\n' % re.escape(velho), '', a)      # qualquer matéria (ex.: botões antigos de "AFO")
    reg = {"m": materia, "t": titulo_botao, "id": "", "kb": kb, "url": pdf, "local": True}
    if conc: reg["c"] = conc
    reg["rev"] = datetime.datetime.now().strftime('%Y%m%d%H%M')      # revisão do PDF: o visualizador descarta marcas salvas de outra revisão (js/apostila-pdf.js, pdfaSalvo)
    bloco = ' ' + json.dumps(reg, ensure_ascii=False, indent=1).replace('\n', '\n ')
    if pdf in a: a = re.sub(r' \{\s*"m": "%s",\s*"t": "[^"]*",\s*"id": "",\s*"kb": \d+,\s*"url": "%s",\s*"local": true(?:,\s*"c": "[^"]*")?(?:,\s*"rev": "[^"]*")?\s*\},?\n' % (re.escape(materia), re.escape(pdf)), lambda _m: bloco + ',\n', a, count=1)
    else: a = re.sub(r',?\s*\n\];\n', lambda _m: ',\n' + bloco + '\n];\n', a, count=1)
    open(ap, 'w', encoding='utf-8').write(a)
    # o selo "Atualizar de acordo com o edital" lê js/apostilas-secoes.js (títulos do .md): regenerar sempre que uma apostila muda (o .md é gravado antes de publicar())
    try: subprocess.run(['node', os.path.join(RAIZ, 'tools', 'gerar_secoes_apostilas.js')], cwd=RAIZ, check=False)
    except Exception: pass
    return kb
ANTIGOS = ['apostilas/d-tributario/Direito_Tributario_itens_complementares.pdf', 'apostilas/d-tributario/Direito_e_Legislacao_Tributaria_apostila.pdf', 'apostilas/d-tributario-direito-tributario-04-09.pdf']      # botões que esta geração substitui
if QUAL.endswith('dados') and QUAL[:-5] in ('civ', 'dt', 'lt', 'cp') + tuple(GERAL): gerar_dados(QUAL[:-5]); sys.exit(0)
# ---- Portões antes de gerar (usuário, 15/12/2026): matéria completa e teoria conferida há no máximo 7 dias ----
NOMES_VIG = {'civ': ['Direito Civil'], 'dt': ['D.Tributário'], 'lt': ['Legislação Tributária'], 'cp': ['Contabilidade Pública']}
def gate(cod):
    pend = []
    nomes = NOMES_VIG.get(cod) or sorted({GERAL[cod]['mat'], GERAL[cod].get('site', GERAL[cod]['mat'])})
    r = subprocess.run(['node', os.path.join(RAIZ, '.claude/skills/atualizacao-legal-semanal/vigencia.js')] + nomes, capture_output=True, text=True, cwd=RAIZ)
    if r.returncode: pend.append('VIGÊNCIA: ' + r.stdout.strip())
    if cod in GERAL:      # completude: todo item/subitem folha do edital com 10 ou mais questões na lista
        try:
            if GERAL[cod].get('tcdf'):
                src = open(os.path.join(RAIZ, 'js', 'edital.js'), encoding='utf-8').read(); m_ = re.search(r"\n  '%s': \{\s*itens: \[(.*?)\]" % re.escape(GERAL[cod]['tcdf']), src, re.S)
                folhas = [a or b for a, b in re.findall(r"'((?:[^'\\]|\\.)*)'|\"([^\"]*)\"", m_.group(1))] if m_ else []
                cont = collections.Counter(norm(q['ass']) for q in Q); falta = [(f, cont.get(norm(f), 0)) for f in folhas if cont.get(norm(f), 0) < 10]
            else:
                itens_ = edital(GERAL[cod]['mat']); mp_ = rotula(GERAL[cod]['mat'], itens_); folhas = sorted({v[2] for v in mp_.values()})
                cont = collections.Counter(mp_[norm(q['ass'])][2] for q in Q if norm(q['ass']) in mp_); falta = [(f, cont.get(f, 0)) for f in folhas if cont.get(f, 0) < 10]
            if falta: pend.append('MATÉRIA INCOMPLETA (<10 questões): ' + '; '.join('%s (%d)' % (f[:50], n) for f, n in falta[:12]) + (' …(+%d)' % (len(falta) - 12) if len(falta) > 12 else ''))
        except Exception as e: pend.append('não consegui conferir a completude (%s); confira os itens com menos de 10 antes de gerar' % e)
    return pend
if not os.environ.get('APOSTILA_SEM_GATE'):
    bloq = {c: gate(c) for c in (['dt', 'lt'] if QUAL in ('todas', 'uni') else [QUAL])}
    if any(bloq.values()):
        for c, p_ in bloq.items():
            for x in p_: print('✘ %s: %s' % (c, x))
        sys.exit('Apostila NÃO gerada: matéria incompleta ou teoria sem conferência recente (regra de 15/12/2026). Resolva as pendências, ou use APOSTILA_SEM_GATE=1 só com autorização do usuário.')
for cod in (['dt', 'lt'] if QUAL in ('todas', 'uni') else [QUAL]):
    ap, slug, arq = construir(cod)
    if cod in GERAL and GERAL[cod].get('tcdf'): ap['edital'] = 'TCDF 2026'
    if cod in GERAL and GERAL[cod].get('edital_nome'): ap['edital'] = GERAL[cod]['edital_nome']
    if cod in GERAL: ap['fontes'] = [FONTES_BASE[0], f'Resoluções das questões da lista de {ap["nome"]} (⚖️ dispositivo, 📌 regra, 🪤 armadilha, 💡 macete). Conferência em {HOJE.strftime("%d/%m/%Y")}: textos de lei carregados na plataforma (consolidados); confira sempre o texto vigente no Planalto antes da prova.', GERAL[cod]['fonte']]
    if cod == 'civ': ANTIGOS += ['apostilas/' + a + '.pdf' for a, _ in CIV_PDFS]
    if cod in GERAL: ANTIGOS += ['apostilas/' + a + '.pdf' for a, _ in GERAL[cod]['pdfs']]      # botões das apostilas anteriores: elas agora estão no Anexo
    os.makedirs(os.path.join(RAIZ, 'apostilas', slug), exist_ok=True)
    pdf = os.path.join(RAIZ, 'apostilas', slug, arq + '.pdf'); render(ap, pdf, pdf[:-4] + '.md')
    kb = publicar(slug, arq, ap['nome'], ap['nome'] + (' — apostila completa (04/09 + itens complementares)' if cod == 'dt' else ' — apostila completa (todos os itens do edital + anexo)' if cod == 'civ' else ' — apostila por itens do edital (SEEC-DF)' if cod == 'cp' else (' — apostila por itens do edital (RFB)' if GERAL[cod].get('rfb') else ' — apostila por itens do edital + anexo') if cod in GERAL else ' — apostila por itens do edital'), ap['materia'] if cod in ('cp', 'civ') or cod in GERAL else 'D.Tributário', GERAL[cod].get('apostila_concurso') if cod in GERAL else None)
    print(cod, '| capítulos', len(ap['caps']), '| seções', sum(len(c['secs']) for c in ap['caps']), '| PDF', kb, 'KB')
for velho in ['apostilas/d-tributario/Direito_Tributario_itens_complementares', 'apostilas/d-tributario/Direito_e_Legislacao_Tributaria_apostila']:      # arquivos das versões anteriores, substituídos
    for ext in ('.pdf', '.md'):
        f = os.path.join(RAIZ, velho + ext)
        if os.path.exists(f): os.remove(f)
