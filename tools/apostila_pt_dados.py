# -*- coding: utf-8 -*-
"""Conteúdo da apostila de Língua Portuguesa (fonte única).
Gera: js/doutrina-pt.js (fichas do pop-up 📖) e a apostila em .md/.docx/.pdf (tools/gerar_apostila_pt.py).
Texto próprio, resumido, a partir de material público (links em cada ficha). Pontos controvertidos levam "(conferir)".
Marcas: ==destaque==, **negrito**."""
TM = 'https://www.todamateria.com.br/'
def F(slug, rotulo): return [rotulo, TM + slug + '/']

FICHAS = {}

FICHAS['interpretacao'] = dict(titulo='Interpretação de textos', peso=259, secs=[
 dict(titulo='O que o item cobra', lei=[
  'A resposta está ==no texto==: dita, pressuposta ou inferível. A banca troca a **força** da informação.',
  'Compreensão: o que está escrito. Inferência: conclusão que o texto **autoriza**. Extrapolação: conclusão que o texto **não** autoriza. Contradição: o contrário do que o texto afirma.'],
  peg='Item certo repete ou parafraseia o texto; item errado extrapola, contradiz ou muda a força (“sempre”, “nunca”, “todos”, “somente”).'),
 dict(titulo='Os cinco erros mais comuns do item errado', lei=[
  '1) **Absoluto** onde o texto relativiza (“em geral”, “muitas vezes”).',
  '2) **Troca de sujeito**: quem faz × quem sofre a ação.',
  '3) **Inversão de causa e consequência**.',
  '4) **Opinião do autor × opinião citada**: o autor só relata a de terceiros.',
  '5) **Ideia central × detalhe**: um item verdadeiro sobre um detalhe não responde “qual é a tese”.']),
 dict(titulo='Pressuposto, subentendido e ironia', lei=[
  '**Pressuposto** vem marcado por palavras: “ainda” (antes era diferente), “deixou de” (antes fazia), “até” (inclusão surpreendente), “só” (exclusão).',
  '**Subentendido** é a ideia sugerida, sem marca: depende do contexto e não deve ser tratado como afirmação do autor.',
  '**Ironia** diz o contrário do que quer comunicar; o contexto desmente a frase.']),
 dict(titulo='Método em 4 passos', lei=[
  '(1) Leia o item antes do texto. (2) Ache o trecho. (3) Compare palavra a palavra: quantificador, tempo verbal, conectivo, sujeito. (4) Pergunte: “o texto autoriza isto?”.',
  'Ordenação de parágrafos: ache o parágrafo de abertura (apresenta o tema, não retoma nada), depois siga os conectores e as retomadas (“essa”, “contudo”, “assim”).']),
 ], fontes=[['Método próprio de resolução de itens de interpretação (síntese; conferir com seu professor/manual)','']])

FICHAS['reescrita'] = dict(titulo='Reescrita, substituição e formalidade', peso=111+6+7+4+7, secs=[
 dict(titulo='Checklist de equivalência', lei=[
  'A nova frase deve manter: **(1)** o sentido; **(2)** a relação lógica (o conector novo diz o mesmo); **(3)** regência, concordância e crase; **(4)** a pontuação (restritiva × explicativa); **(5)** o registro; **(6)** a referência dos pronomes; **(7)** a correlação de tempos verbais.'],
  peg='Trocar “mas” por “portanto”, “embora” por “porque” ou plural por singular muda o sentido ou a gramática.'),
 dict(titulo='Equivalências que valem', lei=[
  'Voz ativa ⇄ passiva: *A banca elaborou a prova* ⇄ *A prova foi elaborada pela banca* (agente da passiva).',
  'Oração desenvolvida ⇄ reduzida: *Quando chegou, ligou* ⇄ *Ao chegar, ligou*.',
  'Concessão: *Apesar de cansado, trabalhou* ⇄ *Embora estivesse cansado, trabalhou*.',
  'Causa: *porque, já que, visto que, uma vez que, como* (no início).'],
  peg='Mudar o sujeito de posição pode exigir nova concordância; dividir um período exige repetir ou substituir o sujeito sem criar ambiguidade.'),
 dict(titulo='Paralelismo', lei=[
  'Termos coordenados têm a **mesma estrutura**: *Gosta de ler e de dançar* (os dois pedem “de”) e não *gosta de ler e dançar*.',
  'Em enumeração, todos os itens no mesmo tipo: todos substantivos, todos infinitivos, todos orações.']),
 dict(titulo='Registro formal × informal', lei=[
  'Norma culta formal: sem gíria, abreviação informal ou contração coloquial; concordância, regência e pontuação padrão; impessoalidade nos textos oficiais.',
  '*a gente vai* → *nós iremos*; *tá* → *está*; *pra* → *para*; *a nível de* → *em nível de* ou *quanto a* (conferir).',
  'Pronomes de tratamento (*Vossa Excelência*, *Vossa Senhoria*): verbo na 3ª pessoa; *Vossa* se fala **com** a pessoa, *Sua* se fala **dela**.']),
 ], fontes=[F('vozes-verbais', 'Toda Matéria · vozes verbais'), F('sinonimos', 'Toda Matéria · sinônimos')])

