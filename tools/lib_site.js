/* Carrega do site (js/telas.js e js/importacao.js) só as funções puras de norma/artigo, para as ferramentas offline usarem a MESMA regra do site.
   Uso: const S = require('./lib_site.js')(raizDoRepo);  S.normalizarNorma('Lei nº 8.429/1992'), S.artigosDoCampo('Lei 8.429: 1, 2') */
const fs = require('fs'), vm = require('vm'), path = require('path');
function funcao(texto, nome){
  const i = texto.indexOf('function ' + nome + '('); if(i < 0) throw new Error('função não encontrada no site: ' + nome);
  let d = 0; const j = texto.indexOf('{', i);
  for(let k = j; k < texto.length; k++){ if(texto[k] === '{') d++; else if(texto[k] === '}'){ d--; if(!d) return texto.slice(i, k + 1); } }
  throw new Error('função sem fim: ' + nome);
}
module.exports = function(raiz){
  raiz = raiz || path.resolve(__dirname, '..');
  const tel = fs.readFileSync(path.join(raiz, 'js/telas.js'), 'utf8'), imp = fs.readFileSync(path.join(raiz, 'js/importacao.js'), 'utf8');
  const sb = {}; vm.createContext(sb);
  vm.runInContext(['normalizarNorma', 'parArtn'].map(n => funcao(tel, n)).join('\n'), sb);
  vm.runInContext(['numerosDeArtigos', 'artigosDoCampo'].map(n => funcao(imp, n)).join('\n'), sb);
  return { normalizarNorma: sb.normalizarNorma, parArtn: sb.parArtn, artigosDoCampo: sb.artigosDoCampo };
};
