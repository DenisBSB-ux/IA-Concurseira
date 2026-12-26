/* Testes das ferramentas novo_edital / foto_concursos / harness_site (offline, com questões de teste).
   Travam os erros já encontrados: assunto idêntico ao item não contava como própria; rótulo reconstruído em vez do rótulo do site; candidata já copiada contada de novo;
   cópia perdendo campos; foto que não percebe mudança. Rodar: node tests/ferramentas.test.js */
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const mk = require('../tools/harness_site.js'), NE = require('../tools/novo_edital.js'), FOTO = require('../tools/foto_concursos.js');
let ok = 0, falhas = 0;
const t = (nome, a, b) => { if(JSON.stringify(a) === JSON.stringify(b)) ok++; else { falhas++; console.log('FALHOU:', nome, '\n  obtido:', JSON.stringify(a), '\n  esperado:', JSON.stringify(b)); } };
const LODF = 'Lei Orgânica do Distrito Federal', CARGO = 'Especialista em Saúde — Fonoaudiólogo', ID = 'sesdf-2026-fonoaudiologo';
const q = (uid, materia, tema, enun, extra) => Object.assign({ uid, materia, tema, q: enun, t: 'CE' }, extra || {});

/* 1) assunto de texto IDÊNTICO ao do item conta como própria (erro de 21/12/2026) e o rótulo vem do site */
{
  const probe = mk([q('p', LODF, 'x', 'p')]); const c0 = probe.sb.CONCURSOS_EMBUTIDOS.find(c => c.id === ID); probe.ativar(c0, CARGO);
  probe.sb.concursoLinhasPorAnexo([{ nome: LODF, total: 1 }], probe.sb.CONCURSO.materias.map(m => ({ nome: m, faltante: true, total: 0 })));
  const labels = probe.sb.concursoEditalLinhas(LODF).filter(l => !l.cab && !l.pai).map(l => l.label);
  const Q = []; labels.slice(0, 2).forEach((lb, i) => { for(let k = 0; k < 3 + i; k++) Q.push(q('e' + i + k, LODF, lb, 'enunciado exato ' + i + k)); });
  const { sb, ativar } = mk(Q), c = sb.CONCURSOS_EMBUTIDOS.find(x => x.id === ID);
  const a = NE.analisar(sb, ativar, c, CARGO, Q, ['norma', 'curada']), m = a.materias.find(x => x.materia === LODF);
  t('lista ligada à matéria', m.listas, [LODF]);
  t('item 1 com assunto idêntico: 3 próprias', m.itens[0].proprias, 3);
  t('item 2 com assunto idêntico: 4 próprias', m.itens[1].proprias, 4);
  t('item sem questão: 0 próprias', m.itens[2].proprias, 0);
  t('sem divergência ferramenta × site', m.avisos, []);
  /* 2) o que o site marca como FALTA nunca tem questão própria na ferramenta, e vice-versa (a menos que "cobre") */
  sb.concursoLinhasPorAnexo([{ nome: LODF, total: 1 }], sb.CONCURSO.materias.map(x => ({ nome: x, faltante: true, total: 0 })));
  const falta = new Set(sb.concursoFaltantesDaMateria(LODF) || []), edl = sb.concursoEditalLinhas(LODF);
  const dif = m.itens.filter(i => { const L = edl.find(x => !x.cab && String(x.n) === i.n); return L && ((falta.has(L.label) && i.proprias > 0) || (!falta.has(L.label) && i.proprias === 0)); }).map(i => i.n);
  t('FALTA do site == 0 próprias na ferramenta', dif, []);
  /* 3) assunto que não cai em nenhum item aparece na reconciliação (não some em silêncio) */
  const Q2 = Q.concat([q('z1', LODF, 'Assunto que não existe no edital xyz', 'fora 1'), q('z2', LODF, 'Assunto que não existe no edital xyz', 'fora 2')]);
  const h2 = mk(Q2), a2 = NE.analisar(h2.sb, h2.ativar, h2.sb.CONCURSOS_EMBUTIDOS.find(x => x.id === ID), CARGO, Q2, ['norma']);
  t('assunto fora do edital reconciliado', a2.materias.find(x => x.materia === LODF).semItem.map(x => [x.tema, x.q]), [['Assunto que não existe no edital xyz', 2]]);
}