FICHAS['coesao'] = dict(titulo='Coesão, coerência, conjunções e pronomes de retomada', peso=89+44+6+6+4+2+9+8, secs=[
 dict(titulo='Coesão e coerência', lei=[
  '**Coesão** = ligação gramatical entre as partes do texto. **Coerência** = sentido global, sem contradição.',
  'Recursos de coesão: pronomes, sinônimos e hiperônimos, elipse, repetição, conectores, advérbios (“lá”, “então”).']),
 dict(titulo='Anáfora e catáfora', lei=[
  '**Anáfora**: retoma algo já dito (*Maria chegou. ==Ela== sorriu.*). **Catáfora**: anuncia algo que vem depois (*Só quero ==isto==: paz.*).',
  'Este/esta/isto apontam para o que **vem** (ou está perto); esse/essa/isso, para o que **já foi dito**; aquele, para o mais distante. Em retomada de dois termos: *este* = o último citado; *aquele* = o primeiro.'],
  peg='Pergunta clássica: a que termo o pronome se refere? Teste: troque o pronome pelo termo e veja se o sentido se mantém.'),
 dict(titulo='Conectores e a relação que criam', lei=[
  'Adição: e, nem, além disso. Oposição: mas, porém, contudo, todavia, no entanto.',
  'Concessão (cede, mas **não impede**): embora, ainda que, mesmo que, conquanto, apesar de. Condição: se, caso, desde que, a menos que.',
  'Causa: porque, já que, visto que, uma vez que. Consequência: de modo que, tanto que. Conclusão: logo, portanto, por isso. Finalidade: para que, a fim de que.',
  'Tempo: quando, enquanto, assim que. Comparação: como, tal qual. Conformidade: conforme, segundo. Proporção: à medida que, quanto mais… mais.'],
  peg='Trocar o conector muda o sentido. *Embora* ≠ *portanto*; *ainda que* (concessão) ≠ *desde que* (condição). “Pois” antes do verbo = explicação; depois do verbo = conclusão.'),
 dict(titulo='Pronomes relativos e o vocábulo “que”', lei=[
  'O pronome relativo retoma um termo antecedente e tem **função sintática** na oração que introduz (sujeito, objeto, adjunto…): *O livro ==que== li* (objeto direto de “li”).',
  '**Cujo** concorda com o possuído e **nunca** leva artigo depois: *o autor cujo livro li*. **Onde** = lugar em que; **aonde** = lugar a que.',
  '“Que”: pronome relativo (troca por “o qual”), conjunção integrante (*Disse que viria*), conjunção comparativa (*mais que*), partícula de realce (*Eu é que fiz*).',
  '“Como”: advérbio (*Como vai?*) ou conjunção (causal, comparativa, conformativa).']),
 dict(titulo='Correlação de tempos e modos', lei=[
  '*Se eu tivesse tempo, iria* (imperfeito do subjuntivo + futuro do pretérito). *Se eu tiver tempo, irei* (futuro do subjuntivo + futuro do presente).',
  'Futuro do subjuntivo de verbos irregulares: *se eu vir*, *se ele vier*, *quando você puser*, *se ele fizer*, *quando eu trouxer*, *se ele mantiver*. Formas como “se ele ver” ou “se você trazer” estão erradas nesse tempo.']),
 ], fontes=[F('coesao-e-coerencia', 'Toda Matéria · coesão e coerência'), F('pronomes-relativos', 'Toda Matéria · pronomes relativos'), F('tempos-e-modos-verbais', 'Toda Matéria · tempos e modos verbais')])

FICHAS['tipologia'] = dict(titulo='Tipologia, gêneros, discurso e funções da linguagem', peso=71+2+15+13, secs=[
 dict(titulo='Tipo × gênero', lei=[
  '**Tipo (sequência)**: forma de organização do trecho. Narração (fatos no tempo), descrição (características), dissertação (tese e argumentos), exposição (explica, sem tese), injunção (ordem ou instrução).',
  '**Gênero**: formato social do texto (notícia, editorial, artigo de opinião, crônica, carta, ofício, parecer, bula, anúncio, tira…).'],
  peg='Um mesmo gênero mistura tipos (a notícia tem narração e exposição). Pergunta sobre gênero olha finalidade e suporte; sobre tipo, a organização do trecho.'),
 dict(titulo='Elementos da comunicação e funções da linguagem', lei=[
  'Emissor, receptor, mensagem, canal, código e referente. A função depende do **foco**:',
  '**Referencial** (referente, informar), **emotiva** (emissor, 1ª pessoa), **apelativa/conativa** (receptor, imperativo e vocativo), **poética** (a própria mensagem, forma), **fática** (canal, testar o contato), **metalinguística** (o código, a língua falando da língua).']),
 dict(titulo='Discurso direto, indireto e indireto livre', lei=[
  '**Direto**: reproduz a fala com travessão ou aspas. **Indireto**: o narrador reconta, com verbo de dizer e “que”, e muda pessoas, tempos e pronomes (*Disse que iria*).',
  '**Indireto livre**: mistura voz do narrador e do personagem, sem verbo de dizer nem marcas.']),
 dict(titulo='Variação linguística', lei=[
  'Variação **regional** (dialetos), **histórica** (tempo), **social** (grupo, escolaridade) e **de registro** (formal e informal, conforme a situação).',
  'Neologismos (palavras novas) e estrangeirismos (palavras de outras línguas) não são “erro” em si: dependem do registro e do contexto.']),
 ], fontes=[F('tipologia-textual', 'Toda Matéria · tipologia textual'), F('generos-textuais', 'Toda Matéria · gêneros textuais'), F('funcoes-da-linguagem', 'Toda Matéria · funções da linguagem'), F('variacoes-linguisticas', 'Toda Matéria · variações linguísticas')])

