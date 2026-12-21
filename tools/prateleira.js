#!/usr/bin/env node
/* PRATELEIRA PADRONIZADA: índice único de todas as questões das listas exportadas do site (zip ou pasta de .md).
   Cada questão ganha um rótulo único: lista de origem, assunto (com e sem a numeração do edital de origem), norma + artigo (do campo Artigo ou da linha ⚖️),
   tipo, banca/ano e chave de duplicata. Serve para o "supermercado": dado o item do edital, achar as questões em qualquer lista.
   Não altera o site nem as listas; o índice (prateleira.json) é local e não vai para o repositório.

   Uso:
     node tools/prateleira.js gerar  nuvem [prateleira.json]                # lê DIRETO da nuvem pública (sem zip, sem login)
     node tools/prateleira.js gerar  <zip-ou-pasta> [prateleira.json]      # ou das listas exportadas (zip/pasta de .md)
     node tools/prateleira.js norma  <prateleira.json> "Lei 8.429" [artigo]  # onde estão as questões de uma norma
     node tools/prateleira.js assunto <prateleira.json> "improbidade"        # assuntos que contêm o texto, por lista */
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const S = require('./lib_site.js')();
const nrm = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const semNumero = t => String(t || '').replace(/^\s*\d+(?:\s*[.–-]\s*\d+)*(?:\s*[–-]\s*\d+(?:\.\d+)*)?\.?\s+/, '').trim();
const numeroDe = t => (String(t || '').match(/^\s*(\d+(?:\s*[.–-]\s*\d+)*)/) || [, ''])[1].replace(/\s+/g, '');

function pastaDeMd(entrada){
  if(fs.statSync(entrada).isDirectory()) return entrada;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prateleira-'));
  execFileSync('unzip', ['-o', '-q', entrada, '-d', tmp]);
  return tmp;
}
/* Padroniza o nome da norma: o site grava variações ("CF", "CF/1988", "Código Civil (Lei 10.406/2002)", "Art. 16 · CTN"); aqui todas viram um nome único para a busca. */
function canonNorma(n){
  let t = String(n || '').trim();
  if(t.includes(';')) t = t.split(';')[0].trim();
  if(t.includes('·')) t = t.split('·').pop().trim();
  const sem = t.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const ALIAS = [[/^(CF|CF\/\d{2,4}|Constitui[çc][ãa]o.*)$/i, 'CF'], [/\bCTN\b|5\.?172/i, 'CTN'], [/C[óo]digo Civil|10\.?406/i, 'Lei 10.406'], [/C[óo]digo Penal|2\.?848/i, 'Decreto-Lei 2.848'],
    [/LINDB|4\.?657/i, 'Decreto-Lei 4.657'], [/\bLC 101|\bLRF\b/i, 'LC 101'], [/\bLC 87\b|Kandir/i, 'LC 87'], [/LGPD|13\.?709/i, 'Lei 13.709'], [/6\.?404/i, 'Lei 6.404']];
  for(const [re, to] of ALIAS) if(re.test(t) || re.test(sem)) return to;
  return sem.replace(/\/\d{4}$/, '').trim() || t;
}
function normasDoBloco(b){
  const campo = (b.match(/\*\*Art(?:igos?)?\.?:\*\*\s*([^\n]+)/) || [])[1];
  if(campo){ const r = S.artigosDoCampo(campo); if(r && r.artn && r.artn.length) return r.artn.map(S.parArtn).map(([n, a]) => ({ norma: canonNorma(S.normalizarNorma(n)), art: +a })); }
  const out = [];
  (b.match(/⚖️[^\n]*/g) || []).forEach(l => {
    const m = l.match(/⚖️\s*\*\*(?:Art\.?|Artigos?)\s*([\d.]+)[^\n]*?·\s*([^\n]+)/);
    if(m){ const art = +m[1].replace(/\./g, ''), norma = canonNorma(S.normalizarNorma(m[2].replace(/\*\*/g, '').trim())); if(art && norma) out.push({ norma, art }); }
  });
  return out;
}
/* Lê DIRETO da nuvem (Firestore, coleção pública "publico", só leitura, sem login): as matérias publicadas e não removidas, com as questões de cada pedaço (__pN).
   Só vê o que foi publicado com "Publicar na nuvem"; o progresso pessoal (coleção "progresso") e importações não publicadas ficam fora. */
