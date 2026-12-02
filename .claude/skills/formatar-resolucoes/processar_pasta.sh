#!/bin/bash
# Resolve, em sequência e em segundo plano, todas as listas .md de uma pasta gerada por rotear_por_edital.js (uma lista por matéria).
# Uso: bash processar_pasta.sh <pasta_com_os_md> [tam_lote=25]     (rode com Bash run_in_background; retoma de onde parou: lotes prontos são pulados)
# Para cada "<Banca> - <Matéria> - <data>.md": cria <pasta>/trabalho/<n>/original.md, roda rodar_lote.py (modo econômico, lotes de 25) e fecha com
# fechar_lista_completa.sh (verificadores + portão do pop-up). Saída final: <pasta>/entregas/<mesmo nome>.md e <pasta>/trabalho/<n>/fechar.log.
# O portão do pop-up pode falhar em matéria sem texto de lei/ficha (esperado): relate, não invente dispositivo.
D=$(realpath "$1"); T=${2:-25}; SK=$(cd "$(dirname "$0")" && pwd); mkdir -p "$D/trabalho" "$D/entregas"
i=0
for f in "$D"/*.md; do
  [ -f "$f" ] || continue; case "$(basename "$f")" in relatorio.md) continue;; esac
  i=$((i+1)); nome=$(basename "$f" .md); mat=$(echo "$nome" | sed -E 's/^[^-]+ - (.+) - [0-9]{4}-[0-9]{2}-[0-9]{2}$/\1/')
  P="$D/trabalho/$i"; mkdir -p "$P"; cp "$f" "$P/original.md"
  echo "=== [$i] $mat"
  python3 "$SK/rodar_lote.py" "$P" --materia "$mat (questões de concurso; citar só o que o texto de lei carregado confirmar)" --tam "$T" >> "$P/rodar.log" 2>&1 || { echo "FALHOU rodar_lote em $mat (veja $P/rodar.log); retome rodando de novo"; continue; }
  bash "$SK/fechar_lista_completa.sh" "$P" "$mat" > "$P/fechar.log" 2>&1
  if [ -f "$P/entrega.md" ]; then
    # blocos ERROS repetitivos (verificar_erros): reescreve só o que o verificador apontou
    if ! python3 "$SK/verificar_erros.py" "$P/entrega.md" > "$P/ve.txt" 2>&1; then python3 "$SK/erros_reparo.py" "$P/entrega.md" "$P/entrega_r.md" >> "$P/rodar.log" 2>&1 && [ -s "$P/entrega_r.md" ] && cp "$P/entrega_r.md" "$P/entrega.md"; fi
    cp "$P/entrega.md" "$D/entregas/$nome.md"
  fi
  tail -3 "$P/rodar.log" | head -2
done
echo "FIM: entregas em $D/entregas (confira os fechar.log de cada matéria)"
