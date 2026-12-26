---
name: publicar-lista
description: Publica uma lista de questões (.md) já fechada na nuvem do IA Concurseira, com simulação, antes×depois e conferência. Só roda quando o usuário digitar /publicar-lista.
disable-model-invocation: true
---
Pré-condição: a lista já passou nos portões (`bash .claude/skills/formatar-resolucoes/portoes.sh <original.md> <final.md> "<Matéria>"` sem falhas) e é do concurso certo (nunca misturar certames).

1. A chave do Google está na variável `FIREBASE_SA_JSON`. Nunca exiba nem registre o valor; só confira que a variável existe.
2. **Simulação** (não grava): `node tools/publicar_nuvem.js <lista.md> --modo somar --concurso <id>`. Mostre ao usuário o antes e o depois por matéria e quantas questões são novas. Lista que já está inteira na nuvem entra com 0 novas: não regrave.
3. Pare e espere o "pode gravar" do usuário. Se alguma matéria ficaria menor, ou o modo for `substituir`, diga isso com destaque.
4. **Gravar**: o mesmo comando com `--publicar`. A ferramenta relê a nuvem e confere; se algo não conferir, relate sem tentar de novo.
5. Peça ao usuário para conferir no site (Ctrl+Shift+R) a contagem esperada.
6. Registre no `CLAUDE.md` só se a regra mudou. A lista `.md` final é sempre o último envio.
