# IA Concurseira — instruções do projeto

App estático (HTML/JS) de estudo para o concurso do TCDF/SEEC-DF. **Responda em português do Brasil, curto.** Detalhe de processo, editais e normas: `docs/regras-detalhadas.md` (leia só a seção que a tarefa tocar). Pendências que dependem do usuário: `PENDENTES.md`.

## Como trabalhar (eficiência)
- **Pedido coberto por regra = executar direto.** Coleta de requisitos (entender em 1 frase, investigar o projeto, no máximo 5 perguntas numeradas com opção recomendada) só em pedido **novo e ambíguo**; nesse caso, não alterar arquivo antes da resposta.
- Não devolver ao usuário decisão que a regra já resolve nem listar pendência em vez de agir. Perguntar só o realmente indecidível.
- Mudanças pequenas e focadas no pedido; não criar itens de edital, perfis, painéis, capítulos nem ocultar matérias sem pedido; problema fora do escopo: avisar, não corrigir. Comentar código em português quando a lógica não for óbvia.
- Nunca apagar arquivos, commitar/pushar ou instalar dependências sem autorização, **exceto** o fluxo de publicação abaixo, só para o que foi pedido.
- Não colocar identificador de modelo em arquivos do repositório.
- Registrar regra nova do usuário aqui (1 linha) ou em `docs/regras-detalhadas.md` (detalhe), na mesma entrega.
- Economia de créditos: não reprocessar o que está pronto (só questões sem resolução/faltantes vão ao lote); modelo `sonnet` nos lotes; gerar inéditas de todos os subitens em **uma** rodada; textos de lei vêm de `js/*-texto.js` (via `lei.js`), nunca buscar de novo.

## Publicar
- Mudou JS/CSS: subir `vNNN` em todas as ocorrências do `index.html`. Antes de subir: `bash tests/run.sh`.
- **`bash tools/publicar.sh "mensagem"`**: commit com trailers, cherry-pick sobre `origin/main`, push `--force-with-lease`, PR, espera do CI e squash-merge. Só documentação não sobe versão.
- Mudança só de layout/cores/botões/código = o site resolve sozinho; texto/gabarito/numeração de questões e listas novas = usuário reimporta a lista (🔁 Substituir por matéria).

## Listas de questões (.md)
- Siga `.claude/skills/formatar-resolucoes/` (`PADRAO.md`, `ATUALIZAR_LISTA.md`); fechar com `finalizar_lista.sh` (ou `fechar_lista_completa.sh`) e conferir com **`bash .claude/skills/formatar-resolucoes/portoes.sh <original.md> <final.md> "<Matéria>"`** (todos os portões em uma chamada: modelo, erros, resoluções, importador, duplicatas pela regra real do site, pop-up, destaque; só relata falhas).
- Título e nome do arquivo: **`Banca - Matéria - AAAA-MM-DD`** (lista inédita: banca "Inédita"). Nunca alterar enunciado, ID, banca, nível, tendência, assunto nem cobrança; sem Resumo Flash/Fonte.
- Resolução: ⚖️ 📌 🔑 ⚠️ 🪤 💡 (+ ERROS em múltipla escolha); ⚖️ só com dispositivo conferido no texto carregado; sem artigo/§ fora do ⚖️; não inventar número, data, valor ou jurisprudência.
- **Gabarito:** a norma vigente prevalece e é aplicada **com aviso no resumo** (nº, antigo, novo, motivo); doutrina e jurisprudência mantêm o gabarito da banca, com ⚠️ "Gabarito conferido". Antes de fechar um lote, zerar `GAB = {}` em `resp/r*.py` e decidir pela norma. Dúvida real: "Conferir o gabarito" e relatório.
- **Mínimo de 10 por item/subitem folha** do edital, sem teto. Abaixo de 10 (inclusive 0): gerar inéditas (banca "Inédita", só do texto da norma) **sem pedir nova confirmação**, avisando a origem da fonte. Questão fora do edital: só separar.
- **Conferir norma antes de resolver:** levantar a edição vigente em fonte oficial (Planalto, SINJ, Senado, STN/CFC), usar a melhor fonte acessível (compilação confiável na falta da oficial, sempre avisando) e registrar atualização relevante em `js/atualizacoes-legais.js`.
- **Fluxo TEC × site:** comparar com a lista do site (duplicata = enunciado + alternativas), filtrar só as faltantes, resolver só elas, completar com inéditas e entregar o `.md` das faltantes (**+ Nova matéria**) e, se algo mudou de assunto, a lista completa (**🔁 Substituir**).
- Carregar texto de lei que falte para o pop-up em `js/*-texto.js` + `LEI_FONTES` (copiar literal; no SINJ, remover `<s>…</s>` e notas de revogação); gate `semPopup` vazio quando houver norma carregável, senão relatar.

