/* Carrega a plataforma (js/concurso.js + trechos de telas.js/importacao.js/cobertura-outras-listas.js) numa caixa (vm) com um conjunto de questões
   em ALL_QUESTIONS, para calcular FALTA, linhas por matéria e candidatas SEM abrir o navegador. Só leitura: não altera nada do site.
   Uso (módulo): const { sb, ativar } = require('./harness_site.js')(questoes);  // questoes: [{uid, materia(lista), tema, q, artn, art, ...}] */
const fs = require('fs'), vm = require('vm'), path = require('path');
const RAIZ = path.join(__dirname, '..');
const noop = () => {};
function fn(t, n){ const i = t.indexOf('function ' + n + '('); if(i < 0) throw new Error('sem ' + n); let d = 0; const j = t.indexOf('{', i); for(let k = j; k < t.length; k++){ if(t[k] === '{') d++; else if(t[k] === '}'){ d--; if(!d) return t.slice(i, k + 1); } } }
const sv = t => t.replace(/^const /mg, 'var ').replace(/^let /mg, 'var ');
module.exports = function carregarSite(Q){
  const sb = { console, document: { addEventListener: noop, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], documentElement: { style: { setProperty: noop } } },
    localStorage: { getItem: () => null, setItem: noop }, navigator: {}, setTimeout: noop, location: { search: '', hash: '' } };
  sb.window = sb; vm.createContext(sb);
  const ler = f => fs.readFileSync(path.join(RAIZ, 'js', f), 'utf8'), tel = ler('telas.js'), imp = ler('importacao.js');
  vm.runInContext(sv(ler('concursos-embutidos.js')), sb);
  vm.runInContext(sv(ler('apostilas-dados.js')), sb);
  vm.runInContext(sv(ler('concurso.js')), sb);
  vm.runInContext(['normalizarNorma', 'parArtn'].map(n => fn(tel, n)).join('\n'), sb);
  vm.runInContext(['numerosDeArtigos', 'artigosDoCampo'].map(n => fn(imp, n)).join('\n'), sb);
  const i = tel.indexOf('function ligarTemasAoEdital'), j = tel.indexOf('/* Rótulo do assunto'),
    k0 = tel.indexOf('/* RFB: itens da matéria que uma lista complementar'), k = k0 >= 0 ? k0 : tel.indexOf('function concursoFaltantesDaMateria'), l = tel.indexOf('function distribuicaoAssuntosMateriaHtml');
  vm.runInContext(sv(tel.slice(i, j) + tel.slice(k, l)), sb);
  vm.runInContext("function esc(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;');} function nomeMateriaTela(m){return m;}", sb);
  vm.runInContext(sv(ler('cobertura-outras-listas.js')), sb);
  sb.ALL_QUESTIONS = Q; sb.questoesDaMateria = m => Q.filter(q => q.materia === m);
  /* ativa um concurso (objeto do cadastro) e um cargo, do mesmo jeito que concursoCarregar() */
  function ativar(c, cargoNome){
    const cargo = (c.cargos || []).some(x => x.nome === cargoNome) ? cargoNome : ((c.cargos || [])[0] || {}).nome || c.cargo || '';
    const cgo = (c.cargos || []).find(x => x.nome === cargo) || {};
    sb.CONCURSO_MAT_ANEXO = undefined;
    sb.CONCURSO = Object.assign({}, sb.CONCURSO_PADRAO, c, { padrao: false, cargo, materias: sb.concursoMateriasDoCargo(c, cargo), qtd: Object.assign({}, c.qtdComuns || {}, cgo.qtd || {}), itensCargo: cgo.itens || [], topicos: Object.assign({}, c.topicosComuns || {}, cgo.topicos || {}) });
    if(sb.CONCURSO.numeraMaterias){ sb.CONCURSO.numMaterias = {}; sb.CONCURSO.materias.forEach((m, n) => { sb.CONCURSO.numMaterias[m] = n + 1; }); }
    return sb.CONCURSO;
  }
  return { sb, ativar };
};
