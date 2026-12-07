# -*- coding: utf-8 -*-
"""Conteúdo da apostila de Contabilidade Pública (edital SEEC-DF 2019, Auditor Fiscal da Receita do DF), um capítulo por item/subitem folha.
Base: MCASP, NBC TSP (Estrutura Conceitual, 01, 03, 07, 08, 11, 12), Lei 4.320/1964, LRF e as 908 questões da lista de Contabilidade Pública da plataforma.
Reaproveita as seções da apostila de AFO (tools/apostila_afo_dados.py) onde o assunto é o mesmo. Não traz número, valor ou prazo que o texto da norma não confirme."""
import importlib.util, os
_sp = importlib.util.spec_from_file_location('afo', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'apostila_afo_dados.py'))
AFO = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(AFO)
def T(titulo, cab, linhas): return dict(titulo=titulo, cab=cab, linhas=linhas)
def A(k, *js): return [AFO.F[k]['secs'][j] for j in js]
F = {}
def ficha(k, titulo, secs): F[k] = dict(titulo=titulo, secs=secs)

ficha('1', 'Conceituação, objeto e campo de aplicação', A('conceitos', 0, 1))

ficha('2', 'Princípios e normas de contabilidade sob a perspectiva do setor público', [
 dict(titulo='Princípios de contabilidade', lei=[
  'Os **princípios de contabilidade** (Resolução CFC 750/1993, atualizada) são seis: **entidade, continuidade, oportunidade, registro pelo valor original, competência e prudência**.',
  '**Entidade:** reconhece o **patrimônio** como objeto da contabilidade e afirma a **autonomia patrimonial**: o patrimônio da entidade não se confunde com o de seus agentes ou o de outras entidades. **Continuidade:** presume a entidade em operação por **prazo indeterminado**; a extinção é exceção e influi na mensuração dos ativos.',
  '**Oportunidade:** registro **imediato** e com a **extensão correta**, independentemente das causas que originaram a mutação. **Registro pelo valor original:** os componentes do patrimônio entram pelos **valores originais** das transações, em **moeda nacional**; admite atualização posterior por bases de mensuração.',
  '**Competência:** receitas e despesas entram no período a que se referem, **sem relação com recebimento ou pagamento**. **Prudência:** diante de alternativas igualmente válidas, adota o **menor valor para o ativo** e o **maior valor para o passivo**, quando a escolha alterar o patrimônio líquido.'],
  tabelas=[T('Princípio × ideia central', ['Princípio', 'Ideia central'], [['Entidade', 'Autonomia patrimonial; patrimônio como objeto'], ['Continuidade', 'Operação por prazo indeterminado'], ['Oportunidade', 'Registro imediato e com a extensão correta'], ['Valor original', 'Registro inicial pelo valor da transação, em moeda nacional'], ['Competência', 'Fato gerador, não caixa'], ['Prudência', 'Menor valor do ativo e maior do passivo na dúvida']])],
  macete='Seis princípios: **E**ntidade, **C**ontinuidade, **O**portunidade, **V**alor original, **C**ompetência, **P**rudência.', peg='A banca troca a ==continuidade== por ~~extinção em curto prazo~~, ou diz que a competência exige ~~caixa~~, ou que a prudência permite ~~subestimar o passivo~~.'),
 dict(titulo='NBCASP e NBC TSP no setor público', lei=[
  'As **NBC T 16** (as NBCASP) e as **NBC TSP** (alinhadas às IPSAS) são as normas do CFC para a contabilidade aplicada ao setor público; o **MCASP** (STN) padroniza procedimentos e demonstrações para todos os entes.',
  'A **Estrutura Conceitual** (NBC TSP EC) fixa **objetivos, usuários, características qualitativas, elementos e reconhecimento**; as demais NBC TSP tratam de assuntos específicos (receitas, estoques, imobilizado, intangível, provisões, demonstrações).',
  'A **convergência às normas internacionais** (IPSAS) é feita pelo CFC: cada NBC TSP tem uma norma internacional de referência e as exceções são do contexto brasileiro (orçamento, PCASP).'],
  peg='A banca diz que as NBC TSP são ==facultativas== para o ente público, ou que o MCASP é ~~lei~~.')] + A('nbctsp', 0, 1, 2))

ficha('3.1', 'Patrimônio Público: Ativo', A('elementos', 0) + [
 dict(titulo='Classificação do ativo', lei=[
  'No **balanço patrimonial**, o ativo divide-se em **circulante** (disponível ou realizável **até 12 meses** da data das demonstrações) e **não circulante** (**realizável a longo prazo, investimentos, imobilizado e intangível**).',
  'Pela **Lei 4.320/1964 (art. 105)**, o **ativo financeiro** compreende os créditos e valores realizáveis **independentemente de autorização orçamentária**, mais os valores numerários; o **ativo permanente** compreende bens, créditos e valores cuja **mobilização ou alienação dependa de autorização legislativa**. No PCASP, o **atributo F/P** (financeiro ou permanente) acompanha cada conta.',
  'A ordem de apresentação no balanço segue a **liquidez decrescente**. Classificar em circulante ou não circulante depende do **prazo de realização**, não do tipo do bem.'],
  tabelas=[T('Grupos do ativo', ['Grupo', 'Exemplos'], [['Circulante', 'Caixa e equivalentes, créditos a curto prazo, estoques, VPD pagas antecipadamente'], ['Não circulante: realizável a longo prazo', 'Créditos a receber após 12 meses, dívida ativa de longo prazo'], ['Não circulante: investimentos', 'Participações permanentes, propriedades para investimento'], ['Não circulante: imobilizado e intangível', 'Bens móveis e imóveis, infraestrutura, softwares, marcas']])],
  macete='Circulante = até 12 meses; financeiro = sem autorização legislativa; permanente = com autorização.', peg='A banca troca o ==prazo de 12 meses== por ~~exercício seguinte~~ ou inverte ==financeiro== e ==permanente==.')])

ficha('3.2', 'Patrimônio Público: Passivo', A('elementos', 0) + [
 dict(titulo='Classificação do passivo', lei=[
  'O **passivo circulante** reúne as obrigações **exigíveis até 12 meses**; o **não circulante**, as de prazo maior. O **patrimônio líquido** é o valor residual: **ativos − passivos**.',
  '**Passivo financeiro** (Lei 4.320, art. 92, dívida **flutuante**): restos a pagar (exceto serviço da dívida), serviço da dívida a pagar, depósitos e débitos de tesouraria; **passivo permanente** (art. 98, dívida **fundada**): compromissos de **exigibilidade superior a 12 meses**, contraídos para atender a **desequilíbrio orçamentário** ou **financiar obras e serviços públicos**.',
  'As **provisões** e as obrigações com **incerteza de prazo ou valor** seguem a NBC TSP 03 (ver itens 7.1 e 7.2). Obrigações por **competência** (salários a pagar, fornecedores) são passivos mesmo sem **empenho**.'],
  tabelas=[T('Dívida flutuante × fundada', ['Tipo', 'Característica'], [['Flutuante (passivo financeiro)', 'Curto prazo; independe de autorização legislativa; restos a pagar, depósitos, débitos de tesouraria'], ['Fundada (passivo permanente)', 'Exigibilidade superior a 12 meses; autorização legislativa; financia déficit ou obras']])],
  macete='Flutuante = curto prazo e flutua; fundada = longo prazo, "fundou" um financiamento.', peg='A banca diz que o passivo só nasce com o ==empenho==, ou troca ==flutuante== por ==fundada==.')])

