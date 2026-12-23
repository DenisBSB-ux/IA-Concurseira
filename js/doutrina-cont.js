/* Teoria de Contabilidade Geral e de Custos (assuntos sem norma carregada): resumo, tabelas e checklist (gerado por tools/gerar_doutrina_cont.py a partir de tools/doutrina_cont_dados.json). Carregado só ao abrir o pop-up; o mapa assunto -> ficha fica em js/teoria.js, bloco CONT_BLOCO. */
const DOUTRINA_CONT = {
 "1.1": {
  "titulo": "Patrimônio: componentes patrimoniais, ativo, passivo e situação líquida. Equação fundamental do patrimônio",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Patrimônio é o conjunto de bens, direitos e obrigações da entidade. Ativo reúne os recursos controlados (bens e direitos); passivo, as obrigações com terceiros; patrimônio líquido (situação líquida) é a parte residual, pertencente aos sócios: PL = Ativo − Passivo. A equação fundamental é Ativo = Passivo + PL. Origens de recursos: capital de terceiros (passivo) e capital próprio (PL); aplicações: o ativo. Passivo a descoberto ocorre quando o passivo supera o ativo, isto é, PL negativo. Fatos permutativos trocam elementos dentro do mesmo grupo sem alterar o PL. A banca costuma pedir o cálculo do PL (ex.: ativo 410.000 − passivo 190.000 = 220.000) e pegar o candidato que confunde PL com o total do ativo, ou que trata operação interna entre setores como ativo/passivo."
    ]
   },
   {
    "titulo": "Elementos do balanço",
    "lei": [
     "Elemento · Conteúdo · Natureza",
     "Ativo: Bens e direitos controlados | Devedora",
     "Passivo: Obrigações com terceiros (capital de terceiros) | Credora",
     "Patrimônio líquido: Capital próprio = Ativo − Passivo | Credora",
     "Passivo a descoberto: Passivo > Ativo (PL negativo) | —"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Ativo = Passivo + Patrimônio Líquido.",
     "PL = Ativo − Passivo (ex.: 650.000 − 450.000 = 200.000).",
     "Capital próprio está no PL; capital de terceiros está no passivo.",
     "Passivo a descoberto = PL negativo, não é sinônimo de prejuízo do ano.",
     "Aumento de ativo pode ser compensado por redução de outro item do próprio ativo (permutativo).",
     "Operação entre setores da mesma empresa não movimenta o patrimônio.",
     "Contabilidade gerencial atende usuários internos."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "1.4": {
  "titulo": "Ativos: conceitos, estrutura, classificações, contas, processos de avaliação, registros contábeis e evidenciações",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Pela Estrutura Conceitual, ativo é um recurso econômico presente controlado pela entidade como resultado de eventos passados (4.3); recurso econômico é um direito com potencial de produzir benefícios econômicos (4.4), não exige propriedade jurídica. Havendo incerteza, o ativo pode ser reconhecido com estimativas razoáveis, bem explicadas. Caixa compreende numerário em espécie e depósitos bancários disponíveis; equivalentes de caixa são aplicações de curto prazo, alta liquidez e insignificante risco de mudança de valor (NBC TG 03, item 6): aplicação de um ano fica fora das disponibilidades. Contas a receber: saldo líquido = valor bruto − perda estimada, aplicando a taxa de cada prazo sobre o valor devido; no circulante entra só o que vence até o fim do exercício seguinte, líquido da perda. Integralização de capital com reservas não ajusta o custo do ativo."
    ]
   },
   {
    "titulo": "Disponibilidades",
    "lei": [
     "Item · Inclui?",
     "Caixa e saldo em conta corrente: Sim",
     "Aplicação de curto prazo, alta liquidez: Sim (equivalente de caixa)",
     "Aplicação de um ano: Não",
     "Duplicatas a receber, clientes, estoques: Não"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Ativo = recurso econômico presente controlado, de eventos passados.",
     "Recurso econômico = direito com potencial de gerar benefícios econômicos.",
     "Propriedade legal não é requisito único do controle.",
     "Incerteza não impede o reconhecimento com estimativas razoáveis.",
     "Disponibilidades = caixa + depósitos bancários disponíveis.",
     "Equivalente de caixa: curto prazo, alta liquidez, risco insignificante.",
     "Saldo líquido de clientes = bruto − perda estimada sobre o que falta receber.",
     "No circulante entra só a parcela com vencimento no período, líquida da perda."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "1.5": {
  "titulo": "Passivos: conceitos, estrutura, classificações, contas, processos de avaliação, registros contábeis e evidenciações",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Passivo é uma obrigação presente da entidade de transferir um recurso econômico como resultado de eventos passados (Estrutura Conceitual, item 4.26): obrigação presente, não futura. Só é passivo o que já existe na data do balanço. Na apresentação (NBC TG 26), separa-se circulante e não circulante pela liquidação esperada em até doze meses; a classificação depende do direito de adiar a liquidação por pelo menos doze meses na data do balanço, e fato posterior (como perdão da dívida) não altera a classificação naquela data. Passivo é mensurado pelo valor da obrigação: só a parcela já recebida ou incorrida é registrada, não o total contratado (ex.: contrato de 100.000 com 40.000 recebidos → passivo de 40.000). Receita recebida antecipadamente é obrigação de desempenho quando o curso ou serviço ainda será prestado. Diferenças temporárias tributáveis geram passivo fiscal diferido (ex.: depreciação fiscal mais rápida que a contábil adia tributos), no não circulante."
    ]
   },
   {
    "titulo": "Circulante × não circulante",
    "lei": [
     "Critério · Circulante · Não circulante",
     "Liquidação esperada: Até doze meses | Após doze meses",
     "Direito de adiar na data do balanço: Não há direito de adiar 12 meses | Há direito de adiar por 12 meses",
     "Fato posterior ao balanço: Não muda a classificação | Idem"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Passivo é obrigação presente decorrente de evento passado, nunca futuro.",
     "Passivo exige transferência de recurso econômico.",
     "Circulante: liquidação esperada em até doze meses.",
     "A classificação olha o direito de adiar existente na data do balanço.",
     "Perdão ou renegociação posterior não corrige a classificação da data do balanço.",
     "Registra-se só a parcela já recebida ou incorrida, não o total contratado.",
     "Depreciação fiscal acelerada gera passivo fiscal diferido, no não circulante.",
     "Recebimento antecipado de curso a prestar é obrigação de desempenho, não receita."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "1.6": {
  "titulo": "Patrimônio líquido: capital social, adiantamentos para aumento de capital, ajustes de avaliação patrimonial, ações em tesouraria, prejuízos acumulados, reservas de capital e de lucros, cálculos, constituição, utilização, reversão, registros contábeis e formas de evidenciação",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Patrimônio líquido (PL) é a participação residual nos ativos após deduzir todos os passivos (Estrutura Conceitual, 4.63): PL = Ativo − Passivo. Receitas aumentam o PL e despesas o reduzem; não confunda PL com despesa nem com passivo. Na Lei 6.404, art. 182: capital social discrimina o subscrito e, por dedução, a parcela não realizada; reservas de capital registram, por ex., o ágio na emissão de ações sem valor nominal e o produto da alienação de partes beneficiárias e bônus de subscrição; reservas de lucros nascem da apropriação de lucros; ajustes de avaliação patrimonial recebem contrapartidas de valor justo enquanto não computadas no resultado (regime de competência); ações em tesouraria são dedução do PL, destacadas no balanço contra a conta que registrou a origem dos recursos usados na compra. Prejuízos acumulados também reduzem o PL. A banca cobra a classificação de cada conta (capital × reserva × ajuste) e a natureza residual do PL."
    ]
   },
   {
    "titulo": "Onde cada item fica no PL (Lei 6.404, art. 182)",
    "lei": [
     "Item · Grupo · Efeito",
     "Ágio na emissão de ações: Reserva de capital | Não passa pelo resultado",
     "Apropriação de lucros: Reserva de lucros | Origem: lucro da companhia",
     "Valor justo ainda não realizado: Ajuste de avaliação patrimonial | Fica no PL até ir ao resultado",
     "Ações em tesouraria: Dedução do PL | Destacadas no balanço",
     "Capital subscrito não integralizado: Dedução do capital social | Mostra só o realizado"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "PL é participação residual nos ativos após deduzir todos os passivos.",
     "Despesa reduz o PL; receita o aumenta.",
     "Ações em tesouraria são dedução do PL, não ativo.",
     "Ajustes de avaliação patrimonial registram valor justo enquanto não computados no resultado.",
     "Ágio na emissão de ações sem valor nominal é reserva de capital.",
     "Reservas de lucros são constituídas pela apropriação de lucros.",
     "Capital social discrimina o subscrito e, por dedução, a parcela não realizada."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "2": {
  "titulo": "Fatos contábeis e respectivas variações patrimoniais",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Fatos contábeis são eventos que alteram o patrimônio. Classificam-se em permutativos (trocam elementos sem mudar o PL), modificativos (alteram o PL, por receita ou despesa) e mistos. Pelo regime de competência, receitas e despesas são reconhecidas quando ocorrem, independentemente de caixa; pelo regime de caixa, só no recebimento e pagamento. Aplicação: salário é despesa no mês trabalhado; aluguel pago antecipadamente é despesa antecipada (ativo) e vira despesa conforme o uso; material vira despesa quando consumido; publicidade, conforme as inserções; contrato de ensino, conforme as aulas dadas; receita é reconhecida quando o serviço é prestado, ainda que recebida parceladamente. Contratar sem entrega nem pagamento é ato administrativo e não varia o ativo. Perda estimada reduz o ativo e o resultado, sem criar passivo. A banca pede o efeito no ativo, no PL e no resultado do mês."
    ]
   },
   {
    "titulo": "Competência × caixa",
    "lei": [
     "Critério · Receita · Despesa",
     "Competência: Quando ocorre/ganha | Quando incorrida",
     "Caixa: Quando recebida | Quando paga"
    ]
   },
   {
    "titulo": "Tipos de fato",
    "lei": [
     "Fato · Efeito no PL · Exemplo",
     "Permutativo: Não altera | Compra à vista de estoque",
     "Modificativo: Altera | Pagamento de salário do mês",
     "Ato administrativo: Sem variação | Assinatura de contrato"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Competência: receita e despesa pelo fato gerador, não pelo caixa.",
     "Regime de caixa reconhece no recebimento e no pagamento.",
     "Salário trabalhado e não pago já é despesa do mês.",
     "Aluguel pago antecipado é ativo; vira despesa no período de uso.",
     "Material de consumo vira despesa quando consumido.",
     "Receita de serviço é reconhecida na prestação, mesmo recebida em parcelas.",
     "Contrato assinado sem entrega nem pagamento: variação zero.",
     "Perda estimada reduz ativo e PL, sem passivo."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "3": {
  "titulo": "Sistema de contas, contas patrimoniais, de resultado e plano de contas",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Contas são agrupamentos de fatos de mesma natureza. As patrimoniais (ativo, passivo e PL) compõem o balanço e têm saldo transportado entre exercícios; as de resultado (receitas e despesas) são apuradas no exercício e encerradas contra o resultado. Natureza do saldo: têm natureza devedora o ativo e as despesas; têm natureza credora o passivo, o patrimônio líquido e as receitas. Contas retificadoras têm saldo contrário ao do grupo (ex.: perdas estimadas em ativo, depreciação acumulada; ações em tesouraria no PL, de saldo devedor). O plano de contas é a relação ordenada das contas, que padroniza a escrituração. A banca cobra a natureza do saldo e a identificação de retificadoras."
    ]
   },
   {
    "titulo": "Natureza do saldo",
    "lei": [
     "Grupo · Aumenta com · Natureza",
     "Ativo: Débito | Devedora",
     "Despesa: Débito | Devedora",
     "Passivo: Crédito | Credora",
     "Patrimônio líquido: Crédito | Credora",
     "Receita: Crédito | Credora"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Ativo e despesa têm natureza devedora.",
     "Passivo, PL e receita têm natureza credora.",
     "Contas patrimoniais compõem o balanço; contas de resultado são encerradas no exercício.",
     "Conta retificadora tem saldo contrário ao do grupo em que está.",
     "Ações em tesouraria são retificadora do PL com saldo devedor.",
     "Plano de contas padroniza nomes e códigos para a escrituração."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "4": {
  "titulo": "Escrituração: conceito e métodos, partidas dobradas, lançamento contábil, rotina, fórmulas, processos de escrituração",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Escrituração é o registro ordenado dos fatos contábeis. Pelo método das partidas dobradas, todo débito tem crédito de igual valor; o lançamento pode ser de 1ª fórmula (1 débito e 1 crédito), 2ª (um débito e vários créditos), 3ª (vários débitos e um crédito) ou 4ª (vários débitos e vários créditos, o caso das vendas com recebimento misto). Pela ITG 2000 (item 6), o registro contém no mínimo data, conta devedora, conta credora, histórico, valor e identificação unívoca do lançamento. Rotina de questões: receita pelo regime de competência, no momento da entrega ou da prestação (livros entregues em abril = receita em abril, mesmo recebida em fevereiro); compra a prazo debita estoque e credita fornecedores; ICMS recuperável fica fora do custo, em conta de ativo; juros recebidos são receita financeira, juros pagos por atraso são despesa financeira; taxas de cartão são despesa. Perdas estimadas reduzem Clientes (saldo líquido = a prazo − perda sobre ele)."
    ]
   },
   {
    "titulo": "Fórmulas de lançamento",
    "lei": [
     "Fórmula · Estrutura · Exemplo",
     "1ª: 1 débito × 1 crédito | Caixa a Receita",
     "2ª: 1 débito × n créditos | Estoque a Fornecedores e a Caixa",
     "3ª: n débitos × 1 crédito | Caixa, Banco, Duplicatas a Receber a Receita",
     "4ª: n débitos × n créditos | Composição mista"
    ]
   },
   {
    "titulo": "Efeito patrimonial de fatos comuns",
    "lei": [
     "Fato · Débito · Crédito",
     "Serviço recebido à vista: Caixa | Receita",
     "Compra de estoque a prazo: Estoques | Fornecedores",
     "Compra com ICMS recuperável: Estoques e ICMS a Recuperar | Fornecedores",
     "Juros de aplicação: Aplicação (realizável) | Receita financeira"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Em partidas dobradas, total de débitos = total de créditos.",
     "Venda com recebimento misto é lançamento de 4ª/3ª fórmula, com receita creditada pelo total.",
     "ITG 2000 exige data, contas devedora e credora, histórico, valor e identificação do lançamento.",
     "Receita é reconhecida na entrega/prestação, não no recebimento antecipado.",
     "Taxa de cartão é despesa, não dedução da receita (conforme a resolução da questão).",
     "ICMS recuperável é debitado em ICMS a Recuperar, não compõe o custo do estoque.",
     "Valor devolvido acima do emprestado remunera o dinheiro cedido: receita financeira.",
     "Saldo líquido de Clientes = valores a receber − perda estimada calculada sobre eles."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "4.1": {
  "titulo": "Livros Contábeis Obrigatórios, SPED Contábil",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Segundo a ITG 2000, os livros contábeis obrigatórios, entre eles o Livro Diário e o Livro Razão, devem ter formalidades extrínsecas: em forma não digital, encadernação, folhas numeradas sequencialmente e termos de abertura e encerramento; em forma digital, assinatura digital da entidade e do profissional da contabilidade habilitado. Admite-se o uso de códigos e abreviaturas nos históricos, desde que permanentes e uniformes, com o significado constando do Diário ou de registro especial. Se Diário e Razão forem gerados por fichas ou folhas soltas, adota-se o registro “Balancetes Diários e Balanços”. O Diário registra os fatos em ordem cronológica; o Razão, por conta. Lançamentos como pagamento em atraso de duplicata: débito de Duplicatas a Pagar pelo valor nominal e de Despesa com juros, crédito em Bancos pelo total."
    ]
   },
   {
    "titulo": "Formalidades extrínsecas (ITG 2000)",
    "lei": [
     "Forma · Exigência",
     "Não digital: Encadernação, folhas numeradas, termos de abertura e encerramento",
     "Digital: Assinatura digital da entidade e do contabilista habilitado",
     "Folhas soltas: Registro “Balancetes Diários e Balanços”"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Livro Diário e Livro Razão são livros contábeis obrigatórios na ITG 2000.",
     "Livro digital exige assinatura digital da entidade e do contabilista.",
     "Livro não digital exige encadernação e folhas numeradas sequencialmente.",
     "Códigos e abreviaturas nos históricos devem ser permanentes e uniformes.",
     "Pagamento de duplicata em atraso: juros são despesa, a duplicata é baixada pelo valor nominal."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "5": {
  "titulo": "Balancete de verificação: conceito, forma, apresentação, finalidade, elaboração",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "O balancete de verificação é a relação de todas as contas do razão com seus saldos (ou débitos e créditos acumulados) em determinada data, elaborado para conferir se o método das partidas dobradas foi respeitado: a soma dos saldos devedores deve ser igual à soma dos saldos credores. Ele é um instrumento de controle e de apoio à elaboração das demonstrações, e não uma demonstração contábil. Lista as contas patrimoniais e de resultado, cada uma com saldo devedor ou credor conforme sua natureza. A igualdade de totais mostra apenas que os lançamentos fecharam; ela não garante que estejam corretos. Podem passar despercebidos o lançamento omitido por inteiro, o lançamento duplicado, o valor errado debitado e creditado pelo mesmo montante, o lançamento na conta errada e os erros que se compensam. Já o lançamento feito só a débito ou só a crédito, a inversão de um lado ou o erro de soma de um dos lados geram diferença e aparecem. Por isso, a diferença entre os totais indica erro, mas totais iguais não provam ausência de erro."
    ]
   },
   {
    "titulo": "O que o balancete revela × o que não revela",
    "lei": [
     "Situação · Totais do balancete · Aparece?",
     "Lançamento só a débito ou só a crédito: Diferentes | Sim",
     "Erro de soma ou de transporte de saldo: Diferentes | Sim",
     "Lançamento omitido por inteiro (débito e crédito): Iguais | Não",
     "Lançamento duplicado: Iguais | Não",
     "Valor errado, igual nos dois lados: Iguais | Não",
     "Conta errada, com natureza igual: Iguais | Não"
    ]
   },
   {
    "titulo": "Natureza do saldo das contas",
    "lei": [
     "Grupo · Saldo normal",
     "Ativo: Devedor",
     "Despesas e custos: Devedor",
     "Passivo: Credor",
     "Patrimônio líquido: Credor",
     "Receitas: Credor",
     "Contas retificadoras: Contrário ao da conta principal"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "O balancete de verificação não é demonstração contábil: é instrumento de controle.",
     "Totais iguais mostram só que o método das partidas dobradas foi respeitado.",
     "Diferença entre os totais indica erro de lançamento, de soma ou de transporte.",
     "Lançamento omitido ou duplicado não gera diferença no balancete.",
     "Erro de valor igual nos dois lados não é revelado.",
     "Ativo e despesas têm saldo devedor; passivo, patrimônio líquido e receitas, credor.",
     "Conta retificadora tem saldo contrário ao da conta que ela reduz.",
     "O balancete lista as contas patrimoniais e as de resultado antes do encerramento."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "6": {
  "titulo": "Instrumentos financeiros: definições, classificação, reconhecimento e mensuração (NBC TG 48)",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Instrumento financeiro é contrato que gera ativo financeiro para uma entidade e passivo financeiro ou instrumento patrimonial para outra. O emissor classifica o que emite em passivo financeiro ou patrimônio pela essência: obrigação de entregar caixa ou número variável de ações é passivo; número fixo de ações por valor fixo é patrimônio. Contrato de seguro depende de risco de seguro significativo, não do nome. Do lado do detentor, a classificação do ativo financeiro combina modelo de negócio e características dos fluxos (só principal e juros): custo amortizado (receber fluxos), valor justo em outros resultados abrangentes (receber e vender) ou valor justo no resultado (demais). Participação estratégica em ações pode ser designada, de forma irrevogável, a valor justo em ORA. A perda de crédito esperada tem 3 estágios: estágio 1 = perda de 12 meses; aumento significativo do risco = perda de toda a vida; com evidência de perda efetiva, juros sobre o valor líquido."
    ]
   },
   {
    "titulo": "Classificação do ativo financeiro (detentor)",
    "lei": [
     "Modelo de negócio · Fluxos só principal e juros? · Categoria",
     "Receber fluxos contratuais: Sim | Custo amortizado",
     "Receber fluxos e vender: Sim | Valor justo em ORA",
     "Outros modelos: Qualquer | Valor justo no resultado",
     "Qualquer: Não | Valor justo no resultado",
     "Ação sem negociação, designada: — | Valor justo em ORA (opção irrevogável)"
    ]
   },
   {
    "titulo": "Perda de crédito esperada",
    "lei": [
     "Situação · Perda reconhecida",
     "Estágio 1: sem aumento significativo do risco: Esperada para 12 meses",
     "Estágio 2: aumento significativo do risco: Esperada para toda a vida",
     "Estágio 3: evidência objetiva de perda: Toda a vida; juros sobre valor líquido da perda"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Instrumento financeiro gera ativo financeiro para uma parte e passivo ou patrimônio para a outra.",
     "Emissor com número variável de ações a entregar tem passivo, não patrimônio.",
     "Contrato de seguro exige transferência de risco de seguro significativo; risco financeiro apenas não basta.",
     "Categorias do detentor: custo amortizado, valor justo em ORA e valor justo no resultado.",
     "Fluxos que não são só principal e juros levam a valor justo no resultado.",
     "Estágio 1 reconhece a perda esperada de 12 meses; aumento significativo do risco leva à perda de toda a vida.",
     "Desconto concedido para antecipar recebimento é despesa financeira, não operacional.",
     "Perda por impairment = valor contábil menos valor presente dos fluxos esperados (método, não diferença nominal)."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "7": {
  "titulo": "Provisões, Passivos Contingentes e Ativos Contingentes (NBC TG 25)",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Provisão é passivo de prazo ou valor incertos. A NBC TG 25 (item 14) exige três requisitos para reconhecê-la: obrigação presente (legal ou não formalizada) decorrente de evento passado; probabilidade de saída de recursos (provável = mais provável que sim do que não); e estimativa confiável do valor. Faltando requisito, não há provisão: passivo contingente (saída apenas possível) é divulgado, salvo se a possibilidade de saída for remota; nesse caso nada se reconhece nem se divulga (item 86). Ativo contingente nunca é reconhecido (item 31); só é divulgado, com breve descrição da natureza, quando a entrada de benefícios for provável (item 89). Se houver desconto a valor presente, o aumento da provisão pela passagem do tempo é despesa financeira (item 60). Atenção: reserva para contingências é destinação do PL, não provisão; passivo contingente não altera o ativo."
    ]
   },
   {
    "titulo": "Tratamento contábil pela probabilidade",
    "lei": [
     "Situação · Passivo · Ativo",
     "Provável + estimativa confiável: Reconhece provisão | —",
     "Possível (não provável): Divulga passivo contingente | —",
     "Remota: Nem reconhece nem divulga | —",
     "Entrada provável de benefícios: — | Divulga; não reconhece",
     "Entrada realizada/praticamente certa: — | Deixa de ser contingente: ativo"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Provisão exige obrigação presente, saída provável e estimativa confiável.",
     "Provável, na NBC TG 25, é mais provável que sim do que não.",
     "Passivo contingente é divulgado, salvo se a saída for remota.",
     "Saída remota: nenhum reconhecimento nem divulgação.",
     "Ativo contingente não é reconhecido; entrada provável gera só divulgação.",
     "Passagem do tempo em provisão descontada é despesa financeira.",
     "Reserva para contingências é do PL e não equivale a provisão."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "11": {
  "titulo": "Tratamento das Depreciações, amortização e exaustão, conceitos, determinação da vida útil, forma de cálculo e registros (NBC TG 27 (R4))",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Depreciação é a alocação sistemática do valor depreciável ao longo da vida útil. Valor depreciável = custo menos valor residual. Método linear: (custo − residual) ÷ vida útil. Exemplo: custo 120.000, residual 20.000, vida 5 anos → 100.000 ÷ 5 = 20.000 por ano; em meses, divide-se por 60 e multiplica-se pelos meses de uso. A depreciação começa quando o bem está disponível para uso e é feita pelo período em que a entidade espera usá-lo, não pela vida útil geral. Terrenos têm, em regra, vida útil ilimitada e não se depreciam; a parcela de desmontagem incluída no custo é depreciada. Mudança de vida útil, valor residual ou método é mudança de estimativa: aplica-se prospectivamente, sem reapresentar períodos anteriores (NBC TG 23). Alienação: ganho ou perda = preço de venda menos valor contábil líquido da depreciação. Intangível de vida útil definida é amortizado; o de vida indefinida não, mas passa por teste de recuperabilidade (NBC TG 01). Exaustão refere-se a recursos minerais e florestais."
    ]
   },
   {
    "titulo": "Depreciação, amortização e exaustão",
    "lei": [
     "Termo · Aplica-se a · Observação",
     "Depreciação: Imobilizado (bens corpóreos) | Terreno não deprecia",
     "Amortização: Intangível de vida útil definida | Vida indefinida: teste de recuperabilidade",
     "Exaustão: Recursos minerais e florestais | Esgotamento do recurso"
    ]
   },
   {
    "titulo": "Mudanças e seus efeitos",
    "lei": [
     "Evento · Tratamento",
     "Revisão de vida útil/residual/método: Estimativa: prospectivo",
     "Perda por redução ao valor recuperável: Ajusta o ativo e depreciam-se os períodos restantes sobre o novo valor",
     "Venda do bem: Preço − valor contábil = ganho/perda"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Valor depreciável = custo menos valor residual.",
     "Linear: (custo − residual) ÷ vida útil; proporcional aos meses de uso.",
     "Depreciação começa quando o bem está disponível para uso, não apenas comprado.",
     "Terreno tem vida útil ilimitada e não é depreciado.",
     "Mudança de vida útil, residual ou método é estimativa e vale prospectivamente.",
     "Ganho na venda = preço de venda menos valor contábil líquido.",
     "Intangível de vida indefinida não é amortizado, mas é testado anualmente quanto à recuperabilidade.",
     "Veículos destinados à venda são estoque e não se depreciam."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "12": {
  "titulo": "Tratamentos de Reparo e conservação de bens do ativo, gastos de capital versus gastos do período (NBC TG 27 (R4))",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Gasto de capital é o que cria ou amplia benefícios econômicos futuros do imobilizado e vai para o ativo; gasto do período (manutenção e reparo rotineiro, que apenas mantém o bem funcionando) vai para resultado. Reconhece-se o imobilizado quando é provável que benefícios futuros fluam e o custo é mensurável. O custo inicial inclui preço de compra, tributos não recuperáveis, frete, seguro no transporte, preparação do local, montagem, testes e a estimativa inicial de desmontagem e restauração; descontos reduzem o custo. Fora do custo ficam treinamento, propaganda, abertura de nova instalação e custos administrativos gerais. Compra a prazo relevante é registrada pelo valor à vista. Juros de empréstimo só compõem o custo de ativo qualificável (NBC TG 20). Terrenos e edifícios são contabilizados separadamente. Imóvel alugado a terceiros é propriedade para investimento; estoque é o bem destinado à venda. A reavaliação não é permitida pela legislação brasileira atual: mantém-se o modelo do custo."
    ]
   },
   {
    "titulo": "Entra no custo × vai para o resultado",
    "lei": [
     "Gasto · Tratamento",
     "Preço de compra, tributo não recuperável: Custo do ativo",
     "Frete, seguro, instalação, testes: Custo do ativo",
     "Desmontagem e restauração (estimativa inicial): Custo do ativo",
     "Treinamento, propaganda, abertura de instalação: Despesa do período",
     "Manutenção e reparo rotineiro: Despesa do período",
     "Juros em ativo qualificável: Custo (capitalização)"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Gasto que amplia benefícios futuros é capitalizado; manutenção rotineira é despesa.",
     "Custo inicial inclui frete, instalação e testes, e exclui treinamento e propaganda.",
     "Desconto por pagamento à vista reduz o custo do imobilizado.",
     "Compra a prazo é registrada pelo preço à vista; a diferença são juros.",
     "A estimativa inicial de desmontagem e restauração integra o custo do ativo.",
     "Terreno e edifício são contabilizados separadamente, mesmo comprados juntos.",
     "Imóvel alugado a terceiros é propriedade para investimento, não imobilizado.",
     "Capitalizam-se juros só de ativo qualificável, o que exige período substancial para ficar pronto."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "13": {
  "titulo": "Debêntures, conceito, avaliação e tratamento contábil",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Debênture confere ao titular direito de crédito contra a companhia, nas condições da escritura de emissão (Lei 6.404, art. 52); a emissão pode ser dividida em séries, com igual valor nominal e direitos na mesma série (art. 53). Pode assegurar juros fixos ou variáveis, participação no lucro e prêmio de reembolso (art. 56). Contabilmente é passivo: o prêmio recebido na emissão nasce no passivo e é apropriado ao resultado pelo prazo, reduzindo despesa financeira, e não vai a reserva de capital. Custos diretos de emissão reduzem o passivo (a apropriar) e são apropriados ao longo do prazo, não vão a despesa imediata. Despesa financeira total = valor de resgate − líquido captado (considerando custos e prêmio) mais os juros. Exemplo: nominal 1.000, custos 60 → líquido 940; encargo 60 apropriado pelo prazo, além dos juros. Debênture conversível em número fixo de ações com conversão obrigatória é patrimônio; pagamento obrigatório em caixa gera passivo. Perpétua vence por inadimplência dos juros, dissolução da companhia ou condições da escritura."
    ]
   },
   {
    "titulo": "Tratamento contábil na emissão",
    "lei": [
     "Item · Tratamento",
     "Valor captado: Passivo (circulante ou não circulante por vencimento)",
     "Prêmio de emissão: Passivo, apropriado ao resultado pelo prazo",
     "Custos diretos de emissão: Redutores do passivo, apropriados pelo prazo",
     "Gastos com emissão de ações: Redutores do patrimônio líquido"
    ]
   },
   {
    "titulo": "Conversíveis em ações",
    "lei": [
     "Condição · Classificação",
     "Número fixo de ações, conversão obrigatória: Patrimônio líquido",
     "Número variável ou pagamento em caixa: Passivo",
     "Parte com juros/principal obrigatórios: Passivo (componente)"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Debênture confere direito de crédito contra a companhia (art. 52).",
     "Pode assegurar juros, participação no lucro e prêmio de reembolso (art. 56).",
     "Prêmio de emissão nasce no passivo e é apropriado ao resultado, não à reserva de capital.",
     "Custos diretos de emissão reduzem o passivo e são apropriados pelo prazo.",
     "Despesa financeira total = resgate − líquido captado, mais juros.",
     "Debênture perpétua vence por inadimplência dos juros ou dissolução da companhia.",
     "Conversível em número fixo de ações com conversão obrigatória pode ser patrimônio.",
     "Na emissão de conversíveis, os acionistas têm preferência na subscrição."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "15": {
  "titulo": "Operações financeiras ativas e passivas, tratamento contábil e cálculo das variações monetárias, das receitas e despesas financeiras, empréstimos e financiamentos: apropriação de principal, juros transcorridos e a transcorrer e tratamento técnico dos ajustes a valor presente",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Empréstimo obtido registra o passivo pelo valor recebido, com custos de transação reduzindo-o, e os juros são apropriados pelo regime de competência (juros transcorridos = despesa financeira; juros a transcorrer = redutora do passivo). Na captação, o passivo é o principal; juros futuros não entram. Classifica-se por vencimento: parcela em até doze meses no circulante, o restante no não circulante. Ajuste a valor presente (NBC TG 12): VP = VF ÷ (1+i)ⁿ; exemplo: 110.000 em um ano a 10% → 100.000, e os 10.000 são juros apropriados ao longo do prazo (despesa financeira, ou receita financeira se for crédito). Custos de empréstimo diretamente atribuíveis a ativo qualificável são capitalizados (NBC TG 20): começa quando há gastos, custos de empréstimo e atividades de preparo; cessa quando substancialmente todas as atividades estão concluídas, e não no início do uso. Os demais viram despesa. Duplicata descontada sem transferência do risco de inadimplência permanece no ativo até o pagamento, com passivo contrapartida; o custo do desconto é despesa financeira."
    ]
   },
   {
    "titulo": "Capitalização de custos de empréstimo (NBC TG 20)",
    "lei": [
     "Fase · Tratamento",
     "Gastos, juros e preparo em andamento: Capitaliza no ativo qualificável",
     "Atividades substancialmente concluídas: Cessa a capitalização",
     "Empréstimo não ligado a ativo qualificável: Despesa financeira",
     "Estoque de giro rápido: Despesa (não é qualificável)"
    ]
   },
   {
    "titulo": "Juros e ajuste a valor presente",
    "lei": [
     "Item · Natureza",
     "Juros transcorridos: Despesa/receita financeira do período",
     "Juros a transcorrer: Redutora do passivo/ativo",
     "Desconto para antecipar recebimento: Despesa financeira",
     "Custos de transação do empréstimo: Reduzem o passivo"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "VP = VF ÷ (1+i)ⁿ; a diferença é apropriada como juros ao longo do prazo.",
     "Custos de transação reduzem o passivo e são apropriados por competência.",
     "Na captação, o passivo é o principal, sem juros futuros.",
     "Só se capitalizam custos de empréstimo de ativo qualificável.",
     "A capitalização cessa na conclusão substancial das atividades, não no início do uso.",
     "Parcela exigível em até doze meses vai ao circulante.",
     "Duplicata descontada com risco retido fica no ativo até o pagamento pelo cliente.",
     "Desconto por antecipação de recebimento é despesa financeira."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "17": {
  "titulo": "Folha de pagamentos: cálculos, tratamento de encargos e contabilização",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "A despesa com pessoal é reconhecida por competência, pelo valor bruto: debita-se Despesa de Salários pelo bruto e credita-se Salários a Pagar (líquido) e as retenções (INSS e IR retidos dos empregados) no passivo circulante. Imposto retido do empregado não é despesa da empresa. Férias e 13º são provisionados mês a mês (1/12 por mês trabalhado); quando o salário muda, a despesa do mês inclui o complemento dos meses anteriores sobre o novo valor. Adiantamentos e empréstimos a empregados são direito da empresa (ativo), não despesa. Pago integralmente no mês, o saldo de Salários a Pagar zera. Benefícios pós-emprego (NBC TG 33): o retorno sobre ativos do plano acima dos juros pela taxa de desconto vai a outros resultados abrangentes, não ao resultado; dividendos e JCP remuneram sócios, não empregados."
    ]
   },
   {
    "titulo": "Contabilização da folha",
    "lei": [
     "Conta · Lado · Observação",
     "Despesa de salários: Débito | Valor bruto",
     "Salários a pagar: Crédito | Valor líquido",
     "INSS/IR retidos a recolher: Crédito | Passivo circulante",
     "Empréstimo a funcionário: Débito (ativo) | Direito, não despesa"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Despesa de salários = valor bruto.",
     "Retenções do empregado são passivo, não despesa da empresa.",
     "Férias e 13º são apropriados por competência, 1/12 por mês.",
     "Aumento de salário exige complemento da provisão dos meses anteriores.",
     "Empréstimo ao empregado é ativo (direito).",
     "Retorno de ativos do plano acima dos juros na taxa de desconto → outros resultados abrangentes.",
     "Dividendos e JCP não são benefícios a empregados.",
     "Folha toda paga no mês: Salários a Pagar com saldo zero."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "18": {
  "titulo": "Operações com mercadorias, fatores que alteram valores de compra e venda, forma de registro e apuração do custo das mercadorias ou dos serviços vendidos (NBC TG 16 (R2))",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Pela NBC TG 16, estoques são mensurados pelo menor valor entre custo e valor realizável líquido (item 9). O custo de aquisição compreende preço de compra, impostos de importação e outros tributos (exceto os recuperáveis perante o fisco), transporte, seguro e manuseio, deduzidos descontos comerciais e abatimentos (item 11). Logo, ICMS recuperável fica fora do custo (compra de 80.000 com 12% de ICMS recuperável entra a 70.400). Compra a prazo com financiamento relevante: a diferença para o preço à vista é despesa de juros no prazo (item 18). Redução ao valor realizável líquido e perdas de estoque são despesa do período; o custo das vendas é reconhecido quando a receita é reconhecida (item 34). Perda anormal (desperdício anormal, item 16) é despesa, não custo. Valorização acima do custo não é reconhecida."
    ]
   },
   {
    "titulo": "O que compõe o custo de aquisição (item 11)",
    "lei": [
     "Entra · Não entra",
     "Preço de compra: Tributos recuperáveis (ex.: ICMS a recuperar)",
     "Impostos de importação e tributos não recuperáveis: Descontos comerciais (são deduzidos)",
     "Transporte, seguro e manuseio a cargo do comprador: Despesas de venda e administrativas (item 16)"
    ]
   },
   {
    "titulo": "Mensuração e reconhecimento",
    "lei": [
     "Situação · Tratamento",
     "Custo > valor realizável líquido: Reduzir ao VRL; perda é despesa do período",
     "VRL > custo: Mantém o custo; sem ganho antes da venda",
     "Venda: Custo baixado como despesa no período da receita"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Estoque = menor entre custo e valor realizável líquido.",
     "Tributo recuperável não integra o custo de aquisição.",
     "Frete e seguro pagos pelo comprador integram o custo.",
     "Desconto comercial reduz o custo.",
     "Compra a prazo com financiamento: diferença é despesa de juros, não custo.",
     "Perda anormal e redução ao VRL são despesas do período.",
     "Valorização acima do custo não é reconhecida.",
     "Item não mantido para venda nem usado na produção não é estoque."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "23": {
  "titulo": "Mensuração a Valor justo e apuração dos ativos líquidos: conceitos envolvidos, cálculos e apuração e tratamento contábil (NBC TG 46 (R2))",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Valor justo é o preço que seria recebido pela venda de um ativo ou pago pela transferência de um passivo em transação não forçada no mercado principal (ou mais vantajoso) na data de mensuração: preço de saída, baseado em mercado e não específico da entidade. Maximiza dados observáveis e usa premissas dos participantes do mercado. A hierarquia classifica os dados: nível 1 (preços cotados em mercado ativo para itens idênticos), nível 2 (dados observáveis, direta ou indiretamente) e nível 3 (não observáveis). Patrimônio líquido (ativos líquidos) = ativos − passivos; ao mensurar ativos a valor justo, o resultado do ajuste altera o patrimônio conforme a natureza da mensuração (resultado ou ORA). Quando evento posterior ao balanço revela distorção, o auditor pede o ajuste; se a administração não ajusta, ele modifica a opinião conforme a relevância e a generalização da distorção, e não registra o ajuste ele próprio. Valor justo difere de valor em uso, que é específico da entidade."
    ]
   },
   {
    "titulo": "Hierarquia de valor justo",
    "lei": [
     "Nível · Dados · Exemplo",
     "1: Preços cotados, mercado ativo, item idêntico | Ação negociada em bolsa",
     "2: Observáveis (direta ou indiretamente) | Preço de item similar",
     "3: Não observáveis | Modelo com premissas próprias"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Valor justo é preço de saída em transação não forçada.",
     "É mensuração baseada em mercado, não específica da entidade.",
     "Nível 1 usa preço cotado em mercado ativo de item idêntico.",
     "Nível 3 usa dados não observáveis e exige maior divulgação.",
     "Valor justo difere do valor em uso, que é específico da entidade.",
     "Ativos líquidos = ativos menos passivos.",
     "Distorção relevante não ajustada leva à modificação da opinião do auditor.",
     "O auditor não faz o lançamento contábil: a administração é a responsável."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "25": {
  "titulo": "Demonstrações Contábeis, obrigatoriedade de apresentação e elaboração (Lei n. 6.404/76 e NBC)",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "A Lei 6.404, art. 176, lista as demonstrações do fim do exercício: balanço patrimonial, demonstração dos lucros ou prejuízos acumulados, DRE, demonstração dos fluxos de caixa e, se companhia aberta, demonstração do valor adicionado. Devem ser publicadas com os valores do exercício anterior (comparatividade) e complementadas por notas explicativas. Relatório de sustentabilidade não consta desse rol legal. Apurado na DRE, o lucro é destinado e os dividendos aparecem na DMPL ou notas, não no balanço. Pela NBC TG 26, a apresentação se mantém de um período a outro, só mudando se outra forma for mais apropriada; as demonstrações trazem informação comparativa do período anterior e não projeções. Ciclo operacional: tempo entre a aquisição de ativos e a realização em caixa; se for de 16 meses, 16 é o prazo, não doze. Itens de natureza ou função distinta devem ser apresentados separadamente, salvo se imateriais."
    ]
   },
   {
    "titulo": "Rol do art. 176 da Lei 6.404",
    "lei": [
     "Demonstração · Obrigatória para",
     "Balanço patrimonial: Companhias em geral",
     "Lucros ou prejuízos acumulados: Companhias em geral",
     "Resultado do exercício (DRE): Companhias em geral",
     "Fluxos de caixa: Companhias em geral",
     "Valor adicionado: Só companhia aberta"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "O art. 176 lista cinco demonstrações; a DVA é só da companhia aberta.",
     "Demonstrações trazem valores do exercício anterior.",
     "Notas explicativas complementam as demonstrações.",
     "Lei societária não exige relatório de sustentabilidade.",
     "Apresentação só muda quando outra for mais apropriada.",
     "Ciclo operacional pode ser maior que doze meses.",
     "Informação comparativa do período anterior, não projeção."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "25.1": {
  "titulo": "Balanço Patrimonial: obrigatoriedade, apresentação, conteúdo dos grupos e subgrupos",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "O balanço patrimonial (Lei 6.404, art. 176, I) é demonstração obrigatória e mostra Ativo, Passivo e PL. A NBC TG 26 manda separar circulante e não circulante. Ativo circulante: realização esperada no ciclo operacional normal, mantido para negociação, realizável até doze meses após a data do balanço, ou caixa/equivalente de caixa. Passivo circulante: liquidação esperada no ciclo operacional, mantido para negociação, a liquidar em até doze meses, ou quando a entidade não tem direito incondicional de diferir a liquidação por pelo menos doze meses. Ciclo operacional é o tempo entre a aquisição de ativos para processamento e sua realização em caixa; se não identificável, presume-se doze meses. Logo, item do ciclo operacional é circulante mesmo vencendo depois de doze meses. Ativos e passivos fiscais diferidos nunca são circulantes. Bem a ser usado e vendido no curto prazo vai ao circulante, não ao imobilizado."
    ]
   },
   {
    "titulo": "Critérios de classificação (NBC TG 26)",
    "lei": [
     "Critério · Ativo circulante · Passivo circulante",
     "Ciclo operacional normal: Realização esperada | Liquidação esperada",
     "Mantido para negociação: Sim | Sim",
     "Até 12 meses da data do balanço: Realizável | A liquidar",
     "Caixa e equivalentes: Sim | —",
     "Sem direito incondicional de diferir 12 meses: — | Sim",
     "Impostos diferidos: Nunca | Nunca"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Balanço patrimonial é demonstração obrigatória (art. 176, I, Lei 6.404).",
     "Ciclo operacional não identificável presume-se de doze meses.",
     "Item do ciclo operacional é circulante mesmo vencendo após doze meses.",
     "Passivo sem direito incondicional de adiar a liquidação por doze meses é circulante.",
     "Caixa e equivalentes de caixa são ativo circulante.",
     "Impostos diferidos não são classificados como circulantes.",
     "Resultado antes dos impostos não compõe o balanço."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "25.2": {
  "titulo": "Demonstração do Resultado do Exercício: estrutura, evidenciação, características e elaboração",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "A DRE (Lei 6.404, art. 187) discrimina: receita bruta e deduções (abatimentos e impostos sobre vendas); receita líquida, custo das mercadorias e serviços vendidos e lucro bruto; despesas com vendas, financeiras líquidas, gerais e administrativas; lucro operacional; resultado antes do IR; participações; lucro líquido e seu montante por ação. Logo, tributos sobre vendas são dedução da receita bruta, não despesa. Lucro bruto = receita líquida − CMV/CPV, sem despesas operacionais. A NBC TG 26 admite classificar despesas pela natureza ou pela função; quem adota a função deve divulgar também informação sobre a natureza. Na apuração, entram receitas ganhas e custos e despesas incorridos (competência), independentemente de caixa. Dividendos distribuídos e valor por ação não são rubricas da DRE: aparecem na DMPL ou notas. Venda de ações em tesouraria é movimento do PL, na DMPL."
    ]
   },
   {
    "titulo": "Estrutura resumida da DRE",
    "lei": [
     "Passo · Conta · Resultado",
     "1: Receita bruta − deduções | Receita líquida",
     "2: Receita líquida − CMV/CPV | Lucro bruto",
     "3: Lucro bruto − despesas operacionais | Lucro operacional",
     "4: ± outras receitas/despesas | Resultado antes do IR",
     "5: − IR e participações | Lucro líquido"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Impostos sobre vendas são deduções da receita bruta.",
     "Lucro bruto = receita líquida − custo das vendas.",
     "Despesas administrativas e comerciais ficam abaixo do lucro bruto.",
     "DRE pode usar método da natureza ou da função da despesa.",
     "Na função da despesa, divulga-se também a natureza.",
     "Dividendos e valor por ação vão à DMPL ou notas, não à DRE.",
     "Resultado segue a competência, não o caixa."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "25.5": {
  "titulo": "Demonstração do Fluxo de Caixa: obrigatoriedade, conceito, métodos de elaboração e forma de apresentação",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "A DFC (NBC TG 03; Lei 6.404, art. 176, IV) classifica os fluxos em atividades operacionais, de investimento e de financiamento. Caixa é numerário e depósitos disponíveis; equivalentes são aplicações de curto prazo, alta liquidez, conversíveis em montante conhecido e com insignificante risco de mudança de valor (em geral vencimento de três meses ou menos na aquisição). Operacional pode ser direto (recebimentos e pagamentos brutos) ou indireto (parte do lucro e ajusta variações de estoques/contas operacionais e itens sem efeito caixa, como depreciação, que é somada). Ganhos e perdas cambiais não realizados não são fluxo de caixa; o efeito do câmbio sobre caixa em moeda estrangeira aparece em separado. Venda de imobilizado: o valor recebido é fluxo de investimento; no método indireto, o ganho é subtraído e a perda somada ao lucro. Ex.: venda por 80 de bem com valor contábil 100 = perda de 20, somada no operacional; os 80 entram em investimento."
    ]
   },
   {
    "titulo": "Direto × indireto (atividades operacionais)",
    "lei": [
     "Aspecto · Direto · Indireto",
     "Ponto de partida: Recebimentos e pagamentos brutos | Lucro líquido/operacional",
     "Depreciação: Não aparece | Somada ao lucro",
     "Ganho na venda de imobilizado: Não aparece | Subtraído",
     "Perda na venda de imobilizado: Não aparece | Somada",
     "Total operacional: Igual | Igual"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "A DFC separa operacional, investimento e financiamento.",
     "Equivalente de caixa exige conversibilidade imediata e insignificante risco de valor.",
     "Método direto e indireto levam ao mesmo fluxo operacional.",
     "No indireto, depreciação é somada ao lucro.",
     "Ganho na venda de imobilizado é subtraído no indireto; perda é somada.",
     "Valor recebido na venda do imobilizado é fluxo de investimento.",
     "Efeito cambial sobre caixa em moeda estrangeira é apresentado em separado."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 },
 "27": {
  "titulo": "Análise das Demonstrações. Análise horizontal e indicadores de evolução. Índices e quocientes financeiros de estrutura, liquidez, rentabilidade e econômicos",
  "secs": [
   {
    "titulo": "Resumo teórico",
    "lei": [
     "Análise horizontal compara a mesma conta ao longo dos períodos: variação % = (valor atual ÷ valor-base − 1) × 100; no número-índice, base = 100. Ex.: vendas de 200 para 250 = 125 (variação de 25%). Análise vertical mostra cada conta como % de um total (ex.: custo ÷ receita líquida). Liquidez corrente = AC ÷ PC; seca = (AC − estoques) ÷ PC; imediata = disponível ÷ PC; geral = (AC + realizável a longo prazo) ÷ (PC + ELP). Estrutura: endividamento = capital de terceiros ÷ capital total (ou ÷ PL). Rentabilidade: margem líquida = lucro líquido ÷ receita líquida; ROE = lucro líquido ÷ PL. Para a banca, interprete o efeito: com receita constante, lucro bruto sobe se o custo cai; lucro líquido pode subir por ganho não operacional, como reversão de perda por recuperabilidade (que é ganho no resultado), sem mudar vendas. Resultado operacional negativo com receita financeira ainda indica operação desfavorável."
    ]
   },
   {
    "titulo": "Principais indicadores",
    "lei": [
     "Indicador · Fórmula · Mede",
     "Liquidez corrente: AC ÷ PC | Capacidade de pagar o curto prazo",
     "Liquidez seca: (AC − estoques) ÷ PC | Liquidez sem depender de estoques",
     "Endividamento: Capital de terceiros ÷ capital total | Dependência de terceiros",
     "Margem líquida: Lucro líquido ÷ receita líquida | Rentabilidade sobre vendas",
     "ROE: Lucro líquido ÷ PL | Retorno do acionista",
     "Análise horizontal: Valor atual ÷ valor-base | Evolução no tempo"
    ]
   },
   {
    "titulo": "Checklist de fixação",
    "lei": [
     "Análise horizontal compara períodos; vertical compara partes de um total.",
     "Liquidez corrente = AC ÷ PC.",
     "Liquidez seca exclui os estoques do ativo circulante.",
     "ROE = lucro líquido ÷ patrimônio líquido.",
     "Queda do custo maior que a da receita eleva o lucro bruto.",
     "Reversão de perda por recuperabilidade aumenta o lucro sem alterar as vendas.",
     "Resultado operacional negativo mostra operação desfavorável, mesmo com receita financeira."
    ]
   }
  ],
  "fontes": [
   [
    "Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente",
    ""
   ]
  ]
 }
};
