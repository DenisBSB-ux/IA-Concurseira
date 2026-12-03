/* DICIONÁRIO DE EQUIVALÊNCIAS (matérias e assuntos) — uma fonte só para o site e para as ferramentas de lista.
   O TEC, os editais e as listas da plataforma escrevem a mesma matéria/assunto de jeitos diferentes. Aqui ficam as regras que ligam um ao outro,
   independentes do edital (valem para qualquer concurso): o assunto/enunciado da questão casa com uma regra (A) e o item do edital casa com a outra (B).
   Atualize a cada edital novo: acrescente linhas em EQUIV_ASSUNTOS (e, se uma lista da plataforma cobre outra matéria do edital, em EQUIV_MATERIAS).
   Documentação e como estender: .claude/skills/formatar-resolucoes/EQUIVALENCIAS.md */

/* matéria do edital (texto sem acento) → lista da plataforma que a cobre. Várias matérias do edital podem apontar para a mesma lista:
   a lista é a mesma matéria vista por nomes diferentes. Usado junto com as palavras-chave do catálogo (CONC_CATALOGO.dir) em js/concurso.js. */
const EQUIV_MATERIAS = [
  { lista: 'AFO',          edital: ['direito financeiro', 'contabilidade publica', 'administracao financeira e orcamentaria', 'orcamento publico', 'afo'] },
  { lista: 'D.Tributário', edital: ['direito tributario', 'legislacao tributaria', 'sistema tributario', 'd tributario'] },
];

/* [regex sobre o assunto (e o início do enunciado) normalizado, regex sobre o texto do item do edital normalizado, peso opcional]
   Tudo em minúsculas e sem acento. Regras específicas para não casar item errado: prefira termos que só aparecem naquele assunto. */