ficha('3.3', 'Patrimônio Público: Saldo Patrimonial', [
 dict(titulo='Patrimônio líquido, saldo patrimonial e superávit financeiro', lei=[
  'O **saldo patrimonial** (Lei 4.320, art. 105) é a diferença entre o **ativo** e o **passivo**: o **patrimônio líquido**. Quando o passivo supera o ativo, há **passivo a descoberto** (patrimônio líquido negativo).',
  'O **resultado patrimonial do exercício** (VPA − VPD), apurado na DVP, é transferido para o patrimônio líquido e integra o saldo patrimonial do balanço patrimonial.',
  '**Superávit financeiro** (Lei 4.320, art. 43, § 2º) = **ativo financeiro − passivo financeiro**, apurado no balanço patrimonial; é fonte de recursos para a abertura de **créditos adicionais**, por fonte de recursos.',
  'O PL no PCASP tem: **patrimônio social e capital social, adiantamento para futuro aumento de capital, reservas de capital, ajustes de avaliação patrimonial, reservas de lucros, demais reservas, resultados acumulados e ações/cotas em tesouraria**.'],
  macete='Saldo patrimonial = ativo − passivo. Superávit financeiro = ativo financeiro − passivo financeiro.', peg='A banca troca por ==ativo permanente − passivo permanente== ou diz que o resultado patrimonial é a diferença entre ~~receita e despesa orçamentárias~~.')])

ficha('4.1', 'Variações Patrimoniais: Qualitativas', A('variacoes', 0))
ficha('4.2', 'Variações Patrimoniais: Quantitativas', A('variacoes', 0) + [
 dict(titulo='VPA e VPD: aumentativas e diminutivas', lei=[
  'As **variações quantitativas** **alteram o patrimônio líquido**: as **aumentativas (VPA)** o aumentam e as **diminutivas (VPD)** o reduzem. Podem decorrer da **execução orçamentária** (ex.: receita tributária arrecadada) ou ser **independentes** dela (doação recebida, depreciação).',
  'Exemplos de **VPA**: impostos, taxas, contribuições, exploração de bens, venda de mercadorias e serviços, transferências recebidas, valorização e ganhos com ativos, doações. Exemplos de **VPD**: pessoal e encargos, uso de bens e serviços, **depreciação, amortização e exaustão**, juros e encargos, transferências concedidas, perdas com alienação.',
  'A **aquisição de bem** por empenho, liquidação e pagamento é **variação qualitativa** (ativo troca ativo) e **não é VPD**. A **depreciação** é VPD **sem execução orçamentária**.'],
  macete='Mexeu no PL = quantitativa. Só trocou ativo por ativo, ou ativo por passivo = qualitativa.', peg='A banca classifica a ==compra de bem== ou o ==empréstimo obtido== como VPD/VPA, ou diz que a ==depreciação== é despesa orçamentária.')])
ficha('4.3', 'Variações Patrimoniais: Realização da variação patrimonial', A('variacoes', 1) + A('regime', 0))
ficha('4.4', 'Variações Patrimoniais: Resultado patrimonial', A('dvp', 0))

ficha('5', 'Receita e Despesa sob o enfoque patrimonial', [
 dict(titulo='Receita e despesa patrimoniais × orçamentárias', lei=[
  'Sob o **enfoque patrimonial**, a **receita** é a **VPA** e a **despesa** é a **VPD**, reconhecidas pelo **regime de competência** (fato gerador). Sob o **enfoque orçamentário**, a receita é reconhecida na **arrecadação** (Lei 4.320, art. 35) e a despesa no **empenho**.',
  'Há **receita orçamentária que não é VPA** (operação de crédito: ingresso de caixa com passivo; alienação de bem: troca de ativo; amortização de empréstimo concedido). E há **VPA sem receita orçamentária** (doações de bens, valorização do ativo, reversão de provisão).',
  'Há **despesa orçamentária que não é VPD** (aquisição de bem permanente, amortização da dívida, concessão de empréstimos) e **VPD sem despesa orçamentária** (depreciação, perdas, provisões).',
  'O crédito tributário **lançado** gera **VPA e ativo** no momento do fato gerador; a **arrecadação** gera a **receita orçamentária** e a baixa do crédito, **sem nova VPA**.'],
  tabelas=[T('Quando o fato é só orçamentário ou só patrimonial', ['Fato', 'Efeito'], [['Empenho', 'Só orçamentário (reserva dotação)'], ['Liquidação do serviço recebido', 'VPD e passivo (patrimonial) e estágio orçamentário'], ['Compra de bem durável pago', 'Despesa orçamentária e variação qualitativa'], ['Depreciação mensal', 'VPD sem execução orçamentária'], ['Doação de bem recebida', 'VPA sem receita orçamentária'], ['Operação de crédito', 'Receita orçamentária e passivo, sem VPA']])],
  macete='Orçamento: arrecadação e empenho. Patrimônio: fato gerador.', peg='A banca diz que ==toda== receita orçamentária é VPA, ou que ==toda== despesa orçamentária é VPD.')])

ficha('6.1', 'Mensuração de ativos: Ativo Imobilizado', [
 dict(titulo='Reconhecimento e mensuração inicial (NBC TSP 07)', lei=[
  '**Ativo imobilizado:** item tangível **mantido para uso na produção ou fornecimento de bens e serviços**, para aluguel a terceiros ou fins administrativos, que se espera **utilizar por mais de um período**. Inclui **bens de uso comum do povo** (infraestrutura) quando atendem ao reconhecimento.',
  '**Reconhecimento:** é provável que **benefícios econômicos ou potencial de serviços** fluam para a entidade e o **custo ou valor justo** pode ser mensurado com confiabilidade. **Mensuração inicial pelo custo**: preço de compra, impostos de importação e não recuperáveis, menos descontos, mais custos **diretamente atribuíveis** para colocar o ativo em condição de uso.',
  'O ativo **recebido sem contraprestação** (doação, transferência) é mensurado pelo **valor justo** na data de aquisição. **Gastos posteriores** são capitalizados se **ampliam a vida útil, capacidade ou qualidade**; a **manutenção** é despesa (VPD) do período.',
  '**Baixa:** na alienação ou quando não se esperam mais benefícios ou potencial de serviços; o **ganho ou perda** é a diferença entre o valor líquido da alienação e o valor contábil, no resultado.'],
  macete='Custo inicial: preço + gastos para deixar pronto. Manutenção = despesa; ampliação = capitaliza.', peg='A banca manda ==capitalizar a manutenção== ou mensurar a doação pelo ==custo histórico== (a regra é o valor justo).')])

