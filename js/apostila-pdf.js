/* Apostila em PDF com anotações salvas: grifar, caneta e texto direto sobre o PDF.
   pdf.js (CDN, carregado só no primeiro uso) desenha as páginas; as marcas ficam numa camada por cima, em coordenadas
   relativas à página (0 a 1), e são guardadas no aparelho e na nuvem. "Baixar" gera o PDF com as marcas (pdf-lib). */
const PDFA_JS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const PDFA_JS_SRI = 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e';
const PDFA_WK = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const PDFA_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
const PDFA_LIB_SRI = 'sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI';
const PDFA_MARCA = ['#fff176', '#a5f3a5', '#9ad7ff', '#ffb3c1', '#ffcf99'];
const PDFA_TINTA = ['#d32f2f', '#1565c0', '#111111', '#2e7d32'];
const PDFA_ZOOMS = [0.6, 0.8, 1, 1.25, 1.5, 2, 2.5, 3];
const PDFA = { url: null, i: -1, doc: null, bytes: null, marks: [], ferr: 'hl', corMarca: PDFA_MARCA[0], corTinta: PDFA_TINTA[0], zoom: 1, W: 800, razao: 1.414, n: 0, vista: null, obs: null, tNuvem: null, nuvemOk: null };

function pdfaScript(src, integ, pronto){
  if(pronto()) return Promise.resolve();
  return new Promise((ok, falha) => { const s = document.createElement('script'); s.src = src; s.integrity = integ; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => falha(new Error('Não foi possível carregar ' + src)); document.head.appendChild(s); });
}
async function pdfaLibs(){ await pdfaScript(PDFA_JS, PDFA_JS_SRI, () => window.pdfjsLib); window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFA_WK; }

/* ---------- guardar / ler as marcas ---------- */
function pdfaChave(){ return 'tcdf-apostila-pdf:' + PDFA.url; }
function pdfaLer(){ try{ const v = JSON.parse(localStorage.getItem(pdfaChave()) || 'null'); return v && Array.isArray(v.marks) ? v.marks : null; }catch(_){ return null; } }
async function pdfaNuvem(acao, valor){
  try{
    if(typeof fbDb === 'undefined' || !fbDb || !STATE.syncCode) return null;
    const ref = fbDb.collection('progresso').doc(`${STATE.syncCode}__apostilas`), chave = 'pdf:' + PDFA.url;
    const d = await comLimiteDeTempo(ref.get(), 12000, 'tempo esgotado'); const v = d.exists ? JSON.parse((d.data() || {}).apostilas || '{}') : {};
    if(acao === 'ler') return v[chave] || null;
    if(valor == null) delete v[chave]; else v[chave] = valor;
    await comLimiteDeTempo(ref.set(sanitizarParaFirestore(comDono({ apostilas: JSON.stringify(v), updatedAt: Date.now() }))), 15000, 'tempo esgotado');
    return true;
  }catch(e){ console.warn('Apostila PDF: nuvem indisponível', e); return null; }
}
function pdfaMsg(t){ const m = document.getElementById('pdfa-msg'); if(m) m.textContent = t; }
function pdfaSalvar(){
  const json = PDFA.marks.length ? JSON.stringify({ v: 1, marks: PDFA.marks }) : null;
  try{ if(json) localStorage.setItem(pdfaChave(), json); else localStorage.removeItem(pdfaChave()); }catch(_){ pdfaMsg('Não foi possível salvar neste aparelho.'); return; }
  pdfaMsg(PDFA.marks.length ? 'Salvo neste aparelho…' : 'Sem anotações.');
  clearTimeout(PDFA.tNuvem);
  PDFA.tNuvem = setTimeout(async () => { const ok = await pdfaNuvem('gravar', json); pdfaMsg(ok ? 'Salvo no aparelho e na nuvem.' : 'Salvo no aparelho (nuvem indisponível).'); }, 2500);
}

