// Organiza uma lista (original.md no padrão) pelas matérias e itens do edital de um concurso/cargo, com o MESMO algoritmo do site (distribuirPorEdital).
// Uso (na raiz do repositório): node .claude/skills/formatar-resolucoes/rotear_por_edital.js <original.md> <pasta_saida> --concurso <id> [--cargo "<nome>"] [--data AAAA-MM-DD] [--banca "CEBRASPE"]
// Saída: um .md por matéria ("Banca - Matéria - data.md", numeração 1..N, Assunto = "N item do edital" (se o item tem subitens, o assunto é o subitem folha: "N.M texto"); sem item claro = "Fora do edital — <assunto do TEC>")
//        + relatorio.md (questões por matéria e por item; itens do edital sem questão). Não mexe em enunciado, alternativas nem gabarito; resoluções ficam como vieram.
// Opção --so-materias "A,B": só distribui entre essas matérias do edital (ex.: AFO = "Contabilidade Pública,Direito Financeiro"); --manter-original: questão sem item mantém o assunto da lista.
// Opção --separar-fora: as questões 'Fora do edital' saem num arquivo à parte (<pasta>/fora_do_edital/), para NÃO gastar resolução com elas.
// Requer playwright + Chromium (como os auditores). O nome da matéria é o que o site já usa quando ela existe (ex.: "Direito Tributário" do edital = "D.Tributário").
const { execSync, spawn } = require('child_process'); const fs = require('fs'); const path = require('path');
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const [orig, saida] = process.argv.slice(2);
if (!orig || !saida || !arg('concurso')) { console.log('uso: node rotear_por_edital.js <original.md> <pasta_saida> --concurso <id> [--cargo "<nome>"] [--data AAAA-MM-DD] [--banca X]'); process.exit(2); }
const MD = fs.readFileSync(orig, 'utf8'); fs.mkdirSync(saida, { recursive: true });
const DATA = arg('data', new Date().toISOString().slice(0, 10));
const srv = spawn('python3', ['-m', 'http.server', '8397'], { stdio: 'ignore' });
(async () => {
  await new Promise(r => setTimeout(r, 1000));
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await b.newPage();
  await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  await p.goto('http://localhost:8397/index.html'); await p.waitForTimeout(1500);
  const r = await p.evaluate(([md, cid, cargo, so, lim]) => {
    const c = CONCURSOS_EMBUTIDOS.find(x => x.id === cid); if (!c) return { erro: 'concurso não encontrado: ' + cid + ' (ids: ' + CONCURSOS_EMBUTIDOS.map(x => x.id).join(', ') + ')' };
    const cg = c.cargos.find(x => !cargo || x.nome === cargo || x.nome.includes(cargo)) || c.cargos[0];
    CONCURSO = Object.assign({}, CONCURSO_PADRAO, c, { padrao: false, __soMaterias: so.length ? so : undefined, __limiar: lim, cargo: cg.nome, materias: concursoMateriasDoCargo(c, cg.nome), qtd: {}, topicos: Object.assign({}, c.topicosComuns || {}, cg.topicos || {}) });
    const R = parseMarkdownQuestoes(md).results; const antes = R.map(x => x.tema); const d = distribuirPorEdital(R);
    const nomeSite = m => { try { const rr = concursoCompararMateria(m), e = (rr.diretas || []).find(x => !String(x.slug).startsWith('imp:')); return e ? e.mat : m; } catch (_) { return m; } };
    const itens = {}; (CONCURSO.materias || []).forEach(m => (CONCURSO.topicos[m] || []).forEach(x => { (itens[m] = itens[m] || []).push(x.n + ' ' + x.t); }));
    if (!d) return { erro: 'menos de 60% das questões casam com o edital deste cargo; confira concurso/cargo', total: R.length, cargo: cg.nome };
    const destino = new Map(); d.grupos.forEach((lista, mat) => lista.forEach(q => destino.set(q.n, { mat: nomeSite(mat), edital: mat, tema: q.tema, ok: true })));
    const out = R.map((q, i) => { const dd = destino.get(q.n); const semItem = !dd || !q._casou; return { n: q.n, mat: dd ? dd.mat : nomeSite(d.dominante), edital: dd ? dd.edital : d.dominante, tema: semItem ? null : dd.tema, orig: antes[i] }; });
    return { out, cargo: cg.nome, itens, casadas: d.casadas, total: d.total, dominante: nomeSite(d.dominante) };
  }, [MD, arg('concurso'), arg('cargo', ''), (arg('so-materias', '') || '').split(',').map(x => x.trim()).filter(Boolean), arg('limiar') !== undefined ? +arg('limiar') : undefined]);
  await b.close(); srv.kill();
  if (r.erro) { console.log('ERRO:', r.erro); process.exit(1); }
  // separa os blocos do original
  const partes = MD.split(/\n(?=## QUESTÃO \d+\s*\n)/); const cab = partes.shift(); const bloco = {};
  partes.forEach(t => { const n = +t.match(/## QUESTÃO (\d+)/)[1]; bloco[n] = t; });
  const banca = arg('banca', (MD.match(/^# (.+?) - /m) || [0, 'Lista'])[1]); const grupos = {};
  const semPrefixo = a => String(a || '').replace(/^[^-]+ - /, '');
  r.out.forEach(x => { (grupos[x.mat] = grupos[x.mat] || []).push(x); });
  const rel = ['# Organização pelo edital', '', `Concurso: ${arg('concurso')} · cargo: ${r.cargo} · ${r.casadas} de ${r.total} questões casaram com itens do edital.`, ''];
  Object.keys(grupos).forEach(mat => {
    const todos = grupos[mat].sort((a, b) => a.n - b.n); const SEP = process.argv.includes('--separar-fora');
    const g = SEP ? todos.filter(x => x.tema) : todos; const fora = SEP ? todos.filter(x => !x.tema) : []; let i = 0; const cont = {}; const linhas = [`# ${banca} - ${mat} - ${DATA}`, ''];
    if(fora.length){ fs.mkdirSync(path.join(saida, 'fora_do_edital'), { recursive: true }); let k = 0; const lf = [`# ${banca} - ${mat} (fora do edital) - ${DATA}`, ''];
      fora.forEach(x => { k++; let t = bloco[x.n].replace(/## QUESTÃO \d+/, '## QUESTÃO ' + k).replace(/\*\*Assunto:\*\*[^\n]*/, '**Assunto:** Fora do edital — ' + semPrefixo(x.orig)); lf.push(t.replace(/\n+$/, ''), ''); });
      fs.writeFileSync(path.join(saida, 'fora_do_edital', `${banca} - ${mat} (fora do edital) - ${DATA}.md`), lf.join('\n')); }
    g.forEach(x => {
      i++; let t = bloco[x.n].replace(/## QUESTÃO \d+/, '## QUESTÃO ' + i);
      const tema = x.tema || (process.argv.includes('--manter-original') ? x.orig : ('Fora do edital — ' + semPrefixo(x.orig))); cont[tema] = (cont[tema] || 0) + 1;
      t = t.replace(/\*\*Assunto:\*\*[^\n]*/, '**Assunto:** ' + tema); linhas.push(t.replace(/\n+$/, ''), '');
    });
    const arq = path.join(saida, `${banca} - ${mat} - ${DATA}.md`); fs.writeFileSync(arq, linhas.join('\n'));
    const visiveis = Object.entries(cont).filter(([t]) => !t.startsWith('Fora do edital')).reduce((s, [, v]) => s + v, 0);
    rel.push(`## ${mat}: ${g.length + fora.length} questões (${visiveis} no edital, ${g.length + fora.length - visiveis} fora do edital${fora.length ? ', separadas em fora_do_edital/' : ''})`, '', ...Object.entries(cont).sort().map(([t, v]) => `- ${v} · ${t.slice(0, 120)}`), '');
  });
  const usados = new Set(r.out.filter(x => x.tema).map(x => x.tema.split(' ')[0] + '|' + x.edital));
  rel.push('## Itens do edital sem nenhuma questão', '');
  Object.keys(r.itens).filter(m => grupos[m] || Object.values(grupos).some(g => g.some(x => x.edital === m))).forEach(m => {
    const sem = r.itens[m].filter(it => { const n = it.split(' ')[0]; return !r.out.some(x => x.edital === m && x.tema && (x.tema.startsWith(n + ' ') || x.tema.startsWith(n + '.'))); });
    if (sem.length) rel.push(`- ${m}: ${sem.map(s => s.slice(0, 60)).join(' | ')}`);
  });
  fs.writeFileSync(path.join(saida, 'relatorio.md'), rel.join('\n'));
  console.log(rel.slice(0, 40).join('\n'));
})();
