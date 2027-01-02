/* ================= TEORIA (PDF) — sem Firebase Storage (100% gratuito) =================
   Dois jeitos de ter a apostila de cada matéria, que podem coexistir:
   1) Link do Google Drive: o app guarda só o texto do link (no aparelho e, logado, na nuvem:
      documento progresso/_teoria_{uid}) e mostra o arquivo dentro da plataforma (pré-visualização do Drive).
   2) PDF neste aparelho: o arquivo fica no IndexedDB; o leitor do app (PDF.js) abre direto na página certa. */
const PDFJS_VERSAO = '3.11.174';
const PDFJS_BASE = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSAO}/`;
const TEORIA_MAX_MB = 200;
const TEORIA = { links:{}, locais:{}, carregado:false, carregando:false, msg:null };
const TEORIA_LINKS_KEY = 'teoria-links';

function teoriaSlug(materia){ return slugify(materia); }
/* link cadastrado pela conta; senão o link público padrão do índice (se a matéria tiver um) */
function teoriaLinkDaMateria(materia){
  const k = teoriaSlug(materia); if(TEORIA.links[k]) return TEORIA.links[k];
  if(typeof TEORIA_INDICE==='undefined') return null;
  const chave = Object.keys(TEORIA_INDICE).find(c=> k.startsWith(c));
  const url = chave && TEORIA_INDICE[chave].drive;
  return url ? { url, nome:'Apostila (Drive)', id: teoriaIdDrive(url), padrao:true } : null;
}
function teoriaIdDrive(url){
  const u = String(url||'').trim();
  let m = u.match(/drive\.google\.com\/file\/d\/([\w-]{10,})/) || u.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([\w-]{10,})/);
  return m ? m[1] : '';
}
function teoriaLinkValido(url){ return /^https:\/\/(drive|docs)\.google\.com\//.test(String(url||'').trim()); }

/* ---- persistência: IndexedDB (aparelho) + Firestore (links, só logado) ---- */
function teoriaDocRef(){ return (FIREBASE_OK && fbDb && USUARIO_ATUAL) ? fbDb.collection('progresso').doc('_teoria_'+USUARIO_ATUAL.uid) : null; }
async function teoriaCarregarTudo(){
  if(TEORIA.carregando) return; TEORIA.carregando = true;
  try{ const v = await idbGet(TEORIA_LINKS_KEY); if(v) TEORIA.links = JSON.parse(v); }catch(_){}
  const ref = teoriaDocRef();
  if(ref){
    try{
      const d = await ref.get();
      if(d.exists && d.data().links){ TEORIA.links = Object.assign({}, TEORIA.links, JSON.parse(d.data().links)); try{ await idbSet(TEORIA_LINKS_KEY, JSON.stringify(TEORIA.links)); }catch(_){} }
    }catch(_){ /* sem permissão ou offline: segue com o que há no aparelho */ }
  }
  TEORIA.carregado = true; TEORIA.carregando = false; render();
}
async function teoriaSalvarLinks(){
  try{ await idbSet(TEORIA_LINKS_KEY, JSON.stringify(TEORIA.links)); }catch(_){}
  const ref = teoriaDocRef();
  if(ref){ try{ await ref.set({ dono: USUARIO_ATUAL.uid, links: JSON.stringify(TEORIA.links), atualizado: Date.now() }); }catch(e){ return false; } }
  return true;
}
async function teoriaLocal(materia){
  const k = teoriaSlug(materia);
  if(TEORIA.locais[k] !== undefined) return TEORIA.locais[k];
  let v = null; try{ v = (await idbGet('teoria-pdf:'+k)) || null; }catch(_){}
  TEORIA.locais[k] = v; return v;
}

/* ---- ações da aba ---- */
async function teoriaSalvarLink(materia, url, nome){
  url = String(url||'').trim();
  if(!teoriaLinkValido(url)){ TEORIA.msg = { tipo:'err', txt:'Cole o link de compartilhamento do Google Drive (começa com https://drive.google.com/…).' }; render(); return; }
  TEORIA.links[teoriaSlug(materia)] = { url, nome: nome || 'Apostila no Drive', id: teoriaIdDrive(url) };
  const ok = await teoriaSalvarLinks();
  TEORIA.msg = ok ? { tipo:'ok', txt: USUARIO_ATUAL ? 'Link salvo (neste aparelho e na nuvem).' : 'Link salvo neste aparelho. Entre com Google para sincronizar com os outros aparelhos.' } : { tipo:'err', txt:'Link salvo só neste aparelho (não foi possível gravar na nuvem).' };
  render();
}
async function teoriaRemoverLink(materia){
  if(!confirm('Remover o link do Drive desta matéria? O arquivo no Drive não é afetado.')) return;
  delete TEORIA.links[teoriaSlug(materia)]; await teoriaSalvarLinks(); TEORIA.msg = { tipo:'ok', txt:'Link removido.' }; render();
}
async function teoriaEnviarLocal(materia, arquivos){
  const f = (arquivos||[])[0]; if(!f) return;
  if(!/\.pdf$/i.test(f.name) || f.size > TEORIA_MAX_MB*1048576){ TEORIA.msg = { tipo:'err', txt:`Escolha um PDF de até ${TEORIA_MAX_MB} MB.` }; render(); return; }
  try{
    const buf = await f.arrayBuffer(); const k = teoriaSlug(materia);
    const reg = { nome:f.name, bytes:f.size, quando:Date.now(), dados:buf };
    await idbSet('teoria-pdf:'+k, reg); TEORIA.locais[k] = reg;
    TEORIA.msg = { tipo:'ok', txt:'PDF guardado neste aparelho. Use "Ler aqui" para abri-lo no leitor da plataforma.' };
  }catch(e){ TEORIA.msg = { tipo:'err', txt:'Não foi possível guardar o PDF neste aparelho: ' + (e && e.message || e) }; }
  render();
}
async function teoriaRemoverLocal(materia){
  if(!confirm('Remover o PDF guardado neste aparelho?')) return;
  const k = teoriaSlug(materia);
  try{ await idbSet('teoria-pdf:'+k, null); }catch(_){}
  TEORIA.locais[k] = null; TEORIA.msg = { tipo:'ok', txt:'PDF removido deste aparelho.' }; render();
}

// carga preguiçosa de scripts COM limite de tempo: em rede travada (nem onload nem onerror) a promessa não fica pendente para sempre
// nem presa em cache — o timeout dispara o mesmo onerror de cada chamador (que limpa o cache e rejeita).
function anexarScriptComTimeout(sc, ms){
  let fim = false;
  const t = setTimeout(()=>{ if(fim) return; fim = true; try{ sc.remove(); }catch(_){} if(sc.onerror) sc.onerror(new Event('timeout')); }, ms || 20000);
  const ok = sc.onload, er = sc.onerror;
  sc.onload = function(e){ if(fim) return; fim = true; clearTimeout(t); return ok && ok.call(this, e); };
  sc.onerror = function(e){ if(fim && !(e && e.type==='timeout')) return; fim = true; clearTimeout(t); return er && er.call(this, e); };
  document.head.appendChild(sc);
}
/* ================= LEITOR DE PDF DA PLATAFORMA ================= */
const LEITOR = { aberto:false, pdf:null, pag:1, total:0, zoom:null, renderTask:null, rotulo:'' };
let pdfjsPromessa = null;
function pdfjsCarregar(){
  if(window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if(pdfjsPromessa) return pdfjsPromessa;
  pdfjsPromessa = new Promise((ok, falha)=>{
    const s = document.createElement('script'); s.src = PDFJS_BASE + 'pdf.min.js';
    s.onload = ()=>{ window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_BASE + 'pdf.worker.min.js'; ok(window.pdfjsLib); };
    s.onerror = ()=>{ pdfjsPromessa = null; falha(new Error('Não foi possível carregar o leitor de PDF (sem conexão?).')); };
    anexarScriptComTimeout(s, 30000);
  });
  return pdfjsPromessa;
}
function leitorEl(){
  let el = document.getElementById('leitor-pdf'); if(el) return el;
  el = document.createElement('div'); el.id = 'leitor-pdf'; el.className = 'leitor-pdf'; el.hidden = true;
  el.innerHTML = `
    <div class="leitor-barra">
      <span class="leitor-titulo" id="leitor-titulo"></span>
      <span class="leitor-ctrl" id="leitor-ctrl-pdf">
        <button type="button" class="btn-ui" data-leitor="prev" title="Página anterior (←)">‹</button>
        <input type="number" id="leitor-pag" min="1" value="1" aria-label="Página"> <span id="leitor-total"></span>
        <button type="button" class="btn-ui" data-leitor="next" title="Próxima página (→)">›</button>
        <button type="button" class="btn-ui" data-leitor="zoom-" title="Diminuir (−)">−</button>
        <button type="button" class="btn-ui" data-leitor="zoom+" title="Aumentar (+)">+</button>
        <button type="button" class="btn-ui" data-leitor="largura" title="Ajustar à largura">↔</button>
      </span>
      <a class="btn-ui" id="leitor-externo" target="_blank" rel="noopener" hidden>Abrir no Drive ↗</a>
      <button type="button" class="btn-ui" data-leitor="fechar" title="Fechar (Esc)">✕ Fechar</button>
    </div>
    <div class="leitor-aviso" id="leitor-aviso" hidden></div>
    <div class="leitor-corpo" id="leitor-corpo"><canvas id="leitor-canvas"></canvas></div>
    <iframe id="leitor-iframe" class="leitor-iframe" title="Apostila" allow="autoplay" hidden></iframe>`;
  document.body.appendChild(el); return el;
}
function leitorAvisar(txt){ const a = document.getElementById('leitor-aviso'); a.hidden = !txt; a.textContent = txt||''; }
function leitorFechar(){
  const el = document.getElementById('leitor-pdf'); if(!el) return;
  el.hidden = true; LEITOR.aberto = false; document.body.classList.remove('leitor-aberto');
  document.getElementById('leitor-iframe').src = 'about:blank';
  if(LEITOR.renderTask){ try{ LEITOR.renderTask.cancel(); }catch(_){} }
  if(LEITOR.pdf){ try{ LEITOR.pdf.destroy(); }catch(_){} LEITOR.pdf = null; }
}
async function leitorDesenhar(){
  if(!LEITOR.pdf) return;
  const n = Math.max(1, Math.min(LEITOR.total, LEITOR.pag)); LEITOR.pag = n;
  document.getElementById('leitor-pag').value = n;
  const pg = await LEITOR.pdf.getPage(n);
  const corpo = document.getElementById('leitor-corpo'); const canvas = document.getElementById('leitor-canvas');
  const base = pg.getViewport({ scale:1 });
  if(!LEITOR.zoom) LEITOR.zoom = Math.min(2.2, Math.max(.5, (corpo.clientWidth - 24) / base.width));
  const vp = pg.getViewport({ scale: LEITOR.zoom }); const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(vp.width*dpr); canvas.height = Math.floor(vp.height*dpr);
  canvas.style.width = Math.floor(vp.width)+'px'; canvas.style.height = Math.floor(vp.height)+'px';
  if(LEITOR.renderTask){ try{ LEITOR.renderTask.cancel(); }catch(_){} }
  LEITOR.renderTask = pg.render({ canvasContext: canvas.getContext('2d'), viewport: vp, transform: dpr!==1 ? [dpr,0,0,dpr,0,0] : null });
  try{ await LEITOR.renderTask.promise; }catch(_){}
  corpo.scrollTop = 0;
}
function leitorIr(delta, abs){ if(!LEITOR.pdf) return; LEITOR.pag = abs ? abs : LEITOR.pag + delta; leitorDesenhar(); }
async function leitorAbrirPdf(dados, pagina, rotulo){
  const el = leitorEl(); el.hidden = false; LEITOR.aberto = true; document.body.classList.add('leitor-aberto');
  document.getElementById('leitor-titulo').textContent = rotulo || 'Apostila';
  document.getElementById('leitor-iframe').hidden = true; document.getElementById('leitor-iframe').src = 'about:blank';
  document.getElementById('leitor-corpo').hidden = false; document.getElementById('leitor-ctrl-pdf').hidden = false;
  document.getElementById('leitor-externo').hidden = true; leitorAvisar('Carregando…');
  try{
    const lib = await pdfjsCarregar();
    if(LEITOR.pdf){ try{ LEITOR.pdf.destroy(); }catch(_){} }
    LEITOR.pdf = await lib.getDocument({ data: new Uint8Array(dados.slice(0)), isEvalSupported: false }).promise;
    LEITOR.total = LEITOR.pdf.numPages; LEITOR.zoom = null; LEITOR.pag = Math.min(Math.max(1, pagina||1), LEITOR.total);
    document.getElementById('leitor-total').textContent = '/ ' + LEITOR.total; document.getElementById('leitor-pag').max = LEITOR.total;
    leitorAvisar(''); await leitorDesenhar();
  }catch(e){ leitorAvisar('Não foi possível abrir o PDF: ' + (e && e.message || e)); }
}
function leitorAbrirDrive(link, pagina, rotulo){
  const el = leitorEl(); el.hidden = false; LEITOR.aberto = true; document.body.classList.add('leitor-aberto');
  document.getElementById('leitor-titulo').textContent = rotulo || 'Apostila';
  document.getElementById('leitor-corpo').hidden = true; document.getElementById('leitor-ctrl-pdf').hidden = true;
  const ifr = document.getElementById('leitor-iframe'); ifr.hidden = false;
  ifr.src = link.id ? `https://drive.google.com/file/d/${link.id}/preview` : link.url;
  const ext = document.getElementById('leitor-externo'); ext.hidden = false; ext.href = link.url;
  leitorAvisar(pagina ? `📖 Vá à página ${pagina} da apostila (a pré-visualização do Drive não pula sozinha). Para abrir direto na página, guarde o PDF neste aparelho.` : '');
}
document.addEventListener('click', (ev)=>{
  const b = ev.target.closest && ev.target.closest('[data-leitor]'); if(!b) return;
  const a = b.dataset.leitor;
  if(a==='fechar') leitorFechar(); else if(a==='prev') leitorIr(-1); else if(a==='next') leitorIr(1);
  else if(a==='zoom+'){ LEITOR.zoom = Math.min(4, (LEITOR.zoom||1)*1.2); leitorDesenhar(); }
  else if(a==='zoom-'){ LEITOR.zoom = Math.max(.3, (LEITOR.zoom||1)/1.2); leitorDesenhar(); }
  else if(a==='largura'){ LEITOR.zoom = null; leitorDesenhar(); }
});
document.addEventListener('change', (ev)=>{ if(ev.target && ev.target.id==='leitor-pag') leitorIr(0, parseInt(ev.target.value,10)||1); });
document.addEventListener('keydown', (ev)=>{
  if(!LEITOR.aberto) return;
  const digitando = ev.target && ev.target.tagName==='INPUT';
  if(ev.key==='Escape'){ ev.stopImmediatePropagation(); leitorFechar(); return; }
  if(digitando){ ev.stopImmediatePropagation(); return; }
  if(ev.key==='ArrowLeft'||ev.key==='PageUp'){ ev.stopImmediatePropagation(); ev.preventDefault(); leitorIr(-1); }
  else if(ev.key==='ArrowRight'||ev.key==='PageDown'){ ev.stopImmediatePropagation(); ev.preventDefault(); leitorIr(1); }
  else if(ev.key==='+'||ev.key==='='){ ev.stopImmediatePropagation(); LEITOR.zoom=Math.min(4,(LEITOR.zoom||1)*1.2); leitorDesenhar(); }
  else if(ev.key==='-'){ ev.stopImmediatePropagation(); LEITOR.zoom=Math.max(.3,(LEITOR.zoom||1)/1.2); leitorDesenhar(); }
  else ev.stopImmediatePropagation();
}, true);

/* abre a apostila da matéria (PDF do aparelho, senão link do Drive) */
async function teoriaAbrirMateria(materia, pagina, rotulo){
  if(!TEORIA.carregado) await teoriaCarregarTudo();
  const local = await teoriaLocal(materia);
  if(local && local.dados){ leitorAbrirPdf(local.dados, pagina, rotulo || local.nome); return true; }
  const link = teoriaLinkDaMateria(materia);
  if(link){ leitorAbrirDrive(link, pagina, rotulo || link.nome); return true; }
  alert('Nenhuma apostila está disponível para esta matéria no momento.');
  return false;
}