FICHAS['pontuacao'] = dict(titulo='Pontuação', peso=51+2, secs=[
 dict(titulo='Vírgula: quando NÃO usar', lei=[
  'Entre **sujeito e verbo** (*Os alunos, estudaram* ✗), entre **verbo e complemento**, entre nome e complemento nominal, entre oração principal e subordinada **substantiva** (*Disse, que viria* ✗).']),
 dict(titulo='Vírgula: quando usar', lei=[
  'Separar elementos de mesma função em enumeração; isolar **vocativo**, **aposto explicativo**, **adjunto adverbial deslocado** longo e **intercalações**.',
  'Isolar conjunções adversativas, conclusivas e explicativas deslocadas (*Ele é, portanto, o responsável*); marcar **elipse do verbo** (*Eu gosto de café; ela, de chá*).',
  'Separar orações **adjetivas explicativas** e adverbiais antepostas (*Quando chegou, tudo mudou*).'],
  peg='A vírgula **muda o sentido**: *Os alunos que estudaram passaram* (restritiva: só estes) × *Os alunos, que estudaram, passaram* (explicativa: todos).'),
 dict(titulo='Outros sinais', lei=[
  '**Ponto e vírgula**: itens longos de enumeração; pausa maior que a vírgula. **Dois-pontos**: anuncia enumeração, explicação ou citação.',
  '**Travessão**: ideia intercalada (como as vírgulas, com mais ênfase) ou fala em diálogo. **Parênteses**: informação acessória. **Reticências**: suspensão ou supressão. **Aspas**: citação, ironia, estrangeirismo, termo em destaque.']),
 ], fontes=[F('sinais-de-pontuacao', 'Toda Matéria · sinais de pontuação')])

FICHAS['concordancia'] = dict(titulo='Concordância verbal e nominal', peso=49+10+10, secs=[
 dict(titulo='Verbal: sujeito composto e coletivo', lei=[
  'Sujeito composto **anteposto**: plural. **Posposto**: plural **ou** concorda com o mais próximo. Ligado por “ou”: singular se há **exclusão**; plural se há soma. Com “nem”: plural.',
  'Coletivo: singular (*A multidão gritou*). Partitivo (“a maioria dos…”, “grande parte de…”): singular **ou** plural.',
  '“Mais de um” e “cerca de / mais de + numeral”: o verbo concorda com o **numeral**. Porcentagem: *25% dos alunos faltou/faltaram*; *1% faltou*.']),
 dict(titulo='Verbal: relativos, impessoais, “se” e “ser”', lei=[
  '“Que” relativo: concorda com o antecedente (*Fui eu que levei*). “Quem”: 3ª singular ou concorda com o antecedente. “Um dos que”: plural preferido (singular aceito: conferir).',
  '**Haver** = existir e **haver/fazer** de tempo decorrido: singular (*Há problemas; Faz dez anos*). **Existir** é pessoal: concorda (*Existem problemas*).',
  '“Se” apassivador: concorda com o sujeito (*Vendem-se casas*). “Se” de indeterminação (verbo sem objeto direto): singular (*Precisa-se de funcionários*).',
  'Horas e datas: o verbo concorda com o numeral (*Deram duas horas; São duas horas*). Pronomes de tratamento: 3ª pessoa.'],
  peg='Ache primeiro o **núcleo do sujeito**; o termo que vem depois de “de” não manda no verbo. Sujeito oracional (uma oração inteira): verbo no singular.'),
 dict(titulo='Nominal', lei=[
  'Adjetivo concorda com o substantivo. Um adjetivo para vários substantivos: **anteposto** concorda com o mais próximo; **posposto** vai ao plural ou concorda com o mais próximo.',
  '“É proibido / necessário / bom / preciso”: **invariáveis** sem artigo no sujeito (*É proibido entrada*); com artigo, concordam (*É proibida a entrada*).',
  'Variam: anexo, incluso, mesmo, próprio, obrigado, quite, leso. “Meio” advérbio e “bastante” advérbio: invariáveis (*meio cansada; bastante cansadas*). “Só” = somente: invariável. Cores compostas: só o último elemento varia; *cor de + substantivo*, invariável.']),
 ], fontes=[F('concordancia-verbal', 'Toda Matéria · concordância verbal'), F('concordancia-nominal', 'Toda Matéria · concordância nominal')])

FICHAS['crase'] = dict(titulo='Crase', peso=34, secs=[
 dict(titulo='O que é e o teste', lei=[
  '**Crase** = preposição **a** + artigo **a(s)** (ou + aquele(s), aquela(s), aquilo, ou + o “a” de “a qual”).',
  'Teste da troca por masculino: se aparecer **“ao”**, há crase (*Fui à escola* → *Fui ao colégio*). Teste de lugares: *volto **da** Bahia* ⇒ *vou **à** Bahia*; *volto **de** Roma* ⇒ *vou **a** Roma*.']),
 dict(titulo='Há crase', lei=[
  'Palavra feminina com artigo (*Fui à escola*); locuções femininas (*à noite, às vezes, às pressas, à direita, à medida que, à vontade*); horas (*às oito, à uma*); *aquele/aquela/aquilo*; *a qual/as quais*; “à moda de”, “à maneira de” (mesmo subentendidas).',
  'Distância determinada: *a 5 m* (sem crase); *à distância de 5 m* (com crase).']),
 dict(titulo='Não há crase', lei=[
  'Antes de palavra **masculina** (*a pé, a cavalo*); de **verbo**; de **pronomes pessoais**, de tratamento (exceto senhora, senhorita, dona) e demonstrativos *este, esse, isto, isso*; de artigo indefinido; de palavras no **plural** só com “a” (*vou a festas*); em expressões de palavras repetidas (*cara a cara*).',
  'Nome de cidade sem artigo (*vou a Brasília*); **casa** sem adjetivo (*voltei a casa*); **terra** = solo (*chegou a terra*).']),
 dict(titulo='Facultativa e pegadinhas', lei=[
  'Facultativo: antes de possessivo feminino singular (*Falei a/à minha mãe*), de nome próprio feminino e depois de **até** (*até a/à praia*).',
  'Pegadinhas: verbo que **não** pede “a” (*gosto à música* ✗: gostar **de**); “a prazo” (masculino, sem crase) × “à vista” (locução feminina, com crase); “há” (tempo passado) × “a” (futuro).']),
 ], fontes=[F('crase', 'Toda Matéria · crase')])

