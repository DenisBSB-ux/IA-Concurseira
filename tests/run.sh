#!/bin/bash
# Roda todos os testes do repositório. Uso: bash tests/run.sh
cd "$(dirname "$0")/.." || exit 1
rc=0
node tests/merge.test.js || rc=1
node tests/geral.test.js || rc=1
node tests/perfil.test.js || rc=1
node tests/teoria.test.js || rc=1
node tests/ferramentas.test.js || rc=1
node tests/fumaca.js || rc=1   # navegador: pula sozinho se o Playwright não estiver instalado
node .claude/skills/atualizacao-legal-semanal/verificar_textos.js - js/*-texto.js >/dev/null || { echo "FALHOU: verificar_textos.js"; rc=1; }
exit $rc
