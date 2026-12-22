/* Apostila em PDF com anotações salvas: grifar, sublinhar, riscar, caneta, texto, formas, notas e carimbos direto sobre o PDF, e organização das páginas (girar, excluir, reordenar) no PDF exportado.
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
const PDFA_ESP = [['Fina', 1.5], ['Média', 2.5], ['Grossa', 4], ['Muito grossa', 6]];
const PDFA_FORMAS = [['rect', '▭ Retângulo'], ['ell', '◯ Elipse'], ['line', '╱ Linha'], ['arrow', '➜ Seta']], PDFA_CARIMBOS = ['★', '?', '✓', '!'];
const PDFA = { url: null, i: -1, doc: null, bytes: null, marks: [], org: null, orgTmp: null, thumbs: {}, refazer: [], ferr: 'hl', corMarca: PDFA_MARCA[0], corTinta: PDFA_TINTA[0], espessura: 2.5, forma: 'rect', carimbo: '★', zoom: 1, W: 800, razao: 1.414, n: 0, vista: null, obs: null, tNuvem: null, tRes: null, nuvemOk: null };

function pdfaScript(src, integ, pronto){
  if(pronto()) return Promise.resolve();
  return new Promise((ok, falha) => { const s = document.createElement('script'); s.src = src; s.integrity = integ; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => falha(new Error('Não foi possível carregar ' + src)); document.head.appendChild(s); });
}
async function pdfaLibs(){ await pdfaScript(PDFA_JS, PDFA_JS_SRI, () => window.pdfjsLib); window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFA_WK; }

/* ---------- guardar / ler as marcas ---------- */
function pdfaChave(){ return 'tcdf-apostila-pdf:' + PDFA.url; }
/* Revisão do PDF (usuário, 22/12/2026): a apostila regerada muda o layout e as marcas salvas (coordenadas relativas por página) ficam fora do lugar. O cadastro da apostila
   (js/apostilas-dados.js) traz "rev" a cada geração; marca salva sem a mesma "rev" é descartada (cópia em tcdf-apostila-pdf-bak:<url>) no aparelho e na nuvem. Sem "rev" no cadastro, nada é descartado. */