ficha('6.2', 'Mensuração de ativos: Ativo Intangível', [
 dict(titulo='Conceito, reconhecimento e amortização (NBC TSP 08)', lei=[
  '**Intangível:** ativo **não monetário, identificável e sem substância física**. É identificável quando **separável** (pode ser vendido, transferido, licenciado) ou decorre de **direitos legais ou contratuais**. Ex.: softwares, licenças, direitos de uso, marcas e patentes adquiridas.',
  'Reconhece-se se for provável o fluxo de **benefícios econômicos ou potencial de serviços** e o **custo** puder ser mensurado com confiabilidade. **Mensuração inicial pelo custo**. **Ágio** e itens gerados internamente (marcas, listas de clientes, títulos de publicações) **não são reconhecidos**.',
  '**Pesquisa** vira **despesa** no período; **desenvolvimento** pode ser reconhecido como ativo se atendidos todos os requisitos (viabilidade técnica, intenção e capacidade de concluir e usar, mensuração confiável dos gastos).',
  '**Vida útil definida:** **amortiza-se** de forma sistemática (método linear se não houver outro melhor) e, em regra, com **valor residual zero**. **Vida útil indefinida:** **não se amortiza**; testa-se a **recuperabilidade** anualmente e sempre que houver indicativo de perda.'],
  macete='Software e licença = intangível. Pesquisa = despesa. Vida útil indefinida: sem amortização, com teste.', peg='A banca diz que o ==ágio gerado internamente== é ativo, ou que a ==pesquisa== é capitalizada, ou que o intangível de vida indefinida é ==amortizado==.')])

ficha('6.3', 'Mensuração de ativos: Reavaliação e redução ao valor recuperável', [
 dict(titulo='Reavaliação', lei=[
  'No **modelo de reavaliação**, o ativo é mantido pelo **valor justo na data da reavaliação**, menos depreciação e perdas acumuladas. As reavaliações devem ser **regulares** e abranger **toda a classe** de ativos.',
  'O **aumento** vai para o **patrimônio líquido** (ajuste de avaliação patrimonial / superávit de reavaliação), exceto se **reverter decréscimo** reconhecido antes no resultado. O **decréscimo** vai ao **resultado**, exceto se houver saldo de reavaliação do mesmo ativo, que absorve primeiro.',
  '**Reavaliação não é depreciação:** a depreciação continua sobre o valor reavaliado, pela vida útil remanescente.'],
  macete='Reavaliação sobe → PL (ajuste). Reavaliação cai → resultado (VPD), salvo saldo de reavaliação.', peg='A banca manda levar o ==aumento== direto ao resultado, ou reavaliar ==só um item== de uma classe.'),
 dict(titulo='Redução ao valor recuperável (impairment)', lei=[
  'Há **perda por redução ao valor recuperável** quando o **valor contábil excede o valor recuperável**. A entidade avalia, em cada data de balanço, se há **indício** de perda; no **intangível de vida indefinida** o teste é **anual**.',
  '**Ativo gerador de caixa:** valor recuperável = **maior** entre o **valor justo líquido de despesas de venda** e o **valor em uso**. **Ativo não gerador de caixa** (o típico do setor público, mantido pelo **potencial de serviços**): o **valor de serviço recuperável** segue a mesma lógica, com o **valor em uso do serviço** (custo de reposição depreciado, de reabilitação ou unidades de serviço).',
  'A perda é reconhecida no **resultado** (VPD) ou reduz o saldo de reavaliação. A **reversão** é admitida (exceto de ágio), limitada ao valor que o ativo teria sem a perda; depois da perda, a **depreciação futura** é recalculada sobre o novo valor.'],
  tabelas=[T('Reavaliação × impairment', ['Aspecto', 'Reavaliação', 'Impairment'], [['Quando', 'Valor justo difere do contábil', 'Contábil excede o recuperável'], ['Direção', 'Aumenta ou reduz', 'Só reduz (e reverte)'], ['Contrapartida', 'PL (aumento) ou resultado (redução)', 'Resultado (ou saldo de reavaliação)']])],
  peg='A banca diz que o valor recuperável é o ==menor== entre valor justo e valor em uso (é o maior), ou que a perda ==não admite reversão==.')])

ficha('6.4', 'Mensuração de ativos: Depreciação, amortização e exaustão', [
 dict(titulo='Depreciação, amortização e exaustão', lei=[
  '**Depreciação:** alocação **sistemática** do **valor depreciável** (custo − valor residual) ao longo da **vida útil** do ativo imobilizado tangível. **Amortização:** o mesmo para o **intangível** de vida definida. **Exaustão:** redução de recursos **naturais esgotáveis** (minerais, florestais).',
  'A depreciação **começa** quando o ativo está **disponível para uso** (local e condição) e **cessa** na **baixa** ou na classificação como **mantido para venda**. **Continua** com o ativo ocioso; **terrenos não se depreciam** (vida ilimitada), mas as construções sobre eles sim.',
  '**Métodos:** linear (cotas constantes), **saldos decrescentes** e **unidades produzidas**; o método reflete o **padrão de consumo** do potencial de serviços. Vida útil, valor residual e método são **revistos ao menos ao fim de cada exercício**; mudança é **mudança de estimativa**, tratada prospectivamente.',
  'A depreciação é **VPD** (sem despesa orçamentária) e a **depreciação acumulada** é **conta redutora** do ativo. Se o ativo é usado na produção de outros bens, a depreciação integra o **custo** deles.'],
  macete='Depreciação: imobilizado. Amortização: intangível. Exaustão: recursos naturais. Terreno não deprecia.', peg='A banca manda ==depreciar terrenos==, ==suspender== a depreciação do ativo ocioso, ou trata a revisão da vida útil como ==erro== retroativo.')])

ficha('7.1', 'Mensuração de passivos: Provisões', [
 dict(titulo='Provisões (NBC TSP 03)', lei=[
  '**Provisão** é o **passivo de prazo ou valor incertos**. Reconhece-se quando: (a) há **obrigação presente** (legal ou não formalizada) resultante de **evento passado**; (b) é **provável** a saída de recursos (mais provável que improvável); (c) o **valor** pode ser **estimado com confiabilidade**. Faltando qualquer condição, não se reconhece.',
  '**Mensuração:** a **melhor estimativa** do gasto necessário para liquidar a obrigação na data das demonstrações; se o efeito for **material**, usa-se o **valor presente**, e a atualização do desconto é **despesa financeira**. A provisão é **revista** a cada data de balanço e **revertida** se a saída deixar de ser provável.',
  'Não se provisionam **perdas operacionais futuras**. Exemplos: **ações judiciais prováveis**, **férias e 13º a pagar** (apropriação por competência), garantias, **reestruturação** (com plano formal e expectativa válida).',
  '**Provisão × passivo por competência:** o passivo por competência (fornecedor, salário a pagar) tem **prazo e valor certos**; a provisão tem incerteza.'],
  macete='Provisão = obrigação presente + provável + estimável.', peg='A banca troca ==provável== por ~~possível~~, ou aceita provisionar ==perda operacional futura==.')])

ficha('7.2', 'Mensuração de passivos: Passivos Contingentes', [
 dict(titulo='Passivos e ativos contingentes (NBC TSP 03)', lei=[
  '**Passivo contingente:** (a) **obrigação possível**, cuja existência será confirmada por **evento futuro incerto** fora do controle da entidade; ou (b) **obrigação presente** **não reconhecida** porque a saída **não é provável** ou o valor **não é mensurável com confiabilidade**.',
  'O passivo contingente **não é reconhecido** no balanço; é **divulgado em nota explicativa**, **salvo se a saída for remota**. Se a probabilidade mudar para **provável**, reconhece-se a **provisão**.',
  '**Ativo contingente:** possível ativo cuja existência depende de evento incerto; **nunca é reconhecido** (evitar receita que pode não se realizar). **Divulga-se** quando a entrada de benefícios é **provável**. Se a realização é **praticamente certa**, o ativo **não é contingente** e se reconhece.'],
  tabelas=[T('Probabilidade × tratamento (passivo)', ['Probabilidade de saída', 'Tratamento'], [['Provável', 'Provisão (reconhece) e divulga'], ['Possível', 'Não reconhece; divulga em nota'], ['Remota', 'Não reconhece; não divulga']])],
  macete='Provável: balanço. Possível: nota. Remota: nada.', peg='A banca manda ==provisionar o possível== ou divulgar o ==remoto==, ou reconhecer o ==ativo contingente== provável.')])