FICHAS['verbos'] = dict(titulo='Verbos: tempos, modos, locuções e vozes', peso=28+3+3+4+2, secs=[
 dict(titulo='Modos e tempos', lei=[
  '**Indicativo** (fato, certeza), **subjuntivo** (hipótese, desejo, dúvida) e **imperativo** (ordem). Tempos: presente, pretérito (perfeito, imperfeito, mais-que-perfeito) e futuro (do presente e do pretérito).',
  'Subjuntivo: presente, pretérito imperfeito e futuro. Reconhecimento: forma em **-asse/-esse/-isse** = imperfeito do subjuntivo; **-ria** = futuro do pretérito do indicativo.'],
  peg='“Se” + imperfeito do subjuntivo pede futuro do pretérito (*Se estudasse, passaria*); “se/quando” + futuro do subjuntivo pede futuro do presente (*Se estudar, passará*).'),
 dict(titulo='Locução verbal', lei=[
  'Auxiliar (flexionado) + principal (infinitivo, gerúndio ou particípio): *vai estudar, está estudando, tem estudado*. A locução forma **um só** predicado.']),
 dict(titulo='Vozes', lei=[
  '**Ativa**: o sujeito pratica a ação. **Passiva analítica**: ser + particípio (*A prova foi elaborada pela banca*). **Passiva sintética**: verbo + “se” (*Elaborou-se a prova*). **Reflexiva**: o sujeito pratica e sofre a ação (*Ele se feriu*).',
  'Só verbos **transitivos diretos** têm voz passiva.']),
 ], fontes=[F('tempos-e-modos-verbais', 'Toda Matéria · tempos e modos verbais'), F('vozes-verbais', 'Toda Matéria · vozes verbais')])

FICHAS['figuras'] = dict(titulo='Figuras de linguagem, sentido e vícios', peso=27+20+6+2, secs=[
 dict(titulo='Denotação e conotação', lei=[
  '**Denotação**: sentido literal, dicionarizado. **Conotação**: sentido figurado, que depende do contexto (*coração de ouro* = generoso).']),
 dict(titulo='Figuras mais cobradas', lei=[
  '**Metáfora**: comparação implícita (*Aquele homem é uma pedra*). **Comparação**: com conectivo (*forte como uma pedra*). **Metonímia**: troca por relação de proximidade (*Li Machado de Assis*: autor pela obra).',
  '**Antítese**: palavras de sentidos opostos (*Amor e ódio*). **Paradoxo**: ideias contraditórias na aparência (*Nada tenho, mas tudo me basta*). **Hipérbole**: exagero. **Eufemismo**: suaviza (*partiu desta vida*). **Ironia**: diz o contrário do que pensa.',
  '**Prosopopeia/personificação**: atribui ação humana a ser não humano. **Gradação**: sequência crescente ou decrescente. **Elipse**: omissão de termo. **Pleonasmo**: redundância com valor expressivo. **Aliteração**: repetição de consoantes; **assonância**: de vogais.']),
 dict(titulo='Polissemia e vícios de linguagem', lei=[
  '**Polissemia**: uma palavra com vários sentidos (*manga* da camisa e da fruta). Homonímia: palavras distintas, grafia ou som iguais.',
  'Vícios: **ambiguidade** (duplo sentido involuntário), **pleonasmo vicioso** (*subir para cima*), **cacofonia** (som desagradável: *vou-me já*), **barbarismo** e **estrangeirismo** desnecessário.']),
 ], fontes=[F('figuras-de-linguagem', 'Toda Matéria · figuras de linguagem'), F('polissemia', 'Toda Matéria · polissemia'), F('vicios-de-linguagem', 'Toda Matéria · vícios de linguagem')])

FICHAS['semantica'] = dict(titulo='Semântica: significação, sinônimos e parônimos', peso=43+41+19+7, secs=[
 dict(titulo='Relações de sentido', lei=[
  '**Sinonímia** (mesmo sentido), **antonímia** (contrário), **hiperonímia/hiponímia** (todo e parte: *animal ⊃ cachorro*), **polissemia** (vários sentidos), **homonímia** (palavras diferentes iguais na forma), **paronímia** (parecidas na forma, sentidos diferentes).'],
  peg='Sinônimos dependem do **contexto**; a troca de palavra muda regência e concordância (*assistir ao filme* ⇒ *ver o filme*).'),
 dict(titulo='Homônimos e parônimos frequentes', lei=[
  'cassar (anular) × caçar (perseguir) · concertar (harmonizar) × consertar (reparar) · descriminar (tornar lícito) × discriminar (separar, tratar diferente) · emergir (vir à tona) × imergir (mergulhar) · eminente (elevado) × iminente (prestes a acontecer) · infringir (violar) × infligir (aplicar pena) · tráfego × tráfico.']),
 dict(titulo='Como resolver “significado no contexto”', lei=[
  'Substitua a palavra pela alternativa e veja se o **sentido da frase inteira** se mantém; descarte a alternativa que só serve ao sentido “de dicionário”. Cuidado com palavras de valor **conotativo** e com operadores argumentativos (“até”, “inclusive”, “ainda”).']),
 ], fontes=[F('sinonimos', 'Toda Matéria · sinônimos'), F('homonimos-e-paronimos', 'Toda Matéria · homônimos e parônimos')])