## Entrega (modelo de resposta)
1. Resumo curto: o que mudou, nº de questões, gabaritos alterados (se houver), fontes usadas e o que não foi possível confirmar.
2. **Modo de importar, por arquivo:** **+ Nova matéria** (soma, sem apagar), **🔁 Substituir por matéria** (matéria existente; lista completa), **Importar várias matérias** (substitui; nunca para somar), Excluir em ⚙ matéria avulsa; Ctrl+Shift+R.
3. Pendências que só o usuário resolve (no máximo 3 linhas; detalhes em `PENDENTES.md`).
4. **A lista `.md` é SEMPRE o último envio** (`SendUserFile`), sem texto depois. Ao fim de cada matéria, reenviar a lista atualizada.
5. Publicação em lote: ao refazer matérias no formato novo, commit por matéria e PR/merge a cada 5 matérias (ou quando o usuário pedir).

## Padrões fixos
- Nome de matéria = o que o site já mostra; não juntar nomes parecidos (Adm Geral & Pub ≠ Administrativo (geral); Economia e Finanças Públicas ≠ AFO). Lista com nome de matéria da plataforma entra inteira nela; só lista mista é distribuída pelo edital (`rotear_por_edital.js`, dicionário `js/edital-equivalencias.js`).
- Divisão estrita do edital: questão cai no subitem folha; subitem sem questão aparece como FALTA.
- Interface: fontes só na escala 11–24 px; progresso da revisão sobe sempre para a nuvem (preservar chaves `n:h`); apostila nova gera PDF + `.md` ao lado (padrão em `docs/regras-detalhadas.md`).
- **Apostila de matéria com lista:** destacar os assuntos mais cobrados (tabela de ranking no início; **exceto Direito Civil, sem páginas de ranking**) e, em cada assunto, **Banca / ano / quantidade** só de questão de prova real (inéditas à parte); gerar com `tools/gerar_apostila_trib.py` (PDF + `.md`; Direito Tributário = **uma só apostila** em duas partes: Parte I = PDF de 04/09 sem alteração + Parte II = itens complementares; Legislação Tributária = **apostila separada**); Direito Civil = **uma só apostila** (`... civ`: todos os itens no padrão novo + as 8 apostilas antigas **mantidas como páginas originais de PDF** no Anexo, sem alteração). **Sempre destacar palavras-chave** (marca amarela no texto da lei, caixa "Palavras-chave" por assunto, vindas dos 🔑) **e os pontos mais relevantes** (★ nas regras mais repetidas nas questões). **Níveis de cobrança por amplitude** (mín–máx de questões reais por assunto em 3 faixas iguais): 1º vermelho claro, 2º amarelo claro, 3º verde claro, no item e no sumário; item/subitem só com inéditas = **cinza claro** com o rótulo **Questões Inéditas** (fora do cálculo da amplitude); sumário com links clicáveis e nº de página; nome da banca uma só vez (omitido se a banca for única); pontuação = banca-alvo 1 + demais 0,5; selo ▲ para questões de 2024+; ranking completo; revisão final do 1º nível; botão ➤ Treinar este assunto (`?treinar=Matéria||Assunto` em `js/init.js`).
- Lista grande/mista (2000+): perguntar concurso/cargo e se o fora do edital é resolvido ou só separado; estimativa ~1.200 tokens por questão; `processar_pasta.sh` em segundo plano.

## Decisões padrão e modelo por etapa
- Sem fonte oficial acessível: usar a melhor compilação e avisar. Gabarito: norma vigente vence; doutrina/jurisprudência mantêm a banca.
- Modelo: `sonnet` em lote; modelo maior só em gabarito duvidoso. Inéditas: uma única rodada ao final. Para achar o dispositivo de um assunto, comece por `.claude/skills/formatar-resolucoes/mapa_artigos.json` (assunto → ⚖️ mais usados) e `lei.js`.