ficha('8', 'Tratamento contábil aplicável aos impostos e contribuições', [
 dict(titulo='Conceito e reconhecimento (NBC TSP 01)', lei=[
  '**Tributos** (CF e CTN): **impostos**, **taxas** e **contribuições de melhoria**; há ainda as **contribuições sociais** e empréstimos compulsórios. **Imposto** é o tributo cujo fato gerador independe de atividade estatal específica relativa ao contribuinte (CTN, art. 16). **Taxa:** serviço público específico e divisível ou poder de polícia. **Contribuição de melhoria:** valorização de imóvel por obra pública.',
  'Impostos e contribuições são **transações sem contraprestação** (NBC TSP 01): o contribuinte não recebe valor equivalente. O **ativo** (crédito tributário) e a **receita (VPA)** são reconhecidos na **ocorrência do fato gerador**, desde que haja **controle**, **provável fluxo** de recursos e **mensuração confiável**; a **arrecadação** não é o marco do reconhecimento patrimonial.',
  'Sob a ótica **orçamentária**, a **receita** é reconhecida na **arrecadação** (Lei 4.320, art. 35). A **arrecadação** de crédito já lançado **baixa o crédito**, sem nova VPA.',
  '**Dívida ativa tributária:** créditos não pagos no vencimento e inscritos; o crédito a receber é **reclassificado** para dívida ativa, com **ajuste para perdas estimadas** (redutora do ativo). **Restituições, renúncia e compensações** reduzem a receita ou o crédito; a renúncia é tratada à parte, com ênfase na LRF.'],
  tabelas=[T('Tributo × fato gerador', ['Tributo', 'Característica'], [['Imposto', 'Independe de atividade estatal específica'], ['Taxa', 'Serviço específico e divisível, ou poder de polícia'], ['Contribuição de melhoria', 'Obra pública que valoriza o imóvel'], ['Contribuição social', 'Finalidade (seguridade, intervenção, categorias)']])],
  macete='Tributo: fato gerador = ativo e VPA; arrecadação = receita orçamentária.', peg='A banca diz que o imposto só se reconhece na ==arrecadação==, que o crédito lançado é ==passivo==, ou troca ==imposto== por ==taxa== no conceito.')])

ficha('9.1', 'Sistema de custos: Classificação e nomenclatura de custos', [
 dict(titulo='Classificação e métodos de custeio (NBC TSP 34)', atualizado='2026-12-07', motivo='NBC TSP 34 (vigente desde 1/1/2024) substituiu a NBC T 16.11', lei=[
  '**Custo direto** é identificado e apropriado **direta e objetivamente** ao objeto de custo; **indireto** não pode ser assim apropriado e é **alocado** por **direcionadores de custos** ou, em última instância, por **bases de rateio razoáveis e consistentes**. **Custo fixo** não varia na proporção do volume, mantendo-se constante em **intervalo relevante**; **variável** oscila de forma **proporcional** ao volume.',
  '**Métodos de custeio** (NBC TSP 34): **direto**, **variável**, **por absorção parcial** e **por absorção integral (pleno)**. O **ABC** é **técnica** de rastreamento dos indiretos, usada para operacionalizar a absorção parcial ou integral; a norma o **encoraja, mas não obriga**. Em estágios iniciais recomenda-se o **custeio direto**.',
  '**Sistemas de acumulação:** **por ordem de serviço ou produção** (especificações predeterminadas, duração limitada; obras e projetos) e **contínua** (demandas continuadas, período a período).',
  '**Custos finalísticos** (atividades ligadas à missão institucional) × **custos de suporte** (apoiam as atividades finalísticas). **Custo controlável:** o gestor influencia o consumo; **não controlável:** não pode ser atribuído a um gestor do nível.'],
  tabelas=[T('Métodos de custeio (NBC TSP 34)', ['Método', 'Observação'], [['Direto', 'Só custos diretos aos objetos; indicado em estágio inicial'], ['Variável', 'Só os custos variáveis'], ['Absorção parcial', 'Diretos e parte dos indiretos'], ['Absorção integral (pleno)', 'Todos os custos'], ['ABC', 'Técnica de rastreamento, não é método principal']])],
  macete='Quatro métodos: direto, variável, absorção parcial e absorção integral (pleno). ABC é técnica.', peg='A banca lista ==ABC==, custo-meta ou custo-padrão como "métodos principais", ou diz que o ABC é ==obrigatório==.')])

ficha('9.2', 'Sistema de custos: Aspectos legais', [
 dict(titulo='Base legal do sistema de custos', atualizado='2026-12-07', motivo='NBC TSP 34 revogou a NBC T 16.11', lei=[
  'A **Lei de Responsabilidade Fiscal (art. 50, § 3º)** manda a administração pública manter **sistema de custos** que permita a **avaliação e o acompanhamento da gestão orçamentária, financeira e patrimonial**. A **LDO** (LRF, art. 4º, I, "e") traz normas de **controle de custos e avaliação de resultados** dos programas financiados com o orçamento.',
  'O **Decreto-Lei 200/1967 (art. 79)** determina que a contabilidade **apure custos dos serviços**, de modo a evidenciar os resultados da gestão. A **Lei 4.320/1964** organiza a contabilidade para permitir a **determinação dos custos dos serviços industriais** (art. 85) e exige **contabilidade especial** para os serviços públicos industriais (art. 99).',
  'A **NBC TSP 34 – Custos no Setor Público** (aprovada em 18/11/2021; aplicável a partir de **1º/1/2024**) **revogou a NBC T 16.11** (SICSP): trata o **sistema de custos** como instrumento de **governança pública** e de uso **gerencial**.'],
  peg='A banca diz que a custos é exigência só do ==setor privado==, ou que a LRF ==dispensa== a LDO de tratar custos.')])

ficha('9.3', 'Sistema de custos: Ambiente da informação de custos', [
 dict(titulo='Sistema de custos, modelo e sistema de informação (NBC TSP 34)', atualizado='2026-12-07', motivo='NBC TSP 34 substituiu a NBC T 16.11', lei=[
  'O **sistema de custos** compreende o **modelo de gerenciamento de custos**, o **sistema de informação de custos** e a definição de **funções e responsabilidades** organizacionais, como instrumento de **governança pública**. O **modelo** reúne diretrizes, escopo, **objetos de custo**, **sistema de acumulação**, **método de custeio** e **bases de mensuração**.',
  'Cada entidade deve **identificar, acumular e relatar** os custos dos objetos em **base regular**, por meio de sistema de custos. O custo do período é apurado pelo **regime de competência**, independentemente da execução orçamentária (o que determina o custo é o **momento do consumo**).',
  '**Objetos de custo** são **finais** (bens e serviços entregues à sociedade) ou **intermediários**. A **alta administração** define os **centros de responsabilidade**, tendo como fator predominante a **estrutura organizacional**. O **direcionador de custo** estabelece **causa e efeito** na alocação dos indiretos.',
  'O sistema de informação deve **integrar bases de dados** (folha, patrimônio), podendo usar **planilhas**, desde que haja **conformidade e rastreabilidade**; o **porte** da entidade **não justifica** ausência de modelo de custos. A geração da informação é atribuição do **profissional da contabilidade**.'],
  macete='Sistema de custos = modelo + sistema de informação + funções e responsabilidades. Custo se apura por competência, no momento do consumo.', peg='A banca diz que o custo segue a ==execução orçamentária== (empenho), que o ==porte== dispensa o sistema ou que o ABC é obrigatório.')])