function pdfaDescartar(v){ try{ localStorage.setItem('tcdf-apostila-pdf-bak:' + PDFA.url, JSON.stringify(v)); localStorage.removeItem(pdfaChave()); }catch(_){} PDFA.descartou = true; pdfaNuvem('gravar', null); }
function pdfaSalvo(){ try{ const v = JSON.parse(localStorage.getItem(pdfaChave()) || 'null'); if(!v) return null; if(PDFA.rev && v.rev !== PDFA.rev){ pdfaDescartar(v); return null; } return v; }catch(_){ return null; } }
function pdfaLer(){ const v = pdfaSalvo(); return v && Array.isArray(v.marks) ? v.marks : null; }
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
/* modo leitura × edição (usuário, 22/12/2026): a apostila abre só para ler; ✏️ Editar mostra a barra e liga as ferramentas; 💾 Salvar ou ✔ Concluir edição voltam à leitura (o arquivo continua aberto) */
function pdfaModo(edit){
  if(!edit && PDFA.ferr) PDFA.ferrEdit = PDFA.ferr;
  PDFA.edit = !!edit; if(!PDFA.vista) return;
  PDFA.vista.classList.toggle('pdfa-leitura', !edit);
  const bt = PDFA.vista.querySelector('[data-pdfa="editar"]'); if(bt){ bt.textContent = edit ? '✔ Concluir anotações' : '🖍 Anotar'; bt.classList.toggle('on', !!edit); }
  pdfaFerramenta(edit ? (PDFA.ferrEdit || 'ed') : '');
}
function pdfaMsg(t){ const m = document.getElementById('pdfa-msg'); if(m) m.textContent = t; }
function pdfaLerOrg(){ const v = pdfaSalvo(); return v && Array.isArray(v.org) ? v.org : null; }
function pdfaSalvar(agora){
  const json = (PDFA.marks.length || PDFA.org) ? JSON.stringify({ v: 2, rev: PDFA.rev || '', marks: PDFA.marks, org: PDFA.org }) : null;
  try{ if(json) localStorage.setItem(pdfaChave(), json); else localStorage.removeItem(pdfaChave()); }catch(_){ pdfaMsg('Não foi possível salvar neste aparelho.'); return; }
  pdfaMsg(json ? (agora ? 'Salvando na nuvem…' : 'Salvo neste aparelho…') : 'Sem anotações.');
  clearTimeout(PDFA.tNuvem);
  const gravar = async () => { const ok = await pdfaNuvem('gravar', json); pdfaMsg(ok ? 'Salvo no aparelho e na nuvem.' : 'Salvo no aparelho (nuvem indisponível).'); };
  if(agora) gravar(); else PDFA.tNuvem = setTimeout(gravar, 2500);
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
  const p = +el.dataset.p, W = el.clientWidth || PDFA.W, H = el.clientHeight || W * PDFA.razao, hl = el.querySelector('.pdfa-hl'), top = el.querySelector('.pdfa-top');
  hl.replaceChildren(); top.replaceChildren();
  const ms = PDFA.marks.filter(m => m.p === p), vetor = ms.filter(m => m.t === 'p' || m.t === 'f');
  for(const m of ms.filter(m => m.t === 'h' || m.t === 'u' || m.t === 's')) for(const r of m.r){      // grifo (fundo), sublinhado e tachado (linha)
    const d = document.createElement('div'); d.className = 'pdfa-m' + (m.t === 'u' ? ' pdfa-u' : m.t === 's' ? ' pdfa-s' : ''); d.dataset.id = m.id;
    d.style.cssText = `left:${r[0] * 100}%;top:${r[1] * 100}%;width:${r[2] * 100}%;height:${r[3] * 100}%;` + (m.t === 'h' ? `background:${m.c}` : `background:linear-gradient(${m.c},${m.c}) ${m.t === 'u' ? 'bottom' : 'center'}/100% 2px no-repeat`); hl.appendChild(d);
  }
  if(vetor.length){
    const ns = 'http://www.w3.org/2000/svg', sv = document.createElementNS(ns, 'svg'); sv.setAttribute('viewBox', '0 0 1 1'); sv.setAttribute('preserveAspectRatio', 'none'); sv.setAttribute('class', 'pdfa-sv');
    for(const m of vetor){ if(m.t === 'p'){ const pl = document.createElementNS(ns, 'polyline'); pl.setAttribute('points', m.pts.map(q => q[0] + ',' + q[1]).join(' ')); pdfaTraco(pl, m, W); pl.dataset.id = m.id; sv.appendChild(pl); } else pdfaForma(sv, m, W, H, m.id); }
    top.appendChild(sv);
  }
  for(const m of ms.filter(m => m.t === 'x')){
    const d = document.createElement('div'); d.className = 'pdfa-tx'; d.dataset.id = m.id; d.textContent = m.s; d.style.cssText = `left:${m.x * 100}%;top:${m.y * 100}%;color:${m.c};font-size:${Math.max(6, m.z * W)}px`; top.appendChild(d);
  }
  for(const m of ms.filter(m => m.t === 'e')){      // texto editado: cobre a linha original com a cor do fundo e escreve o texto novo por cima
    const d = document.createElement('div'); d.className = 'pdfa-edt'; d.dataset.id = m.id; d.textContent = m.s;
    d.style.cssText = `left:${m.r[0] * 100}%;top:${m.r[1] * 100}%;min-width:${m.r[2] * 100}%;height:${m.r[3] * 100}%;line-height:${m.r[3] * H}px;background:${m.g};color:${m.c};font-size:${Math.max(6, m.z * W)}px;font-family:${m.ff || 'sans-serif'}`; top.appendChild(d);
  }
  for(const m of ms.filter(m => m.t === 'n')){      // nota adesiva
    const d = document.createElement('div'); d.className = 'pdfa-nt'; d.dataset.id = m.id; d.textContent = m.s; d.style.cssText = `left:${m.x * 100}%;top:${m.y * 100}%;width:${m.w * 100}%;background:${m.c};font-size:${Math.max(6, m.z * W)}px`; top.appendChild(d);
  }
  for(const m of ms.filter(m => m.t === 'k')){      // carimbo
    const d = document.createElement('div'); d.className = 'pdfa-tx pdfa-k'; d.dataset.id = m.id; d.textContent = m.s; d.style.cssText = `left:${m.x * 100}%;top:${m.y * 100}%;color:${m.c};font-size:${Math.max(8, m.z * W)}px`; top.appendChild(d);
  }
}
function pdfaTraco(e, m, W){ e.setAttribute('fill', 'none'); e.setAttribute('stroke', m.c); e.setAttribute('stroke-linecap', 'round'); e.setAttribute('stroke-linejoin', 'round'); e.setAttribute('vector-effect', 'non-scaling-stroke'); e.style.strokeWidth = Math.max(1, m.w * W) + 'px'; return e; }
/* pontas da seta (coordenadas relativas): comprimento m.h (relativo à largura) e ângulo medido em pixels, para não deformar com a proporção da página */
function pdfaPontasSeta(m, W, H){ const dx = (m.b[0] - m.a[0]) * W, dy = (m.b[1] - m.a[1]) * H, ang = Math.atan2(dy, dx), L = (m.h || 0.02) * W; return [0.5, -0.5].map(d => [m.b[0] - L * Math.cos(ang + d) / W, m.b[1] - L * Math.sin(ang + d) / H]); }
function pdfaForma(sv, m, W, H, id){
  const ns = 'http://www.w3.org/2000/svg', mk = n => document.createElementNS(ns, n), a = m.a, b = m.b, p = (e, o) => { for(const k in o) e.setAttribute(k, o[k]); pdfaTraco(e, m, W); if(id != null) e.dataset.id = id; sv.appendChild(e); return e; };
  if(m.k === 'rect') p(mk('rect'), { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), width: Math.abs(b[0] - a[0]), height: Math.abs(b[1] - a[1]) });
  else if(m.k === 'ell') p(mk('ellipse'), { cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, rx: Math.abs(b[0] - a[0]) / 2, ry: Math.abs(b[1] - a[1]) / 2 });
  else { p(mk('line'), { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }); if(m.k === 'arrow') for(const q of pdfaPontasSeta(m, W, H)) p(mk('line'), { x1: b[0], y1: b[1], x2: q[0], y2: q[1] }); }
}
function pdfaId(){ return Date.now() * 1000 + Math.floor(Math.random() * 1000); }
function pdfaAdd(m, manterRefazer){ if(!manterRefazer) PDFA.refazer = []; m.id = pdfaId(); PDFA.marks.push(m); pdfaSalvar(); const el = pdfaPaginas()[m.p]; if(el) pdfaMarcas(el); }
function pdfaRemover(id){ const m = PDFA.marks.find(x => String(x.id) === String(id)); if(!m) return; PDFA.marks = PDFA.marks.filter(x => x !== m); pdfaSalvar(); const el = pdfaPaginas()[m.p]; if(el) pdfaMarcas(el); }
function pdfaDesfazer(){ if(!PDFA.marks.length){ pdfaMsg('Nada para desfazer.'); return; } const u = PDFA.marks.reduce((a, b) => (b.id > a.id ? b : a)); PDFA.refazer.push(u); pdfaRemover(u.id); }
function pdfaRefazer(){ const m = PDFA.refazer.pop(); if(!m){ pdfaMsg('Nada para refazer.'); return; } const c = Object.assign({}, m); delete c.id; pdfaAdd(c, true); }
function pdfaPontoNaPagina(el, ev){ const b = el.getBoundingClientRect(); return [Math.min(1, Math.max(0, (ev.clientX - b.left) / b.width)), Math.min(1, Math.max(0, (ev.clientY - b.top) / b.height))]; }