/* 4) candidata que já existe (mesmo enunciado) na lista da matéria não é contada de novo */
{
  const enun = 'a administração pública direta e indireta obedecerá aos princípios de legalidade impessoalidade moralidade publicidade e eficiência';
  const Q = [q('c1', LODF, 'x', enun, { artn: ['CF|37'], art: [37] }), q('c2', 'Constitucional', '13.2 Da Administração Pública: princípios e disposições gerais', enun, { artn: ['CF|37'], art: [37] })];
  const { sb, ativar } = mk(Q), c = sb.CONCURSOS_EMBUTIDOS.find(x => x.id === ID);
  const a = NE.analisar(sb, ativar, c, CARGO, Q, ['norma', 'curada', 'assunto']);
  t('candidata já presente na lista da matéria não conta', a.materias.find(x => x.materia === LODF).itens.reduce((s, i) => s + i.candidatas.length, 0), 0);
}

/* 5) cópia fiel ao export do site: classificação, cobrança, alternativas; e o importador do site lê o arquivo */
{
  const ce = { uid: 'k1', q: 'Texto do item certo ou errado sobre prazo.', t: 'CE', g: 'Errado', bc: 'CEBRASPE (CESPE) - TCDF/TCDF/Auditor/2025', nv: 'alta', td: '↑ Crescente', ap: 'prazo', as: 'numero', tr: 'prazo de 10 dias', co: 'o prazo é de 5 dias', ex: 'Explicação do erro.', ao: 'ia', cob: 'Literal da lei', r: '⚖️ **Art. 5** · Lei 9.784/1999\n📌 O prazo é de cinco dias.' };
  const mc = { uid: 'k2', q: 'Assinale a correta.', t: 'MC', g: 'B', bc: 'FGV - TCDF/TCDF/Auditor/2024', nv: 'media', td: '→ Estável', alt: [{ letra: 'a', texto: 'Primeira' }, { letra: 'b', texto: 'Segunda' }], r: '⚖️ **Art. 1** · CF/1988\n📌 Regra.' };
  const md = '# Lista de teste\n\n' + NE.questaoParaMd(ce, 1, '1 Assunto do edital') + '\n---\n\n' + NE.questaoParaMd(mc, 2, '2 Outro assunto') + '\n---\n';
  t('inclui Armadilha', /\*\*Armadilha:\*\* PRAZO \+ NUMERO/.test(md), true); t('inclui Trecho, Correção e Explicação', /\*\*Trecho:\*\* prazo de 10 dias[\s\S]*\*\*Correção:\*\* o prazo é de 5 dias[\s\S]*\*\*Explicação:\*\* Explicação do erro\./.test(md), true);
  t('inclui Cobrança e origem da classificação', /\*\*Cobrança:\*\* Literal da lei/.test(md) && /\*\*Origem da classificação:\*\* ia/.test(md), true); t('inclui alternativas da múltipla escolha', /- \*\*A\)\*\* Primeira\n- \*\*B\)\*\* Segunda/.test(md), true);
  t('assunto trocado pelo item do edital', /\*\*Assunto:\*\* 1 Assunto do edital/.test(md), true);
  /* o importador do site (parseMarkdownQuestoes + auxiliares de js/importacao.js) lê o arquivo gerado, sem navegador (o CI não tem playwright) */
  const imp = fs.readFileSync(path.join(__dirname, '..', 'js', 'importacao.js'), 'utf8'), vmx = require('vm'), sbi = { console };
  const fnx = (n) => { const a = imp.indexOf('function ' + n + '('); let d = 0; const b = imp.indexOf('{', a); for(let k = b; k < imp.length; k++){ if(imp[k] === '{') d++; else if(imp[k] === '}'){ d--; if(!d) return imp.slice(a, k + 1); } } };
  const fecho = new Set(['parseMarkdownQuestoes']); let mud = true; while(mud){ mud = false; for(const n of [...fecho]) (fnx(n).match(/\b[a-zA-Z_]\w*(?=\()/g) || []).forEach(m => { if(!fecho.has(m) && imp.includes('function ' + m + '(')){ fecho.add(m); mud = true; } }); }
  vmx.createContext(sbi); vmx.runInContext([...fecho].map(fnx).join('\n'), sbi);
  const r = sbi.parseMarkdownQuestoes(md);
  t('importador do site: leu as 2 questões', [r.results.length, r.ignoradas], [2, 0]);
  t('importador do site: gabaritos', r.results.map(x => x.g), ['Errado', 'B']);
  t('importador do site: enunciados', r.results.map(x => x.q), [ce.q, mc.q]);
  t('importador do site: assunto do edital', r.results.map(x => x.tema), ['1 Assunto do edital', '2 Outro assunto']);
  t('importador do site: alternativas da MC', r.results[1].alt && r.results[1].alt.length, 2);
}