ficha('9.4', 'Sistema de custos: Características da informação de custos', [
 dict(titulo='Características qualitativas e evidenciação (NBC TSP 34)', atualizado='2026-12-07', motivo='NBC TSP 34 substituiu os atributos da NBC T 16.11', lei=[
  'As **características qualitativas** da informação de custos são as da **Estrutura Conceitual**: **relevância, representação fidedigna, compreensibilidade, tempestividade, comparabilidade e verificabilidade**. As **restrições** são **materialidade, custo-benefício** e **equilíbrio** entre as características.',
  '**Comparabilidade:** exige uso **consistente** do mesmo modelo de gerenciamento de custos no tempo e entre entidades; o método de custeio, uma vez adotado, é usado de forma **consistente**, e mudanças têm de ser **documentadas e explicadas**. A informação deve ser **rastreável** até a fonte; refinamentos desnecessários devem ser evitados.',
  '**Divulgação:** recomenda-se **relatório de custos em base regular**, com periodicidade **mínima anual**. Os relatórios vêm acompanhados de **notas explicativas** sobre o **modelo** (objetos, método de custeio, bases de mensuração), fatores de desempenho e predições; também sobre uso de **base não contábil**, **mudanças de critérios** e seus impactos.',
  '**Perdas** (redução a valor recuperável, indenizações, catástrofes) **não** são atribuídas aos objetos de custo. A alocação de indiretos deve ser **dispensada** quando for **arbitrária**.'],
  peg='A banca troca ==representação fidedigna== por "confiabilidade", inclui atributos da norma revogada (==valor social==, ==granularidade==) ou diz que o relatório de custos é ==trimestral== obrigatório.')])

ficha('9.5', 'Sistema de custos: Terminologia de custos', [
 dict(titulo='Terminologia (NBC TSP 34)', atualizado='2026-12-07', motivo='NBC TSP 34 substituiu a NBC T 16.11', lei=[
  '**Gasto:** dispêndio de um ativo ou criação de um passivo, **estando ou não** relacionado à obtenção de bem ou serviço. **Desembolso:** o **pagamento** resultante do gasto. **Investimento:** bens ou direitos **reconhecidos no ativo** pelos benefícios futuros esperados. **Custo:** consumo ou utilização de recursos para a geração de bens ou serviços.',
  '**Perda:** consumo ou utilização de recursos de forma **anormal e imprevisível**, que não contribui para a geração de bens e serviços. **Recursos:** insumos à disposição da entidade (força de trabalho, serviços de terceiros, materiais, equipamentos). **Valor público:** produtos e resultados gerados pelas atividades da entidade que atendem ao interesse público.',
  '**Apropriação** (custos diretos) ou **alocação** (indiretos): reconhecimento do consumo de recursos por objeto de custo. **Base regular:** critérios uniformes, de forma contínua, comparável e consistente. **Centro de responsabilidade:** unidade que conduz atividades e entrega bens ou serviços, cujos gestores prestam contas à alta administração.',
  'Recursos consumidos **sem desembolso** (doações, servidores ou prédios cedidos) **são atribuídos** ao objeto de custo.'],
  macete='Perda: anormal e imprevisível. Custo = consumo de recursos; gasto = dispêndio de ativo ou criação de passivo.', peg='A banca diz que o recurso cedido (==prédio cedido==) não gera custo, ou define perda como gasto ==voluntário==.')])

ficha('10', 'Plano de contas aplicado ao setor público (PCASP)', [
 dict(titulo='Estrutura e classes do PCASP', lei=[
  'O **PCASP** é o plano de contas **padronizado**, aplicável a **todos os entes** (União, estados, DF e municípios) e a **todos os Poderes**, com a **mesma estrutura de contas** para consolidação nacional; cada ente detalha seus níveis inferiores.',
  'Tem **oito classes**: **1 Ativo; 2 Passivo e Patrimônio Líquido; 3 Variações Patrimoniais Diminutivas; 4 Variações Patrimoniais Aumentativas; 5 Controles da Aprovação do Planejamento e Orçamento; 6 Controles da Execução do Planejamento e Orçamento; 7 Controles Devedores; 8 Controles Credores.**',
  'As classes **1 a 4** formam a informação **patrimonial**; **5 e 6**, a **orçamentária**; **7 e 8**, o **controle** (atos potenciais, que não alteram o patrimônio). Cada conta tem **natureza do saldo** (devedora ou credora) e **atributo F/P** quando aplicável.',
  'A estrutura vai de **classe, grupo, subgrupo, título, subtítulo, item** até **subitem**; o PCASP **não substitui** o orçamento: a **natureza da receita e da despesa** segue a classificação orçamentária, que tem contas próprias nas classes 5 e 6.'],
  tabelas=[T('Classes do PCASP', ['Classe', 'Conteúdo', 'Natureza da informação'], [['1', 'Ativo', 'Patrimonial'], ['2', 'Passivo e Patrimônio Líquido', 'Patrimonial'], ['3', 'Variações Patrimoniais Diminutivas', 'Patrimonial'], ['4', 'Variações Patrimoniais Aumentativas', 'Patrimonial'], ['5', 'Controles da aprovação do planejamento e orçamento', 'Orçamentária'], ['6', 'Controles da execução do planejamento e orçamento', 'Orçamentária'], ['7', 'Controles devedores', 'Controle'], ['8', 'Controles credores', 'Controle']])],
  macete='1 e 2 = balanço; 3 e 4 = DVP; 5 e 6 = orçamento; 7 e 8 = controles.', peg='A banca troca a posição das classes (ex.: ==VPA na classe 3==) ou diz que o PCASP é ==facultativo== ou só da União.')])

ficha('11.1', 'Demonstrações contábeis: Balanço Orçamentário', [
 dict(titulo='Balanço Orçamentário (BO)', lei=[
  '**Lei 4.320 (art. 102):** demonstra as **receitas e despesas previstas em confronto com as realizadas**. É o demonstrativo do **aspecto orçamentário**.',
  '**Receitas:** previsão **inicial**, previsão **atualizada**, receita **realizada** (arrecadada) e **saldo** (a realizar ou excesso). **Despesas:** dotação **inicial**, dotação **atualizada** (com os créditos adicionais), despesas **empenhadas, liquidadas e pagas** e **saldo da dotação**. Receitas por categoria econômica e origem; despesas por categoria econômica e grupo de natureza.',
  'O **resultado orçamentário** é **receita realizada − despesa empenhada**: **superávit** se positivo, **déficit** se negativo. O BO traz ainda o **quadro de restos a pagar** (processados e não processados).',
  'O BO é o único em que a **execução do orçamento** aparece com a **previsão** ao lado da realização; **não evidencia** o patrimônio nem o fluxo de caixa.'],
  tabelas=[T('Estrutura do BO', ['Bloco', 'Colunas'], [['Receitas', 'Previsão inicial · Previsão atualizada · Realizada · Saldo'], ['Despesas', 'Dotação inicial · Dotação atualizada · Empenhada · Liquidada · Paga · Saldo'], ['Resultado', 'Receita realizada − despesa empenhada']])],
  macete='BO: previsto × realizado. Resultado = receita realizada − despesa empenhada.', peg='A banca usa a despesa ==paga== (ou liquidada) no resultado orçamentário, ou diz que o BO mostra o ==saldo de caixa==.')])

