# Auditoria: como a plataforma conta o que o edital cobre (RFB, 21/12/2026)

**Pergunta do usuário:** a análise considera todas as questões da plataforma, independentemente do concurso selecionado?
**Resposta curta: não.** Ela olha só a lista ligada à matéria do edital e só o **texto do rótulo do assunto**. Questões de outras listas e o conteúdo das questões não entram.

## 1. Como funciona hoje (código lido)
1. `concursoComparar` (js/concurso.js) decide **quais listas** aparecem para o concurso: nome da matéria, norma citada, palavra-chave ou escolha explícita do concurso. Lista não ligada some, mesmo com questões úteis.
2. `concursoEditalLinhas` monta os itens e subitens da matéria do edital (Anexo I).
3. `ligarTemasAoEdital` (js/telas.js) liga cada **assunto da lista** a **um** item do edital pelo maior número de palavras em comum (raiz de 5 letras, sem palavras genéricas; empate vai para o item de nível 1).
4. `concursoFaltantesDaMateria` diz FALTA para o item folha sem assunto ligado. É essa conta que gera "faltam N itens".
5. As questões vêm de `questoesDaMateria(m)`: **só a lista daquela matéria**.

## 2. Prova de que a conta é mecânica (reprodução exata)
Usei como assuntos da lista D.Tributário os rótulos das duas apostilas (Direito Tributário e Legislação Tributária) e rodei o mesmo código nos itens da RFB.
- **AFRFB:** 115 itens sem assunto = **18** em Direito Tributário + **97** em Legislação Tributária. É exatamente o "faltam 115" do print.
- **ATRFB:** 143 = 47 (Direito Tributário e Previdenciário) + 96 (Legislação Tributária).

## 3. Achados
**A. Escopo por lista.** Questão de outra lista (ex.: Constitucional sobre Sistema Tributário Nacional, AFO sobre receitas tributárias, Previdenciário) não conta para os itens de Direito Tributário da RFB. Só a "Varredura entre matérias" manual copia questões.
**B. Critério só pelo rótulo.** Não se usa enunciado nem o campo **Artigo** (⚖️). O rótulo do assunto vem do edital de origem da lista (SEEC-DF 2019), com outras palavras e outra estrutura.
**C. Taxonomia diferente.** A lista D.Tributário é do SEEC-DF: legislação do DF (ICMS-DF, ISS, IPTU, CIP, Decretos Distritais). A Legislação Tributária da RFB é federal (IR, IPI, IOF, PIS/Cofins, CSLL, ITR, Simples). Logo, a maior parte dos 97 FALTA em Legislação Tributária é **FALTA legítimo** (não há questão federal na lista).
**D. Falsos FALTA (o assunto existe, com outras palavras).** Dos 18 FALTA de Direito Tributário, pela leitura dos rótulos: 9 estão cobertos, 3 provavelmente cobertos e 6 realmente faltam.

| Item da RFB (FALTA) | Leitura | Assunto da lista que cobre |
|---|---|---|
| 2.1 Imunidades | coberto | 3.2 Limitações constitucionais do poder de tributar (84 questões) |
| 2.2 Princípios constitucionais tributários | coberto | 3.1 Princípios (45 questões) |
| 5 Tributos dos Estados e do DF; 6 Tributos dos Municípios | coberto | 4.6.2 Impostos da União, dos estados, do DF e dos municípios |
| 13.2 Constituição do crédito tributário | coberto | 19.1 Constituição do crédito tributário (mesmas palavras) |
| 13.4.1, 13.5.1, 13.6.1 Modalidades | coberto | Suspensão, Extinção e Exclusão do crédito (assuntos do nível pai) |
| 16.1 Fiscalização | coberto | 26.1 Fiscalização |
| 12.1 Conceito, 12.5 Substituição tributária, 13.1 Conceito | provável | Fato gerador / Responsabilidade tributária / Crédito tributário (não confirmado sem ler as questões) |
| 16.2 Dívida ativa, 20 Ilícito tributário, 21 Ação Cautelar Fiscal, 23.1 a 23.3 Elisão, evasão, abuso de formas | falta de verdade | não há assunto equivalente |

**E. Falsas ligações (cobertura que não existe).** O mesmo algoritmo liga assuntos a itens por coincidência de palavra, escondendo FALTA real. Exemplos: "5.6 Decreto Distrital nº 25.508" → item "Imposto sobre a Renda"; "6.1 Decreto Distrital nº 28.445" → "Imposto sobre a Propriedade Territorial Rural"; "5 Taxas e Contribuição de Melhoria" → "Contribuições Sociais"; "7.5 Tratados Internacionais" → "CIDE"; "3.1 Princípios" → "Obrigação tributária principal e acessória".
**F. Causas no código.**
- Empate vai para o item de **nível 1**: "19.1 Constituição do crédito tributário" foi para "13 Crédito tributário" e deixou "13.2 Constituição do crédito tributário" FALTA.
- A palavra **"constituição"** está na lista de genéricas (`CONC_GENERICAS`), então "Constituição do crédito" perde o ponto.
- Cada assunto liga a **um** item. Assunto do nível pai não cobre os filhos (2.1, 2.2, 13.4.1…).
- Não há **grau de confiança**: ligação por 1 palavra pesa igual à por 5.
- Não há relatório de ligações suspeitas.

## 4. Limites desta auditoria
- Li **rótulos**, não enunciados. Não tenho a exportação atual do site (só 3 listas); usei as apostilas como proxy dos assuntos.
- Os 97 FALTA de Legislação Tributária não foram revisados item a item; a leitura de "falta de verdade" vale para os federais, mas deve ser confirmada.
- Não medi o efeito de contar questões de outras listas (precisa da exportação completa).