function pdfaGrifar(){
  const tipo = PDFA.ferr === 'ul' ? 'u' : PDFA.ferr === 'sk' ? 's' : 'h', cor = tipo === 'h' ? PDFA.corMarca : PDFA.corTinta;
  const sel = window.getSelection(); if(!sel || sel.isCollapsed || !sel.rangeCount) return false;
  const rg = sel.getRangeAt(0), rects = [...rg.getClientRects()].filter(r => r.width > 1 && r.height > 3);
  let feito = 0;
  for(const el of pdfaPaginas()){
    if(!el._r) continue; const pr = el.getBoundingClientRect();
    const rs = rects.filter(r => { const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2; return cx >= pr.left && cx <= pr.right && cy >= pr.top && cy <= pr.bottom && r.width < pr.width * 0.98 && r.height < 90; });
    if(!rs.length) continue;
    const nr = rs.map(r => [Math.max(0, (r.left - pr.left) / pr.width), Math.max(0, (r.top - pr.top) / pr.height), Math.min(r.width, pr.width) / pr.width, r.height / pr.height].map(x => Math.round(x * 10000) / 10000));
    pdfaAdd({ t: tipo, p: +el.dataset.p, r: nr, c: cor }); feito++;
  }
  if(feito) sel.removeAllRanges(); return !!feito;
}
/* ✎ Editar texto (usuário, 22/12/2026): clicar numa linha do texto abre um campo no mesmo lugar, com o mesmo corpo e a cor do fundo da página; dá para apagar, inserir palavras e espaços.
   A edição é uma marca {t:'e', r:[x,y,l,a] relativos, o: texto original, s: texto novo, z: corpo, g: cor do fundo, c: cor do texto}: o PDF não é refeito, o texto novo cobre o original
   (no PDF anotado o original continua no arquivo, por baixo). Texto igual ao original remove a edição. */
function pdfaCoresDaLinha(el, r){      // cor do fundo (a mais comum na linha) e do texto (o pixel mais escuro), lidas do canvas da página
  const padrao = { g: '#ffffff', c: '#1b2430' }, cv = el.querySelector('.pdfa-cv canvas'); if(!cv) return padrao;
  const w = cv.width, h = cv.height, x0 = Math.max(0, Math.floor(r[0] * w)), y0 = Math.max(0, Math.floor(r[1] * h)), lw = Math.max(1, Math.min(w - x0, Math.floor(r[2] * w))), lh = Math.max(1, Math.min(h - y0, Math.floor(r[3] * h)));
  let d; try{ d = cv.getContext('2d').getImageData(x0, y0, lw, lh).data; }catch(_){ return padrao; }
  const bal = {}; let esc = 1e9, ec = null; const hex = (a, b, c) => '#' + [a, b, c].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  for(let i = 0; i < d.length; i += 4){
    const k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | (d[i + 2] >> 3), b = bal[k] || (bal[k] = [0, 0, 0, 0]); b[0]++; b[1] += d[i]; b[2] += d[i + 1]; b[3] += d[i + 2];
    const lum = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; if(lum < esc){ esc = lum; ec = hex(d[i], d[i + 1], d[i + 2]); }
  }
  const top = Object.values(bal).sort((a, b) => b[0] - a[0])[0]; if(!top) return padrao;
  return { g: hex(top[1] / top[0], top[2] / top[0], top[3] / top[0]), c: ec && esc < 150 ? ec : padrao.c };
}
function pdfaLinhaDe(sp){      // trechos do texto original que formam a mesma linha (negrito, marca e cor vêm em trechos separados), da esquerda para a direita, sem atravessar salto de coluna
  const rs = sp.getBoundingClientRect(), h = rs.height, cy = (rs.top + rs.bottom) / 2, bx = x => x.getBoundingClientRect();
  const lin = [...sp.parentElement.querySelectorAll(':scope > span')].filter(x => { const r = bx(x); return r.width > 0 && x.textContent !== '' && Math.abs((r.top + r.bottom) / 2 - cy) < h * 0.45; }).sort((a, b) => bx(a).left - bx(b).left);
  let i = lin.indexOf(sp), ini = i, fim = i;
  while(ini > 0 && bx(lin[ini]).left - bx(lin[ini - 1]).right <= h * 1.2) ini--;
  while(fim < lin.length - 1 && bx(lin[fim + 1]).left - bx(lin[fim]).right <= h * 1.2) fim++;
  return lin.slice(ini, fim + 1);
}
function pdfaTextoDaLinha(ts){      // junta os trechos; onde há folga visual entre dois trechos sem espaço no texto, acrescenta um espaço
  let t = '', hh = ts[0].getBoundingClientRect().height;
  ts.forEach((x, k) => { if(k){ const gap = x.getBoundingClientRect().left - ts[k - 1].getBoundingClientRect().right; if(gap > hh * 0.15 && !/\s$/.test(t) && !/^\s/.test(x.textContent)) t += ' '; } t += x.textContent; });
  return t;
}
function pdfaEditarLinha(el, alvo){      // alvo: <span> do texto original da página ou <div.pdfa-edt> de uma edição já feita
  const top = el.querySelector('.pdfa-top'), pr = el.getBoundingClientRect(), W = el.clientWidth, H = el.clientHeight;
  const m = alvo.classList.contains('pdfa-edt') ? PDFA.marks.find(x => String(x.id) === alvo.dataset.id) : null; if(alvo.classList.contains('pdfa-edt') && !m) return;
  let r, orig, z, g, c, ff;
  if(m){ ({ r, o: orig, z, g, c, ff } = m); }
  else{
    const ts = pdfaLinhaDe(alvo), bs = ts.map(x => x.getBoundingClientRect()), cs = getComputedStyle(ts[0]), pad = 0.004; orig = pdfaTextoDaLinha(ts); if(!orig.trim()) return;
    const b = { left: Math.min(...bs.map(x => x.left)), top: Math.min(...bs.map(x => x.top)), right: Math.max(...bs.map(x => x.right)), bottom: Math.max(...bs.map(x => x.bottom)) };
    const hr = (b.bottom - b.top) / pr.height;      // folga: a marca amarela e o fundo colorido passam da caixa do texto (mais embaixo, onde ficam as hastes das letras)
    r = [(b.left - pr.left) / pr.width - pad, (b.top - pr.top) / pr.height - 0.12 * hr, (b.right - b.left) / pr.width + 2 * pad, hr * 1.42].map(x => Math.round(Math.max(0, x) * 10000) / 10000);
    z = Math.round(parseFloat(cs.fontSize) / W * 10000) / 10000; ff = cs.fontFamily; ({ g, c } = pdfaCoresDaLinha(el, r));
  }
  const ed = document.createElement('div'); ed.className = 'pdfa-edt pdfa-edt-in'; ed.spellcheck = false; ed.textContent = m ? m.s : orig;
  ed.contentEditable = 'plaintext-only'; if(ed.contentEditable !== 'plaintext-only') ed.contentEditable = 'true';
  ed.style.cssText = `left:${r[0] * 100}%;top:${r[1] * 100}%;min-width:${r[2] * 100}%;height:${r[3] * 100}%;line-height:${r[3] * H}px;background:${g};color:${c};font-size:${Math.max(6, z * W)}px;font-family:${ff || 'sans-serif'}`;
  if(m) alvo.style.visibility = 'hidden';
  top.appendChild(ed); ed.focus(); const rg = document.createRange(); rg.selectNodeContents(ed); rg.collapse(false); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(rg);
  let fim = false;
  const termina = cancelar => {
    if(fim) return; fim = true; const s = (ed.innerText || '').replace(/\n+$/, '').replace(/\n/g, ' '); ed.remove(); if(m) alvo.style.visibility = '';
    if(cancelar) return;
    if(m){ if(s === m.o) pdfaRemover(m.id); else if(s !== m.s){ m.s = s; pdfaSalvar(); pdfaMarcas(el); } }
    else if(s !== orig) pdfaAdd({ t: 'e', p: +el.dataset.p, r, o: orig, s, z, g, c, ff });
  };
  ed.addEventListener('blur', () => termina(false));
  ed.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); termina(false); } else if(e.key === 'Escape'){ e.preventDefault(); termina(true); } e.stopPropagation(); });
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
  const pl = document.createElementNS(ns, 'polyline'); pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', PDFA.corTinta); pl.setAttribute('stroke-linecap', 'round'); pl.setAttribute('stroke-linejoin', 'round'); pl.setAttribute('vector-effect', 'non-scaling-stroke'); pl.style.strokeWidth = PDFA.espessura + 'px'; sv.appendChild(pl); top.appendChild(sv);
  const ponto = e => { pts.push(pdfaPontoNaPagina(el, e)); pl.setAttribute('points', pts.map(q => q[0] + ',' + q[1]).join(' ')); };
  const mv = e => ponto(e), up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); sv.remove(); if(pts.length > 1) pdfaAdd({ t: 'p', p: +el.dataset.p, pts: pts.map(q => [Math.round(q[0] * 10000) / 10000, Math.round(q[1] * 10000) / 10000]), c: PDFA.corTinta, w: PDFA.espessura / W }); };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
}