FICHAS['sintaxe'] = dict(titulo='Termos da oração: sujeito, predicado, objetos e termos acessórios', peso=27+26+21+4+6+4+10, secs=[
 dict(titulo='Sujeito e predicado', lei=[
  'Sujeito: **simples**, **composto**, **oculto** (desinencial), **indeterminado** (verbo na 3ª plural sem referente, ou verbo na 3ª singular + “se”) e oração **sem sujeito** (verbos impessoais: haver existencial, fazer de tempo, fenômenos da natureza).',
  'Predicado: **verbal** (verbo de ação), **nominal** (verbo de ligação + predicativo do sujeito) e **verbo-nominal** (um verbo de ação + predicativo).']),
 dict(titulo='Transitividade e termos integrantes', lei=[
  '**Objeto direto** (sem preposição obrigatória), **objeto indireto** (com preposição), **complemento nominal** (completa nome abstrato: *medo **de ladrões***), **agente da passiva** (quem pratica a ação: *foi elaborada **pela banca***).',
  'Verbo intransitivo não pede complemento; transitivo direto e indireto pede os dois. **Teste do objeto direto**: troque por “o/a/os/as” (*viu o filme* → *viu-o*); do indireto, por “lhe(s)”.'],
  peg='Complemento nominal × adjunto adnominal: com “de”, se o nome é abstrato e a ideia é de **alvo/paciente**, é complemento nominal; se indica **posse, matéria ou origem**, é adjunto adnominal (*casa **de campo***).'),
 dict(titulo='Termos acessórios', lei=[
  '**Adjunto adnominal** (caracteriza o substantivo: artigo, adjetivo, locução adjetiva), **adjunto adverbial** (circunstância: tempo, lugar, modo, causa…), **aposto** (explica ou especifica; entre vírgulas) e **vocativo** (chamamento, isolado por vírgula).',
  'Predicativo do sujeito (qualifica o sujeito por meio do verbo) × adjunto adverbial de modo (modifica o verbo): o predicativo **concorda** com o sujeito.']),
 ], fontes=[F('sujeito', 'Toda Matéria · sujeito'), F('predicado', 'Toda Matéria · predicado'), F('objeto-direto-e-indireto', 'Toda Matéria · objeto direto e indireto'), F('adjunto-adnominal', 'Toda Matéria · adjunto adnominal')])

FICHAS['oracoes'] = dict(titulo='Período composto: orações coordenadas e subordinadas', peso=26+13+7+4+7, secs=[
 dict(titulo='Coordenadas', lei=[
  'Assindética (sem conjunção) e sindéticas: **aditiva** (e, nem), **adversativa** (mas, porém, contudo, todavia), **alternativa** (ou…ou, ora…ora), **conclusiva** (logo, portanto), **explicativa** (pois antes do verbo, porque, que).']),
 dict(titulo='Subordinadas substantivas', lei=[
  'Valem por um substantivo; introduzidas por *que* ou *se*: **subjetiva** (*É necessário **que estudes***), **objetiva direta** (*Quero **que venhas***), **objetiva indireta** (*Lembrei-me **de que ele viria***), **completiva nominal** (*Tenho medo **de que falhe***), **predicativa** (*O problema é **que faltou luz***), **apositiva** (*Só quero isto: **que sejas feliz***).']),
 dict(titulo='Subordinadas adjetivas', lei=[
  'Valem por adjetivo; introduzidas por pronome relativo. **Restritiva** (sem vírgula, restringe) × **explicativa** (com vírgula, acrescenta).'],
  peg='A vírgula **muda o sentido**: *Os candidatos que estudaram passaram* (só os que estudaram) × *Os candidatos, que estudaram, passaram* (todos estudaram).'),
 dict(titulo='Subordinadas adverbiais e reduzidas', lei=[
  'Causal, consecutiva, concessiva, condicional, conformativa, comparativa, final, proporcional e temporal; cada uma tem seus conectores (veja a ficha de coesão).',
  '**Reduzidas** têm verbo em infinitivo, gerúndio ou particípio: *Ao chegar, ligue* (= quando chegar); *Cansado, dormiu* (= como estava cansado).']),
 ], fontes=[F('oracoes-coordenadas', 'Toda Matéria · orações coordenadas'), F('oracoes-subordinadas', 'Toda Matéria · orações subordinadas')])

FICHAS['regencia'] = dict(titulo='Regência verbal e nominal', peso=15, secs=[
 dict(titulo='Verbos mais cobrados', lei=[
  '**assistir**: ver = a (*assistir ao filme*); dar assistência = direto (*assistir o doente*); caber = a. **aspirar**: respirar = direto; almejar = a (*aspirar a um cargo*). **visar**: mirar = direto; ter por objetivo = a (*visar ao sucesso*, conferir).',
  '**obedecer/desobedecer**: a. **preferir**: *prefiro cinema a teatro* (sem “mais” e “do que”). **ir/chegar/voltar**: a. **morar/residir**: em. **custar**: ser difícil = a; preço = sem preposição. **implicar**: acarretar = direto; antipatizar = com.',
  '**esquecer/lembrar**: sem pronome, direto (*esqueci o livro*); pronominal, “de” (*esqueci-me do livro*). **informar**: alguém de/sobre algo, ou algo a alguém. **pagar/perdoar**: coisa = direto; pessoa = a. **agradar, responder, atender, aludir, referir-se**: a. **namorar**: direto. **simpatizar/antipatizar**: com.']),
 dict(titulo='Regência nominal', lei=[
  '**de**: medo, necessidade, capaz, certeza, orgulho. **a**: acesso, fiel, obediência, contíguo, equivalente, imune, alheio, propenso, apto (a/para). **com**: compatível, preocupado. **por**: ansioso (por/para), preferência. **em**: residente, versado, hábil.'],
  peg='Pronome relativo preposicionado: *o filme **a que** assisti*, *o cargo **a que** aspiro* (erro: *o filme que assisti*). Ao trocar uma palavra na reescrita, a regência pode mudar.'),
 ], fontes=[F('regencia-verbal', 'Toda Matéria · regência verbal'), F('regencia-nominal', 'Toda Matéria · regência nominal')])

