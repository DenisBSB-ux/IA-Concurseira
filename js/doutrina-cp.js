/* Doutrina de Contabilidade Pública (edital SEEC): apostila própria pelos assuntos da lista (gerada por tools/gerar_apostila_cp.py a partir de tools/apostila_cp_dados.py).
   Carregado só ao abrir o pop-up (o mapa assunto -> ficha fica em js/teoria.js, bloco CP_BLOCO). */
const DOUTRINA_CP = {
 "1": {
  "titulo": "Conceituação, objeto e campo de aplicação",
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
    "peg": "A banca troca patrimônio público por orçamento, gastos públicos ou dívida pública; ou diz que a contabilidade pública é ciência autônoma."
   },
   {
    "titulo": "Campo de aplicação",
    "lei": [
     "Aplica-se a todas as entidades do setor público: administração direta e indireta (autarquias, fundações públicas, fundos), nos três Poderes e níveis de governo; a adoção é obrigatória, não facultativa.",
     "As empresas estatais dependentes (as que recebem recursos do ente para despesas de pessoal ou custeio) entram no campo de aplicação; as demais empresas estatais não.",
     "OSCIP, organização social e outras entidades privadas que apenas recebem recursos não integram o campo de aplicação.",
     "O perímetro de relatório pode incluir entidades controladas (demonstrações consolidadas), e não apenas a administração direta."
    ],
    "peg": "A banca diz que a adoção é facultativa, que vale só para entes federados ou que todas as estatais entram."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "2": {
  "titulo": "Princípios e normas de contabilidade sob a perspectiva do setor público",
  "secs": [
   {
    "titulo": "Princípios de contabilidade",
    "lei": [
     "Os princípios de contabilidade (Resolução CFC 750/1993, atualizada) são seis: entidade, continuidade, oportunidade, registro pelo valor original, competência e prudência.",
     "Entidade: reconhece o patrimônio como objeto da contabilidade e afirma a autonomia patrimonial: o patrimônio da entidade não se confunde com o de seus agentes ou o de outras entidades. Continuidade: presume a entidade em operação por prazo indeterminado; a extinção é exceção e influi na mensuração dos ativos.",
     "Oportunidade: registro imediato e com a extensão correta, independentemente das causas que originaram a mutação. Registro pelo valor original: os componentes do patrimônio entram pelos valores originais das transações, em moeda nacional; admite atualização posterior por bases de mensuração.",
     "Competência: receitas e despesas entram no período a que se referem, sem relação com recebimento ou pagamento. Prudência: diante de alternativas igualmente válidas, adota o menor valor para o ativo e o maior valor para o passivo, quando a escolha alterar o patrimônio líquido.",
     "Macete: Seis princípios: Entidade, Continuidade, Oportunidade, Valor original, Competência, Prudência."
    ],
    "peg": "A banca troca a continuidade por extinção em curto prazo, ou diz que a competência exige caixa, ou que a prudência permite subestimar o passivo.",
    "chaves": [
     "princ[íi]pio",
     "entidade",
     "continuidade",
     "oportunidade",
     "valor original",
     "compet[êe]ncia",
     "prud[êe]ncia"
    ]
   },
   {
    "titulo": "NBCASP e NBC TSP no setor público",
    "lei": [
     "As NBC T 16 (as NBCASP) e as NBC TSP (alinhadas às IPSAS) são as normas do CFC para a contabilidade aplicada ao setor público; o MCASP (STN) padroniza procedimentos e demonstrações para todos os entes.",
     "A Estrutura Conceitual (NBC TSP EC) fixa objetivos, usuários, características qualitativas, elementos e reconhecimento; as demais NBC TSP tratam de assuntos específicos (receitas, estoques, imobilizado, intangível, provisões, demonstrações).",
     "A convergência às normas internacionais (IPSAS) é feita pelo CFC: cada NBC TSP tem uma norma internacional de referência e as exceções são do contexto brasileiro (orçamento, PCASP)."
    ],
    "peg": "A banca diz que as NBC TSP são facultativas para o ente público, ou que o MCASP é lei.",
    "chaves": [
     "NBC",
     "MCASP",
     "IPSAS",
     "converg"
    ]
   },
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
    "peg": "A banca troca prestação de contas e decisão por lucro, dividendos ou atração de investimentos; ou diz que o desempenho se avalia só por resultado financeiro."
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
    "peg": "A banca atribui a característica errada ao exemplo (ex.: conferência de estoque é relevância; é verificabilidade)."
   },
   {
    "titulo": "Restrições",
    "lei": [
     "As restrições à informação nos RCPG são materialidade, custo-benefício e equilíbrio entre as características qualitativas. Relevância, consistência e continuidade não são restrições.",
     "Materialidade: depende da natureza e das circunstâncias, avaliada com julgamento; não há limite quantitativo uniforme. Distorção é material quando pode influenciar as decisões dos usuários, e não por ter grande valor monetário.",
     "Custo-benefício: ponderar custos de produzir a informação frente ao benefício; a restrição não parte da premissa de que todas as características serão plenamente atendidas.",
     "Macete: Restrições: materialidade, custo-benefício, equilíbrio."
    ],
    "peg": "A banca lista relevância ou consistência entre as restrições, ou fixa um percentual para a materialidade."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "3.1": {
  "titulo": "Patrimônio Público: Ativo",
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
    "peg": "A banca diz que o passivo só nasce com empenho, ou que o ativo exige propriedade legal ou geração de caixa."
   },
   {
    "titulo": "Classificação do ativo",
    "lei": [
     "No balanço patrimonial, o ativo divide-se em circulante (disponível ou realizável até 12 meses da data das demonstrações) e não circulante (realizável a longo prazo, investimentos, imobilizado e intangível).",
     "Pela Lei 4.320/1964 (art. 105), o ativo financeiro compreende os créditos e valores realizáveis independentemente de autorização orçamentária, mais os valores numerários; o ativo permanente compreende bens, créditos e valores cuja mobilização ou alienação dependa de autorização legislativa. No PCASP, o atributo F/P (financeiro ou permanente) acompanha cada conta.",
     "A ordem de apresentação no balanço segue a liquidez decrescente. Classificar em circulante ou não circulante depende do prazo de realização, não do tipo do bem.",
     "Macete: Circulante = até 12 meses; financeiro = sem autorização legislativa; permanente = com autorização."
    ],
    "peg": "A banca troca o prazo de 12 meses por exercício seguinte ou inverte financeiro e permanente.",
    "chaves": [
     "circulante",
     "financeiro",
     "permanente",
     "liquidez",
     "longo prazo"
    ]
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "3.2": {
  "titulo": "Patrimônio Público: Passivo",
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
    "peg": "A banca diz que o passivo só nasce com empenho, ou que o ativo exige propriedade legal ou geração de caixa."
   },
   {
    "titulo": "Classificação do passivo",
    "lei": [
     "O passivo circulante reúne as obrigações exigíveis até 12 meses; o não circulante, as de prazo maior. O patrimônio líquido é o valor residual: ativos − passivos.",
     "Passivo financeiro (Lei 4.320, art. 92, dívida flutuante): restos a pagar (exceto serviço da dívida), serviço da dívida a pagar, depósitos e débitos de tesouraria; passivo permanente (art. 98, dívida fundada): compromissos de exigibilidade superior a 12 meses, contraídos para atender a desequilíbrio orçamentário ou financiar obras e serviços públicos.",
     "As provisões e as obrigações com incerteza de prazo ou valor seguem a NBC TSP 03 (ver itens 7.1 e 7.2). Obrigações por competência (salários a pagar, fornecedores) são passivos mesmo sem empenho.",
     "Macete: Flutuante = curto prazo e flutua; fundada = longo prazo, \"fundou\" um financiamento."
    ],
    "peg": "A banca diz que o passivo só nasce com o empenho, ou troca flutuante por fundada.",
    "chaves": [
     "circulante",
     "flutuante",
     "fundada",
     "financeiro",
     "permanente",
     "longo prazo"
    ]
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "3.3": {
  "titulo": "Patrimônio Público: Saldo Patrimonial",
  "secs": [
   {
    "titulo": "Patrimônio líquido, saldo patrimonial e superávit financeiro",
    "lei": [
     "O saldo patrimonial (Lei 4.320, art. 105) é a diferença entre o ativo e o passivo: o patrimônio líquido. Quando o passivo supera o ativo, há passivo a descoberto (patrimônio líquido negativo).",
     "O resultado patrimonial do exercício (VPA − VPD), apurado na DVP, é transferido para o patrimônio líquido e integra o saldo patrimonial do balanço patrimonial.",
     "Superávit financeiro (Lei 4.320, art. 43, § 2º) = ativo financeiro − passivo financeiro, apurado no balanço patrimonial; é fonte de recursos para a abertura de créditos adicionais, por fonte de recursos.",
     "O PL no PCASP tem: patrimônio social e capital social, adiantamento para futuro aumento de capital, reservas de capital, ajustes de avaliação patrimonial, reservas de lucros, demais reservas, resultados acumulados e ações/cotas em tesouraria.",
     "Macete: Saldo patrimonial = ativo − passivo. Superávit financeiro = ativo financeiro − passivo financeiro."
    ],
    "peg": "A banca troca por ativo permanente − passivo permanente ou diz que o resultado patrimonial é a diferença entre receita e despesa orçamentárias.",
    "chaves": [
     "saldo patrimonial",
     "patrim[ôo]nio l[íi]quido",
     "super[áa]vit financeiro",
     "passivo a descoberto",
     "resultado"
    ]
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "4.1": {
  "titulo": "Variações Patrimoniais: Qualitativas",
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
    "peg": "A banca chama de qualitativa a variação que muda o PL (ou o contrário), ou diz que a qualitativa altera o patrimônio líquido."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "4.2": {
  "titulo": "Variações Patrimoniais: Quantitativas",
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
    "peg": "A banca chama de qualitativa a variação que muda o PL (ou o contrário), ou diz que a qualitativa altera o patrimônio líquido."
   },
   {
    "titulo": "VPA e VPD: aumentativas e diminutivas",
    "lei": [
     "As variações quantitativas alteram o patrimônio líquido: as aumentativas (VPA) o aumentam e as diminutivas (VPD) o reduzem. Podem decorrer da execução orçamentária (ex.: receita tributária arrecadada) ou ser independentes dela (doação recebida, depreciação).",
     "Exemplos de VPA: impostos, taxas, contribuições, exploração de bens, venda de mercadorias e serviços, transferências recebidas, valorização e ganhos com ativos, doações. Exemplos de VPD: pessoal e encargos, uso de bens e serviços, depreciação, amortização e exaustão, juros e encargos, transferências concedidas, perdas com alienação.",
     "A aquisição de bem por empenho, liquidação e pagamento é variação qualitativa (ativo troca ativo) e não é VPD. A depreciação é VPD sem execução orçamentária.",
     "Macete: Mexeu no PL = quantitativa. Só trocou ativo por ativo, ou ativo por passivo = qualitativa."
    ],
    "peg": "A banca classifica a compra de bem ou o empréstimo obtido como VPD/VPA, ou diz que a depreciação é despesa orçamentária.",
    "chaves": [
     "aumentativ",
     "diminutiv",
     "VPA",
     "VPD",
     "depreci",
     "doa[çc]"
    ]
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "4.3": {
  "titulo": "Variações Patrimoniais: Realização da variação patrimonial",
  "secs": [
   {
    "titulo": "Reconhecimento: fato gerador e competência",
    "lei": [
     "VPA e VPD seguem o regime de competência: reconhecem-se na ocorrência do fato gerador, ainda que sem movimentação financeira. Não dependem de entrada ou saída de caixa, nem do ato administrativo, empenho ou liquidação.",
     "VPA: ocorre quando o fato gerador altera o patrimônio (ex.: IPTU em janeiro, com ativo a receber e VPA), com pagamento ou compromisso firme de contribuintes ou terceiros. Receita arrecadada antes do fato gerador gera passivo, não VPA. Há VPA sem receita orçamentária (doações, reavaliações, geração natural).",
     "VPD: ocorre no consumo ou na entrega (fato gerador patrimonial), podendo vir antes, durante ou depois do empenho e da liquidação: 13º e férias por competência (mensal), consumo de material (não a estocagem), serviço prestado (não o empenho nem o pagamento). Se a liquidação é concomitante ao serviço, despesa orçamentária e VPD são simultâneas.",
     "Tributos retidos na fonte geram passivo (obrigação a recolher). Créditos tributários a receber têm ajuste para perdas: VPD com contrapartida em conta retificadora do ativo. Multas e juros de mora compõem VPA quando cabíveis. A VPA diferida é baixada a débito na prestação do serviço, com VPA a crédito.",
     "Macete: Competência: fato gerador, não caixa, não empenho, não pagamento."
    ],
    "peg": "A banca diz que a VPD nasce no pagamento ou só até a liquidação, ou que a receita arrecadada antes do fato gerador já é VPA."
   },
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
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "4.4": {
  "titulo": "Variações Patrimoniais: Resultado patrimonial",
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
    "peg": "A banca inclui no resultado fatos qualitativos (operação de crédito, caução, compra de imóvel ou veículo, arrecadação) ou usa o valor arrecadado em vez do lançado."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "5": {
  "titulo": "Receita e Despesa sob o enfoque patrimonial",
  "secs": [
   {
    "titulo": "Receita e despesa patrimoniais × orçamentárias",
    "lei": [
     "Sob o enfoque patrimonial, a receita é a VPA e a despesa é a VPD, reconhecidas pelo regime de competência (fato gerador). Sob o enfoque orçamentário, a receita é reconhecida na arrecadação (Lei 4.320, art. 35) e a despesa no empenho.",
     "Há receita orçamentária que não é VPA (operação de crédito: ingresso de caixa com passivo; alienação de bem: troca de ativo; amortização de empréstimo concedido). E há VPA sem receita orçamentária (doações de bens, valorização do ativo, reversão de provisão).",
     "Há despesa orçamentária que não é VPD (aquisição de bem permanente, amortização da dívida, concessão de empréstimos) e VPD sem despesa orçamentária (depreciação, perdas, provisões).",
     "O crédito tributário lançado gera VPA e ativo no momento do fato gerador; a arrecadação gera a receita orçamentária e a baixa do crédito, sem nova VPA.",
     "Macete: Orçamento: arrecadação e empenho. Patrimônio: fato gerador."
    ],
    "peg": "A banca diz que toda receita orçamentária é VPA, ou que toda despesa orçamentária é VPD."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "6.1": {
  "titulo": "Mensuração de ativos: Ativo Imobilizado",
  "secs": [
   {
    "titulo": "Reconhecimento e mensuração inicial (NBC TSP 07)",
    "lei": [
     "Ativo imobilizado: item tangível mantido para uso na produção ou fornecimento de bens e serviços, para aluguel a terceiros ou fins administrativos, que se espera utilizar por mais de um período. Inclui bens de uso comum do povo (infraestrutura) quando atendem ao reconhecimento.",
     "Reconhecimento: é provável que benefícios econômicos ou potencial de serviços fluam para a entidade e o custo ou valor justo pode ser mensurado com confiabilidade. Mensuração inicial pelo custo: preço de compra, impostos de importação e não recuperáveis, menos descontos, mais custos diretamente atribuíveis para colocar o ativo em condição de uso.",
     "O ativo recebido sem contraprestação (doação, transferência) é mensurado pelo valor justo na data de aquisição. Gastos posteriores são capitalizados se ampliam a vida útil, capacidade ou qualidade; a manutenção é despesa (VPD) do período.",
     "Baixa: na alienação ou quando não se esperam mais benefícios ou potencial de serviços; o ganho ou perda é a diferença entre o valor líquido da alienação e o valor contábil, no resultado.",
     "Macete: Custo inicial: preço + gastos para deixar pronto. Manutenção = despesa; ampliação = capitaliza."
    ],
    "peg": "A banca manda capitalizar a manutenção ou mensurar a doação pelo custo histórico (a regra é o valor justo)."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "6.2": {
  "titulo": "Mensuração de ativos: Ativo Intangível",
  "secs": [
   {
    "titulo": "Conceito, reconhecimento e amortização (NBC TSP 08)",
    "lei": [
     "Intangível: ativo não monetário, identificável e sem substância física. É identificável quando separável (pode ser vendido, transferido, licenciado) ou decorre de direitos legais ou contratuais. Ex.: softwares, licenças, direitos de uso, marcas e patentes adquiridas.",
     "Reconhece-se se for provável o fluxo de benefícios econômicos ou potencial de serviços e o custo puder ser mensurado com confiabilidade. Mensuração inicial pelo custo. Ágio e itens gerados internamente (marcas, listas de clientes, títulos de publicações) não são reconhecidos.",
     "Pesquisa vira despesa no período; desenvolvimento pode ser reconhecido como ativo se atendidos todos os requisitos (viabilidade técnica, intenção e capacidade de concluir e usar, mensuração confiável dos gastos).",
     "Vida útil definida: amortiza-se de forma sistemática (método linear se não houver outro melhor) e, em regra, com valor residual zero. Vida útil indefinida: não se amortiza; testa-se a recuperabilidade anualmente e sempre que houver indicativo de perda.",
     "Macete: Software e licença = intangível. Pesquisa = despesa. Vida útil indefinida: sem amortização, com teste."
    ],
    "peg": "A banca diz que o ágio gerado internamente é ativo, ou que a pesquisa é capitalizada, ou que o intangível de vida indefinida é amortizado."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "6.3": {
  "titulo": "Mensuração de ativos: Reavaliação e redução ao valor recuperável",
  "secs": [
   {
    "titulo": "Reavaliação",
    "lei": [
     "No modelo de reavaliação, o ativo é mantido pelo valor justo na data da reavaliação, menos depreciação e perdas acumuladas. As reavaliações devem ser regulares e abranger toda a classe de ativos.",
     "O aumento vai para o patrimônio líquido (ajuste de avaliação patrimonial / superávit de reavaliação), exceto se reverter decréscimo reconhecido antes no resultado. O decréscimo vai ao resultado, exceto se houver saldo de reavaliação do mesmo ativo, que absorve primeiro.",
     "Reavaliação não é depreciação: a depreciação continua sobre o valor reavaliado, pela vida útil remanescente.",
     "Macete: Reavaliação sobe → PL (ajuste). Reavaliação cai → resultado (VPD), salvo saldo de reavaliação."
    ],
    "peg": "A banca manda levar o aumento direto ao resultado, ou reavaliar só um item de uma classe.",
    "chaves": [
     "reavalia",
     "valor justo",
     "ajuste de avalia"
    ]
   },
   {
    "titulo": "Redução ao valor recuperável (impairment)",
    "lei": [
     "Há perda por redução ao valor recuperável quando o valor contábil excede o valor recuperável. A entidade avalia, em cada data de balanço, se há indício de perda; no intangível de vida indefinida o teste é anual.",
     "Ativo gerador de caixa: valor recuperável = maior entre o valor justo líquido de despesas de venda e o valor em uso. Ativo não gerador de caixa (o típico do setor público, mantido pelo potencial de serviços): o valor de serviço recuperável segue a mesma lógica, com o valor em uso do serviço (custo de reposição depreciado, de reabilitação ou unidades de serviço).",
     "A perda é reconhecida no resultado (VPD) ou reduz o saldo de reavaliação. A reversão é admitida (exceto de ágio), limitada ao valor que o ativo teria sem a perda; depois da perda, a depreciação futura é recalculada sobre o novo valor."
    ],
    "peg": "A banca diz que o valor recuperável é o menor entre valor justo e valor em uso (é o maior), ou que a perda não admite reversão.",
    "chaves": [
     "recuper",
     "impairment",
     "valor em uso",
     "perda"
    ]
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "6.4": {
  "titulo": "Mensuração de ativos: Depreciação, amortização e exaustão",
  "secs": [
   {
    "titulo": "Depreciação, amortização e exaustão",
    "lei": [
     "Depreciação: alocação sistemática do valor depreciável (custo − valor residual) ao longo da vida útil do ativo imobilizado tangível. Amortização: o mesmo para o intangível de vida definida. Exaustão: redução de recursos naturais esgotáveis (minerais, florestais).",
     "A depreciação começa quando o ativo está disponível para uso (local e condição) e cessa na baixa ou na classificação como mantido para venda. Continua com o ativo ocioso; terrenos não se depreciam (vida ilimitada), mas as construções sobre eles sim.",
     "Métodos: linear (cotas constantes), saldos decrescentes e unidades produzidas; o método reflete o padrão de consumo do potencial de serviços. Vida útil, valor residual e método são revistos ao menos ao fim de cada exercício; mudança é mudança de estimativa, tratada prospectivamente.",
     "A depreciação é VPD (sem despesa orçamentária) e a depreciação acumulada é conta redutora do ativo. Se o ativo é usado na produção de outros bens, a depreciação integra o custo deles.",
     "Macete: Depreciação: imobilizado. Amortização: intangível. Exaustão: recursos naturais. Terreno não deprecia."
    ],
    "peg": "A banca manda depreciar terrenos, suspender a depreciação do ativo ocioso, ou trata a revisão da vida útil como erro retroativo."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "7.1": {
  "titulo": "Mensuração de passivos: Provisões",
  "secs": [
   {
    "titulo": "Provisões (NBC TSP 03)",
    "lei": [
     "Provisão é o passivo de prazo ou valor incertos. Reconhece-se quando: (a) há obrigação presente (legal ou não formalizada) resultante de evento passado; (b) é provável a saída de recursos (mais provável que improvável); (c) o valor pode ser estimado com confiabilidade. Faltando qualquer condição, não se reconhece.",
     "Mensuração: a melhor estimativa do gasto necessário para liquidar a obrigação na data das demonstrações; se o efeito for material, usa-se o valor presente, e a atualização do desconto é despesa financeira. A provisão é revista a cada data de balanço e revertida se a saída deixar de ser provável.",
     "Não se provisionam perdas operacionais futuras. Exemplos: ações judiciais prováveis, férias e 13º a pagar (apropriação por competência), garantias, reestruturação (com plano formal e expectativa válida).",
     "Provisão × passivo por competência: o passivo por competência (fornecedor, salário a pagar) tem prazo e valor certos; a provisão tem incerteza.",
     "Macete: Provisão = obrigação presente + provável + estimável."
    ],
    "peg": "A banca troca provável por possível, ou aceita provisionar perda operacional futura."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "7.2": {
  "titulo": "Mensuração de passivos: Passivos Contingentes",
  "secs": [
   {
    "titulo": "Passivos e ativos contingentes (NBC TSP 03)",
    "lei": [
     "Passivo contingente: (a) obrigação possível, cuja existência será confirmada por evento futuro incerto fora do controle da entidade; ou (b) obrigação presente não reconhecida porque a saída não é provável ou o valor não é mensurável com confiabilidade.",
     "O passivo contingente não é reconhecido no balanço; é divulgado em nota explicativa, salvo se a saída for remota. Se a probabilidade mudar para provável, reconhece-se a provisão.",
     "Ativo contingente: possível ativo cuja existência depende de evento incerto; nunca é reconhecido (evitar receita que pode não se realizar). Divulga-se quando a entrada de benefícios é provável. Se a realização é praticamente certa, o ativo não é contingente e se reconhece.",
     "Macete: Provável: balanço. Possível: nota. Remota: nada."
    ],
    "peg": "A banca manda provisionar o possível ou divulgar o remoto, ou reconhecer o ativo contingente provável."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "8": {
  "titulo": "Tratamento contábil aplicável aos impostos e contribuições",
  "secs": [
   {
    "titulo": "Conceito e reconhecimento (NBC TSP 01)",
    "lei": [
     "Tributos (CF e CTN): impostos, taxas e contribuições de melhoria; há ainda as contribuições sociais e empréstimos compulsórios. Imposto é o tributo cujo fato gerador independe de atividade estatal específica relativa ao contribuinte (CTN, art. 16). Taxa: serviço público específico e divisível ou poder de polícia. Contribuição de melhoria: valorização de imóvel por obra pública.",
     "Impostos e contribuições são transações sem contraprestação (NBC TSP 01): o contribuinte não recebe valor equivalente. O ativo (crédito tributário) e a receita (VPA) são reconhecidos na ocorrência do fato gerador, desde que haja controle, provável fluxo de recursos e mensuração confiável; a arrecadação não é o marco do reconhecimento patrimonial.",
     "Sob a ótica orçamentária, a receita é reconhecida na arrecadação (Lei 4.320, art. 35). A arrecadação de crédito já lançado baixa o crédito, sem nova VPA.",
     "Dívida ativa tributária: créditos não pagos no vencimento e inscritos; o crédito a receber é reclassificado para dívida ativa, com ajuste para perdas estimadas (redutora do ativo). Restituições, renúncia e compensações reduzem a receita ou o crédito; a renúncia é tratada à parte, com ênfase na LRF.",
     "Macete: Tributo: fato gerador = ativo e VPA; arrecadação = receita orçamentária."
    ],
    "peg": "A banca diz que o imposto só se reconhece na arrecadação, que o crédito lançado é passivo, ou troca imposto por taxa no conceito."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "9.1": {
  "titulo": "Sistema de custos: Classificação e nomenclatura de custos",
  "secs": [
   {
    "titulo": "Classificação e métodos de custeio (NBC TSP 34)",
    "lei": [
     "Custo direto é identificado e apropriado direta e objetivamente ao objeto de custo; indireto não pode ser assim apropriado e é alocado por direcionadores de custos ou, em última instância, por bases de rateio razoáveis e consistentes. Custo fixo não varia na proporção do volume, mantendo-se constante em intervalo relevante; variável oscila de forma proporcional ao volume.",
     "Métodos de custeio (NBC TSP 34): direto, variável, por absorção parcial e por absorção integral (pleno). O ABC é técnica de rastreamento dos indiretos, usada para operacionalizar a absorção parcial ou integral; a norma o encoraja, mas não obriga. Em estágios iniciais recomenda-se o custeio direto.",
     "Sistemas de acumulação: por ordem de serviço ou produção (especificações predeterminadas, duração limitada; obras e projetos) e contínua (demandas continuadas, período a período).",
     "Custos finalísticos (atividades ligadas à missão institucional) × custos de suporte (apoiam as atividades finalísticas). Custo controlável: o gestor influencia o consumo; não controlável: não pode ser atribuído a um gestor do nível.",
     "Macete: Quatro métodos: direto, variável, absorção parcial e absorção integral (pleno). ABC é técnica."
    ],
    "peg": "A banca lista ABC, custo-meta ou custo-padrão como \"métodos principais\", ou diz que o ABC é obrigatório.",
    "atu": {
     "d": "2026-12-07",
     "m": "NBC TSP 34 (vigente desde 1/1/2024) substituiu a NBC T 16.11"
    }
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "9.2": {
  "titulo": "Sistema de custos: Aspectos legais",
  "secs": [
   {
    "titulo": "Base legal do sistema de custos",
    "lei": [
     "A Lei de Responsabilidade Fiscal (art. 50, § 3º) manda a administração pública manter sistema de custos que permita a avaliação e o acompanhamento da gestão orçamentária, financeira e patrimonial. A LDO (LRF, art. 4º, I, \"e\") traz normas de controle de custos e avaliação de resultados dos programas financiados com o orçamento.",
     "O Decreto-Lei 200/1967 (art. 79) determina que a contabilidade apure custos dos serviços, de modo a evidenciar os resultados da gestão. A Lei 4.320/1964 organiza a contabilidade para permitir a determinação dos custos dos serviços industriais (art. 85) e exige contabilidade especial para os serviços públicos industriais (art. 99).",
     "A NBC TSP 34 – Custos no Setor Público (aprovada em 18/11/2021; aplicável a partir de 1º/1/2024) revogou a NBC T 16.11 (SICSP): trata o sistema de custos como instrumento de governança pública e de uso gerencial."
    ],
    "peg": "A banca diz que a custos é exigência só do setor privado, ou que a LRF dispensa a LDO de tratar custos.",
    "atu": {
     "d": "2026-12-07",
     "m": "NBC TSP 34 revogou a NBC T 16.11"
    }
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "9.3": {
  "titulo": "Sistema de custos: Ambiente da informação de custos",
  "secs": [
   {
    "titulo": "Sistema de custos, modelo e sistema de informação (NBC TSP 34)",
    "lei": [
     "O sistema de custos compreende o modelo de gerenciamento de custos, o sistema de informação de custos e a definição de funções e responsabilidades organizacionais, como instrumento de governança pública. O modelo reúne diretrizes, escopo, objetos de custo, sistema de acumulação, método de custeio e bases de mensuração.",
     "Cada entidade deve identificar, acumular e relatar os custos dos objetos em base regular, por meio de sistema de custos. O custo do período é apurado pelo regime de competência, independentemente da execução orçamentária (o que determina o custo é o momento do consumo).",
     "Objetos de custo são finais (bens e serviços entregues à sociedade) ou intermediários. A alta administração define os centros de responsabilidade, tendo como fator predominante a estrutura organizacional. O direcionador de custo estabelece causa e efeito na alocação dos indiretos.",
     "O sistema de informação deve integrar bases de dados (folha, patrimônio), podendo usar planilhas, desde que haja conformidade e rastreabilidade; o porte da entidade não justifica ausência de modelo de custos. A geração da informação é atribuição do profissional da contabilidade.",
     "Macete: Sistema de custos = modelo + sistema de informação + funções e responsabilidades. Custo se apura por competência, no momento do consumo."
    ],
    "peg": "A banca diz que o custo segue a execução orçamentária (empenho), que o porte dispensa o sistema ou que o ABC é obrigatório.",
    "atu": {
     "d": "2026-12-07",
     "m": "NBC TSP 34 substituiu a NBC T 16.11"
    }
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "9.4": {
  "titulo": "Sistema de custos: Características da informação de custos",
  "secs": [
   {
    "titulo": "Características qualitativas e evidenciação (NBC TSP 34)",
    "lei": [
     "As características qualitativas da informação de custos são as da Estrutura Conceitual: relevância, representação fidedigna, compreensibilidade, tempestividade, comparabilidade e verificabilidade. As restrições são materialidade, custo-benefício e equilíbrio entre as características.",
     "Comparabilidade: exige uso consistente do mesmo modelo de gerenciamento de custos no tempo e entre entidades; o método de custeio, uma vez adotado, é usado de forma consistente, e mudanças têm de ser documentadas e explicadas. A informação deve ser rastreável até a fonte; refinamentos desnecessários devem ser evitados.",
     "Divulgação: recomenda-se relatório de custos em base regular, com periodicidade mínima anual. Os relatórios vêm acompanhados de notas explicativas sobre o modelo (objetos, método de custeio, bases de mensuração), fatores de desempenho e predições; também sobre uso de base não contábil, mudanças de critérios e seus impactos.",
     "Perdas (redução a valor recuperável, indenizações, catástrofes) não são atribuídas aos objetos de custo. A alocação de indiretos deve ser dispensada quando for arbitrária."
    ],
    "peg": "A banca troca representação fidedigna por \"confiabilidade\", inclui atributos da norma revogada (valor social, granularidade) ou diz que o relatório de custos é trimestral obrigatório.",
    "atu": {
     "d": "2026-12-07",
     "m": "NBC TSP 34 substituiu os atributos da NBC T 16.11"
    }
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "9.5": {
  "titulo": "Sistema de custos: Terminologia de custos",
  "secs": [
   {
    "titulo": "Terminologia (NBC TSP 34)",
    "lei": [
     "Gasto: dispêndio de um ativo ou criação de um passivo, estando ou não relacionado à obtenção de bem ou serviço. Desembolso: o pagamento resultante do gasto. Investimento: bens ou direitos reconhecidos no ativo pelos benefícios futuros esperados. Custo: consumo ou utilização de recursos para a geração de bens ou serviços.",
     "Perda: consumo ou utilização de recursos de forma anormal e imprevisível, que não contribui para a geração de bens e serviços. Recursos: insumos à disposição da entidade (força de trabalho, serviços de terceiros, materiais, equipamentos). Valor público: produtos e resultados gerados pelas atividades da entidade que atendem ao interesse público.",
     "Apropriação (custos diretos) ou alocação (indiretos): reconhecimento do consumo de recursos por objeto de custo. Base regular: critérios uniformes, de forma contínua, comparável e consistente. Centro de responsabilidade: unidade que conduz atividades e entrega bens ou serviços, cujos gestores prestam contas à alta administração.",
     "Recursos consumidos sem desembolso (doações, servidores ou prédios cedidos) são atribuídos ao objeto de custo.",
     "Macete: Perda: anormal e imprevisível. Custo = consumo de recursos; gasto = dispêndio de ativo ou criação de passivo."
    ],
    "peg": "A banca diz que o recurso cedido (prédio cedido) não gera custo, ou define perda como gasto voluntário.",
    "atu": {
     "d": "2026-12-07",
     "m": "NBC TSP 34 substituiu a NBC T 16.11"
    }
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "10": {
  "titulo": "Plano de contas aplicado ao setor público (PCASP)",
  "secs": [
   {
    "titulo": "Estrutura e classes do PCASP",
    "lei": [
     "O PCASP é o plano de contas padronizado, aplicável a todos os entes (União, estados, DF e municípios) e a todos os Poderes, com a mesma estrutura de contas para consolidação nacional; cada ente detalha seus níveis inferiores.",
     "Tem oito classes: 1 Ativo; 2 Passivo e Patrimônio Líquido; 3 Variações Patrimoniais Diminutivas; 4 Variações Patrimoniais Aumentativas; 5 Controles da Aprovação do Planejamento e Orçamento; 6 Controles da Execução do Planejamento e Orçamento; 7 Controles Devedores; 8 Controles Credores.",
     "As classes 1 a 4 formam a informação patrimonial; 5 e 6, a orçamentária; 7 e 8, o controle (atos potenciais, que não alteram o patrimônio). Cada conta tem natureza do saldo (devedora ou credora) e atributo F/P quando aplicável.",
     "A estrutura vai de classe, grupo, subgrupo, título, subtítulo, item até subitem; o PCASP não substitui o orçamento: a natureza da receita e da despesa segue a classificação orçamentária, que tem contas próprias nas classes 5 e 6.",
     "Macete: 1 e 2 = balanço; 3 e 4 = DVP; 5 e 6 = orçamento; 7 e 8 = controles."
    ],
    "peg": "A banca troca a posição das classes (ex.: VPA na classe 3) ou diz que o PCASP é facultativo ou só da União."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "11.1": {
  "titulo": "Demonstrações contábeis: Balanço Orçamentário",
  "secs": [
   {
    "titulo": "Balanço Orçamentário (BO)",
    "lei": [
     "Lei 4.320 (art. 102): demonstra as receitas e despesas previstas em confronto com as realizadas. É o demonstrativo do aspecto orçamentário.",
     "Receitas: previsão inicial, previsão atualizada, receita realizada (arrecadada) e saldo (a realizar ou excesso). Despesas: dotação inicial, dotação atualizada (com os créditos adicionais), despesas empenhadas, liquidadas e pagas e saldo da dotação. Receitas por categoria econômica e origem; despesas por categoria econômica e grupo de natureza.",
     "O resultado orçamentário é receita realizada − despesa empenhada: superávit se positivo, déficit se negativo. O BO traz ainda o quadro de restos a pagar (processados e não processados).",
     "O BO é o único em que a execução do orçamento aparece com a previsão ao lado da realização; não evidencia o patrimônio nem o fluxo de caixa.",
     "Macete: BO: previsto × realizado. Resultado = receita realizada − despesa empenhada."
    ],
    "peg": "A banca usa a despesa paga (ou liquidada) no resultado orçamentário, ou diz que o BO mostra o saldo de caixa."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "11.2": {
  "titulo": "Demonstrações contábeis: Balanço Financeiro",
  "secs": [
   {
    "titulo": "Balanço Financeiro (BF)",
    "lei": [
     "Lei 4.320 (art. 103): demonstra a receita e a despesa orçamentárias, os recebimentos e pagamentos extraorçamentários, conjugados com os saldos de caixa do exercício anterior e os que passam ao seguinte.",
     "Ingressos: receita orçamentária, transferências financeiras recebidas, recebimentos extraorçamentários (inclui a inscrição de restos a pagar, depósitos, retenções) e saldo em espécie do exercício anterior. Dispêndios: despesa orçamentária, transferências financeiras concedidas, pagamentos extraorçamentários (inclui o pagamento de restos a pagar) e saldo em espécie para o exercício seguinte. Total de ingressos = total de dispêndios.",
     "No BF, a despesa orçamentária é a executada (empenhada); os restos a pagar inscritos entram como recebimento extraorçamentário (já que não foram pagos) e seu pagamento depois é dispêndio extraorçamentário.",
     "O BF mostra o aspecto financeiro (caixa). Não substitui a DFC, que classifica os fluxos em operacionais, de investimento e de financiamento.",
     "Macete: BF: orçamentário + extraorçamentário + saldo anterior = saldo seguinte. Ingresso = dispêndio."
    ],
    "peg": "A banca diz que o BF não traz recebimentos extraorçamentários, ou que a inscrição em restos a pagar é dispêndio."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "11.3": {
  "titulo": "Demonstrações contábeis: Demonstração das Variações Patrimoniais",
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
    "peg": "A banca inclui no resultado fatos qualitativos (operação de crédito, caução, compra de imóvel ou veículo, arrecadação) ou usa o valor arrecadado em vez do lançado."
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
    "peg": "A banca diz que a DVP mostra o saldo patrimonial, que dispensa a informação por natureza quando se usa função, ou que o resultado patrimonial mede desempenho."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "11.4": {
  "titulo": "Demonstrações contábeis: Balanço Patrimonial",
  "secs": [
   {
    "titulo": "Balanço Patrimonial (BP)",
    "lei": [
     "Lei 4.320 (art. 105): demonstra o ativo financeiro e permanente, o passivo financeiro e permanente, o saldo patrimonial e as contas de compensação. É o demonstrativo do aspecto patrimonial em data certa (posição).",
     "O quadro principal apresenta ativo (circulante e não circulante), passivo (circulante e não circulante) e patrimônio líquido, com o critério dos 12 meses. O quadro dos ativos e passivos financeiros e permanentes traz o superávit ou déficit financeiro (ativo financeiro − passivo financeiro), e o quadro das contas de compensação, os atos potenciais.",
     "O superávit financeiro apurado no balanço do exercício anterior é fonte para créditos adicionais (Lei 4.320, art. 43, § 1º, I).",
     "O patrimônio líquido equivale a ativo − passivo; o resultado do exercício vem da DVP. As contas de compensação (atos potenciais) não integram o patrimônio.",
     "Macete: BP = foto do patrimônio. Quadro do superávit financeiro: ativo financeiro − passivo financeiro."
    ],
    "peg": "A banca diz que o BP mostra o fluxo do período, ou usa ativo permanente no cálculo do superávit financeiro."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "11.5": {
  "titulo": "Demonstrações contábeis: Demonstração dos Fluxos de Caixa",
  "secs": [
   {
    "titulo": "DFC (NBC TSP 12)",
    "lei": [
     "A DFC evidencia as alterações no caixa e equivalentes de caixa, no período, por três fluxos: operacionais, de investimento e de financiamento. O MCASP (11ª ed.) manda elaborar a DFC pelo método direto (ingressos e pagamentos brutos), obrigatório para todos os entes; a NBC TSP 12 admite direto ou indireto.",
     "Operacionais: atividades que determinam o resultado (receitas, transferências, pessoal, custeio, juros). Investimento: aquisição e alienação de ativos não circulantes (imobilizado, investimentos). Financiamento: captação e amortização de empréstimos e financiamentos, com impacto no passivo e no PL.",
     "Equivalentes de caixa: investimentos de curto prazo, alta liquidez, prontamente conversíveis em valor conhecido e com insignificante risco de mudança de valor. O saldo de caixa e equivalentes inicial mais a variação do período iguala o saldo final.",
     "Não envolvem caixa (e ficam de fora): depreciação, doação de bens, provisões, reavaliação. Aquisição de ativo por financiamento direto do fornecedor é transação sem fluxo.",
     "Macete: DFC: operacional, investimento, financiamento. Método direto no setor público."
    ],
    "peg": "A banca inclui depreciação ou doação como fluxo, ou diz que o método do MCASP é o indireto.",
    "atu": {
     "d": "2026-12-07",
     "m": "MCASP 11ª ed.: método direto; NBC TSP 12 admite direto ou indireto"
    }
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "11.6": {
  "titulo": "Demonstrações contábeis: Demonstração das Mutações do Patrimônio Líquido",
  "secs": [
   {
    "titulo": "DMPL",
    "lei": [
     "A DMPL evidencia a movimentação das contas do patrimônio líquido no período: saldo inicial, ajustes, resultado do período, aumentos e reduções, saldo final, em colunas (patrimônio ou capital social, reservas, ajustes de avaliação, resultados acumulados etc.).",
     "Ela conecta a DVP (resultado do período) ao BP (saldo do PL) e mostra ajustes de exercícios anteriores e mudanças de políticas contábeis.",
     "No MCASP, a DMPL é obrigatória para as empresas estatais dependentes constituídas sob a forma de sociedades anônimas e facultativa para os demais órgãos e entidades dos entes da Federação."
    ],
    "peg": "A banca diz que a DMPL evidencia o fluxo de caixa ou o resultado orçamentário.",
    "atu": {
     "d": "2026-12-07",
     "m": "MCASP: obrigatória só para estatais dependentes S.A.; facultativa aos demais"
    }
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "11.7": {
  "titulo": "Demonstrações contábeis: Notas explicativas",
  "secs": [
   {
    "titulo": "Reconhecimento e incerteza de mensuração",
    "lei": [
     "Reconhece-se o item se atender à definição de elemento e permitir mensuração relevante e fidedigna, observadas as restrições. Se a mensuração não satisfaz as características qualitativas, o recurso não é reconhecido.",
     "A incerteza não impede, por si, o reconhecimento: estimativas são parte essencial da contabilidade por competência e usam a melhor informação disponível (dados apropriados, sem exigir laudo prévio). Nota explicativa não supre a falha de reconhecimento de item que satisfaz a definição de elemento.",
     "Reconhecimento (inclusão do item nas demonstrações) não é o mesmo que mensuração (atribuir valor monetário ao item)."
    ],
    "peg": "A banca diz que qualquer incerteza impede o reconhecimento, ou que a nota explicativa corrige o item não reconhecido."
   },
   {
    "titulo": "Notas explicativas às demonstrações",
    "lei": [
     "As notas explicativas são parte integrante das demonstrações contábeis: informam a base de elaboração, as políticas contábeis, a informação exigida por norma e informação adicional relevante, em ordem sistemática e com referência cruzada aos itens das demonstrações.",
     "Divulgam, entre outros: passivos e ativos contingentes, partes relacionadas, bases de mensuração, julgamentos e estimativas relevantes, informação orçamentária e os restos a pagar.",
     "A nota não corrige reconhecimento ou mensuração inadequados: item que atende ao reconhecimento deve estar nas demonstrações, não só na nota.",
     "Macete: Nota explica; não conserta o que o balanço deixou de reconhecer."
    ],
    "peg": "A banca diz que a nota supre a falta de reconhecimento, ou que ela é facultativa.",
    "chaves": [
     "nota",
     "divulga",
     "pol[íi]tica"
    ]
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "11.8": {
  "titulo": "Demonstrações contábeis: Consolidação",
  "secs": [
   {
    "titulo": "Consolidação das demonstrações",
    "lei": [
     "Demonstrações consolidadas apresentam o conjunto de entidades (controladora e controladas) como se fossem uma só: somam-se os saldos e excluem-se os saldos e as transações entre as entidades do conjunto (intragovernamentais), para não duplicar ativos, passivos, receitas e despesas.",
     "A LRF (art. 50, III) exige que as demonstrações compreendam, isolada e conjuntamente, as operações de cada órgão, fundo ou entidade da administração direta, autárquica e fundacional, inclusive empresa estatal dependente; a consolidação abrange os três Poderes e o Ministério Público.",
     "A consolidação exige uniformidade (mesmo plano de contas, as mesmas políticas, mesma data-base) e reciprocidade: o saldo de uma entidade tem de bater com o da contraparte. As transferências financeiras entre unidades do mesmo ente são eliminadas.",
     "Na DVP consolidada, as contas intraorçamentárias são excluídas; VPA e VPD não se compensam, salvo norma que exija ou permita."
    ],
    "peg": "A banca diz que a consolidação soma tudo (sem excluir transações internas), ou que só envolve o Poder Executivo."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "12": {
  "titulo": "Transações no setor público",
  "secs": [
   {
    "titulo": "Transações com e sem contraprestação (NBC TSP 01 e 02)",
    "lei": [
     "Sem contraprestação: a entidade recebe valor sem entregar valor aproximadamente igual, ou entrega valor sem receber valor aproximadamente igual. São impostos, transferências, doações, multas e penalidades, perdão de dívida. Com contraprestação: troca de valores aproximadamente iguais (venda de bens, prestação de serviços, juros, royalties, dividendos).",
     "Reconhecimento sem contraprestação: o ativo quando a entidade controla o recurso, é provável o fluxo de benefícios ou potencial de serviços e o valor é mensurável; a receita na medida em que não há passivo. A transferência com condição gera passivo até o cumprimento da condição; a restrição (uso) não gera passivo.",
     "Reconhecimento com contraprestação: prestação de serviços conforme o estágio de execução na data das demonstrações; venda de bens quando riscos e benefícios significativos são transferidos e a entidade não retém controle efetivo. É pelo regime de competência, não de caixa.",
     "Doação de bem é mensurada pelo valor justo; perdão de dívida e multas são sem contraprestação.",
     "Macete: Imposto: sem contraprestação. Venda e serviço: com contraprestação."
    ],
    "peg": "A banca diz que imposto é transação com contraprestação, ou aplica o regime de caixa à venda de serviços."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "13.1": {
  "titulo": "Receita e Despesa pública: conceito, etapas, estágios e categorias econômicas",
  "secs": [
   {
    "titulo": "Receita pública",
    "lei": [
     "Receita orçamentária (Lei 4.320): correntes (tributária, de contribuições, patrimonial, agropecuária, industrial, de serviços, transferências correntes e outras) e de capital (operações de crédito, alienação de bens, amortização de empréstimos concedidos, transferências de capital e outras). Receitas intraorçamentárias são entre órgãos do mesmo ente.",
     "Estágios da receita: previsão, lançamento, arrecadação e recolhimento (Lei 4.320). O lançamento é o ato que identifica o contribuinte e o valor; a arrecadação, o pagamento ao agente; o recolhimento, a entrada nos cofres do Tesouro. A receita é reconhecida no orçamento pela arrecadação (art. 35, I).",
     "Ingressos extraorçamentários (depósitos, cauções, retenções) não são receita: entram e saem sem integrar o orçamento.",
     "Macete: Receita: previsão, lançamento, arrecadação, recolhimento."
    ],
    "peg": "A banca diz que o lançamento já é receita orçamentária ou que o depósito caução é receita.",
    "chaves": [
     "receita",
     "arrecada",
     "lan[çc]amento",
     "recolhimento",
     "tribut"
    ]
   },
   {
    "titulo": "Despesa pública",
    "lei": [
     "Categorias econômicas: despesas correntes (custeio: pessoal, juros, outras despesas correntes) e de capital (investimentos, inversões financeiras, amortização). Grupos de natureza: 1 pessoal e encargos sociais; 2 juros e encargos da dívida; 3 outras despesas correntes; 4 investimentos; 5 inversões financeiras; 6 amortização da dívida.",
     "Estágios: empenho (Lei 4.320, art. 58: ato que cria a obrigação de pagamento pendente ou não de implemento de condição), liquidação (art. 63: verificação do direito adquirido pelo credor, com base nos títulos e documentos) e pagamento (art. 64). O empenho pode ser ordinário, estimativo ou global (art. 60).",
     "Restos a pagar (art. 36): despesas empenhadas e não pagas até 31 de dezembro; processados (já liquidados) e não processados (não liquidados). A despesa pertence ao exercício em que foi empenhada (art. 35, II).",
     "Macete: Empenho, liquidação, pagamento. Restos a pagar: empenhada e não paga em 31/12."
    ],
    "peg": "A banca diz que a despesa se reconhece no pagamento ou que o empenho cria direito adquirido.",
    "chaves": [
     "despesa",
     "empenho",
     "liquida",
     "pagamento",
     "restos a pagar"
    ]
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "14": {
  "titulo": "Execução orçamentária e financeira",
  "secs": [
   {
    "titulo": "Programação e execução",
    "lei": [
     "A LRF (art. 8º) manda estabelecer a programação financeira e o cronograma de execução mensal de desembolso até 30 dias após a publicação dos orçamentos. Se a realização da receita não comportar o cumprimento das metas, aplica-se a limitação de empenho e movimentação financeira (LRF, art. 9º).",
     "Créditos adicionais (Lei 4.320, art. 41): suplementares (reforço de dotação), especiais (despesas sem dotação específica) e extraordinários (despesas urgentes e imprevisíveis, como guerra, comoção interna ou calamidade). Suplementares e especiais dependem de autorização legislativa; os extraordinários são abertos por decreto ou medida provisória (CF, art. 167, § 3º). Todos exigem recursos indicados.",
     "Fontes para créditos adicionais (art. 43): superávit financeiro do exercício anterior, excesso de arrecadação, anulação de dotações e operações de crédito autorizadas. A abertura é por decreto do Executivo, nos termos da autorização.",
     "Descentralização de créditos e recursos: o repasse de recursos financeiros (cota, repasse e sub-repasse) obedece à programação financeira; a execução financeira segue a execução orçamentária (empenho, liquidação e pagamento).",
     "Macete: Suplementar reforça, especial cria, extraordinário é urgência."
    ],
    "peg": "A banca diz que o crédito extraordinário depende de lei prévia, ou que a LRF dispensa cronograma de desembolso."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 },
 "15": {
  "titulo": "Suprimento de Fundos",
  "secs": [
   {
    "titulo": "Regime de adiantamento (Lei 4.320, arts. 68 e 69)",
    "lei": [
     "Suprimento de fundos é o regime de adiantamento: entrega de numerário a servidor, sempre precedida de empenho na dotação própria, para despesas que não possam subordinar-se ao processo normal de aplicação; só nos casos expressamente definidos em lei (art. 68).",
     "Vedação (art. 69): não se faz adiantamento a servidor em alcance (que tenha pendências de prestação de contas) nem a responsável por dois adiantamentos.",
     "O servidor presta contas do valor recebido dentro do prazo estabelecido; sem aprovação, o adiantamento permanece como crédito contra o responsável. A despesa é reconhecida quando da aplicação e da prestação de contas; o numerário entregue é ativo (adiantamentos concedidos) até a baixa.",
     "O adiantamento é exceção à regra de empenho, liquidação e pagamento, e é individual: o servidor responde pessoalmente pelo valor.",
     "Macete: Suprimento: empenho primeiro, servidor responsável, prestação de contas depois; sem alcance e sem 2 adiantamentos."
    ],
    "peg": "A banca diz que o adiantamento dispensa empenho ou que o servidor em alcance pode receber."
   }
  ],
  "fontes": [
   [
    "MCASP — Manual de Contabilidade Aplicada ao Setor Público (STN)",
    "https://www.tesourotransparente.gov.br/"
   ],
   [
    "NBC TSP (CFC): Estrutura Conceitual e normas específicas",
    "https://www.cfc.org.br/"
   ]
  ]
 }
};
