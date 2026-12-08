#!/bin/bash
# Publica as mudanças locais: commit → cherry-pick sobre origin/main → push → PR → espera CI → squash-merge.
# Uso: bash tools/publicar.sh "mensagem do commit"   (rode `bash tests/run.sh` antes se mudou JS/CSS)
set -e
MSG=${1:?uso: publicar.sh "mensagem"}; REPO=DenisBSB-ux/IA-Concurseira; BR=${PUB_BRANCH:-$(git branch --show-current)}
SESS=${CLAUDE_SESSION_URL:-https://claude.ai/code/session_01KCGrNa4SuiBh9R4ndoK5zk}
cd "$(dirname "$0")/.."
git add -A && git commit -q -m "$MSG

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: $SESS"
SHA=$(git rev-parse HEAD)
git fetch -q origin main && git checkout -q -B tmp-pub origin/main && git cherry-pick "$SHA" >/dev/null
git push -q --force-with-lease origin tmp-pub:"$BR"
python3 - "$MSG" "$BR" "$SESS" > /tmp/pr.json <<'P'
import json,sys
m,b,s=sys.argv[1:]
print(json.dumps({"title":m.splitlines()[0][:70],"head":b,"base":"main","body":m+"\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\n"+s}))
P
N=$(gh api repos/$REPO/pulls --input /tmp/pr.json --jq .number); echo "PR #$N"
H=$(git rev-parse HEAD)
until R=$(gh api repos/$REPO/commits/$H/check-runs --jq '[.check_runs[]|.status+":"+(.conclusion//"")]|join(" ")'); [ -n "$R" ] && ! grep -q 'in_progress\|queued' <<<"$R"; do sleep 5; done
grep -q 'failure\|cancelled' <<<"$R" && { echo "CI falhou ($R): corrija e rode de novo"; exit 1; }
gh api -X PUT repos/$REPO/pulls/$N/merge -f merge_method=squash --jq .merged
git checkout -q "$BR" 2>/dev/null || true