/* ---------- desenho das páginas ---------- */
function pdfaPaginas(){ return PDFA.vista ? [...PDFA.vista.querySelectorAll('.pdfa-pg')] : []; }
function pdfaTamanho(el){ el.style.width = PDFA.W + 'px'; el.style.height = Math.round(PDFA.W * PDFA.razao) + 'px'; }
async function pdfaPagina(el){
  if(el._r || !PDFA.doc) return; el._r = true; const tk = el._tk = (el._tk || 0) + 1; const n = +el.dataset.p + 1;
  try{
    const pg = await PDFA.doc.getPage(n); if(el._tk !== tk) return;
    const v1 = pg.getViewport({ scale: 1 }), esc = PDFA.W / v1.width, vp = pg.getViewport({ scale: esc });
    el.style.width = Math.round(vp.width) + 'px'; el.style.height = Math.round(vp.height) + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, 2), cv = document.createElement('canvas');
    cv.width = Math.floor(vp.width * dpr); cv.height = Math.floor(vp.height * dpr); cv.style.width = '100%'; cv.style.height = '100%';
    el._task = pg.render({ canvasContext: cv.getContext('2d'), viewport: pg.getViewport({ scale: esc * dpr }) });
    await el._task.promise; if(el._tk !== tk) return;
    el.querySelector('.pdfa-cv').replaceChildren(cv);
    const tl = el.querySelector('.pdfa-txt'); tl.replaceChildren(); tl.style.setProperty('--scale-factor', vp.scale); tl.style.width = Math.round(vp.width) + 'px'; tl.style.height = Math.round(vp.height) + 'px';
    const tc = await pg.getTextContent(); if(el._tk !== tk) return;
    window.pdfjsLib.renderTextLayer({ textContentSource: tc, container: tl, viewport: vp, textDivs: [] });
    pdfaMarcas(el);
  }catch(e){ if(!(e && e.name === 'RenderingCancelledException')) console.warn('Apostila PDF: página', n, e); el._r = false; }
}
function pdfaLiberar(el){
  if(!el._r) return; el._r = false; el._tk = (el._tk || 0) + 1;
  try{ if(el._task) el._task.cancel(); }catch(_){}
  el.querySelector('.pdfa-cv').replaceChildren(); el.querySelector('.pdfa-txt').replaceChildren();
}
function pdfaVisiveis(){
  const ro = PDFA.vista.querySelector('.pdfa-rol'); if(!ro) return; const r = ro.getBoundingClientRect();
  for(const el of pdfaPaginas()){ const b = el.getBoundingClientRect(); if(b.bottom > r.top - 800 && b.top < r.bottom + 800) pdfaPagina(el); }
}

