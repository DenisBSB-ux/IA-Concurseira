# Divisão do trabalho: Gemini prepara, Claude resolve e fecha

| Etapa | Quem | Custo |
|---|---|---|
| 1. PDF original → lista **bruta** em texto (só transcrição) | **Gemini** | grátis/cota do Gemini |
| 2. Conferir a transcrição contra o PDF (numeração, gabarito, texto idêntico) | **Claude** (script `conferir_bruto.py`) | quase zero |
| 3. Corrigir o que o Gemini errou | **Claude** (lê só as questões apontadas) | baixo |
| 4. Bruto → padrão da plataforma (`bruto_para_padrao.py`) | **Claude** (script) | zero |
| 5. Resolução, classificação, ERROS, pop-ups, verificadores | **Claude** | é o grosso da cota |
| 6. Importar no site | **Você** | – |

## Passo a passo
1. **Gemini** (gemini.google.com, modelo mais forte disponível, ex.: *Pro/Thinking*): anexe o PDF original da lista e mande o **PROMPT** abaixo, trocando o intervalo (`1 a 25`). Faça **blocos de 20 a 30 questões** (com texto de apoio longo, 15 a 20).
2. **Copie cada resposta pelo botão "Copiar" do bloco de código** e salve como `bruto_bloco01.md`, `bruto_bloco02.md`… (um arquivo por bloco).
3. **Aqui no Claude Code**, envie: os arquivos `bruto_bloco*.md`, o **PDF original** e três dados: **matéria**, **banca predominante** e a **data** (AAAA-MM-DD).
4. **Eu faço:** junto os blocos → `pdftotext` do PDF → `conferir_bruto.py` → corrijo só as questões apontadas lendo o PDF → `bruto_para_padrao.py` → resoluções e fechamento (`fechar_lista_completa.sh`) → entrego o `.md` final com o relatório (gabaritos em dúvida, itens sem ⚖️, figuras).
5. **Você** importa com 🔁 Substituir por matéria.

**O que o `conferir_bruto.py` pega do Gemini:** questão pulada ou repetida, sem gabarito, gabarito fora do padrão, alternativas faltando, texto de apoio trocado por marcador (`[figura]`, "texto acima", `[...]`), e enunciado ou alternativa que **não está no PDF** (cobertura por trechos de 6 palavras, ignorando pontuação e hifenização).

---

# PROMPT PARA O GEMINI (colar na conversa, com o PDF anexado)

```
Você é um TRANSCRITOR. Sua única tarefa é copiar questões do PDF anexado para o formato abaixo. NÃO resolva, NÃO classifique, NÃO comente, NÃO resuma, NÃO corrija erros do texto, NÃO traduza e NÃO elimine questões repetidas.

TAREFA DESTE BLOCO: transcreva as questões de número <1> a <25> do PDF, na ordem do PDF.

FORMATO DE CADA QUESTÃO (use exatamente estes rótulos):

## QUESTÃO <n>
Banca/Cargo: <copie a linha de identificação da questão, exatamente como está no PDF (banca, órgão, cargo, ano)> | Assunto: <copie o assunto se o PDF trouxer; senão deixe em branco>

### Enunciado
<TODO o texto da questão: texto de apoio completo (se houver), o comando e o item/pergunta, exatamente como no PDF>

### Alternativas
A) <texto exato>
B) <texto exato>
C) <texto exato>
D) <texto exato>
E) <texto exato>
Gabarito: <Certo | Errado | letra da alternativa>

(Em questões de CERTO/ERRADO não há "### Alternativas": escreva "Gabarito: Certo" ou "Gabarito: Errado" logo depois do enunciado.)

REGRAS OBRIGATÓRIAS
1. Cópia EXATA, caractere por caractere: pontuação, aspas, números, siglas, parênteses, erros de digitação. Una as linhas de um mesmo parágrafo (quebra de linha do PDF não é parágrafo) e religue palavras hifenizadas no fim da linha (popu-\nlação → população). Não troque palavras por sinônimos.
2. TEXTO DE APOIO COMPARTILHADO (várias questões sobre o mesmo texto): REPITA o texto inteiro dentro do enunciado de CADA questão que o usa. É PROIBIDO escrever "ver texto acima", "[texto]", "[...]" ou abreviar.
3. FIGURAS, TABELAS, GRÁFICOS e FÓRMULAS: se não puder transcrever por inteiro, escreva exatamente [FIGURA NÃO TRANSCRITA] no lugar e liste a questão no relatório. Não invente o conteúdo. Tabelas simples: transcreva linha a linha com " | " entre as colunas.
4. GABARITO: use o gabarito do PDF (página de gabarito ou comentário). Se não achar, escreva "Gabarito: ?" e liste no relatório. Se a questão estiver marcada como anulada, escreva "Gabarito: ANULADA".
5. Mantenha o número e a ordem das questões do PDF. Não pule, não junte, não reordene. Se o PDF não numerar, numere em sequência a partir do número pedido.
6. Alternativas: copie TODAS, na ordem. Uma alternativa por linha, com "A) ", "B) "…
7. Se a resposta for ficar longa demais, PARE no fim de uma questão COMPLETA e escreva na última linha: CONTINUA NA QUESTÃO <n>. Nunca entregue uma questão cortada.
8. Entregue TUDO dentro de UM ÚNICO bloco de código (``` ). Dentro dele, só as questões. Sem comentários, sem títulos, sem relatório.

DEPOIS DO BLOCO DE CÓDIGO escreva só:
- TOTAL: <quantidade de "## QUESTÃO" que você escreveu> (pedido: <a> a <b>).
- FIGURAS/TABELAS NÃO TRANSCRITAS: <números> (ou "nenhuma").
- GABARITO NÃO ENCONTRADO: <números> (ou "nenhum").
- QUESTÕES COM TEXTO DE DIFÍCIL LEITURA NO PDF: <números> (ou "nenhuma").

ANTES DE ENVIAR, confira: a quantidade de "## QUESTÃO" é exatamente a pedida; nenhum enunciado foi resumido; todo texto de apoio foi repetido; todo gabarito está preenchido.
```

**Próximo bloco:** `Continue: transcreva as questões de <26> a <50>, nas mesmas regras e no mesmo formato.`

---

## Se o Gemini errar
- **Resumiu ou cortou texto:** mande `A questão <n> está resumida. Refaça só ela, copiando o texto completo do PDF.`
- **Trocou por marcador ("texto acima", [...]):** `A questão <n> não pode ter marcador. Repita o texto de apoio inteiro dentro do enunciado.`
- **Pulou questão:** `Faltou a questão <n>. Transcreva só ela no mesmo formato.`
- Se ele insistir em errar numa questão, **não gaste mais cota**: me avise o número e eu transcrevo do PDF.
- PDF **escaneado** (imagem): o Gemini lê, mas erra mais. Nesse caso, blocos menores (10 a 15) e me envie o PDF para a conferência.
