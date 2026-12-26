#!/usr/bin/env node
/* Publica uma lista (.md) na nuvem (Firestore, coleção "publico") SEM abrir o navegador, usando o próprio código do site:
   carrega a plataforma numa caixa (vm), lê a nuvem atual, roda a MESMA importação do botão "+ Nova matéria" (processImportedText /
   confirmarImportPendente) e a MESMA publicação (publicarQuestoesNoFirestore: pedaços __pN + manifesto). Só o Firestore é trocado por
   um adaptador que fala com a API REST. Nada diverge do que o site faria no navegador de quem é administrador.

   Uso:
     node tools/publicar_nuvem.js <lista.md> [--modo somar|substituir] [--publicar] [--concurso <id>]
   Sem --publicar é SEMPRE simulação ("dry-run"): não escreve nada; mostra o que seria gravado e compara com o que já está na nuvem.
   Com --publicar grava de verdade. Credencial (só então): conta de serviço do Firebase/Google Cloud com o papel "Cloud Datastore User",
   em FIREBASE_SA_JSON (conteúdo do JSON) ou FIREBASE_SA_ARQUIVO (caminho). A conta de serviço ignora as regras do Firestore; por isso
   a chave nunca vai ao repositório nem ao chat, e pode ser revogada a qualquer momento no console do Google Cloud.
   Travas: não grava matéria "removida" (túmulo) sem a importação explícita; recusa se a contagem final ficar menor que a da nuvem
   (a menos que --modo substituir); confere de volta o que gravou. */
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const RAIZ = path.join(__dirname, '..');
const PROJETO = 'plataforma-questoes-b6f07';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents`;
const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const ARQ = process.argv[2];
const MODO = arg('--modo', 'somar'), PUBLICAR = process.argv.includes('--publicar'), CONCURSO = arg('--concurso', '');
if(!ARQ || ARQ.startsWith('--') || !fs.existsSync(ARQ)){ console.error('Uso: node tools/publicar_nuvem.js <lista.md> [--modo somar|substituir] [--publicar] [--concurso <id>]'); process.exit(2); }
if(!['somar', 'substituir'].includes(MODO)){ console.error('--modo deve ser somar ou substituir'); process.exit(2); }

/* ---------- Firestore REST ---------- */
function curl(args, corpo){
  const a = ['-s', '-m', '120', ...args];
  let tmp = null;
  if(corpo !== undefined){ tmp = path.join(require('os').tmpdir(), 'pn_' + process.pid + '_' + Math.random().toString(36).slice(2) + '.json'); fs.writeFileSync(tmp, corpo); a.push('--data-binary', '@' + tmp); }
  try{ return execFileSync('curl', a, { maxBuffer: 1 << 29 }).toString(); } finally { if(tmp) try{ fs.unlinkSync(tmp); }catch(_){} }
}
let TOKEN = null, TOKEN_EXP = 0;
function credencial(){
  const j = process.env.FIREBASE_SA_JSON || (process.env.FIREBASE_SA_ARQUIVO && fs.readFileSync(process.env.FIREBASE_SA_ARQUIVO, 'utf8'));
  if(!j) throw new Error('Sem credencial: defina FIREBASE_SA_JSON (ou FIREBASE_SA_ARQUIVO) com a chave da conta de serviço.');
  const c = JSON.parse(j); if(!c.private_key || !c.client_email) throw new Error('Chave de conta de serviço inválida (faltam private_key/client_email).');
  return c;
}
function tokenAcesso(){
  if(TOKEN && Date.now() < TOKEN_EXP - 60000) return TOKEN;
  const c = credencial(), b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), agora = Math.floor(Date.now() / 1000);
  const corpo = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({ iss: c.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: agora, exp: agora + 3300 });
  const jwt = corpo + '.' + crypto.sign('RSA-SHA256', Buffer.from(corpo), c.private_key).toString('base64url');
  const r = JSON.parse(curl(['-X', 'POST', 'https://oauth2.googleapis.com/token', '-H', 'Content-Type: application/x-www-form-urlencoded'], 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + jwt));
  if(!r.access_token) throw new Error('Não obtive o token do Google: ' + (r.error_description || r.error || JSON.stringify(r)).slice(0, 200));
  TOKEN = r.access_token; TOKEN_EXP = Date.now() + 3300 * 1000; return TOKEN;
}
const cab = () => PUBLICAR ? ['-H', 'Authorization: Bearer ' + tokenAcesso(), '-H', 'Content-Type: application/json'] : ['-H', 'Content-Type: application/json'];
function paraFs(v){
  if(v === null || v === undefined) return { nullValue: null };
  if(typeof v === 'boolean') return { booleanValue: v };
  if(typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if(typeof v === 'string') return { stringValue: v };
  if(Array.isArray(v)) return { arrayValue: { values: v.map(paraFs) } };
  const f = {}; Object.entries(v).forEach(([k, x]) => { if(x !== undefined) f[k] = paraFs(x); }); return { mapValue: { fields: f } };
}
function deFs(x){
  const k = Object.keys(x)[0], v = x[k];
  if(k === 'arrayValue') return (v.values || []).map(deFs);
  if(k === 'mapValue'){ const o = {}; Object.entries(v.fields || {}).forEach(([a, b]) => { o[a] = deFs(b); }); return o; }
  if(k === 'nullValue') return null;
  if(k === 'integerValue') return Number(v);
  return v;
}
const dadosDoc = d => { const o = {}; Object.entries(d.fields || {}).forEach(([a, b]) => { o[a] = deFs(b); }); return o; };
const idDoc = d => d.name.split('/').pop();
function listarNuvem(){
  const docs = []; let tok = '';
  do {
    const r = JSON.parse(curl([...cab(), `${BASE}/publico?pageSize=300${tok ? '&pageToken=' + encodeURIComponent(tok) : ''}`]));
    if(r.error) throw new Error('Firestore: ' + (r.error.message || JSON.stringify(r.error)));
    docs.push(...(r.documents || [])); tok = r.nextPageToken || '';
  } while(tok);
  return docs;
}
/* Adaptador com a mesma forma de firebase.firestore() que nuvem.js usa: collection('publico').get() / .doc(id).get()/.set()/.delete() */
const NUVEM = {}; // id → dados (estado da nuvem; atualizado pelas gravações simuladas para as leituras seguintes)
const GRAVACOES = []; const REMOCOES = [];
const fbDbShim = { collection: nome => {
  if(nome !== 'publico') throw new Error('Coleção não prevista: ' + nome);
  return {
    get: async () => ({ docs: Object.entries(NUVEM).map(([id, dados]) => ({ id, data: () => dados })) }),
    doc: id => ({
      get: async () => ({ exists: id in NUVEM, data: () => NUVEM[id] }),
      set: async dados => { const limpo = JSON.parse(JSON.stringify(dados)); GRAVACOES.push({ id, dados: limpo }); NUVEM[id] = limpo;
        if(PUBLICAR){ const r = JSON.parse(curl([...cab(), '-X', 'PATCH', `${BASE}/publico/${encodeURIComponent(id)}`], JSON.stringify({ fields: paraFs(limpo).mapValue.fields }))); if(r.error) throw Object.assign(new Error(r.error.message), { code: r.error.status === 'PERMISSION_DENIED' ? 'permission-denied' : r.error.status }); } },
      delete: async () => { REMOCOES.push(id); delete NUVEM[id];
        if(PUBLICAR){ const r = curl([...cab(), '-X', 'DELETE', `${BASE}/publico/${encodeURIComponent(id)}`]); if(/"error"/.test(r)) throw new Error(r.slice(0, 200)); } },
    }),
  };
} };

/* ---------- a plataforma numa caixa (vm) ---------- */
const noop = () => {};
const el = () => new Proxy(function(){}, { get: (t, k) => k === 'style' || k === 'classList' || k === 'dataset' ? new Proxy({}, { get: () => noop, set: () => true }) : (k === 'length' ? 0 : (k === 'value' || k === 'innerHTML' || k === 'textContent' ? '' : noop)), set: () => true, apply: () => el() });
const store = {};
const sb = { console, document: { addEventListener: noop, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: () => el(), body: el(), head: el(), documentElement: { style: { setProperty: noop } } },
  localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  navigator: { userAgent: 'node' }, setTimeout, clearTimeout, setInterval: noop, location: { search: '', hash: '', href: '', pathname: '' }, history: { replaceState: noop, pushState: noop },
  addEventListener: noop, alert: noop, confirm: () => true, prompt: () => '', requestAnimationFrame: noop, fetch: async () => ({ ok: false }), TextEncoder, TextDecoder, Blob: class {}, URL: { createObjectURL: () => '' }, Date, JSON, Math, Promise };
sb.sessionStorage = sb.localStorage; sb.window = sb; vm.createContext(sb);
const sv = t => t.replace(/^const /mg, 'var ').replace(/^let /mg, 'var ');
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]+src="(js\/[^"?]+)/g)].map(m => m[1]);
const versao = (html.match(/versao:\s*'(v\d+)'/) || [])[1] || null;
scripts.forEach(f => { if(/init\.js|treino-|teoria-cartoes|-texto\.js|doutrina|firebase|resumos|cobranca/i.test(f)) return;
  try{ vm.runInContext(sv(fs.readFileSync(path.join(RAIZ, f), 'utf8')), sb, { filename: f }); }catch(e){ /* igual ao navegador: um script de interface pode falhar sem a tela */ } });
['render', 'desfImpAbrir', 'desfImpCapturar'].forEach(n => { sb[n] = noop; });
sb.desfImpFechar = async () => {}; sb.comTravaDeEscrita = async f => f();
sb.__TCDF_BUILD__ = { versao };

(async () => {
  // 1) estado atual da nuvem
  listarNuvem().forEach(d => { NUVEM[idDoc(d)] = dadosDoc(d); });
  const antes = JSON.parse(JSON.stringify(NUVEM));
  sb.FIREBASE_OK = true; sb.fbDb = fbDbShim;
  const ok = await sb.carregarMateriasPublicas();
  const contar = () => { const p = {}; sb.ALL_QUESTIONS.forEach(q => { p[q.materia] = (p[q.materia] || 0) + 1; }); return p; };
  const antesQ = contar();
  console.log(`Nuvem lida: ${Object.keys(antes).length} documentos | leitura ${ok ? 'completa' : 'COM FALHA'} | ${Object.keys(antesQ).length} matérias, ${sb.ALL_QUESTIONS.length} questões`);
  if(!ok){ console.error('Parei: a leitura da nuvem falhou.'); process.exit(1); }
  if(CONCURSO){ const c = (sb.CONCURSOS_EMBUTIDOS || []).find(x => x.id === CONCURSO); if(!c){ console.error('Concurso não encontrado: ' + CONCURSO); process.exit(1); } try{ sb.concursoEscolher(c.id, c.cargos && c.cargos[0] && c.cargos[0].nome); }catch(e){ console.error('Aviso ao escolher o concurso: ' + e.message); } }
  // 2) a importação (a mesma do botão "+ Nova matéria")
  const conteudo = fs.readFileSync(ARQ, 'utf8');
  await sb.processImportedText(conteudo);
  if(sb.STATE.importSemelhante){ console.log('Aviso "parece o mesmo de outra matéria": seguindo como matéria separada.'); await sb.confirmarImportSemelhante('separar'); }
  if(sb.STATE.importPendente){ console.log('Matéria já existe (' + sb.STATE.importPendente.materiaNome + '): modo ' + MODO + '.'); await sb.confirmarImportPendente(MODO); }
  const log = sb.STATE.importLog || {};
  console.log('Resultado da importação:', JSON.stringify({ materia: log.materia, importadas: log.importadas, ignoradas: log.ignoradas, publicado: log.publicadoAutomaticamente, erro: log.erroPublicacao }).slice(0, 400));
  const depoisQ = contar(), mudou = [...new Set([...Object.keys(antesQ), ...Object.keys(depoisQ)])].filter(m => (antesQ[m] || 0) !== (depoisQ[m] || 0));
  console.log('Matérias que mudaram (antes → depois):'); mudou.forEach(m => console.log(`  ${m}: ${antesQ[m] || 0} → ${depoisQ[m] || 0}`));
  const so = new Set(GRAVACOES.map(g => g.id.replace(/__p\d+$/, '')));
  console.log(`${PUBLICAR ? 'GRAVADO' : 'SIMULADO (nada foi gravado)'}: ${GRAVACOES.length} documentos em ${so.size} matéria(s) | ${REMOCOES.length} pedaço(s) órfão(s) removido(s)`);
  // 3) travas
  const fora = mudou.filter(m => !so.has(sb.slugify(m)));
  if(fora.length) console.log('⚠️ Mudaram localmente mas não foram gravadas: ' + fora.join(', '));
  const encolheu = mudou.filter(m => (depoisQ[m] || 0) < (antesQ[m] || 0));
  if(encolheu.length && MODO !== 'substituir'){ console.error('RECUSADO: ficaria menor que a nuvem em ' + encolheu.join(', ')); process.exit(3); }
  // 4) confere o formato: documentos gravados × o que o site já tem na nuvem (o que não mudou tem de sair idêntico)
  let iguais = 0, difs = 0;
  GRAVACOES.forEach(g => { if(!(g.id in antes)) return; const a = JSON.stringify(antes[g.id].questoes || null), b = JSON.stringify(g.dados.questoes || null); if(a === b) iguais++; else difs++; });
  console.log(`Conferência de pedaços já existentes na nuvem: ${iguais} idênticos, ${difs} diferentes (esperado: diferentes só nas matérias que mudaram).`);
  if(PUBLICAR){ // relê da nuvem e confere a contagem
    const relido = {}; listarNuvem().forEach(d => { relido[idDoc(d)] = dadosDoc(d); });
    // o Firestore devolve os campos em ordem alfabética: comparar o CONTEÚDO (chaves ordenadas), não o texto na ordem de gravação
    const canon = v => Array.isArray(v) ? v.map(canon) : (v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v);
    let bad = 0; GRAVACOES.forEach(g => { const r = relido[g.id]; if(!r || JSON.stringify(canon(r)) !== JSON.stringify(canon(g.dados))){ bad++; console.error('NÃO confere ao reler: ' + g.id); } });
    console.log(bad ? `❌ ${bad} documento(s) não conferem ao reler.` : '✅ Releitura da nuvem confere com o que foi gravado.'); process.exit(bad ? 4 : 0);
  }
})().catch(e => { console.error('ERRO:', e && e.stack || e); process.exit(1); });