FICHAS['colocacao'] = dict(titulo='Colocação dos pronomes átonos', peso=15+5, secs=[
 dict(titulo='Próclise, ênclise e mesóclise', lei=[
  '**Próclise** (antes do verbo), obrigatória com **palavra atrativa**: negação (*não me disse*), advérbios sem pausa (*já se foi*), pronomes relativos, indefinidos e interrogativos (*quem se atreve?*), conjunções subordinativas (*que me deram*), orações optativas (*Deus o abençoe*).',
  '**Ênclise** (depois do verbo): início de oração (*Disse-me*), imperativo afirmativo (*Faça-me um favor*), infinitivo impessoal e gerúndio, depois de vírgula.',
  '**Mesóclise** (no meio do verbo): futuro do presente e do pretérito **sem** atrativo (*Dar-lhe-ei*; com atrativo: *Não lhe darei*).'],
  peg='A norma-padrão **não** admite iniciar frase com pronome átono (*Me disse* ✗). Em locuções verbais, o pronome vem depois do principal ou antes do auxiliar, quando há atrativo.'),
 dict(titulo='Função sintática dos pronomes átonos', lei=[
  '*o, a, os, as* = objeto direto; *lhe(s)* = objeto indireto; *me, te, nos* podem ser OD ou OI conforme o verbo. Depois de verbo terminado em r, s, z, o pronome vira **lo/la** (*fazê-lo*).']),
 ], fontes=[F('colocacao-pronominal', 'Toda Matéria · colocação pronominal')])

FICHAS['morfologia'] = dict(titulo='Morfologia: classes de palavras e formação de palavras', peso=14+10+5+5+6+4+1+1+8+4+2+2+1+3+3, secs=[
 dict(titulo='Classes de palavras', lei=[
  'A classe depende da **função na frase**: *Há **muito** a fazer* (pronome/substantivo) × *Isso me preocupa **muito*** (advérbio).',
  '**Advérbio** modifica verbo, adjetivo ou outro advérbio e é invariável. **Preposição** liga termos (de, em, a, para, com…). **Artigo** define (o, a) ou indefine (um, uma). **Adjetivo** caracteriza o substantivo e concorda com ele.',
  '**Pronomes**: pessoais (retos e oblíquos), possessivos, demonstrativos, indefinidos, interrogativos, relativos e de tratamento.']),
 dict(titulo='O “se”', lei=[
  '**Apassivador** (*Vendem-se casas*), **índice de indeterminação do sujeito** (*Precisa-se de médicos*), **reflexivo** (*Ele se feriu*), **parte do verbo pronominal** (*Arrependeu-se*), **conjunção** (*Se chover…*; *Não sei se vem*), **partícula expletiva** (*Foi-se embora*).']),
 dict(titulo='Formação e estrutura das palavras', lei=[
  'Estrutura: radical + afixos (prefixo antes, sufixo depois), desinências e vogal temática.',
  'Processos: **derivação prefixal, sufixal, parassintética** (prefixo + sufixo ao mesmo tempo: *entardecer, empretecer*), **regressiva** (*pesca* de *pescar*) e **imprópria** (muda a classe: *o jantar*); **composição por justaposição** (*guarda-chuva*) e por **aglutinação** (*planalto*); **abreviação**, **hibridismo**, **sigla** e **onomatopeia**.'],
  peg='Parassíntese exige prefixo e sufixo **juntos**, sem existir a palavra só com um deles; “imperceptível” é derivação prefixal e sufixal, não parassíntese.'),
 ], fontes=[F('pronomes', 'Toda Matéria · pronomes'), F('formacao-de-palavras', 'Toda Matéria · formação de palavras'), F('adverbio', 'Toda Matéria · advérbio'), F('preposicao', 'Toda Matéria · preposição')])

FICHAS['ortografia'] = dict(titulo='Ortografia, acentuação, hífen e palavras que se confundem', peso=18+6+3+12+6+3+2, secs=[
 dict(titulo='Acentuação gráfica', lei=[
  '**Proparoxítonas**: todas têm acento. **Paroxítonas**: acento quando terminam em l, n, r, x, ps, i(s), us, ã(s), ão(s) e ditongo (*útil, hífen, caráter, tórax, bíceps, táxi, vírus, órfã, série*). **Oxítonas**: a, e, o (+s) e em/ens (*sofá, você, cipó, também*).',
  '**Hiatos** com i e u tônicos, depois de vogal (*saúde, país, baía*); sem acento antes de “nh” (*rainha*) e quando se repetem (*xiita*). Ditongos abertos **éi, éu, ói** só em oxítonas e monossílabos (*papéis, chapéu, herói*).',
  'Acordo (2009): caiu o acento do ditongo aberto **ei/oi em paroxítona** (*ideia, heroico*), do hiato **oo/ee** (*voo, leem*), do diferencial em *para, pelo, pera, polo* (permanecem *pôr* e *pôde*) e o **trema**.']),
 dict(titulo='Hífen', lei=[
  '**Sem hífen**: prefixo em vogal + vogal diferente (*autoestima, extraoficial*). **Dobra r/s**: prefixo em vogal + r ou s (*antissocial, contrarregra*).',
  '**Com hífen**: mesma vogal (*micro-ondas, anti-inflamatório*); **h** (*super-homem, pré-história*); mesma consoante (*hiper-requintado, inter-regional*); prefixos *ex-, vice-, pós-, pré-, pró-*. Em dúvida, confira o VOLP.']),
 dict(titulo='Palavras e expressões que se confundem', lei=[
  '**mas** (oposição) × **mais** (quantidade) · **mau** (≠ bom) × **mal** (≠ bem) · **há** (verbo; tempo decorrido) × **a** (distância/futuro) · **onde** (lugar em que) × **aonde** (lugar a que) · **afim** (semelhante) × **a fim de** (finalidade).',
  '**porque** (causa) · **por que** (pergunta ou “pelo qual”) · **porquê** (substantivo) · **por quê** (fim de frase). **senão** (caso contrário) × **se não** (condição) · **tampouco** (também não) × **tão pouco** · **sobretudo** (principalmente) · **ao encontro de** (a favor) × **de encontro a** (contra) · **a princípio** (no começo) × **em princípio** (em tese).']),
 dict(titulo='Fonética, convenções de escrita e inicial maiúscula', lei=[
  '**Dígrafo**: duas letras, um som (*ch, lh, nh, rr, ss, qu, gu*). **Encontro consonantal**: duas consoantes com sons separados (*bl, pr*). **Ditongo** (vogal + semivogal na mesma sílaba), **hiato** (vogais em sílabas diferentes), **tritongo**.',
  'Inicial maiúscula: nomes próprios, início de frase, nomes de instituições e (**Estado**, no sentido de organização política, conforme o contexto: conferir). Siglas: maiúsculas; itálico para palavras estrangeiras e títulos.']),
 ], fontes=[F('ortografia', 'Toda Matéria · ortografia'), F('acentuacao-grafica', 'Toda Matéria · acentuação gráfica')])