const EQUIV_ASSUNTOS = [
  // ---- Direito Financeiro / AFO ----
  [/estagios? da receita|fontes? da receita|classificacao da receita|receita publica|receitas? correntes|receitas? de capital/, /receita publica/],
  [/estagios? da despesa|despesa publica|empenho|liquidacao da despesa|restos a pagar|despesas? de exercicios anteriores|credito adicional|creditos? adicionais?/, /despesa publica/],
  [/divida ativa/, /divida ativa|divida publica/],
  [/divida publica|endividamento|operacoes de credito|credito publico/, /credito publico|divida publica|divida e endividamento/],
  [/precatorio/, /precatorio/],
  [/lei (n[º°o.]* ?)?4\.?320|4320\/1964|normas gerais de direito financeiro/, /4\.?320/],
  [/\blrf\b|responsabilidade fiscal|lc (n[º°o.]* ?)?101|complementar (n[º°o.]* ?)?101/, /responsabilidade fiscal|101\/2000/],
  [/ppa\b|plano plurianual|\bldo\b|diretrizes orcamentarias|\bloa\b|lei orcamentaria|leis orcamentarias|principios orcamentarios|processo orcamentario|sistema e processo de orcamentacao|ciclo orcamentario/, /orcamento publico|leis orcamentarias|principios orcamentarios/],
  [/fiscalizacao financeira|controle externo|controle interno|tribunal de contas/, /fiscalizacao financeira|controle/],
  [/transferencias? voluntarias?/, /transferencias voluntarias/],
  // ---- Contabilidade Pública (MCASP / NBC TSP) ----
  [/variacoes patrimoniais|\bvpa\b|\bvpd\b/, /variacoes patrimoniais/],
  [/demonstracao das variacoes patrimoniais|\bdvp\b|demonstracoes contabeis|balanco patrimonial|balanco orcamentario|balanco financeiro/, /demonstracoes contabeis/],
  [/mensuracao.*ativos?|bases? de mensuracao|custo historico|valor justo|custo de reposicao/, /mensuracao de ativos/],
  [/mensuracao.*passivos?|custo de liberacao|custo de cumprimento|preco presumido/, /mensuracao de passivos/],
  [/estrutura conceitual|nbc tsp|caracteristicas qualitativas|relatorios? contabeis de proposito geral/, /estrutura conceitual/],
  [/conceitos?, objeto|objeto e campo de aplicacao|campo de aplicacao|casp|contabilidade aplicada ao setor publico/, /conceituacao, objeto|campo de aplicacao/],
  [/regime contabil|regime de competencia/, /regime contabil/],
  [/plano de contas|pcasp/, /plano de contas/],
  [/suprimento de fundos/, /suprimento de fundos/],
  [/mcasp/, /mcasp/],
  // ---- Direito Tributário / Legislação Tributária ----
  [/reparticao das receitas|fundo de participacao|\bfpm\b|\bfpe\b|lc (n[º°o.]* ?)?63|complementar (n[º°o.]* ?)?63/, /reparticao das receitas/],
  [/limitacoes constitucionais|imunidades?|anterioridade|principio da legalidade tributaria|vedacoes constitucionais/, /limitacoes constitucionais/],
  [/competencia tributaria/, /competencia tributaria/],
  [/obrigacao tributaria|fato gerador/, /obrigacao tributaria|fato gerador/],
  [/lancamento/, /lancamento/],
  [/suspensao da exigibilidade|moratoria|parcelamento|depositos?/, /suspensao da exigibilidade/],
  [/extincao do credito|decadencia|prescricao|compensacao|remissao|transacao tributaria|dacao em pagamento/, /extincao do credito/],
  [/exclusao do credito|isencao|anistia/, /exclusao do credito/],
  [/responsabilidade tributaria|responsabilidade dos sucessores|responsabilidade de terceiros|responsabilidade por infracoes|sujeito passivo/, /responsabilidade|sujeicao ativa e passiva/],
  [/garantias e privilegios|privilegios do credito|preferencias do credito/, /garantias e privilegios/],
  [/administracao tributaria|fiscalizacao tributaria|sigilo fiscal|informacoes fiscais|certidoes/, /administracao tributaria|sigilo fiscal|certidoes/],
  [/vigencia da legislacao|aplicacao da legislacao|interpretacao e integracao/, /vigencia da legislacao|aplicacao da legislacao|interpretacao e integracao/],
  [/taxas? e contribuicao de melhoria|contribuicao de melhoria/, /taxas e contribuicao de melhoria|contribuicao de melhoria/],
  [/\bicms\b|lei kandir|lc (n[º°o.]* ?)?87|complementar (n[º°o.]* ?)?87/, /^(?!.*auditoria).*(\bicms\b|kandir|87\/1996)/],
  [/\biss\b|lc (n[º°o.]* ?)?116|complementar (n[º°o.]* ?)?116|imposto sobre servicos/, /^(?!.*auditoria).*(\biss\b|116\/2003|servicos de qualquer natureza)/],
  [/simples nacional|lc (n[º°o.]* ?)?123|complementar (n[º°o.]* ?)?123|microempresa|empresa de pequeno porte/, /123\/2006|simples nacional/],
  [/confaz|lc (n[º°o.]* ?)?24\b|complementar (n[º°o.]* ?)?24\b|lc (n[º°o.]* ?)?160|complementar (n[º°o.]* ?)?160|convenios? de icms/, /24\/1975|160\/2017|confaz/],
  [/\biptu\b|propriedade predial e territorial urbana/, /\biptu\b|predial e territorial/],
  [/\bipva\b|propriedade de veiculos automotores/, /\bipva\b|veiculos automotores/],
  [/\bitcd\b|causa mortis|doacao/, /\bitcd\b|causa mortis/],
  [/\bitbi\b|transmissao inter vivos/, /\bitbi\b|inter vivos/],
  // ---- Direito Empresarial (4º elemento true = vale mesmo com número de lei/código no assunto) ----
  [/empresario: da (caracterizacao|inscricao|capacidade)|empresario: da caracterizacao|empresario: da capacidade/, /conceito, caracterizacao, inscricao, capacidade/, 0, true],
  [/nome empresarial|estabelecimento empresarial|registro de empresas/, /nome empresarial/, 0, true],
  [/prepostos?/, /prepostos/, 0, true],
  [/titulos? de credito: conceito|titulos? de credito no codigo civil/, /classificacao dos titulos de credito/, 0, true],
  [/atos cambiarios|saque|endosso|\baval\b|aceite/, /letra de cambio/, 0, true],
  [/nota promissoria|commercial papers/, /nota promissoria/, 0, true],
  [/duplicata/, /duplicata/, 0, true],
  [/protesto/, /protesto/, 0, true],
  [/\bcheque/, /\bcheque/, 0, true],
  [/sociedade: conceito, classificacao|disposicoes gerais.*arts?\. 981/, /conceito de sociedades/, 0, true],
  [/sociedade simples|sociedade em comum|conta de participacao|nome coletivo|comandita simples/, /sociedades simples e empresarias/, 0, true],
  [/sociedade limitada/, /sociedade limitada/, 0, true],
  [/sociedade cooperativa/, /cooperativas/, 0, true],
  [/companhia ou sociedade anonima|\bacoes\b|debentures|assembleia geral|acionistas|constituicao da companhia|capital social|sociedade anonima|sociedades? coligadas|grupo de sociedades|comandita por acoes|sociedade anonima do futebol|\bsaf\b/, /sociedade anonima/, 0, true],
  [/disposicoes finais e transitorias|consorcio/, /lei federal n.? ?6\.?404/, 0, true],
  [/operacoes societarias/, /operacoes societarias/, 0, true],
  [/dissolucao, liquidacao e extincao/, /dissolucao e liquidacao/, 0, true],
  [/representacao, comissao, concessao, distribuicao e agencia/, /^contratos mercantis$|^caracteristicas$/, 0, true],
  [/arrendamento mercantil|leasing/, /arrendamento mercantil/, 0, true],
  [/alienacao fiduciaria/, /alienacao fiduciaria/, 0, true],
  [/franquia|franchising/, /franquia/, 0, true],
  [/compra e venda mercantil/, /compra e venda mercantil/, 0, true],
  [/falencia|recuperacao judicial|11\.?101/, /11\.?101|falimentar/, 0, true],
  // ---- Direito Penal (SEEC 2019) ----
  [/extraterritorialidade|territorialidade|lugar do crime|tempo do crime|lei excepcional|conflitos? de leis penais|contagem dos prazos|conflito aparente|pena cumprida no estrangeiro|arts?\. (1|2|3|4|5|6|7|8|10|11|12)o do cp/, /^aplicacao da lei penal$/, 0, true],
  [/dolo, culpa|preterdolo|arts?\. 18 e 19/, /^dolo e culpa$/, 0, true],
  [/falsidade|falsific|moeda falsa|falsa identidade|fe publica|falso reconhecimento|atestado|certidao\/atestado/, /^falsidade de titulos/, 0, true],
  [/peculato|corrupcao|concussao|excesso de exacao|prevaricacao|condescendencia|funcionario publico|resistencia|desobediencia|trafico de influencia|abandono de funcao|emprego irregular|insercao de dados falsos|sonegacao de contribuicao|administracao em geral|particular contra a administracao/, /^crimes praticados por funcionario publico/, 0, true],
  [/8\.?137|ordem tributaria/, /^lei federal n.{1,3}8\.?137/, 0, true],
  [/10\.?028|infracao administrativa contra as leis de financas/, /^lei federal n.{1,3}10\.?028/, 0, true],
  [/8\.?429|improbidade/, /^lei federal n.{1,3}8\.?429/, 0, true],
  // ---- Economia e Finanças Públicas (SEEC 2019) ----
  [/escassez|conceito de economia|curva de possibilidades|custo de oportunidade/, /introducao geral/, 0, true],
  [/demanda e oferta|elasticidade|^producao$|\bproducao$|custos|concorrencia perfeita|monopolio|oligopolio|concorrencia monopolistica|tipos de estrutura|preferencias e curvas|equilibrio do consumidor|efeitos renda|eficiencia nas trocas|eficiencia \(ou otimo\)|externalidades|bens publicos|informacoes assimetricas|teoria dos jogos|economia comportamental|mercado de fatores/, /microeconomia/, 0, true],
  [/conceitos e identidades macro|conceitos basicos da macroeconomia/, /macroeconomia/, 0, true],
  [/teoria da regulacao/, /instrumentos e recursos da economia publica/, 0, true],
  [/incidencia tributaria/, /^financas publicas . tributacao$/, 0, true],
  [/politicas de comercio internacional/, /comercio exterior/, 0, true],
  [/sistema financeiro nacional/, /moeda e credito/, 0, true],
];
