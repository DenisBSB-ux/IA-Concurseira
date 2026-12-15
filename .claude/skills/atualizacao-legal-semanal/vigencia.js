// Uso (raiz do repositório): node .claude/skills/atualizacao-legal-semanal/vigencia.js "<Matéria>" ["<outro nome>" ...] [--dias=7]
// Portão de vigência: a matéria precisa ter selo ⚖️ (ATUALIZACOES_LEGAIS) com data de, no máximo, N dias (padrão 7).
// Sai com código 1 e explica o que fazer quando a matéria não tem selo ou o selo está velho; alertas 'a-conferir' só são listados.
// Regra: CLAUDE.md "Teoria recente em pop-ups e apostilas". Nunca avance o selo sem abrir a fonte (use selo.py).
const fs = require('fs'); const path = require('path');
global.window = global; global.document = { addEventListener() {} }; global.esc = String;
const raiz = path.resolve(__dirname, '../../..');
(0, eval)(fs.readFileSync(path.join(raiz, 'js/atualizacoes-legais.js'), 'utf8') + ';global.AL=ATUALIZACOES_LEGAIS;global.AX=(typeof ALTERACOES_LEGAIS!=="undefined"?ALTERACOES_LEGAIS:[])');
const args = process.argv.slice(2); let dias = 7;
const nomes = args.filter(a => { const m = a.match(/^--dias=(\d+)$/); if (m) { dias = +m[1]; return false; } return true; });
if (!nomes.length) { console.error('informe a matéria'); process.exit(2); }
const hoje = new Date(); const dd = s => Math.floor((hoje - new Date(s + 'T00:00:00')) / 86400000);
let bloqueia = false;
let dispensadas = []; try { dispensadas = JSON.parse(fs.readFileSync(path.join(__dirname, 'sem_base_normativa.json'), 'utf8')).materias.map(x => x.toLowerCase()); } catch (e) {}
for (const nome of nomes) {
  if (dispensadas.includes(nome.toLowerCase())) { console.log('✔ vigência: "' + nome + '" dispensada (matéria sem base normativa; ver sem_base_normativa.json).'); continue; }
  const e = AL.find(x => new RegExp(x.re, 'i').test(nome));
  if (!e) { console.log('✘ vigência: "' + nome + '" não tem selo ⚖️ (nunca conferida). Conferir as normas e registrar o selo (selo.py --criar).'); bloqueia = true; continue; }
  const n = dd(e.data);
  if (!e.data || n > dias) { console.log('✘ vigência: "' + nome + '" com selo de ' + (e.data || 'sem data') + ' (' + (e.data ? n + ' dias' : '?') + ', limite ' + dias + '). Reconferir as normas da matéria antes de resolver/gerar.'); bloqueia = true; }
  else console.log('✔ vigência: "' + nome + '" conferida em ' + e.data + ' (' + n + ' dia(s)).');
  const pend = AX.filter(a => a.status === 'a-conferir' && new RegExp(e.re, 'i').test(a.mat || ''));
  pend.forEach(a => console.log('  ⚠ alteração a conferir: ' + a.titulo));
}
process.exit(bloqueia ? 1 : 0);