/* ---- link "Teoria" na resolução: abre a página da apostila ligada ao artigo da questão ---- */
function teoriaPaginaDaQuestao(q){
  if(typeof TEORIA_INDICE==='undefined' || !q || !q.materia) return null;
  const chave = Object.keys(TEORIA_INDICE).find(k=> slugify(q.materia).startsWith(k));
  if(!chave) return null;
  const idx = TEORIA_INDICE[chave];
  let refs = []; try{ refs = refsArtigosDaQuestao(q); }catch(_){}
  for(const r of refs){
    const normas = r.norma ? [r.norma] : ['CTN','CF'];
    for(const nm of normas){ const p = idx.paginas[`${nm}:${r.n}`]; if(p) return { chave, pagina:p, rotulo:`${nm} art. ${r.n}`, pdf:idx.pdf }; }
  }
  return null;
}
/* artigos fora da apostila: leva ao texto oficial (Planalto), ancorado no artigo */
const TEORIA_LEI_URL = {
  'CTN':'https://www.planalto.gov.br/ccivil_03/leis/l5172compilado.htm',
  'CF':'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm',
  'LC 116':'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp116.htm',
  'LC 225':'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp225.htm',
  'Lei 8.397':'https://www.planalto.gov.br/ccivil_03/leis/l8397.htm',
  'Decreto 6.759':'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/decreto/d6759.htm',
  'Decreto-lei 37':'https://www.planalto.gov.br/ccivil_03/decreto-lei/del0037compilado.htm',
  'Decreto-lei 288':'https://www.planalto.gov.br/ccivil_03/decreto-lei/del0288.htm',
  'Decreto-lei 356':'https://www.planalto.gov.br/ccivil_03/decreto-lei/del0356.htm',
  'Lei 8.387':'https://www.planalto.gov.br/ccivil_03/leis/l8387.htm',
  'Lei 9.960':'https://www.planalto.gov.br/ccivil_03/leis/l9960.htm',
  'Decreto 6.008':'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2006/decreto/d6008.htm',
  'LC 134':'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp134.htm',
  'Decreto 7.138':'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2010/decreto/d7138.htm',
  'Decreto 7.139':'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2010/decreto/d7139.htm',
  'Lei 11.945':'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/lei/l11945.htm',
  'Lei 11.033':'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11033.htm',
  'Decreto 6.582':'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/decreto/d6582.htm',
  'Lei 11.508':'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/lei/l11508.htm',
  'Decreto 6.814':'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/decreto/d6814.htm',
  'Lei 9.716':'https://www.planalto.gov.br/ccivil_03/leis/l9716.htm',
  'Lei 8.032':'https://www.planalto.gov.br/ccivil_03/leis/l8032.htm',
  'Lei 12.546':'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12546.htm',
  'Portaria Secex 87':'https://www.gov.br/siscomex/pt-br/legislacao/portaria-secex-no-87-de-2021-alterada-pelas-portarias-94-de-2021_352-de-2024-e-480-de-2026.pdf',
  'Decreto 70.235':'https://www.planalto.gov.br/ccivil_03/decreto/d70235cons.htm',
  'LC 87':'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp87.htm',
  'LC 105':'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp105.htm',
  'Lei 9.430':'https://www.planalto.gov.br/ccivil_03/leis/l9430.htm',
  'Decreto 350':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/d0350.htm',
  'Decreto 1.901':'https://www.planalto.gov.br/ccivil_03/decreto/d1901.htm',
  'Decreto 4.982':'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/decreto/d4982.htm',
  'Decreto 8.058':'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d8058.htm',
  'Decreto 9.326':'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/decreto/D9326.htm',
  'Lei 14.286':'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/L14286.htm',
  'Lei 9.019':'https://www.planalto.gov.br/ccivil_03/leis/l9019.htm',
  'Lei 4.131':'https://www.planalto.gov.br/ccivil_03/leis/l4131.htm',
  'Lei 5.025':'https://www.planalto.gov.br/ccivil_03/leis/l5025.htm',
  'Decreto 660':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/D0660.htm',
  'Decreto 87.054':'https://www.planalto.gov.br/ccivil_03/decreto/1980-1989/D87054.htm',
  'Lei 9.611':'https://www.planalto.gov.br/ccivil_03/leis/l9611.htm',
  'Decreto 3.411':'https://www.planalto.gov.br/ccivil_03/decreto/d3411.htm',
  'Decreto-lei 73':'https://www.planalto.gov.br/ccivil_03/decreto-lei/del0073compilado.htm',
  'OMC TBT':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/anexo/and1355-94.pdf',
  'OMC Valoração':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/anexo/and1355-94.pdf',
  'OMC Inspeção Pré-Embarque':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/anexo/and1355-94.pdf',
  'OMC Regras de Origem':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/anexo/and1355-94.pdf',
  'OMC Licenciamento':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/anexo/and1355-94.pdf',
  'OMC Salvaguardas':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/anexo/and1355-94.pdf',
  'Acordo OMC':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/anexo/and1355-94.pdf',
  'GATT 1994':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/anexo/and1355-94.pdf',
  'GATT XXIV':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/anexo/and1355-94.pdf',
  'GATT BP':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/anexo/and1355-94.pdf',
  'GATT XXVIII':'https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/anexo/and1355-94.pdf',
  'Lei 9.715':'https://www.planalto.gov.br/ccivil_03/leis/l9715.htm',
  'Lei 8.981':'https://www.planalto.gov.br/ccivil_03/leis/l8981.htm',
  'Lei 9.532':'https://www.planalto.gov.br/ccivil_03/leis/l9532.htm',
  'MP 2.158-35':'https://www.planalto.gov.br/ccivil_03/mpv/2158-35.htm',
  'Decreto 8.426':'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/decreto/d8426.htm',
  'Lei 9.316':'https://www.planalto.gov.br/ccivil_03/leis/l9316.htm',
  'Lei 10.426':'https://www.planalto.gov.br/ccivil_03/leis/2002/l10426.htm',
  'Lei 9.779':'https://www.planalto.gov.br/ccivil_03/leis/l9779.htm',
  'Lei 6.938':'https://www.planalto.gov.br/ccivil_03/leis/l6938.htm',
  'LC 8':'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp08.htm',
  'LC 167':'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp167.htm',
  'Lei 7.713':'https://www.planalto.gov.br/ccivil_03/leis/l7713.htm',
  'Lei 9.250':'https://www.planalto.gov.br/ccivil_03/leis/l9250.htm',
  'Lei 9.249':'https://www.planalto.gov.br/ccivil_03/leis/l9249.htm',
  'Lei 12.973':'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12973.htm',
  'Lei 10.637':'https://www.planalto.gov.br/ccivil_03/leis/2002/l10637.htm',
  'Lei 10.833':'https://www.planalto.gov.br/ccivil_03/leis/2003/l10.833.htm',
  'Lei 7.689':'https://www.planalto.gov.br/ccivil_03/leis/l7689.htm',
  'Decreto 7.212':'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2010/decreto/d7212.htm',
  'Decreto 6.306':'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/decreto/d6306.htm',
  'Lei 5.143':'https://www.planalto.gov.br/ccivil_03/leis/l5143.htm',
  'Lei 9.393':'https://www.planalto.gov.br/ccivil_03/leis/l9393.htm',
  'Lei 10.336':'https://www.planalto.gov.br/ccivil_03/leis/leis_2001/l10336.htm',
  'LC 214':'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm',
  'Lei 8.134':'https://www.planalto.gov.br/ccivil_03/leis/l8134.htm',
  'Decreto 9.580':'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/decreto/d9580.htm',
  'Decreto-lei 2.848':'https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm',
  'Decreto-lei 1.598':'https://www.planalto.gov.br/ccivil_03/decreto-lei/del1598.htm',
  'LC 109':'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp109.htm',
  'ADCT':'https://www.planalto.gov.br/ccivil_03/constituicao/adct.htm',
  'EC 132':'https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc132.htm'
};
function teoriaLeiDaQuestao(q){
  if(!q || !q.materia || typeof TEORIA_INDICE==='undefined') return null;
  if(!Object.keys(TEORIA_INDICE).some(k=> slugify(q.materia).startsWith(k))) return null;
  let refs = []; try{ refs = refsArtigosDaQuestao(q); }catch(_){}
  for(const r of refs){
    const base = TEORIA_LEI_URL[r.norma]; if(base && r.n) return { url: `${base}#art${r.n}`, rotulo: `${r.norma} art. ${r.n}` };
  }
  return null;
}
/* normas cujo texto oficial está dentro da plataforma (carregado só ao abrir): arquivo, nome, limite */
const LEI_FONTES = {
  CTN:{ arquivo:'js/ctn-texto.js', global:'CTN_TEXTO', titulo:'Código Tributário Nacional · Lei 5.172/1966', max:218 },
  CF:{ arquivo:'js/cf-texto.js', global:'CF_TEXTO', titulo:'Constituição Federal de 1988', max:250 },
  'RI TCDF':{ arquivo:'js/ri-texto.js', global:'RITCDF_TEXTO', titulo:'Regimento Interno do TCDF · Res. 296/2016 compilada (SINJ-DF), com Emendas Regimentais até a ER 15/2026', max:306 },
  'IN 5':{ arquivo:'js/in5-texto.js', global:'IN5_TEXTO', titulo:'Instrução Normativa SEGES/MP 5/2017 (atualizada) · arts. 1º a 75 e anexos', max:75 },
  'Lei 14.133':{ arquivo:'js/l14133-texto.js', global:'L14133_TEXTO', titulo:'Lei 14.133/2021 · Licitações e Contratos Administrativos', max:194 },
  'Lei 10.180':{ arquivo:'js/l10180-texto.js', global:'L10180_TEXTO', titulo:'Lei 10.180/2001 · Sistemas de Planejamento e Orçamento, Administração Financeira, Contabilidade e Controle Interno (compilado do Planalto, via terceiros; conferir o texto oficial)', max:41 },
  'Decreto 10.426':{ arquivo:'js/d10426-texto.js', global:'D10426_TEXTO', titulo:'Decreto 10.426/2020 · Termo de Execução Descentralizada (norma atualizada, arquivo do Drive; conferir alterações posteriores)', max:33 },
  'Decreto 93.872':{ arquivo:'js/d93872-texto.js', global:'D93872_TEXTO', titulo:'Decreto 93.872/1986 · Conta Única do Tesouro, execução da despesa e suprimento de fundos (arquivo do Drive; conferir alterações posteriores)', max:158 },
  'Portaria 42':{ arquivo:'js/mog42-texto.js', global:'MOG42_TEXTO', titulo:'Portaria MOG 42/1999 · funções, subfunções, programas, projetos e atividades (versão atualizada em 2012, arquivo do Drive; conferir a Portaria SOF/ME 2.520/2022)', max:7 },
  'Lei 11.340':{ arquivo:'js/l11340-texto.js', global:'L11340_TEXTO', titulo:'Lei 11.340/2006 · Lei Maria da Penha (compilado do Planalto, PDF do Drive; conferir alterações posteriores)', max:46 },
  'Decreto 42.590':{ arquivo:'js/d42590-texto.js', global:'D42590_TEXTO', titulo:'Decreto Distrital 42.590/2021 · II PDPM e Comitê de Articulação e Monitoramento (arquivo do Drive; com o Anexo dos eixos)', max:12 },
  'LC 94':{ arquivo:'js/lc94-texto.js', global:'LC94_TEXTO', titulo:'LC 94/1998 · RIDE-DF (arquivo do Drive; texto do Planalto com a LC 163/2018)', max:8 },
  'Decreto 7.469':{ arquivo:'js/d7469-texto.js', global:'D7469_TEXTO', titulo:'Decreto 7.469/2011 · regulamenta a LC 94/1998 (redação dos Decretos 9.913/2019 e 11.911/2024; arquivo do Drive)', max:12 },
  'LC 769':{ arquivo:'js/lc769-texto.js', global:'LC769_TEXTO', titulo:'LC 769/2008 · RPPS do Distrito Federal (arquivo do Drive; arts. 23 e 24 sem texto na fonte; conferir alterações posteriores)', max:116 },
  'LC 932':{ arquivo:'js/lc932-texto.js', global:'LC932_TEXTO', titulo:'LC 932/2017 · Previdência complementar do DF (arquivo do Drive, versão de estudo; conferir o texto oficial)', max:54 },
  'LC 108':{ arquivo:'js/lc108-texto.js', global:'LC108_TEXTO', titulo:'LC 108/2001 · Previdência complementar dos entes públicos (arquivo do Drive)', max:32 },
  'Decreto 32.598':{ arquivo:'js/d32598-texto.js', global:'D32598_TEXTO', titulo:'Decreto Distrital 32.598/2010 · Normas de Planejamento, Orçamento, Finanças, Patrimônio e Contabilidade do DF (texto do SINJ-DF; conferir alterações posteriores)', max:142 },
  'Decreto 44.330':{ arquivo:'js/d44330-texto.js', global:'D44330_TEXTO', titulo:'Decreto Distrital 44.330/2023 · regulamenta a Lei 14.133 no DF', max:272 },
  'SUM TCU':{ arquivo:'js/sumulas-tcu-texto.js', global:'SUMULAS_TCU_TEXTO', titulo:'Súmulas do TCU', max:0 },
  'SUM STJ':{ arquivo:'js/sumulas-stj-texto.js', global:'SUMULAS_STJ_TEXTO', titulo:'Súmulas do STJ (previdenciárias, enunciado oficial do portal do STJ)', max:0 },
  'Lei 4.320':{ arquivo:'js/l4320-texto.js', global:'L4320_TEXTO', titulo:'Lei 4.320/1964 · Normas Gerais de Direito Financeiro (compilado do Planalto, via terceiros; conferir o texto oficial)', max:115 },
  'LC 101':{ arquivo:'js/lc101-texto.js', global:'LC101_TEXTO', titulo:'LC 101/2000 · Lei de Responsabilidade Fiscal (compilado do Planalto, via terceiros; conferir o texto oficial)', max:75 },
  'Lei 13.709':{ arquivo:'js/l13709-texto.js', global:'L13709_TEXTO', titulo:'Lei 13.709/2018 · LGPD (texto vigente, base de dados abertos do Senado/Normas.leg.br)', max:65 },
  'Lei 12.527':{ arquivo:'js/l12527-texto.js', global:'L12527_TEXTO', titulo:'Lei 12.527/2011 · Lei de Acesso à Informação (LAI)', max:47 },
  'Lei 8.429':{ arquivo:'js/l8429-texto.js', global:'L8429_TEXTO', titulo:'Lei 8.429/1992 · Improbidade Administrativa (com a Lei 14.230/2021)', max:25 },
  'Lei 9.784':{ arquivo:'js/l9784-texto.js', global:'L9784_TEXTO', titulo:'Lei 9.784/1999 · Processo Administrativo Federal', max:70 },
  'Lei 4.717':{ arquivo:'js/l4717-texto.js', global:'L4717_TEXTO', titulo:'Lei Distrital 4.717/2011 · Carreira de Auditoria Tributária do DF (texto compilado do SINJ-DF, art. 11 com a LC 959/2019; conferir a Lei 7.351/2023, que reestruturou a tabela e os vencimentos)', max:21 },
  'Lei 845':{ arquivo:'js/l845-texto.js', global:'L845_TEXTO', titulo:'Lei Distrital 845/1994 · Código de Ética dos Servidores da Carreira Auditoria Tributária do DF (texto compilado do SINJ-DF; o edital a chama de "Decreto" nº 845/1994)', max:75 },
  'Lei 2.834':{ arquivo:'js/l2834-texto.js', global:'L2834_TEXTO', titulo:'Lei Distrital 2.834/2001 · recepciona a Lei 9.784/1999', max:3 },
  'Decreto-lei 4.657':{ arquivo:'js/lindb-texto.js', global:'LINDB_TEXTO', titulo:'LINDB · Decreto-Lei 4.657/1942 (Lei de Introdução às normas do Direito Brasileiro)', max:30 },
  LODF:{ arquivo:'js/lodf-texto.js', global:'LODF_TEXTO', titulo:'Lei Orgânica do Distrito Federal', max:365 },
  'LC 1':{ arquivo:'js/lc1-texto.js', global:'LC1_TEXTO', titulo:'Lei Orgânica do TCDF · Lei Complementar 1/1994', max:101 },
  'LC 840':{ arquivo:'js/lc840-texto.js', global:'LC840_TEXTO', titulo:'LC 840/2011 · Regime Jurídico dos Servidores Civis do DF (texto consolidado do Drive, com alterações até a LC 1.039/2024, a Lei 7.586/2024 e a LC 1.064/2025 (art. 61, § 6º revogado); arts. 12, 13 e 141 revogados; conferir o texto oficial no SINJ-DF)', max:295 },
  'LC 116':{ arquivo:'js/lc116-texto.js', global:'LC116_TEXTO', titulo:'Lei Complementar 116/2003 · ISS', max:10 },
  'LC 87':{ arquivo:'js/lc87-texto.js', global:'LC87_TEXTO', titulo:'Lei Complementar 87/1996 · Lei Kandir (ICMS)', max:36 },
  'LC 105':{ arquivo:'js/lc105-texto.js', global:'LC105_TEXTO', titulo:'Lei Complementar 105/2001 · Sigilo das operações de instituições financeiras', max:13 },
  'Decreto-lei 82':{ arquivo:'js/dl82-texto.js', global:'DL82_TEXTO', titulo:'Decreto-Lei 82/1966 · Sistema Tributário do Distrito Federal (texto do Planalto; conferir alterações posteriores)', max:223 },
  'Lei 7.431':{ arquivo:'js/l7431-texto.js', global:'L7431_TEXTO', titulo:'Lei 7.431/1985 · IPVA no Distrito Federal (texto do Planalto; conferir alterações posteriores)', max:10 },
  'LC 24':{ arquivo:'js/lc24-texto.js', global:'LC24_TEXTO', titulo:'Lei Complementar 24/1975 · Convênios de ICMS (texto do Planalto)', max:16 },
  'LC 160':{ arquivo:'js/lc160-texto.js', global:'LC160_TEXTO', titulo:'Lei Complementar 160/2017 · Convalidação de benefícios fiscais de ICMS (texto do Planalto)', max:11 },
  'LC 157':{ arquivo:'js/lc157-texto.js', global:'LC157_TEXTO', titulo:'Lei Complementar 157/2016 · altera a LC 116/2003 (ISS) (texto do Planalto)', max:10 },
  'Lei 6.945':{ arquivo:'js/l6945-texto.js', global:'L6945_TEXTO', titulo:'Lei 6.945/1981 · Taxa de Limpeza Pública do Distrito Federal (texto do Planalto; conferir alterações do DF)', max:10 },
  'LC 687':{ arquivo:'js/lc687-texto.js', global:'LC687_TEXTO', titulo:'Lei Complementar Distrital 687/2003 · ISS no DF (texto compilado do SINJ-DF)', max:7 },
  'LC 937':{ arquivo:'js/lc937-texto.js', global:'LC937_TEXTO', titulo:'Lei Complementar Distrital 937/2017 · ISS no DF (texto compilado do SINJ-DF; sem o anexo)', max:8 },
  'LC 673':{ arquivo:'js/lc673-texto.js', global:'LC673_TEXTO', titulo:'Lei Complementar Distrital 673/2002 · Contribuição de Iluminação Pública (texto compilado do SINJ-DF)', max:4 },
  'LC 833':{ arquivo:'js/lc833-texto.js', global:'LC833_TEXTO', titulo:'Lei Complementar Distrital 833/2011 · Parcelamento de créditos do DF (texto compilado do SINJ-DF)', max:17 },
  'LC 435':{ arquivo:'js/lc435-texto.js', global:'LC435_TEXTO', titulo:'Lei Complementar Distrital 435/2001 · Atualização monetária dos créditos do DF (texto compilado do SINJ-DF)', max:5 },
  'Lei 6.225':{ arquivo:'js/l6225-texto.js', global:'L6225_TEXTO', titulo:'Lei Distrital 6.225/2018 · Remissão e reinstituição de benefícios de ICMS (texto compilado do SINJ-DF)', max:11 },
  'Lei 4.567':{ arquivo:'js/l4567-texto.js', global:'L4567_TEXTO', titulo:'Lei Distrital 4.567/2011 · Processo Administrativo Fiscal do DF (texto compilado do SINJ-DF)', max:121 },
  'Decreto 34.024':{ arquivo:'js/d34024-texto.js', global:'D34024_TEXTO', titulo:'Decreto Distrital 34.024/2012 · Regulamento do IPVA (texto compilado do SINJ-DF)', max:33 },
  'Decreto 34.982':{ arquivo:'js/d34982-texto.js', global:'D34982_TEXTO', titulo:'Decreto Distrital 34.982/2013 · Regulamento do ITCD (texto compilado do SINJ-DF)', max:28 },
  'Decreto 27.576':{ arquivo:'js/d27576-texto.js', global:'D27576_TEXTO', titulo:'Decreto Distrital 27.576/2006 · Regulamento do ITBI (texto compilado do SINJ-DF)', max:23 },
  'Decreto 39.753':{ arquivo:'js/d39753-texto.js', global:'D39753_TEXTO', titulo:'Decreto Distrital 39.753/2019 · Adesão a benefício fiscal de Goiás (texto compilado do SINJ-DF)', max:6 },
  'Decreto 39.803':{ arquivo:'js/d39803-texto.js', global:'D39803_TEXTO', titulo:'Decreto Distrital 39.803/2019 · Adesão a benefício fiscal de Mato Grosso do Sul (texto compilado do SINJ-DF)', max:34 },
  'Decreto 39.828':{ arquivo:'js/d39828-texto.js', global:'D39828_TEXTO', titulo:'Decreto Distrital 39.828/2019 · Adesão a benefícios fiscais de Goiás e Mato Grosso (texto compilado do SINJ-DF)', max:4 },
  'LC 53':{ arquivo:'js/lc53-texto.js', global:'LC53_TEXTO', titulo:'Lei Complementar Distrital 53/1997 · Equipamento Emissor de Cupom Fiscal (texto compilado do SINJ-DF)', max:12 },
  'Portaria 210':{ arquivo:'js/p210-texto.js', global:'P210_TEXTO', titulo:'Portaria SEF 210/2006 · Livro Fiscal Eletrônico (texto do SINJ-DF)', max:15 },
  'Lei 1.254':{ arquivo:'js/l1254-texto.js', global:'L1254_TEXTO', titulo:'Lei Distrital 1.254/1996 · ICMS no Distrito Federal (texto compilado do SINJ-DF)', max:83 },
  'Lei 5.005':{ arquivo:'js/l5005-texto.js', global:'L5005_TEXTO', titulo:'Lei Distrital 5.005/2012 · Sistemática especial de apuração do ICMS (texto compilado do SINJ-DF)', max:11 },
  'Lei 3.804':{ arquivo:'js/l3804-texto.js', global:'L3804_TEXTO', titulo:'Lei Distrital 3.804/2006 · ITCD no Distrito Federal (texto compilado do SINJ-DF)', max:13 },
  'Decreto 23.499':{ arquivo:'js/d23499-texto.js', global:'D23499_TEXTO', titulo:'Decreto Distrital 23.499/2002 · Regulamento da CIP (arts. 1º a 3º-A e 8º; compilação não oficial, conferir o texto vigente no SINJ-DF)', max:8 },
  'Lei 9.430':{ arquivo:'js/l9430-texto.js', global:'L9430_TEXTO', titulo:'Lei 9.430/1996', max:88 },
  'Decreto-lei 2.848':{ arquivo:'js/cp-texto.js', global:'CP_TEXTO', titulo:'Código Penal · Decreto-Lei 2.848/1940 (texto consolidado: Legislação Federal do Senado; conferir o oficial)', max:361 },
  'Decreto-lei 1.598':{ arquivo:'js/del1598-texto.js', global:'DEL1598_TEXTO', titulo:'Decreto-Lei 1.598/1977 · Lucro real', max:67 },
  ADCT:{ arquivo:'js/adct-texto.js', global:'ADCT_TEXTO', titulo:'ADCT · Ato das Disposições Constitucionais Transitórias', max:138 },
  'EC 132':{ arquivo:'js/ec132-texto.js', global:'EC132_TEXTO', titulo:'Emenda Constitucional 132/2023 · Reforma Tributária', max:23 },
  SUM:{ arquivo:'js/sumulas-texto.js', global:'SUMULAS_TEXTO', titulo:'Súmulas do STF', max:0 },
  'LC 109':{ arquivo:'js/lc109-texto.js', global:'LC109_TEXTO', titulo:'Lei Complementar 109/2001 · Previdência Complementar', max:79 },
  'Lei 6.404':{ arquivo:'js/l6404-texto.js', global:'L6404_TEXTO', titulo:'Lei 6.404/1976 · Sociedades por Ações (Legislação Federal do Senado (texto consolidado; conferir o oficial no Planalto))', max:300 },
  'Lei 9.492':{ arquivo:'js/l9492-texto.js', global:'L9492_TEXTO', titulo:'Lei 9.492/1997 · Protesto de títulos (Legislação Federal do Senado (texto consolidado; conferir o oficial no Planalto))', max:43 },
  'Lei 11.101':{ arquivo:'js/l11101-texto.js', global:'L11101_TEXTO', titulo:'Lei 11.101/2005 · Recuperação e Falência (Legislação Federal do Senado (texto consolidado; conferir o oficial no Planalto))', max:201 },
  'Lei 7.357':{ arquivo:'js/l7357-texto.js', global:'L7357_TEXTO', titulo:'Lei 7.357/1985 · Lei do Cheque (Legislação Federal do Senado (texto consolidado; conferir o oficial no Planalto))', max:71 },
  'Lei 5.474':{ arquivo:'js/l5474-texto.js', global:'L5474_TEXTO', titulo:'Lei 5.474/1968 · Lei de Duplicatas (Legislação Federal do Senado (texto consolidado; conferir o oficial no Planalto))', max:28 },
  'Lei 13.966':{ arquivo:'js/l13966-texto.js', global:'L13966_TEXTO', titulo:'Lei 13.966/2019 · Franquia empresarial (Legislação Federal do Senado (texto consolidado; conferir o oficial no Planalto))', max:10 },
  'LC 123':{ arquivo:'js/lc123-texto.js', global:'LC123_TEXTO', titulo:'Lei Complementar 123/2006 · Estatuto da Microempresa e da EPP (Legislação Federal do Senado (texto consolidado; conferir o oficial no Planalto))', max:89 },
  'Lei 8.078':{ arquivo:'js/l8078-texto.js', global:'L8078_TEXTO', titulo:'Lei 8.078/1990 · Código de Defesa do Consumidor (Legislação Federal do Senado (texto consolidado; conferir o oficial no Planalto))', max:119 },
  'Lei 8.137':{ arquivo:'js/l8137-texto.js', global:'L8137_TEXTO', titulo:'Lei 8.137/1990 · Crimes contra a ordem tributária, econômica e as relações de consumo (texto consolidado: Senado)', max:23 },
  'Lei 10.028':{ arquivo:'js/l10028-texto.js', global:'L10028_TEXTO', titulo:'Lei 10.028/2000 · Crimes e infrações contra as finanças públicas (texto original: Senado)', max:6 },
  'Lei 8.429':{ arquivo:'js/l8429-texto.js', global:'L8429_TEXTO', titulo:'Lei 8.429/1992 · Improbidade administrativa (texto consolidado: Senado)', max:25 },
  'Lei 10.406':{ arquivo:'js/cc-texto.js', global:'CC_TEXTO', titulo:'Código Civil · Lei 10.406/2002 (texto consolidado: Normas.leg.br; conferir o oficial)', max:2046 },
  'Lei 8.213':{ arquivo:'js/l8213-texto.js', global:'L8213_TEXTO', titulo:'Lei 8.213/1991 · Planos de Benefícios da Previdência Social (compilação da Câmara dos Deputados, via Normas.leg.br; conferir alterações recentes)', max:156 },
  'Lei 8.212':{ arquivo:'js/l8212-texto.js', global:'L8212_TEXTO', titulo:'Lei 8.212/1991 · Organização da Seguridade Social e Plano de Custeio (compilação da Câmara dos Deputados, via Normas.leg.br; conferir alterações recentes)', max:105 },
  'Lei 9.717':{ arquivo:'js/l9717-texto.js', global:'L9717_TEXTO', titulo:'Lei 9.717/1998 · Regras gerais dos regimes próprios de previdência social (compilação da Câmara dos Deputados, via Normas.leg.br)', max:11 },
  'EC 103':{ arquivo:'js/ec103-texto.js', global:'EC103_TEXTO', titulo:'Emenda Constitucional 103/2019 · Reforma da Previdência (publicação original; conferir alterações posteriores)', max:36 },
  'LC 142':{ arquivo:'js/lc142-texto.js', global:'LC142_TEXTO', titulo:'Lei Complementar 142/2013 · Aposentadoria da pessoa com deficiência no RGPS (publicação original)', max:11 },
  'Lei 13.954':{ arquivo:'js/l13954-texto.js', global:'L13954_TEXTO', titulo:'Lei 13.954/2019 · Reestruturação da carreira militar e proteção social dos militares (publicação original)', max:29 },
  'Lei 7.998':{ arquivo:'js/l7998-texto.js', global:'L7998_TEXTO', titulo:'Lei 7.998/1990 · Seguro-Desemprego, Abono Salarial e FAT (compilação da Câmara dos Deputados, via Normas.leg.br)', max:32 },
  'Lei 8.742':{ arquivo:'js/l8742-texto.js', global:'L8742_TEXTO', titulo:'Lei 8.742/1993 · LOAS, Benefício de Prestação Continuada (compilação da Câmara dos Deputados, via Normas.leg.br)', max:42 },
  'Lei 10.666':{ arquivo:'js/l10666-texto.js', global:'L10666_TEXTO', titulo:'Lei 10.666/2003 · Aposentadoria especial, FAP e outras regras do RGPS (compilação da Câmara dos Deputados, via Normas.leg.br)', max:15 },
  'Lei 10.887':{ arquivo:'js/l10887-texto.js', global:'L10887_TEXTO', titulo:'Lei 10.887/2004 · Regime próprio: contribuições e cálculo de proventos (compilação da Câmara dos Deputados, via Normas.leg.br)', max:18 },
  'Decreto 3.048':{ arquivo:'js/d3048-texto.js', global:'D3048_TEXTO', titulo:'Decreto 3.048/1999 · Regulamento da Previdência Social (compilação do Planalto)', max:382 },
  'LC 150':{ arquivo:'js/lc150-texto.js', global:'LC150_TEXTO', titulo:'Lei Complementar 150/2015 · Trabalho doméstico (compilação do Planalto)', max:47 },
  'Lei 10.741':{ arquivo:'js/l10741-texto.js', global:'L10741_TEXTO', titulo:'Lei 10.741/2003 · Estatuto da Pessoa Idosa (compilação do Planalto)', max:118 },
  'Lei 9.718':{ arquivo:'js/l9718-texto.js', global:'L9718_TEXTO', titulo:'Lei 9.718/1998 · PIS/Pasep e Cofins, legislação tributária federal (compilação do Planalto)', max:18 },
  'Decreto 350':{ arquivo:'js/d350-texto.js', global:'D350_TEXTO', titulo:'Decreto 350/1991 · Tratado de Assunção, Mercado Comum do Sul (texto do Planalto)', max:24 },
  'Decreto 1.901':{ arquivo:'js/d1901-texto.js', global:'D1901_TEXTO', titulo:'Decreto 1.901/1996 · Protocolo de Ouro Preto, estrutura institucional do Mercosul (texto do Planalto)', max:53 },
  'Decreto 4.982':{ arquivo:'js/d4982-texto.js', global:'D4982_TEXTO', titulo:'Decreto 4.982/2004 · Protocolo de Olivos, solução de controvérsias no Mercosul (texto do Planalto)', max:56 },
  'Decreto 8.058':{ arquivo:'js/d8058-texto.js', global:'D8058_TEXTO', titulo:'Decreto 8.058/2013 · Defesa comercial, antidumping (compilado do Planalto)', max:201 },
  'Decreto 9.326':{ arquivo:'js/d9326-texto.js', global:'D9326_TEXTO', titulo:'Decreto 9.326/2018 · Acordo sobre Facilitação do Comércio, OMC (texto do Planalto)', max:24 },
  'Lei 14.286':{ arquivo:'js/l14286-texto.js', global:'L14286_TEXTO', titulo:'Lei 14.286/2021 · Marco legal do câmbio (compilado do Planalto)', max:29 },
  'Lei 9.019':{ arquivo:'js/l9019-texto.js', global:'L9019_TEXTO', titulo:'Lei 9.019/1995 · Direitos antidumping e compensatórios (compilado do Planalto)', max:15 },
  'Lei 4.131':{ arquivo:'js/l4131-texto.js', global:'L4131_TEXTO', titulo:'Lei 4.131/1962 · Capitais estrangeiros e remessas (compilado do Planalto)', max:59 },
  'Lei 5.025':{ arquivo:'js/l5025-texto.js', global:'L5025_TEXTO', titulo:'Lei 5.025/1966 · Intercâmbio comercial com o exterior (compilado do Planalto)', max:90 },
  'Decreto 660':{ arquivo:'js/d660-texto.js', global:'D660_TEXTO', titulo:'Decreto 660/1992 · Siscomex (compilado do Planalto)', max:11 },
  'Decreto 87.054':{ arquivo:'js/d87054-texto.js', global:'D87054_TEXTO', titulo:'Decreto 87.054/1982 · Tratado de Montevidéu 1980, ALADI (texto do Planalto)', max:69 },
  'Lei 9.611':{ arquivo:'js/l9611-texto.js', global:'L9611_TEXTO', titulo:'Lei 9.611/1998 · Transporte Multimodal de Cargas (texto do Planalto)', max:35 },
  'Decreto 3.411':{ arquivo:'js/d3411-texto.js', global:'D3411_TEXTO', titulo:'Decreto 3.411/2000 · Regulamento do Transporte Multimodal de Cargas (texto do Planalto)', max:20 },
  'Decreto-lei 73':{ arquivo:'js/del73-texto.js', global:'DEL73_TEXTO', titulo:'Decreto-Lei 73/1966 · Sistema Nacional de Seguros Privados (compilado do Planalto)', max:153 },
  'OMC TBT':{ arquivo:'js/omctbt-texto.js', global:'OMCTBT_TEXTO', titulo:'Acordo sobre Barreiras Técnicas ao Comércio (OMC) · texto do Planalto lido por OCR, pode ter erros de leitura', max:15 },
  'OMC Valoração':{ arquivo:'js/omcval-texto.js', global:'OMCVAL_TEXTO', titulo:'Acordo de Valoração Aduaneira, Artigo VII do GATT 1994 (OMC) · texto do Planalto lido por OCR, pode ter erros de leitura', max:24 },
  'OMC Inspeção Pré-Embarque':{ arquivo:'js/omcpsi-texto.js', global:'OMCPSI_TEXTO', titulo:'Acordo sobre Inspeção Pré-Embarque (OMC) · texto do Planalto lido por OCR, pode ter erros de leitura', max:9 },
  'OMC Regras de Origem':{ arquivo:'js/omcori-texto.js', global:'OMCORI_TEXTO', titulo:'Acordo sobre Regras de Origem (OMC) · texto do Planalto lido por OCR, pode ter erros de leitura', max:9 },
  'OMC Licenciamento':{ arquivo:'js/omclic-texto.js', global:'OMCLIC_TEXTO', titulo:'Acordo sobre Procedimentos para o Licenciamento de Importações (OMC) · texto do Planalto lido por OCR, pode ter erros de leitura', max:8 },
  'OMC Salvaguardas':{ arquivo:'js/omcsal-texto.js', global:'OMCSAL_TEXTO', titulo:'Acordo sobre Salvaguardas (OMC) · texto do Planalto lido por OCR, pode ter erros de leitura', max:14 },
  'Acordo OMC':{ arquivo:'js/omcacordo-texto.js', global:'OMCACORDO_TEXTO', titulo:'Acordo Constitutivo da Organização Mundial do Comércio · texto do Planalto lido por OCR, pode ter erros de leitura', max:16 },
  'GATT 1994':{ arquivo:'js/omcgatt-texto.js', global:'OMCGATT_TEXTO', titulo:'Acordo Geral sobre Tarifas e Comércio 1994 (composição do GATT 1994) · texto do Planalto lido por OCR, pode ter erros de leitura', max:3 },
  'GATT XXIV':{ arquivo:'js/omcg24-texto.js', global:'OMCG24_TEXTO', titulo:'Entendimento sobre o Artigo XXIV do GATT 1994 (uniões aduaneiras e áreas de livre comércio) · texto do Planalto lido por OCR, pode ter erros de leitura', max:15 },
  'GATT BP':{ arquivo:'js/omcgbp-texto.js', global:'OMCGBP_TEXTO', titulo:'Entendimento sobre Balanço de Pagamentos do GATT 1994 · texto do Planalto lido por OCR, pode ter erros de leitura', max:13 },
  'GATT XXVIII':{ arquivo:'js/omcg28-texto.js', global:'OMCG28_TEXTO', titulo:'Entendimento sobre o Artigo XXVIII do GATT 1994 (modificação de concessões) · texto do Planalto lido por OCR, pode ter erros de leitura', max:9 },
  'Lei 9.715':{ arquivo:'js/l9715-texto.js', global:'L9715_TEXTO', titulo:'Lei 9.715/1998 · PIS/Pasep (compilado do Planalto)', max:18 },
  'Lei 8.981':{ arquivo:'js/l8981-texto.js', global:'L8981_TEXTO', titulo:'Lei 8.981/1995 · Legislação tributária federal, IRPJ e CSLL (compilado do Planalto)', max:117 },
  'Lei 9.532':{ arquivo:'js/l9532-texto.js', global:'L9532_TEXTO', titulo:'Lei 9.532/1997 · Legislação tributária federal (compilado do Planalto)', max:82 },
  'MP 2.158-35':{ arquivo:'js/mp215835-texto.js', global:'MP215835_TEXTO', titulo:'MP 2.158-35/2001 · Tributos e contribuições federais (compilado do Planalto)', max:93 },
  'Decreto 8.426':{ arquivo:'js/d8426-texto.js', global:'D8426_TEXTO', titulo:'Decreto 8.426/2015 · PIS/Pasep e Cofins sobre receitas financeiras (compilado do Planalto)', max:3 },
  'Lei 9.316':{ arquivo:'js/l9316-texto.js', global:'L9316_TEXTO', titulo:'Lei 9.316/1996 · CSLL (compilado do Planalto)', max:4 },
  'Lei 10.426':{ arquivo:'js/l10426-texto.js', global:'L10426_TEXTO', titulo:'Lei 10.426/2002 · Obrigações acessórias, multas e DIRF (compilado do Planalto)', max:10 },
  'Lei 9.779':{ arquivo:'js/l9779-texto.js', global:'L9779_TEXTO', titulo:'Lei 9.779/1999 · Legislação tributária federal (compilado do Planalto)', max:22 },
  'Lei 6.938':{ arquivo:'js/l6938-texto.js', global:'L6938_TEXTO', titulo:'Lei 6.938/1981 · Política Nacional do Meio Ambiente, TCFA (compilado do Planalto)', max:21 },
  'LC 8':{ arquivo:'js/lc8-texto.js', global:'LC8_TEXTO', titulo:'LC 8/1970 · PIS e Pasep (compilado do Planalto)', max:9 },
  'LC 167':{ arquivo:'js/lc167-texto.js', global:'LC167_TEXTO', titulo:'LC 167/2019 · Empresa Simples de Crédito (compilado do Planalto)', max:14 },
  'Lei 7.713':{ arquivo:'js/l7713-texto.js', global:'L7713_TEXTO', titulo:'Lei 7.713/1988 · Imposto de renda (compilado do Planalto)', max:58 },
  'Lei 9.250':{ arquivo:'js/l9250-texto.js', global:'L9250_TEXTO', titulo:'Lei 9.250/1995 · Imposto de renda (compilado do Planalto)', max:42 },
  'Lei 9.249':{ arquivo:'js/l9249-texto.js', global:'L9249_TEXTO', titulo:'Lei 9.249/1995 · IRPJ e CSLL (compilado do Planalto)', max:36 },
  'Lei 12.973':{ arquivo:'js/l12973-texto.js', global:'L12973_TEXTO', titulo:'Lei 12.973/2014 · IRPJ, CSLL, PIS e Cofins (compilado do Planalto)', max:119 },
  'Lei 10.637':{ arquivo:'js/l10637-texto.js', global:'L10637_TEXTO', titulo:'Lei 10.637/2002 · PIS/Pasep não cumulativo (compilado do Planalto)', max:68 },
  'Lei 10.833':{ arquivo:'js/l10833-texto.js', global:'L10833_TEXTO', titulo:'Lei 10.833/2003 · Cofins não cumulativa (compilado do Planalto)', max:94 },
  'Lei 7.689':{ arquivo:'js/l7689-texto.js', global:'L7689_TEXTO', titulo:'Lei 7.689/1988 · CSLL (compilado do Planalto)', max:13 },
  'Decreto 7.212':{ arquivo:'js/d7212-texto.js', global:'D7212_TEXTO', titulo:'Decreto 7.212/2010 · Regulamento do IPI (compilado do Planalto)', max:617 },
  'Decreto 6.306':{ arquivo:'js/d6306-texto.js', global:'D6306_TEXTO', titulo:'Decreto 6.306/2007 · Regulamento do IOF (compilado do Planalto)', max:68 },
  'Lei 5.143':{ arquivo:'js/l5143-texto.js', global:'L5143_TEXTO', titulo:'Lei 5.143/1966 · IOF (compilado do Planalto)', max:18 },
  'Lei 9.393':{ arquivo:'js/l9393-texto.js', global:'L9393_TEXTO', titulo:'Lei 9.393/1996 · ITR (compilado do Planalto)', max:24 },
  'Lei 10.336':{ arquivo:'js/l10336-texto.js', global:'L10336_TEXTO', titulo:'Lei 10.336/2001 · CIDE-combustíveis (compilado do Planalto)', max:16 },
  'LC 214':{ arquivo:'js/lc214-texto.js', global:'LC214_TEXTO', titulo:'LC 214/2025 · IBS, CBS e Imposto Seletivo (compilado do Planalto)', max:544 },
  'Lei 8.134':{ arquivo:'js/l8134-texto.js', global:'L8134_TEXTO', titulo:'Lei 8.134/1990 · Imposto de renda (compilado do Planalto)', max:33 },
  'Decreto 9.580':{ arquivo:'js/d9580-texto.js', global:'D9580_TEXTO', titulo:'Decreto 9.580/2018 · Regulamento do Imposto de Renda, RIR (compilado do Planalto)', max:999 },
  'Lei 10.101':{ arquivo:'js/l10101-texto.js', global:'L10101_TEXTO', titulo:'Lei 10.101/2000 · Participação nos lucros ou resultados (compilação do Planalto)', max:8 },
  'Lei 11.457':{ arquivo:'js/l11457-texto.js', global:'L11457_TEXTO', titulo:'Lei 11.457/2007 · Administração tributária federal, Receita Federal do Brasil (compilação do Planalto)', max:52 },
  'CLT':{ arquivo:'js/clt-texto.js', global:'CLT_TEXTO', titulo:'CLT · Decreto-Lei 5.452/1943 (compilação do Planalto)', max:922 },
  'Decreto 10.854':{ arquivo:'js/d10854-texto.js', global:'D10854_TEXTO', titulo:'Decreto 10.854/2021 · Legislação trabalhista infralegal consolidada, incl. RAIS (compilação do Planalto)', max:188 },
  'NBC TA 240':{ arquivo:'js/nbcta240-texto.js', global:'NBCTA240_TEXTO', titulo:'NBC TA 240 · Responsabilidades do auditor em relação a fraude (CFC; texto do PDF oficial, conferir revisão vigente)', max:68 },
  'NBC TA 315':{ arquivo:'js/nbcta315-texto.js', global:'NBCTA315_TEXTO', titulo:'NBC TA 315 · Identificação e avaliação dos riscos de distorção relevante (CFC; texto do PDF oficial, conferir revisão vigente)', max:38 },
  'NBC TA 330':{ arquivo:'js/nbcta330-texto.js', global:'NBCTA330_TEXTO', titulo:'NBC TA 330 · Respostas do auditor aos riscos avaliados (CFC; texto do PDF oficial, conferir revisão vigente)', max:30 },
  'NBC TA 500':{ arquivo:'js/nbcta500-texto.js', global:'NBCTA500_TEXTO', titulo:'NBC TA 500 · Evidência de auditoria (CFC; texto do PDF oficial, conferir revisão vigente)', max:11 },
  'NBC TA 501':{ arquivo:'js/nbcta501-texto.js', global:'NBCTA501_TEXTO', titulo:'NBC TA 501 · Evidência de auditoria: considerações específicas para itens selecionados (CFC; texto do PDF oficial, conferir revisão vigente)', max:13 },
  'NBC TA 505':{ arquivo:'js/nbcta505-texto.js', global:'NBCTA505_TEXTO', titulo:'NBC TA 505 · Confirmações externas (CFC; texto do PDF oficial, conferir revisão vigente)', max:16 },
  'NBC TA 540':{ arquivo:'js/nbcta540-texto.js', global:'NBCTA540_TEXTO', titulo:'NBC TA 540 · Auditoria de estimativas contábeis e divulgações relacionadas (CFC; texto do PDF oficial, conferir revisão vigente)', max:39 },
  'NBC TA 550':{ arquivo:'js/nbcta550-texto.js', global:'NBCTA550_TEXTO', titulo:'NBC TA 550 · Partes relacionadas (CFC; texto do PDF oficial, conferir revisão vigente)', max:28 },
  'NBC TA 560':{ arquivo:'js/nbcta560-texto.js', global:'NBCTA560_TEXTO', titulo:'NBC TA 560 · Eventos subsequentes (CFC; texto do PDF oficial, conferir revisão vigente)', max:17 },
  'NBC TA 570':{ arquivo:'js/nbcta570-texto.js', global:'NBCTA570_TEXTO', titulo:'NBC TA 570 · Continuidade operacional (CFC; texto do PDF oficial, conferir revisão vigente)', max:44 },
  'NBC TA 580':{ arquivo:'js/nbcta580-texto.js', global:'NBCTA580_TEXTO', titulo:'NBC TA 580 · Representações formais (CFC; texto do PDF oficial, conferir revisão vigente)', max:20 },
  'NBC TA 600':{ arquivo:'js/nbcta600-texto.js', global:'NBCTA600_TEXTO', titulo:'NBC TA 600 · Considerações especiais: auditorias de demonstrações contábeis de grupos, incluindo o trabalho dos auditores dos componentes (CFC; texto do PDF oficial, conferir revisão vigente)', max:59 },
  'NBC TA 402':{ arquivo:'js/nbcta402-texto.js', global:'NBCTA402_TEXTO', titulo:'NBC TA 402 · Considerações de auditoria para a entidade que utiliza organização prestadora de serviços (CFC; texto do PDF oficial, conferir revisão vigente)', max:22 },
  'NBC TA 265':{ arquivo:'js/nbcta265-texto.js', global:'NBCTA265_TEXTO', titulo:'NBC TA 265 · Comunicação de deficiências de controle interno (CFC; texto do PDF oficial, conferir revisão vigente)', max:11 },
  'NBC TA 520':{ arquivo:'js/nbcta520-texto.js', global:'NBCTA520_TEXTO', titulo:'NBC TA 520 · Procedimentos analíticos (CFC; texto do PDF oficial, conferir revisão vigente)', max:7 },
  'NBC TA 200':{ arquivo:'js/nbcta200-texto.js', global:'NBCTA200_TEXTO', titulo:'NBC TA 200 · Objetivos gerais do auditor independente e a condução da auditoria em conformidade com normas de auditoria (CFC; texto do PDF oficial, conferir revisão vigente)', max:24 },
  'NBC TA 210':{ arquivo:'js/nbcta210-texto.js', global:'NBCTA210_TEXTO', titulo:'NBC TA 210 · Concordância com os termos do trabalho de auditoria (CFC; texto do PDF oficial, conferir revisão vigente)', max:21 },
  'NBC TA 220':{ arquivo:'js/nbcta220-texto.js', global:'NBCTA220_TEXTO', titulo:'NBC TA 220 · Controle de qualidade da auditoria de demonstrações contábeis (CFC; texto do PDF oficial, conferir revisão vigente)', max:41 },
  'NBC TA 230':{ arquivo:'js/nbcta230-texto.js', global:'NBCTA230_TEXTO', titulo:'NBC TA 230 · Documentação de auditoria (CFC; texto do PDF oficial, conferir revisão vigente)', max:16 },
  'NBC TA 250':{ arquivo:'js/nbcta250-texto.js', global:'NBCTA250_TEXTO', titulo:'NBC TA 250 · Consideração de leis e regulamentos na auditoria de demonstrações contábeis (CFC; texto do PDF oficial, conferir revisão vigente)', max:30 },
  'NBC TA 260':{ arquivo:'js/nbcta260-texto.js', global:'NBCTA260_TEXTO', titulo:'NBC TA 260 · Comunicação com os responsáveis pela governança (CFC; texto do PDF oficial, conferir revisão vigente)', max:23 },
  'NBC TA 300':{ arquivo:'js/nbcta300-texto.js', global:'NBCTA300_TEXTO', titulo:'NBC TA 300 · Planejamento da auditoria de demonstrações contábeis (CFC; texto do PDF oficial, conferir revisão vigente)', max:13 },
  'NBC TA 320':{ arquivo:'js/nbcta320-texto.js', global:'NBCTA320_TEXTO', titulo:'NBC TA 320 · Materialidade no planejamento e na execução da auditoria (CFC; texto do PDF oficial, conferir revisão vigente)', max:14 },
  'NBC TA 450':{ arquivo:'js/nbcta450-texto.js', global:'NBCTA450_TEXTO', titulo:'NBC TA 450 · Avaliação das distorções identificadas durante a auditoria (CFC; texto do PDF oficial, conferir revisão vigente)', max:15 },
  'NBC TA 510':{ arquivo:'js/nbcta510-texto.js', global:'NBCTA510_TEXTO', titulo:'NBC TA 510 · Trabalhos iniciais: saldos iniciais (CFC; texto do PDF oficial, conferir revisão vigente)', max:13 },
  'NBC TA 530':{ arquivo:'js/nbcta530-texto.js', global:'NBCTA530_TEXTO', titulo:'NBC TA 530 · Amostragem em auditoria (CFC; texto do PDF oficial, conferir revisão vigente)', max:15 },
  'NBC TA 610':{ arquivo:'js/nbcta610-texto.js', global:'NBCTA610_TEXTO', titulo:'NBC TA 610 · Utilização do trabalho da auditoria interna (CFC; texto do PDF oficial, conferir revisão vigente)', max:38 },
  'NBC TA 700':{ arquivo:'js/nbcta700-texto.js', global:'NBCTA700_TEXTO', titulo:'NBC TA 700 · Formação da opinião e emissão do relatório do auditor independente (CFC; texto do PDF oficial, conferir revisão vigente)', max:54 },
  'NBC TA 701':{ arquivo:'js/nbcta701-texto.js', global:'NBCTA701_TEXTO', titulo:'NBC TA 701 · Comunicação dos principais assuntos de auditoria no relatório do auditor independente (CFC; texto do PDF oficial, conferir revisão vigente)', max:18 },
  'NBC TA 705':{ arquivo:'js/nbcta705-texto.js', global:'NBCTA705_TEXTO', titulo:'NBC TA 705 · Modificações na opinião do auditor independente (CFC; texto do PDF oficial, conferir revisão vigente)', max:30 },
  'NBC TA 706':{ arquivo:'js/nbcta706-texto.js', global:'NBCTA706_TEXTO', titulo:'NBC TA 706 · Ênfases e parágrafos de outros assuntos no relatório do auditor independente (CFC; texto do PDF oficial, conferir revisão vigente)', max:12 },
  'NBC TA 710':{ arquivo:'js/nbcta710-texto.js', global:'NBCTA710_TEXTO', titulo:'NBC TA 710 · Informações comparativas: valores correspondentes e demonstrações contábeis comparativas (CFC; texto do PDF oficial, conferir revisão vigente)', max:19 },
  'NBC TA 720':{ arquivo:'js/nbcta720-texto.js', global:'NBCTA720_TEXTO', titulo:'NBC TA 720 · Responsabilidade do auditor em relação a outras informações (CFC; texto do PDF oficial, conferir revisão vigente)', max:25 },
  'NBC TG 01':{ arquivo:'js/nbctg01-texto.js', global:'NBCTG01_TEXTO', titulo:'NBC TG 01 · Redução ao valor recuperável de ativos (CFC; texto do PDF oficial, conferir revisão vigente)', max:136 },
  'NBC TG 02':{ arquivo:'js/nbctg02-texto.js', global:'NBCTG02_TEXTO', titulo:'NBC TG 02 · Efeitos das mudanças nas taxas de câmbio e conversão de demonstrações contábeis (CFC; texto do PDF oficial, conferir revisão vigente)', max:60 },
  'NBC TG 03':{ arquivo:'js/nbctg03-texto.js', global:'NBCTG03_TEXTO', titulo:'NBC TG 03 · Demonstração dos fluxos de caixa (CFC; texto do PDF oficial, conferir revisão vigente) — ATENÇÃO: o PDF consolidado já traz a Revisão NBC 31 (vale a partir de 2027); trechos marcados "Revisão NBC 31" não estão em vigor em 2026', max:65 },
  'NBC TG 04':{ arquivo:'js/nbctg04-texto.js', global:'NBCTG04_TEXTO', titulo:'NBC TG 04 · Ativo intangível (CFC; texto do PDF oficial, conferir revisão vigente)', max:131 },
  'NBC TG 06':{ arquivo:'js/nbctg06-texto.js', global:'NBCTG06_TEXTO', titulo:'NBC TG 06 · Arrendamentos (CFC; texto do PDF oficial, conferir revisão vigente)', max:106 },
  'NBC TG 07':{ arquivo:'js/nbctg07-texto.js', global:'NBCTG07_TEXTO', titulo:'NBC TG 07 · Subvenção e assistência governamentais (CFC; texto do PDF oficial, conferir revisão vigente)', max:39 },
  'NBC TG 15':{ arquivo:'js/nbctg15-texto.js', global:'NBCTG15_TEXTO', titulo:'NBC TG 15 · Combinação de negócios (CFC; texto do PDF oficial, conferir revisão vigente)', max:67 },
  'NBC TG 16':{ arquivo:'js/nbctg16-texto.js', global:'NBCTG16_TEXTO', titulo:'NBC TG 16 · Estoques (CFC; texto do PDF oficial, conferir revisão vigente)', max:39 },
  'NBC TG 18':{ arquivo:'js/nbctg18-texto.js', global:'NBCTG18_TEXTO', titulo:'NBC TG 18 · Investimento em coligada, controlada e empreendimento controlado em conjunto (CFC; texto do PDF oficial, conferir revisão vigente)', max:47 },
  'NBC TG 20':{ arquivo:'js/nbctg20-texto.js', global:'NBCTG20_TEXTO', titulo:'NBC TG 20 · Custos de empréstimos (CFC; texto do PDF oficial, conferir revisão vigente)', max:28 },
  'NBC TG 23':{ arquivo:'js/nbctg23-texto.js', global:'NBCTG23_TEXTO', titulo:'NBC TG 23 · Políticas contábeis, mudança de estimativa e retificação de erro (CFC; texto do PDF oficial, conferir revisão vigente)', max:53 },
  'NBC TG 24':{ arquivo:'js/nbctg24-texto.js', global:'NBCTG24_TEXTO', titulo:'NBC TG 24 · Evento subsequente (CFC; texto do PDF oficial, conferir revisão vigente)', max:22 },
  'NBC TG 25':{ arquivo:'js/nbctg25-texto.js', global:'NBCTG25_TEXTO', titulo:'NBC TG 25 · Provisões, passivos contingentes e ativos contingentes (CFC; texto do PDF oficial, conferir revisão vigente)', max:92 },
  'NBC TG 26':{ arquivo:'js/nbctg26-texto.js', global:'NBCTG26_TEXTO', titulo:'NBC TG 26 · Apresentação das demonstrações contábeis (CFC; texto do PDF oficial, conferir revisão vigente)', max:138 },
  'NBC TG 09':{ arquivo:'js/nbctg09-texto.js', global:'NBCTG09_TEXTO', titulo:'NBC TG 09 · Demonstração do valor adicionado (CFC; texto do PDF oficial, conferir revisão vigente)', max:52 },
  'NBC TG 12':{ arquivo:'js/nbctg12-texto.js', global:'NBCTG12_TEXTO', titulo:'NBC TG 12 · Ajuste a valor presente (CFC; texto do PDF oficial, conferir revisão vigente)', max:39 },
  'NBC TG 46':{ arquivo:'js/nbctg46-texto.js', global:'NBCTG46_TEXTO', titulo:'NBC TG 46 · Mensuração do valor justo (CFC; texto do PDF oficial, conferir revisão vigente)', max:99 },
  'ITG 2000':{ arquivo:'js/itg2000-texto.js', global:'ITG2000_TEXTO', titulo:'ITG 2000 · Escrituração contábil (CFC; texto do PDF oficial, conferir revisão vigente)', max:36 },
  'NBC TG 41':{ arquivo:'js/nbctg41-texto.js', global:'NBCTG41_TEXTO', titulo:'NBC TG 41 · Resultado por ação (CFC; texto do PDF oficial, conferir revisão vigente)', max:73 },
  'NBC TG 50':{ arquivo:'js/nbctg50-texto.js', global:'NBCTG50_TEXTO', titulo:'NBC TG 50 · Contratos de seguro (CFC; texto do PDF oficial, conferir revisão vigente)', max:132 },
  'NBC TG 27':{ arquivo:'js/nbctg27-texto.js', global:'NBCTG27_TEXTO', titulo:'NBC TG 27 · Ativo imobilizado (CFC; texto do PDF oficial, conferir revisão vigente)', max:80 },
  'NBC TG 28':{ arquivo:'js/nbctg28-texto.js', global:'NBCTG28_TEXTO', titulo:'NBC TG 28 · Propriedade para investimento (CFC; texto do PDF oficial, conferir revisão vigente)', max:84 },
  'NBC TG 31':{ arquivo:'js/nbctg31-texto.js', global:'NBCTG31_TEXTO', titulo:'NBC TG 31 · Ativo não circulante mantido para venda e operação descontinuada (CFC; texto do PDF oficial, conferir revisão vigente)', max:43 },
  'NBC TG 32':{ arquivo:'js/nbctg32-texto.js', global:'NBCTG32_TEXTO', titulo:'NBC TG 32 · Tributos sobre o lucro (CFC; texto do PDF oficial, conferir revisão vigente)', max:94 },
  'NBC TG 33':{ arquivo:'js/nbctg33-texto.js', global:'NBCTG33_TEXTO', titulo:'NBC TG 33 · Benefícios a empregados (CFC; texto do PDF oficial, conferir revisão vigente)', max:177 },
  'NBC TG 39':{ arquivo:'js/nbctg39-texto.js', global:'NBCTG39_TEXTO', titulo:'NBC TG 39 · Instrumentos financeiros: apresentação (CFC; texto do PDF oficial, conferir revisão vigente)', max:50 },
  'NBC TG 47':{ arquivo:'js/nbctg47-texto.js', global:'NBCTG47_TEXTO', titulo:'NBC TG 47 · Receita de contrato com cliente (CFC; texto do PDF oficial, conferir revisão vigente)', max:129 },
  'NBC TG 48':{ arquivo:'js/nbctg48-texto.js', global:'NBCTG48_TEXTO', titulo:'NBC TG 48 · Instrumentos financeiros (CFC; texto do PDF oficial, conferir revisão vigente)', max:0 },
  'NBC TG Estrutura Conceitual':{ arquivo:'js/nbctgec-texto.js', global:'NBCTGEC_TEXTO', titulo:'NBC TG Estrutura Conceitual · Estrutura Conceitual para Relatório Financeiro (CFC; texto do PDF oficial, conferir revisão vigente)', max:0 },
  'Lei 8.987':{ arquivo:'js/l8987-texto.js', global:'L8987_TEXTO', titulo:'Lei 8.987/1995 · Concessões e permissões de serviços públicos (compilação vigente da Câmara dos Deputados, via Normas.leg.br)', max:47 },
  'Lei 8.397':{ arquivo:'js/l8397-texto.js', global:'L8397_TEXTO', titulo:'Lei 8.397/1992 · Medida cautelar fiscal (compilação vigente da Câmara dos Deputados, via Normas.leg.br)', max:20 },
  'Decreto 70.235':{ arquivo:'js/d70235-texto.js', global:'D70235_TEXTO', titulo:'Decreto 70.235/1972 · Processo administrativo fiscal (texto atualizado da Câmara dos Deputados, com a LC 227/2026)', max:68 },
  'LC 225':{ arquivo:'js/lc225-texto.js', global:'LC225_TEXTO', titulo:'Lei Complementar 225/2026 · Código de Defesa do Contribuinte (Normas.leg.br)', max:58 },
  'Lei 11.079':{ arquivo:'js/l11079-texto.js', global:'L11079_TEXTO', titulo:'Lei 11.079/2004 · Parcerias público-privadas (PPP) (compilação vigente da Câmara dos Deputados, via Normas.leg.br)', max:30 },
  'Lei 13.019':{ arquivo:'js/l13019-texto.js', global:'L13019_TEXTO', titulo:'Lei 13.019/2014 · Marco regulatório das organizações da sociedade civil (termos de colaboração e de fomento, acordo de cooperação) (compilação vigente da Câmara dos Deputados, via Normas.leg.br)', max:88 },
  'Lei 13.460':{ arquivo:'js/l13460-texto.js', global:'L13460_TEXTO', titulo:'Lei 13.460/2017 · Participação, proteção e defesa dos direitos do usuário dos serviços públicos da administração pública (texto consolidado do Normas.leg.br/Senado)', max:25 },
  'Decreto 6.759':{ arquivo:'js/d6759-texto.js', global:'D6759_TEXTO', titulo:'Decreto 6.759/2009 · Regulamento Aduaneiro (compilado do Planalto, 31/12/2026)', max:820 },
  'Decreto-lei 37':{ arquivo:'js/dl37-texto.js', global:'DL37_TEXTO', titulo:'Decreto-Lei 37/1966 · Imposto de importação e serviços aduaneiros (compilado do Planalto, 31/12/2026)', max:178 },
  'Decreto-lei 288':{ arquivo:'js/dl288-texto.js', global:'DL288_TEXTO', titulo:'Decreto-Lei 288/1967 · Zona Franca de Manaus (compilado do Planalto, 31/12/2026)', max:50 },
  'Decreto-lei 356':{ arquivo:'js/dl356-texto.js', global:'DL356_TEXTO', titulo:'Decreto-Lei 356/1968 · Amazônia Ocidental (isenção do imposto de importação) (compilado do Planalto, 31/12/2026)', max:7 },
  'Lei 8.387':{ arquivo:'js/l8387-texto.js', global:'L8387_TEXTO', titulo:'Lei 8.387/1991 · Zona Franca de Manaus (compilado do Planalto, 31/12/2026)', max:13 },
  'Lei 9.960':{ arquivo:'js/l9960-texto.js', global:'L9960_TEXTO', titulo:'Lei 9.960/2000 · Taxa de Serviços Administrativos da SUFRAMA (TSA) (compilado do Planalto, 31/12/2026)', max:11 },
  'Decreto 6.008':{ arquivo:'js/d6008-texto.js', global:'D6008_TEXTO', titulo:'Decreto 6.008/2006 · IPI e PIS/Cofins na Zona Franca de Manaus (compilado do Planalto, 31/12/2026)', max:53 },
  'LC 134':{ arquivo:'js/lc134-texto.js', global:'LC134_TEXTO', titulo:'Lei Complementar 134/2010 · Conselho de Administração da SUFRAMA (compilado do Planalto, 31/12/2026)', max:5 },
  'Decreto 7.138':{ arquivo:'js/d7138-texto.js', global:'D7138_TEXTO', titulo:'Decreto 7.138/2010 · Regulamento da LC 134/2010 (compilado do Planalto, 31/12/2026)', max:3 },
  'Decreto 7.139':{ arquivo:'js/d7139-texto.js', global:'D7139_TEXTO', titulo:'Decreto 7.139/2010 · Estrutura regimental da SUFRAMA (compilado do Planalto, 31/12/2026)', max:6 },
  'Lei 11.945':{ arquivo:'js/l11945-texto.js', global:'L11945_TEXTO', titulo:'Lei 11.945/2009 · Regimes aduaneiros especiais e drawback (compilado do Planalto, 31/12/2026)', max:33 },
  'Lei 11.033':{ arquivo:'js/l11033-texto.js', global:'L11033_TEXTO', titulo:'Lei 11.033/2004 · Reporto e regimes fiscais (compilado do Planalto, 31/12/2026)', max:24 },
  'Decreto 6.582':{ arquivo:'js/d6582-texto.js', global:'D6582_TEXTO', titulo:'Decreto 6.582/2008 · Bens do Reporto (compilado do Planalto, 31/12/2026)', max:4 },
  'Lei 11.508':{ arquivo:'js/l11508-texto.js', global:'L11508_TEXTO', titulo:'Lei 11.508/2007 · Zonas de Processamento de Exportação (ZPE) (compilado do Planalto, 31/12/2026)', max:28 },
  'Decreto 6.814':{ arquivo:'js/d6814-texto.js', global:'D6814_TEXTO', titulo:'Decreto 6.814/2009 · Regulamento das ZPE (compilado do Planalto, 31/12/2026)', max:15 },
  'Lei 9.716':{ arquivo:'js/l9716-texto.js', global:'L9716_TEXTO', titulo:'Lei 9.716/1998 · Taxa de utilização do Siscomex (compilado do Planalto, 31/12/2026)', max:7 },
  'Lei 8.032':{ arquivo:'js/l8032-texto.js', global:'L8032_TEXTO', titulo:'Lei 8.032/1990 · Isenção e redução do imposto de importação (compilado do Planalto, 31/12/2026)', max:11 },
  'Lei 12.546':{ arquivo:'js/l12546-texto.js', global:'L12546_TEXTO', titulo:'Lei 12.546/2011 · Verificação de origem não preferencial, arts. 28 a 46 (compilado do Planalto, 2/1/2027)', max:56 },
  'Portaria Secex 87':{ arquivo:'js/ps87-texto.js', global:'PS87_TEXTO', titulo:'Portaria SECEX 87/2021 · Procedimento de verificação de origem não preferencial (texto consolidado do Siscomex, com alterações até a Portaria Secex 553/2026)', max:55 },
};
function teoriaLeisDaQuestao(q){
  if(!q) return [];
  let refs = []; try{ refs = refsArtigosDaQuestao(q); }catch(_){}
  const vistos = new Set(), out = [];
  const m = String(q.r||'').match(/⚖️\s*([^\n]*)/); const linha = m ? m[1].replace(/\*+/g,'') : '';
  let mm;
  if((mm = linha.match(/Art\.?\s*(\d+(?:-[A-Z])?)[^·]*·\s*ADCT/))) refs = refs.concat([{ norma:'ADCT', n:mm[1], txt:true }]);
  if((mm = linha.match(/Anexo\s+([IVX]+(?:-[A-Z])?)[^·]*·\s*IN 5/i))) refs = refs.concat([{ norma:'IN 5', n:'ANEXO '+mm[1].toUpperCase(), txt:true }]);
  if((mm = linha.match(/Eixo\s+(\d)[^·]*·\s*Decreto 42\.590/i))) refs = refs.concat([{ norma:'Decreto 42.590', n:'ANEXO '+['I','II','III','IV','V','VI','VII','VIII','IX'][+mm[1]-1], txt:true }]);
  if((mm = linha.match(/Art\.?\s*(\d+)[^·]*·\s*EC 132/))) refs = refs.concat([{ norma:'EC 132', n:+mm[1] }]);
  if((mm = linha.match(/S[úu]mula\s*(\d+)\s*·\s*TCU/i))) refs = refs.concat([{ norma:'SUM TCU', n:mm[1], txt:true }]);
  if((mm = linha.match(/S[úu]mula\s*(\d+)\s*·\s*STJ/i))) refs = refs.concat([{ norma:'SUM STJ', n:mm[1], txt:true }]);
  if((mm = linha.match(/Item\s+(A?\d+)[^·]*·\s*NBC TA\s*(\d+)/i)) && LEI_FONTES['NBC TA '+mm[2]]) refs = refs.concat([{ norma:'NBC TA '+mm[2], n:mm[1].toUpperCase(), txt:true }]);
  // NBC TG / CPC (ex.: "Item 67 · NBC TG 27", "Itens 3, 4 e 5 · NBC TG Estrutura Conceitual", "Item B64 · NBC TG 48"): vale o 1º item citado e a referência da linha ⚖️ vem antes do campo Artigo
  if((mm = linha.match(/Ite(?:m|ns)\s+([A-Z]{0,3}\d+(?:\.\d+)*[A-Z]{0,2})[^·]*·\s*(NBC TG|CPC|ITG)\s*(\d+|Estrutura Conceitual)/i))){
    const nn = /^ITG$/i.test(mm[2]) ? 'ITG '+mm[3] : /^\d+$/.test(mm[3]) ? 'NBC TG '+mm[3].padStart(2,'0') : 'NBC TG Estrutura Conceitual';
    if(LEI_FONTES[nn]) refs = [{ norma:nn, n:mm[1].toUpperCase(), txt:true }].concat(refs);
  }
  if((mm = linha.match(/S[úu]mula Vinculante\s*(\d+)/i))) refs = refs.concat([{ norma:'SUM', n:'SV '+mm[1], txt:true }]);
  else if((mm = linha.match(/S[úu]mula\s*(\d+)\s*·\s*STF/i))) refs = refs.concat([{ norma:'SUM', n:'S '+mm[1], txt:true }]);
  if((mm = linha.match(/Art\.?\s*(\d+-[A-Z])\b[^·]*·\s*([^·(]+?)\s*$/))){ const nn = normalizarNorma(mm[2].replace(/\/\d{4}$/,'').trim()); if(LEI_FONTES[nn]) refs = [{ norma:nn, n:mm[1], txt:true }].concat(refs.filter(r=> !(r.norma===nn && String(r.n)===mm[1].split('-')[0]))); }
  refs.forEach(r=>{ const f = LEI_FONTES[r.norma]; const k = r.norma+':'+r.n; if(f && (r.txt || (r.n>=1 && r.n<=f.max)) && !vistos.has(k)){ vistos.add(k); out.push({ norma:r.norma, n:r.n }); } });
  // um botão só: o artigo citado primeiro na linha ⚖️ (os demais ficam a um ‹ › de distância no pop-up)
  const p1 = linha.match(/Art\.?\s*(\d+(?:-[A-Z])?)/);
  if(p1){ const i = out.findIndex(l=> String(l.n)===p1[1]); if(i>0) out.unshift(out.splice(i,1)[0]); }
  return out.slice(0,1);
}

/* ---- fichas de doutrina (sem artigo de lei): síntese própria a partir de fontes públicas ---- */
const DOUTRINA = {
  eficacia:{ titulo:'Eficácia e aplicabilidade das normas constitucionais', secs:[
    { titulo:'Eficácia plena', lei:['Eficácia plena · aplicabilidade direta, imediata e integral.','Produzem todos os efeitos desde a entrada em vigor, sem depender de lei. Ex.: art. 22 (competências privativas da União).'] },
    { titulo:'Eficácia contida (restringível)', lei:['Eficácia contida · aplicabilidade direta e imediata, mas restringível.','Produzem efeitos desde logo, porém a lei (ou a própria Constituição) pode reduzir o alcance. Sem a lei restritiva, funcionam como normas de eficácia plena. Ex.: art. 5º, XIII (livre exercício de profissão, atendidas as qualificações que a lei estabelecer).'],
      peg:'Eficácia contida não é "dependente de lei": ela já vale; a lei só pode restringir.' },
    { titulo:'Eficácia limitada', lei:['Eficácia limitada (ou reduzida) · aplicabilidade indireta, mediata e reduzida.','Dependem de lei para produzir todos os efeitos. Mesmo assim têm eficácia jurídica: vinculam o legislador, revogam normas anteriores incompatíveis e impedem a edição de normas contrárias.','Dividem-se em: normas de princípio institutivo (organizam instituições; ex.: art. 18, § 2º) e normas programáticas (programas de ação social, econômica e cultural dirigidos ao legislador; ex.: art. 196, 205).'],
      peg:'Não existe norma constitucional sem eficácia; a diferença é de grau. Norma programática não gera direito subjetivo pleno, mas tem eficácia jurídica.' },
    { titulo:'Classificação de José Afonso da Silva', lei:['Classificação tricotômica de José Afonso da Silva (Aplicabilidade das normas constitucionais, 1968): eficácia plena, contida e limitada.','O STF adota essa classificação. O autor passou a preferir o termo "normas dirigentes" em vez de "programáticas".'] }
  ], fontes:[['Grupo GEN · eficácia e aplicabilidade','https://blog.grupogen.com.br/juridico/postagens/artigos/eficacia-e-aplicabilidade-das-normas-constitucionais/'],['Jus.com.br · eficácia e aplicabilidade','https://jus.com.br/artigos/33391/a-eficacia-e-aplicabilidade-das-normas-constitucionais']] },
  mpc:{ titulo:'MP de Contas e mandado de segurança · STF', secs:[
    { titulo:'Tese do STF (Tema 1044)', lei:['O ==Ministério Público de Contas não tem legitimidade== para impetrar mandado de segurança contra acórdão do Tribunal de Contas perante o qual atua (RE 1.178.617, repercussão geral, Tema 1044, 2019).','Fundamento: o MP de Contas não tem fisionomia institucional própria nem personalidade para demandar contra o órgão do qual faz parte; é ente despersonalizado ligado à estrutura do Tribunal de Contas.'], peg:'Independência funcional dos membros não equivale a capacidade para impetrar MS contra a própria Corte.' },
    { titulo:'Base: estrutura e autonomia', lei:['ADI 789 (1994): o MP junto ao Tribunal de Contas integra a estrutura do próprio Tribunal.','Mais recentemente (ADI 5.254, 2024), o STF reafirmou que o MP de Contas não tem autonomia administrativa e financeira, embora seus membros mantenham independência funcional.','Antes da tese do STF, o STJ admitia a legitimidade para defesa de prerrogativas institucionais (RMS 52.741-GO); esse entendimento cedeu à tese fixada pelo STF.'] }
  ], fontes:[['Dizer o Direito · MP de Contas e mandado de segurança','https://www.dizerodireito.com.br/2019/06/ministerio-publico-do-tribunal-de.html'],['Conjur · MP de Contas não pode impetrar MS','https://www.conjur.com.br/2019-abr-28/mp-contas-nao-impetrar-ms-tribunal-contas//?print=1'],['Trilhante · Tema 1044 do STF','https://informativos.trilhante.com.br/temas-stf/tema-1044-stf']] },
  geracoes:{ titulo:'Gerações (dimensões) dos direitos fundamentais · Bonavides', secs:[
    { titulo:'1ª geração · liberdade', lei:['Direitos de liberdade: civis e políticos, exercidos pelo indivíduo contra o Estado (postura de não interferência).'] },
    { titulo:'2ª geração · igualdade', lei:['Direitos de igualdade: sociais, econômicos e culturais, que exigem prestações do Estado.'] },
    { titulo:'3ª geração · fraternidade', lei:['Direitos de fraternidade (solidariedade): coletivos e difusos, de titularidade indeterminada. Ex.: meio ambiente.'] },
    { titulo:'4ª e 5ª gerações', lei:['Para Paulo Bonavides, a 4ª geração decorre da globalização: direito à democracia (especialmente direta), à informação e ao pluralismo. A 5ª é o direito à paz.'],
      peg:'A numeração varia entre autores (ex.: Uadi Lammêgo Bulos); a tríade liberdade, igualdade e fraternidade é a base comum. Há quem prefira "dimensões" a "gerações".' }
  ], fontes:[['Âmbito Jurídico · gerações ou dimensões','https://ambitojuridico.com.br/geracoes-ou-dimensoes-dos-direitos-fundamentais/'],['Jus.com.br · dimensões dos direitos fundamentais','https://jus.com.br/artigos/14844/antecedentes-e-desenvolvimento-historico-dos-direitos-fundamentais-em-dimensoes-ou-geracoes']] }
};
/* fichas de Administração (js/doutrina-adm.js, carregado ao abrir): assunto da questão -> ficha */
const DOUTRINA_TEMAS = [
  [/^1\.[123]/,'abordagens','Abordagens da administração'],[/^[23](\.\d)? Admin|^2 Evol|^3(\.\d)? Adm/,'evolucao','Patrimonialismo, burocracia e gerencial'],
  [/^4\.1\.[56]|^4\.1\.5/,'accountability','Accountability e transparência'],[/^4(\.|\s)/,'governanca','Governança pública'],
  [/^5 /,'funcoes','Funções administrativas'],[/^6\.[12]/,'swot','SWOT e matriz GUT'],[/^6\.5/,'bsc','BSC e mapa estratégico'],
  [/^7/,'processos','Gestão de processos'],[/^8\.4/,'lideranca','Liderança e poder'],[/^8\.5/,'motivacao','Motivação'],
  [/^9 |Fora do edital/,'ferramentas','PDCA, 5W2H, competências e projetos']
];
const DOUTRINA_TEXTO = [
  [/accountability|transpar[êe]ncia|controle social/i,'accountability'],[/governan[çc]a|governabilidade|decreto.{0,6}9\.203/i,'governanca'],
  [/SWOT|FOFA|matriz GUT/i,'swot'],[/balanced scorecard|BSC|mapa estrat[ée]gico/i,'bsc'],[/BPMN|processo|cadeia de valor|POP\b/i,'processos'],
  [/lideran|poder (legítimo|coercitivo)/i,'lideranca'],[/motiva|Herzberg|Maslow/i,'motivacao'],[/patrimonialis|burocr[áa]tic|gerencial|nova gest[ãa]o p[úu]blica|racional-legal|reforma/i,'evolucao'],
  [/Taylor|Fayol|contingenc|sist[êe]mic|relações humanas|comportamental/i,'abordagens'],[/PDCA|5W2H|compet[êe]ncia|benchmarking|projeto/i,'ferramentas'],
  [/planejamento|organiza[çc][ãa]o|dire[çc][ãa]o|controle|departamentaliza|amplitude|estrutura|fun[çc][õo]es/i,'funcoes'],
  [/pol[íi]ticas p[úu]blicas/i,'governanca']
];
/* Redes de Computadores: o assunto da questão já é o item do edital ("N Título"); a ficha abre na seção N */
function doutrinaRedesDaQuestao(q){
  const m = String(q.tema||'').match(/^(\d+) /);
  return m && +m[1] >= 1 && +m[1] <= 12 ? 'redes:' + (+m[1] - 1) : null;
}
function doutrinaPsDaQuestao(q){
  const t = String(q.q||'');
  const R = [[0,/XABCDE|\bAVDI\b|gerenciamento de riscos|hierarquia|isolar a [áa]rea|seguran[çc]a (da cena|do local)/i],
    [2,/engasg|obstru[çc][ãa]o (grave|leve|total)|obstru[çc][ãa]o d[ae] via|heimlich|OVACE|desengas|varredura digital/i],
    [8,/golpe de calor|interma[çc][ãa]o|exaust[ãa]o pelo calor|afog|salva-vidas/i],
    [5,/fratura (exposta|aberta)/i],
    [4,/queimad|choque el[ée]trico|roupa em chamas|\bchamas\b|[áa]cido|flictena|bolhas/i],
    [1,/\bRCP\b|ressuscita|parada (cardio|card[ií]aca)|\bPCR\b|\bDEA\b|desfibril|compress[õo]es tor[áa]cicas|massagem card|Holger/i],
    [3,/hemorragi|sangrament|torniquete|garrote|press[ãa]o direta|epistaxe|ponto.? arterial|art[ée]ria|empalad|perfurante|estado de choque/i],
    [5,/fratur|entorse|luxa[çc][ãa]o|imobiliza|escoria|contus|trauma cranio|TCE|DEDI/i],
    [6,/convuls|compuls|desmai|hipoglic|pr[ée]-s[íi]ncope/i],
    [7,/intoxica|envenen|cobra|escorpi|picada|carv[ãa]o|produtos? qu[íi]micos?|vapores|gases/i]];
  for(const [i,re] of R) if(re.test(t)) return 'ps:'+i;
  return 'ps:0';
}
function doutrinaPdpmDaQuestao(q){
  const t = String(q.q||'');
  if(/tr[áa]fico de mulheres/i.test(t)) return 'pdpm:penal@0';
  if(/crimes contra as mulheres/i.test(t)) return 'pdpm:penal@1';
  if(/sursis|substitui[çc][ãa]o da pena privativa|restritiva de direitos/i.test(t)) return 'pdpm:penal@2';
  if(/laicidade/i.test(t)) return /Pol[íi]tica Nacional/i.test(t) ? 'pdpm:principios@0' : 'pdpm:principios@1';
  if(/a[çc][ãa]o afirmativa|cotas/i.test(t)) return 'pdpm:principios@2';
  if(/misoginia/i.test(t)) return 'pdpm:diversidade@0';
  if(/No que diz respeito [àa] sa[úu]de, o PDPM/i.test(t)) return 'pdpm:diversidade@1';
  if(/Prospera/i.test(t)) return 'pdpm:acoes@0';
  if(/cidade segura/i.test(t)) return 'pdpm:acoes@4';
  if(/EMATER|extens[ãa]o rural/i.test(t)) return 'pdpm:acoes@5';
  if(/Projeto DELAS/i.test(t)) return 'pdpm:acoes@6';
  if(/Terezas/i.test(t)) return 'pdpm:acoes@8';
  if(/Eixo 9|mulheres jovens, mulheres idosas/i.test(t) && /prioridade|a[çc][ãa]o priorit/i.test(t)) return 'pdpm:acoes@8';
  if(/a[çc][ãa]o priorit[áa]ria|primeira a[çc][ãa]o|terceira prioridade|ações? priorit/i.test(t)) { const m = t.match(/Eixo\s*(\d)/i); return 'pdpm:acoes@'+(m ? +m[1]-1 : 0); }
  if(/escuta virtual|oficinas virtuais/i.test(t)) return 'pdpm:consulta@1';
  if(/consulta p[úu]blica/i.test(t)) return 'pdpm:consulta@0';
  if(/principal instrumento de planejamento|Objetivos de Desenvolvimento Sustent|\bODS\b|RIDE/i.test(t)) return 'pdpm:consulta@2';
  return null;
}
const DF_TEMAS = [ [/^RIDE/i,'ride'], [/geografia f[íi]sica|hidrografia|bacias/i,'geografia-fisica'], [/hist[óo]ria/i,'historia-brasilia'], [/patrim[ôo]nio/i,'patrimonio'], [/regi[õo]es administrativas/i,'regioes-administrativas'], [/saneamento/i,'saneamento'], [/meio ambiente/i,'meio-ambiente'], [/demografia|censo|seguran[çc]a p[úu]blica/i,'demografia'], [/socioeconomia/i,'socioeconomia'], [/geografia e sociedade/i,'geografia-sociedade'], [/economia/i,'economia'], [/[áa]rea metropolitana/i,'area-metropolitana'] ];
const DF_TITULOS = { 'ride':'RIDE-DF', 'geografia-fisica':'Geografia física, clima e hidrografia', 'historia-brasilia':'História de Brasília', 'patrimonio':'Patrimônio cultural e urbanístico', 'regioes-administrativas':'Regiões administrativas', 'saneamento':'Saneamento', 'meio-ambiente':'Meio ambiente', 'demografia':'Demografia', 'socioeconomia':'Socioeconomia', 'geografia-sociedade':'Geografia e sociedade', 'economia':'Economia', 'area-metropolitana':'Área Metropolitana de Brasília' };
function doutrinaDfDaQuestao(q){
  if(!/conhec/i.test(String(q.materia||''))) return null;
  const t = String(q.tema||'').replace(/^Realidade do DF\s*[—-]\s*/i,'').trim() || String(q.temaOriginal||'');
  const f = DF_TEMAS.find(([re])=>re.test(t));
  return f ? 'df:'+f[1] : null;
}
function doutrinaNorm(x){ return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
function doutrinaTermosQ(q){
  const kw = (q && typeof q.r==='string' ? q.r.split(/\n+/).filter(l=>/^\s*🔑/u.test(l)).join(' ').replace(/^\s*🔑\s*/u,'').replace(/[*=~]/g,'').split(/\s*[·|]\s*/).map(k=>k.trim()).filter(k=>k.length>=4) : []);
  const stem = w=> w.length>=7 ? w.slice(0,6) : w;   // 'contingencial' ≈ 'contingencia'
  const palavras = new Set((doutrinaNorm([q&&q.q, (q&&q.alt||[]).map(a=>a.texto).join(' '), q&&q.tr, q&&q.co].join(' ')).match(/[a-z]{5,}/g)||[]).map(stem));
  return { kw, palavras, stem, tema: doutrinaNorm(String(q&&q.tema||'').replace(/^[\d.]+\s*/,'')) };
}
// pontuação de um texto da ficha para a questão: termo 🔑 inteiro vale 4; palavra comum do enunciado vale 1
function doutrinaPontos(texto, tq){
  const nt = doutrinaNorm(texto); let n = 0;
  tq.kw.forEach(k=>{ if(nt.includes(doutrinaNorm(k))) n += 4; });
  new Set((nt.match(/[a-z]{5,}/g)||[]).map(tq.stem)).forEach(w=>{ if(tq.palavras.has(w)) n += 1; });
  return n;
}
function doutrinaDfSecao(d, q){
  const txt = String(q.q||'') + ' ' + (q.alt||[]).map(a=>a.texto).join(' ');
  let melhor = -1, pontos = 0;
  d.secs.forEach((sc,i)=>{ let n = 0; (sc.chaves||[]).forEach(r=>{ try{ if(new RegExp(r,'iu').test(txt)) n++; }catch(_){} }); if(n>pontos){ pontos = n; melhor = i; } });
  if(melhor>=0) return melhor;
  // seções sem "chaves" (ou nenhuma bateu): a que mais se parece com a questão (🔑 + palavras do enunciado); empate fica na primeira
  const tq = doutrinaTermosQ(q); let mi = 0, mp = 0;
  d.secs.forEach((sc,i)=>{ let pt = doutrinaPontos([sc.titulo].concat(sc.lei||[], sc.peg||[]).join(' '), tq); const nti = doutrinaNorm(sc.titulo).replace(/\s*\(.*$/,''); if(nti.length>=6 && tq.tema && (tq.tema.includes(nti) || nti.includes(tq.tema))) pt += 12; if(pt>mp){ mp = pt; mi = i; } });
  return mi;
}
const DADM_TEMAS = [ [/estado, governo/i,'estado-governo'], [/ato administrativo/i,'ato-administrativo'], [/agentes p[úu]blicos/i,'agentes-publicos'], [/poderes da/i,'poderes'], [/regime jur[íi]dico/i,'regime-juridico'], [/responsabilidade civil/i,'responsabilidade-civil'], [/servi[çc]os p[úu]blicos/i,'servicos-publicos'], [/organiza[çc][ãa]o administrativa/i,'organizacao-administrativa'], [/controle da/i,'controle'] ];
const DADM_TITULOS = { 'estado-governo':'Estado, governo e administração', 'ato-administrativo':'Ato administrativo', 'agentes-publicos':'Agentes públicos', 'poderes':'Poderes da administração', 'regime-juridico':'Regime jurídico-administrativo', 'responsabilidade-civil':'Responsabilidade civil do Estado', 'servicos-publicos':'Serviços públicos', 'organizacao-administrativa':'Organização administrativa', 'controle':'Controle da administração' };
function doutrinaDadmDaQuestao(q){
  if(!/^(direito )?administrativo \(geral\)/i.test(String(q.materia||'').trim())) return null;
  for(const tm of [String(q.tema||''), String(q.temaOriginal||'')]){ const f = DADM_TEMAS.find(([re])=>re.test(tm)); if(f) return 'dadm:'+f[1]; }
  return null;
}
/* Português: o assunto da questão aponta a ficha da apostila (js/doutrina-pt.js, carregado ao abrir) */
/* PT_BLOCO:INI (gerado por tools/gerar_apostila_pt.py) */
const PT_MAPA = [["interpreta", "interpretacao"], ["ordena", "interpretacao"], ["^oracoes", "oracoes"], ["reescrita|parale|linguagem formal|clareza|vozes", "reescrita"], ["^coer|^coes|conjun|pronomes relativos|funcoes sintaticas dos pronomes relativos|vocabulo .que|vocabulo .como|correlacao|pronomes demonstrativos|pronomes possessivos|pronomes indefinidos|pronomes pessoais|pronomes de tratamento|questoes mescladas sobre pronomes", "coesao"], ["tipologia|discurso|variacoes|elementos da comunicacao", "tipologia"], ["pontuacao|convencoes", "pontuacao"], ["concordancia|particula", "concordancia"], ["crase", "crase"], ["conjugacao|locucao verbal|questoes variadas de verbo", "verbos"], ["figuras|denotacao|polissemia|vicios", "figuras"], ["significacao|semantica|sinonimos|homonimos", "semantica"], ["sujeito|predicado|termos acessorios|transitividade|adjunto adnominal|frase, oracao|questoes mescladas de sintaxe", "sintaxe"], ["regencia", "regencia"], ["colocacao|funcao sintatica dos pronomes pessoais", "colocacao"], ["formacao|adjetivo|substantivo|adverbio|preposicao|artigo|numeral|classe de palavras", "morfologia"], ["acentuacao|hifen|ortografia|fatos da lingua|fonetica|inicial maiuscula", "ortografia"]].map(([r,k])=>[new RegExp(r),k]);
const PT_TITULOS = {"interpretacao": "Interpretação de textos", "coesao": "Coesão, coerência, conjunções e pronomes de retomada", "reescrita": "Reescrita, substituição e formalidade", "semantica": "Semântica: significação, sinônimos e parônimos", "tipologia": "Tipologia, gêneros, discurso e funções da linguagem", "sintaxe": "Termos da oração: sujeito, predicado, objetos e termos acessórios", "concordancia": "Concordância verbal e nominal", "figuras": "Figuras de linguagem, sentido e vícios", "pontuacao": "Pontuação", "oracoes": "Período composto: orações coordenadas e subordinadas", "ortografia": "Ortografia, acentuação, hífen e palavras que se confundem", "morfologia": "Morfologia: classes de palavras e formação de palavras", "crase": "Crase", "verbos": "Verbos: tempos, modos, locuções e vozes", "regencia": "Regência verbal e nominal", "colocacao": "Colocação dos pronomes átonos", "geral": "Lista de verificação de pegadinhas (todas as questões)"};
/* PT_BLOCO:FIM */
function doutrinaPtDaQuestao(q){
  if(!/portugu[êe]s/i.test(String(q.materia||''))) return null;
  for(const tm of [String(q.tema||''), String(q.temaOriginal||'')]){
    const t = doutrinaNorm(tm).replace(/^lingua portuguesa \(portugues\)\s*-\s*/, '').trim(); if(!t) continue;
    for(const [re,k] of PT_MAPA) if(re.test(t)) return 'pt:'+k;
  }
  return 'pt:geral';
}
/* AFO_BLOCO:INI (gerado por tools/gerar_apostila_afo.py) */
const AFO_TITULOS = {"conceitos": "Conceituação, objeto e campo de aplicação (MCASP)", "nbctsp": "NBC TSP Estrutura Conceitual: objetivos, usuários e características qualitativas", "elementos": "Elementos do patrimônio e reconhecimento", "mensuracao": "Bases de mensuração de ativos e passivos", "variacoes": "Variações patrimoniais: conceito, classificação e reconhecimento", "dvp": "Demonstração das Variações Patrimoniais (DVP) e resultado patrimonial", "regime": "Regime contábil e integração orçamentária e patrimonial"};
function doutrinaAfoDaQuestao(q){
  if(!/\bAFO\b/i.test(String(q.materia||''))) return null;
  const tm = doutrinaNorm(String(q.temaOriginal||q.tema||'')).replace(/^afo, direito financeiro e contabilidade publica\s*-\s*/, '').trim();
  if(/^demonstracao das variacoes/.test(tm)) return 'afo:dvp';
  if(/^variacoes patrimoniais/.test(tm)) return 'afo:variacoes';
  if(/^bases de mensuracao/.test(tm)) return 'afo:mensuracao';
  if(!/^conceitos, objeto/.test(tm)) return null;
  const t = doutrinaNorm(String(q.q||''));
  if(/caracteristic|relevanc|fidedign|compreensibil|tempestiv|comparabil|verificabil|materialidade|usuario|proposito geral|rcpg|custo.benefic|accountability|transparencia/.test(t)) return 'afo:nbctsp';
  if(/\bativo\b|passivo|patrimonio liquido|reconhec|elemento|controle/.test(t)) return 'afo:elementos';
  return 'afo:conceitos';
}
/* AFO_BLOCO:FIM */
/* CP_BLOCO:INI (gerado por tools/gerar_apostila_cp.py) */
const CP_TITULOS = {"1": "Conceituação, objeto e campo de aplicação", "2": "Princípios e normas de contabilidade sob a perspectiva do setor público", "3.1": "Patrimônio Público: Ativo", "3.2": "Patrimônio Público: Passivo", "3.3": "Patrimônio Público: Saldo Patrimonial", "4.1": "Variações Patrimoniais: Qualitativas", "4.2": "Variações Patrimoniais: Quantitativas", "4.3": "Variações Patrimoniais: Realização da variação patrimonial", "4.4": "Variações Patrimoniais: Resultado patrimonial", "5": "Receita e Despesa sob o enfoque patrimonial", "6.1": "Mensuração de ativos: Ativo Imobilizado", "6.2": "Mensuração de ativos: Ativo Intangível", "6.3": "Mensuração de ativos: Reavaliação e redução ao valor recuperável", "6.4": "Mensuração de ativos: Depreciação, amortização e exaustão", "7.1": "Mensuração de passivos: Provisões", "7.2": "Mensuração de passivos: Passivos Contingentes", "8": "Tratamento contábil aplicável aos impostos e contribuições", "9.1": "Sistema de custos: Classificação e nomenclatura de custos", "9.2": "Sistema de custos: Aspectos legais", "9.3": "Sistema de custos: Ambiente da informação de custos", "9.4": "Sistema de custos: Características da informação de custos", "9.5": "Sistema de custos: Terminologia de custos", "10": "Plano de contas aplicado ao setor público (PCASP)", "11.1": "Demonstrações contábeis: Balanço Orçamentário", "11.2": "Demonstrações contábeis: Balanço Financeiro", "11.3": "Demonstrações contábeis: Demonstração das Variações Patrimoniais", "11.4": "Demonstrações contábeis: Balanço Patrimonial", "11.5": "Demonstrações contábeis: Demonstração dos Fluxos de Caixa", "11.6": "Demonstrações contábeis: Demonstração das Mutações do Patrimônio Líquido", "11.7": "Demonstrações contábeis: Notas explicativas", "11.8": "Demonstrações contábeis: Consolidação", "12": "Transações no setor público", "13.1": "Receita e Despesa pública: conceito, etapas, estágios e categorias econômicas", "14": "Execução orçamentária e financeira", "15": "Suprimento de Fundos"};
function doutrinaCpDaQuestao(q){
  if(!/^contabilidade p[uú]blica\b/i.test(String(q.materia||'').trim())) return null;
  for(const x of [q.tema, q.temaOriginal]){
    const m = String(x||'').trim().match(/^(\d+(?:\.\d+)*)\b/);
    if(m && CP_TITULOS[m[1]]) return 'cp:' + m[1];
  }
  return null;
}
/* CP_BLOCO:FIM */
/* ECON_BLOCO:INI (gerado por tools/gerar_doutrina_econ.py) */
const ECON_TITULOS = {"1.1": "Conceitos básicos: problema econômico fundamental, mercado, fluxos econômicos em uma economia de mercado, variáveis-fluxo e variáveis-estoque", "1.2": "Demanda e oferta; deslocamentos das curvas de demanda e oferta", "1.3": "Elasticidades da demanda e da oferta", "1.4": "Teoria do consumidor: restrição orçamentária, preferências, utilidade, curvas de indiferença, escolha do consumidor, efeitos renda e substituição, demanda de mercado e excedente do consumidor", "1.5": "Teoria da produção e dos custos: fatores de produção, função de produção, produtividade, rendimentos de escala, rendimentos marginais decrescentes, custos de produção e excedente do produtor", "1.6": "Mercados competitivos: concorrência perfeita, maximização de lucros, oferta da firma e equilíbrio de mercado", "1.7": "Poder de mercado: monopólio, monopsônio e oligopólio", "1.8": "Eficiência econômica: eficiência nas trocas, livre comércio, vantagem comparativa e fronteira de possibilidades de produção", "1.9": "Falhas de mercado: assimetria de informação, risco moral, seleção adversa, papel do governo, bens públicos e externalidades", "1.10": "Economia comportamental: conceito, Sistema 1 e Sistema 2, heurísticas e vieses cognitivos, nudges, aversão à perda, comportamento de manada, sobrecarga de opções e viés do status quo", "2.1": "Contas nacionais: agregados macroeconômicos, produto, renda e despesa, diferentes conceitos de produto, consumo, investimento e poupança", "2.2": "Setor externo: exportações e importações; balanço de pagamentos; transações correntes; contas de capital e financeira; erros e omissões; taxas e regimes cambiais", "2.3": "Inflação e índices de preços", "2.4": "Moeda: funções, oferta e demanda de moeda e agregados monetários", "2.5": "Política monetária: objetivos, metas de inflação, taxa básica de juros, operações de mercado aberto, recolhimentos compulsórios, redesconto e mecanismos de transmissão", "2.6": "Política fiscal: tributos, gastos públicos e efeitos sobre a atividade econômica", "2.7": "Ciclos econômicos e estabilização econômica", "2.8": "Modelo IS-LM", "2.9": "Planos de estabilização econômica no Brasil: Planos Cruzado, Bresser, Verão, Collor I, Collor II e Real", "2.10": "Resultados fiscais: resultados primário, nominal e operacional; dívida pública e sustentabilidade fiscal", "2.11": "Regras fiscais e regime fiscal sustentável", "3.1.1": "Função alocativa", "3.1.2": "Função distributiva", "3.1.3": "Função estabilizadora", "3.2.1": "Ingressos e receitas públicos: conceitos, distinções e classificações fundamentais", "3.2.2": "Fontes tributárias e não tributárias de financiamento público", "3.2.3": "Tributação como instrumento de financiamento do Estado e de atuação econômica e social"};
function doutrinaEconDaQuestao(q){
  if(!/^economia e finan[çc]as p[úu]blicas/i.test(String(q.materia||'').trim())) return null;
  for(const x of [q.tema, q.temaOriginal]){
    const m = String(x||'').trim().match(/^(\d+(?:\.\d+)*)\b/);
    if(m && ECON_TITULOS[m[1]]) return 'econ:' + m[1];
  }
  return null;
}
/* ECON_BLOCO:FIM */
/* CONT_BLOCO:INI (gerado por tools/gerar_doutrina_cont.py) */
const CONT_TITULOS = {"1.1": "Patrimônio: componentes patrimoniais, ativo, passivo e situação líquida. Equação fundamental do patrimônio", "1.4": "Ativos: conceitos, estrutura, classificações, contas, processos de avaliação, registros contábeis e evidenciações", "1.5": "Passivos: conceitos, estrutura, classificações, contas, processos de avaliação, registros contábeis e evidenciações", "1.6": "Patrimônio líquido: capital social, adiantamentos para aumento de capital, ajustes de avaliação patrimonial, ações em tesouraria, prejuízos acumulados, reservas de capital e de lucros, cálculos, constituição, utilização, reversão, registros contábeis e formas de evidenciação", "2": "Fatos contábeis e respectivas variações patrimoniais", "3": "Sistema de contas, contas patrimoniais, de resultado e plano de contas", "4": "Escrituração: conceito e métodos, partidas dobradas, lançamento contábil, rotina, fórmulas, processos de escrituração", "4.1": "Livros Contábeis Obrigatórios, SPED Contábil", "5": "Balancete de verificação: conceito, forma, apresentação, finalidade, elaboração", "6": "Instrumentos financeiros: definições, classificação, reconhecimento e mensuração (NBC TG 48)", "7": "Provisões, Passivos Contingentes e Ativos Contingentes (NBC TG 25)", "11": "Tratamento das Depreciações, amortização e exaustão, conceitos, determinação da vida útil, forma de cálculo e registros (NBC TG 27 (R4))", "12": "Tratamentos de Reparo e conservação de bens do ativo, gastos de capital versus gastos do período (NBC TG 27 (R4))", "13": "Debêntures, conceito, avaliação e tratamento contábil", "15": "Operações financeiras ativas e passivas, tratamento contábil e cálculo das variações monetárias, das receitas e despesas financeiras, empréstimos e financiamentos: apropriação de principal, juros transcorridos e a transcorrer e tratamento técnico dos ajustes a valor presente", "17": "Folha de pagamentos: cálculos, tratamento de encargos e contabilização", "18": "Operações com mercadorias, fatores que alteram valores de compra e venda, forma de registro e apuração do custo das mercadorias ou dos serviços vendidos (NBC TG 16 (R2))", "23": "Mensuração a Valor justo e apuração dos ativos líquidos: conceitos envolvidos, cálculos e apuração e tratamento contábil (NBC TG 46 (R2))", "25": "Demonstrações Contábeis, obrigatoriedade de apresentação e elaboração (Lei n. 6.404/76 e NBC)", "25.1": "Balanço Patrimonial: obrigatoriedade, apresentação, conteúdo dos grupos e subgrupos", "25.2": "Demonstração do Resultado do Exercício: estrutura, evidenciação, características e elaboração", "25.5": "Demonstração do Fluxo de Caixa: obrigatoriedade, conceito, métodos de elaboração e forma de apresentação", "27": "Análise das Demonstrações. Análise horizontal e indicadores de evolução. Índices e quocientes financeiros de estrutura, liquidez, rentabilidade e econômicos"};
function doutrinaContDaQuestao(q){
  if(!/^contabilidade geral e (?:de custos|avan[çc]ada)/i.test(String(q.materia||'').trim())) return null;
  const norm = s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
  for(const x of [q.tema, q.temaOriginal]){
    const m = String(x||'').trim().match(/^(\d+(?:\.\d+)*)\s+(.*)$/);
    if(m && CONT_TITULOS[m[1]] && norm(m[2]).slice(0,28) === norm(CONT_TITULOS[m[1]]).slice(0,28)) return 'cont:' + m[1];   // número E início do título iguais (a lista da SEEC usa outra numeração)
  }
  return null;
}
/* CONT_BLOCO:FIM */
/* AUD_BLOCO:INI (gerado por tools/gerar_doutrina_aud.py) */
const AUD_TITULOS = {"1.1": "Normas Brasileiras de Contabilidade (NBC TA e NBC PA)", "1.2": "Amostragem em Auditoria (NBC TA 530)", "1.3": "Testes de observância", "1.4": "Testes substantivos", "1.6": "Evidências de auditoria", "1.7": "Procedimentos de auditoria", "1.8": "Documentação de auditoria", "1.9": "Relatório de auditoria", "2.1": "Identificação de fraudes na escrita contábil", "2.2.1": "Recomposição contábil do fluxo de caixa da empresa", "2.2.2": "Identificação de saldo credor na conta caixa por falta de emissão de documentos fiscais", "2.2.3": "Suprimento das disponibilidades sem que haja comprovação quanto à efetiva entrega dos recursos financeiros: aumento do capital social, adiantamentos de clientes, empréstimos de sócios ou de terceiros, operações, prestações ou recebimentos sem origem, alienação de investimentos e bens do ativo imobilizado", "2.2.4": "Aquisições de mercadorias, bens, serviços e outros ativos não contabilizados e sem comprovação da origem do numerário", "2.2.5": "Baixa fictícia de títulos não recebidos", "2.2.7": "Superavaliação na formação dos custos de estoque", "2.3.1.1": "Classificação e mensuração de participações societárias", "2.3.2.1": "Ativos ocultos", "2.3.2.2": "Alienação fictícia de bens", "2.4.2": "Passivos fictícios", "2.5.1": "Aumento do capital social sem comprovação quanto à efetiva entrega dos recursos financeiros"};
function doutrinaAudDaQuestao(q){
  if(!/^auditoria$/i.test(String(q.materia||'').trim())) return null;
  const norm = s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
  for(const x of [q.tema, q.temaOriginal]){
    const m = String(x||'').trim().match(/^(\d+(?:\.\d+)*)\s+(.*)$/);
    if(m && AUD_TITULOS[m[1]] && norm(m[2]).slice(0,28) === norm(AUD_TITULOS[m[1]]).slice(0,28)) return 'aud:' + m[1];   // número E início do título iguais (a lista da SEEC usa outra numeração)
  }
  return null;
}
/* AUD_BLOCO:FIM */
/* PREV_BLOCO:INI (gerado por tools/gerar_doutrina_prev.py) */
const PREV_TITULOS = {"2.1": "Origem e evolução legislativa da previdência e da seguridade social no Brasil", "4.1": "Problemas estruturais da Previdência Social"};
function doutrinaPrevDaQuestao(q){
  if(!/^direito previdenci[áa]rio/i.test(String(q.materia||'').trim())) return null;
  const norm = s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
  for(const x of [q.tema, q.temaOriginal]){
    const m = String(x||'').trim().match(/^(\d+(?:\.\d+)*)\s+(.*)$/);
    if(m && PREV_TITULOS[m[1]] && norm(m[2]).slice(0,28) === norm(PREV_TITULOS[m[1]]).slice(0,28)) return 'prev:' + m[1];   // número E início do título iguais (a lista da SEEC usa outra numeração)
  }
  return null;
}
/* PREV_BLOCO:FIM */
/* CI_BLOCO:INI (gerado por tools/gerar_doutrina_ci.py) */
const CI_TITULOS = {"1.1": "Conceitos básicos: problema econômico fundamental, mercado, fluxos econômicos em uma economia de mercado, variáveis-fluxo e variáveis-estoque", "1.2": "Demanda e oferta; deslocamentos das curvas de demanda e oferta", "1.3": "Elasticidades da demanda e da oferta", "1.4": "Teoria do consumidor: restrição orçamentária, preferências, utilidade, curvas de indiferença, escolha do consumidor, efeitos renda e substituição, demanda de mercado e excedente do consumidor", "1.5": "Teoria da produção e dos custos: fatores de produção, função de produção, produtividade, rendimentos de escala, rendimentos marginais decrescentes, custos de produção e excedente do produtor", "2.1.1": "2.1.1", "2.1.2": "2.1.2", "2.1.3": "2.1.3", "2.2.1": "2.2.1", "2.2.2": "2.2.2", "2.2.3.1": "2.2.3.1", "2.2.3.2": "2.2.3.2", "2.2.3.3": "2.2.3.3", "2.2.3.4": "2.2.3.4", "2.2.3.5": "2.2.3.5", "2.2.3.6": "2.2.3.6", "2.2.4": "2.2.4", "2.3.1": "2.3.1", "2.3.2": "2.3.2", "2.3.4": "2.3.4", "2.3.9": "2.3.9", "2.3.10": "2.3.10", "2.3.11": "2.3.11", "2.3.12": "2.3.12", "2.4.1": "2.4.1", "2.4.2": "2.4.2", "2.4.3": "2.4.3", "3.1": "Funções econômicas do Estado", "3.2": "Financiamento da atuação estatal", "3.3": "3.3", "4.1": "4.1", "4.2": "4.2", "4.3": "4.3", "4.4": "4.4", "4.6": "4.6", "4.7": "4.7", "5.1": "5.1", "5.2": "5.2", "5.3": "5.3", "5.4": "5.4"};
function doutrinaCiDaQuestao(q){
  if(!/^com[ée]rcio internacional/i.test(String(q.materia||'').trim())) return null;
  for(const x of [q.tema, q.temaOriginal]){
    const m = String(x||'').trim().match(/^(\d+(?:\.\d+)*)\b/);
    if(m && CI_TITULOS[m[1]]) return 'ci:' + m[1];
  }
  return null;
}
/* CI_BLOCO:FIM */
function doutrinaDaQuestao(q){
  if(!q) return null;
  { const k = doutrinaDfDaQuestao(q) || doutrinaDadmDaQuestao(q) || doutrinaPtDaQuestao(q) || doutrinaAfoDaQuestao(q) || doutrinaCpDaQuestao(q) || doutrinaEconDaQuestao(q) || doutrinaCiDaQuestao(q) || doutrinaContDaQuestao(q) || doutrinaAudDaQuestao(q) || doutrinaPrevDaQuestao(q); if(k) return k; } const t = String(q.q||'') + ' ' + String(q.tema||'');
  const ehConst = /constitucional/i.test(String(q.materia||''));   // 'gerações futuras' e 'eficácia' aparecem em outras disciplinas
  if(ehConst && /Bonavides|gera[çc][õo]es|dimens[õo]es.{0,30}direitos fundamentais/i.test(t)) return 'geracoes';
  if(ehConst && /efic[áa]cia (plena|contida|limitada)|normas (constitucionais )?program[áa]ticas|classifica[çc][ãa]o tripartite|aplicabilidade das normas|restringida pelo legislador infraconstitucional/i.test(t)) return 'eficacia';
  if(/^reg/i.test(String(q.materia||'')) && /mandado de seguran[çc]a/i.test(String(q.q||'')) && /Minist[ée]rio P[úu]blico|MP\b/.test(String(q.q||''))) return 'mpc';
  if(/primeiros socorros/i.test(String(q.materia||''))) return doutrinaPsDaQuestao(q);
  if(/redes de computadores/i.test(String(q.materia||''))) return doutrinaRedesDaQuestao(q);
  if(/PDPM|mulher|maria da penha/i.test(String(q.materia||''))){ const k = doutrinaPdpmDaQuestao(q); if(k) return k; }
  if(/^constitucional/i.test(String(q.materia||'').trim())) return 'cst:geral';
  const tema = String(q.tema||'').trim();
  if(!/^adm(inistra[çc][ãa]o)? geral/i.test(String(q.materia||''))) return null;   // os códigos de assunto repetem entre matérias
  for(const tm of [tema, String(q.temaOriginal||'').trim()]) for(const [re,k] of DOUTRINA_TEMAS) if(re.test(tm)) return 'adm:'+k;
  // assunto ausente ou fora do padrão: procura o tema no texto da questão
  for(const [re,k] of DOUTRINA_TEXTO) if(re.test(t)) return 'adm:'+k;
  return null;
}
function doutrinaTitulo(chave){
  if(/^afo:/.test(chave)) return 'AFO · ' + (AFO_TITULOS[String(chave).slice(4)] || 'apostila');
  if(/^cont:/.test(chave)) return 'Contabilidade · ' + (CONT_TITULOS[String(chave).slice(5)] || 'teoria');
  if(/^aud:/.test(chave)) return 'Auditoria · ' + (AUD_TITULOS[String(chave).slice(4)] || 'teoria');
  if(/^prev:/.test(chave)) return 'Previdenciário · ' + (PREV_TITULOS[String(chave).slice(4)] || 'teoria');
  if(/^ci:/.test(chave)) return 'Comércio Internacional · ' + (CI_TITULOS[String(chave).slice(5)] || 'teoria');
  if(/^econ:/.test(chave)) return 'Economia · ' + (ECON_TITULOS[String(chave).slice(5)] || 'teoria');
  if(/^cp:/.test(chave)) return 'Contabilidade Pública · ' + (CP_TITULOS[String(chave).slice(3)] || 'apostila');
  if(/^pt:/.test(chave)) return 'Português · ' + (PT_TITULOS[String(chave).slice(3)] || 'apostila');
  if(/^df:/.test(chave)) return DF_TITULOS[String(chave).slice(3)] || 'Conhecimentos do DF';
  if(/^cst:/.test(chave)) return 'Constitucional: jurisprudência e doutrina';
  if(/^dadm:/.test(chave)) return DADM_TITULOS[String(chave).slice(5)] || 'Direito Administrativo';
  if(/^redes:/.test(chave)){ const T = ['Fundamentos','LAN, WAN, WLAN e meios','Ethernet e IEEE 802','TCP, UDP, IP, ICMP e ARP','IPv4, IPv6, CIDR e NAT','DNS, DHCP, NTP, HTTP, SSH e SNMP','VLAN, trunk e STP','Roteamento','VPN','Equipamentos de rede','Redes sem fio','Alta disponibilidade, QoS e diagnóstico']; return 'Redes: ' + (T[+String(chave).slice(6)] || 'resumo do assunto'); }
  if(/^ps:/.test(chave)){ const T = ['Segurança da cena e avaliação','RCP e DEA','Engasgo','Hemorragias e choque','Queimaduras e choque elétrico','Fraturas, entorse e luxação','Convulsão, desmaio e hipoglicemia','Intoxicações e peçonhentos','Calor e afogamento']; return T[+String(chave).slice(3)] || 'Primeiros socorros'; }
  if(/^pdpm:/.test(chave)){ const T = { consulta:'Consulta pública do II PDPM', acoes:'Ações e projetos do II PDPM', diversidade:'Misoginia e saúde (II PDPM)', principios:'Laicidade e ação afirmativa', penal:'Crimes contra a mulher e súmulas' }; return T[String(chave).split(':')[1].split('@')[0]] || 'Doutrina'; }
  if(DOUTRINA[chave]) return DOUTRINA[chave].titulo.split(' · ')[0];
  const k = String(chave).replace(/^adm:/,''); const t = DOUTRINA_TEMAS.find(x=>x[1]===k); return t ? t[2] : 'Doutrina';
}
let doutrinaRedesPromessa = null;
function doutrinaRedesCarregar(){
  if(typeof DOUTRINA_REDES!=='undefined') return Promise.resolve();
  if(doutrinaRedesPromessa) return doutrinaRedesPromessa;
  doutrinaRedesPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-redes.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaRedesPromessa = null; falha(new Error('Não foi possível carregar o resumo de Redes.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaRedesPromessa;
}
let doutrinaPsPromessa = null;
function doutrinaPsCarregar(){
  if(typeof DOUTRINA_PS!=='undefined') return Promise.resolve();
  if(doutrinaPsPromessa) return doutrinaPsPromessa;
  doutrinaPsPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-ps.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaPsPromessa = null; falha(new Error('Não foi possível carregar a doutrina.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaPsPromessa;
}
let doutrinaAfoPromessa = null;
function doutrinaAfoCarregar(){
  if(typeof DOUTRINA_AFO!=='undefined') return Promise.resolve();
  if(doutrinaAfoPromessa) return doutrinaAfoPromessa;
  doutrinaAfoPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-afo.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaAfoPromessa = null; falha(new Error('Não foi possível carregar a apostila.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaAfoPromessa;
}
let doutrinaContPromessa = null;
function doutrinaContCarregar(){
  if(typeof DOUTRINA_CONT!=='undefined') return Promise.resolve();
  if(doutrinaContPromessa) return doutrinaContPromessa;
  doutrinaContPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-cont.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaContPromessa = null; falha(new Error('Não foi possível carregar a teoria.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaContPromessa;
}
let doutrinaAudPromessa = null;
function doutrinaAudCarregar(){
  if(typeof DOUTRINA_AUD!=='undefined') return Promise.resolve();
  if(doutrinaAudPromessa) return doutrinaAudPromessa;
  doutrinaAudPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-aud.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaAudPromessa = null; falha(new Error('Não foi possível carregar a teoria.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaAudPromessa;
}
let doutrinaPrevPromessa = null;
function doutrinaPrevCarregar(){
  if(typeof DOUTRINA_PREV!=='undefined') return Promise.resolve();
  if(doutrinaPrevPromessa) return doutrinaPrevPromessa;
  doutrinaPrevPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-prev.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaPrevPromessa = null; falha(new Error('Não foi possível carregar a teoria.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaPrevPromessa;
}
let doutrinaCiPromessa = null;
function doutrinaCiCarregar(){
  if(typeof DOUTRINA_CI!=='undefined') return Promise.resolve();
  if(doutrinaCiPromessa) return doutrinaCiPromessa;
  doutrinaCiPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-ci.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaCiPromessa = null; falha(new Error('Não foi possível carregar a teoria.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaCiPromessa;
}
let doutrinaEconPromessa = null;
function doutrinaEconCarregar(){
  if(typeof DOUTRINA_ECON!=='undefined') return Promise.resolve();
  if(doutrinaEconPromessa) return doutrinaEconPromessa;
  doutrinaEconPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-econ.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaEconPromessa = null; falha(new Error('Não foi possível carregar a teoria.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaEconPromessa;
}
let doutrinaCpPromessa = null;
function doutrinaCpCarregar(){
  if(typeof DOUTRINA_CP!=='undefined') return Promise.resolve();
  if(doutrinaCpPromessa) return doutrinaCpPromessa;
  doutrinaCpPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-cp.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaCpPromessa = null; falha(new Error('Não foi possível carregar a apostila.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaCpPromessa;
}
let doutrinaPtPromessa = null;
function doutrinaPtCarregar(){
  if(typeof DOUTRINA_PT!=='undefined') return Promise.resolve();
  if(doutrinaPtPromessa) return doutrinaPtPromessa;
  doutrinaPtPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-pt.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaPtPromessa = null; falha(new Error('Não foi possível carregar a apostila.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaPtPromessa;
}
let doutrinaPdpmPromessa = null;
function doutrinaPdpmCarregar(){
  if(typeof DOUTRINA_PDPM!=='undefined') return Promise.resolve();
  if(doutrinaPdpmPromessa) return doutrinaPdpmPromessa;
  doutrinaPdpmPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-pdpm.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaPdpmPromessa = null; falha(new Error('Não foi possível carregar a doutrina.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaPdpmPromessa;
}
let doutrinaDfPromessa = null;
function doutrinaDfCarregar(){
  if(typeof DOUTRINA_DF!=='undefined') return Promise.resolve();
  if(doutrinaDfPromessa) return doutrinaDfPromessa;
  doutrinaDfPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-df.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaDfPromessa = null; falha(new Error('Não foi possível carregar a doutrina.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaDfPromessa;
}
let doutrinaDadmPromessa = null;
function doutrinaDadmCarregar(){
  if(typeof DOUTRINA_DADM!=='undefined') return Promise.resolve();
  if(doutrinaDadmPromessa) return doutrinaDadmPromessa;
  doutrinaDadmPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-dadm.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaDadmPromessa = null; falha(new Error('Não foi possível carregar a doutrina.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaDadmPromessa;
}
let doutrinaCstPromessa = null;
function doutrinaCstCarregar(){
  if(typeof DOUTRINA_CST!=='undefined') return Promise.resolve();
  if(doutrinaCstPromessa) return doutrinaCstPromessa;
  doutrinaCstPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-cst.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaCstPromessa = null; falha(new Error('Não foi possível carregar a doutrina.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaCstPromessa;
}
let doutrinaAdmPromessa = null;
function doutrinaAdmCarregar(){
  if(typeof DOUTRINA_ADM!=='undefined') return Promise.resolve();
  if(doutrinaAdmPromessa) return doutrinaAdmPromessa;
  doutrinaAdmPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-adm.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaAdmPromessa = null; falha(new Error('Não foi possível carregar a doutrina.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaAdmPromessa;
}
async function doutrinaAbrir(chave, uid){
  const el = leiEl(); LEI.modo = 'apostila'; LEI.q = uid; LEI.aberta = true; el.hidden = false; el.classList.add('modo-apostila');
  let d = DOUTRINA[chave], ini = 0;
  if(!d && /^redes:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaRedesCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    const m = String(chave).match(/^redes:(\d+)$/); d = DOUTRINA_REDES.redes; ini = m ? +m[1] : 0;
  } else if(!d && /^ps:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaPsCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    const m = String(chave).match(/^ps:(\d+)$/); d = DOUTRINA_PS.ps; ini = m ? +m[1] : 0;
  } else if(!d && /^df:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaDfCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_DF[String(chave).slice(3)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^afo:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaAfoCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_AFO[String(chave).slice(4)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^cont:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaContCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_CONT[String(chave).slice(5)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^aud:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaAudCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_AUD[String(chave).slice(4)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^prev:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaPrevCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_PREV[String(chave).slice(4)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^ci:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaCiCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_CI[String(chave).slice(5)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^econ:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaEconCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_ECON[String(chave).slice(5)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^cp:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaCpCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_CP[String(chave).slice(3)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^pt:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaPtCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_PT[String(chave).slice(3)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^dadm:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaDadmCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_DADM[String(chave).slice(5)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^cst:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaCstCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_CST[String(chave).slice(4)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  } else if(!d && /^pdpm:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaPdpmCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    const m = String(chave).match(/^pdpm:(\w+)(?:@(\d+))?$/); d = m ? DOUTRINA_PDPM[m[1]] : null; ini = m && m[2] ? +m[2] : 0;
  } else if(!d){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaAdmCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_ADM[String(chave).replace(/^adm:/,'')]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
  }
  if(!d){ leiFechar(); return; }
  LEI.secs = d.secs.map(x=> Object.assign({ doutrina:d }, x)); LEI.i = Math.min(ini, d.secs.length-1); apostilaDesenhar();
}
function teoriaBotaoHtml(q){
  let h = '';
  const t = teoriaPaginaDaQuestao(q);
  let leis = teoriaLeisDaQuestao(q);
  if(t){   // a teoria da apostila aparece dentro do pop-up da lei do mesmo artigo
    const [nm, n] = t.rotulo.replace(' art. ',':').split(':');
    if(!leis.some(l=> l.norma===nm && String(l.n)===String(n))) leis = [{ norma:nm, n:+n }].concat(leis).slice(0,1);
  }
  leis.forEach(l=>{ h += `<button class="btn-corrigir-gabarito btn-ui" data-lei-ver="${l.norma}:${l.n}" data-lei-q="${esc(q.uid)}" title="Ler o texto oficial: ${l.norma==='SUM' ? l.n : l.norma+' art. '+l.n}">⚖️ ${l.norma==='SUM' ? l.n.replace(/^S /,'Súmula ') : l.norma==='Decreto 42.590' && /^ANEXO/.test(l.n) ? l.norma+' · Eixo '+(['I','II','III','IV','V','VI','VII','VIII','IX'].indexOf(l.n.slice(6))+1) : l.norma+' art. '+l.n}</button>`; });
  const dk = (!t && !leis.length) ? doutrinaDaQuestao(q) : null;
  if(dk) h += `<button class="btn-corrigir-gabarito btn-ui" data-doutrina="${dk}" data-lei-q="${esc(q.uid)}" title="Ler a síntese de doutrina sobre o tema">📖 Doutrina · ${esc(doutrinaTitulo(dk))}</button>`;
  if(!t && !leis.length && !dk){
    const l = teoriaLeiDaQuestao(q);
    if(l) h += `<a class="btn-corrigir-gabarito btn-ui" href="${esc(l.url)}" target="_blank" rel="noopener" title="Este artigo não está no texto da plataforma: abrir o texto oficial (Planalto)">⚖️ Lei · ${esc(l.rotulo)} ↗</a>`;
  }
  return h;
}

/* ---- texto oficial dentro da plataforma (js/ctn-texto.js, js/cf-texto.js) ---- */
const LEI = { aberta:false, norma:'CTN', n:'1', q:null, modo:'lei', secs:[], i:0 };
const leiCarregando = {};
// lê a constante global do texto da lei (declarada com const, fora do window); só aceita nomes no formato NOME_TEXTO
function leiGlobal(nome){
  if(!/^[A-Z][A-Z0-9_]*$/.test(String(nome))) throw new Error('nome de texto inválido');
  return (0, eval)(nome);
}
function leiCarregar(norma){
  const f = LEI_FONTES[norma]; let d = null; try{ d = leiGlobal(f.global); }catch(_){}
  if(d) return Promise.resolve();
  if(leiCarregando[norma]) return leiCarregando[norma];
  leiCarregando[norma] = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = f.arquivo + '?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ delete leiCarregando[norma]; falha(new Error('Não foi possível carregar o texto da norma.')); };
    anexarScriptComTimeout(sc);
  });
  return leiCarregando[norma];
}
function anexoRank(k){ const m = String(k).match(/^ANEXO ([IVXL]+)/); if(!m) return 0; const v = {I:1,V:5,X:10,L:50}; let n=0, p=0; m[1].split('').reverse().forEach(c=>{ const x=v[c]; n += x<p ? -x : x; p = x; }); return n; }
function leiOrdem(norma){
  const d = leiGlobal(LEI_FONTES[norma].global); if(d.__ordem) return d.__ordem;
  if(norma==='SUM'){ const k0 = Object.keys(d); Object.defineProperty(d,'__ordem',{ value:k0, enumerable:false }); return k0; }
  const k = Object.keys(d).sort((a,b)=>{ const x=a.split('-'), y=b.split('-'), nx=isNaN(+x[0])?1e9:+x[0], ny=isNaN(+y[0])?1e9:+y[0]; return (nx-ny) || (nx===1e9 ? (anexoRank(a)-anexoRank(b) || a.localeCompare(b)) : 0) || String(x[1]||'').localeCompare(String(y[1]||'')); });
  Object.defineProperty(d,'__ordem',{ value:k, enumerable:false }); return k;
}

/* ---- dispositivo citado na linha ⚖️ da questão (ex.: Art. 150 ▸ VI ▸ "a" e § 2º) ---- */
function leiAlvosDaQuestao(q, norma, n){
  const m = String((q && q.r) || '').match(/⚖️\s*([^\n]*)/); if(!m) return [];
  const linha = m[1].replace(/\*+/g,'').replace(/[“”]/g,'"');
  const pos = linha.search(new RegExp('Art\\.?\\s*'+String(n).replace('-','\\-')+'(?![\\w-])')); if(pos<0) return [];
  const resto = linha.slice(pos).replace(/^Art\.?\s*[\w-]+[º°]?\s*/,'').split('·')[0].replace(/§§\s*([^▸]*)/g,(m,l)=>l.split(/,|\se\s/).map(x=>'§ '+x.trim()).filter(x=>x!=='§').join(', '));
  const romN = r=>{ const v = {I:1,V:5,X:10,L:50}; let n=0, pv=0; r.split('').reverse().forEach(c=>{ const x=v[c]; n += x<pv ? -x : x; pv = x; }); return n; };
  const romS = n=>{ let r=''; [[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].forEach(([v,l])=>{ while(n>=v){ r+=l; n-=v; } }); return r; };
  const resto2 = resto.replace(/\b([IVXL]+)\s+a\s+([IVXL]+)\b/g,(m,x,y)=>{ const a0 = romN(x), a1 = romN(y); if(!(a1>a0 && a1-a0<30)) return m; const l=[]; for(let k=a0;k<=a1;k++) l.push(romS(k)); return l.join(', '); });
  const alvos = []; let cur = null;
  const novo = ()=>{ cur = { par:null, inc:null, ali:[] }; alvos.push(cur); return cur; };
  resto2.split(/▸|,|\se\s/).map(x=>x.trim()).filter(Boolean).forEach(t=>{
    let mm;
    if((mm = t.match(/^§\s*(\d+)/))){ novo().par = mm[1]; }
    else if(/^par[áa]grafo [úu]nico/i.test(t)){ novo().par = 'U'; }
    else if((mm = t.match(/^([IVXL]+)$/))){ if(!cur || cur.inc || cur.ali.length) { const p = cur && cur.par; novo().par = p||null; } cur.inc = mm[1]; }
    else if((mm = t.match(/^"?([a-z])"?$/))){ (cur||novo()).ali.push(mm[1]); }
  });
  return alvos.filter(a=>a.par||a.inc||a.ali.length);
}
function leiMarcar(ps, alvos){
  const marca = new Set();
  const ehPar = p=> /^(§|Parágrafo único)/.test(p);
  const ini = []; ps.forEach((p,i)=>{ if(ehPar(p)) ini.push(i); });
  alvos.forEach(a=>{
    let a0 = 1, a1 = ini.length ? ini[0] : ps.length;         // escopo: caput + incisos
    if(a.par){
      const k = ini.findIndex(i=> a.par==='U' ? /^Parágrafo único/.test(ps[i]) : new RegExp('^§\\s*'+a.par+'\\b').test(ps[i]));
      if(k<0) return; a0 = ini[k]; a1 = k+1<ini.length ? ini[k+1] : ps.length;
      if(!a.inc && !a.ali.length){ for(let i=a0;i<a1;i++) marca.add(i); return; }
      a0++;
    }
    if(!a.inc){ for(let i=a0;i<a1;i++) if(a.ali.some(l=> new RegExp('^'+l+'\\)').test(ps[i]))) marca.add(i); return; }
    const ri = new RegExp('^'+a.inc+'\\s*[-–]');
    let i = a0; while(i<a1 && !ri.test(ps[i])) i++; if(i>=a1) return;
    marca.add(i); let j = i+1;
    while(j<a1 && !/^[IVXL]+\s*[-–]/.test(ps[j])){ if(!a.ali.length || a.ali.some(l=> new RegExp('^'+l+'\\)').test(ps[j]))) marca.add(j); j++; }
  });
  if(!marca.size && !alvos.length) return null;
  return marca.size ? marca : null;
}
function leiEl(){
  let el = document.getElementById('lei-modal'); if(el) return el;
  el = document.createElement('div'); el.id = 'lei-modal'; el.className = 'lei-modal'; el.hidden = true;
  el.innerHTML = `<div class="lei-caixa" role="dialog" aria-label="Texto oficial">
    <div class="lei-barra"><strong id="lei-titulo"></strong>
      <span class="lei-nav"><button type="button" class="btn-ui" data-lei="prev" title="Artigo anterior (←)">‹</button>
      <input type="text" id="lei-n" size="6" aria-label="Artigo"><button type="button" class="btn-ui" data-lei="next" title="Próximo artigo (→)">›</button></span>
      <a class="btn-ui" id="lei-ext" target="_blank" rel="noopener">Planalto ↗</a>
      <button type="button" class="btn-ui" data-lei="fechar" title="Fechar (Esc)">✕</button></div>
    <div class="lei-corpo" id="lei-corpo"></div></div>`;
  el.addEventListener('mousedown', ev=>{ if(ev.target===el) leiFechar(); });
  // arrastar pela barra de título (posição fica enquanto a janela estiver aberta); o redimensionamento é pelo canto inferior direito
  const cx = el.querySelector('.lei-caixa'), barra = el.querySelector('.lei-barra');
  barra.addEventListener('pointerdown', ev=>{
    if(ev.target.closest('button,input,a')) return;
    const r = cx.getBoundingClientRect(); const dx = ev.clientX - r.left, dy = ev.clientY - r.top;
    cx.style.position = 'fixed'; cx.style.margin = '0'; cx.style.left = r.left+'px'; cx.style.top = r.top+'px'; cx.style.width = r.width+'px'; cx.style.maxHeight = 'none'; if(!cx.style.height) cx.style.height = r.height+'px';
    barra.setPointerCapture(ev.pointerId);
    const mv = e=>{ cx.style.left = Math.max(0, Math.min(innerWidth-80, e.clientX-dx))+'px'; cx.style.top = Math.max(0, Math.min(innerHeight-40, e.clientY-dy))+'px'; };
    const up = ()=>{ barra.removeEventListener('pointermove', mv); barra.removeEventListener('pointerup', up); };
    barra.addEventListener('pointermove', mv); barra.addEventListener('pointerup', up);
  });
  document.body.appendChild(el); return el;
}
function leiFechar(){ const el = document.getElementById('lei-modal'); if(el) el.hidden = true; LEI.aberta = false; }
function leiPasso(delta){
  const ord = leiOrdem(LEI.norma); let i = ord.indexOf(LEI.n);
  if(i<0){ i = ord.findIndex(k=> parseInt(k,10) >= parseInt(LEI.n,10)); if(i<0) i = ord.length-1; if(delta>0) delta = 0; }
  const novo = ord[Math.max(0, Math.min(ord.length-1, i+delta))]; if(novo!==LEI.n) LEI.q = null; LEI.n = novo; leiDesenhar();
}
/* termos da questão (🔑, trecho e correção) que aparecem no dispositivo-alvo ficam destacados dentro dele */
function leiTermosDaQuestao(q){
  if(!q) return [];
  const out = new Set(), add = t=>{ t = String(t||'').replace(/[*=~]/g,'').replace(/\s+/g,' ').trim(); if(t.length>=4 && t.length<=80) out.add(t); };
  String(q.r||'').split('\n').filter(l=>/^\s*🔑/u.test(l)).join(' ').replace(/^\s*🔑\s*/u,'').split(' · ').forEach(add);
  try{ const a = typeof armEfetiva==='function' ? armEfetiva(q) : null; if(a){ String(a.trecho||'').split(' | ').forEach(add); String(a.correcao||'').split(' | ').forEach(add); } }catch(_){}
  return Array.from(out).sort((x,y)=>y.length-x.length);
}
function leiDestacarTermos(txt, termos){
  termos = termos.slice().sort((x,y)=>y.length-x.length);
  const re = new RegExp(termos.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'), 'gi');
  let out = '', ult = 0, m; re.lastIndex = 0;
  while((m = re.exec(txt))){ if(!m[0]) { re.lastIndex++; continue; } out += esc(txt.slice(ult, m.index)) + '<mark class="lei-chave">' + esc(m[0]) + '</mark>'; ult = m.index + m[0].length; }
  return out + esc(txt.slice(ult));
}
function leiDesenhar(){
  const f = LEI_FONTES[LEI.norma], d = leiGlobal(f.global), n = LEI.n;
  document.getElementById('lei-titulo').textContent = f.titulo;
  document.getElementById('lei-n').value = n;
  const ext = document.getElementById('lei-ext'); if(TEORIA_LEI_URL[LEI.norma]){ ext.href = `${TEORIA_LEI_URL[LEI.norma]}#art${String(n).replace(/-.*/,'')}`; ext.hidden = false; } else { ext.removeAttribute('href'); ext.hidden = true; }
  const ps = d[n] || null;
  const corpo = document.getElementById('lei-corpo');
  const marca = (ps && LEI.q) ? leiMarcar(ps, leiAlvosDaQuestao(BY_UID[LEI.q], LEI.norma, n)) : null;
  let marca2 = marca;
  if(!marca2 && ps && LEI.q && LEI.modo!=='apostila' && !/^ANEXO/.test(n)){   // só o artigo foi citado: destaca o caput
    const lm0 = String((BY_UID[LEI.q]||{}).r||'').match(/⚖️\s*([^\n]*)/); const l0 = lm0 ? lm0[1].replace(/\*+/g,'') : '';
    if(new RegExp('Art\\.?\\s*'+String(n).replace('-','\\-')+'(?![\\w-])').test(l0)) marca2 = new Set([0]);
  }

  if(!marca2 && ps && LEI.q && LEI.norma==='Decreto 42.590' && /^ANEXO/.test(n)){
    const lm = String((BY_UID[LEI.q]||{}).r||'').match(/⚖️\s*([^\n]*)/); const ln = lm ? lm[1].replace(/\*+/g,'') : '';
    const pre = []; if(/Objetivos?\s+espec[íi]ficos?/i.test(ln)) pre.push('Objetivo específico:'); if(/Metas?\b/i.test(ln)) pre.push('Meta:'); if(/Objetivo geral/i.test(ln)) pre.push('Objetivo Geral:');
    if(pre.length){ marca2 = new Set(); ps.forEach((x,i)=>{ if(pre.some(pf=>x.startsWith(pf))) marca2.add(i); }); if(marca2.size > 1){   // fica só com os itens mais parecidos com o enunciado (se algum se destacar)
      const nz = x=> new Set(String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z]{6,}/g)||[]);
      const qw = nz((BY_UID[LEI.q]||{}).q||''); const sc = new Map(); let mx = 0;
      marca2.forEach(i=>{ let c = 0; nz(ps[i]).forEach(w=>{ if(qw.has(w)) c++; }); sc.set(i,c); if(c>mx) mx = c; });
      if(mx>=2){ const lim = Math.max(2, Math.ceil(mx*0.6)); marca2 = new Set([...marca2].filter(i=>sc.get(i)>=lim)); }
    }
    if(!marca2.size) marca2 = null; }
  }
  // anexo da IN 5: o item citado na linha ⚖️ ("▸ 3.3", "▸ d.3.2", "▸ item 12") é o parágrafo que começa com esse número
  if(ps && !marca2 && LEI.q && LEI.norma==='IN 5' && /^ANEXO/.test(n)){
    const lm1 = String((BY_UID[LEI.q]||{}).r||'').match(/⚖️\s*([^\n]*)/); const mi = lm1 && lm1[1].replace(/\*+/g,'').match(/▸\s*(?:item\s*)?([a-z]\.)?(\d+(?:\.\d+)*)/i);
    if(mi){ const num = mi[2].replace(/\./g,'\\.'); const re1 = new RegExp('^(?:'+(mi[1]?mi[1].replace('.','\\.'):'')+')?'+num+'\\.?\\s'); const m = new Set(); ps.forEach((x,i)=>{ if(re1.test(String(x).trim())) m.add(i); }); if(m.size){ marca2 = m; } }
  }
  // ⚖️ só com o artigo (ou dispositivo não localizado): destaca o parágrafo/inciso do artigo mais próximo do assunto da questão
  let sugerido = false;
  if(ps && ps.length<=2 && LEI.q && LEI.modo!=='apostila' && !marca2){ marca2 = new Set(ps.map((_,i)=>i)); sugerido = true; }   // texto curto (súmula, artigo de um parágrafo): ele inteiro é o alvo
  else if(ps && ps.length>2 && LEI.q && LEI.modo!=='apostila' && (!/^ANEXO/.test(n) || LEI.norma!=='Decreto 42.590') && (!marca2 || (marca2.size===1 && marca2.has(0)))){
    const q0 = BY_UID[LEI.q]; const tq = doutrinaTermosQ(q0);
    const sc = ps.map((x,i)=> doutrinaPontos(x, tq)); const mx = Math.max(...sc);
    // o caput (ou o dispositivo citado) prevalece: só troca por outro parágrafo se ele tiver termo 🔑 que o caput não tem
    if(mx>=4 && sc.indexOf(mx)>0 && mx >= sc[0] + 4){ const lim = Math.max(4, Math.ceil(mx*0.8)); const m = new Set(); sc.forEach((c,i)=>{ if(i>0 && c>=lim) m.add(i); }); if(m.size && m.size<=2){ marca2 = m; sugerido = true; } }
  }
  corpo.classList.toggle('lei-com-alvo', !!marca2);
  corpo.classList.toggle('lei-alvo-sugerido', sugerido);
  const termosQ = (marca2 && LEI.q) ? leiTermosDaQuestao(BY_UID[LEI.q]) : [];
  corpo.innerHTML = ps ? ps.map((p,i)=>{
    const m = p.match(/^(.*?)(\s*\((?:Reda[çc][ãa]o|Inclu[ií]d|Revogad|Vide|Vig[êe]ncia|Produ[çc][ãa]o|Regulament|Promulga|Vetad|Execu[çc]).*)$/i);
    const txt = m && i>0 ? m[1] : p; const nota = m && i>0 ? m[2] : '';
    const cls = i===0 ? 'lei-art' : /^(§|Parágrafo único)/.test(p) ? 'lei-par' : 'lei-inc';
    return `<p class="${cls}${marca2 && marca2.has(i) ? ' lei-alvo' : ''}">${(marca2 && marca2.has(i) && termosQ.length ? leiDestacarTermos(txt, termosQ) : esc(txt)).replace(/~~(.+?)~~/g,'<del class="lei-vencido">$1</del>')}${nota ? ` <span class="lei-nota">${esc(nota.trim())}</span>` : ''}</p>`;
  }).join('') : `<p class="lei-nota">O artigo ${esc(n)} foi revogado ou não consta do texto da plataforma. Consulte a fonte oficial.</p>`;
  try{ const alts = typeof alteracoesDoArtigo==='function' ? alteracoesDoArtigo(LEI.norma, n) : []; if(alts.length && ps) corpo.insertAdjacentHTML('afterbegin', `<div class="lei-alt-aviso">🔔 <b>Dispositivo alterado por norma posterior</b> — o texto abaixo pode estar desatualizado. ${alts.map(a=>esc(a.titulo)+(a.status==='confirmada' ? ' (confirmado na base oficial)' : ' (a conferir)')).join(' · ')}</div>`); }catch(_){}
  corpo.scrollTop = 0;
  const centrar = ()=>{ const al = corpo.querySelector('.lei-alvo'); if(al) corpo.scrollTop += al.getBoundingClientRect().top - corpo.getBoundingClientRect().top - 60; };
  centrar(); requestAnimationFrame(centrar);   // de novo no quadro seguinte (a caixa pode ainda estar sendo medida)
  leiApostilaAnexar(n);
}
/* teoria da apostila do mesmo artigo, no fim do pop-up da lei */
function apostilaSecoesDoArtigo(q, norma, n){
  const t = teoriaPaginaDaQuestao(q); if(!t || typeof TEORIA_TEXTO==='undefined') return [];
  const sec = (TEORIA_TEXTO[t.chave] || []).filter(x=> x.norma===norma && x.artigos.includes(+n));
  const m = String(q.r||'').match(/⚖️\s*([^\n]*)/); const linha = m ? m[1].replace(/\*+/g,'') : '';
  const rom = (linha.match(/▸\s*([IVXL]+)\b/)||[])[1]; const par = (linha.match(/§\s*(\d+)/)||[])[1];
  const pontos = x=>{ let p = 0; if(rom && new RegExp('(^|[^A-Za-z])'+rom+'([^A-Za-z]|$)').test(x.titulo)) p += 2; if(par && new RegExp('§\\s*'+par+'(?!\\d)').test(x.titulo)) p += 2; if(!rom && !par && /caput/i.test(x.titulo)) p += 1; return p; };
  sec.sort((a,b)=> pontos(b)-pontos(a));
  const mx = sec.length ? pontos(sec[0]) : 0;
  return mx>0 ? sec.filter(x=> pontos(x)===mx) : sec;   // só o trecho que a questão cita (se houver)
}
/* card inferior "Pegadinha provável": pegadinha da apostila para o artigo (se houver) e a explicação da armadilha da questão; sem referências a páginas de apostila */
async function leiApostilaAnexar(n){
  const q = LEI.q && BY_UID[LEI.q]; if(!q) return;
  const norma = LEI.norma, chave = String(n); const pegs = [];
  if((norma==='CF' || norma==='CTN') && teoriaPaginaDaQuestao(q)){
    try{ await apostilaCarregar(); }catch(_){}
    if(!LEI.aberta || LEI.norma!==norma || String(LEI.n)!==chave) return;
    try{ apostilaSecoesDoArtigo(q, norma, n).forEach(x=>{ if(x.peg) pegs.push(x.peg); }); }catch(_){}
  }
  try{ const a = typeof armEfetiva==='function' ? armEfetiva(q) : null; if(a && a.errado && a.expl){ const t = String(a.expl).replace(/<[^>]+>/g,'').trim(); if(t && !pegs.includes(t)) pegs.push(t); } }catch(_){}
  if(!pegs.length) return;
  const corpo = document.getElementById('lei-corpo'); if(!corpo || corpo.querySelector('.lei-peg-card')) return;
  corpo.insertAdjacentHTML('beforeend', `<div class="lei-peg lei-peg-card"><strong>⚠️ Pegadinha provável.</strong> ${pegs.map(esc).join(' ')}</div>`);
}
async function leiAbrir(ref, uid){
  const [norma, n] = String(ref).split(':'); if(!LEI_FONTES[norma]) return;
  const el = leiEl(); LEI.modo = 'lei'; LEI.q = uid || null; LEI.norma = norma; LEI.n = String(n); el.hidden = false; LEI.aberta = true;
  el.classList.remove('modo-apostila');
  document.getElementById('lei-corpo').textContent = 'Carregando…';
  try{ await leiCarregar(norma); leiDesenhar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; }
}
document.addEventListener('click', (ev)=>{
  const dv = ev.target.closest && ev.target.closest('[data-doutrina]'); if(dv){ doutrinaAbrir(dv.dataset.doutrina, dv.dataset.leiQ); return; }
  const v = ev.target.closest && ev.target.closest('[data-lei-ver]'); if(v){ leiAbrir(v.dataset.leiVer, v.dataset.leiQ); return; }
  const pdf = ev.target.closest && ev.target.closest('[data-lei-pdf]'); if(pdf){ const q = BY_UID[LEI.q]; leiFechar(); if(q) teoriaAbrirMateria(q.materia, +pdf.dataset.leiPdf, 'Apostila'); return; }
  const b = ev.target.closest && ev.target.closest('[data-lei]'); if(!b) return;
  const a = b.dataset.lei;
  if(a==='fechar') leiFechar();
  else if(LEI.modo==='apostila'){ const d = a==='prev' ? -1 : 1; LEI.i = Math.max(0, Math.min(LEI.secs.length-1, LEI.i+d)); apostilaDesenhar(); }
  else if(a==='prev') leiPasso(-1); else if(a==='next') leiPasso(1);
});
document.addEventListener('change', (ev)=>{ if(ev.target && ev.target.id==='lei-n' && LEI.modo==='lei'){ LEI.n = String(ev.target.value).trim().toUpperCase() || '1'; leiPasso(0); } });
document.addEventListener('keydown', (ev)=>{
  if(!LEI.aberta) return;
  if(ev.target && ev.target.tagName==='INPUT'){ ev.stopImmediatePropagation(); return; }
  ev.stopImmediatePropagation();
  if(ev.key==='Escape') leiFechar();
  else if(ev.key==='ArrowLeft' && LEI.modo==='apostila'){ ev.preventDefault(); document.querySelector('[data-lei=prev]').click(); }
  else if(ev.key==='ArrowRight' && LEI.modo==='apostila'){ ev.preventDefault(); document.querySelector('[data-lei=next]').click(); }
}, true);


/* ---- trecho da apostila no mesmo pop-up (js/teoria-dt.js) ---- */
let apostilaPromessa = null;
function apostilaCarregar(){
  if(typeof TEORIA_TEXTO!=='undefined') return Promise.resolve();
  if(apostilaPromessa) return apostilaPromessa;
  apostilaPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/teoria-dt.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ apostilaPromessa = null; falha(new Error('Não foi possível carregar a apostila.')); };
    anexarScriptComTimeout(sc);
  });
  return apostilaPromessa;
}
function apostilaDesenhar(){
  const q = BY_UID[LEI.q]; const x = LEI.secs[LEI.i]; if(!x) return;
  if(x.doutrina){
    document.getElementById('lei-titulo').textContent = `Doutrina · ${x.titulo}`;
    document.getElementById('lei-n').value = `${LEI.i+1}/${LEI.secs.length}`;
    document.getElementById('lei-ext').removeAttribute('href');
    const c = document.getElementById('lei-corpo'); c.classList.remove('lei-com-alvo');
    const alvos = (x.chaves||[]).map(r=>{ try{ return new RegExp(r,'iu'); }catch(_){ return null; } }).filter(Boolean);
    const txtQ = q ? String(q.q||'') + ' ' + (q.alt||[]).map(a=>a.texto).join(' ') : '';
    const ativos = alvos.filter(re=>re.test(txtQ));
    // termos 🔑 da justificativa também marcam as linhas da ficha que tratam do foco da questão
    const kwQ = (q && typeof q.r==='string' ? q.r.split(/\n+/).filter(l=>/^\s*🔑/u.test(l)).join(' ').replace(/^\s*🔑\s*/u,'').replace(/[*=]/g,'').split(/\s*[·|]\s*/).map(k=>k.trim()).filter(k=>k.length>=4) : []);
    const reKw = kwQ.length ? new RegExp(kwQ.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')).join('|'),'iu') : null;
    let ehAlvo = p => ativos.some(re=>re.test(p)) || (reKw && reKw.test(p));
    if(!x.lei.some(ehAlvo) && q){   // nada bateu por 🔑/chaves: destaca a(s) linha(s) mais parecida(s) com a questão
      const tq = doutrinaTermosQ(q); const sc = x.lei.map((p,i)=> i===0 && x.lei.length>1 ? 0 : doutrinaPontos(p, tq)); const mx = Math.max(0, ...sc);
      if(mx>=2){ const lim = Math.max(2, Math.ceil(mx*0.7)); const ok = new Set(); sc.forEach((v,i)=>{ if(v>=lim) ok.add(i); }); ehAlvo = (p,i)=> ok.has(i); }
    }
    if(x.lei.some((p,i)=>ehAlvo(p,i))) c.classList.add('lei-com-alvo');
    const atuAviso = (()=>{ try{ if(!x.atu) return ''; const dias = (Date.now() - new Date(x.atu.d+'T12:00:00').getTime())/864e5; if(!(dias>=0 && dias<=90)) return ''; const [aa,mm,dd] = x.atu.d.split('-'); return `<div class="lei-peg"><strong>⚠️ Atualizado em ${dd}/${mm}/${aa}.</strong> ${esc(x.atu.m||'')}</div>`; }catch(_){ return ''; } })();
    c.innerHTML = atuAviso + x.lei.map((p,i)=>`<p class="${i===0 ? 'lei-art' : 'lei-inc'}${ehAlvo(p,i) ? ' lei-alvo' : ''}">${ehAlvo(p,i) && kwQ.length ? leiDestacarTermos(p, kwQ) : esc(p)}</p>`).join('')
      + (x.peg ? `<div class="lei-peg"><strong>⚠️ Pegadinha provável.</strong> ${esc(x.peg)}</div>` : '')
      + `<p class="lei-nota">${esc(x.doutrina.titulo)}. Síntese própria; fontes: ` + (x.doutrina.fontes||[]).map(f=> f[1] ? `<a href="${esc(f[1])}" target="_blank" rel="noopener">${esc(f[0])}</a>` : esc(f[0])).join(' · ') + `.</p>`;
    try{ if(typeof apedAplicarNoPopup==='function') apedAplicarNoPopup(c, x, ehAlvo); }catch(_){}
    c.scrollTop = 0; const centrar = ()=>{ const al = c.querySelector('.lei-alvo'); if(al) c.scrollTop += al.getBoundingClientRect().top - c.getBoundingClientRect().top - 60; }; centrar(); requestAnimationFrame(centrar); return;
  }
  document.getElementById('lei-titulo').textContent = `Apostila · ${x.titulo}`;
  document.getElementById('lei-n').value = `${LEI.i+1}/${LEI.secs.length}`;
  document.getElementById('lei-ext').removeAttribute('href');
  const corpo = document.getElementById('lei-corpo'); corpo.classList.remove('lei-com-alvo');
  corpo.innerHTML = x.lei.map((p,i)=>`<p class="${i===0 ? 'lei-art' : /^(§|Parágrafo único)/.test(p) ? 'lei-par' : 'lei-inc'}">${esc(p)}</p>`).join('')
    + (x.peg ? `<div class="lei-peg"><strong>⚠️ Pegadinha provável.</strong> ${esc(x.peg)}</div>` : '')
    + `<p class="lei-nota">Apostila de ${esc(q.materia)} · página ${x.pagina}. <button type="button" class="btn-ui lei-pdf" data-lei-pdf="${x.pagina}">Abrir o PDF nesta página</button></p>`;
  corpo.scrollTop = 0;
}


document.addEventListener('click', (ev)=>{
  const t = ev.target.closest && ev.target.closest.bind(ev.target);
  if(!t) return;
  
  if(t('[data-teoria-ler]')){ teoriaAbrirMateria(STATE.materia, 1); return; }
  if(t('[data-teoria-salvar-link]')){ teoriaSalvarLink(STATE.materia, document.getElementById('teoria-url').value, document.getElementById('teoria-nome').value.trim()); return; }
  if(t('[data-teoria-rem-link]')){ teoriaRemoverLink(STATE.materia); return; }
  if(t('[data-teoria-rem-local]')){ teoriaRemoverLocal(STATE.materia); }
});
document.addEventListener('change', (ev)=>{
  if(ev.target && ev.target.id==='teoria-arquivo'){ teoriaEnviarLocal(STATE.materia, Array.from(ev.target.files||[])); ev.target.value=''; }
});
