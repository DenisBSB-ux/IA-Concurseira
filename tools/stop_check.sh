#!/bin/bash
# Stop hook (settings.json): ao terminar o turno, se o código do site mudou (js/, css/, index.html, sw.js, tests/), roda os testes;
# falha → exit 2 devolve o erro ao Claude, que continua até passar. Sem mudança de código = não roda nada (documentação não paga teste).
cd "$(dirname "$0")/.." || exit 0
mudou=$( { git diff --name-only HEAD; git ls-files --others --exclude-standard; } 2>/dev/null | grep -E '^(js/|css/|index\.html|sw\.js|tests/)' | head -1)
[ -z "$mudou" ] && exit 0
saida=$(bash tests/run.sh 2>&1); rc=$?
if [ $rc -ne 0 ]; then echo "Os testes falharam; corrija antes de encerrar (bash tests/run.sh):" >&2; echo "$saida" | tail -25 >&2; exit 2; fi
exit 0