/* ---------- marcas por cima da página ---------- */
function pdfaMarcas(el){
  const p = +el.dataset.p, W = el.clientWidth || PDFA.W, hl = el.querySelector('.pdfa-hl'), top = el.querySelector('.pdfa-top');
  hl.replaceChildren(); top.replaceChildren();
  const ms = PDFA.marks.filter(m => m.p === p), pens = ms.filter(m => m.t === 'p');
  for(const m of ms.filter(m => m.t === 'h')) for(const r of m.r){
    const d = document.createElement('div'); d.className = 'pdfa-m'; d.dataset.id = m.id; d.style.cssText = `left:${r[0] * 100}%;top:${r[1] * 100}%;width:${r[2] * 100}%;height:${r[3] * 100}%;background:${m.c}`; hl.appendChild(d);
  }
  if(pens.length){
    const ns = 'http://www.w3.org/2000/svg', sv = document.createElementNS(ns, 'svg'); sv.setAttribute('viewBox', '0 0 1 1'); sv.setAttribute('preserveAspectRatio', 'none'); sv.setAttribute('class', 'pdfa-sv');
    for(const m of pens){ const pl = document.createElementNS(ns, 'polyline'); pl.setAttribute('points', m.pts.map(q => q[0] + ',' + q[1]).join(' ')); pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', m.c); pl.setAttribute('stroke-linecap', 'round'); pl.setAttribute('stroke-linejoin', 'round'); pl.style.strokeWidth = Math.max(1, m.w * W) + 'px'; pl.setAttribute('vector-effect', 'non-scaling-stroke'); pl.dataset.id = m.id; sv.appendChild(pl); }
    top.appendChild(sv);
  }
  for(const m of ms.filter(m => m.t === 'x')){
    const d = document.createElement('div'); d.className = 'pdfa-tx'; d.dataset.id = m.id; d.textContent = m.s; d.style.cssText = `left:${m.x * 100}%;top:${m.y * 100}%;color:${m.c};font-size:${Math.max(6, m.z * W)}px`; top.appendChild(d);
  }
}
function pdfaId(){ return Date.now() * 1000 + Math.floor(Math.random() * 1000); }
function pdfaAdd(m){ m.id = pdfaId(); PDFA.marks.push(m); pdfaSalvar(); const el = pdfaPaginas()[m.p]; if(el) pdfaMarcas(el); }
function pdfaRemover(id){ const m = PDFA.marks.find(x => String(x.id) === String(id)); if(!m) return; PDFA.marks = PDFA.marks.filter(x => x !== m); pdfaSalvar(); const el = pdfaPaginas()[m.p]; if(el) pdfaMarcas(el); }
function pdfaDesfazer(){ if(!PDFA.marks.length){ pdfaMsg('Nada para desfazer.'); return; } const u = PDFA.marks.reduce((a, b) => (b.id > a.id ? b : a)); pdfaRemover(u.id); }
function pdfaPontoNaPagina(el, ev){ const b = el.getBoundingClientRect(); return [Math.min(1, Math.max(0, (ev.clientX - b.left) / b.width)), Math.min(1, Math.max(0, (ev.clientY - b.top) / b.height))]; }

function pdfaGrifar(){
  const sel = window.getSelection(); if(!sel || sel.isCollapsed || !sel.rangeCount) return false;
  const rg = sel.getRangeAt(0), rects = [...rg.getClientRects()].filter(r => r.width > 1 && r.height > 3);
  let feito = 0;
  for(const el of pdfaPaginas()){
    if(!el._r) continue; const pr = el.getBoundingClientRect();
    const rs = rects.filter(r => { const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2; return cx >= pr.left && cx <= pr.right && cy >= pr.top && cy <= pr.bottom && r.width < pr.width * 0.98 && r.height < 90; });
    if(!rs.length) continue;
    const nr = rs.map(r => [Math.max(0, (r.left - pr.left) / pr.width), Math.max(0, (r.top - pr.top) / pr.height), Math.min(r.width, pr.width) / pr.width, r.height / pr.height].map(x => Math.round(x * 10000) / 10000));
    pdfaAdd({ t: 'h', p: +el.dataset.p, r: nr, c: PDFA.corMarca }); feito++;
  }
  if(feito) sel.removeAllRanges(); return !!feito;
}
function pdfaTexto(el, ev){
  const top = el.querySelector('.pdfa-top'), [x, y] = pdfaPontoNaPagina(el, ev), W = el.clientWidth;
  const z = 0.016, ed = document.createElement('div'); ed.className = 'pdfa-tx pdfa-tx-ed'; ed.contentEditable = 'true'; ed.style.cssText = `left:${x * 100}%;top:${y * 100}%;color:${PDFA.corTinta};font-size:${Math.max(6, z * W)}px`;
  top.appendChild(ed); ed.focus();
  let fim = false; const termina = () => { if(fim) return; fim = true; const s = (ed.innerText || '').replace(/\s+$/, ''); ed.remove(); if(s) pdfaAdd({ t: 'x', p: +el.dataset.p, x: Math.round(x * 10000) / 10000, y: Math.round(y * 10000) / 10000, s, c: PDFA.corTinta, z }); };
  ed.addEventListener('blur', termina); ed.addEventListener('keydown', e => { if(e.key === 'Escape'){ ed.textContent = ''; termina(); } e.stopPropagation(); });
}
function pdfaCaneta(el, ev){
  const top = el.querySelector('.pdfa-top'), W = el.clientWidth, pts = [pdfaPontoNaPagina(el, ev)], ns = 'http://www.w3.org/2000/svg';
  const sv = document.createElementNS(ns, 'svg'); sv.setAttribute('viewBox', '0 0 1 1'); sv.setAttribute('preserveAspectRatio', 'none'); sv.setAttribute('class', 'pdfa-sv pdfa-vivo');
  const pl = document.createElementNS(ns, 'polyline'); pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', PDFA.corTinta); pl.setAttribute('stroke-linecap', 'round'); pl.setAttribute('stroke-linejoin', 'round'); pl.setAttribute('vector-effect', 'non-scaling-stroke'); pl.style.strokeWidth = '2.5px'; sv.appendChild(pl); top.appendChild(sv);
  const ponto = e => { pts.push(pdfaPontoNaPagina(el, e)); pl.setAttribute('points', pts.map(q => q[0] + ',' + q[1]).join(' ')); };
  const mv = e => ponto(e), up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); sv.remove(); if(pts.length > 1) pdfaAdd({ t: 'p', p: +el.dataset.p, pts: pts.map(q => [Math.round(q[0] * 10000) / 10000, Math.round(q[1] * 10000) / 10000]), c: PDFA.corTinta, w: 2.5 / W }); };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
}