/* 6) a foto de segurança percebe quando uma lista some (e não acusa quando nada mudou) */
{
  const Q = [q('f1', LODF, 'a', 'e1'), q('f2', 'Constitucional', 'b', 'e2'), q('f3', 'D.Tributário', 'c', 'e3')];
  const fotoA = JSON.stringify(FOTO.tirar(Q)), fotoB = JSON.stringify(FOTO.tirar(Q)), fotoC = JSON.stringify(FOTO.tirar(Q.filter(x => x.materia !== LODF)));
  t('foto repetida igual', fotoA === fotoB, true); t('foto muda quando uma lista some', fotoA === fotoC, false);
}
/* 7) js/apostilas-secoes.js (usado pelo selo "Atualizar de acordo com o edital") não pode ficar velho em relação aos .md das apostilas */
{
  const SEC = require('../tools/gerar_secoes_apostilas.js');
  t('js/apostilas-secoes.js em dia (rode: node tools/gerar_secoes_apostilas.js)', fs.readFileSync(path.join(__dirname, '..', 'js', 'apostilas-secoes.js'), 'utf8') === SEC.gerar(), true);
}
/* 8) RFB: lista ligada a 2+ matérias do edital (D.Tributário em Direito Tributário e Legislação Tributária) conta em cada aba só as questões dos assuntos daquela matéria (antes as duas abas mostravam o total da lista) */
{
  const { sb, ativar } = mk([]); const c = sb.CONCURSOS_EMBUTIDOS.find(x => x.id.startsWith('rfb'));
  if(c){
    ativar(c, ''); const ed = sb.concursoEditalLinhas('D.Tributário'), cabs = ed.filter(x => x.cab).map(x => x.cab);
    const folha = cab => sb.concLinhasDaMateriaEd(ed, cab).find(L => !L.cab && !L.pai);
    if(cabs.length >= 2){
      const l1 = folha(cabs[0]), l2 = folha(cabs[1]);
      const Q = [q('a1', 'D.Tributário', l1.label, 'e1'), q('a2', 'D.Tributário', l1.label, 'e2'), q('a3', 'D.Tributário', l2.label, 'e3')];
      const m2 = mk(Q); m2.ativar(c, '');
      const t1 = m2.sb.temasDaAbaMateria('D.Tributário', cabs[0]), t2 = m2.sb.temasDaAbaMateria('D.Tributário', cabs[1]);
      t('aba 1 conta só os assuntos dela', Q.filter(x => t1.has(x.tema)).length, 2);
      t('aba 2 conta só os assuntos dela', Q.filter(x => t2.has(x.tema)).length, 1);
      t('nenhuma questão nas duas abas', [...t1].filter(x => t2.has(x)).length, 0);
    }
  }
}
/* lista ligada a 2 matérias: o número do item se repete entre as seções; a busca por n precisa ficar dentro da matéria pedida (bug de 23/12/2026: a 2ª matéria lia o rótulo da 1ª) */
{
  const edl = [{ cab: 'Direito Tributário' }, { n: '1', label: '1 Competência tributária' }, { n: '2', label: '2 Limitações' },
               { cab: 'Legislação Tributária' }, { n: '1', label: '1 Imposto sobre a Renda' }, { n: '2', label: '2 CSLL' }];
  const dt = NE.linhasDaSecao(edl, 'Direito Tributário'), lt = NE.linhasDaSecao(edl, 'Legislação Tributária');
  t('seção da 1ª matéria', dt.map(x => x.label).join('|'), '1 Competência tributária|2 Limitações');
  t('seção da 2ª matéria', lt.map(x => x.label).join('|'), '1 Imposto sobre a Renda|2 CSLL');
  t('2ª matéria acha o item 1 dela', lt.find(x => String(x.n) === '1').label, '1 Imposto sobre a Renda');
  t('lista sem cabeçalho devolve tudo', NE.linhasDaSecao([{ n: '1', label: 'a' }], 'X').length, 1);
}
/* lista própria de um concurso nunca é oferecida para mesclar (bug de 23/12/2026: "Direito Tributário" da RFB, cópia da D.Tributário, caía no aviso de mesclar) */
{
  const vm = require('vm'), m3 = mk([{ uid: 'u1', materia: 'D.Tributário', tema: 'x', q: 'x' }]);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'importacao.js'), 'utf8').replace(/^(const|let) /mg, 'var '), m3.sb);
  const ex = m3.sb.listaExclusivaDeConcurso;
  t('título Banca - Matéria - data da lista própria', ex('FGV - Direito Tributário - 2026-12-23'), true);
  t('nome simples da lista própria', ex('Auditoria'), true);
  t('lista própria Direito Previdenciário (RFB)', ex('FGV - Direito Previdenciário - 2026-12-26'), true);
  t('Previdenciário da SEEC não é exclusiva', ex('FGV - Previdenciário - 2026-12-26'), false);
  t('lista compartilhada não é exclusiva', ex('FGV - D.Tributário - 2026-12-23'), false);
  m3.sb.materiasDisponiveis = () => ['D.Tributário'];
  m3.sb.concEntradaDaMateria = nome => (/^Direito Tribut/.test(nome) ? { mat: 'D.Tributário' } : null);   // o catálogo real trata "Direito Tributário" como apelido de D.Tributário
  t('título da lista própria não vira apelido de D.Tributário', m3.sb.materiaDoTituloExistente('FGV - Direito Tributário - 2026-12-26'), '');
  t('listaExclusivaNome devolve o nome próprio', m3.sb.listaExclusivaNome('FGV - Direito Tributário - 2026-12-26'), 'Direito Tributário');
  t('listaExclusivaNome ignora lista compartilhada', m3.sb.listaExclusivaNome('FGV - D.Tributário - 2026-12-26'), '');
  m3.sb.concursoCompararMateria = () => ({ diretas: [{ mat: 'D.Tributário', slug: 'dtrib' }] });
  t('matéria do edital com lista própria não vira D.Tributário', m3.sb.nomeNoSiteDaMateriaDoEdital('Direito Tributário'), 'Direito Tributário');
  t('par com lista própria não vira sugestão de mesclar', m3.sb.materiasDistintasDoMesmoEdital('Direito Tributário', 'D.Tributário'), true);
}
console.log('ferramentas:', ok, 'ok,', falhas, 'falhas'); process.exit(falhas ? 1 : 0);