const PROJETO = 'plataforma-questoes-b6f07';
function valorFs(x){
  const k = Object.keys(x)[0], v = x[k];
  if(k === 'arrayValue') return (v.values || []).map(valorFs);
  if(k === 'mapValue'){ const o = {}; Object.entries(v.fields || {}).forEach(([a, b]) => { o[a] = valorFs(b); }); return o; }
  if(k === 'nullValue') return null;
  if(k === 'integerValue') return Number(v);
  return v;
}
function lerNuvem(completo){
  const docs = []; let tok = '';
  do {
    const url = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents/publico?pageSize=300${tok ? '&pageToken=' + encodeURIComponent(tok) : ''}`;
    const r = JSON.parse(execFileSync('curl', ['-s', '-m', '90', url], { maxBuffer: 1 << 29 }).toString());
    if(r.error) throw new Error('Firestore: ' + (r.error.message || JSON.stringify(r.error)));
    docs.push(...(r.documents || [])); tok = r.nextPageToken || '';
  } while(tok);
  const por = {}; docs.forEach(d => { por[d.name.split('/').pop()] = d; });
  const Q = [], listas = [], avisos = [];
  Object.entries(por).filter(([n]) => !n.includes('__p')).forEach(([slug, d]) => {
    const f = d.fields || {}; if(!f.materia || (f.removido && f.removido.booleanValue) || !f.numChunks) return;
    const lista = f.materia.stringValue, n = Number(f.numChunks.integerValue); let qtd = 0;
    for(let i = 0; i < n; i++){
      const c = por[slug + '__p' + i]; if(!c){ avisos.push(`«${lista}»: pedaço ${i + 1}/${n} ausente na nuvem (a lista pode estar incompleta aqui)`); continue; }
      for(const it of (c.fields.questoes && c.fields.questoes.arrayValue.values) || []){
        const q = valorFs(it); if(q.duplicataOculta) continue; qtd++;
        const r = String(q.r || '');
        Q.push({ id: q.uid, lista, tema: q.tema || '', temaPadrao: semNumero(q.tema) || q.tema || '', numOrigem: numeroDe(q.tema), normas: normasDoBloco(r), tipo: q.t === 'MC' ? 'MC' : 'CE', gab: q.g || '', banca: String(q.bc || '').split('/')[0].trim(), ano: String(q.ar || ''), resolvida: r.trim().length > 0, chave: nrm(q.q).slice(-160), foraEdital: !!q.foraEdital, ...(completo ? { raw: q } : {}) });
      }
    }
    if(!qtd) avisos.push(`«${lista}»: manifesto com ${n} pedaço(s), mas 0 questões lidas`);
    listas.push({ slug, lista, qtd, atualizado: d.updateTime.slice(0, 10) });
  });
  if(avisos.length) console.error('⚠️  Leitura da nuvem incompleta:\n  ' + avisos.join('\n  '));
  return { Q, listas, avisos };
}
function lerLista(arq){
  const t = fs.readFileSync(arq, 'utf8'), lista = ((t.match(/^# (.*)$/m) || [, path.basename(arq)])[1]).trim(), qs = [];
  for(const b of t.split(/^(?=## QUESTÃO \d+\s*$)/m).slice(1)){
    const g = r => { const m = b.match(r); return m ? m[1].trim() : ''; };
    const enun = (b.match(/### Enunciado\s*\n([\s\S]*?)(?=\n\*\*Gabarito|\n### Alternativas|$)/) || [, ''])[1].trim();
    const tema = g(/\*\*Assunto:\*\*\s*(.+)/), bc = g(/\*\*Banca\/Cargo:\*\*\s*(.+)/);
    qs.push({
      id: g(/\*\*ID:\*\*\s*(\S+)/), lista, tema, temaPadrao: semNumero(tema) || tema, numOrigem: numeroDe(tema),
      normas: normasDoBloco(b), tipo: /### Alternativas/.test(b) ? 'MC' : 'CE', gab: g(/\*\*Gabarito:\*\*\s*(\S+)/),
      banca: bc.split('/')[0].trim(), ano: g(/\*\*Ano:\*\*\s*(\d{4})/), resolvida: /### Resolução\s*\n\s*\S/.test(b),
      chave: nrm(enun).slice(-160),
    });
  }
  return qs;
}
function gerar(entrada, saida){
  let Q = [];
  if(entrada === 'nuvem'){ const n = lerNuvem(); Q = n.Q; console.log('Nuvem (publico): ' + n.listas.length + ' matérias publicadas | ' + n.listas.map(l => l.lista + ' ' + l.qtd + ' (' + l.atualizado + ')').join('; ')); }
  else { const pasta = pastaDeMd(entrada), arqs = fs.readdirSync(pasta).filter(f => f.endsWith('.md')).sort(); arqs.forEach(f => lerLista(path.join(pasta, f)).forEach(q => Q.push(q))); }
  const listas = {}, normas = {}, assuntos = {}, porChave = {};
  Q.forEach(q => {
    const L = listas[q.lista] = listas[q.lista] || { q: 0, CE: 0, MC: 0, comNorma: 0, semResolucao: 0, assuntos: new Set() };
    L.q++; L[q.tipo]++; if(q.normas.length) L.comNorma++; if(!q.resolvida) L.semResolucao++; L.assuntos.add(q.tema);
    q.normas.forEach(({ norma, art }) => { const N = normas[norma] = normas[norma] || { total: 0, listas: {}, artigos: {} }; N.total++; N.listas[q.lista] = (N.listas[q.lista] || 0) + 1; N.artigos[art] = (N.artigos[art] || 0) + 1; });
    const k = nrm(q.temaPadrao), A = assuntos[k] = assuntos[k] || { rotulo: q.temaPadrao, total: 0, listas: {}, numeros: {} };
    A.total++; A.listas[q.lista] = (A.listas[q.lista] || 0) + 1; if(q.numOrigem) A.numeros[q.numOrigem] = (A.numeros[q.numOrigem] || 0) + 1;
    (porChave[q.chave] = porChave[q.chave] || []).push(q);
  });
  const dups = Object.values(porChave).filter(g => g.length > 1 && new Set(g.map(x => x.lista)).size > 1);
  const pares = {}; dups.forEach(g => { const ls = [...new Set(g.map(x => x.lista))].sort(); const k = ls.join(' × '); pares[k] = (pares[k] || 0) + 1; });
  const resumoListas = Object.entries(listas).map(([nome, L]) => ({ nome, q: L.q, CE: L.CE, MC: L.MC, comNorma: L.comNorma, semResolucao: L.semResolucao, assuntos: L.assuntos.size })).sort((a, b) => b.q - a.q);
  const indice = { geradoEm: new Date().toISOString().slice(0, 10), total: Q.length, listas: resumoListas, normas, assuntos, duplicatasEntreListas: { grupos: dups.length, pares }, questoes: Q };
  fs.writeFileSync(saida, JSON.stringify(indice));
  const comNorma = Q.filter(q => q.normas.length).length;
  console.log(`Prateleira: ${Q.length} questões em ${resumoListas.length} listas | com norma+artigo: ${comNorma} (${Math.round(100 * comNorma / Q.length)}%) | assuntos padronizados: ${Object.keys(assuntos).length} | normas: ${Object.keys(normas).length}`);
  console.log(`Duplicatas entre listas (mesmo enunciado em 2+ listas): ${dups.length} grupos`);
  Object.entries(pares).sort((a, b) => b[1] - a[1]).slice(0, 8).forEach(([k, n]) => console.log('   ', String(n).padStart(4), k));
  console.log('\nLista'.padEnd(40), 'q'.padStart(5), 'CE'.padStart(5), 'MC'.padStart(5), '%norma'.padStart(7), 'assuntos'.padStart(9));
  resumoListas.forEach(l => console.log(l.nome.slice(0, 38).padEnd(40), String(l.q).padStart(5), String(l.CE).padStart(5), String(l.MC).padStart(5), (Math.round(100 * l.comNorma / l.q) + '%').padStart(7), String(l.assuntos).padStart(9)));
  console.log('\nNormas mais presentes:'); Object.entries(normas).sort((a, b) => b[1].total - a[1].total).slice(0, 12).forEach(([n, v]) => console.log('   ', String(v.total).padStart(5), n, '|', Object.entries(v.listas).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([l, c]) => l + ' ' + c).join('; ')));
  console.log('\nGravado em', saida);
}
function carregar(arq){ return JSON.parse(fs.readFileSync(arq, 'utf8')); }
function consultaNorma(arq, norma, artigo){
  const idx = carregar(arq), nm = canonNorma(S.normalizarNorma(norma)), N = idx.normas[nm];
  if(!N){ console.log('Norma não encontrada:', nm, '| parecidas:', Object.keys(idx.normas).filter(k => nrm(k).includes(nrm(norma))).slice(0, 8).join(', ') || '-'); return; }
  const qs = idx.questoes.filter(q => q.normas.some(n => n.norma === nm && (!artigo || n.art === +artigo)));
  console.log(`${nm}${artigo ? ' art. ' + artigo : ''}: ${qs.length} questões`);
  const por = {}; qs.forEach(q => { const k = q.lista + ' | ' + q.temaPadrao.slice(0, 60); por[k] = (por[k] || 0) + 1; });
  Object.entries(por).sort((a, b) => b[1] - a[1]).forEach(([k, n]) => console.log('  ', String(n).padStart(4), k));
}
function consultaAssunto(arq, texto){
  const idx = carregar(arq), t = nrm(texto), achados = Object.values(idx.assuntos).filter(a => nrm(a.rotulo).includes(t));
  achados.sort((a, b) => b.total - a.total).slice(0, 40).forEach(a => console.log(String(a.total).padStart(5), a.rotulo.slice(0, 70), '|', Object.entries(a.listas).map(([l, c]) => l + ' ' + c).join('; ')));
  if(!achados.length) console.log('Nenhum assunto com "' + texto + '".');
}
module.exports = { lerNuvem, lerLista, pastaDeMd, canonNorma, normasDoBloco, nrm, semNumero };
const [cmd, a, b, c] = process.argv.slice(2);
if(require.main !== module){ /* usado como módulo (novo_edital.js): não executa a linha de comando */ }
else if(cmd === 'gerar' && a) gerar(a, b || 'prateleira.json');
else if(cmd === 'norma' && a && b) consultaNorma(a, b, c);
else if(cmd === 'assunto' && a && b) consultaAssunto(a, b);
else console.log('Uso:\n  node tools/prateleira.js gerar <zip-ou-pasta> [prateleira.json]\n  node tools/prateleira.js norma <prateleira.json> "Lei 8.429" [artigo]\n  node tools/prateleira.js assunto <prateleira.json> "improbidade"');