ficha('11.2', 'Demonstrações contábeis: Balanço Financeiro', [
 dict(titulo='Balanço Financeiro (BF)', lei=[
  '**Lei 4.320 (art. 103):** demonstra a **receita e a despesa orçamentárias**, os **recebimentos e pagamentos extraorçamentários**, conjugados com os **saldos de caixa** do exercício anterior e os que passam ao seguinte.',
  '**Ingressos:** receita orçamentária, **transferências financeiras recebidas**, **recebimentos extraorçamentários** (inclui a **inscrição de restos a pagar**, depósitos, retenções) e **saldo em espécie do exercício anterior**. **Dispêndios:** despesa orçamentária, **transferências financeiras concedidas**, **pagamentos extraorçamentários** (inclui o pagamento de restos a pagar) e **saldo em espécie para o exercício seguinte**. **Total de ingressos = total de dispêndios.**',
  'No BF, a **despesa orçamentária** é a **executada (empenhada)**; os **restos a pagar** inscritos entram como **recebimento extraorçamentário** (já que não foram pagos) e seu pagamento depois é **dispêndio extraorçamentário**.',
  'O BF mostra o **aspecto financeiro** (caixa). Não substitui a **DFC**, que classifica os fluxos em operacionais, de investimento e de financiamento.'],
  tabelas=[T('Estrutura do BF', ['Ingressos', 'Dispêndios'], [['Receita orçamentária', 'Despesa orçamentária'], ['Transferências financeiras recebidas', 'Transferências financeiras concedidas'], ['Recebimentos extraorçamentários', 'Pagamentos extraorçamentários'], ['Saldo do exercício anterior', 'Saldo para o exercício seguinte']])],
  macete='BF: orçamentário + extraorçamentário + saldo anterior = saldo seguinte. Ingresso = dispêndio.', peg='A banca diz que o BF não traz ==recebimentos extraorçamentários==, ou que a inscrição em restos a pagar é ==dispêndio==.')])

ficha('11.3', 'Demonstrações contábeis: Demonstração das Variações Patrimoniais', A('dvp', 0, 1))

ficha('11.4', 'Demonstrações contábeis: Balanço Patrimonial', [
 dict(titulo='Balanço Patrimonial (BP)', lei=[
  '**Lei 4.320 (art. 105):** demonstra o **ativo financeiro e permanente**, o **passivo financeiro e permanente**, o **saldo patrimonial** e as **contas de compensação**. É o demonstrativo do **aspecto patrimonial** em **data certa** (posição).',
  'O **quadro principal** apresenta **ativo** (circulante e não circulante), **passivo** (circulante e não circulante) e **patrimônio líquido**, com o **critério dos 12 meses**. O **quadro dos ativos e passivos financeiros e permanentes** traz o **superávit ou déficit financeiro** (ativo financeiro − passivo financeiro), e o **quadro das contas de compensação**, os atos potenciais.',
  'O **superávit financeiro** apurado no balanço do exercício anterior é **fonte para créditos adicionais** (Lei 4.320, art. 43, § 1º, I).',
  'O **patrimônio líquido** equivale a **ativo − passivo**; o **resultado do exercício** vem da DVP. As **contas de compensação (atos potenciais)** não integram o patrimônio.'],
  macete='BP = foto do patrimônio. Quadro do superávit financeiro: ativo financeiro − passivo financeiro.', peg='A banca diz que o BP mostra o ==fluxo== do período, ou usa ativo ==permanente== no cálculo do superávit financeiro.')])

ficha('11.5', 'Demonstrações contábeis: Demonstração dos Fluxos de Caixa', [
 dict(titulo='DFC (NBC TSP 12)', atualizado='2026-12-07', motivo='MCASP 11ª ed.: método direto; NBC TSP 12 admite direto ou indireto', lei=[
  'A **DFC** evidencia as **alterações no caixa e equivalentes de caixa**, no período, por **três fluxos**: **operacionais, de investimento e de financiamento**. O **MCASP (11ª ed.)** manda elaborar a DFC pelo **método direto** (ingressos e pagamentos brutos), obrigatório para todos os entes; a **NBC TSP 12** admite direto ou indireto.',
  '**Operacionais:** atividades que determinam o resultado (**receitas, transferências, pessoal, custeio, juros**). **Investimento:** aquisição e alienação de **ativos não circulantes** (imobilizado, investimentos). **Financiamento:** captação e **amortização** de empréstimos e financiamentos, com impacto no **passivo e no PL**.',
  '**Equivalentes de caixa:** investimentos de **curto prazo, alta liquidez**, prontamente conversíveis em valor conhecido e com **insignificante risco** de mudança de valor. O **saldo de caixa e equivalentes** inicial mais a variação do período iguala o saldo final.',
  '**Não envolvem caixa** (e ficam de fora): depreciação, doação de bens, provisões, reavaliação. Aquisição de ativo por **financiamento direto do fornecedor** é transação sem fluxo.'],
  tabelas=[T('Fluxos da DFC', ['Fluxo', 'Exemplos'], [['Operacional', 'Receitas tributárias, transferências, pagamento de pessoal e custeio'], ['Investimento', 'Compra e venda de imobilizado e investimentos'], ['Financiamento', 'Operações de crédito, amortização de dívida']])],
  macete='DFC: operacional, investimento, financiamento. Método direto no setor público.', peg='A banca inclui ==depreciação== ou ==doação== como fluxo, ou diz que o método do MCASP é o ==indireto==.')])

ficha('11.6', 'Demonstrações contábeis: Demonstração das Mutações do Patrimônio Líquido', [
 dict(titulo='DMPL', atualizado='2026-12-07', motivo='MCASP: obrigatória só para estatais dependentes S.A.; facultativa aos demais', lei=[
  'A **DMPL** evidencia a **movimentação das contas do patrimônio líquido** no período: **saldo inicial, ajustes, resultado do período, aumentos e reduções, saldo final**, em colunas (patrimônio ou capital social, reservas, ajustes de avaliação, resultados acumulados etc.).',
  'Ela conecta a **DVP** (resultado do período) ao **BP** (saldo do PL) e mostra **ajustes de exercícios anteriores** e **mudanças de políticas contábeis**.',
  'No **MCASP**, a DMPL é **obrigatória para as empresas estatais dependentes constituídas sob a forma de sociedades anônimas** e **facultativa** para os demais órgãos e entidades dos entes da Federação.'],
  peg='A banca diz que a DMPL evidencia o ==fluxo de caixa== ou o resultado ==orçamentário==.')])