FICHAS['geral'] = dict(titulo='Lista de verificação de pegadinhas (todas as questões)', peso=112, secs=[
 dict(titulo='Antes de marcar', lei=[
  '1) A resposta está **no texto** ou foi extrapolada? 2) Há **absolutos** (“sempre”, “nunca”, “somente”, “todos”)? 3) O **conector** trocado mantém a relação lógica?',
  '4) Vírgula: restritiva ou explicativa? Separa sujeito de verbo? 5) Concordância: qual é o **núcleo do sujeito**? Há “mais de um”, “a maioria”, “um dos que”, “se”?',
  '6) Regência: o verbo **exige “a”**? O pronome relativo traz preposição? 7) Crase: a palavra é feminina e o verbo pede “a”? Teste do “ao”.',
  '8) Pronome átono: há atrativo? Começa a frase? 9) Substituição: sentido, regência e concordância continuam corretos? 10) Registro: ficou mais formal ou mudou o sentido?']),
 ], fontes=[['Síntese própria dos pontos acima','']])

# assunto TEC (começo do texto, sem acento) -> ficha. Ordem importa: primeira que casar.
MAPA = [
 (r'interpreta', 'interpretacao'), (r'ordena', 'interpretacao'),
 (r'^oracoes', 'oracoes'),
 (r'reescrita|parale|linguagem formal|clareza|vozes', 'reescrita'),
 (r'^coer|^coes|conjun|pronomes relativos|funcoes sintaticas dos pronomes relativos|vocabulo .que|vocabulo .como|correlacao|pronomes demonstrativos|pronomes possessivos|pronomes indefinidos|pronomes pessoais|pronomes de tratamento|questoes mescladas sobre pronomes', 'coesao'),
 (r'tipologia|discurso|variacoes|elementos da comunicacao', 'tipologia'),
 (r'pontuacao|convencoes', 'pontuacao'),
 (r'concordancia|particula', 'concordancia'),
 (r'crase', 'crase'),
 (r'conjugacao|locucao verbal|questoes variadas de verbo', 'verbos'),
 (r'figuras|denotacao|polissemia|vicios', 'figuras'),
 (r'significacao|semantica|sinonimos|homonimos', 'semantica'),
 (r'sujeito|predicado|termos acessorios|transitividade|adjunto adnominal|frase, oracao|questoes mescladas de sintaxe', 'sintaxe'),
 (r'regencia', 'regencia'),
 (r'colocacao|funcao sintatica dos pronomes pessoais', 'colocacao'),
 (r'formacao|adjetivo|substantivo|adverbio|preposicao|artigo|numeral|classe de palavras', 'morfologia'),
 (r'acentuacao|hifen|ortografia|fatos da lingua|fonetica|inicial maiuscula', 'ortografia'),
]

# ---------------- estrutura pelo edital (padrão das demais apostilas: capítulos = itens do edital) ----------------
EDITAL = [
 (1, 'Compreensão e interpretação de textos de gêneros variados', ['interpretacao']),
 (2, 'Reconhecimento de tipos e gêneros textuais', ['tipologia']),
 (3, 'Domínio da ortografia oficial', ['ortografia']),
 (4, 'Domínio dos mecanismos de coesão textual', ['coesao', 'verbos']),
 (5, 'Domínio da estrutura morfossintática do período', ['morfologia', 'sintaxe', 'oracoes', 'pontuacao', 'concordancia', 'regencia', 'crase', 'colocacao']),
 (6, 'Reescrita de frases e parágrafos do texto', ['reescrita', 'semantica', 'figuras']),
]
ANEXO = ['geral']
# concursos cadastrados que têm esses seis itens (os títulos de cada edital vêm de js/concursos-embutidos.js)
CONCURSOS = ['dpdf-2026-analista', 'abdi-2026-api', 'seec-2019-afrdf-pre', 'bcb-2024-analista-pre']
REFERENCIA = 'seec-2019-afrdf-pre'

