#!/usr/bin/env python3
"""Apostila da Lei Distrital 4.717/2011 (Carreira de Auditoria Tributária do DF) no padrão das demais:
  teoria/auditoria-tributaria-df/base.json + perfil-padrao.json, TEORIA_BASE_INDICE, itens em js/edital.js, PDF e .md em apostilas/auditoria-tributaria-df/.
Conteúdo extraído do texto compilado do SINJ-DF (Lei 4.717/2011, LC 959/2019, Lei 7.351/2023, Decreto 36.552/2015, Portarias 79 e 122/2022). Uso: python3 tools/gerar_apostila_l4717.py"""
import re, os, json, datetime
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); HOJE = datetime.date.today().isoformat(); SLUG = 'auditoria-tributaria-df'; MAT = 'Lei Distrital nº 4.717/2011 (reestrutura a Carreira de Auditoria Tributária do Distrito Federal)'
def T(titulo, cab, linhas): return dict(titulo=titulo, cab=cab, linhas=linhas)
CAPS = [
 dict(n='1', t='Disposições gerais e estrutura da carreira', art='arts. 1º a 3º', topicos=[
  dict(id='at.1.estrutura', t='Objeto da lei, extinção e criação de cargos',
   resumo='A **Lei 4.717/2011** reestrutura a **Carreira de Auditoria Tributária do Distrito Federal** e foi **declarada constitucional pela ADI 4730** (24/02/2012) nos dispositivos assinalados no SINJ (arts. 2º, 15, 19 e 20 e o Anexo III).',
   pontos=['O **art. 2º** extinguiu os cargos efetivos, **ocupados e vagos**, de **Auditor Tributário**, **Agente Fiscal Tributário** e **Fiscal Tributário** (Lei 33/1989).', 'O **art. 3º** criou **mil cargos** de **Auditor-Fiscal da Receita do Distrito Federal**, estruturados no **Anexo I**.', 'Os ocupantes dos cargos extintos foram **aproveitados** no cargo de Auditor-Fiscal conforme a **tabela de correlação (Anexo III)**.'],
   tabelas=[T('Quem era quem (extinção e aproveitamento)', ['Cargo extinto (Lei 33/1989)', 'Cargo novo'], [['Auditor Tributário', 'Auditor-Fiscal da Receita do DF'], ['Agente Fiscal Tributário', 'Auditor-Fiscal da Receita do DF'], ['Fiscal Tributário', 'Auditor-Fiscal da Receita do DF']])],
   macete='Três cargos extintos viram um só: Auditor-Fiscal da Receita do DF.', peg='Extinção atinge cargos ==ocupados e vagos==; a banca troca por “apenas vagos”.'),
  dict(id='at.1.estrutura-classes', t='Estrutura: classes e padrões',
   resumo='O **Anexo I** estrutura o cargo em **três classes**, cada uma com **cinco padrões (V a I)**: **Especial**, **Primeira** e **Segunda**. O ingresso é no **Padrão I da Segunda Classe**.',
   tabelas=[T('Estrutura original (Anexo I, 2011)', ['Classe', 'Padrões'], [['Especial', 'V, IV, III, II, I'], ['Primeira', 'V, IV, III, II, I'], ['Segunda (inicial)', 'V, IV, III, II, I']])],
   pegadinhas='A tabela vertical foi **reestruturada pela Lei 7.351/2023** a partir de 1º/1/2024 (ver o tópico de atualizações): o Anexo I de 2011 é o texto original da lei.')]),
 dict(n='2', t='Atribuições', art='art. 4º', topicos=[
  dict(id='at.2.atribuicoes', t='Atribuições privativas e gerais',
   resumo='Compete ao Auditor-Fiscal da Receita do DF, em **caráter privativo**: **lançamento, fiscalização, arrecadação e administração** dos tributos de competência do DF e o **julgamento** de processos administrativo-fiscais; em **caráter geral**, as **demais atribuições** inerentes à Subsecretaria da Receita.',
   pontos=['O julgamento observa o **art. 31, § 2º, da Lei Orgânica do DF**.', 'Os **cargos em comissão** e as **funções de direção, chefia e assessoramento** da administração tributária são **privativos** dos integrantes da Carreira (parágrafo único).'],
   tabelas=[T('Privativo × geral', ['Caráter', 'O que compete'], [['**Privativo**', 'Lançamento, fiscalização, arrecadação e administração de tributos do DF; julgamento administrativo-fiscal'], ['**Geral**', 'Demais atribuições da competência da Subsecretaria da Receita']])],
   macete='Privativo = núcleo tributário; geral = o resto da Subsecretaria.', peg='A banca troca ==geral== por ~~privativo~~ nas “demais atribuições”.')]),
 dict(n='3', t='Prerrogativas', art='art. 5º', topicos=[
  dict(id='at.3.prerrogativas', t='Prerrogativas no exercício das funções',
   resumo='No exercício das funções, são prerrogativas: **independência técnica**, **carteira de identidade funcional**, **abordar veículos ou pessoas e ingressar em estabelecimentos** (**respeitada a inviolabilidade do domicílio**), **executar procedimentos de fiscalização**, **examinar registros contábeis** (observado o art. 195 do CTN) e **requisitar força policial**.',
   pontos=['A **força policial** pode ser requisitada quando a vítima de **embaraço ou desacato**, ou quando necessário à medida prevista na legislação tributária, **ainda que não haja crime ou contravenção**.', 'Parágrafo único: **precedência** sobre os demais setores administrativos, **dentro da área de competência** (art. 37, XVIII, da CF).'],
   macete='Entra para fiscalizar, mas o domicílio continua protegido.', peg='A banca afasta a ==inviolabilidade do domicílio==, que a lei manda ~~respeitar~~.')]),
 dict(n='4', t='Ingresso na carreira', art='art. 6º', topicos=[
  dict(id='at.4.ingresso', t='Forma de ingresso e requisitos',
   resumo='O ingresso é no **Padrão I da Segunda Classe**, por **concurso público de provas ou de provas e títulos**, com **curso superior concluído** (ou habilitação legal equivalente).',
   pontos=['O concurso **poderá** ser realizado por **áreas de especialização** (§ 1º).', 'Poderá ser exigido **curso de formação** como etapa, conforme o edital (§ 2º): **não é obrigatório** em todo concurso.', 'Quem faz o curso recebe **bolsa mensal de 50%** do vencimento do **primeiro padrão da classe inicial** (§ 3º).', 'Requisitos do § 4º: **sem antecedentes criminais** transitados em julgado por crime de improbidade ou incompatível com a idoneidade; **sem punição disciplinar por improbidade** (decisão sem recurso hierárquico); **aptidão física e mental**.'],
   tabelas=[T('Números do ingresso', ['Ponto', 'Regra'], [['Padrão de entrada', 'Padrão I da Segunda Classe'], ['Escolaridade', 'Curso superior concluído (ou habilitação legal equivalente)'], ['Bolsa no curso de formação', '50% do vencimento do primeiro padrão da classe inicial']])],
   macete='Bolsa = metade do vencimento inicial.', peg='A banca troca ==50%== por ~~100%~~ e ==poderá== por ~~será obrigatório~~.')]),
 dict(n='5', t='Lotação e remoção', art='art. 7º', topicos=[
  dict(id='at.5.lotacao', t='Quem disciplina lotação e remoção',
   resumo='**Ato do Secretário de Estado de Fazenda** disporá sobre **lotação e remoção** dos servidores da Carreira, no âmbito da Secretaria de Estado de Fazenda do DF.',
   macete='Lotação e remoção: ato do Secretário, não da lei.')]),
 dict(n='6', t='Progressão funcional e promoção', art='art. 8º', topicos=[
  dict(id='at.6.progressao-promocao', t='Conceitos e interstícios',
   resumo='O desenvolvimento na carreira ocorre por **progressão funcional** e **promoção**. **Progressão** é a passagem ao **padrão imediatamente superior dentro da mesma classe**; **promoção** é a passagem do **último padrão de uma classe ao primeiro da classe imediatamente superior**.',
   pontos=['**Progressão:** interstício de **doze meses** em cada padrão e o disposto em regulamento (§ 2º).', '**Promoção:** interstício **mínimo de dezoito** e **máximo de vinte e quatro meses** no último padrão da classe, resultado de avaliação instituída para esse fim e demais requisitos do regulamento (§ 3º).', 'O **Decreto 36.552/2015** regulamenta os §§ 2º e 3º: a progressão ocorre a cada 12 meses de efetivo exercício; a promoção é reconhecida em **julho**, com vigência retroativa ao fim do interstício mínimo de 18 meses; **não se contam concomitantemente** os interstícios de promoção e progressão.'],
   tabelas=[T('Progressão × promoção', ['', 'Progressão', 'Promoção'], [['O que é', 'Sobe de **padrão** na mesma classe', 'Muda de **classe** (último padrão → primeiro da seguinte)'], ['Interstício', '**12 meses** por padrão', '**18 a 24 meses** no último padrão'], ['Outros requisitos', 'Regulamento', 'Avaliação + regulamento']])],
   macete='Progressão: padrão. Promoção: classe.', peg='A banca ==inverte== os conceitos de progressão e promoção.')]),
 dict(n='7', t='Remuneração', art='arts. 9º e 10', topicos=[
  dict(id='at.7.remuneracao', t='Vencimento, valor de referência e outras vantagens',
   resumo='O vencimento observa os **índices da tabela do Anexo II**; o **valor de referência** (índice **1,0000**) foi fixado em **R$ 3.180,33** e é a base de cálculo (parágrafo único do art. 9º). A estrutura remuneratória **não impede** vantagens, gratificações e adicionais previstos em **leis específicas** (art. 10).',
   pontos=['Valores de 2011 são o **texto original**: a **Lei 7.351/2023** fixou **novos vencimentos básicos em reais** (Anexo II) e reajustes de **8% em 1º/1/2025** e **8% em 1º/1/2026** (Anexo III). **Confira a tabela vigente.**'],
   tabelas=[T('Índices originais por classe (Anexo II, 2011)', ['Classe', 'Índice mais alto', 'Índice mais baixo'], [['Especial', 'V: 6,0289', 'I: 5,4260'], ['Primeira', 'V: 5,1528', 'I: 4,7930'], ['Segunda', 'V: 4,4124', 'I: 3,8664']])],
   macete='Referência de 2011: R$ 3.180,33 × índice.', peg='A banca diz que a estrutura ==impede== outras vantagens; a lei diz que ~~não impede~~.')]),
 dict(n='8', t='Indenização de transporte', art='art. 11', topicos=[
  dict(id='at.8.indenizacao', t='Indenização pelo uso de veículo próprio',
   resumo='Ao Auditor-Fiscal **lotado e em exercício na Secretaria de Estado de Economia** é devida **indenização pelo uso de veículo próprio** para o desempenho das funções e a execução das atividades inerentes ao cargo, **inclusive** no exercício de cargos em comissão, de natureza especial ou política (redação da **LC 959/2019**).',
   pontos=['**Atividades externas** referentes aos tributos da Subsecretaria da Receita com veículo próprio **inserem-se entre as atividades inerentes ao cargo** (§ 1º).', 'Para as atividades externas, comprovadas por **declaração**, são destinados **12,5% da carga horária mensal**, **salvo percentual superior** fixado em ato do secretário (§ 2º).', '**Ato do secretário de estado de economia** dispõe sobre o **valor**, a **periodicidade de atualização** e a **declaração** (§ 3º). Pela **Portaria 79/2022**, com a **Portaria 122/2022**, o valor foi fixado em **R$ 2.300,00** a partir de **1º/7/2022**; há **Portaria 134/2023** correlata: **confira o ato vigente**.'],
   macete='Lei: 12,5% da carga horária; valor em reais: ato do secretário.', peg='O ==valor== da indenização não está na lei: é fixado por ~~ato do secretário~~.')]),
 dict(n='9', t='Regime jurídico e jornada de trabalho', art='arts. 12 e 13', topicos=[
  dict(id='at.9.regime-jornada', t='Regime jurídico geral e jornada',
   resumo='Sem prejuízo da lei, os Auditores-Fiscais submetem-se ao **regime jurídico geral dos servidores públicos do DF** (art. 12). A **jornada** é de **quarenta horas semanais**; alternativamente, pode ser adotada **escala de plantão**, conforme ato do Secretário de Estado de Fazenda (art. 13).',
   macete='Jornada do auditor: 40 horas semanais.', peg='A banca troca ==quarenta== por outra carga horária.')]),
 dict(n='10', t='Capacitação e treinamento', art='art. 14', topicos=[
  dict(id='at.10.capacitacao', t='Programa Permanente de Capacitação (PPC)',
   resumo='Fica instituído o **Programa Permanente de Capacitação (PPC)**, destinado ao desenvolvimento profissional dos servidores da Carreira. A Secretaria de Estado de Fazenda **deve**: **oferecer cursos, reciclagens ou treinamentos**; **promover conferências, reuniões técnicas, seminários** e outras formas de organização; e **dispor de programa de trabalho orçamentário** para as despesas.',
   macete='PPC é dever da Secretaria, não faculdade.', peg='A banca troca ==deve== por ~~tem a faculdade de~~.')]),
 dict(n='11', t='Disposições finais e transitórias', art='arts. 15 a 21', topicos=[
  dict(id='at.11.finais', t='Aproveitamento, aposentados e vigência',
   resumo='Os servidores dos **cargos extintos** foram **aproveitados** no cargo de Auditor-Fiscal (art. 15), com **contagem do tempo no cargo de origem** (art. 16). A lei se aplica, **no que couber**, a **aposentados e pensionistas**, especialmente quanto à **denominação do cargo** (art. 17).',
   pontos=['**Art. 18:** a aplicação da lei **não pode reduzir** remuneração, provento ou pensão: a diferença é paga como **vantagem pessoal nominalmente identificável**, absorvida por reajustes subsequentes ou, para os ativos, pelo desenvolvimento na carreira.', '**Art. 19:** concursos em andamento na publicação da lei passam a prover o cargo de Auditor-Fiscal, observado o art. 6º.', '**Art. 20:** revoga as disposições em contrário, em especial a **Lei 33/1989**. **Art. 21:** vigência na **data da publicação** (DODF de 28/12/2011).'],
   macete='Redução de remuneração? Vira vantagem pessoal, absorvida depois.')]),
 dict(n='12', t='Atualizações e normas correlatas (conferir)', art='SINJ-DF', topicos=[
  dict(id='at.12.atualizacoes', t='O que mudou desde 2011',
   resumo='O texto compilado do **SINJ-DF** aponta as alterações e normas correlatas abaixo. A lei original é a base das questões; **valores e tabelas mudam por normas posteriores**, então **confira a vigência** antes de responder a item numérico.',
   tabelas=[T('Normas ligadas à Lei 4.717/2011', ['Norma', 'O que traz'], [['**ADI 4730** (24/02/2012)', 'Declarou constitucionais os arts. 2º, 15, 19 e 20 e o Anexo III'], ['**Decreto 36.552/2015**', 'Regulamenta a progressão e a promoção (art. 8º, §§ 2º e 3º)'], ['**LC 959/2019**', 'Nova redação do **art. 11** e acréscimo dos §§ 1º a 3º (indenização de veículo próprio)'], ['**Portarias 79 e 122/2022**', 'Indenização de veículo próprio: valor de R$ 2.300,00 a partir de 1º/7/2022 (conferir Portaria 134/2023)'], ['**Lei 7.351/2023**', 'Reestrutura a tabela vertical a partir de 1º/1/2024, fixa vencimentos básicos (Anexo II) e reajusta 8% em 1º/1/2025 e 8% em 1º/1/2026 (Anexo III)'], ['**Decreto 47.385/2025**', 'Regulamenta a promoção funcional dos servidores da administração direta, autárquica e fundacional do DF (art. 56 da LC 840/2011); consta como legislação correlata'], ['**Ordem de Serviço 1/2026**', 'Diligências do Cadastro Imobiliário Fiscal pelos Auditores-Fiscais, com base no art. 11']])],
   pegadinhas='Questão que cobra o **valor** do vencimento, da indenização ou o **número de padrões** deve ser conferida na **norma vigente**: o texto de 2011 é o da lei original.')]),
]
FONTES = [['Lei Distrital 4.717/2011 — texto compilado (SINJ-DF)', 'https://www.sinj.df.gov.br/sinj/DetalhesDeNorma.aspx?id_norma=70239'], ['Lei 7.351/2023 — Carreira Auditoria Tributária (SINJ-DF)', 'https://www.sinj.df.gov.br/sinj/Norma/0cf975a71c8248f4a03c4261c95f4c2b/Lei_7351_2023.html'], ['Lei Complementar 959/2019 (SINJ-DF)', 'https://www.sinj.df.gov.br/sinj/Norma/16e0ee40e40c409096ae1e771ae0fb6d/LC_959_2019.html'], ['Decreto 36.552/2015 (SINJ-DF)', 'https://www.sinj.df.gov.br/sinj/Norma/c7f0197d169f448aa6512f9953c2c8c5/exec_dec_36552_2015.html'], ['Decreto 47.385/2025 (SINJ-DF)', 'https://www.sinj.df.gov.br/sinj/Norma/1849d8b03a5e46419dc737fe407f6a6b/exec_dec_47385_2025.html'], ['Portaria 79/2022 e Portaria 122/2022 (SINJ-DF)', 'https://www.sinj.df.gov.br/sinj/Norma/1f3a5624b6d7467d9338eaf312b9ce14/seec_prt_79_2022.html'], ['Apostila de Auditoria Tributária DF (material da plataforma)', 'apostilas/auditoria-tributaria-df/Auditoria_Tributaria_DF_apostila.pdf']]

