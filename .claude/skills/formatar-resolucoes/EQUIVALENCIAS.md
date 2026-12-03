# Dicionário de equivalências (matérias e assuntos)

Fonte única: `js/edital-equivalencias.js` (o site e a ferramenta `rotear_por_edital.js` usam o mesmo). O TEC, os editais e as listas da plataforma escrevem a mesma matéria e o mesmo assunto de jeitos diferentes; estas regras ligam um ao outro, valem para qualquer edital e crescem a cada concurso novo.

## Matérias: qual lista da plataforma cobre quais matérias do edital

| Lista da plataforma | Matérias do edital que ela cobre (qualquer nome abaixo) |
|---|---|
| AFO | direito financeiro, contabilidade publica, administracao financeira e orcamentaria, orcamento publico, financas publicas, afo |
| D.Tributário | direito tributario, legislacao tributaria, sistema tributario, d tributario |

As palavras-chave de cada lista também ficam em `CONC_CATALOGO` (js/concurso.js, campo `dir`).

## Assuntos: o que o assunto/enunciado da questão diz → que item do edital recebe

| Quando o assunto (ou o começo do enunciado) tem… | …a questão vai para o item do edital cujo texto tem… |
|---|---|
| `estagios? da receita\|fontes? da receita\|classificacao da receita\|receita publica\|receitas? correntes\|receitas? de capital` | `receita publica` |
| `estagios? da despesa\|despesa publica\|empenho\|liquidacao da despesa\|restos a pagar\|despesas? de exercicios anteriores\|credito adicional\|creditos? adicionais?` | `despesa publica` |
| `divida ativa` | `divida ativa\|divida publica` |
| `divida publica\|endividamento\|operacoes de credito\|credito publico` | `credito publico\|divida publica\|divida e endividamento` |
| `precatorio` | `precatorio` |
| `lei (n[º°o.]* ?)?4\.?320\|4320\/1964\|normas gerais de direito financeiro` | `4\.?320` |
| `\blrf\b\|responsabilidade fiscal\|lc (n[º°o.]* ?)?101\|complementar (n[º°o.]* ?)?101` | `responsabilidade fiscal\|101\/2000` |
| `ppa\b\|plano plurianual\|\bldo\b\|diretrizes orcamentarias\|\bloa\b\|lei orcamentaria\|leis orcamentarias\|principios orcamentarios\|processo orcamentario\|sistema e processo de orcamentacao\|ciclo orcamentario` | `orcamento publico\|leis orcamentarias\|principios orcamentarios` |
| `fiscalizacao financeira\|controle externo\|controle interno\|tribunal de contas` | `fiscalizacao financeira\|controle` |
| `transferencias? voluntarias?` | `transferencias voluntarias` |
| `variacoes patrimoniais\|\bvpa\b\|\bvpd\b` | `variacoes patrimoniais` |
| `demonstracao das variacoes patrimoniais\|\bdvp\b\|demonstracoes contabeis\|balanco patrimonial\|balanco orcamentario\|balanco financeiro` | `demonstracoes contabeis` |
| `mensuracao.*ativos?\|bases? de mensuracao\|custo historico\|valor justo\|custo de reposicao` | `mensuracao de ativos` |
| `mensuracao.*passivos?\|custo de liberacao\|custo de cumprimento\|preco presumido` | `mensuracao de passivos` |
| `estrutura conceitual\|nbc tsp\|caracteristicas qualitativas\|relatorios? contabeis de proposito geral` | `estrutura conceitual` |
| `conceitos?, objeto\|objeto e campo de aplicacao\|campo de aplicacao\|casp\|contabilidade aplicada ao setor publico` | `conceituacao, objeto\|campo de aplicacao` |
| `regime contabil\|regime de competencia` | `regime contabil` |
| `plano de contas\|pcasp` | `plano de contas` |
| `suprimento de fundos` | `suprimento de fundos` |
| `mcasp` | `mcasp` |
| `reparticao das receitas\|fundo de participacao\|\bfpm\b\|\bfpe\b\|lc (n[º°o.]* ?)?63\|complementar (n[º°o.]* ?)?63` | `reparticao das receitas` |
| `limitacoes constitucionais\|imunidades?\|anterioridade\|principio da legalidade tributaria\|vedacoes constitucionais` | `limitacoes constitucionais` |
| `competencia tributaria` | `competencia tributaria` |
| `obrigacao tributaria\|fato gerador` | `obrigacao tributaria\|fato gerador` |
| `lancamento` | `lancamento` |
| `suspensao da exigibilidade\|moratoria\|parcelamento\|depositos?` | `suspensao da exigibilidade` |
| `extincao do credito\|decadencia\|prescricao\|compensacao\|remissao\|transacao tributaria\|dacao em pagamento` | `extincao do credito` |
| `exclusao do credito\|isencao\|anistia` | `exclusao do credito` |
| `responsabilidade tributaria\|responsabilidade dos sucessores\|responsabilidade de terceiros\|responsabilidade por infracoes\|sujeito passivo` | `responsabilidade\|sujeicao ativa e passiva` |
| `garantias e privilegios\|privilegios do credito\|preferencias do credito` | `garantias e privilegios` |
| `administracao tributaria\|fiscalizacao tributaria\|sigilo fiscal\|informacoes fiscais\|certidoes` | `administracao tributaria\|sigilo fiscal\|certidoes` |
| `vigencia da legislacao\|aplicacao da legislacao\|interpretacao e integracao` | `vigencia da legislacao\|aplicacao da legislacao\|interpretacao e integracao` |
| `taxas? e contribuicao de melhoria\|contribuicao de melhoria` | `taxas e contribuicao de melhoria\|contribuicao de melhoria` |
| `\bicms\b\|lei kandir\|lc (n[º°o.]* ?)?87\|complementar (n[º°o.]* ?)?87` | `^(?!.*auditoria).*(\bicms\b\|kandir\|87\/1996)` |
| `\biss\b\|lc (n[º°o.]* ?)?116\|complementar (n[º°o.]* ?)?116\|imposto sobre servicos` | `^(?!.*auditoria).*(\biss\b\|116\/2003\|servicos de qualquer natureza)` |
| `simples nacional\|lc (n[º°o.]* ?)?123\|complementar (n[º°o.]* ?)?123\|microempresa\|empresa de pequeno porte` | `123\/2006\|simples nacional` |
| `confaz\|lc (n[º°o.]* ?)?24\b\|complementar (n[º°o.]* ?)?24\b\|lc (n[º°o.]* ?)?160\|complementar (n[º°o.]* ?)?160\|convenios? de icms` | `24\/1975\|160\/2017\|confaz` |
| `\biptu\b\|propriedade predial e territorial urbana` | `\biptu\b\|predial e territorial` |
| `\bipva\b\|propriedade de veiculos automotores` | `\bipva\b\|veiculos automotores` |
| `\bitcd\b\|causa mortis\|doacao` | `\bitcd\b\|causa mortis` |
| `\bitbi\b\|transmissao inter vivos` | `\bitbi\b\|inter vivos` |

