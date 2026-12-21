#!/usr/bin/env node
/* Gera js/apostilas-secoes.js: os títulos das seções de cada apostila (do .md ao lado do PDF), para o site marcar "↻ Atualizar de acordo com o edital"
   quando o edital em uso tem itens sem seção na apostila. Rode depois de gerar ou alterar uma apostila (o teste tests/ferramentas.test.js falha se o arquivo ficar velho).
   Uso: node tools/gerar_secoes_apostilas.js            (grava js/apostilas-secoes.js)
        node tools/gerar_secoes_apostilas.js --texto    (só imprime) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const RAIZ = path.join(__dirname, '..');
function gerar(){
  const sb = {}; vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(RAIZ, 'js', 'apostilas-dados.js'), 'utf8').replace(/^const /mg, 'var '), sb);
  const out = {};
  (sb.APOSTILAS || []).filter(a => a.url).forEach(a => {
    const dir = path.join(RAIZ, path.dirname(a.url)); if(!fs.existsSync(dir)) return;
    const arqs = fs.readdirSync(dir).filter(f => f.endsWith('.md') && !/^LEIA/i.test(f)), md = arqs.find(f => /apostila/i.test(f)) || arqs[0]; if(!md) return;
    const tit = []; fs.readFileSync(path.join(dir, md), 'utf8').split('\n').forEach(l => { const m = l.match(/^#{2,3}\s+(.+)$/); if(m && !/^(Sumário|Anexo|Palavras-chave|Checklist|Teoria completa)/i.test(m[1])) tit.push(m[1].trim()); });
    if(tit.length) out[a.url] = tit;
  });
  return '/* GERADO por tools/gerar_secoes_apostilas.js: títulos das seções de cada apostila (não editar à mão). */\nconst APOSTILAS_SECOES = ' + JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"') + ';\n';
}
module.exports = { gerar };
if(require.main === module){ const t = gerar(); if(process.argv.includes('--texto')) console.log(t.slice(0, 600) + '...'); else { fs.writeFileSync(path.join(RAIZ, 'js', 'apostilas-secoes.js'), t); console.log('js/apostilas-secoes.js:', t.length, 'bytes,', (t.match(/\n"/g) || []).length + 1, 'apostilas'); } }