/* ---------- barra, zoom, páginas ---------- */
function pdfaFerramenta(f){
  PDFA.ferr = f; if(!PDFA.vista) return; PDFA.vista.dataset.f = f;
  PDFA.vista.querySelectorAll('[data-pdfa-f]').forEach(b => b.classList.toggle('on', b.dataset.pdfaF === f));
  const pal = PDFA.vista.querySelector('.pdfa-pal'); if(pal) pdfaPaleta(pal);
  const gs = PDFA.vista.querySelector('[data-pdfa="grifar"]'); if(gs) gs.hidden = f !== 'hl';
}
function pdfaPaleta(pal){
  const f = PDFA.ferr; if(f === 'er'){ pal.innerHTML = ''; return; }
  const cores = f === 'hl' ? PDFA_MARCA : PDFA_TINTA, atual = f === 'hl' ? PDFA.corMarca : PDFA.corTinta;
  pal.innerHTML = cores.map(c => `<button type="button" class="pdfa-cor${c === atual ? ' on' : ''}" data-pdfa-cor="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('');
}
function pdfaZoom(passo){
  const idx = PDFA_ZOOMS.indexOf(PDFA.zoom), i = Math.min(PDFA_ZOOMS.length - 1, Math.max(0, (idx < 0 ? 2 : idx) + passo)); PDFA.zoom = PDFA_ZOOMS[i];
  const ro = PDFA.vista.querySelector('.pdfa-rol'), frac = ro.scrollHeight ? ro.scrollTop / ro.scrollHeight : 0;
  PDFA.W = Math.round(Math.min(Math.max(ro.clientWidth - 24, 260), 1100) * PDFA.zoom);
  for(const el of pdfaPaginas()){ pdfaLiberar(el); pdfaTamanho(el); }
  ro.scrollTop = frac * ro.scrollHeight;
  const z = document.getElementById('pdfa-zoom'); if(z) z.textContent = Math.round(PDFA.zoom * 100) + '%';
  pdfaVisiveis();
}
function pdfaPaginaAtual(){
  const ro = PDFA.vista && PDFA.vista.querySelector('.pdfa-rol'); if(!ro) return 1; const ps = pdfaPaginas(); let a = 0, b = ps.length - 1; const alvo = ro.scrollTop + ro.clientHeight / 3;
  while(a < b){ const m = (a + b + 1) >> 1; if(ps[m].offsetTop - ps[0].offsetTop <= alvo) a = m; else b = m - 1; } return a + 1;
}
function pdfaIr(n){ const ps = pdfaPaginas(), ro = PDFA.vista.querySelector('.pdfa-rol'); n = Math.min(ps.length, Math.max(1, n | 0)); ro.scrollTop = ps[n - 1].offsetTop - ps[0].offsetTop; pdfaVisiveis(); }

/* ---------- PDF com as marcas (abrir / baixar) ---------- */
function pdfaRgb(h){ const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
async function pdfaExportar(){
  await pdfaScript(PDFA_LIB, PDFA_LIB_SRI, () => window.PDFLib);
  const L = window.PDFLib; if(!PDFA.bytes){ const r = await fetch(PDFA.url, { cache: 'no-cache' }); if(!r.ok) throw new Error('PDF não encontrado'); PDFA.bytes = await r.arrayBuffer(); }
  const doc = await L.PDFDocument.load(PDFA.bytes), pgs = doc.getPages(), fonte = await doc.embedFont(L.StandardFonts.Helvetica), cor = h => { const c = pdfaRgb(h); return L.rgb(c[0], c[1], c[2]); };
  const limpa = s => s.replace(/[^\x20-\x7E -ÿ]/g, '?');
  for(const m of PDFA.marks){
    const pg = pgs[m.p]; if(!pg) continue; const { width: W, height: H } = pg.getSize();
    if(m.t === 'h') for(const r of m.r) pg.drawRectangle({ x: r[0] * W, y: H - (r[1] + r[3]) * H, width: r[2] * W, height: r[3] * H, color: cor(m.c), opacity: 0.55, blendMode: L.BlendMode.Multiply });
    else if(m.t === 'p') for(let k = 1; k < m.pts.length; k++) pg.drawLine({ start: { x: m.pts[k - 1][0] * W, y: H - m.pts[k - 1][1] * H }, end: { x: m.pts[k][0] * W, y: H - m.pts[k][1] * H }, thickness: Math.max(0.6, m.w * W), color: cor(m.c), lineCap: L.LineCapStyle.Round });
    else if(m.t === 'x'){ const tam = Math.max(5, m.z * W); m.s.split('\n').forEach((ln, k) => { try{ pg.drawText(ln, { x: m.x * W, y: H - m.y * H - tam * (k + 1), size: tam, font: fonte, color: cor(m.c) }); }catch(_){ pg.drawText(limpa(ln), { x: m.x * W, y: H - m.y * H - tam * (k + 1), size: tam, font: fonte, color: cor(m.c) }); } }); }
  }
  return doc.save();
}
function pdfaNome(){ const a = (typeof APOSTILAS !== 'undefined' && APOSTILAS[PDFA.i]) || {}; return ((a.t || 'apostila').replace(/[^\wÀ-ÿ\- ]+/g, '').trim().replace(/\s+/g, '_').slice(0, 80) || 'apostila') + '_anotada.pdf'; }
async function pdfaBaixar(){
  pdfaMsg('Gerando o PDF com as anotações…');
  try{ const bytes = await pdfaExportar(), url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })), a = document.createElement('a'); a.href = url; a.download = pdfaNome(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); pdfaMsg('PDF com anotações baixado.'); }
  catch(e){ console.warn(e); pdfaMsg('Não foi possível gerar o PDF com as anotações.'); }
}
async function pdfaAbrirEditado(){
  const w = window.open('', '_blank'); if(!w){ alert('Libere as janelas pop-up para abrir.'); return; }
  pdfaMsg('Gerando o PDF com as anotações…');
  try{ const bytes = await pdfaExportar(); w.location.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })); pdfaMsg('Aberto em outra aba.'); }
  catch(e){ console.warn(e); w.close(); pdfaMsg('Não foi possível gerar o PDF com as anotações.'); }
}

/* ---------- abertura da janela ---------- */
function pdfaBarraHtml(){
  const f = (id, t, ti) => `<button type="button" class="pdfa-bt" data-pdfa-f="${id}" title="${ti}">${t}</button>`;
  return `<div class="pdfa-bar"><span class="pdfa-grp">${f('hl', '🖍 Grifar', 'Selecione o texto para grifar')}${f('pen', '✏️ Caneta', 'Desenhar à mão livre')}${f('tx', '🅣 Texto', 'Clique na página para escrever')}${f('er', '🧽 Apagar', 'Clique numa marca para apagar')}</span>
    <span class="pdfa-pal pdfa-grp"></span><button type="button" class="pdfa-bt" data-pdfa="grifar" title="Grifar o texto selecionado (use no celular)">🖍 Grifar seleção</button>
    <button type="button" class="pdfa-bt" data-pdfa="desfazer" title="Desfazer a última marca">↩ Desfazer</button>
    <span class="pdfa-grp pdfa-dir"><button type="button" class="pdfa-bt" data-pdfa="menos" title="Diminuir">−</button><span id="pdfa-zoom" class="pdfa-z">100%</span><button type="button" class="pdfa-bt" data-pdfa="mais" title="Aumentar">+</button>
    <input id="pdfa-pg" class="pdfa-pg-in" type="number" min="1" value="1" aria-label="Página"><span id="pdfa-tot" class="pdfa-z">/ 1</span></span><span id="pdfa-msg" class="pdfa-msg" role="status"></span></div>`;
}
async function pdfaAbrir(box, a, i){
  const fr = box.querySelector('.ap-pop-fr'), cx = box.querySelector('.ap-pop-cx'); if(!fr || !cx || !a.url) return;
  try{ await pdfaLibs(); }catch(e){ console.warn(e); return; }      // sem a biblioteca, fica o PDF do navegador
  if(!document.body.contains(box)) return;
  Object.assign(PDFA, { url: a.url, i, doc: null, bytes: null, zoom: 1, ferr: 'hl', n: 0 });
  PDFA.marks = pdfaLer() || [];
  const vista = document.createElement('div'); vista.className = 'pdfa'; vista.dataset.f = 'hl';
  vista.innerHTML = pdfaBarraHtml() + '<div class="pdfa-rol"><div class="pdfa-fl"></div></div>';
  fr.replaceWith(vista); PDFA.vista = vista; cx.classList.add('pdfa-on'); const aj = cx.querySelector('.ap-pop-ajuda'); if(aj) aj.style.display = 'none';
  pdfaMsg('Carregando a apostila…');
  let doc; try{ doc = await window.pdfjsLib.getDocument({ url: a.url }).promise; }catch(e){ console.warn('Apostila PDF', e); vista.replaceWith(fr); cx.classList.remove('pdfa-on'); if(aj) aj.style.display = ''; PDFA.vista = null; return; }
  if(!document.body.contains(vista)) return;
  PDFA.doc = doc; PDFA.n = doc.numPages; const p1 = await doc.getPage(1), v1 = p1.getViewport({ scale: 1 }); PDFA.razao = v1.height / v1.width;
  const ro = vista.querySelector('.pdfa-rol'), fl = vista.querySelector('.pdfa-fl');
  PDFA.W = Math.round(Math.min(Math.max(ro.clientWidth - 24, 260), 1100));
  for(let k = 0; k < PDFA.n; k++){ const el = document.createElement('div'); el.className = 'pdfa-pg'; el.dataset.p = k; el.innerHTML = '<div class="pdfa-cv"></div><div class="pdfa-hl"></div><div class="pdfa-txt textLayer"></div><div class="pdfa-top"></div>'; pdfaTamanho(el); fl.appendChild(el); }
  PDFA.obs = new IntersectionObserver(es => { for(const e of es){ if(e.isIntersecting) pdfaPagina(e.target); else pdfaLiberar(e.target); } }, { root: ro, rootMargin: '800px 0px' });
  pdfaPaginas().forEach(el => PDFA.obs.observe(el));
  document.getElementById('pdfa-tot').textContent = '/ ' + PDFA.n; document.getElementById('pdfa-pg').max = PDFA.n;
  pdfaFerramenta('hl'); pdfaMsg(PDFA.marks.length ? PDFA.marks.length + ' anotação(ões) carregada(s).' : '');
  let raf = 0; ro.addEventListener('scroll', () => { if(raf) return; raf = requestAnimationFrame(() => { raf = 0; const e = document.getElementById('pdfa-pg'); if(e && document.activeElement !== e) e.value = pdfaPaginaAtual(); }); });
  if(!PDFA.marks.length) pdfaNuvem('ler').then(v => {      // sem cópia no aparelho: busca na nuvem sem travar a abertura
    if(!v || PDFA.marks.length || PDFA.url !== a.url) return; try{ const j = JSON.parse(v); if(j && Array.isArray(j.marks) && j.marks.length){ PDFA.marks = j.marks; localStorage.setItem(pdfaChave(), v); pdfaPaginas().forEach(el => { if(el._r) pdfaMarcas(el); }); pdfaMsg('Anotações carregadas da nuvem.'); } }catch(_){}
  });
}

/* ---------- eventos (delegados) ---------- */
document.addEventListener('click', e => {
  const t = e.target; if(!t || !t.closest || !PDFA.vista || !document.body.contains(PDFA.vista)) return;
  const ab = t.closest('[data-ap-abrir]'); if(ab && PDFA.marks.length){ e.preventDefault(); e.stopPropagation(); pdfaAbrirEditado(); return; }
  const bx = t.closest('[data-ap-baixar]'); if(bx && PDFA.marks.length){ e.preventDefault(); e.stopPropagation(); pdfaBaixar(); return; }
  if(!t.closest('.pdfa')) return;
  const f = t.closest('[data-pdfa-f]'); if(f){ pdfaFerramenta(f.dataset.pdfaF); return; }
  const c = t.closest('[data-pdfa-cor]'); if(c){ if(PDFA.ferr === 'hl') PDFA.corMarca = c.dataset.pdfaCor; else PDFA.corTinta = c.dataset.pdfaCor; pdfaPaleta(PDFA.vista.querySelector('.pdfa-pal')); return; }
  const b = t.closest('[data-pdfa]'); if(b){ const a = b.dataset.pdfa; if(a === 'desfazer') pdfaDesfazer(); else if(a === 'mais') pdfaZoom(1); else if(a === 'menos') pdfaZoom(-1); else if(a === 'grifar'){ if(!pdfaGrifar()) pdfaMsg('Selecione um trecho de texto antes.'); } return; }
  if(PDFA.ferr === 'er'){ const m = t.closest('[data-id]'); if(m) pdfaRemover(m.dataset.id); }
});
document.addEventListener('mouseup', e => { if(PDFA.vista && PDFA.ferr === 'hl' && e.target.closest && e.target.closest('.pdfa-rol')) setTimeout(pdfaGrifar, 0); });
document.addEventListener('pointerdown', e => {
  if(!PDFA.vista || !e.target.closest) return; const top = e.target.closest('.pdfa-top'); if(!top) return; const el = top.closest('.pdfa-pg');
  if(PDFA.ferr === 'pen' && e.button === 0){ e.preventDefault(); pdfaCaneta(el, e); }
  else if(PDFA.ferr === 'tx' && e.button === 0 && !e.target.closest('.pdfa-tx')){ e.preventDefault(); pdfaTexto(el, e); }
});
document.addEventListener('change', e => { if(e.target && e.target.id === 'pdfa-pg' && PDFA.vista) pdfaIr(+e.target.value); });
