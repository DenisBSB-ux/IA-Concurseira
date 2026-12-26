---
name: gerar-apostila
description: Gera ou atualiza a apostila (PDF + .md) de uma matéria do IA Concurseira pelo padrão mesclado. Só roda quando o usuário digitar /gerar-apostila.
disable-model-invocation: true
---
Pré-condições (se alguma falhar, **avise o que falta e não gere**):
- A lista da matéria está completa (todos os itens/subitens folha com 10 ou mais) e já foi importada pelo usuário.
- A matéria foi conferida há no máximo 7 dias (selo ⚖️ em `ATUALIZACOES_LEGAIS`; portão `vigencia.js`). `APOSTILA_SEM_GATE=1` só com autorização expressa do usuário.
- Apostila de um concurso (ex.: RFB) é específica dele; não alterar a dos outros.

Passos:
1. Lista completa com o campo **Artigo:** (`python3 .claude/skills/formatar-resolucoes/preencher_artigo.py` se vier do site).
2. Textos de IA: `python3 tools/gerar_apostila_trib.py <lista.md> <cod>dados` (só redige o que falta; resumo, tabelas e checklist só do texto da norma carregada e das resoluções, sem inventar número, prazo ou jurisprudência).
3. Gerar: `python3 tools/gerar_apostila_trib.py <lista.md> <cod>` (use `BANCA_ALVO=FGV` para a RFB).
4. Conferir: `pdftotext <pdf> - | grep -c "&nbsp;"` = 0; cada item em página nova; níveis de cobrança e cinza para "Questões Inéditas"; sem página de ranking.
5. Depois de gerar ou alterar apostila: `node tools/gerar_secoes_apostilas.js` (o teste falha se `js/apostilas-secoes.js` ficar velho) e `bash tests/run.sh`.
6. Publicar pelo fluxo normal (`tools/publicar.sh`). Para a RFB, o botão Apostila só libera quando o selo "Atualizar de acordo com o edital" chega a 0.