# ---- 1) teoria-base e perfil ----
topicos = []
for c in CAPS:
    for t in c['topicos']:
        x = {'id': t['id'], 't': t['t'], 'resumo': t['resumo']}
        for k in ('pontos', 'tabelas', 'macete', 'pegadinhas'): 
            if t.get(k): x[k] = t[k]
        if t.get('peg'): x['pegadinhas'] = t['peg']
        pal = []
        for m in re.findall(r'\*\*(.+?)\*\*|==(.+?)==', t['resumo']):
            for w in m:
                if w and 3 <= len(w) <= 40 and w not in pal: pal.append(w)
        if pal[:8]: x['palavras'] = pal[:8]
        x['origem'] = 'externa'; topicos.append(x)
VERSAO = 1
pasta = os.path.join(RAIZ, 'teoria', SLUG); os.makedirs(pasta, exist_ok=True)
json.dump({'esquema': 1, 'slug': SLUG, 'materia': MAT, 'versao': VERSAO, 'atualizado': HOJE, 'fontes': FONTES, 'topicos': topicos}, open(os.path.join(pasta, 'base.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'esquema': 1, 'slug': SLUG, 'concursoId': 'padrao', 'concurso': 'Padrão (TCDF)', 'versao': VERSAO, 'atualizado': HOJE, 'referencia': True,
           'padrao': [{'n': c['n'], 't': c['t'], 'topicos': [t['id'] for t in c['topicos']]} for c in CAPS]}, open(os.path.join(pasta, 'perfil-padrao.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
tb = os.path.join(RAIZ, 'js', 'teoria-base.js'); s = open(tb, encoding='utf-8').read()
lin = f"  '{SLUG}': {{ materia: '{MAT}', perfis: ['padrao'] }}"
if f"'{SLUG}':" in s: s = re.sub(rf"  '{SLUG}': \{{[^\n]*\}}", lin, s, count=1)
else: s = s.replace("  'constitucional': {", lin + ",\n  'constitucional': {", 1)
open(tb, 'w', encoding='utf-8').write(s)

# ---- 2) itens (js/edital.js): assunto da lista -> capítulo ----
itens = [f"{c['n']} {c['t']} ({c['art']})" for c in CAPS[:11]]
REGRAS = [('criacao|extincao|estrutura', 0), ('atribuic', 1), ('prerrogativ', 2), ('ingresso', 3), ('lotacao|remocao', 4), ('progressao|promocao', 5), ('remuneracao|vencimento', 6), ('indenizacao|transporte', 7), ('jornada|regime', 8), ('capacitacao|treinamento', 9), ('disposicoes finais|transitor', 10)]
regras = [[r, itens[i]] for r, i in REGRAS]
bl = "  /* AT_EDITAL:INI (gerado por tools/gerar_apostila_l4717.py) */\n  '" + MAT + "': { itens: " + json.dumps(itens, ensure_ascii=False) + ", regras: " + json.dumps(regras, ensure_ascii=False) + ".map(([r,i])=>[new RegExp(r),i]) },\n  /* AT_EDITAL:FIM */"
ej = os.path.join(RAIZ, 'js', 'edital.js'); et = open(ej, encoding='utf-8').read()
if 'AT_EDITAL:INI' in et: et = re.sub(r'  /\* AT_EDITAL:INI.*?AT_EDITAL:FIM \*/', lambda _m: bl, et, flags=re.S)
else: et = et.replace("  /* PT_EDITAL:INI", bl + "\n  /* PT_EDITAL:INI", 1)
open(ej, 'w', encoding='utf-8').write(et)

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
def plano(t): return re.sub(r'~~(.+?)~~', r'\1', t)
class Num(rl_canvas.Canvas):
    def __init__(s, *a, **k): rl_canvas.Canvas.__init__(s, *a, **k); s._p = []
    def showPage(s): s._p.append(dict(s.__dict__)); s._startPage()
    def save(s):
        n = len(s._p)
        for p in s._p:
            s.__dict__.update(p); s.setFont('DJ', 8); s.setFillColor(CZ)
            s.drawCentredString(A4[0] / 2, 12 * mm, f'Lei 4.717/2011 — Auditoria Tributária do DF · página {s._pageNumber} de {n}'); rl_canvas.Canvas.showPage(s)
        rl_canvas.Canvas.save(s)
def caixa(rotulo, texto, cor):
    t = Table([[Paragraph(f'<b>{rotulo}</b> {rich(texto)}', st['box'])]], colWidths=[170 * mm])
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), cor), ('BOX', (0, 0), (-1, -1), 0.5, BORDA), ('LEFTPADDING', (0, 0), (-1, -1), 8), ('RIGHTPADDING', (0, 0), (-1, -1), 8), ('TOPPADDING', (0, 0), (-1, -1), 6), ('BOTTOMPADDING', (0, 0), (-1, -1), 6)])); return t
def tabela(tb):
    n = len(tb['cab']); pesos = [1.0] * n
    if n == 3: pesos = [0.9, 1.3, 1.1]
    if n == 2: pesos = [1, 1.35]
    cw = [170 * mm * p / sum(pesos) for p in pesos]
    dados = [[Paragraph(rich(c), st['celb']) for c in tb['cab']]] + [[Paragraph(rich(c), st['cel']) for c in l] for l in tb['linhas']]
    t = Table(dados, colWidths=cw, repeatRows=1)
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), AZ), ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, FUNDO]), ('GRID', (0, 0), (-1, -1), 0.4, BORDA), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                           ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4)])); return t
os.makedirs(os.path.join(RAIZ, 'apostilas', SLUG), exist_ok=True)
pdf = os.path.join(RAIZ, 'apostilas', SLUG, 'Auditoria_Tributaria_DF_apostila.pdf')
doc = BaseDocTemplate(pdf, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm, title='Lei 4.717/2011 — Auditoria Tributária do DF — Apostila', author='IAC', subject='Carreira de Auditoria Tributária do Distrito Federal')
doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')])])
E = [Spacer(1, 30 * mm), Paragraph('M A T E R I A L &nbsp; D E &nbsp; E S T U D O &nbsp;·&nbsp; L E G I S L A Ç Ã O &nbsp; D I S T R I T A L', st['kick']), Paragraph('Lei Distrital nº 4.717/2011', st['capa']),
     Paragraph('Carreira de Auditoria Tributária do Distrito Federal', st['sub']), Paragraph(f'Texto compilado do SINJ-DF, com as atualizações conferidas em {datetime.date.today().strftime("%d/%m/%Y")}.', st['meta']),
     Paragraph(f'Matéria: {len(CAPS) - 1} capítulos da lei e um capítulo de atualizações e normas correlatas.', st['meta']), Spacer(1, 10 * mm),
     Paragraph('Resumo objetivo da lei, na ordem dos capítulos, com tabelas de consulta rápida, macetes e as pegadinhas que a banca costuma explorar. Complementa a lista de 20 questões inéditas de Auditoria Tributária DF.', st['txt']), PageBreak(), Paragraph('Sumário', st['h1']), Spacer(1, 6)]
