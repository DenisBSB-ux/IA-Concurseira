/* Texto editado no pop-up de teoria (legado). O editor de texto das apostilas saiu da janela em 10/12/2026 (a janela
   mostra o PDF com anotações: js/apostila-pdf.js); sobra aqui só o que ainda é chamado por js/teoria.js: se o aparelho
   tiver texto salvo antes disso (localStorage "tcdf-apostila-ed:*"), o pop-up o mostra no lugar do original, com o
   botão "Ver original". Nada novo é gravado nessas chaves. */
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