## 5. Melhorias sugeridas (ordem de efeito)
1. **Pai cobre filhos:** assunto ligado a item pai cobre os subitens que a lista não detalha (resolve 2.1, 2.2, 13.4.1, 13.5.1, 13.6.1). Baixo esforço.
2. **Empate e palavras genéricas:** preferir o item mais específico quando o texto bate inteiro; não tratar "constituição" como genérica fora de "Constituição Federal". Baixo esforço.
3. **Ligação curada por concurso** (`ligacoes`: item → assuntos), feita por leitura semântica como a deste relatório, para casos como Impostos dos Estados/Municípios. Médio.
4. **Ligar por conteúdo:** usar o campo **Artigo** (norma + dispositivo) e o enunciado, não só o rótulo; os itens da RFB citam normas (Lei 8.397/1992 etc.). Médio-alto, maior efeito.
5. **Contar questões de todas as listas** por norma e artigo e mostrar no FALTA "há N questões em outra lista" com botão para copiar (a varredura entre matérias vira recurso da tela). Alto.
6. **Níveis no FALTA:** "sem questão", "coberto por assunto mais amplo", "abaixo de 10", "ok", em vez de só FALTA.
7. **Relatório de ligações suspeitas** (pontuação baixa, decreto distrital × item federal) e teste permanente que reproduza este número (115 = 18 + 97).
8. **Confiança visível:** marcar a ligação por 1 palavra como "provável".

## 6. O que mudou nesta entrega
Direito Tributário e Legislação Tributária ganharam **abas principais próprias** na tabela da RFB (flag `abasPorMateria`), cada uma com seus itens e seu "faltam N" (AFRFB: 18 e 97; ATRFB: 47 e 96). Os outros 6 concursos ficaram sem mudança no harness.

## 7. Melhorias 1 e 2 aplicadas (v887)
- **1. Assunto do item pai cobre os filhos:** vale só quando o assunto tem o MESMO tamanho do item pai (todas as palavras do assunto estão no texto do item pai, e o assunto reúne ao menos 60% das palavras do item), na mesma matéria do edital, e o assunto não é uma norma numerada (lei, decreto ou portaria nº N). Ex.: "Limitações constitucionais do poder de tributar" × item 2 cobre 2.1 Imunidades e 2.2 Princípios. **Teste que reprovou a 1ª versão:** com 60% das palavras do menor texto, "Princípios do direito tributário" cobria 35 subitens do item "Direito Tributário", e um decreto distrital "cobria" os subitens de IR e ITR; por isso a regra ficou mais estreita.
- **2. Empate:** vence o item cujo texto COMEÇA o assunto (ou o inverso) e, depois, o item cuja frase (2+ palavras) está contida no assunto; depois, nível 1. Corrigiu "Serviços públicos" (ia para "Servidores públicos") e "Contribuições" (ia para "Salário de contribuição"). A 1ª versão do empate (razão de comprimento) piorou "Bens" × "Regime de bens" e "Prestação de contas e responsabilidades" × "Responsabilidades"; foi trocada pelo critério do prefixo.
- **Resultado na RFB (AFRFB):** Direito Tributário de 18 para **9 FALTA**. Os 9 são lacunas reais: 5 Estados e DF, 6 Municípios, 13.1 Conceito, 16.2 Dívida ativa, 20 Ilícito tributário, 21 Ação Cautelar Fiscal, 23.1 a 23.3 (elisão, abuso de formas, interpretação econômica). Legislação Tributária: 97 para 96.
- **Antes × depois nos 6 concursos embutidos** (temas reais das listas ligadas, `js/treino-*.js`): sem mudança de ligação no DPDF, SEEC 2019 e CGU. Mudam o BCB (Serviços públicos agora no item 3.1) e a RFB (Serviços públicos no item 14, Contribuições no 2.8.1.1 e Regime jurídico-administrativo no 14.1.3, que é fraco). Entre as coberturas novas há assuntos do mesmo tamanho do item pai, por exemplo LINDB no item 1 e Agentes públicos no item 4 do SEEC, que passam a mostrar "✓ coberto por «assunto»".
- **Não conferi na tela do site** e a medição usa os temas de `js/treino-*.js`; listas importadas pelo usuário (Português, Economia, Contabilidade etc.) não entram na harness.

## 8. FALTA × outras listas (melhoria 5 e 4 em versão enxuta, v888)
- O chip **↗ N em outras listas** aparece ao lado do FALTA e conta as questões de todas as outras listas (`ALL_QUESTIONS`) que cobrem o item: **norma** do texto do item × campo Artigo (exata), **ligação curada** do concurso (`ligacoesNorma`, RFB: Estados/DF, Municípios, Dívida ativa, Ilícito tributário, Elisão, Abuso de formas e Interpretação econômica) e **assunto equivalente** de outra lista (provável). O title do chip lista matéria, quantidade e via.
- **Alcance medido nos editais embutidos:** só 28 de 1.678 linhas da RFB citam norma no texto (SES-DF 19 de 160, ABDI 101 de 1.024, DPDF 6 de 1.281), então a via por norma sozinha é pequena; a via curada e a do assunto equivalente cobrem o resto.
- **Teste:** harness com 20 mil questões sintéticas: índice 38 ms e 150 itens 49 ms; itens genéricos ("Conceito", "Ilícito tributário" sem curadoria) não geram falso positivo; CF e CTN sem artigo não entram. **Não medi com as listas reais do usuário** (só existem no navegador dele).
- **Outras formas** (não aplicadas): copiar as questões achadas para a matéria (varredura entre matérias, com relatório antes); ligar pelo enunciado (frase própria do item); `ligacoesNorma` para as demais matérias da RFB e dos outros concursos; relatório fixo "itens FALTA × questões em outras listas" por concurso.

