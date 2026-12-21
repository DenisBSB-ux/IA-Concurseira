/* Cobertura de um item do edital em OUTRAS listas da plataforma (usuário, 21/12/2026).
   O FALTA da tela olha só a lista ligada à matéria do edital. Este módulo procura, nas questões de TODAS as outras listas
   (ALL_QUESTIONS), as que cobrem o item, por duas vias:
   1) NORMA: o item cita a norma (ex.: "Ação Cautelar Fiscal (Lei nº 8.397/1992)") e a questão tem a norma no campo Artigo (q.artn) — via exata;
   2) ASSUNTO: um assunto de outra lista é equivalente ao texto do item (mesmas palavras, sem folga) — via provável.
   Só informa (chip "↗ N em outras listas"): não copia nem muda a contagem de FALTA. */

/* normas citadas num texto, já no formato de q.artn (normalizarNorma): "Lei nº 8.397/1992" → "Lei 8.397"; "LC 87/1996" → "LC 87"; "CTN" */
function normasNoTextoTodas(txt){
  const t = String(txt || ''), out = new Set();
  const re = /(Lei Complementar|LC|Lei|Decreto-Lei|Decreto|Medida Provis[óo]ria|MP|Emenda Constitucional|EC)\s*(?:n[ºo°.]*\s*)?\d[\d.]*(?:\s*\/\s*\d{2,4})?/gi;
  let m;
  while((m = re.exec(t))){
    const n = normalizarNorma(m[0].replace(/Medida Provis[óo]ria/i, 'MP').replace(/Emenda Constitucional/i, 'EC'));
    if(n) out.add(n);
  }
  if(/\bCTN\b|C[óo]digo Tribut[áa]rio Nacional/i.test(t)) out.add('CTN');
  return [...out];
}
/* faixas de artigos citadas no texto ("arts. 37 a 41", "art. 150"): só serve para a CF, que tem questões demais para valer sem artigo */
function faixasArtigosNoTexto(txt){
  const out = [], re = /\barts?\.?\s*(\d+)[ºo°]?(?:\s*(?:a|ao|até|-|–)\s*(\d+))?/gi; let m;
  while((m = re.exec(String(txt || '')))){ const de = +m[1], ate = m[2] ? +m[2] : de; if(ate >= de) out.push([de, ate]); }
  return out;
}
/* radicais (5 letras) de palavras que sozinhas não identificam um assunto */
const OUTRAS_GENERICAS = new Set(['conce', 'estru', 'class', 'natur', 'regim', 'jurid', 'dispo', 'compe', 'princ', 'espec', 'requi', 'efeit', 'prazo', 'forma', 'tipos', 'gerai', 'funda', 'organ', 'finali', 'objet', 'carac', 'hipot', 'modal', 'aplic', 'proce']);
/* texto do item sem número, sem parênteses (a norma entre parênteses não é palavra do assunto) */
function outrasTextoItem(label){ return String(label || '').replace(/^\d+(?:\.\d+)*\s+/, '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim(); }
/* assunto de outra lista equivalente ao item: texto igual (2+ palavras próprias) ou 3+ palavras próprias em comum cobrindo ≥60% dos dois textos */
function outrasAssuntoEquivale(textoItem, itemSt, tema){
  const tt = outrasTextoItem(tema); if(!tt || !textoItem) return false;
  const nrm = x => String(x).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if(itemSt.size < 2) return false;      // item de uma palavra só ("Conceito", "Estrutura", "Classificação") é genérico: nunca casa por assunto
  if([...itemSt].every(w => OUTRAS_GENERICAS.has(w))) return false;      // item só de palavras genéricas ("Regime jurídico", "Disposições gerais", "Competência e prazos")
  if(nrm(tt) === nrm(textoItem)) return true;
  const ts = concStems(tt); if(!ts.size) return false;
  let n = 0; ts.forEach(w => { if(itemSt.has(w)) n++; });
  return n >= 3 && n / ts.size >= 0.6 && n / itemSt.size >= 0.6;
}
let _outrasIdx = { k: '', porNorma: null, temas: null };
/* índices das questões de todas as listas: norma → matéria → [artigos de cada questão]; matéria → tema → nº de questões */
function outrasListasIndice(){
  const n = (typeof ALL_QUESTIONS !== 'undefined' && ALL_QUESTIONS) ? ALL_QUESTIONS.length : 0;
  const k = n + '|' + (n ? ALL_QUESTIONS[n - 1].uid : '');
  if(_outrasIdx.k === k && _outrasIdx.porNorma) return _outrasIdx;
  const porNorma = new Map(), temas = new Map();
  for(let i = 0; i < n; i++){
    const q = ALL_QUESTIONS[i]; if(!q || q.duplicataOculta || !q.materia) continue;
    let tm = temas.get(q.materia); if(!tm){ tm = new Map(); temas.set(q.materia, tm); }
    const t = q.tema || 'Geral'; tm.set(t, (tm.get(t) || 0) + 1);
    if(!Array.isArray(q.artn) || !q.artn.length) continue;      // só citação exata (campo Artigo); a estimada pelo texto não entra
    const porQ = new Map();      // norma → artigos desta questão
    q.artn.map(parArtn).forEach(([nm, num]) => { const nn = normalizarNorma(nm); if(!nn) return; if(!porQ.has(nn)) porQ.set(nn, []); porQ.get(nn).push(+num); });
    porQ.forEach((arts, nn) => { let pm = porNorma.get(nn); if(!pm){ pm = new Map(); porNorma.set(nn, pm); } if(!pm.has(q.materia)) pm.set(q.materia, []); pm.get(q.materia).push(arts); });
  }
  _outrasIdx = { k, porNorma, temas };
  return _outrasIdx;
}
/* outras listas com questões que cobrem o item: [{ materia, n, via: 'norma'|'assunto', detalhe }], da maior para a menor; listaAtual (a lista ligada ao item) não entra */
function outrasListasDoItem(label, listaAtual){
  const idx = outrasListasIndice(), res = new Map();
  const add = (mat, n, via, detalhe) => { if(!n || mat === listaAtual) return; const a = res.get(mat); if(!a || (via === 'norma' && a.via !== 'norma') || (via === a.via && n > a.n)) res.set(mat, { materia: mat, n, via, detalhe }); };
  // 1) norma citada no item. CF e CTN são códigos amplos (quase toda questão os cita): só valem com artigo/faixa citado no item, contando as questões que citam artigo da faixa
  const faixas = faixasArtigosNoTexto(label), alvos = normasNoTextoTodas(label);
  if(/Constitui[çc][ãa]o Federal|\bCF\b/i.test(label)) alvos.push('CF');
  const AMPLAS = new Set(['CF', 'CTN']);
  alvos.forEach(nm => {
    if(AMPLAS.has(nm) && !faixas.length) return;
    const pm = idx.porNorma.get(nm); if(!pm) return;
    pm.forEach((qs, mat) => { add(mat, AMPLAS.has(nm) ? qs.filter(arts => arts.some(a => faixas.some(([de, ate]) => a >= de && a <= ate))).length : qs.length, 'norma', nm); });
  });
  // 1b) ligação curada do concurso (`ligacoesNorma`: texto do item sem número → [norma, artigo inicial, artigo final]; null = a norma inteira)
  const ti = outrasTextoItem(label), st = concStems(ti);
  try{
    const nrmT = String(ti).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), lc = (typeof CONCURSO !== 'undefined' && CONCURSO.ligacoesNorma) || {};
    Object.keys(lc).filter(k => nrmT.startsWith(k)).forEach(k => lc[k].forEach(([nm, de, ate]) => {
      const pm = idx.porNorma.get(nm); if(!pm) return;
      pm.forEach((qs, mat) => { add(mat, de == null ? qs.length : qs.filter(arts => arts.some(a => a >= de && a <= ate)).length, 'norma', nm + (de == null ? '' : (ate !== de ? ' arts. ' + de + ' a ' + ate : ' art. ' + de)) + ' (ligação curada)'); });
    }));
  }catch(_){}
  // 2) assunto equivalente em outra lista
  if(ti){
    idx.temas.forEach((tm, mat) => {
      if(mat === listaAtual || res.has(mat)) return;
      let n = 0, qual = '';
      tm.forEach((c, tema) => { if(outrasAssuntoEquivale(ti, st, tema)){ n += c; if(!qual) qual = tema; } });
      add(mat, n, 'assunto', qual);
    });
  }
  return [...res.values()].sort((a, b) => b.n - a.n);
}
/* chip da linha FALTA: "↗ 12 em Legislação Tributária" (ou "em 3 listas"), com o detalhe no title */
function chipOutrasListas(label, listaAtual){
  try{
    const r = outrasListasDoItem(label, listaAtual); if(!r.length) return '';
    const tot = r.reduce((s, x) => s + x.n, 0);
    const det = r.map(x => `${x.materia}: ${x.n} questão(ões) — ${x.via === 'norma' ? 'cita ' + x.detalhe + ' no campo Artigo' : 'assunto «' + x.detalhe + '» (provável)'}`).join('\n');
    const nome = r.length === 1 ? 'em ' + nomeMateriaTela(r[0].materia) : 'em ' + r.length + ' listas';
    return ` <span class="conc-tag-outra" title="${esc('Este item não tem questão na lista desta matéria, mas há questões em outras listas:\n' + det)}">↗ ${tot} ${esc(nome)}</span>`;
  }catch(_){ return ''; }
}