ficha('11.7', 'Demonstrações contábeis: Notas explicativas', A('elementos', 1) + [
 dict(titulo='Notas explicativas às demonstrações', lei=[
  'As **notas explicativas** são **parte integrante** das demonstrações contábeis: informam a **base de elaboração**, as **políticas contábeis**, a **informação exigida** por norma e **informação adicional** relevante, em ordem sistemática e com **referência cruzada** aos itens das demonstrações.',
  'Divulgam, entre outros: **passivos e ativos contingentes**, **partes relacionadas**, **bases de mensuração**, **julgamentos e estimativas** relevantes, informação **orçamentária** e os **restos a pagar**.',
  'A nota **não corrige** reconhecimento ou mensuração **inadequados**: item que atende ao reconhecimento deve estar **nas demonstrações**, não só na nota.'],
  macete='Nota explica; não conserta o que o balanço deixou de reconhecer.', peg='A banca diz que a nota ==supre== a falta de reconhecimento, ou que ela é ==facultativa==.')])

ficha('11.8', 'Demonstrações contábeis: Consolidação', [
 dict(titulo='Consolidação das demonstrações', lei=[
  '**Demonstrações consolidadas** apresentam o **conjunto de entidades** (controladora e controladas) **como se fossem uma só**: somam-se os saldos e **excluem-se** os saldos e as transações **entre as entidades** do conjunto (intragovernamentais), para não duplicar ativos, passivos, receitas e despesas.',
  'A **LRF (art. 50, III)** exige que as demonstrações compreendam, **isolada e conjuntamente**, as operações de **cada órgão, fundo ou entidade** da administração **direta, autárquica e fundacional**, inclusive **empresa estatal dependente**; a consolidação **abrange** os três Poderes e o Ministério Público.',
  'A consolidação **exige uniformidade** (mesmo plano de contas, as mesmas políticas, mesma data-base) e **reciprocidade**: o saldo de uma entidade tem de bater com o da contraparte. As **transferências financeiras** entre unidades do mesmo ente **são eliminadas**.',
  'Na **DVP consolidada**, as contas **intraorçamentárias** são **excluídas**; **VPA e VPD não se compensam**, salvo norma que exija ou permita.'],
  peg='A banca diz que a consolidação ==soma== tudo (sem excluir transações internas), ou que só envolve ==o Poder Executivo==.')])

ficha('12', 'Transações no setor público', [
 dict(titulo='Transações com e sem contraprestação (NBC TSP 01 e 02)', lei=[
  '**Sem contraprestação:** a entidade **recebe valor sem entregar valor aproximadamente igual**, ou **entrega valor sem receber** valor aproximadamente igual. São **impostos, transferências, doações, multas e penalidades, perdão de dívida**. **Com contraprestação:** troca de valores aproximadamente iguais (**venda de bens, prestação de serviços**, juros, royalties, dividendos).',
  '**Reconhecimento sem contraprestação:** o **ativo** quando a entidade **controla** o recurso, é **provável** o fluxo de benefícios ou potencial de serviços e o valor é **mensurável**; a **receita** na medida em que **não há passivo**. A **transferência com condição** gera **passivo** até o cumprimento da condição; a **restrição** (uso) **não** gera passivo.',
  '**Reconhecimento com contraprestação:** **prestação de serviços** conforme o **estágio de execução** na data das demonstrações; **venda de bens** quando **riscos e benefícios** significativos são transferidos e a entidade não retém controle efetivo. É pelo **regime de competência**, não de caixa.',
  '**Doação de bem** é mensurada pelo **valor justo**; **perdão de dívida** e multas são sem contraprestação.'],
  tabelas=[T('Com × sem contraprestação', ['Tipo', 'Exemplos', 'Reconhecimento'], [['Sem contraprestação', 'Impostos, transferências, doações, multas', 'Ativo quando há controle, fluxo provável e mensuração; receita sem passivo'], ['Com contraprestação', 'Venda de bens, serviços, juros, royalties', 'Estágio de execução ou transferência de riscos e benefícios']])],
  macete='Imposto: sem contraprestação. Venda e serviço: com contraprestação.', peg='A banca diz que imposto é transação ==com== contraprestação, ou aplica o ==regime de caixa== à venda de serviços.')])

ficha('13.1', 'Receita e Despesa pública: conceito, etapas, estágios e categorias econômicas', [
 dict(titulo='Receita pública', lei=[
  '**Receita orçamentária** (Lei 4.320): **correntes** (tributária, de contribuições, patrimonial, agropecuária, industrial, de serviços, transferências correntes e outras) e **de capital** (operações de crédito, alienação de bens, amortização de empréstimos concedidos, transferências de capital e outras). **Receitas intraorçamentárias** são entre órgãos do mesmo ente.',
  '**Estágios da receita:** **previsão, lançamento, arrecadação e recolhimento** (Lei 4.320). O **lançamento** é o ato que identifica o contribuinte e o valor; a **arrecadação**, o pagamento ao agente; o **recolhimento**, a entrada nos cofres do Tesouro. A receita é **reconhecida no orçamento pela arrecadação** (art. 35, I).',
  '**Ingressos extraorçamentários** (depósitos, cauções, retenções) **não são receita**: entram e saem sem integrar o orçamento.'],
  macete='Receita: previsão, lançamento, arrecadação, recolhimento.', peg='A banca diz que o ==lançamento== já é receita orçamentária ou que o depósito caução é ==receita==.'),
 dict(titulo='Despesa pública', lei=[
  '**Categorias econômicas:** despesas **correntes** (custeio: pessoal, juros, outras despesas correntes) e de **capital** (investimentos, inversões financeiras, amortização). **Grupos de natureza:** **1 pessoal e encargos sociais; 2 juros e encargos da dívida; 3 outras despesas correntes; 4 investimentos; 5 inversões financeiras; 6 amortização da dívida.**',
  '**Estágios:** **empenho** (Lei 4.320, art. 58: ato que cria a obrigação de pagamento pendente ou não de implemento de condição), **liquidação** (art. 63: **verificação do direito adquirido pelo credor**, com base nos títulos e documentos) e **pagamento** (art. 64). O empenho pode ser **ordinário, estimativo ou global** (art. 60).',
  '**Restos a pagar** (art. 36): despesas **empenhadas e não pagas até 31 de dezembro**; **processados** (já liquidados) e **não processados** (não liquidados). A despesa **pertence ao exercício em que foi empenhada** (art. 35, II).'],
  tabelas=[T('Estágios da despesa', ['Estágio', 'O que é'], [['Empenho', 'Reserva a dotação e cria obrigação de pagamento'], ['Liquidação', 'Verifica o direito adquirido pelo credor'], ['Pagamento', 'Extingue a obrigação (ordem de pagamento)']])],
  macete='Empenho, liquidação, pagamento. Restos a pagar: empenhada e não paga em 31/12.', peg='A banca diz que a despesa se reconhece no ==pagamento== ou que o empenho ==cria direito adquirido==.')])