for c in CAPS: E.append(Paragraph(f'{c["n"]}. {c["t"]} <font color="#5b6577" size="8">({c["art"]})</font>', st['sum']))
E += [Spacer(1, 8), caixa('Como usar.', 'Leia cada capítulo e resolva em seguida as questões do mesmo assunto. Valores e tabelas mudam por normas posteriores (Lei 7.351/2023, portarias): em item numérico, **confira o ato vigente**.', FUNDO), PageBreak()]
for c in CAPS:
    E += [Paragraph(f'{c["n"]}. {c["t"]}', st['h1']), Paragraph(f'Assunto {c["n"]} · {c["art"]}', st['sel'])]
    for t in c['topicos']:
        bl_ = [Paragraph(t['t'], st['h2']), Paragraph(rich(t['resumo']), st['txt'])]
        E += [KeepTogether(bl_)]
        for p in t.get('pontos', []): E.append(Paragraph('•&nbsp; ' + rich(p), ParagraphStyle('li', parent=st['txt'], leftIndent=10, firstLineIndent=-8)))
        for tb in t.get('tabelas', []): E += [Paragraph(tb['titulo'], st['tt']), tabela(tb), Spacer(1, 4)]
        if t.get('macete'): E += [caixa('Macete.', t['macete'], colors.HexColor('#e8f5ee')), Spacer(1, 4)]
        if t.get('peg') or t.get('pegadinhas'): E += [caixa('Pegadinha.', t.get('peg') or t.get('pegadinhas'), PEG), Spacer(1, 4)]
    E.append(PageBreak())