- **Apostila de Direito Civil, itens 9 a 20: estrutura mesclada** (apostilas antigas + padrão atual): Resumo teórico → Tabelas comparativas → Análise artigo por artigo (texto com destaque + 2 questões reais "Como já foi cobrado" + Pegadinha provável) → Banca/ano/quantidade → Palavras-chave/★/Macete → Checklist de fixação. Resumo, tabelas e checklist redigidos por IA só do texto da lei carregado e das resoluções (`python3 tools/gerar_apostila_trib.py <lista> civdados` grava `tools/apostila_civ_dados.json`; depois `... civ`). Itens 1–8 ficam nas 8 apostilas antigas (Anexo, páginas originais em PDF).

- **Conferir também as listas prontas de TODAS as matérias do site (usuário, 09/12/2026):** ao processar uma lista TEC × edital, comparar com a lista da matéria **e com todas as outras listas já prontas** (zip/exportação do site, `python3 tools/comparar_tec_site.py <tec.txt> <zip-ou-pasta> "<Matéria>"`, mesma regra de duplicata). Questão que já existe em outra matéria (ex.: receita e despesa pública, antes tratadas em AFO) **não é refeita**: reaproveita-se a resolução pronta e só se reclassifica pelo assunto do edital; só as realmente faltantes vão ao lote. Exemplo: Contabilidade Pública (TEC 1000) → 111 já estavam na lista de AFO. **Mínimo de 10 por item/subitem, sem teto** (a regra antiga de 5 e 50 está revogada: nenhum limite máximo é aplicado em código nem em documento).

- **Modo edição = mesma formatação do PDF (usuário, 09/12/2026), em todas as apostilas:** `apedMdParaHtml` (`js/apostila-editor.js`) reproduz faixas de nível (🔴🟡🟢⚪), caixas (palavras-chave, "Como já foi cobrado", pegadinha, macete), tabelas, subtítulos e checklist ☐; ao criar novo bloco no `.md` da apostila, dar a ele a classe equivalente no editor.
- **Varredura entre matérias (usuário, 09/12/2026):** para cada matéria/assunto/item/subitem do edital em uso que já exista em outra lista do site, **copiar as questões prontas** (resolução e gabarito intactos) para a matéria do edital, só reclassificando o assunto; **nada de refazer nem gerar inéditas** nessa varredura. Antes de aplicar, entregar o relatório (destino, item, quantidade, lista de origem) para aprovação; arquivos por matéria de destino em **+ Nova matéria**.
- **Editor das apostilas, "Salvar alterações" (usuário, 09/12/2026):** ao salvar, **sair do modo edição e manter a apostila aberta** (mostrando o texto salvo).
- **Apostilas com estrutura mesclada (usuário, 09/12/2026):** todas as apostilas geradas seguem a estrutura do Direito Civil (itens 9 a 20): resumo teórico, tabelas comparativas, 2 questões reais por artigo, checklist de fixação e as cores de nível atuais.
- **Importação sem teto (usuário, 09/12/2026):** questão do TEC que ainda não está no site entra mesmo que o item já tenha 10 ou mais; só ficam de fora as repetidas e as fora do edital.
- **Estrutura mesclada em todas as apostilas geradas (09/12/2026):** Direito Civil (9–20), Direito Tributário (Parte II), Legislação Tributária e Contabilidade Pública. Textos redigidos por IA ficam em `tools/apostila_<civ|dt|lt|cp>_dados.json` (`python3 tools/gerar_apostila_trib.py <lista com **Artigo:**> <civdados|dtdados|ltdados|cpdados>`; a lista precisa do campo **Artigo:**, não use a exportação do site). Varredura entre matérias: `tools/varredura_entre_materias.py`.
- **Apostilas das demais matérias com lista (usuário, 09/12/2026):** só as que têm lista de questões recebem o padrão mesclado (modo genérico `python3 tools/gerar_apostila_trib.py <lista com **Artigo:**> <cod>` e `<cod>dados`; cod = pen, emp, prev, lodf, rju… em `GERAL`); a apostila anterior (PDF original) vai sem alteração no Anexo e seus botões antigos saem. Lista do site → `preencher_artigo.py` antes. Publicação: commit por matéria e PR a cada 5.
