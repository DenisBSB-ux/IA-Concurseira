#!/usr/bin/env node
/* FOTO DE SEGURANÇA dos concursos embutidos: guarda, para cada concurso/cargo, as linhas da tabela por matéria (rótulo, lista ligada, FALTA LISTA) e as listas visíveis,
   calculadas com as questões reais (nuvem ou listas .md). Rode `gerar` ANTES de mexer em regra compartilhada (filtro de listas/assuntos, ligação por nome/norma, menus)
   e `comparar` DEPOIS: qualquer concurso que mudou sem querer aparece na hora. Só leitura.
   Uso:
     node tools/foto_concursos.js gerar    foto.json [--fonte nuvem|<pasta|zip>]
     node tools/foto_concursos.js comparar foto.json [--fonte nuvem|<pasta|zip>]   (sai com código 1 se algo mudou) */
const fs = require('fs');
const P = require('./prateleira.js'), carregarSite = require('./harness_site.js');
function questoes(fonte){
  const Q = []; let u = 0;
  if(fonte === 'nuvem'){ P.lerNuvem(false).Q.forEach(x => Q.push({ uid: 'n' + (u++), materia: x.lista, tema: x.tema, q: x.chave })); return Q; }
  const pasta = P.pastaDeMd(fonte);
  fs.readdirSync(pasta).filter(f => f.endsWith('.md')).sort().forEach(f => P.lerLista(require('path').join(pasta, f)).forEach(x => Q.push({ uid: 'm' + (u++), materia: x.lista, tema: x.tema, q: x.chave })));
  return Q;
}
function tirar(fonte){
  const Q = Array.isArray(fonte) ? fonte : questoes(fonte), { sb, ativar } = carregarSite(Q), out = {}, nomes = [...new Set(Q.map(q => q.materia))];
  for(const c of sb.CONCURSOS_EMBUTIDOS) for(const cg of ((c.cargos || []).length ? c.cargos : [{ nome: '' }])){
    const k = c.id + '|' + cg.nome;
    try{ const cc = ativar(c, cg.nome), cmp = sb.concursoComparar(cc), rows = sb.concursoLinhasPorAnexo ? sb.concursoLinhasPorAnexo(nomes.map(m => ({ nome: m, total: 1 })), cc.materias.map(m => ({ nome: m, faltante: true, total: 0 }))) : null;
      const visiveis = nomes.filter(n => { try{ return sb.concursoMateriaNoCargo ? sb.concursoMateriaNoCargo(n) : true; }catch(_){ return true; } });
      out[k] = { linhas: (rows || []).map(l => [l.rotulo || '', l.nome, !!l.faltante, l.matEd || '', l.refLista || '']), cobertas: cmp.cobertas, parciais: cmp.parciais, semLista: (cmp.semLista || []).map(x => x.materia), visiveis };
    }catch(e){ out[k] = { erro: String(e).slice(0, 120) }; }
  }
  return out;
}
module.exports = { tirar };
if(require.main !== module){ /* usado como módulo (testes) */ } else {
const [cmd, arq] = process.argv.slice(2), i = process.argv.indexOf('--fonte'), fonte = i < 0 ? 'nuvem' : process.argv[i + 1];
if(cmd === 'gerar' && arq){ const f = tirar(fonte); fs.writeFileSync(arq, JSON.stringify(f)); console.log('Foto de', Object.keys(f).length, 'concursos/cargos gravada em', arq); }
else if(cmd === 'comparar' && arq){
  const a = JSON.parse(fs.readFileSync(arq, 'utf8')), b = tirar(fonte), mud = [];
  for(const k of new Set([...Object.keys(a), ...Object.keys(b)])){ if(!a[k]) mud.push(k + ' — NOVO'); else if(!b[k]) mud.push(k + ' — REMOVIDO'); else if(JSON.stringify(a[k]) !== JSON.stringify(b[k])){ const d = Object.keys(a[k]).filter(c => JSON.stringify(a[k][c]) !== JSON.stringify(b[k][c])); mud.push(k + ' — mudou: ' + d.join(', ')); } }
  console.log(mud.length ? 'MUDOU (confira se foi pedido):\n  ' + mud.join('\n  ') : 'Nada mudou em ' + Object.keys(b).length + ' concursos/cargos.'); process.exit(mud.length ? 1 : 0);
} else console.log('Uso:\n  node tools/foto_concursos.js gerar foto.json [--fonte nuvem|<pasta|zip>]\n  node tools/foto_concursos.js comparar foto.json [--fonte ...]');
}
