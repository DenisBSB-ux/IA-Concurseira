"""Acrescenta o tópico "Teoria-base" (leis, normas técnicas, jurisprudência e doutrina) ao fim de cada matéria do .docx de um cargo.
Uso (na raiz do repositório): python3 tools/teoria_base/verifica.py  (confere cada norma do catálogo na base do Senado, grava verif.json)
                              python3 tools/teoria_base/monta.py <materias.docx> <saida.docx>
Catálogo: tools/teoria_base/catalogo.py (um dicionário por matéria do AFRFB; outro cargo/edital = novo catálogo). Regras: docs/regras-detalhadas.md. """
import json,re,sys,os,importlib,subprocess,docx
sys.path.insert(0,'tools/teoria_base')
TB=os.environ.get('TB_CAT','catalogo')      # catalogo = AFRFB; catalogo_fono = SES-DF Fonoaudiologia (precisa de verifica.py com o mesmo TB_CAT)
C=importlib.import_module(TB)
V=json.load(open('tools/teoria_base/verif.json' if TB=='catalogo' else f'tools/teoria_base/verif_{TB}.json',encoding='utf-8'))
SEM_INS=getattr(C,'SEM_INS',False)
if not SEM_INS:
    import catalogo_ins as CI
    VI=json.load(open('tools/teoria_base/verif_ins.json',encoding='utf-8'))
def num(n): return f'{n:,}'.replace(',','.')
def ins_da(k): return [] if SEM_INS else [(n,an,sig,m[k]) for n,an,sig,m in CI.INS if k in m]
# enunciados das súmulas já carregadas no site (copiados do portal do STF, conforme js/sumulas-texto.js)
SUM=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs'),vm=require('vm');const sb={};vm.createContext(sb);vm.runInContext(fs.readFileSync('js/sumulas-texto.js','utf8').replace(/^const /m,'var '),sb);console.log(JSON.stringify(sb.SUMULAS_TEXTO))"]))
ORIG, SAIDA = sys.argv[1], sys.argv[2]      # .docx das matérias do cargo (entrada) e .docx com a teoria-base (saída)
d=docx.Document(ORIG)
def ementa(t):
    t=re.sub(r'\s+',' ',t or '').strip()
    letras=[c for c in t if c.isalpha()]
    if letras and sum(c.isupper() for c in letras)/len(letras)>0.6: t=t.lower()
    if t: t=t[0].upper()+t[1:]
    t=re.sub(r'\bd[ao]s? (lei|decreto)\b',lambda m:m.group(0),t)
    if len(t)>150: t=t[:150].rsplit(' ',1)[0].rstrip(',;: ')+'…'
    return t
def entrada(e):
    r=V[f"{e['t']}|{e['n']}|{e['a']}"]
    if e['t']=='CON': return f"{e['r']} — {r['url']}" + (f" · Itens do edital: {e['it']}" if e.get('it') else '')
    em=ementa(r.get('ementa'))
    return f"{r['nome']} — {em} · Itens do edital: {e['it']} · {r['url']}"
h1=[p for p in d.paragraphs if p.style.name=='Heading 1' and p.text.strip()]
assert len(h1)==len(C.CAT)
def novo(texto,estilo,negrito=False,antes=None):
    # o .docx de alguns cargos não traz os estilos 'Heading 2' e 'List Bullet': cai para 'Normal' (título em negrito maior; lista com marcador "• ")
    try: p=d.add_paragraph(style=estilo); simula=None
    except KeyError: p=d.add_paragraph(); simula=estilo
    if simula=='List Bullet': texto='• '+texto; p.paragraph_format.left_indent=docx.shared.Cm(0.8); p.paragraph_format.first_line_indent=docx.shared.Cm(-0.4)
    run=p.add_run(texto); run.bold=bool(negrito) or simula=='Heading 2'
    if simula=='Heading 2': run.font.size=docx.shared.Pt(14)
    if antes is not None: antes._p.addprevious(p._p)
    return p