E += [Paragraph('Fontes', st['h1']), Spacer(1, 6)] + [Paragraph(f'•&nbsp; {rich(r)} — {u}', st['txt']) for r, u in FONTES[:-1]]
doc.build(E, canvasmaker=Num)
L = ['# Lei Distrital 4.717/2011: Carreira de Auditoria Tributária do DF', '']
for c in CAPS:
    L += [f'## {c["n"]}. {c["t"]} ({c["art"]})', '']
    for t in c['topicos']:
        L += [f'### {t["t"]}', '', f'- {plano(t["resumo"])}'] + [f'- {plano(p)}' for p in t.get('pontos', [])] + ['']
        for tb in t.get('tabelas', []): L += [f'**{tb["titulo"]}**', '', '| ' + ' | '.join(tb['cab']) + ' |', '|' + '---|' * len(tb['cab'])] + ['| ' + ' | '.join(plano(x) for x in l) + ' |' for l in tb['linhas']] + ['']
        if t.get('macete'): L += [f'> Macete: {plano(t["macete"])}', '']
        if t.get('peg') or t.get('pegadinhas'): L += [f'> Pegadinha: {plano(t.get("peg") or t.get("pegadinhas"))}', '']
open(os.path.join(RAIZ, 'apostilas', SLUG, 'Auditoria_Tributaria_DF_apostila.md'), 'w', encoding='utf-8').write('\n'.join(L))
kb = round(os.path.getsize(pdf) / 1024)
ap = os.path.join(RAIZ, 'js', 'apostilas-dados.js'); a = open(ap, encoding='utf-8').read()
reg = {"m": MAT, "t": "Apostila por capítulos da lei", "id": "", "kb": kb, "url": "apostilas/" + SLUG + "/Auditoria_Tributaria_DF_apostila.pdf", "local": True}
bloco = ' ' + json.dumps(reg, ensure_ascii=False, indent=1).replace('\n', '\n ')
if '"m": "' + MAT + '"' in a: a = re.sub(r' \{\s*"m": "' + MAT + r'".*?\n \},?\n', lambda _m: bloco + ',\n', a, count=1, flags=re.S)
else: a = a.replace('\n];\n', ',\n' + bloco + '\n];\n', 1) if '\n];\n' in a else a
open(ap, 'w', encoding='utf-8').write(a)
print('tópicos:', len(topicos), '| PDF', kb, 'KB')
