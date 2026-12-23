#!/bin/bash
# Todos os portões de uma lista em UMA chamada; só imprime falhas.
# Uso: portoes.sh <original.md> <final.md> "<Matéria>"   (GAB_ALT="i,j" se houve gabarito alterado, 0-based)
RAIZ=$(cd "$(dirname "$0")/../../.." && pwd); SK=$RAIZ/.claude/skills/formatar-resolucoes
[ -f "$1" ] && [ -f "$2" ] || { echo "uso: portoes.sh <original.md> <final.md> \"<Matéria>\""; exit 2; }
O=$(realpath "$1"); F=$(realpath "$2"); M=$3; cd "$RAIZ" || exit 1; ERR=0
falha(){ echo "✗ $1"; shift; printf '%s\n' "$@" | head -8; ERR=1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# vigência (15/12/2026): teoria só vale com a matéria conferida há no máximo 7 dias (selo ⚖️); bloqueia a entrega
node $RAIZ/.claude/skills/atualizacao-legal-semanal/vigencia.js "$M" >$T/vig 2>&1 || falha "vigência" "$(cat $T/vig)"
# rápidos em paralelo
python3 $SK/verificar_modelo.py "$F" >$T/mod 2>&1 &
python3 $SK/verificar_erros.py "$F" >$T/err 2>&1 &
python3 $SK/verificar_resolucoes.py "$O" "$F" ${GAB_ALT:+--gabaritos-alterados $GAB_ALT} >$T/res 2>&1 &
node $SK/verificar_importador.js "$O" "$F" >$T/imp 2>&1 &
node $SK/distintas_site.js "$F" >$T/dis 2>&1 &
wait
grep -qiE 'FALHA|ERRO|reprov|problema' $T/mod && ! grep -qiE '0 (falha|erro|problema)|sem (falha|erro|problema)' $T/mod && falha "modelo" "$(grep -iE 'FALHA|ERRO|reprov|problema' $T/mod)"
grep -qiE 'FALHA|ERRO|problema' $T/err && ! grep -qiE '0 (falha|erro|problema)|sem (falha|erro|problema)|nenhum' $T/err && { echo "⚠ erros por alternativa (aviso, não bloqueia): $(grep -m1 problema $T/err)"; head -4 $T/err | tail -3; }
tail -3 $T/res | grep -qiE 'FALHA|ERRO|diverg|alterad' && falha "resoluções" "$(tail -6 $T/res)"
python3 - "$T/imp" "$T/dis" <<'P' || ERR=1
import sys,json,re
imp=open(sys.argv[1]).read(); s=re.sub(r'\s','',imp)
bad=[]
if '"enunciadosIguais":false' in s: bad.append('enunciados diferentes do original')
for k in ('gabaritosDivergentes','resolucoesMalFormatadas'):
    m=re.search('"%s":\\[([^\\]]*)\\]'%k,s)
    if m and m.group(1): bad.append('%s: %s'%(k,m.group(1)[:120]))
try:
    d=json.loads(open(sys.argv[2]).read().strip().splitlines()[-1])
    if d['g']: bad.append('duplicatas pela regra do site (par nº): %s'%d['g'][:8])
except Exception as e: bad.append('contagem de distintas falhou: %s'%e)
if bad: print('✗ importador/duplicatas'); [print(' ',b) for b in bad]; sys.exit(1)
P
# sequenciais (compartilham a porta 8398)
pkill -f "http.server 8398" 2>/dev/null; sleep 1
MATERIA="$M" timeout 280 node $SK/auditar_lista.js "$O" "$F" >$T/aud 2>&1
python3 - "$T/aud" <<'P' || ERR=1
import sys,json
s=open(sys.argv[1]).read()
try: d=json.loads(s[s.index('{'):])
except Exception: print('✗ auditar_lista: saída ilegível\n',s[-300:]); sys.exit(1)
bloq=('semBotaoNaPlataforma','semPopup','popupSemTexto','semCampoArtigo','semAlvo','gabaritoDiferente','semResolucao','idsRepetidos')
ruim={k:(len(v) if isinstance(v,list) else v) for k,v in d.items() if k in bloq and v not in ([],0,True,None,'')}
if not ruim: ruim={k:(len(v) if isinstance(v,list) else v) for k,v in d.items() if v not in ([],0,True,None,'') and k not in ('lidas','originais','atualizacaoAConferir','dispositivoComVideADI','comBadgeAtualizada','semPopupJustificado')}
if ruim: print('✗ pop-up/gabarito (auditar_lista):',ruim); sys.exit(1)
P
pkill -f "http.server 8398" 2>/dev/null; sleep 1
MATERIA="$M" timeout 280 node $SK/auditar_destaque.js "$F" >$T/dst 2>&1
tail -3 $T/dst | grep -qiE 'falh|erro|✗|problema|fora' && falha "destaque" "$(tail -6 $T/dst)"
pkill -f "http.server 8398" 2>/dev/null
[ $ERR = 0 ] && echo "✔ todos os portões passaram" || { echo "→ há falhas acima"; exit 1; }
