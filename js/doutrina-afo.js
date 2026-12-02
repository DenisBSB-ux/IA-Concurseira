/* Doutrina de AFO (Contabilidade Pública: MCASP e NBC TSP): apostila própria pelos assuntos da lista (gerada por tools/gerar_apostila_afo.py a partir de tools/apostila_afo_dados.py).
   Carregado só ao abrir o pop-up (o mapa assunto -> ficha fica em js/teoria.js, bloco AFO_BLOCO). */
const DOUTRINA_AFO = {
 "conceitos": {
  "titulo": "Conceituação, objeto e campo de aplicação (MCASP)",
  "secs": [
   {
    "titulo": "Objeto e natureza da contabilidade pública",
    "lei": [
     "A Contabilidade Aplicada ao Setor Público (CASP) é um ramo da ciência contábil, e não uma ciência autônoma. Seu objeto é o patrimônio público: o conjunto de direitos, bens e obrigações da entidade.",
     "Fornece informação útil à tomada de decisão e à prestação de contas (accountability) a quem se interessa pelo desempenho das entidades do setor público.",
     "Registra e evidencia os aspectos orçamentário, financeiro e patrimonial: não é só orçamento, nem só caixa, nem só bens.",
     "O MCASP padroniza procedimentos e demonstrações contábeis do setor público. Não regula licitações nem fixa metas fiscais.",
     "Macete: Objeto = patrimônio público (não orçamento, não arrecadação, não gastos)."
    ],
    "peg": "A banca troca patrimônio público por orçamento, gastos públicos ou dívida pública; ou diz que a contabilidade pública é ciência autônoma.",
    "chaves": [
     "objeto",
     "patrim[ôo]nio p[úu]blico",
     "ci[êe]ncia",
     "MCASP"
    ]
   },
   {
    "titulo": "Campo de aplicação",
    "lei": [
     "Aplica-se a todas as entidades do setor público: administração direta e indireta (autarquias, fundações públicas, fundos), nos três Poderes e níveis de governo; a adoção é obrigatória, não facultativa.",
     "As empresas estatais dependentes (as que recebem recursos do ente para despesas de pessoal ou custeio) entram no campo de aplicação; as demais empresas estatais não.",
     "OSCIP, organização social e outras entidades privadas que apenas recebem recursos não integram o campo de aplicação.",
     "O perímetro de relatório pode incluir entidades controladas (demonstrações consolidadas), e não apenas a administração direta."
    ],
    "peg": "A banca diz que a adoção é facultativa, que vale só para entes federados ou que todas as estatais entram.",
    "chaves": [
     "campo de aplica",
     "estatais",
     "entidades? controladas?",
     "OSCIP",
     "obrigat"
    ]
   }
  ],
  "fontes": [
   [
    "NBC TSP Estrutura Conceitual (2016): Quadros 1 e 2 e itens do capítulo de mensuração (texto do CFC)",
    "https://portalrestore.cfc.org.br/wp-content/uploads/2016/06/ESTRUTURA-CONCEITUAL-minuta-para-consulta-p%C3%BAblica-Vers%C3%A3o-Limpa.doc"
   ],
   [
    "NBC TSP 38 — Mensuração, de 09/04/2026 (LegisWeb)",
    "https://www.legisweb.com.br/legislacao/?id=494368"
   ]
  ]
 },
 "nbctsp": {
  "titulo": "NBC TSP Estrutura Conceitual: objetivos, usuários e características qualitativas",
  "secs": [
   {
    "titulo": "Objetivo, RCPG e usuários",
    "lei": [
     "O objetivo da informação contábil é fornecer informação útil aos usuários dos relatórios contábeis de propósito geral (RCPG), para prestação de contas e responsabilização (accountability) e tomada de decisão. Não é maximizar resultado, atrair investimento nem gerar lucro.",
     "Os RCPG são componentes centrais da transparência: informam se a entidade prestou serviços de forma eficiente e eficaz à sociedade. São elaborados pelo regime de competência (base de acumulação).",
     "Os principais usuários são os usuários dos serviços (cidadãos) e os provedores de recursos que não podem exigir informação específica; legisladores são usuários primários que representam esses interesses. Só precisa elaborar RCPG a entidade com usuários dependentes do relatório.",
     "Os RCPG não atendem a necessidades específicas de cada usuário, mas relatórios específicos podem ser elaborados à parte. Têm custo: só se justificam para entidades que captam e/ou usam recursos em benefício da sociedade.",
     "As entidades do setor público devem obrigatoriamente seguir a Estrutura Conceitual e as demais NBC TSP ao elaborar os RCPG.",
     "Os efeitos de muitas decisões aparecem anos depois (longevidade das entidades e dos programas): a informação deve ser avaliada em longo prazo, e há informação prospectiva (necessidades futuras de recursos) a evidenciar.",
     "Macete: Setor público: serviço à sociedade, não lucro. RCPG = transparência e prestação de contas."
    ],
    "peg": "A banca troca prestação de contas e decisão por lucro, dividendos ou atração de investimentos; ou diz que o desempenho se avalia só por resultado financeiro.",
    "chaves": [
     "usu[áa]rios?",
     "RCPG",
     "prop[óo]sito geral",
     "prestação de contas",
     "transpar",
     "objetivo",
     "longo prazo",
     "legisladores?",
     "n[ãa]o financeira"
    ]
   },
   {
    "titulo": "Características qualitativas",
    "lei": [
     "São seis: relevância, representação fidedigna, compreensibilidade, tempestividade, comparabilidade e verificabilidade.",
     "Relevância: a informação influencia significativamente o cumprimento dos objetivos; tem valor confirmatório, preditivo ou ambos. (O valor confirmatório não exclui o preditivo.)",
     "Representação fidedigna: informação completa, neutra e livre de erro material, que retrata a substância da transação (que pode diferir da forma jurídica). Omitir estimativa relevante só por incerteza torna a informação enganosa.",
     "Compreensibilidade: apresentar com a maior clareza possível; informação relevante não se exclui por ser complexa. Tempestividade: disponível a tempo de ser usada na decisão.",
     "Comparabilidade: uso consistente das políticas contábeis (permite comparar períodos e entidades). Uniformidade excessiva faz fatos distintos parecerem semelhantes e reduz a comparabilidade. Mudar o método de custeio compromete a comparabilidade entre períodos.",
     "Verificabilidade: observadores independentes chegam a valores semelhantes; admite estimativas com intervalo de valores e probabilidades associadas.",
     "Macete: Ordem do enunciado: comparar → comparabilidade; conferir → verificabilidade; a tempo → tempestividade."
    ],
    "peg": "A banca atribui a característica errada ao exemplo (ex.: conferência de estoque é relevância; é verificabilidade).",
    "chaves": [
     "relev[âa]ncia",
     "fidedign",
     "compreensib",
     "tempestiv",
     "comparabil",
     "verificab",
     "confirmat",
     "preditiv",
     "uniformidade",
     "neutr",
     "omit"
    ]
   },
   {
    "titulo": "Restrições",
    "lei": [
     "As restrições à informação nos RCPG são materialidade, custo-benefício e equilíbrio entre as características qualitativas. Relevância, consistência e continuidade não são restrições.",
     "Materialidade: depende da natureza e das circunstâncias, avaliada com julgamento; não há limite quantitativo uniforme. Distorção é material quando pode influenciar as decisões dos usuários, e não por ter grande valor monetário.",
     "Custo-benefício: ponderar custos de produzir a informação frente ao benefício; a restrição não parte da premissa de que todas as características serão plenamente atendidas.",
     "Macete: Restrições: materialidade, custo-benefício, equilíbrio."
    ],
    "peg": "A banca lista relevância ou consistência entre as restrições, ou fixa um percentual para a materialidade.",
    "chaves": [
     "materialidade",
     "custo.benef",
     "custo.efic",
     "equil[íi]brio",
     "restri[çc]"
    ]
   }
  ],
  "fontes": [
   [
    "NBC TSP Estrutura Conceitual (2016): Quadros 1 e 2 e itens do capítulo de mensuração (texto do CFC)",
    "https://portalrestore.cfc.org.br/wp-content/uploads/2016/06/ESTRUTURA-CONCEITUAL-minuta-para-consulta-p%C3%BAblica-Vers%C3%A3o-Limpa.doc"
   ],
   [
    "NBC TSP 38 — Mensuração, de 09/04/2026 (LegisWeb)",
    "https://www.legisweb.com.br/legislacao/?id=494368"
   ]
  ]
 },
 "elementos": {
  "titulo": "Elementos do patrimônio e reconhecimento",
  "secs": [
   {
    "titulo": "Ativo, passivo, receita, despesa e situação patrimonial líquida",
    "lei": [
     "Ativo: recurso presente, controlado pela entidade, resultante de evento passado, com potencial de serviços ou benefícios econômicos. No setor público, o motivo principal de manter ativos é o potencial de serviços, não a geração de caixa.",
     "Passivo: obrigação presente decorrente de evento passado, cuja liquidação deve resultar em saída de recursos. É registrado quando há obrigação presente, mesmo sem previsão ou empenho orçamentário.",
     "Situação patrimonial líquida = ativos − passivos, após outros recursos e outras obrigações. Receitas e despesas (variações aumentativas e diminutivas) incluem ganhos e perdas não realizados, consumo por depreciação e redução ao valor recuperável.",
     "Controle do recurso: a capacidade de negar ou restringir o acesso de terceiros não é prova determinante e conclusiva; é um indicador a ser avaliado.",
     "Macete: Ativo: recurso presente, controlado, de evento passado, com potencial de serviços."
    ],
    "peg": "A banca diz que o passivo só nasce com empenho, ou que o ativo exige propriedade legal ou geração de caixa.",
    "chaves": [
     "ativo",
     "passivo",
     "situa[çc][ãa]o patrimonial",
     "controle",
     "receitas? e despesas?",
     "potencial de servi"
    ]
   },
   {
    "titulo": "Reconhecimento e incerteza de mensuração",
    "lei": [
     "Reconhece-se o item se atender à definição de elemento e permitir mensuração relevante e fidedigna, observadas as restrições. Se a mensuração não satisfaz as características qualitativas, o recurso não é reconhecido.",
     "A incerteza não impede, por si, o reconhecimento: estimativas são parte essencial da contabilidade por competência e usam a melhor informação disponível (dados apropriados, sem exigir laudo prévio). Nota explicativa não supre a falha de reconhecimento de item que satisfaz a definição de elemento.",
     "Reconhecimento (inclusão do item nas demonstrações) não é o mesmo que mensuração (atribuir valor monetário ao item)."
    ],
    "peg": "A banca diz que qualquer incerteza impede o reconhecimento, ou que a nota explicativa corrige o item não reconhecido.",
    "chaves": [
     "reconhec",
     "incerteza",
     "estimativa",
     "nota explicativa"
    ]
   }
  ],
  "fontes": [
   [
    "NBC TSP Estrutura Conceitual (2016): Quadros 1 e 2 e itens do capítulo de mensuração (texto do CFC)",
    "https://portalrestore.cfc.org.br/wp-content/uploads/2016/06/ESTRUTURA-CONCEITUAL-minuta-para-consulta-p%C3%BAblica-Vers%C3%A3o-Limpa.doc"
   ],
   [
    "NBC TSP 38 — Mensuração, de 09/04/2026 (LegisWeb)",
    "https://www.legisweb.com.br/legislacao/?id=494368"
   ]
  ]
 },
 "mensuracao": {
  "titulo": "Bases de mensuração de ativos e passivos",
  "secs": [
   {
    "titulo": "Para que serve a base de mensuração",
    "lei": [
     "A base de mensuração deve permitir avaliar o custo dos serviços, a capacidade operacional e a capacidade financeira da entidade (todas as três), e atender às características qualitativas. A seleção visa informar, entre outros, a capacidade de a entidade financiar suas atividades.",
     "Uma base pode ser valor de entrada (custo de adquirir ou assumir) ou valor de saída (benefício da venda ou da utilização; custo de cumprir ou de se liberar), observável ou não em mercado, e específica ou não da entidade.",
     "O reconhecimento do item depende de mensuração confiável, que pode usar várias bases (não só valor justo). Disponibilidades (caixa e equivalentes) são mensuradas pelo valor original (nominal), convertido à taxa de câmbio da data da transação se em moeda estrangeira.",
     "Pelo MCASP, aplicações financeiras de liquidez imediata são avaliadas a valor justo; participações em coligadas e bens de almoxarifado não."
    ],
    "chaves": [
     "capacidade operacional",
     "capacidade financeira",
     "custo dos servi",
     "valor original",
     "moeda estrangeira",
     "valor justo"
    ]
   },
   {
    "titulo": "Bases para ativos",
    "lei": [
     "Custo histórico: valor de entrada, geralmente observável, específico da entidade; reflete os custos de aquisição, construção ou desenvolvimento; pode ser alocado como despesa por depreciação ou amortização. Pode não refletir o custo dos ativos no momento do consumo.",
     "Valor de mercado: em mercado aberto, ativo e organizado é valor de entrada e saída, observável, não específico; em mercado inativo é de saída. Na aquisição com contraprestação, coincide com o custo histórico (ignorados os custos da transação). Na reavaliação de ativo adota-se valor de mercado ou de consenso entre as partes.",
     "Custo de reposição (ou substituição): valor de entrada, observável, específico da entidade; é o custo mais econômico de substituir o potencial de serviços. Sem mercado ativo para ativo especializado (ex.: infraestrutura), o valor justo é estimado pelo custo de reposição depreciado.",
     "Preço líquido de venda: valor de saída (preço de venda menos gastos de alienação), observável, específico da entidade.",
     "Valor em uso: valor de saída, não observável, específico da entidade: valor presente dos fluxos da operação do ativo mais o valor presente do valor líquido da venda ao fim da vida útil.",
     "Macete: Entrada: histórico e reposição. Saída: preço líquido de venda e valor em uso."
    ],
    "peg": "A banca troca entrada por saída (custo de reposição não é de saída) ou usa o custo histórico como valor de mercado.",
    "chaves": [
     "ativo",
     "custo hist[óo]rico",
     "valor de mercado",
     "reposi[çc][ãa]o",
     "pre[çc]o l[íi]quido",
     "valor em uso",
     "reavalia"
    ]
   },
   {
    "titulo": "Bases para passivos",
    "lei": [
     "Custo histórico: valor recebido em caixa quando a entidade assumiu a obrigação (valor de entrada, específico da entidade). Serve para o imobilizado (ativo) e também para provisão (passivo).",
     "Custo de cumprimento da obrigação: a melhor estimativa do desembolso para liquidar a obrigação presente (ex.: dano ambiental). Específico da entidade; não é valor de mercado nem valor em uso.",
     "Custo de liberação: valor de saída que libera a entidade da obrigação (o credor aceitaria). Preço presumido: valor de entrada, o montante que a entidade racionalmente aceitaria em troca da assunção do passivo; no passivo corresponde ao custo de reposição do ativo.",
     "Valor de mercado: passivo com cotação em bolsa é evidenciado pelo valor de mercado no encerramento do exercício. Com valor temporal material, evidencia-se o pagamento futuro descontado.",
     "Só custo histórico e preço presumido são valores de entrada para passivos. Reavaliação é conceito de ativo (não de passivo). Passivos não usam custo de reposição, preço líquido de venda nem valor em uso."
    ],
    "peg": "A banca confunde custo de liberação com preço presumido, ou aplica ao passivo custo de reposição, valor em uso ou preço líquido de venda.",
    "chaves": [
     "passivo",
     "cumprimento",
     "libera[çc][ãa]o",
     "presumido",
     "descontado"
    ]
   },
   {
    "titulo": "Atualização: NBC TSP 38 (Mensuração)",
    "lei": [
     "A NBC TSP 38 (Mensuração), de 09/04/2026 (DOU de 17/04/2026), alinhada à IPSAS 46, define quatro bases: custo histórico, valor corrente operacional, custo de cumprimento da obrigação e valor justo. Deve ser aplicada a partir de 1º/1/2027, salvo normativo nacional com prazo específico.",
     "As questões da lista seguem a Estrutura Conceitual de 2016 (custo de reposição, preço líquido de venda, valor em uso etc.). Confira qual norma o edital adota antes de responder a itens que usam os termos novos (valor corrente operacional)."
    ],
    "peg": "Termos novos (valor corrente operacional) não equivalem a preço líquido de venda ou valor em uso da norma de 2016: leia qual norma o item cita.",
    "chaves": [
     "NBC TSP 38",
     "corrente operacional"
    ]
   }
  ],
  "fontes": [
   [
    "NBC TSP Estrutura Conceitual (2016): Quadros 1 e 2 e itens do capítulo de mensuração (texto do CFC)",
    "https://portalrestore.cfc.org.br/wp-content/uploads/2016/06/ESTRUTURA-CONCEITUAL-minuta-para-consulta-p%C3%BAblica-Vers%C3%A3o-Limpa.doc"
   ],
   [
    "NBC TSP 38 — Mensuração, de 09/04/2026 (LegisWeb)",
    "https://www.legisweb.com.br/legislacao/?id=494368"
   ]
  ]
 },
 "variacoes": {
  "titulo": "Variações patrimoniais: conceito, classificação e reconhecimento",
  "secs": [
   {
    "titulo": "Qualitativas × quantitativas",
    "lei": [
     "As variações patrimoniais podem ser qualitativas (permutativas: não alteram o patrimônio líquido; troca de elementos) ou quantitativas (alteram o patrimônio líquido: aumentativas VPA ou diminutivas VPD), efetivas ou potenciais.",
     "Qualitativas (exemplos): compra à vista (ativo por ativo), operação de crédito (aumenta ativo e passivo), arrecadação de crédito já reconhecido, pagamento de obrigação já reconhecida, inscrição em dívida ativa (reclassificação), reclassificação de longo para curto prazo, recebimento antecipado por serviço futuro (ativo e passivo).",
     "Quantitativas (exemplos): VPA: lançamento de impostos (IPTU, ITR), doação sem encargos, geração natural de ativo (semovente), dividendos, juros auferidos, reversão de provisão, passivo que deixa de ser exigível sem sacrifício de recursos. VPD: depreciação, consumo de material, salários por competência, perda por redução ao valor recuperável, perda na alienação, provisão.",
     "Distribuição de recursos aos proprietários reduz diretamente o patrimônio líquido e não é VPD.",
     "Macete: Mexe no patrimônio líquido? Quantitativa. Só troca de lugar? Qualitativa."
    ],
    "peg": "A banca chama de qualitativa a variação que muda o PL (ou o contrário), ou diz que a qualitativa altera o patrimônio líquido.",
    "chaves": [
     "qualitativ",
     "quantitativ",
     "permutativ",
     "aumentativ",
     "diminutiv",
     "patrim[ôo]nio l[íi]quido"
    ]
   },
   {
    "titulo": "Reconhecimento: fato gerador e competência",
    "lei": [
     "VPA e VPD seguem o regime de competência: reconhecem-se na ocorrência do fato gerador, ainda que sem movimentação financeira. Não dependem de entrada ou saída de caixa, nem do ato administrativo, empenho ou liquidação.",
     "VPA: ocorre quando o fato gerador altera o patrimônio (ex.: IPTU em janeiro, com ativo a receber e VPA), com pagamento ou compromisso firme de contribuintes ou terceiros. Receita arrecadada antes do fato gerador gera passivo, não VPA. Há VPA sem receita orçamentária (doações, reavaliações, geração natural).",
     "VPD: ocorre no consumo ou na entrega (fato gerador patrimonial), podendo vir antes, durante ou depois do empenho e da liquidação: 13º e férias por competência (mensal), consumo de material (não a estocagem), serviço prestado (não o empenho nem o pagamento). Se a liquidação é concomitante ao serviço, despesa orçamentária e VPD são simultâneas.",
     "Tributos retidos na fonte geram passivo (obrigação a recolher). Créditos tributários a receber têm ajuste para perdas: VPD com contrapartida em conta retificadora do ativo. Multas e juros de mora compõem VPA quando cabíveis. A VPA diferida é baixada a débito na prestação do serviço, com VPA a crédito.",
     "Macete: Competência: fato gerador, não caixa, não empenho, não pagamento."
    ],
    "peg": "A banca diz que a VPD nasce no pagamento ou só até a liquidação, ou que a receita arrecadada antes do fato gerador já é VPA.",
    "chaves": [
     "fato gerador",
     "compet[êe]ncia",
     "realiza",
     "reconhec",
     "VPA",
     "VPD",
     "IPTU",
     "empenho",
     "liquida"
    ]
   }
  ],
  "fontes": [
   [
    "NBC TSP Estrutura Conceitual (2016): Quadros 1 e 2 e itens do capítulo de mensuração (texto do CFC)",
    "https://portalrestore.cfc.org.br/wp-content/uploads/2016/06/ESTRUTURA-CONCEITUAL-minuta-para-consulta-p%C3%BAblica-Vers%C3%A3o-Limpa.doc"
   ],
   [
    "NBC TSP 38 — Mensuração, de 09/04/2026 (LegisWeb)",
    "https://www.legisweb.com.br/legislacao/?id=494368"
   ]
  ]
 },
 "dvp": {
  "titulo": "Demonstração das Variações Patrimoniais (DVP) e resultado patrimonial",
  "secs": [
   {
    "titulo": "O que a DVP evidencia e o resultado patrimonial",
    "lei": [
     "A DVP evidencia as alterações no patrimônio (qualitativas e quantitativas), resultantes ou independentes da execução orçamentária, e indica o resultado patrimonial do exercício. Não evidencia o saldo patrimonial (é do balanço patrimonial).",
     "Resultado patrimonial = VPA − VPD (confronto das variações aumentativas e diminutivas do período). É superávit se VPA > VPD e déficit se VPA < VPD. Não depende de fluxos financeiros ou orçamentários, nem de variações qualitativas.",
     "O resultado patrimonial apurado integra o saldo patrimonial do próprio exercício no balanço patrimonial. Não é indicador de desempenho no setor público (o foco é a prestação de serviços, não lucro); a DVP tem função semelhante à DRE.",
     "BP e DVP são os instrumentos do aspecto patrimonial. A integração orçamentária e patrimonial ocorre em conjunto de demonstrações (BO, BF, BP, DVP e DFC), não em uma só.",
     "Macete: Quantitativas entram; caixa, empenho, caução e compra de ativo ficam de fora."
    ],
    "peg": "A banca inclui no resultado fatos qualitativos (operação de crédito, caução, compra de imóvel ou veículo, arrecadação) ou usa o valor arrecadado em vez do lançado.",
    "chaves": [
     "resultado patrimonial",
     "super[áa]vit",
     "d[ée]ficit",
     "DVP",
     "DRE",
     "saldo patrimonial"
    ]
   },
   {
    "titulo": "Estrutura: natureza, função e contas",
    "lei": [
     "A DVP usa as contas dos grupos de variações patrimoniais diminutivas (3) e aumentativas (4) do PCASP. As VPD são detalhadas pelo método da natureza (pessoal e encargos, uso de bens e serviços, depreciação, benefícios previdenciários e assistenciais, transferências concedidas…); as aumentativas por natureza da receita (impostos, exploração e venda, transferências…).",
     "Quem classificar a despesa por função (educação, saúde…) continua obrigado a divulgar informação adicional sobre a natureza (depreciação, amortização, pessoal). Despesa com educação é função, não natureza.",
     "VPA financeiras: juros auferidos, descontos obtidos, prêmio de resgate de títulos. VPD financeiras: juros incorridos, descontos concedidos, comissões e correções. Outras VPA: resultado positivo de equivalência patrimonial, dividendos. Reversão de provisão e perda por impairment são itens da própria DVP.",
     "Perdas com alienação, perdas involuntárias e desincorporação de ativos são VPD na DVP. Ganho ou perda na baixa do imobilizado entra no resultado quando o item é desreconhecido. Notas explicativas podem detalhar baixas e provisões mesmo sem valor relevante.",
     "Na DVP consolidada de cada ente, as contas intraorçamentárias são excluídas; a individual as mantém. VPA e VPD não se compensam, salvo exigência ou permissão de norma específica. Atos potenciais (contas de compensação) não integram a DVP."
    ],
    "peg": "A banca diz que a DVP mostra o saldo patrimonial, que dispensa a informação por natureza quando se usa função, ou que o resultado patrimonial mede desempenho.",
    "chaves": [
     "natureza",
     "fun[çc][ãa]o",
     "intraor[çc]ament",
     "consolida",
     "compensa",
     "equival[êe]ncia",
     "PCASP",
     "provis"
    ]
   }
  ],
  "fontes": [
   [
    "NBC TSP Estrutura Conceitual (2016): Quadros 1 e 2 e itens do capítulo de mensuração (texto do CFC)",
    "https://portalrestore.cfc.org.br/wp-content/uploads/2016/06/ESTRUTURA-CONCEITUAL-minuta-para-consulta-p%C3%BAblica-Vers%C3%A3o-Limpa.doc"
   ],
   [
    "NBC TSP 38 — Mensuração, de 09/04/2026 (LegisWeb)",
    "https://www.legisweb.com.br/legislacao/?id=494368"
   ]
  ]
 },
 "regime": {
  "titulo": "Regime contábil e integração orçamentária e patrimonial",
  "secs": [
   {
    "titulo": "Competência, orçamento e fato gerador",
    "lei": [
     "O aspecto patrimonial é reconhecido pelo regime de competência (fato gerador), e os RCPG são elaborados nessa base de acumulação, não por regime de caixa. No aspecto orçamentário, a receita é reconhecida na arrecadação e a despesa no empenho.",
     "Assim, um mesmo fato pode ter efeito patrimonial e orçamentário em momentos diferentes: o serviço prestado em 2025 gera VPD e passivo em 2025, ainda que o empenho seja de 2026. A receita tributária é fato orçamentário que também gera VPA.",
     "Os procedimentos contábeis dividem-se em orçamentários (acompanham a execução de receitas e despesas), patrimoniais (reconhecimento, mensuração e evidenciação) e específicos; os indicadores da LRF são do campo fiscal.",
     "Macete: Patrimonial: competência. Orçamento: arrecadação e empenho."
    ],
    "peg": "A banca diz que o regime de caixa rege os RCPG, ou que a VPD só nasce com o empenho."
   }
  ],
  "fontes": [
   [
    "NBC TSP Estrutura Conceitual (2016): Quadros 1 e 2 e itens do capítulo de mensuração (texto do CFC)",
    "https://portalrestore.cfc.org.br/wp-content/uploads/2016/06/ESTRUTURA-CONCEITUAL-minuta-para-consulta-p%C3%BAblica-Vers%C3%A3o-Limpa.doc"
   ],
   [
    "NBC TSP 38 — Mensuração, de 09/04/2026 (LegisWeb)",
    "https://www.legisweb.com.br/legislacao/?id=494368"
   ]
  ]
 }
};