for i,h in enumerate(h1):
    k=str(i+1); v=C.CAT[k]
    alvo=h1[i+1] if i+1<len(h1) else None
    def put(t,estilo='Normal',neg=False): novo(t,estilo,neg,alvo)
    put('Teoria-base','Heading 2')
    cit=[e for e in v.get('leis',[]) if 'citada' in e['nota']]; out=[e for e in v.get('leis',[]) if 'citada' not in e['nota']]
    if cit:
        put('Normas citadas no edital',neg=True)
        for e in cit: put(entrada(e),'List Bullet')
    if out:
        put('Demais leis e normas da base da matéria',neg=True)
        for e in out: put(entrada(e),'List Bullet')
    infra=[(n,an,sig,it) for n,an,sig,it in ins_da(k) if VI[f'{sig}|{n}|{an}'].get('vigente')]
    if infra:
        put('Instruções normativas da Receita Federal e resoluções do CGSN (vigentes na base de normas da Receita em 21/12/2026)',neg=True)
        for n,an,sig,it in infra:
            r=VI[f'{sig}|{n}|{an}']
            put(f"{'Resolução' if sig=='CGSN' else 'Instrução Normativa'} {sig} nº {num(n) if sig!='CGSN' else n}/{an} ({r['data']}) — {ementa(r['ementa'])} · Itens do edital: {it} · {r['url']}",'List Bullet')
        put('As instruções normativas são alteradas com frequência (por exemplo, a IN RFB 2.055/2021 já foi alterada em 2024 e em 2026): confira a redação atual no sistema de normas da Receita.')
    if v.get('tecnicas'):
        put('Normas técnicas (CFC)',neg=True)
        for t in v['tecnicas']: put(t,'List Bullet')
        put('Texto oficial: site do Conselho Federal de Contabilidade (cfc.org.br), Normas Brasileiras de Contabilidade. O número da revisão (R1, R2…) muda: conferir a vigente.')
    if v.get('outras'):
        put('Outras fontes',neg=True)
        for t in v['outras']: put(t,'List Bullet')
    jur_lei = k in getattr(C,'JUR_LEI',('4','5','10','11','12','13','14','15'))
    if v.get('suls') or jur_lei:
        put('Jurisprudência',neg=True)
        for s in v.get('suls',[]):
            x=SUM[s]; put(f"{x[0]} (STF): {x[1]}",'List Bullet')
        if v.get('suls'): put('Os enunciados acima são os já carregados no site, copiados do portal do STF.')
        fontes=['o STF (portal.stf.jus.br)','o STJ (www.stj.jus.br)']+(['o CARF'] if (k in ('11','13','15') and not SEM_INS) else [])+(['o TCU'] if (k in ('5','7','10') and not SEM_INS) else [])
        put('Demais súmulas, temas de repercussão geral e recursos repetitivos não foram listados: não consegui confirmá-los em fonte oficial nesta sessão. Consultar '+', '.join(fontes[:-1])+' e '+fontes[-1]+'.')
    put('Doutrina de referência (autor — obra; conferir a edição vigente)',neg=True)
    for t in v['doutrina']: put(t,'List Bullet')
    if v.get('nota'): put(v['nota'])
# nota geral no fim do documento
if hasattr(C,'NOTAS'):
    d.add_paragraph('Como esta teoria-base foi montada (21/12/2026)',style='Normal').runs[0].bold=True
    for t in C.NOTAS: novo(t,'List Bullet')
else:
    d.add_paragraph('Como esta teoria-base foi montada (21/12/2026)',style='Normal').runs[0].bold=True
    for t in ['Leis, decretos e emendas: cada norma foi conferida na base oficial de dados abertos do Senado Federal (número, data, ementa e situação). Nenhuma consta como revogada. O link aponta para o texto no portal normas.leg.br. Não comparei o texto artigo por artigo, então alterações recentes dentro de cada norma devem ser conferidas na fonte antes de estudar.',
     'Normas técnicas do CFC (NBC TG, NBC TA, NBC PA, NBC TI): numeração e títulos conforme a série oficial do CFC e dos CPC; não abri o texto oficial nesta sessão. As NBC TA marcadas como carregadas no site têm o texto já copiado do PDF do CFC.',
     'Jurisprudência: só entraram as súmulas cujo enunciado já está carregado no site. O portal do STF bloqueia o acesso automático, então não listei outras para não arriscar erro de número ou de texto.',
     'Doutrina: obras de referência conhecidas da área, por autor e título, sem edição nem ano. Não verifiquei catálogo nem edição atual.',
     'Instruções normativas da Receita Federal (matérias 11, 12, 13, 14 e 15): conferidas uma a uma na base oficial de normas da Receita (número, órgão, ementa, vigência e link); as revogadas foram trocadas pela norma que as substituiu. Portarias, atos declaratórios, convênios e resoluções de outros órgãos não entraram.']:
        d.add_paragraph(t,style='List Bullet')
d.save(SAIDA); print('salvo',SAIDA)