ficha('14', 'Execução orçamentária e financeira', [
 dict(titulo='Programação e execução', lei=[
  'A **LRF (art. 8º)** manda estabelecer a **programação financeira e o cronograma de execução mensal de desembolso** até **30 dias após a publicação dos orçamentos**. Se a **realização da receita** não comportar o cumprimento das metas, aplica-se a **limitação de empenho e movimentação financeira** (LRF, art. 9º).',
  '**Créditos adicionais** (Lei 4.320, art. 41): **suplementares** (reforço de dotação), **especiais** (despesas sem dotação específica) e **extraordinários** (despesas urgentes e imprevisíveis, como guerra, comoção interna ou calamidade). Suplementares e especiais dependem de **autorização legislativa**; os extraordinários são abertos por **decreto ou medida provisória** (CF, art. 167, § 3º). Todos exigem **recursos** indicados.',
  '**Fontes para créditos adicionais** (art. 43): **superávit financeiro** do exercício anterior, **excesso de arrecadação**, **anulação de dotações** e **operações de crédito** autorizadas. A **abertura** é por decreto do Executivo, nos termos da autorização.',
  '**Descentralização de créditos e recursos:** o **repasse** de recursos financeiros (**cota, repasse e sub-repasse**) obedece à **programação financeira**; a **execução financeira** segue a **execução orçamentária** (empenho, liquidação e pagamento).'],
  tabelas=[T('Créditos adicionais', ['Tipo', 'Para quê'], [['Suplementar', 'Reforçar dotação já existente'], ['Especial', 'Despesa sem dotação específica'], ['Extraordinário', 'Despesa urgente e imprevisível']])],
  macete='Suplementar reforça, especial cria, extraordinário é urgência.', peg='A banca diz que o crédito ==extraordinário== depende de lei prévia, ou que a LRF dispensa ==cronograma de desembolso==.')])

ficha('15', 'Suprimento de Fundos', [
 dict(titulo='Regime de adiantamento (Lei 4.320, arts. 68 e 69)', lei=[
  '**Suprimento de fundos** é o **regime de adiantamento**: entrega de **numerário a servidor**, **sempre precedida de empenho** na dotação própria, para **despesas que não possam subordinar-se ao processo normal de aplicação**; só nos **casos expressamente definidos em lei** (art. 68).',
  '**Vedação** (art. 69): **não se faz adiantamento a servidor em alcance** (que tenha pendências de prestação de contas) **nem a responsável por dois adiantamentos**.',
  'O servidor presta **contas** do valor recebido dentro do prazo estabelecido; **sem aprovação**, o adiantamento permanece como **crédito contra o responsável**. A **despesa** é reconhecida **quando da aplicação e da prestação de contas**; o numerário entregue é **ativo** (adiantamentos concedidos) até a **baixa**.',
  'O adiantamento é **exceção** à regra de empenho, liquidação e pagamento, e é **individual**: o servidor responde pessoalmente pelo valor.'],
  macete='Suprimento: empenho primeiro, servidor responsável, prestação de contas depois; sem alcance e sem 2 adiantamentos.', peg='A banca diz que o adiantamento dispensa ==empenho== ou que o servidor ==em alcance== pode receber.')])

# capítulos do apostila = itens e subitens folha do edital da SEEC (n, título do edital, fichas)
EDITAL = [
 ('1', 'Conceituação, objeto e campo de aplicação', ['1']),
 ('2', 'Princípios e Normas de Contabilidade sob a perspectiva do Setor Público (NBCASP, NBC TSP — Estrutura Conceitual)', ['2']),
 ('3.1', 'Patrimônio Público: Ativo', ['3.1']), ('3.2', 'Patrimônio Público: Passivo', ['3.2']), ('3.3', 'Patrimônio Público: Saldo Patrimonial', ['3.3']),
 ('4.1', 'Variações Patrimoniais: Qualitativas', ['4.1']), ('4.2', 'Variações Patrimoniais: Quantitativas', ['4.2']), ('4.3', 'Variações Patrimoniais: Realização da variação patrimonial', ['4.3']), ('4.4', 'Variações Patrimoniais: Resultado patrimonial', ['4.4']),
 ('5', 'Receita e Despesa sob o enfoque patrimonial', ['5']),
 ('6.1', 'Mensuração de ativos: Ativo Imobilizado', ['6.1']), ('6.2', 'Mensuração de ativos: Ativo Intangível', ['6.2']), ('6.3', 'Mensuração de ativos: Reavaliação e redução ao valor recuperável', ['6.3']), ('6.4', 'Mensuração de ativos: Depreciação, amortização e exaustão', ['6.4']),
 ('7.1', 'Mensuração de passivos: Provisões', ['7.1']), ('7.2', 'Mensuração de passivos: Passivos Contingentes', ['7.2']),
 ('8', 'Tratamento contábil aplicável aos impostos e contribuições', ['8']),
 ('9.1', 'Sistema de custos: Classificação e nomenclatura de custos', ['9.1']), ('9.2', 'Sistema de custos: Aspectos legais', ['9.2']), ('9.3', 'Sistema de custos: Ambiente da informação de custos', ['9.3']), ('9.4', 'Sistema de custos: Características da informação de custos', ['9.4']), ('9.5', 'Sistema de custos: Terminologia de custos', ['9.5']),
 ('10', 'Plano de contas aplicado ao setor público', ['10']),
 ('11.1', 'Demonstrações contábeis: Balanço orçamentário', ['11.1']), ('11.2', 'Demonstrações contábeis: Balanço Financeiro', ['11.2']), ('11.3', 'Demonstrações contábeis: Demonstração das variações patrimoniais', ['11.3']), ('11.4', 'Demonstrações contábeis: Balanço patrimonial', ['11.4']),
 ('11.5', 'Demonstrações contábeis: Demonstração de fluxos de caixa', ['11.5']), ('11.6', 'Demonstrações contábeis: Demonstração das Mutações do Patrimônio Líquido', ['11.6']), ('11.7', 'Demonstrações contábeis: Notas explicativas', ['11.7']), ('11.8', 'Demonstrações contábeis: Consolidação', ['11.8']),
 ('12', 'Transações no setor público', ['12']),
 ('13.1', 'Receita e Despesa pública: conceito, etapas, estágios e categorias econômicas', ['13.1']),
 ('14', 'Execução orçamentária e financeira', ['14']),
 ('15', 'Suprimento de Fundos', ['15']),
]
# palavras que escolhem a seção do pop-up (por ficha e índice de seção); sem entrada, a seção é escolhida pela pontuação do texto
CHAVES = {
 ('2', 0): ['princ[íi]pio', 'entidade', 'continuidade', 'oportunidade', 'valor original', 'compet[êe]ncia', 'prud[êe]ncia'], ('2', 1): ['NBC', 'MCASP', 'IPSAS', 'converg'],
 ('3.1', 1): ['circulante', 'financeiro', 'permanente', 'liquidez', 'longo prazo'], ('3.2', 1): ['circulante', 'flutuante', 'fundada', 'financeiro', 'permanente', 'longo prazo'],
 ('3.3', 0): ['saldo patrimonial', 'patrim[ôo]nio l[íi]quido', 'super[áa]vit financeiro', 'passivo a descoberto', 'resultado'],
 ('4.2', 1): ['aumentativ', 'diminutiv', 'VPA', 'VPD', 'depreci', 'doa[çc]'],
 ('6.3', 0): ['reavalia', 'valor justo', 'ajuste de avalia'], ('6.3', 1): ['recuper', 'impairment', 'valor em uso', 'perda'],
 ('11.7', 1): ['nota', 'divulga', 'pol[íi]tica'], ('13.1', 0): ['receita', 'arrecada', 'lan[çc]amento', 'recolhimento', 'tribut'], ('13.1', 1): ['despesa', 'empenho', 'liquida', 'pagamento', 'restos a pagar'],
}
