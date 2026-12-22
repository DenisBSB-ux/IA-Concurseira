/* Editor de texto das apostilas, tipo Word (usuário, 22/12/2026): o conteúdo da apostila em HTML editável, no mesmo visual do PDF, com cursor livre (apagar, inserir, quebrar linha; o texto se reorganiza).
   A janela do PDF (js/apostila-pdf.js) abre no PDF; "✏️ Editar texto" troca para este editor e "📕 PDF original" volta.
   Usa o .md que acompanha cada PDF (apostilas/<slug>/*.md). Alterações: aparelho (localStorage) + nuvem
   (progresso/{código}__apostilas, só do dono). "Restaurar original" volta ao .md do site. */
const APED = { chave: null, original: '', url: '' };

function apedEsc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function apedSlug(t){ return String(t).toLowerCase().trim().replace(/[^\p{L}\p{N}_\s-]/gu, '').replace(/\s+/g, '-'); }      // mesmo critério dos links do sumário (.md)
function apedInline(s){
  return apedEsc(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => /^(#|\.\.\/\.\.\/index\.html\?|https?:)/.test(u) ? `<a href="${u}" data-aped-a="1">${t}</a>` : m).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/~~(.+?)~~/g, '<s>$1</s>').replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<i>$2</i>');
}
/* Markdown simples (títulos, listas, tabelas, citações, parágrafos) → HTML */
function apedMdParaHtml(md){
  const L = String(md).replace(/\r/g, '').split('\n'); const out = []; let i = 0;
  while(i < L.length){
    const l = L[i];
    if(!l.trim()){ i++; continue; }
    let m = l.match(/^(#{1,4})\s+(.*)$/);
    if(m){ out.push(`<h${m[1].length} id="${apedSlug(m[2].replace(/\*\*|==|~~/g, ''))}">${apedInline(m[2])}</h${m[1].length}>`); i++; continue; }
    if(/^\s*\|/.test(l)){
      const lin = []; while(i < L.length && /^\s*\|/.test(L[i])){ lin.push(L[i]); i++; }
      const cel = r => r.trim().replace(/^\||\|$/g, '').split('|').map(x => x.trim());
      const cab = cel(lin[0]); const corpo = lin.slice(2).map(cel);
      out.push(`<table><thead><tr>${cab.map(c => `<th>${apedInline(c)}</th>`).join('')}</tr></thead><tbody>${corpo.map(r => `<tr>${r.map(c => `<td>${apedInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      continue;
    }
    if(/^(🔴|🟡|🟢|⚪)\s\d?º?\s?[^:]*:/.test(l) && /(🟡|⚪)/.test(l)){      // legenda dos níveis de cobrança: tabela de 4 faixas coloridas (como no PDF)
      const cel = []; l.replace(/(🔴|🟡|🟢|⚪)\s*([^:]+):\s*(.*?)(?=\s·\s(?:🔴|🟡|🟢|⚪)|$)/g, (_, e, t, v) => { cel.push([e, t.trim(), v.replace(/\s*\(.*$/, '').trim()]); return ''; });
      if(cel.length >= 3){ const k = { '🔴': 1, '🟡': 2, '🟢': 3, '⚪': 4 }; out.push(`<table class="aped-leg"><thead><tr>${cel.map(c => `<th class="aped-n${k[c[0]]}">${apedInline(c[1])}</th>`).join('')}</tr></thead><tbody><tr>${cel.map(c => `<td class="aped-n${k[c[0]]}">${apedInline(c[2])}</td>`).join('')}</tr></tbody></table>`); i++; continue; }
    }
    if(/^\s*[-*]\s+/.test(l)){
      const bloco = []; let j = i; while(j < L.length && /^\s*[-*]\s+/.test(L[j])){ bloco.push(L[j]); j++; }
      if(bloco.some(x => /^\s+[-*]\s+(🔴|🟡|🟢|⚪)\s/.test(x))){      // sumário: capítulos em azul e uma linha colorida por assunto, com a faixa lateral do nível
        const k = { '🔴': 1, '🟡': 2, '🟢': 3, '⚪': 4 };
        out.push('<div class="aped-sum">' + bloco.map(x => { const t = x.replace(/^\s*[-*]\s+/, ''); const e = Array.from(t)[0]; return k[e] && /^\s+/.test(x) ? `<div class="aped-lin aped-n${k[e]}">${apedInline(t.slice(e.length).trim().replace(/·\s*(\d+)\s*·\s*▲(\d+)/, '· $1 questões · ▲$2'))}</div>` : `<div class="aped-capit">${apedInline(t)}</div>`; }).join('') + '</div>'); i = j; continue;
      }
      const it = []; while(i < L.length && /^\s*[-*]\s+/.test(L[i])){ it.push(L[i].replace(/^\s*[-*]\s+/, '')); i++; }
      const ck = it.length && it.every(x => /^\[[ xX]\]\s/.test(x));      // checklist de fixação: caixas como no PDF
      out.push(`<ul${ck ? ' class="aped-ck"' : ''}>${it.map(x => `<li>${ck ? '<span class="aped-cx">☐</span> ' + apedInline(x.replace(/^\[[ xX]\]\s/, '')) : apedInline(x)}</li>`).join('')}</ul>`); continue;
    }
    if(/^>\s?/.test(l)){
      const q = []; while(i < L.length && /^>\s?/.test(L[i])){ q.push(L[i].replace(/^>\s?/, '')); i++; }
      const qt = q.join(' '), cl = /^\*\*Pegadinha/i.test(qt) ? 'peg' : (/^\*\*Como já foi cobrado/i.test(qt) ? 'cob' : (/^Macete/i.test(qt) ? 'mac' : ''));
      out.push(`<blockquote${cl ? ' class="aped-' + cl + '"' : ''}>${apedInline(qt)}</blockquote>`); continue;
    }
    const p = []; while(i < L.length && L[i].trim() && !/^(#{1,4}\s|\s*\||\s*[-*]\s|>)/.test(L[i])){ p.push(L[i]); i++; }
    const pt = p.join(' ');
    const cl = /^(🔴|🟡|🟢|⚪)\s\*\*/.test(pt) ? 'aped-niv aped-n' + ({ '🔴': 1, '🟡': 2, '🟢': 3, '⚪': 4 })[pt.slice(0, 2)] : (/^\*\*Palavras-chave:\*\*/.test(pt) ? 'aped-chv' : (/^\*\*[^*]+\*\*$/.test(pt) ? 'aped-sub' : ''));      // faixa de nível, caixa de palavras-chave e subtítulos (Resumo teórico, Tabela comparativa…) como no PDF
    out.push(`<p${cl ? ' class="' + cl + '"' : ''}>${apedInline(pt)}</p>`);
  }
  return out.join('\n');
}
/* versão do formato do texto salvo: o que foi salvo por versões antigas do editor (sem a marca) não tem a formatação do PDF (sumário colorido, caixas, tabelas); é guardado à parte e o texto novo formatado é aberto */
const APED_VER = '<!--aped5-->';      // formato; cada apostila regerada (rev no cadastro) invalida o texto salvo antes: APED.ver = APED_VER sem rev ou '<!--aped5:REV-->'
function apedVerDe(a){ return a && a.rev ? '<!--aped5:' + a.rev + '-->' : APED_VER; }
function apedSalvoValido(a){ try{ const v = a && a.url && localStorage.getItem('tcdf-apostila-ed:' + a.url.replace(/\.pdf$/i, '.md')); return !!(v && v.startsWith(apedVerDe(a))); }catch(_){ return false; } }
function apedTemSalvo(a){ try{ return !!(a && a.url && localStorage.getItem('tcdf-apostila-ed:' + a.url.replace(/\.pdf$/i, '.md'))); }catch(_){ return false; } }
function apedLocal(){ try{ return localStorage.getItem('tcdf-apostila-ed:' + APED.chave); }catch(_){ return null; } }
function apedMsg(t){ const els = ['aped-msg', 'aped-msg-l'].map(id => document.getElementById(id)).filter(Boolean); els.forEach(el => { el.textContent = t; }); clearTimeout(apedMsg._t); apedMsg._t = setTimeout(() => { els.forEach(el => { el.textContent = ''; }); }, 4000); }

async function apedNuvem(acao, html){
  try{
    if(typeof fbDb === 'undefined' || !fbDb || !STATE.syncCode) return null;
    const ref = fbDb.collection('progresso').doc(`${STATE.syncCode}__apostilas`);
    if(acao === 'ler'){ const d = await comLimiteDeTempo(ref.get(), 12000, 'tempo esgotado'); const v = d.exists ? JSON.parse((d.data() || {}).apostilas || '{}') : {}; return v[APED.chave] || null; }
    const d = await comLimiteDeTempo(ref.get(), 12000, 'tempo esgotado'); const v = d.exists ? JSON.parse((d.data() || {}).apostilas || '{}') : {};
    if(html == null) delete v[APED.chave]; else v[APED.chave] = html;
    await comLimiteDeTempo(ref.set(sanitizarParaFirestore(comDono({ apostilas: JSON.stringify(v), updatedAt: Date.now() }))), 15000, 'tempo esgotado');
    return true;
  }catch(e){ console.warn('Apostila editável: nuvem indisponível', e); return null; }
}

function apedBarra(){
  const b = (a, t, h) => `<button type="button" class="aped-bt" data-aped="${a}" title="${t}">${h}</button>`;
  const paleta = ['#fff3b0','#ffe066','#ffd54f','#ffb74d','#ff8a65','#ef9a9a','#ffd1dc','#f48fb1','#ce93d8','#b39ddb','#9fa8da','#bfe3ff','#81d4fa','#80deea','#a5d6a7','#c8f7c5','#e6ee9c','#d7ccc8','#cfd8dc','#ffffff'];
  const cores = `<span class="aped-pal-wrap"><button type="button" class="aped-bt" data-aped="paleta" title="Escolher a cor do destaque">🎨 Destaque ▾</button><div class="aped-pal" id="aped-pal" hidden>${paleta.map(c => `<button type="button" class="aped-cor" data-aped="destaque" data-cor="${c}" style="background:${c}" title="${c}" aria-label="Cor ${c}"></button>`).join('')}</div></span>`;
  return `<div class="aped-barra" role="toolbar" aria-label="Edição do texto">
    ${b('bold', 'Negrito', '<b>B</b>')}${b('italic', 'Itálico', '<i>I</i>')}${b('underline', 'Sublinhado', '<u>U</u>')}${b('strike', 'Tachado', '<s>S</s>')}
    <span class="aped-sep"></span>${cores}${b('semdestaque', 'Remover destaque', '⌫ Destaque')}
    <span class="aped-sep"></span>
    <select data-aped="tamanho" class="aped-sel" title="Tamanho do trecho selecionado"><option value="">Tamanho</option>${[11, 12, 13, 14, 15, 16, 18, 20, 22, 24].map(n => `<option value="${n}">${n}</option>`).join('')}</select>
    <input type="color" data-aped="cor" class="aped-cor-in" value="#d9534f" title="Cor do texto">
    <select data-aped="bloco" class="aped-sel" title="Título ou parágrafo"><option value="">Estilo</option><option value="p">Parágrafo</option><option value="h2">Título 2</option><option value="h3">Título 3</option><option value="h4">Título 4</option></select>
    <span class="aped-sep"></span>
    ${b('ul', 'Lista com marcadores', '• Lista')}${b('ol', 'Lista numerada', '1. Lista')}${b('undo', 'Desfazer (Ctrl+Z)', '↶')}${b('redo', 'Refazer (Ctrl+Y)', '↷')}${b('limpar', 'Limpar formatação', 'Tx')}
    <span class="aped-sep"></span>
    <input type="search" class="aped-busca" placeholder="Localizar…" aria-label="Localizar no texto" data-aped="busca">
    ${b('buscar', 'Próxima ocorrência', '🔍')}${b('copiar', 'Copiar todo o texto', '⧉ Copiar')}
  </div>
  <div class="aped-acoes">
    <span class="aped-grp">${b('salvar', 'Salvar alterações e sair do modo edição', '💾 Salvar alterações').replace('class="aped-bt"', 'class="aped-bt aped-prim"')}${b('descartar', 'Descartar alterações não salvas', '✖ Descartar')}${b('restaurar', 'Voltar ao texto original da apostila (apaga sua versão salva)', '↺ Restaurar original')}</span>
    <span id="aped-msg" class="aped-msg" role="status"></span>
    <span class="aped-grp aped-dir">${b('word', 'Baixar o texto editado em arquivo do Word (.doc), com a mesma formatação', '⬇ Word')}${b('pdf', 'Gerar e baixar o arquivo PDF do texto editado', '📄 PDF')}${b('imprimir', 'Imprimir', '🖨 Imprimir')}${b('verpdf', 'Voltar ao PDF original', '📕 PDF original')}</span>
  </div>`;
}

async function apostilaEditorAbrir(i, leitura){
  const a = (typeof APOSTILAS !== 'undefined') ? APOSTILAS[i] : null; const box = document.getElementById('ap-pop'); if(!a || !a.url || !box) return;
  APED.url = a.url.replace(/\.pdf$/i, '.md'); APED.chave = APED.url; APED.i = i; APED.ver = apedVerDe(a);
  const cx = box.querySelector('.ap-pop-cx'); const fr = box.querySelector('.ap-pop-fr') || box.querySelector('.pdfa'); if(!cx || !fr) return;      // a janela mostra o PDF (.pdfa) ou o iframe do navegador
  let res; try{ res = await fetch(APED.url, { cache: 'no-cache' }); if(!res.ok) throw new Error(res.status); }catch(e){ alert('Não foi possível carregar o texto desta apostila para edição.'); return; }
  APED.original = apedMdParaHtml(await res.text());
  const nuvem = apedLocal() == null ? await apedNuvem('ler') : null; if(nuvem){ try{ localStorage.setItem('tcdf-apostila-ed:' + APED.chave, nuvem); }catch(_){} }
  let salvo = apedLocal(), antigo = false;
  if(salvo && !salvo.startsWith(APED.ver)){ antigo = true; try{ if(!localStorage.getItem('tcdf-apostila-ed-antigo:' + APED.chave)) localStorage.setItem('tcdf-apostila-ed-antigo:' + APED.chave, salvo); localStorage.removeItem('tcdf-apostila-ed:' + APED.chave); }catch(_){} salvo = null; }
  else if(salvo) salvo = salvo.slice(APED.ver.length);
  const ajuda = cx.querySelector('.ap-pop-ajuda'); if(ajuda) ajuda.style.display = 'none';
  const ed = document.createElement('div'); ed.className = 'aped'; ed.innerHTML = apedBarra() + `<div class="aped-leit" hidden><span class="aped-grp"><button type="button" class="aped-bt aped-prim" data-aped="editar" title="Voltar a editar o texto">✏️ Editar texto</button><button type="button" class="aped-bt" data-aped="restaurar" title="Descartar o texto salvo e voltar ao texto original formatado">↺ Texto original</button></span><span id="aped-msg-l" class="aped-msg"></span><span class="aped-grp aped-dir"><button type="button" class="aped-bt" data-aped="word" title="Baixar o texto editado em arquivo do Word (.doc)">⬇ Word</button><button type="button" class="aped-bt" data-aped="pdf" title="Baixar o PDF do texto salvo">📄 PDF</button><button type="button" class="aped-bt" data-aped="imprimir" title="Imprimir">🖨 Imprimir</button><button type="button" class="aped-bt" data-aped="verpdf" title="Ver o PDF original">📕 PDF original</button></span></div><div class="aped-corpo" id="aped-corpo" contenteditable="true" spellcheck="false">${salvo || APED.original}</div><div class="aped-pag" id="aped-pag" hidden></div>`;
  fr.replaceWith(ed); cx.classList.add('aped-on');
  APED.base = salvo || APED.original; APED.sujo = false;
  if(leitura) apedLeitura(true);      // texto já salvo: abre só para ler; "✏️ Editar texto" libera a edição
  if(antigo) apedMsg('A versão salva anterior (sem a formatação do PDF) foi trocada pelo texto novo formatado; a cópia antiga ficou guardada neste aparelho.');
  ed.querySelector('#aped-corpo').addEventListener('input', () => { APED.sujo = true; });
}
let apedSel = null;
document.addEventListener('selectionchange', () => { const c = document.getElementById('aped-corpo'); const s = window.getSelection(); if(c && s && s.rangeCount && c.contains(s.anchorNode) && !s.isCollapsed) apedSel = s.getRangeAt(0).cloneRange(); });
function apedRestaurarSel(){ const c = document.getElementById('aped-corpo'); if(!c || !apedSel) return; c.focus(); const s = window.getSelection(); s.removeAllRanges(); s.addRange(apedSel); }
/* modo leitura (depois de salvar): o texto salvo continua aberto, sem a barra de edição; "Editar texto" volta a editar */
function apedLeitura(sim){
  const ed = document.querySelector('.aped'), c = apedCorpo(); if(!ed || !c) return;
  const pag = document.getElementById('aped-pag'); if(pag){ c.hidden = !!sim; pag.hidden = !sim; if(sim) apedPaginar(); }      // leitura = folhas A4 como no PDF; edição = texto corrido editável
  const barra = ed.querySelector('.aped-barra'), acoes = ed.querySelector('.aped-acoes'), leit = ed.querySelector('.aped-leit');
  if(barra) barra.hidden = !!sim; if(acoes) acoes.hidden = !!sim; if(leit) leit.hidden = !sim;      // salvar fecha o menu de edição inteiro (barra + Salvar/Descartar/Restaurar)
  c.setAttribute('contenteditable', sim ? 'false' : 'true'); if(!sim) c.focus();
}
/* Leitura em folhas A4 (usuário, 22/12/2026): depois de Salvar, o texto editado aparece como o PDF original: folhas A4 com a mesma formatação (faixa de nível, tabelas, caixas, marcas),
   cada assunto em página nova, rodapé "matéria · página N de M". Paginação gulosa por blocos, medida na tela; o texto editável (#aped-corpo) não é tocado (a folha é uma cópia). */
const APED_A4 = { w: 794, h: 1123, pt: 64, pb: 76 };
function apedPaginar(){
  const c = apedCorpo(), pag = document.getElementById('aped-pag'); if(!c || !pag) return;
  const src = document.createElement('div'); src.innerHTML = c.innerHTML;
  const lista = []; const filhos = [...src.children];
  for(let i = 0; i < filhos.length; i++){      // faixa de nível = título do assunto + linha do nível; título "cola" no bloco seguinte
    const el = filhos[i], prox = filhos[i + 1];
    if(el.tagName === 'H3' && prox && prox.matches('p.aped-niv')){ const f = document.createElement('div'); f.className = 'aped-faixa ' + [...prox.classList].find(x => /^aped-n\d$/.test(x)); f.id = el.id; el.removeAttribute('id'); f.append(el, prox); lista.push(f); i++; }
    else lista.push(el);
  }
  const grupos = []; for(let i = 0; i < lista.length; i++){
    const el = lista[i], cola = /^(H2|H4)$/.test(el.tagName) || (el.tagName === 'P' && el.classList.contains('aped-sub')) || el.classList.contains('aped-faixa');
    if(cola && lista[i + 1] && !/^H[123]$/.test(lista[i + 1].tagName)){ const g = document.createElement('div'); g.append(el, lista[i + 1]); grupos.push(g); i++; } else grupos.push(el);
  }
  pag.replaceChildren(); const raiz = document.createElement('div'); raiz.className = 'aped-pag-in'; pag.appendChild(raiz);
  const util = APED_A4.h - APED_A4.pt - APED_A4.pb; let corpo = null, antes = null;
  const nova = () => { const f = document.createElement('div'); f.className = 'aped-folha'; corpo = document.createElement('div'); corpo.className = 'aped-fbody aped-corpo'; f.appendChild(corpo); raiz.appendChild(f); return f; };
  nova();
  for(const el of grupos){
    const h = el.tagName;
    if(h === 'H1'){ antes = el; continue; }      // título do documento: o PDF não tem
    const abre = h === 'H2' || (h === 'H3' || el.classList.contains('aped-faixa')) && !(antes && antes.tagName === 'H2');
    if(abre && corpo.children.length) nova();
    corpo.appendChild(el);
    if(corpo.children.length > 1 && corpo.scrollHeight > util){ corpo.removeChild(el); nova(); corpo.appendChild(el); }
    if(corpo.scrollHeight > util){ corpo.style.height = 'auto'; corpo.style.overflow = 'visible'; }      // bloco maior que a página: a folha cresce
    antes = el;
  }
  const folhas = [...raiz.children], nome = ((APOSTILAS[APED.i] || {}).m) || ''; folhas.forEach((f, k) => { const r = document.createElement('div'); r.className = 'aped-rod'; r.textContent = `${nome} · página ${k + 1} de ${folhas.length}`; f.appendChild(r); });
  apedAjustaZoom();
}
function apedAjustaZoom(){ const pag = document.getElementById('aped-pag'); if(!pag || pag.hidden) return; const raiz = pag.firstElementChild; if(raiz) raiz.style.zoom = Math.min(1, Math.max(0.4, (pag.clientWidth - 28) / APED_A4.w)); }
window.addEventListener('resize', () => { clearTimeout(apedAjustaZoom._t); apedAjustaZoom._t = setTimeout(apedAjustaZoom, 120); });
function apedCorpo(){ return document.getElementById('aped-corpo'); }
/* página própria com o texto editado, formatada como na janela (mesmo CSS do site); usada em "↗ Abrir" e "Imprimir" */
function apedJanela(imprimir){
  const c = apedCorpo(); if(!c) return;
  const w = window.open('', '_blank'); if(!w){ alert('Libere as janelas pop-up para abrir.'); return; }
  const css = [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => `<link rel="stylesheet" href="${l.href}">`).join('');
  const tema = document.body.className || '';
  w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${apedEsc(((APOSTILAS[APED.i] || {}).t) || 'Apostila')}</title>${css}<style>
    html,body{background:#fff !important;margin:0} body{color:#111} .aped-corpo{max-width:900px;margin:0 auto;padding:18px 16px;height:auto !important;overflow:visible !important;border:0 !important}
    @media print{ *{-webkit-print-color-adjust:exact;print-color-adjust:exact} h1,h2,h3,h4{page-break-after:avoid} table,blockquote{page-break-inside:avoid} }</style></head>
    <body class="${apedEsc(tema)}"><div class="aped"><div class="aped-corpo">${c.innerHTML}</div></div></body></html>`);
  w.document.close(); w.focus(); if(imprimir) setTimeout(() => { w.print(); }, 600);
}
function apedImprimir(){ apedJanela(true); }
async function apedAcao(el){
  const a = el.dataset.aped; const c = apedCorpo(); if(!c && a !== 'verpdf') return;
  const cmd = (x, v) => { c.focus(); document.execCommand(x, false, v); APED.sujo = true; };
  if(a === 'bold') return cmd('bold'); if(a === 'italic') return cmd('italic'); if(a === 'underline') return cmd('underline'); if(a === 'strike') return cmd('strikeThrough');
  if(a === 'paleta'){ const p = document.getElementById('aped-pal'); if(p) p.hidden = !p.hidden; return; }
  if(a === 'destaque'){ apedRestaurarSel(); try{ cmd('hiliteColor', el.dataset.cor); }catch(_){ cmd('backColor', el.dataset.cor); } const p = document.getElementById('aped-pal'); if(p) p.hidden = true; return; }
  if(a === 'semdestaque'){ try{ cmd('hiliteColor', 'transparent'); }catch(_){ cmd('backColor', 'transparent'); } return; }
  if(a === 'ul') return cmd('insertUnorderedList'); if(a === 'ol') return cmd('insertOrderedList'); if(a === 'undo') return cmd('undo'); if(a === 'redo') return cmd('redo'); if(a === 'limpar') return cmd('removeFormat');
  if(a === 'buscar'){ const q = (document.querySelector('.aped-busca') || {}).value; if(!q) return; if(!window.find(q, false, false, true)) apedMsg('Não encontrado.'); return; }
  if(a === 'copiar'){ try{ await navigator.clipboard.writeText(c.innerText); apedMsg('Texto copiado.'); }catch(_){ apedMsg('Não foi possível copiar.'); } return; }
  if(a === 'salvar'){
    try{ localStorage.setItem('tcdf-apostila-ed:' + APED.chave, APED.ver + c.innerHTML); }catch(_){ apedMsg('Não foi possível salvar neste aparelho.'); return; }
    APED.base = c.innerHTML; APED.sujo = false;
    apedLeitura(true); apedMsg('Salvo neste aparelho. Enviando para a nuvem…');      // fecha o menu de edição na hora (a nuvem pode levar até ~30 s)
    const ok = await apedNuvem('gravar', APED.ver + c.innerHTML);
    apedMsg(ok ? 'Salvo no aparelho e na nuvem.' : 'Salvo no aparelho (nuvem indisponível: entre com sua conta).'); return;
  }
  if(a === 'editar'){ apedLeitura(false); return; }
  if(a === 'descartar'){ if(APED.sujo && !confirm('Descartar as alterações não salvas?')) return; c.innerHTML = APED.base; APED.sujo = false; apedMsg('Alterações descartadas.'); return; }
  if(a === 'restaurar'){
    if(!confirm('Voltar ao texto original da apostila? Sua versão editada salva será apagada.')) return;
    try{ localStorage.removeItem('tcdf-apostila-ed:' + APED.chave); }catch(_){} c.innerHTML = APED.original; APED.base = APED.original; APED.sujo = false;
    await apedNuvem('gravar', null); apedMsg('Texto original restaurado.'); { const pg = document.getElementById('aped-pag'); if(pg && !pg.hidden) apedPaginar(); } return;
  }
  if(a === 'word') return apedBaixarWord();
  if(a === 'pdf') return apedBaixarPdf();
  if(a === 'imprimir') return apedImprimir();
  if(a === 'verpdf'){ if(APED.sujo && !confirm('Há alterações não salvas. Sair mesmo assim?')) return; apostilaPopAbrir(APED.i, true); return; }
}
document.addEventListener('click', e => {
  const t = e.target; if(!t || !t.closest) return;
  const ab = t.closest('[data-ap-abrir]'); if(ab && apedCorpo()){ e.preventDefault(); e.stopPropagation(); apedJanela(false); return; }      // com o editor aberto, "Abrir" mostra o texto editado (não o PDF original)
  const bx = t.closest('[data-ap-baixar]'); if(bx && apedCorpo()){ e.preventDefault(); e.stopPropagation(); apedBaixarPdf(); return; }
  const ed = t.closest('[data-ap-editar]'); if(ed){ e.preventDefault(); e.stopPropagation(); apostilaEditorAbrir(+ed.dataset.apEditar); return; }
  const lk = t.closest('a[data-aped-a]'); if(lk){      // links do sumário e do "Treinar" dentro do texto editável
    e.preventDefault(); e.stopPropagation(); const h = lk.getAttribute('href') || '';
    if(h.charAt(0) === '#'){ const pg = document.getElementById('aped-pag'), c = (pg && !pg.hidden) ? pg : apedCorpo(); let alvo = null; try{ alvo = c && c.querySelector('[id="' + h.slice(1).replace(/"/g, '') + '"]'); }catch(_){} if(alvo) alvo.scrollIntoView({ block: 'start' }); else apedMsg('Destino não encontrado.'); return; }
    if(/^\.\.\/\.\.\/index\.html\?/.test(h)){ if(APED.sujo && !confirm('Há alterações não salvas. Sair mesmo assim?')) return; location.href = 'index.html' + h.slice(h.indexOf('?')); return; }
    window.open(h, '_blank', 'noopener'); return;
  }
  const b = t.closest('button[data-aped]'); if(b){ e.preventDefault(); apedAcao(b); }
}, true);
document.addEventListener('change', e => {
  const s = e.target; if(!s || !s.dataset || !s.dataset.aped) return; const c = apedCorpo(); if(!c) return;
  c.focus(); APED.sujo = true;
  if(s.dataset.aped === 'cor'){ apedRestaurarSel(); document.execCommand('foreColor', false, s.value); }
  if(s.dataset.aped === 'destaque-livre'){ apedRestaurarSel(); try{ document.execCommand('hiliteColor', false, s.value); }catch(_){ document.execCommand('backColor', false, s.value); } }
  if(s.dataset.aped === 'tamanho' && s.value){ document.execCommand('fontSize', false, '7'); c.querySelectorAll('font[size="7"]').forEach(f => { f.removeAttribute('size'); f.style.fontSize = s.value + 'px'; }); s.value = ''; }
  if(s.dataset.aped === 'bloco' && s.value){ document.execCommand('formatBlock', false, s.value); s.value = ''; }
});
document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('aped-busca')){ e.preventDefault(); apedAcao({ dataset: { aped: 'buscar' } }); } });

/* ===== Pop-up de teoria usa o texto editado pelo usuário (apostila editável) ===== */
function apedNorm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\([^)]*\)/g, ' ').replace(/^\s*\d+(\.\d+)*\.?\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
function apedLimpar(html){   // remove script/estilo/iframe e atributos on* do HTML salvo
  const doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html'); const raiz = doc.body.firstChild;
  raiz.querySelectorAll('script,style,iframe,object,embed,link,meta').forEach(n => n.remove());
  raiz.querySelectorAll('*').forEach(n => { [...n.attributes].forEach(at => { if(/^on/i.test(at.name) || /javascript:/i.test(at.value)) n.removeAttribute(at.name); }); });
  return raiz;
}
/* devolve o HTML editado da seção do pop-up (ou null se o usuário não editou essa apostila) */
function apedSecaoEditada(x){
  if(!x || !x.titulo) return null; const alvo = apedNorm(x.titulo), ficha = apedNorm((x.doutrina || {}).titulo || '');
  let chaves = []; try{ for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k && k.indexOf('tcdf-apostila-ed:') === 0) chaves.push(k); } }catch(_){ return null; }
  for(const k of chaves){
    let html = null; try{ html = localStorage.getItem(k); }catch(_){} if(!html) continue;
    const raiz = apedLimpar(html); const filhos = [...raiz.children]; let h2 = '';
    for(let i = 0; i < filhos.length; i++){
      const el = filhos[i]; const tag = el.tagName;
      if(tag === 'H2') h2 = apedNorm(el.textContent);
      if((tag === 'H3' || tag === 'H2') && apedNorm(el.textContent) === alvo && (tag === 'H2' || !ficha || h2.indexOf(ficha.slice(0, 22)) >= 0 || ficha.indexOf(h2.slice(0, 22)) >= 0)){
        const bloco = []; for(let j = i + 1; j < filhos.length && !/^H[123]$/.test(filhos[j].tagName); j++) bloco.push(filhos[j].outerHTML);
        if(bloco.length) return bloco.join('');
      }
    }
  }
  return null;
}
/* chamado por apostilaDesenhar (js/teoria.js) depois de montar a seção original */
function apedAplicarNoPopup(c, x, ehAlvo){
  const ed = apedSecaoEditada(x); if(!ed) return;
  const orig = !!(typeof LEI !== 'undefined' && LEI.verOriginal);
  const aviso = `<div class="lei-peg aped-aviso">✏️ <strong>${orig ? 'Texto original da apostila.' : 'Versão editada por você.'}</strong> <button type="button" class="ap-pop-bt" data-aped-orig="1">${orig ? 'Ver minha versão' : 'Ver original'}</button></div>`;
  if(orig){ c.insertAdjacentHTML('afterbegin', aviso); return; }
  c.innerHTML = aviso + `<div class="aped-corpo-pop">${ed}</div>` + [...c.querySelectorAll('.lei-peg:not(.aped-aviso), .lei-nota')].map(n => n.outerHTML).join('');
  const zona = c.querySelector('.aped-corpo-pop'); let achou = false; let pode = ehAlvo ? true : false;
  if(pode) zona.querySelectorAll('p, li, td, blockquote').forEach((el, i) => { let r = false; try{ r = ehAlvo(el.textContent, i); }catch(_){} if(r){ el.classList.add('lei-alvo'); achou = true; } });
  if(achou) c.classList.add('lei-com-alvo');
}
document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-aped-orig]'); if(!b) return; e.preventDefault(); e.stopPropagation(); if(typeof LEI !== 'undefined'){ LEI.verOriginal = !LEI.verOriginal; if(typeof apostilaDesenhar === 'function') apostilaDesenhar(); } }, true);

/* Baixar PDF: gera o arquivo direto (html2pdf.js, carregado só no primeiro uso). Se não carregar, cai na impressão do navegador. */
function apedCarregarPdf(){
  if(window.html2pdf) return Promise.resolve();
  return new Promise((ok, falha) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'; s.integrity = 'sha384-Yv5O+t3uE3hunW8uyrbpPW3iw6/5/Y7HitWJBLgqfMoA36NogMmy+8wWZMpn3HWc'; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => falha(new Error('Não foi possível carregar o gerador de PDF.')); document.head.appendChild(s); });
}
/* Word (.doc): HTML com o mesmo CSS do editor, que o Word e o Google Docs abrem com a formatação (faixas de nível, caixas, tabelas); não é um .docx de verdade */
function apedBaixarWord(){
  const c = apedCorpo(); if(!c) return; let css = '';
  try{ for(const f of document.styleSheets){ let rs; try{ rs = f.cssRules; }catch(_){ continue; } for(const r of rs) if(r.selectorText && /aped-corpo|aped-n\d|aped-leg|aped-sum/.test(r.selectorText)) css += r.cssText.replace(/\.aped-corpo/g, 'div.dc') + '\n'; } }catch(_){}
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${apedEsc(((APOSTILAS[APED.i] || {}).t) || 'Apostila')}</title><style>body{font:11pt Arial,sans-serif;color:#15212b} div.dc{font-size:11pt;line-height:1.5} ${css}</style></head><body><div class="dc">${c.innerHTML}</div></body></html>`;
  const nome = (((APOSTILAS[APED.i] || {}).t) || 'apostila').replace(/[^\wÀ-ÿ\- ]+/g, '').trim().replace(/\s+/g, '_').slice(0, 80) + '_editada.doc';
  const url = URL.createObjectURL(new Blob(['\ufeff', html], { type: 'application/msword' })), a = document.createElement('a'); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  apedMsg('Arquivo do Word baixado.');
}
async function apedBaixarPdf(){
  const c = apedCorpo(); if(!c) return;
  apedMsg('Gerando o PDF…');
  try{ await apedCarregarPdf(); }catch(e){ apedMsg('Gerador de PDF indisponível: abrindo a impressão (escolha "Salvar como PDF").'); return apedImprimir(); }
  const nome = (((APOSTILAS[APED.i] || {}).t) || 'apostila').replace(/[^\wÀ-ÿ\- ]+/g, '').trim().replace(/\s+/g, '_').slice(0, 80) + '_editada.pdf';
  const doc = document.createElement('div'); doc.className = 'aped-pdf'; doc.innerHTML = c.innerHTML;
  doc.style.cssText = 'font:12px/1.5 Arial,sans-serif;color:#111;background:#fff;width:720px;padding:0';
  doc.querySelectorAll('table').forEach(tb => { tb.style.cssText = 'border-collapse:collapse;width:100%;margin:6px 0'; tb.querySelectorAll('th,td').forEach(x => { x.style.cssText = 'border:1px solid #999;padding:3px 6px;text-align:left;font-size:11px' + (x.tagName === 'TH' ? ';background:#e8eef6' : ''); }); });
  doc.querySelectorAll('blockquote').forEach(q => { q.style.cssText = 'margin:6px 0;padding:5px 9px;border-left:4px solid #c9a227;background:#faf5e3'; });
  doc.querySelectorAll('h1,h2,h3,h4').forEach(h => { h.style.color = '#1d3f6e'; h.style.pageBreakAfter = 'avoid'; });
  try{ await html2pdf().set({ margin: [12, 10, 14, 10], filename: nome, image: { type: 'jpeg', quality: 0.85 }, html2canvas: { scale: 1.5, useCORS: true }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }, pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', 'blockquote', 'h2', 'h3'] } }).from(doc).save(); apedMsg('PDF baixado.'); }
  catch(e){ console.warn(e); apedMsg('Falhou ao gerar o PDF: abrindo a impressão.'); apedImprimir(); }
}

document.addEventListener('click', e => { const p = document.getElementById('aped-pal'); if(p && !p.hidden && !(e.target.closest && e.target.closest('.aped-pal-wrap'))) p.hidden = true; });