function pdfaFormaArrastar(el, ev){
  const top = el.querySelector('.pdfa-top'), W = el.clientWidth, H = el.clientHeight, a = pdfaPontoNaPagina(el, ev), ns = 'http://www.w3.org/2000/svg';
  const sv = document.createElementNS(ns, 'svg'); sv.setAttribute('viewBox', '0 0 1 1'); sv.setAttribute('preserveAspectRatio', 'none'); sv.setAttribute('class', 'pdfa-sv pdfa-vivo'); top.appendChild(sv);
  const mk = b => ({ t: 'f', k: PDFA.forma, p: +el.dataset.p, a, b, c: PDFA.corTinta, w: PDFA.espessura / W, h: (PDFA.espessura * 4 + 8) / W });
  let b = a; const mv = e => { b = pdfaPontoNaPagina(el, e); sv.replaceChildren(); pdfaForma(sv, mk(b), W, H, null); };
  const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); sv.remove(); if(Math.abs(b[0] - a[0]) < 0.004 && Math.abs(b[1] - a[1]) < 0.004) return; const m = mk(b); m.a = m.a.map(x => Math.round(x * 10000) / 10000); m.b = m.b.map(x => Math.round(x * 10000) / 10000); pdfaAdd(m); };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
}
function pdfaNota(el, ev){
  const top = el.querySelector('.pdfa-top'), [x, y] = pdfaPontoNaPagina(el, ev), W = el.clientWidth, z = 0.014, w = 0.24;
  const ed = document.createElement('div'); ed.className = 'pdfa-nt pdfa-tx-ed'; ed.contentEditable = 'true'; ed.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;background:${PDFA.corMarca};font-size:${Math.max(6, z * W)}px`;
  top.appendChild(ed); ed.focus();
  let fim = false; const termina = () => { if(fim) return; fim = true; const s = (ed.innerText || '').replace(/\s+$/, ''); ed.remove(); if(s) pdfaAdd({ t: 'n', p: +el.dataset.p, x: Math.round(x * 10000) / 10000, y: Math.round(y * 10000) / 10000, s, c: PDFA.corMarca, w, z }); };
  ed.addEventListener('blur', termina); ed.addEventListener('keydown', e => { if(e.key === 'Escape'){ ed.textContent = ''; termina(); } e.stopPropagation(); });
}
function pdfaCarimbo(el, ev){
  const [x, y] = pdfaPontoNaPagina(el, ev), z = 0.035; pdfaAdd({ t: 'k', p: +el.dataset.p, x: Math.round(Math.max(0, x - z / 2) * 10000) / 10000, y: Math.round(Math.max(0, y - z * (el.clientWidth / el.clientHeight) / 2) * 10000) / 10000, s: PDFA.carimbo, c: PDFA.corTinta, z });
}

/* ---------- barra, zoom, páginas ---------- */
function pdfaFerramenta(f){
  PDFA.ferr = f; if(!PDFA.vista) return; PDFA.vista.dataset.f = f;
  PDFA.vista.querySelectorAll('[data-pdfa-f]').forEach(b => b.classList.toggle('on', b.dataset.pdfaF === f));
  const pal = PDFA.vista.querySelector('.pdfa-pal'); if(pal) pdfaPaleta(pal);
  const gs = PDFA.vista.querySelector('[data-pdfa="grifar"]'); if(gs) gs.hidden = !['hl', 'ul', 'sk'].includes(f);
  const es = PDFA.vista.querySelector('.pdfa-esp-g'); if(es) es.hidden = !['pen', 'sh'].includes(f);
  if(f === 'ed') pdfaMsg('Clique numa linha do texto para editá-la. Enter confirma, Esc cancela.');
}
function pdfaPaleta(pal){
  const f = PDFA.ferr; if(f === 'er' || f === 'ed'){ pal.innerHTML = ''; return; }
  const marca = f === 'hl' || f === 'nt', cores = marca ? PDFA_MARCA : PDFA_TINTA, atual = marca ? PDFA.corMarca : PDFA.corTinta;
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
  const doc = await L.PDFDocument.load(PDFA.bytes), pgs = doc.getPages(), fonte = await doc.embedFont(L.StandardFonts.Helvetica), fonteB = await doc.embedFont(L.StandardFonts.HelveticaBold), cor = h => { const c = pdfaRgb(h); return L.rgb(c[0], c[1], c[2]); };
  const limpa = s => s.replace(/[^\x20-\x7E -ÿ]/g, '?'), redo = L.LineCapStyle.Round;
  for(const m of PDFA.marks){
    const pg = pgs[m.p]; if(!pg) continue; const { width: W, height: H } = pg.getSize();
    if(m.t === 'h') for(const r of m.r) pg.drawRectangle({ x: r[0] * W, y: H - (r[1] + r[3]) * H, width: r[2] * W, height: r[3] * H, color: cor(m.c), opacity: 0.55, blendMode: L.BlendMode.Multiply });
    else if(m.t === 'u' || m.t === 's') for(const r of m.r){ const y = H - (m.t === 'u' ? r[1] + r[3] * 0.94 : r[1] + r[3] * 0.55) * H; pg.drawLine({ start: { x: r[0] * W, y }, end: { x: (r[0] + r[2]) * W, y }, thickness: 1.1, color: cor(m.c) }); }
    else if(m.t === 'p') for(let k = 1; k < m.pts.length; k++) pg.drawLine({ start: { x: m.pts[k - 1][0] * W, y: H - m.pts[k - 1][1] * H }, end: { x: m.pts[k][0] * W, y: H - m.pts[k][1] * H }, thickness: Math.max(0.6, m.w * W), color: cor(m.c), lineCap: redo });
    else if(m.t === 'f'){
      const x1 = m.a[0] * W, y1 = H - m.a[1] * H, x2 = m.b[0] * W, y2 = H - m.b[1] * H, esp = Math.max(0.6, m.w * W), c = cor(m.c);
      if(m.k === 'rect') pg.drawRectangle({ x: Math.min(x1, x2), y: Math.min(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1), borderColor: c, borderWidth: esp });
      else if(m.k === 'ell') pg.drawEllipse({ x: (x1 + x2) / 2, y: (y1 + y2) / 2, xScale: Math.abs(x2 - x1) / 2, yScale: Math.abs(y2 - y1) / 2, borderColor: c, borderWidth: esp });
      else { pg.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness: esp, color: c, lineCap: redo });
        if(m.k === 'arrow'){ const ang = Math.atan2(y2 - y1, x2 - x1), Lh = (m.h || 0.02) * W; for(const d of [0.5, -0.5]) pg.drawLine({ start: { x: x2, y: y2 }, end: { x: x2 - Lh * Math.cos(ang + d), y: y2 - Lh * Math.sin(ang + d) }, thickness: esp, color: c, lineCap: redo }); } }
    }
    else if(m.t === 'x'){ const tam = Math.max(5, m.z * W); m.s.split('\n').forEach((ln, k) => { try{ pg.drawText(ln, { x: m.x * W, y: H - m.y * H - tam * (k + 1), size: tam, font: fonte, color: cor(m.c) }); }catch(_){ pg.drawText(limpa(ln), { x: m.x * W, y: H - m.y * H - tam * (k + 1), size: tam, font: fonte, color: cor(m.c) }); } }); }
    else if(m.t === 'e'){      // texto editado: retângulo na cor do fundo sobre a linha original e o texto novo por cima (o original continua no arquivo, por baixo)
      const tam = Math.max(5, m.z * W), x = m.r[0] * W, yb = H - (m.r[1] + m.r[3]) * H, alt = m.r[3] * H, novo = limpa(m.s || '');
      pg.drawRectangle({ x, y: yb, width: Math.max(m.r[2] * W, fonte.widthOfTextAtSize(novo, tam) + 3), height: alt, color: cor(m.g) });
      if(novo) pg.drawText(novo, { x: x + 1, y: yb + alt * 0.28, size: tam, font: fonte, color: cor(m.c) });
    }
    else if(m.t === 'n'){      // nota adesiva: cartão colorido com o texto quebrado na largura
      const tam = Math.max(5, m.z * W), larg = m.w * W, linhas = [];
      (m.s || '').split('\n').forEach(par => { let atual = ''; par.split(' ').forEach(pal => { const t = atual ? atual + ' ' + pal : pal; if(atual && fonte.widthOfTextAtSize(limpa(t), tam) > larg - 6){ linhas.push(atual); atual = pal; } else atual = t; }); linhas.push(atual); });
      const alt = linhas.length * tam * 1.2 + 6, topo = H - m.y * H;
      pg.drawRectangle({ x: m.x * W, y: topo - alt, width: larg, height: alt, color: cor(m.c), opacity: 0.92, borderColor: cor('#8a7a2a'), borderWidth: 0.5 });
      linhas.forEach((ln, k) => pg.drawText(limpa(ln), { x: m.x * W + 3, y: topo - 3 - tam * 1.2 * (k + 1) + tam * 0.25, size: tam, font: fonte, color: cor('#222222') }));
    }
    else if(m.t === 'k'){      // carimbo: estrela e visto desenhados (a fonte padrão do PDF não tem esses símbolos); ? e ! como texto
      const S = Math.max(8, m.z * W), x = m.x * W, y = H - m.y * H;
      if(m.s === '★'){ const R0 = S / 2, r0 = R0 * 0.42; let d = ''; for(let k = 0; k < 10; k++){ const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r0 : R0; d += (k ? 'L' : 'M') + (R0 + rr * Math.cos(a)).toFixed(2) + ',' + (R0 + rr * Math.sin(a)).toFixed(2) + ' '; } pg.drawSvgPath(d + 'Z', { x, y, color: cor(m.c) }); }
      else if(m.s === '✓'){ pg.drawLine({ start: { x: x + S * 0.1, y: y - S * 0.55 }, end: { x: x + S * 0.38, y: y - S * 0.85 }, thickness: S * 0.12, color: cor(m.c), lineCap: redo }); pg.drawLine({ start: { x: x + S * 0.38, y: y - S * 0.85 }, end: { x: x + S * 0.9, y: y - S * 0.15 }, thickness: S * 0.12, color: cor(m.c), lineCap: redo }); }
      else pg.drawText(limpa(m.s), { x: x + S * 0.2, y: y - S * 0.85, size: S, font: fonteB, color: cor(m.c) });
    }
  }
  if(PDFA.org){      // páginas: girar, excluir e reordenar (só no PDF exportado; as marcas já estão desenhadas nas páginas originais)
    const ativas = PDFA.org.filter(x => !x.d && pgs[x.o]); if(!ativas.length) throw new Error('todas as páginas foram excluídas');
    const out = await L.PDFDocument.create(), copias = await out.copyPages(doc, ativas.map(x => x.o));
    copias.forEach((pg, k) => { if(ativas[k].r) pg.setRotation(L.degrees((pg.getRotation().angle + ativas[k].r) % 360)); out.addPage(pg); });
    return out.save();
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
  const f = (id, t, ti) => `<button type="button" class="pdfa-bt" data-pdfa-f="${id}" title="${ti}">${t}</button>`, b = (id, t, ti) => `<button type="button" class="pdfa-bt" data-pdfa="${id}" title="${ti}">${t}</button>`;
  const selF = `<select id="pdfa-forma" class="pdfa-sel" aria-label="Tipo de forma">${PDFA_FORMAS.map(x => `<option value="${x[0]}">${x[1]}</option>`).join('')}</select>`;
  const selC = `<select id="pdfa-carimbo" class="pdfa-sel" aria-label="Carimbo">${PDFA_CARIMBOS.map(x => `<option>${x}</option>`).join('')}</select>`;
  const esp = `<span class="pdfa-grp pdfa-esp-g" hidden><label for="pdfa-esp" class="pdfa-z">Espessura</label><select id="pdfa-esp" class="pdfa-sel" aria-label="Espessura do traço">${PDFA_ESP.map(x => `<option value="${x[1]}"${x[1] === 2.5 ? ' selected' : ''}>${x[0]}</option>`).join('')}</select></span>`;
  return `<div class="pdfa-bar"><span class="pdfa-grp pdfa-tit">Texto</span><span class="pdfa-grp">${f('ed', '✎ Corrigir linha', 'Clique numa linha do texto do PDF para cobri-la com o texto corrigido (Enter confirma, Esc cancela). Para editar como no Word, use ✏️ Editar texto, no alto da janela')}${f('hl', '🖍 Grifar', 'Selecione o texto para grifar')}${f('ul', '<u>S</u> Sublinhar', 'Selecione o texto para sublinhar')}${f('sk', '<s>R</s> Riscar', 'Selecione o texto para riscar')}${f('tx', '🅣 Texto', 'Clique na página para escrever')}</span>
    <span class="pdfa-grp pdfa-tit">Desenho</span><span class="pdfa-grp">${f('pen', '✏️ Caneta', 'Desenhar à mão livre')}${f('sh', '▭ Forma', 'Arraste na página para desenhar a forma escolhida')}${selF}${f('nt', '📝 Nota', 'Clique na página para escrever uma nota adesiva')}${f('st', '★ Carimbo', 'Clique na página para carimbar')}${selC}${f('er', '🧽 Apagar', 'Clique numa marca para apagar')}</span>
    <span class="pdfa-pal pdfa-grp"></span>${esp}${b('grifar', '🖍 Aplicar à seleção', 'Aplica a ferramenta ao texto selecionado (use no celular)')}
    <span class="pdfa-grp pdfa-tit">Arquivo</span><span class="pdfa-grp">${b('desfazer', '↩ Desfazer', 'Desfazer a última marca (Ctrl+Z)')}${b('refazer', '↪ Refazer', 'Refazer a marca desfeita (Ctrl+Y)')}${b('salvar', '💾 Salvar', 'Salvar agora no aparelho e na nuvem (também salva sozinho a cada marca)')}${b('baixar', '⬇ PDF anotado', 'Baixar o PDF com as marcas e a organização das páginas')}${b('paginas', '📄 Páginas', 'Girar, excluir e reordenar páginas (vale para o PDF baixado)')}</span>
    <span class="pdfa-grp pdfa-dir"><button type="button" class="pdfa-bt pdfa-ed" data-pdfa="editar" title="Anotar sobre o PDF: grifar, sublinhar, caneta, formas, notas, carimbos e corrigir linha">🖍 Anotar</button><button type="button" class="pdfa-bt" data-pdfa="menos" title="Diminuir">−</button><span id="pdfa-zoom" class="pdfa-z">100%</span><button type="button" class="pdfa-bt" data-pdfa="mais" title="Aumentar">+</button>
    <input id="pdfa-pg" class="pdfa-pg-in" type="number" min="1" value="1" aria-label="Página"><span id="pdfa-tot" class="pdfa-z">/ 1</span></span><span id="pdfa-msg" class="pdfa-msg" role="status"></span></div>`;
}
/* ---------- organizar páginas (grade de miniaturas) ---------- */
function pdfaOrgIdentidade(n){ return Array.from({ length: n }, (_, k) => ({ o: k, r: 0, d: false })); }
async function pdfaOrgMiniatura(o, img){
  if(PDFA.thumbs[o]){ img.src = PDFA.thumbs[o]; return; }
  try{ const pg = await PDFA.doc.getPage(o + 1), vp = pg.getViewport({ scale: 0.22 }), cv = document.createElement('canvas'); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height); await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; PDFA.thumbs[o] = cv.toDataURL('image/jpeg', 0.7); img.src = PDFA.thumbs[o]; }catch(_){}
}
function pdfaOrgDesenhar(){
  const g = document.getElementById('pdfa-org-grade'); if(!g || !PDFA.orgTmp) return; const sc = g.scrollTop; g.replaceChildren();
  const ob = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ ob.unobserve(e.target); pdfaOrgMiniatura(+e.target.dataset.o, e.target); } }), { root: g, rootMargin: '300px' });
  PDFA.orgTmp.forEach((x, k) => {
    const c = document.createElement('div'); c.className = 'pdfa-oc' + (x.d ? ' del' : ''); c.dataset.k = k; c.dataset.o = x.o;
    c.innerHTML = `<div class="pdfa-oc-img"><img alt="Página ${x.o + 1}" data-o="${x.o}" style="transform:rotate(${x.r}deg)"></div><div class="pdfa-oc-n">Posição ${k + 1} · pág. ${x.o + 1}${x.r ? ' · ' + x.r + '°' : ''}${x.d ? ' · excluída' : ''}</div>
      <div class="pdfa-oc-bt"><button type="button" data-pdfa-org="esq" title="Girar à esquerda">⟲</button><button type="button" data-pdfa-org="dir" title="Girar à direita">⟳</button><button type="button" data-pdfa-org="del" title="${x.d ? 'Restaurar a página' : 'Excluir a página'}">${x.d ? '↺' : '🗑'}</button><button type="button" data-pdfa-org="ant" title="Mover para trás">◀</button><button type="button" data-pdfa-org="prox" title="Mover para a frente">▶</button><input type="number" min="1" max="${PDFA.orgTmp.length}" value="${k + 1}" data-pdfa-org-pos="1" aria-label="Mover para a posição" title="Mover para a posição"></div>`;
    g.appendChild(c); ob.observe(c.querySelector('img'));
  });
  g.scrollTop = sc;
}
function pdfaOrgAbrir(){
  if(!PDFA.doc || !PDFA.vista) return; if(document.getElementById('pdfa-org')) return;
  PDFA.orgTmp = PDFA.org ? PDFA.org.map(x => Object.assign({}, x)) : pdfaOrgIdentidade(PDFA.n);
  const m = document.createElement('div'); m.className = 'pdfa-org'; m.id = 'pdfa-org';
  m.innerHTML = `<div class="pdfa-org-top"><b>Organizar páginas</b><span class="pdfa-org-aj">Gire, exclua e reordene. A organização vale para o PDF baixado; a leitura aqui continua no PDF original.</span>
    <span class="pdfa-grp pdfa-dir"><button type="button" class="pdfa-bt" data-pdfa-org="salvar">✔ Salvar organização</button><button type="button" class="pdfa-bt" data-pdfa-org="baixar">⬇ Salvar e baixar PDF</button><button type="button" class="pdfa-bt" data-pdfa-org="restaurar">↺ Restaurar original</button><button type="button" class="pdfa-bt" data-pdfa-org="fechar">✕ Fechar</button></span></div><div class="pdfa-org-grade" id="pdfa-org-grade"></div>`;
  PDFA.vista.appendChild(m); pdfaOrgDesenhar();
}
function pdfaOrgFechar(){ const m = document.getElementById('pdfa-org'); if(m) m.remove(); PDFA.orgTmp = null; }
function pdfaOrgGuardar(){
  const t = PDFA.orgTmp; if(!t) return; const ident = t.every((x, k) => x.o === k && !x.r && !x.d);
  PDFA.org = ident ? null : t.map(x => ({ o: x.o, r: x.r, d: x.d })); pdfaSalvar(true);
  pdfaMsg(ident ? 'Organização original (sem alterações).' : 'Organização das páginas salva: ' + t.filter(x => !x.d).length + ' de ' + t.length + ' páginas no PDF baixado.');
}
function pdfaOrgAcao(a, k){
  const t = PDFA.orgTmp; if(!t) return;
  if(a === 'esq' || a === 'dir') t[k].r = ((t[k].r + (a === 'dir' ? 90 : 270)) % 360);
  else if(a === 'del') t[k].d = !t[k].d;
  else if(a === 'ant' && k > 0){ const x = t.splice(k, 1)[0]; t.splice(k - 1, 0, x); }
  else if(a === 'prox' && k < t.length - 1){ const x = t.splice(k, 1)[0]; t.splice(k + 1, 0, x); }
  pdfaOrgDesenhar();
}
async function pdfaAbrir(box, a, i){
  const fr = box.querySelector('.ap-pop-fr'), cx = box.querySelector('.ap-pop-cx'); if(!fr || !cx || !a.url) return;
  try{ await pdfaLibs(); }catch(e){ console.warn(e); return; }      // sem a biblioteca, fica o PDF do navegador
  if(!document.body.contains(box)) return;
  Object.assign(PDFA, { url: a.url, i, doc: null, bytes: null, zoom: 1, ferr: '', n: 0, edit: false, rev: a.rev || '', descartou: false });
  PDFA.marks = pdfaLer() || []; PDFA.org = pdfaLerOrg(); PDFA.refazer = []; PDFA.thumbs = {}; PDFA.orgTmp = null;
  const vista = document.createElement('div'); vista.className = 'pdfa pdfa-leitura'; vista.dataset.f = '';      // abre só para leitura: o botão ✏️ Editar liga a barra de edição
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
  pdfaModo(false); pdfaMsg(PDFA.descartou ? 'As anotações antigas foram removidas porque a apostila foi atualizada.' : PDFA.marks.length ? PDFA.marks.length + ' anotação(ões) carregada(s).' : '');
  let wUlt = ro.clientWidth; try{ new ResizeObserver(() => { if(Math.abs(ro.clientWidth - wUlt) > 12){ wUlt = ro.clientWidth; clearTimeout(PDFA.tRes); PDFA.tRes = setTimeout(() => { if(PDFA.vista && document.body.contains(PDFA.vista)) pdfaZoom(0); }, 150); } }).observe(ro); }catch(_){}      // janela redimensionada ou maximizada: reajusta a largura das páginas
  let raf = 0; ro.addEventListener('scroll', () => { if(raf) return; raf = requestAnimationFrame(() => { raf = 0; const e = document.getElementById('pdfa-pg'); if(e && document.activeElement !== e) e.value = pdfaPaginaAtual(); }); });
  if(!PDFA.marks.length && !PDFA.org) pdfaNuvem('ler').then(v => {      // sem cópia no aparelho: busca na nuvem sem travar a abertura
    if(!v || PDFA.marks.length || PDFA.org || PDFA.url !== a.url) return; try{ const j = JSON.parse(v); if(PDFA.rev && j && j.rev !== PDFA.rev){ pdfaNuvem('gravar', null); return; } if(j && ((Array.isArray(j.marks) && j.marks.length) || Array.isArray(j.org))){ PDFA.marks = Array.isArray(j.marks) ? j.marks : []; PDFA.org = Array.isArray(j.org) ? j.org : null; localStorage.setItem(pdfaChave(), v); pdfaPaginas().forEach(el => { if(el._r) pdfaMarcas(el); }); pdfaMsg('Anotações carregadas da nuvem.'); } }catch(_){}
  });
}

/* ---------- eventos (delegados) ---------- */
document.addEventListener('click', e => {
  const t = e.target; if(!t || !t.closest || !PDFA.vista || !document.body.contains(PDFA.vista)) return;
  const ab = t.closest('[data-ap-abrir]'); if(ab && (PDFA.marks.length || PDFA.org)){ e.preventDefault(); e.stopPropagation(); pdfaAbrirEditado(); return; }
  const bx = t.closest('[data-ap-baixar]'); if(bx && (PDFA.marks.length || PDFA.org)){ e.preventDefault(); e.stopPropagation(); pdfaBaixar(); return; }
  if(!t.closest('.pdfa')) return;
  const og = t.closest('[data-pdfa-org]'); if(og){      // grade de organização das páginas
    const a = og.dataset.pdfaOrg, c = og.closest('.pdfa-oc');
    if(a === 'fechar') pdfaOrgFechar();
    else if(a === 'salvar'){ pdfaOrgGuardar(); pdfaOrgFechar(); }
    else if(a === 'baixar'){ pdfaOrgGuardar(); pdfaOrgFechar(); pdfaBaixar(); }
    else if(a === 'restaurar'){ PDFA.orgTmp = pdfaOrgIdentidade(PDFA.n); pdfaOrgDesenhar(); }
    else if(c) pdfaOrgAcao(a, +c.dataset.k);
    return;
  }
  const f = t.closest('[data-pdfa-f]'); if(f){ pdfaFerramenta(f.dataset.pdfaF); return; }
  const c = t.closest('[data-pdfa-cor]'); if(c){ if(PDFA.ferr === 'hl' || PDFA.ferr === 'nt') PDFA.corMarca = c.dataset.pdfaCor; else PDFA.corTinta = c.dataset.pdfaCor; pdfaPaleta(PDFA.vista.querySelector('.pdfa-pal')); return; }
  const b = t.closest('[data-pdfa]'); if(b){
    const a = b.dataset.pdfa;
    if(a === 'desfazer') pdfaDesfazer(); else if(a === 'refazer') pdfaRefazer(); else if(a === 'mais') pdfaZoom(1); else if(a === 'menos') pdfaZoom(-1);
    else if(a === 'editar') pdfaModo(!PDFA.edit); else if(a === 'salvar'){ pdfaSalvar(true); pdfaModo(false); } else if(a === 'baixar') pdfaBaixar(); else if(a === 'paginas') pdfaOrgAbrir();
    else if(a === 'grifar'){ if(!pdfaGrifar()) pdfaMsg('Selecione um trecho de texto antes.'); }
    return;
  }
  if(PDFA.ferr === 'er'){ const m = t.closest('[data-id]'); if(m) pdfaRemover(m.dataset.id); }
});
document.addEventListener('mouseup', e => { if(PDFA.vista && ['hl', 'ul', 'sk'].includes(PDFA.ferr) && e.target.closest && e.target.closest('.pdfa-rol')) setTimeout(pdfaGrifar, 0); });
document.addEventListener('click', e => {      // ✎ Editar texto: clique numa linha do texto original ou numa edição já feita
  if(!PDFA.vista || PDFA.ferr !== 'ed' || !e.target.closest || e.target.closest('.pdfa-edt-in')) return;
  const sel = window.getSelection(); if(sel && !sel.isCollapsed) return;      // arrastar para selecionar não abre o editor
  const ed = e.target.closest('.pdfa-edt'), sp = ed ? null : e.target.closest('.pdfa-txt > span'); const alvo = ed || sp; if(!alvo || !alvo.closest) return;
  const el = alvo.closest('.pdfa-pg'); if(el) pdfaEditarLinha(el, alvo);
});
document.addEventListener('pointerdown', e => {
  if(!PDFA.vista || !e.target.closest) return; const top = e.target.closest('.pdfa-top'); if(!top) return; const el = top.closest('.pdfa-pg');
  if(e.button !== 0) return;
  if(PDFA.ferr === 'pen'){ e.preventDefault(); pdfaCaneta(el, e); }
  else if(PDFA.ferr === 'sh'){ e.preventDefault(); pdfaFormaArrastar(el, e); }
  else if(PDFA.ferr === 'tx' && !e.target.closest('.pdfa-tx')){ e.preventDefault(); pdfaTexto(el, e); }
  else if(PDFA.ferr === 'nt' && !e.target.closest('.pdfa-nt')){ e.preventDefault(); pdfaNota(el, e); }
  else if(PDFA.ferr === 'st' && !e.target.closest('.pdfa-k')){ e.preventDefault(); pdfaCarimbo(el, e); }
});
document.addEventListener('change', e => {
  const t = e.target; if(!t || !PDFA.vista || !t.isConnected) return;      // campo já tirado da tela (a grade é redesenhada ao mover) pode disparar um 'change' tardio: ignora
  if(t.id === 'pdfa-pg') pdfaIr(+t.value);
  else if(t.id === 'pdfa-forma'){ PDFA.forma = t.value; pdfaFerramenta('sh'); }
  else if(t.id === 'pdfa-carimbo'){ PDFA.carimbo = t.value; pdfaFerramenta('st'); }
  else if(t.id === 'pdfa-esp') PDFA.espessura = +t.value || 2.5;
  else if(t.dataset && t.dataset.pdfaOrgPos){ const c = t.closest('.pdfa-oc'), tmp = PDFA.orgTmp; if(!c || !tmp) return; const k = tmp.findIndex(x => x.o === +c.dataset.o), novo = Math.min(tmp.length, Math.max(1, t.value | 0)) - 1, x = k < 0 ? null : tmp.splice(k, 1)[0]; if(x) tmp.splice(novo, 0, x); pdfaOrgDesenhar(); }      // localiza a página pela numeração original (não pela posição), para que um 'change' repetido não a mova duas vezes
});
document.addEventListener('keydown', e => {      // Ctrl+Z desfaz, Ctrl+Y (ou Ctrl+Shift+Z) refaz — fora de campos de texto
  if(!PDFA.vista || !document.body.contains(PDFA.vista) || !(e.ctrlKey || e.metaKey)) return; const t = e.target;
  if(t && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))) return; const k = (e.key || '').toLowerCase();
  if(k === 'z' && !e.shiftKey){ e.preventDefault(); pdfaDesfazer(); } else if(k === 'y' || (k === 'z' && e.shiftKey)){ e.preventDefault(); pdfaRefazer(); }
});