# ---------------- tabelas e macetes ----------------
def T(titulo, cab, linhas): return dict(titulo=titulo, cab=cab, linhas=linhas)
FICHAS['coesao']['secs'][2]['tabelas'] = [T('Conectores por relação lógica', ['Relação', 'Conectores', 'Exemplo'], [
 ['Adição', 'e, nem, além disso, ademais', 'Estuda e trabalha.'],
 ['Oposição', 'mas, porém, contudo, todavia, no entanto', 'Estudou, mas não passou.'],
 ['Concessão (cede, não impede)', 'embora, ainda que, mesmo que, conquanto, apesar de', 'Embora chovesse, saímos.'],
 ['Condição', 'se, caso, desde que, a menos que', 'Se estudar, passará.'],
 ['Causa', 'porque, já que, visto que, uma vez que', 'Faltou porque adoeceu.'],
 ['Consequência', 'de modo que, tanto que, tão… que', 'Estudou tanto que passou.'],
 ['Conclusão', 'logo, portanto, por isso, então', 'Penso, logo existo.'],
 ['Finalidade', 'para que, a fim de que, a fim de', 'Estudou para que passasse.'],
 ['Tempo', 'quando, enquanto, assim que, logo que', 'Ligue assim que chegar.'],
 ['Comparação', 'como, tal qual, mais… (do) que', 'Forte como uma pedra.'],
 ['Conformidade', 'conforme, segundo, consoante', 'Fez conforme o edital.'],
 ['Proporção', 'à medida que, quanto mais… mais', 'À medida que lê, aprende.']])]
FICHAS['coesao']['secs'][2]['macete'] = 'Troque o conector e releia: se a relação lógica mudou, o sentido mudou.'
FICHAS['crase']['secs'][1]['tabelas'] = [T('Crase: com e sem', ['Há crase', 'Não há crase'], [
 ['Palavra feminina com artigo: Fui à escola.', 'Palavra masculina: a pé, a cavalo.'],
 ['Locuções femininas: à noite, às vezes, à direita.', 'Verbo: disposto a falar.'],
 ['Horas: às oito, à uma.', 'Pronomes pessoais e de tratamento (exceto senhora, senhorita, dona).'],
 ['aquele, aquela, aquilo (a + aquele).', 'este, esse, isto, isso.'],
 ['a qual, as quais (preposição + artigo).', 'Plural só com “a”: vou a festas.'],
 ['à moda de (mesmo subentendida).', 'Palavras repetidas: cara a cara, gota a gota.']])]
FICHAS['crase']['secs'][0]['macete'] = 'Troque a palavra por um masculino: se aparecer “ao”, há crase.'
FICHAS['concordancia']['secs'][1]['macete'] = 'Ache o núcleo do sujeito antes de flexionar o verbo.'
FICHAS['regencia']['secs'][0]['macete'] = 'Pergunte: o verbo, nesse sentido, pede preposição? Teste com o pronome (o/a ou lhe).'
FICHAS['pontuacao']['secs'][1]['macete'] = 'Vírgula nunca separa sujeito de verbo nem verbo de complemento.'
FICHAS['interpretacao']['secs'][3]['macete'] = 'O texto autoriza isto? Se não, é extrapolação.'
FICHAS['colocacao']['secs'][0]['macete'] = 'Palavra atrativa (não, que, já) puxa o pronome: próclise.'
FICHAS['verbos']['secs'][0]['macete'] = '-asse/-esse = imperfeito do subjuntivo; -ria = futuro do pretérito.'
FICHAS['figuras']['secs'][1]['tabelas'] = [T('Figuras de linguagem mais cobradas', ['Figura', 'O que é', 'Exemplo'], [
 ['Metáfora', 'Comparação implícita', 'Aquele homem é uma pedra.'],
 ['Comparação', 'Com conectivo', 'Forte como uma pedra.'],
 ['Metonímia', 'Troca por proximidade (autor pela obra, parte pelo todo)', 'Li Machado de Assis.'],
 ['Antítese', 'Palavras de sentido oposto', 'Amor e ódio.'],
 ['Paradoxo', 'Ideias contraditórias na aparência', 'Nada tenho, mas tudo me basta.'],
 ['Hipérbole', 'Exagero', 'Morri de rir.'],
 ['Eufemismo', 'Suaviza a ideia', 'Partiu desta vida.'],
 ['Ironia', 'Diz o contrário do que pensa', 'Que ótimo, perdi o voo!'],
 ['Prosopopeia', 'Ação humana em ser não humano', 'O vento sussurrava.'],
 ['Gradação', 'Sequência crescente ou decrescente', 'Veio, viu, venceu.']])]
FICHAS['ortografia']['secs'][2]['tabelas'] = [T('Palavras e expressões que se confundem', ['Par', 'Regra de uso'], [
 ['mas × mais', 'mas = oposição; mais = quantidade'],
 ['mau × mal', 'mau ≠ bom (adjetivo); mal ≠ bem (advérbio)'],
 ['há × a', 'há = verbo (tempo decorrido); a = distância ou futuro'],
 ['onde × aonde', 'onde = lugar em que; aonde = lugar a que'],
 ['afim × a fim de', 'afim = semelhante; a fim de = finalidade'],
 ['porque / por que / porquê / por quê', 'causa / pergunta ou “pelo qual” / substantivo / fim de frase'],
 ['senão × se não', 'senão = caso contrário; se não = condição'],
 ['tampouco × tão pouco', 'tampouco = também não; tão pouco = muito pouco'],
 ['ao encontro de × de encontro a', 'a favor × contra'],
 ['a princípio × em princípio', 'no começo × em tese']])]
FICHAS['ortografia']['secs'][0]['macete'] = 'Proparoxítona: sempre acento. Paroxítona: acento nos terminados em l, n, r, x, ps, i(s), us, ã(s), ão(s).'
FICHAS['semantica']['secs'][1]['tabelas'] = [T('Homônimos e parônimos frequentes', ['Par', 'Sentidos'], [
 ['cassar × caçar', 'anular × perseguir'], ['concertar × consertar', 'harmonizar × reparar'],
 ['descriminar × discriminar', 'tornar lícito × separar, tratar diferente'], ['emergir × imergir', 'vir à tona × mergulhar'],
 ['eminente × iminente', 'elevado × prestes a acontecer'], ['infringir × infligir', 'violar × aplicar pena'], ['tráfego × tráfico', 'circulação × comércio ilegal']])]