## Como o site decide
1. Tira a matéria do TEC do começo do assunto ("Legislação Tributária Federal - …").
2. Casa por número de lei/decreto (ex.: LC 116/2003) e pelas regras acima; com número de lei no assunto só valem regras que citam número.
3. Norma citada que não consta do edital (RIR, LC 214/2025, IN da RFB) não casa: a questão fica "Fora do edital — …" (oculta pela chave Matérias do edital).
4. A questão cai em um item só; a lista da plataforma que cobre a matéria recebe todas (ex.: D.Tributário recebe Direito Tributário e Legislação Tributária).

## Como atualizar a cada edital novo
- Edital com matéria de nome novo: acrescente a linha em `EQUIV_MATERIAS` (e as palavras no `dir` do catálogo).
- Assunto do TEC que não casou: veja o relatório do `rotear_por_edital.js` (itens "sem item"), escreva a regra A (como o TEC escreve) e a B (como o item aparece no edital) em `EQUIV_ASSUNTOS`.
- Rode o teste: `node .claude/skills/formatar-resolucoes/rotear_por_edital.js <lista.md> <pasta> --concurso <id>` e confira o relatório.

## Direito Empresarial (adicionado em 03/12/2026, lista "D. Empresarial" do TEC, 200 questões)
Regras novas em `EQUIV_ASSUNTOS` (bloco "Direito Empresarial"): empresário (1.1.1), nome empresarial, prepostos, títulos de crédito (2.1 a 2.6), tipos de sociedade (3.1, 3.1.1, 3.2, 3.3, 3.4, 3.5, 3.6), contratos mercantis (4, 4.4.1), cooperativa (Direito Civil 15).
Novidade: o 4º elemento `true` da regra vale mesmo quando o assunto traz número de lei ou código (ex.: "arts. 966 a 971 do CC", "Lei nº 6.404/1976"); siglas de código (CC, CF, CP, CPC, CPP, CTN, CLT, CDC) não bloqueiam mais o casamento.
Sem item no edital SEEC (ficam "fora do edital", só separadas): Sociedade Dependente de Autorização (arts. 1.123 a 1.141 do CC).

## Direito Penal (adicionado em 03/12/2026, lista "D. Penal" do TEC, 165 questões + 16 inéditas)
Regras no fim de `EQUIV_ASSUNTOS` (todas `forte`): aplicação da lei penal (1), dolo e culpa (3), falsidade de títulos (4.1), crimes de funcionário público (5.1), Lei 8.137 (7), Lei 10.028 (8), Lei 8.429 (6). Itens 2 (Crime) e 9 (Infração administrativa) recebem só questões inéditas (rótulo exato `N item do edital`). Textos de lei para o pop-up ⚖️: `js/cp-texto.js`, `l8137-texto.js`, `l10028-texto.js`, `l8429-texto.js` (registrados em `LEI_FONTES`).

## Economia e Finanças Públicas (SEEC 2019, 03/12/2026)
Regras em `EQUIV_ASSUNTOS` (fim do arquivo): oferta/demanda, elasticidade, produção, custos, mercados, externalidades, bens públicos, teoria dos jogos → item 2 Microeconomia; conceitos macro → 3; regulação → 10 (instrumentos e recursos); incidência tributária → 11 Tributação; comércio internacional → 5; SFN → 4. Itens 6–9 e 12–22 vieram sem questão (listas futuras). Limite 50 por assunto (mais recentes); as cortadas ficam em arquivo à parte.
