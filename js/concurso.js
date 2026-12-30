/* CONCURSO ATIVO — nome, órgão, cargo, banca, data da prova e demais detalhes.
   O padrão é o TCDF 2026. Ao carregar o edital (PDF ou texto), os campos são extraídos, o usuário confere e aplica:
   o cabeçalho, a contagem regressiva, os detalhes e as mensagens do dia passam a usar o concurso novo.
   Fica no aparelho (localStorage) e sobe para a nuvem junto com o progresso da revisão (vale o mais recente). */
const CONCURSO_KEY = 'ia_concurso_v1';          // formato antigo (um só concurso); migrado para a lista
const CONCURSOS_KEY = 'ia_concursos_v2';        // { lista:[concursos], ativo:id|'padrao', cargo:'', ts }
const CONCURSO_PADRAO = {
  padrao: true, id: 'padrao', nome: 'Analista de Controle Externo — TCDF 2026', orgao: 'Tribunal de Contas do Distrito Federal',
  cargo: 'Analista Administrativo de Controle Externo, Área de Gestão', banca: 'Cebraspe',
  data: '2026-11-22', rotulo: '22/11/2026 (manhã)', link: 'https://www.cebraspe.org.br/concursos/TC_DF_26_ANALISTA',
  remuneracao: 'R$ 14.990,41', vagas: '10 imediatas e cadastro de reserva', itens: [], materias: [], cargos: [], comuns: [], ts: 0
};
let CONCURSO = Object.assign({}, CONCURSO_PADRAO);
let CONC_DB = { lista: [], ativo: 'padrao', cargo: '', escolhido: false, ts: 0 };
const PROVA_TCDF = { data: new Date(2026, 10, 22), rotulo: CONCURSO_PADRAO.rotulo, link: CONCURSO_PADRAO.link };

function concursoLerDB(){
  let d = null; try{ d = JSON.parse(localStorage.getItem(CONCURSOS_KEY) || 'null'); }catch(_){}
  if(!d || typeof d !== 'object' || !Array.isArray(d.lista)){
    d = { lista: [], ativo: 'padrao', cargo: '', ts: 0 };
    let v1 = null; try{ v1 = JSON.parse(localStorage.getItem(CONCURSO_KEY) || 'null'); }catch(_){}
    if(v1 && v1.nome && !v1.padrao){ v1.id = 'c_migrado'; v1.cargos = v1.cargos || []; v1.comuns = v1.comuns || v1.materias || []; d.lista.push(v1); d.ativo = v1.id; d.ts = v1.ts || 1; }
  }
  return d;
}
function concursoGravarDB(){
  CONC_DB.ts = Date.now();
  try{ localStorage.setItem(CONCURSOS_KEY, JSON.stringify(CONC_DB)); }catch(_){}
  concursoCarregar();
  try{ if(typeof sincronizarConcurso === 'function') sincronizarConcurso(); }catch(_){}
}
/* concursos que valem para o usuário: os da conta (sobrepõem) + os embutidos na plataforma */
function concursosTodos(){
  const emb = (typeof CONCURSOS_EMBUTIDOS !== 'undefined' && Array.isArray(CONCURSOS_EMBUTIDOS)) ? CONCURSOS_EMBUTIDOS : [];
  const ids = new Set(CONC_DB.lista.map(x => x.id));
  const oc = new Set(CONC_DB.ocultos || []);
  return CONC_DB.lista.concat(emb.filter(x => !ids.has(x.id) && !oc.has(x.id)));
}
function concursoEhEmbutido(id){ return (typeof CONCURSOS_EMBUTIDOS !== 'undefined') && CONCURSOS_EMBUTIDOS.some(x => x.id === id); }
function concursoMateriasDoCargo(c, cargo){
  const cg = (c.cargos || []).find(x => x.nome === cargo);
  const out = []; (c.comuns || []).concat(cg ? cg.materias || [] : []).forEach(m => { if(m && !out.includes(m)) out.push(m); });
  return out;
}
/* matérias que podem cair na DISCURSIVA: só as específicas do cargo (+ Atualidades quando o edital pede dissertação/tema da atualidade).
   Língua Portuguesa e demais básicos não entram. Um concurso pode fixar a lista em "materiasDiscursiva". */
function concursoMateriasDiscursiva(c, cargo){
  if(!c) return [];
  if(Array.isArray(c.materiasDiscursiva) && c.materiasDiscursiva.length) return c.materiasDiscursiva.slice();
  const cg = (c.cargos || []).find(x => x.nome === cargo);
  let out = (cg && cg.materias || []).filter(m => m && !/l[ií]ngua portuguesa|portugu[eê]s|reda[cç][aã]o/i.test(m));
  const texto = (c.itens || []).filter(i => /discursiv/i.test(i[0] || '')).map(i => i[1] || '').join(' ');
  /* "complementares" (CGU): as comuns que vêm depois dos básicos (itens do bloco P1) entram na discursiva */
  if(/complementar/i.test(texto) && (c.comuns || []).length){
    const tb = (c.itens || []).map(i => (i[1] || '')).join(' ').match(/b[áa]sicos\s+(\d+)\s+itens/i), nb = tb ? +tb[1] : 0;
    let acc = 0; const comp = []; (c.comuns || []).forEach(m => { if(nb && acc >= nb && !out.includes(m)) comp.push(m); acc += +((c.qtdComuns || {})[m] || 0); }); out = comp.concat(out);
  }
  if(!out.length) out = (c.comuns || []).filter(m => m && !/l[ií]ngua portuguesa|portugu[eê]s/i.test(m));
  if(/atualidade/i.test(texto) && !out.includes('Atualidades')) out.push('Atualidades');
  return out;
}
/* edital com itens cadastrados mas sem nenhuma menção a prova discursiva (ex.: ABDI) */
function concursoSemDiscursiva(c){
  if(!c || c.padrao || !(c.itens || []).length) return false;
  return !c.itens.some(i => /discursiv|dissertat|reda[cç][aã]o|pe[cç]a/i.test((i[0] || '') + ' ' + (i[1] || '')));
}
function concursoCarregar(){
  CONC_DB = concursoLerDB();
  const c = concursosTodos().find(x => x.id === CONC_DB.ativo);
  if(!c || CONC_DB.ativo === 'padrao') CONCURSO = Object.assign({}, CONCURSO_PADRAO);
  else{
    const cargo = (c.cargos || []).some(x => x.nome === CONC_DB.cargo) ? CONC_DB.cargo : ((c.cargos || [])[0] || {}).nome || c.cargo || '';
    const cgo = (c.cargos || []).find(x => x.nome === cargo) || {};
    CONCURSO = Object.assign({}, CONCURSO_PADRAO, c, { padrao: false, cargo, materias: concursoMateriasDoCargo(c, cargo), qtd: Object.assign({}, c.qtdComuns || {}, cgo.qtd || {}), itensCargo: cgo.itens || [], topicos: Object.assign({}, c.topicosComuns || {}, cgo.topicos || {}) });
  }
  if(CONCURSO && CONCURSO.numeraMaterias){ CONCURSO.numMaterias = {}; (CONCURSO.materias || []).forEach((m, i) => { CONCURSO.numMaterias[m] = i + 1; }); }      // numeração = ordem das matérias do cargo no edital (RFB)
  try{ const pf = perfilProgressoId(); if(typeof window.__perfilProg === 'string' && window.__perfilProg !== pf && typeof STATE !== 'undefined' && STATE){
    STATE.quiz = null; STATE.flashDeck = null; STATE.materia = null; STATE.tema = 'todos'; try{ if(typeof render === 'function') setTimeout(render, 0); }catch(_){} }
    window.__perfilProg = pf; }catch(_){}
  concursoAplicar();
  /* cargo ativo para a aba Discursivas (site): inclui concursos embutidos, que não ficam em ia_concursos_v2 */
  try{ localStorage.setItem('ia_cargo_ativo_v1', JSON.stringify({ nome: CONCURSO.nome || '', orgao: CONCURSO.orgao || '', cargo: CONCURSO.cargo || '', materias: CONCURSO.materias || [], materiasDisc: concursoMateriasDiscursiva(c, CONCURSO.cargo), semDiscursiva: concursoSemDiscursiva(c), padrao: !!CONCURSO.padrao })); }catch(_){}
  try{ if(typeof marcarDuplicatas === 'function' && typeof ALL_QUESTIONS !== 'undefined' && ALL_QUESTIONS.length) marcarDuplicatas(); }catch(_){}
}
/* salva (ou atualiza) um concurso da lista e o torna o ativo; null volta ao TCDF */
function concursoSalvar(c){
  if(!c){ CONC_DB.ativo = 'padrao'; CONC_DB.cargo = ''; CONC_DB.escolhido = true; return concursoGravarDB(); }
  const id = c.id || ('c_' + Date.now().toString(36));
  const novo = Object.assign({}, c, { id, padrao: false });
  const i = CONC_DB.lista.findIndex(x => x.id === id);
  if(i >= 0) CONC_DB.lista[i] = novo; else CONC_DB.lista.push(novo);
  CONC_DB.ativo = id; CONC_DB.cargo = ((novo.cargos || [])[0] || {}).nome || '';
  concursoGravarDB();      // a escolha (obrigatória) só vale quando o usuário confirma em "Estudar este"
}
/* aviso ao trocar de concurso (usuário, 23/12/2026): só a RFB foi reorganizada item a item pelo edital; as listas e apostilas específicas dela não valem nos outros concursos */
function concursoAvisoTroca(c){
  try{
    const rfb = /^rfb-/.test(String(c.id || ''));
    const nome = esc(String(c.nome || c.id || 'Concurso'));
    const msg = rfb
      ? 'Listas e apostilas específicas deste edital: Contabilidade Geral e Avançada, Auditoria e Economia e Finanças Públicas têm lista e apostila próprias, e Direito Tributário, Direito Previdenciário, Legislação Tributária e Comércio Internacional têm lista própria, todas na numeração do edital da RFB. Elas não aparecem nem mudam nos outros concursos.'
      : 'Este concurso usa as listas da base, ainda não reorganizadas item a item pelo edital dele. Só a RFB foi reorganizada até agora; as listas e apostilas específicas da RFB não aparecem aqui.';
    const ant = document.getElementById('conc-aviso-troca'); if(ant) ant.remove();
    const el = document.createElement('div'); el.id = 'conc-aviso-troca'; el.className = 'conc-aviso-troca'; el.setAttribute('role', 'status');
    el.innerHTML = '<div class="cat-txt"><b>' + nome + '</b><span>' + esc(msg) + '</span></div><button type="button" class="cat-ok">Entendi</button>';
    el.querySelector('.cat-ok').onclick = () => el.remove();
    document.body.appendChild(el);
  }catch(_){}
}
function concursoEscolher(id, cargo){ CONC_DB.ativo = id; CONC_DB.cargo = cargo || ''; CONC_DB.escolhido = true; concursoGravarDB(); }
function concursoExcluir(id){ CONC_DB.lista = CONC_DB.lista.filter(x => x.id !== id); if(concursoEhEmbutido(id)){ CONC_DB.ocultos = (CONC_DB.ocultos || []).filter(x => x !== id).concat(id); } if(CONC_DB.ativo === id){ CONC_DB.ativo = 'padrao'; CONC_DB.cargo = ''; } concursoGravarDB(); }
function concursoDataObj(iso){
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
function concursoAplicar(){
  const c = CONCURSO, d = concursoDataObj(c.data);
  PROVA_TCDF.data = d || new Date(2099, 0, 1);
  PROVA_TCDF.rotulo = c.rotulo || (d ? d.toLocaleDateString('pt-BR') : 'data a definir');
  PROVA_TCDF.link = c.link || '';
  PROVA_TCDF.semData = !d;
  try{ CONFIG.eyebrow = c.orgao || ''; CONFIG.footer = c.padrao ? 'PROCESSO Nº LO-TCDF/2026 · MATERIAL DE ESTUDO PRIVADO' : 'MATERIAL DE ESTUDO PRIVADO · ' + String(c.nome || '').toUpperCase(); }catch(_){}
  try{ document.title = 'IAC'; }catch(_){}
  try{ concursoFundoLogo(c); }catch(_){}
}
/* pano de fundo: só o logo da banca do concurso escolhido (img/bancas/) */
function concursoFundoLogo(c){
  const b = String((c && c.banca) || 'Cebraspe').toLowerCase();
  const arq = /cebraspe|cespe/.test(b) ? 'cebraspe' : /fgv/.test(b) ? 'fgv' : /access/.test(b) ? 'access' : '';
  document.documentElement.style.setProperty('--fundo-banca', arq ? "url('../img/bancas/" + arq + ".png')" : 'none');
}

/* ---------- extração do edital (heurística; o usuário confere antes de aplicar) ---------- */
const CONC_BANCAS = ['Cebraspe', 'CESPE', 'FGV', 'FCC', 'Vunesp', 'IBFC', 'Quadrix', 'IDECAN', 'AOCP', 'Cesgranrio', 'Fundatec', 'Consulplan', 'IADES', 'IDIB', 'FEPESE', 'Instituto Access', 'Instituto ACCESS', 'Selecon', 'Objetiva Concursos', 'Funcab', 'FUNRIO', 'Instituto Mais', 'Avalia', 'Legalle', 'CEV-UFC', 'Nucepe'];
const CONC_MESES = { janeiro: 1, fevereiro: 2, 'março': 3, marco: 3, abril: 4, maio: 5, junho: 6, julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12 };
function concTitulo(t){
  return String(t).toLowerCase().replace(/\s+/g, ' ').trim().split(' ').map((w, i) => (i && /^(de|da|do|das|dos|e|à|a|o|em|para)$/.test(w)) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
function concPad(n){ return String(n).padStart(2, '0'); }
function concDatasDoTexto(t){
  const out = []; let m;
  const r1 = /\b(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})\b/g;
  while((m = r1.exec(t))) out.push({ i: m.index, d: `${m[3]}-${concPad(m[2])}-${concPad(m[1])}`, s: m[0] });
  const r2 = /\b(\d{1,2})\s*(?:º|°)?\s+de\s+(janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\s+de\s+(\d{4})\b/gi;
  while((m = r2.exec(t))) out.push({ i: m.index, d: `${m[3]}-${concPad(CONC_MESES[m[2].toLowerCase()])}-${concPad(m[1])}`, s: m[0] });
  return out.filter(x => { const o = concursoDataObj(x.d); return o && o.getMonth() + 1 === +x.d.slice(5, 7); }).sort((a, b) => a.i - b.i);
}
/* Formato comum dos editais: Anexo I com "Matéria: 1 ..." por cargo + quadro de questões por matéria (item "Da prova objetiva") */
/* tópicos de uma matéria do edital: "1 Título. 1.1 Sub. 1.2 Sub. 2 Título. ..." -> [{ n, t, subs:[] }] */
function editalTopicos(txt){
  const t = ' ' + String(txt || '').replace(/\s+/g, ' ').trim();
  const marcas = []; let n = 1, de = 0;
  while(n < 80){
    const re = new RegExp('(?:^ ?|[.;:)] )' + n + ' (?=[A-ZÀ-Ú(])', 'g'); re.lastIndex = de;
    const m = re.exec(t.slice(0, t.length)); if(!m) break;
    const ini = m.index + m[0].length - String(n).length - 1;
    marcas.push({ n, ini, corpo: m.index + m[0].length }); de = m.index + m[0].length; n++;
  }
  return marcas.map((mk, i) => {
    const fim = i + 1 < marcas.length ? marcas[i + 1].ini : t.length;
    const seg = t.slice(mk.corpo, fim).trim();
    const reSub = new RegExp('(?:^|\\s)' + mk.n + '\\.\\d+\\s', 'g'); const cortes = []; let ms;
    while((ms = reSub.exec(seg))) cortes.push(ms.index + (ms[0][0] === ' ' ? 1 : 0));
    let titulo = (cortes.length ? seg.slice(0, cortes[0]) : seg).trim();
    const p = titulo.indexOf('. '); if(p > 25 && !cortes.length) titulo = titulo.slice(0, p);
    titulo = titulo.replace(/[.;:\s]+$/, '');
    const subs = cortes.map((c, j) => seg.slice(c, j + 1 < cortes.length ? cortes[j + 1] : seg.length).trim().replace(/[.;\s]+$/, ''));
    return { n: mk.n, t: titulo, subs };
  }).filter(x => x.t);
}
function editalEstruturado(linhas){
  const ini = linhas.map((l, i) => /^ANEXO I\s*[–-]\s*DO CONTE[ÚU]DO PROGRAM/i.test(l) ? i : -1).filter(i => i >= 0).pop();
  if(ini == null) return null;
  let fim = linhas.findIndex((l, i) => i > ini && /^ANEXO II\b/i.test(l)); if(fim < 0) fim = linhas.length;
  const comuns = [], cargos = [], topComuns = {}; let modo = null, atual = null, cur = null;
  const fechar = () => { if(!cur) return; const tp = editalTopicos(cur.texto); if(tp.length) cur.alvo[cur.nome] = tp; cur = null; };
  const lixo = /^(DEFENSORIA P[ÚU]BLICA|CONCURSO P[ÚU]BLICO PARA|EDITAL N|P[áa]gina \d+|Realiza[cç][aã]o:?$)/i;
  const reCg = /^Cargo\s+\d+\s*:\s*(.+)$/i, reMat = /^([A-ZÀ-Ú][^:]{2,110}?):\s*1\s+\S/;
  for(let i = ini + 1; i < fim; i++){
    const l = linhas[i];
    if(/^Conhecimentos\s+B[áa]sicos/i.test(l)){ fechar(); modo = 'comum'; continue; }
    if(/^Conhecimentos\s+Espec[ií]ficos/i.test(l)){ fechar(); modo = 'cargo'; continue; }
    const mc = reCg.exec(l);
    if(mc){ fechar(); atual = { nome: mc[1].replace(/\s+[-–—]\s*(?:[ÁA]rea|Especialidade(?:\/[ÁA]rea)?)\s*:\s*/i, ' — ').replace(/\s+/g, ' ').trim(), materias: [], qtd: {}, topicos: {} }; cargos.push(atual); modo = 'cargo'; continue; }
    const mm = reMat.exec(l);
    if(mm && !/^cargo\b/i.test(mm[1])){
      fechar(); const nome = mm[1].replace(/\s+-\s+/g, '-').replace(/\s+/g, ' ').trim(); const noCargo = (modo === 'cargo' && atual); const alvo = noCargo ? atual.materias : comuns; if(!alvo.includes(nome)) alvo.push(nome);
      cur = { nome, alvo: noCargo ? atual.topicos : topComuns, texto: l.slice(l.indexOf(':') + 1) };
    }else if(cur && !lixo.test(l)) cur.texto += ' ' + l;
  }
  fechar();
  if(comuns.length + cargos.reduce((a, c) => a + c.materias.length, 0) < 3) return null;
  // quadro de questões por matéria (o nome pode quebrar em 2-3 linhas, antes ou depois dos números)
  const qtdComuns = {}, reRow = /^(?:(.*?)\s+)?(\d{1,3})\s+(\d{1,2})\s+(\d{1,3}\s?,\s?\d)$/;
  const iq = linhas.findIndex(l => /^\d*\.?\s*DA PROVA OBJETIVA/i.test(l) && !/^1\./.test(l));
  const brutos = new Map();    // alvo -> { nome-da-tabela: questões }
  if(iq >= 0){
    let alvo = qtdComuns, buf = [], ult = null;
    const prep = { test: x => /(^|[^A-Za-zÀ-ú])(d[oae]s?|e|n[ºo°]|em|para|a|o)$/i.test(x) };
    for(let i = iq; i < linhas.length; i++){
      const l = linhas[i];
      if(/^\d+\.\d+\.\s*(DOS? CRIT[ÉE]RIOS|DOS? GABARITOS)/i.test(l) || /^11\.\s/.test(l)) break;
      if(/^\d+\.\d+\.\s*A prova objetiva ser[áa] corrigida/i.test(l)) break;
      const cab = (l + ' ' + (linhas[i + 1] || '')).match(/Para o cargo.{0,160}?(?:Especialidade(?:\/[ÁA]rea)?|[ÁA]rea)\s*:\s*([^,]+?)(?:,|\sa por[cç][aã]o)/i);
      if(/Para o cargo/i.test(l) && cab){ const k = concNorm(cab[1].replace(/[-–—]\s*[ÁA]rea\s*:/i, '-')); const cg = cargos.find(c => concNorm(c.nome).includes(k)); alvo = cg ? cg.qtd : {}; buf = []; ult = null; continue; }
      if(/^(Disciplina|[ÁA]rea de Conhec|N[úu]mero de|Quest[õo]es$|Peso$|Total de|Pontos$|Realiza[cç][aã]o|P[áa]gina|DEFENSORIA|CONCURSO P|EDITAL N)/i.test(l)) continue;
      const mr = reRow.exec(l);
      if(mr){
        let nome = (mr[1] || '').trim();
        if(buf.length && (!nome || /^[\d(a-zà-ú]/.test(nome) || prep.test(buf[buf.length - 1]))) nome = (buf.join(' ') + ' ' + nome).trim();
        buf = [];
        if(!nome || /^(total|conhecimentos espec|conhecimentos b)/i.test(nome)){ ult = null; continue; }
        const dest = alvo === qtdComuns ? qtdComuns : alvo; dest[nome] = +mr[2]; ult = { dest, nome }; continue;
      }
      if(ult && prep.test(ult.nome) && l.length < 60 && !/^\d+\.\d+/.test(l)){ const q = ult.dest[ult.nome]; delete ult.dest[ult.nome]; ult.nome += ' ' + l; ult.dest[ult.nome] = q; ult = null; continue; }
      ult = null;
      if(l.length < 110 && !/^\d+\.\d+/.test(l) && !/:$/.test(l)){ buf.push(l); if(buf.length > 3) buf.shift(); } else buf = [];
    }
    // religa os nomes do quadro aos nomes do Anexo I (comparação sem espaços/acentos)
    const k2 = x => concNorm(x).replace(/\s+/g, '');
    const religa = (dest, mats) => { Object.keys(dest).forEach(n => { const m = mats.find(x => k2(x) === k2(n)); if(m && m !== n){ dest[m] = dest[n]; delete dest[n]; } }); };
    religa(qtdComuns, comuns); cargos.forEach(c => religa(c.qtd, c.materias));
  }
  return { comuns, cargos, qtdComuns, topComuns };
}
function editalExtrair(texto){
  const t = String(texto || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ');
  const linhas = t.split('\n').map(s => s.trim()).filter(Boolean);
  const r = { nome: '', orgao: '', cargo: '', banca: '', data: '', rotulo: '', link: '', remuneracao: '', vagas: '', itens: [], materias: [], cargos: [], comuns: [] };
  // órgão
  const reOrg = /^(tribunal|prefeitura|c[âa]mara|assembleia|minist[ée]rio|secretaria|governo|instituto|universidade|fundação|funda[cç][aã]o|defensoria|procuradoria|conselho|banco|empresa|autarquia|companhia|policia|polícia|corpo de bombeiros|agência|ag[êe]ncia)\b.{3,90}$/i;
  const lOrg = linhas.slice(0, 80).find(l => reOrg.test(l) && l.length < 100 && !/edital|concurso/i.test(l));
  if(lOrg) r.orgao = lOrg.replace(/\s+/g, ' ').replace(/[.;:]+$/, '');
  if(!r.orgao){ const m = /(?:pelo|pela|do|da)\s+((?:Tribunal|Prefeitura|C[âa]mara|Assembleia|Minist[ée]rio|Secretaria|Instituto|Universidade|Defensoria|Procuradoria|Conselho|Banco)[^,.;\n]{3,80})/i.exec(t); if(m) r.orgao = m[1].trim(); }
  // banca (a mais citada)
  let melhor = 0; CONC_BANCAS.forEach(b => { const multi = /\s/.test(b); const n = (t.match(new RegExp('\\b(?:' + b.replace(/[-]/g, '\\-') + '|' + b.toUpperCase().replace(/[-]/g, '\\-') + ')\\b', multi ? 'gi' : 'g')) || []).length; if(n > melhor){ melhor = n; r.banca = b === 'CESPE' ? 'Cebraspe' : b; } });
  // cargo
  const mCargo = /(?:cargo|cargos?\s*:|emprego|fun[cç][aã]o)\s*[:\-–]?\s*((?:Analista|T[ée]cnico|Auditor|Agente|Professor|Escriv[ãa]o|Delegado|Procurador|Defensor|Oficial|Assistente|M[ée]dico|Engenheiro|Advogado|Perito|Fiscal|Inspetor|Especialista|Soldado)[^\n.;]{0,110})/i.exec(t);
  if(mCargo) r.cargo = mCargo[1].replace(/\s+/g, ' ').trim();
  // nome do concurso
  const lNome = linhas.slice(0, 60).find(l => /edital.*concurso|concurso p[úu]blico/i.test(l) && l.length < 220);
  const sigla = (r.orgao.match(/\b[A-ZÁÉÍÓÚ]{2,8}\b/) || [''])[0];
  const ano = (t.match(/\b(20[2-3]\d)\b/) || [''])[1];
  r.nome = (lNome ? lNome.replace(/^edital\s*(n[ºo°.]*\s*[\d/.-]+)?\s*[-–—:]*\s*/i, '').replace(/\s+/g, ' ') : '') || [r.orgao, ano].filter(Boolean).join(' ');
  const lTit = linhas.slice(0, 12).find(l => /^concurso p[úu]blico para\s+(?!o provimento)/i.test(l));
  if(lTit){ const sg = ((r.orgao || '').match(/[-–]\s*([A-Z]{2,10})\s*$/) || [])[1] || ''; r.nome = (sg ? sg + ' — ' : '') + concTitulo(lTit.replace(/^concurso p[úu]blico para\s+/i, '')); }
  else if(/^concurso p[úu]blico\s+(para|destinado)/i.test(r.nome) && r.cargo) r.nome = `${r.cargo} — ${r.orgao || ''} ${ano}`.replace(/\s+/g, ' ').trim();
  if(/^concurso p[úu]blico\.?$/i.test(r.nome.trim()) || r.nome.trim().length < 12) r.nome = [r.orgao, ano].filter(Boolean).join(' ') || r.nome;
  if(r.nome.length > 120) r.nome = r.nome.slice(0, 117) + '…';
  // remuneração
  const mRem = /(?:remunera[cç][aã]o|vencimento|sal[aá]rio|subs[ií]dio)[^R\n]{0,60}(R\$\s*\d{1,3}(?:\.\d{3})*(?:,\d{2})?)/i.exec(t);
  if(mRem) r.remuneracao = mRem[1].replace(/\s+/g, ' ');
  // vagas
  const mVag = /(\d{1,4})\s*\(?[a-zçãé ]{0,30}\)?\s*vagas?\b[^.\n]{0,60}/i.exec(t);
  if(mVag) r.vagas = mVag[0].replace(/\s+/g, ' ').trim().slice(0, 100);
  const mVt = /Provimento Imediato\s+(\d+)\s+Cadastro de Reserva\s+(\d+)/i.exec(t); if(mVt) r.vagas = `${mVt[1]} imediatas e ${mVt[2]} de cadastro de reserva`;
  // data da prova: a data mais próxima de "prova objetiva"; senão, a primeira data com a palavra "prova"
  const datas = concDatasDoTexto(t); let alvo = null;
  const posProva = []; const rp = /prova\s+objetiva|provas?\s+(?:objetiva|escrita|discursiva)|aplica[cç][aã]o\s+das?\s+provas?/gi; let mp;
  while((mp = rp.exec(t))) posProva.push(mp.index);
  let distMin = 1e9;
  datas.forEach(dt => posProva.forEach(p => { const d = dt.i - p; if(d >= -40 && d < 260 && Math.abs(d) < distMin){ distMin = Math.abs(d); alvo = dt; } }));
  // cronograma: "Realização das provas ... dd/mm/aaaa" (vale a última ocorrência, a do cronograma)
  { const rr = /Realiza[cç][aã]o d[aeo]s?\s+provas?[\s\S]{0,260}?(\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{4})/gi; let mr, ult = null; while((mr = rr.exec(t))) ult = mr;
    if(ult){ const ach = datas.find(d => d.s.replace(/\s+/g, '') === ult[1].replace(/\s+/g, '') && d.i >= ult.index); if(ach) alvo = ach; } }
  if(!alvo) alvo = datas[0] || null;
  if(alvo){
    r.data = alvo.d;
    const trecho = t.slice(alvo.i, alvo.i + 160).toLowerCase();
    const per = /manh[ãa]/.test(trecho) ? ' (manhã)' : (/tarde/.test(trecho) ? ' (tarde)' : '');
    const hr = /\b(\d{1,2})\s*h(?:\s*(\d{2}))?\b/.exec(trecho);
    r.rotulo = alvo.s.includes('/') ? alvo.s.replace(/\b(\d)\//, '0$1/') : concursoDataObj(alvo.d).toLocaleDateString('pt-BR');
    r.rotulo += per || (hr ? ` (${hr[1]}h${hr[2] || ''})` : (/prova objetiva[^.]{0,160}turno da manh[ãa]/i.test(t) ? ' (manhã)' : ''));
  }
  // link
  const mLink = /(?:https?:\/\/|www\.)[^\s)>\]"]+/i.exec(t); if(mLink) r.link = (/^www\./i.test(mLink[0]) ? 'https://' : '') + mLink[0].replace(/[.,;]+$/, '');
  // cargos e matérias: cada "CARGO ...: X" abre um bloco; matérias antes do primeiro cargo (ou sem cargo) são comuns
  const reMat = /^(direito|l[íi]ngua|racioc[íi]nio|inform[áa]tica|matem[áa]tica|contabilidade|administra[cç][aã]o|auditoria|economia|estat[íi]stica|legisla[cç][aã]o|ci[êe]ncia|realidade|atualidades|regimento|[ée]tica|geografia|hist[óo]ria|portugu[êe]s|ingl[êe]s|gest[aã]o|finan[cç]as|licita|controle|tecnologia|banco de dados|an[áa]lise|engenharia|pol[íi]ticas|seguran[cç]a|arquivologia|biologia|f[íi]sica|qu[íi]mica|conhecimentos (do|da|de) |sa[úu]de|educa[cç][aã]o|pedagogia|enfermagem|medicina|odontologia|psicologia|servi[cç]o social|redes|sistemas|programa[cç][aã]o|processo|execu[cç][aã]o|crimin|penal|civil|tribut|previd|trabalho|empresarial|ambiental|urban|elei|human|noções|no[cç][õo]es|raciocinio)/i;
  const reCargo = /^(?:cargo|emprego|cargo\/especialidade|cargo\/[áa]rea)\s*(?:n?[º°o.]?\s*\d+)?\s*[:\-–—]\s*(.{4,120})$/i;
  const reCargoN = /^cargo\s+\d+\s*[:\-–—]?\s*(.{4,120})$/i;
  const cargos = []; const comuns = []; let atual = null, dentro = false, modo = null;
  linhas.forEach(l => {
    const mc = reCargo.exec(l) || reCargoN.exec(l);
    if(mc){
      const nome = mc[1].replace(/\s*\(?\d+\s*vagas?\)?.*$/i, '').replace(/[.;:]+$/, '').replace(/\s+/g, ' ').trim();
      if(nome.length >= 4){ atual = cargos.find(x => x.nome.toLowerCase() === nome.toLowerCase()); if(!atual){ atual = { nome, materias: [] }; cargos.push(atual); } if(dentro) modo = 'cargo'; return; }
    }
    if(/^conhecimentos\s+(b[áa]sicos|gerais|comuns)/i.test(l) && l.length < 80){ dentro = true; modo = 'comum'; }
    else if(/^conhecimentos\s+(espec[ií]ficos|especializados)/i.test(l) && l.length < 80){ dentro = true; modo = 'cargo'; }
    else if(/^(conte[úu]do program[áa]tico|disciplinas?|l[íi]ngua portuguesa|legisla[cç][aã]o)/i.test(l) && l.length < 80){ if(!dentro) modo = atual ? 'cargo' : 'comum'; dentro = true; }
    if(!dentro) return;
    const lim = l.replace(/^[\d.\-•*▪►]+\s*/, '').replace(/[:.;]+$/, '').trim();
    if(lim.length < 4 || lim.length > 70 || !/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(lim) || /\d{3,}/.test(lim) || /^(edital|p[áa]gina|anexo|item|art)/i.test(lim) || /^conhecimentos\s+(b[áa]sicos|gerais|espec[ií]ficos|especializados|comuns)$|^conte[úu]do|^disciplinas?$/i.test(lim)) return;
    if(!reMat.test(lim)) return;
    const alvo = (modo === 'cargo' && atual) ? atual.materias : comuns;
    if(!alvo.includes(lim) && !comuns.includes(lim)) alvo.push(lim);
  });
  r.cargos = cargos.slice(0, 30); r.comuns = comuns.slice(0, 40); r.materias = comuns.slice(0, 40);
  const est = editalEstruturado(linhas);
  if(est){ r.cargos = est.cargos; r.comuns = est.comuns; r.materias = est.comuns; r.qtdComuns = est.qtdComuns; r.topicosComuns = est.topComuns; }
  r.qtdComuns = r.qtdComuns || {};
  if(est && r.cargos[0]) r.cargo = r.cargos[0].nome; else if(!r.cargo && r.cargos[0]) r.cargo = r.cargos[0].nome;
  // itens soltos úteis
  const add = (rot, re) => { const m = re.exec(t); if(m) r.itens.push([rot, m[0].replace(/\s+/g, ' ').trim().slice(0, 260)]); };
  add('Requisito', /requisito:\s*[^.]{5,260}/i);
  const mTot = /\bTotal\s+(\d{2,3})\s+-\s+[\d.,]+/.exec(t); if(mTot) r.itens.push(['Objetiva', `${mTot[1]} questões de múltipla escolha`]);
  add('Duração da objetiva', /prova objetiva ter[áa] dura[cç][aã]o[^.]{5,120}/i);
  add('Discursiva', /prova discursiva ter[áa] dura[cç][aã]o[^.]{5,120}/i);
  add('Inscrições', /inscri[cç][õo]es[^\n]{0,30}(?:de|at[ée]|das?)\s*\d{1,2}[^\n.]{0,80}/i);
  add('Validade', /prazo de validade[^.]{5,160}/i);
  return r;
}
async function editalLerArquivo(file){
  const nome = (file.name || '').toLowerCase();
  if(/\.pdf$/.test(nome) || file.type === 'application/pdf'){
    if(typeof pdfjsLib === 'undefined') throw new Error('A leitura de PDF não carregou (sem conexão?). Cole o texto do edital ou recarregue a página.');
    const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
    let txt = ''; const max = Math.min(pdf.numPages, 120);
    for(let i = 1; i <= max; i++){
      const c = await (await pdf.getPage(i)).getTextContent(); let y = null, lin = '';
      let fimX = null; c.items.forEach(it => { const yy = it.transform[5], xx = it.transform[4]; if(y !== null && Math.abs(yy - y) > 2){ txt += lin.trim() + '\n'; lin = ''; fimX = null; } y = yy; lin += ((fimX !== null && xx - fimX < 1.5) ? '' : (lin ? ' ' : '')) + it.str; fimX = xx + (it.width || 0); });
      txt += lin.trim() + '\n';
    }
    return txt;
  }
  return await file.text();
}

/* ---------- janela "Carregar edital" ---------- */
function concursoCargosTexto(c){
  const o = []; if((c.comuns || []).length) o.push('## Comuns a todos os cargos', ...c.comuns);
  (c.cargos || []).forEach(x => { o.push('## Cargo: ' + x.nome, ...(x.materias || [])); });
  return o.join('\n');
}
function concursoCargosDeTexto(t){
  const cargos = []; const comuns = []; let alvo = comuns;
  String(t || '').split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
    const m = /^##\s*(.*)$/.exec(l);
    if(m){ const n = m[1].replace(/^cargo\s*:\s*/i, '').trim(); if(/^comuns/i.test(n)){ alvo = comuns; } else { const x = { nome: n, materias: [] }; cargos.push(x); alvo = x.materias; } return; }
    alvo.push(l);
  });
  return { cargos, comuns };
}
function concursoItensTexto(c){ return (c.itens || []).map(p => p[0] + ': ' + p[1]).join('\n'); }
function concursoItensDeTexto(s){ return String(s || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.indexOf(':'); return i > 0 && i < 40 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : ['Detalhe', l]; }); }
function concursoModal(){
  let el = document.getElementById('concurso-modal');
  if(!el){
    el = document.createElement('div'); el.id = 'concurso-modal'; el.className = 'lei-modal'; el.hidden = true;
    el.innerHTML = `<div class="lei-caixa prova-caixa conc-caixa" role="dialog" aria-label="Carregar edital"><div class="lei-barra"><strong>Carregar edital do concurso</strong><button type="button" class="btn-ui" data-conc-fechar="1" title="Fechar">✕</button></div><div class="lei-corpo" id="concurso-corpo"></div></div>`;
    el.addEventListener('mousedown', e => { if(e.target === el && el.dataset.obrig !== '1') el.hidden = true; });
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && !el.hidden && el.dataset.obrig !== '1') el.hidden = true; });
    document.body.appendChild(el);
  }
  return el;
}
function concursoForm(c){
  const v = x => esc(x == null ? '' : String(x));
  const campo = (id, rot, val, tipo, ph) => `<label class="conc-l"><span>${rot}</span><input id="conc-${id}" type="${tipo || 'text'}" value="${v(val)}" placeholder="${v(ph || '')}"></label>`;
  return `
    <div class="conc-up">
      <label class="side-action-btn compact conc-arq">📄 Escolher edital (PDF ou TXT)<input id="conc-arquivo" type="file" accept=".pdf,.txt,.md,text/plain,application/pdf" hidden></label>
      <button type="button" class="side-action-btn compact" data-conc-colar="1">📋 Colar o texto</button>
      <span id="conc-status" class="conc-st"></span>
    </div>
    <textarea id="conc-colado" class="conc-ta" rows="5" placeholder="Cole aqui o texto do edital" hidden></textarea>
    <div class="conc-grade">
      ${campo('nome', 'Nome do concurso', c.nome)}${campo('orgao', 'Órgão', c.orgao)}
      ${campo('cargo', 'Cargo', c.cargo)}${campo('banca', 'Banca', c.banca)}
      ${campo('data', 'Data da prova', c.data, 'date')}${campo('rotulo', 'Texto da data (ex.: 22/11/2026, manhã)', c.rotulo)}
      ${campo('remuneracao', 'Remuneração inicial', c.remuneracao)}${campo('vagas', 'Vagas', c.vagas)}
      ${campo('link', 'Link do edital / banca', c.link, 'url', 'https://')}
    </div>
    <label class="conc-l"><span>Cargos e matérias (use "## Comuns a todos os cargos" e "## Cargo: nome"; uma matéria por linha)</span><textarea id="conc-cargos" class="conc-ta" rows="9">${v(concursoCargosTexto(c))}</textarea></label>
    <label class="conc-l"><span>Outros detalhes (um por linha, no formato "Rótulo: valor")</span><textarea id="conc-itens" class="conc-ta" rows="5">${v(concursoItensTexto(c))}</textarea></label>
    <div class="conc-acoes">
      <button type="button" class="side-action-btn compact" data-conc-aplicar="1">✔ Aplicar ao site</button>
      <button type="button" class="side-action-btn compact" data-conc-padrao="1" title="Volta ao concurso TCDF 2026">↩ Voltar ao TCDF</button>
    </div>
    <small>A leitura é automática e pode errar: confira os campos antes de aplicar. O texto do edital não é enviado a nenhum servidor.</small>`;
}
function concursoLerForm(){
  const g = id => ((document.getElementById('conc-' + id) || {}).value || '').trim();
  return { nome: g('nome'), orgao: g('orgao'), cargo: g('cargo'), banca: g('banca'), data: g('data'), rotulo: g('rotulo'), remuneracao: g('remuneracao'), vagas: g('vagas'), link: g('link'),
    cargos: concursoCargosDeTexto(g('cargos')).cargos.map(x => Object.assign(x, { qtd: concRascunho.qtd[x.nome] || {}, topicos: concRascunho.top[x.nome] || {} })), qtdComuns: concRascunho.qtdComuns, topicosComuns: concRascunho.topComuns, comuns: concursoCargosDeTexto(g('cargos')).comuns, materias: concursoCargosDeTexto(g('cargos')).comuns, itens: concursoItensDeTexto(g('itens')) };
}
let concRascunho = { qtdComuns: {}, qtd: {}, topComuns: {}, top: {} };
function concursoRascunhoDe(c){ concRascunho = { qtdComuns: Object.assign({}, c.qtdComuns || {}), qtd: {}, topComuns: Object.assign({}, c.topicosComuns || {}), top: {} }; (c.cargos || []).forEach(x => { concRascunho.qtd[x.nome] = Object.assign({}, x.qtd || {}); concRascunho.top[x.nome] = Object.assign({}, x.topicos || {}); }); }
function concursoPreencher(r){
  if(r.cargos){ concursoRascunhoDe(r); }
  Object.keys(r).forEach(k => { if(k === 'cargos' || k === 'comuns' || k === 'materias') return; const el = document.getElementById('conc-' + k); if(!el) return; el.value = Array.isArray(r[k]) ? (k === 'itens' ? concursoItensTexto({ itens: r[k] }) : r[k].join('\n')) : (r[k] || el.value); });
  const ec = document.getElementById('conc-cargos'); if(ec && (r.cargos || r.comuns)) ec.value = concursoCargosTexto(r);
}
async function concursoProcessarTexto(txt, st){
  const r = editalExtrair(txt);
  concursoPreencher(r);
  const ach = ['nome', 'orgao', 'cargo', 'banca', 'data', 'remuneracao'].filter(k => r[k]).length;
  if(st) st.textContent = `Lido: ${ach} de 6 campos principais encontrados. Confira e ajuste.`;
}
function concursoAbrir(){
  const el = concursoModal(); const corpo = document.getElementById('concurso-corpo');
  el.dataset.obrig = ''; el.querySelector('.lei-barra strong').textContent = 'Carregar edital do concurso';
  corpo.onclick = null; corpo.onchange = null; delete corpo.dataset.sel;
  const base = concursosTodos().find(x => x.id === CONC_DB.ativo) || {}; concursoRascunhoDe(CONCURSO.padrao ? {} : base);
  corpo.innerHTML = concursoForm(CONCURSO.padrao ? CONCURSO_PADRAO : Object.assign({}, CONCURSO, base));
  el.hidden = false;
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-conc-abrir],[data-conc-escolher],[data-conc-plano],[data-conc-fechar],[data-conc-colar],[data-conc-aplicar],[data-conc-padrao]'); if(!t) return;
  if(t.hasAttribute('data-conc-abrir')) return concursoAbrir();
  if(t.hasAttribute('data-conc-escolher')) return concursoEscolherAbrir();
  if(t.hasAttribute('data-conc-plano')) return concursoPlanoAbrir();
  if(t.hasAttribute('data-conc-fechar')) { concursoModal().hidden = true; return; }
  if(t.hasAttribute('data-conc-colar')){
    const ta = document.getElementById('conc-colado'); ta.hidden = false; ta.focus();
    if(!ta._ok){ ta._ok = 1; ta.addEventListener('input', () => { clearTimeout(ta._t); ta._t = setTimeout(() => concursoProcessarTexto(ta.value, document.getElementById('conc-status')), 500); }); }
    return;
  }
  if(t.hasAttribute('data-conc-padrao')){
    if(!confirm('Voltar ao concurso TCDF 2026? Os dados do edital carregado serão apagados deste aparelho.')) return;
    concursoSalvar(null); concursoModal().hidden = true; if(typeof render === 'function') render(); return;
  }
  if(t.hasAttribute('data-conc-aplicar')){
    const c = concursoLerForm();
    if(!c.nome){ const s = document.getElementById('conc-status'); if(s) s.textContent = 'Informe pelo menos o nome do concurso.'; return; }
    concursoSalvar(c); concursoModal().hidden = true; concursoEscolherAbrir();      // volta à tela de escolha, com o concurso novo selecionado
  }
});
document.addEventListener('change', async e => {
  if(!e.target || e.target.id !== 'conc-arquivo') return;
  const f = e.target.files && e.target.files[0]; if(!f) return;
  const st = document.getElementById('conc-status'); st.textContent = `Lendo "${f.name}"…`;
  try{ await concursoProcessarTexto(await editalLerArquivo(f), st); }
  catch(err){ st.textContent = 'Não consegui ler o arquivo: ' + (err && err.message ? err.message : err); }
});

/* ---------- textos que dependem do concurso ---------- */
/* destaca palavras-chave do resumo do edital: valores, datas, quantidades e termos decisivos */
function concDestaque(v){
  let h = esc(String(v == null ? '' : v));
  const marca = (re, cls) => { h = h.replace(re, m => '\u0001' + cls + '\u0002' + m + '\u0003'); };
  marca(/R\$\s?[\d.]+(?:,\d{2})?/g, 'k-v');
  marca(/\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/g, 'k-d');
  marca(/\b\d+(?:,\d+)?\s?%/g, 'k-v');
  marca(/\b\d+\s?(?:horas?|h|questões|questão|itens|vagas?|anos?|meses|dias|pontos?)\b/gi, 'k-n');
  marca(/\b(?:eliminatória|classificatória|eliminatório|classificatório|Certo\/Errado|não zerar|dissertação|prorrogável|previsto|mínimo)\b/gi, 'k-p');
  return h.replace(/\u0001(k-[a-z])\u0002/g, '<mark class="$1">').replace(/\u0003/g, '</mark>');
}
function concursoDetalhesHtml(){
  const c = CONCURSO, ico = { 'Concurso':'🏛️', 'Órgão':'🏢', 'Cargo':'💼', 'Banca':'📝', 'Data da prova':'📅', 'Remuneração inicial':'💰', 'Vagas':'👥' };
  const rows = [['Concurso', c.nome], ['Órgão', c.orgao], ['Cargo', c.cargo], ['Banca', c.banca], ['Data da prova', PROVA_TCDF.rotulo], ['Remuneração inicial', c.remuneracao], ['Vagas', c.vagas]]
    .concat(c.itens || [], (c.itensCargo || []).map(p => [p[0] + ' (cargo)', p[1]])).filter(r => r[1]);
  const topo = ['Data da prova', 'Remuneração inicial', 'Vagas', 'Banca'].map(k => rows.find(r => r[0] === k)).filter(Boolean);
  const resto = rows.filter(r => !topo.includes(r));
  const card = r => `<div class="rs-card"><span class="rs-ic" aria-hidden="true">${ico[r[0]] || '•'}</span><span class="rs-l">${esc(r[0])}</span><b class="rs-v">${concDestaque(r[1])}</b></div>`;
  const mats = c.materias || [], qtd = c.qtd || {};
  return `<div class="rs">${c.preEdital ? '<p class="rs-pre"><span class="tag-pre">Pré-edital</span> <small>Cadastrado a partir de um edital anterior, como referência para o próximo concurso do cargo.</small></p>' : ''}
    ${topo.length ? `<div class="rs-cards">${topo.map(card).join('')}</div>` : ''}
    <dl class="rs-lista">${resto.map(r => `<div class="rs-lin"><dt>${esc(r[0])}</dt><dd>${concDestaque(r[1])}</dd></div>`).join('')}</dl>
    ${mats.length ? `<div class="rs-tit">Matérias do edital${Object.keys(qtd).length ? ' <small>itens na prova</small>' : ''}</div><div class="rs-mats">${mats.map(m => `<span class="rs-mat">${esc(m)}${qtd[m] ? `<b>${concNum(qtd[m])}</b>` : ''}</span>`).join('')}</div>` : ''}
    <p class="rs-nota">Dados lidos do edital: confira no documento oficial${c.link ? ' (link na barra lateral)' : ''}.</p></div>`;
}
const MOTIVACAO_GERAL = [
  'Constância vence intensidade: um pouco todo dia leva mais longe do que um dia heroico.',
  'O erro de hoje é o acerto do dia da prova.',
  'Leia o item inteiro antes de decidir. A pressa custa pontos.',
  'Revisar vale mais do que ver matéria nova perto da prova.',
  'Caderno de erros: seus pontos mais fáceis de ganhar estão ali.',
  'Respire. Uma questão de cada vez, até o fim da lista.',
  'Você está mais perto da vaga do que ontem.',
  'Cuide do corpo: água, sono e uma caminhada ajudam a memória.',
  'Desconfie dos absolutos: sempre, nunca, somente, exclusivamente.',
  'A banca cobra a letra da lei. Volte ao texto antes de decidir.',
  'Treine no ritmo da prova: tempo também é matéria.',
  'Mais uma semana de consistência e você nota a diferença.'
];
function concursoMotivacao(dias){
  const c = CONCURSO;
  if(dias < 0) return 'Prova realizada. Obrigado pelo esforço: o resultado vem do que você construiu.';
  if(dias === 0) return 'É hoje! Respire fundo, leia com calma e confie no seu preparo.';
  if(dias === 1) return 'Amanhã é o dia. Revise de leve, durma cedo e confie no que estudou.';
  const L = MOTIVACAO_GERAL.slice();
  if(c.cargo) L.push(`Cargo de ${c.cargo}: o estudo de hoje já é parte do seu trabalho de amanhã.`);
  if(c.remuneracao) L.push(`Remuneração inicial de ${c.remuneracao}: foco na rotina.`);
  if(c.banca) L.push(`Estude no estilo da ${c.banca}: treine com as questões dela.`);
  return L[((dias % L.length) + L.length) % L.length];
}

/* ---------- comparação do cargo com as listas que já existem ---------- */
const CONC_CATALOGO = [
  { slug: 'constitucional', mat: 'Constitucional', nome: 'Direito Constitucional', n: 250, dir: ['constitucional', 'constituicao'], rel: [] },
  { slug: 'administrativo-geral', mat: 'Administrativo (geral)', mat2: ['D. Administrativo'], nome: 'Administrativo (geral)', n: 500, dir: ['direito administrativo', 'atos administrativos', 'poderes administrativos'], rel: ['administrativo'] },
  { slug: 'adm-geral-pub', mat: 'Adm Geral & Pub', nome: 'Adm Geral & Pub (administração geral e pública)', n: 200, dir: ['administracao publica', 'administracao geral', 'gestao publica'], rel: ['administracao'] },
  { slug: 'adm-8429', mat: 'Adm (Lei nº 8.429; nº 9.784; nº 2.834)', nome: 'Adm: Lei 8.429, 9.784 e 2.834', n: 200, dir: ['improbidade', 'processo administrativo', '8.429', '9.784', '2.834'], rel: ['direito administrativo'] },
  { slug: 'adm-lgpd-lai', mat: 'Adm (LGPD + LAI)', nome: 'Adm: LGPD + LAI', n: 203, dir: ['lgpd', 'protecao de dados', 'acesso a informacao', 'lei de acesso', 'transparencia', 'ouvidoria', '13.709', '12.527'], rel: ['direito administrativo'], prefixos: { '13.709': 'LGPD', '12.527': 'LAI' } },
  { slug: 'afo', mat: 'AFO', nome: 'AFO', n: 300, dir: ['orcamento', 'financas publicas', 'administracao financeira', 'afo', 'responsabilidade fiscal', 'lrf', 'contabilidade publica', 'direito financeiro'], rel: [] },
  { slug: 'contabilidade-publica', mat: 'Contabilidade Pública', nome: 'Contabilidade Pública', n: 0, dir: ['contabilidade publica'], rel: [] },
  { slug: 'direito-financeiro', mat: 'Direito Financeiro', nome: 'Direito Financeiro', n: 0, dir: ['direito financeiro'], rel: [] },
  { slug: 'analise-dados-ia', mat: 'Analise Dados IA', nome: 'Análise de Dados e IA', n: 200, dir: ['analise de dados', 'inteligencia artificial', 'ciencia de dados', 'estatistica', 'business intelligence'], rel: ['informatica', 'tecnologia da informacao'] },
  { slug: 'conhec-df', mat: 'Conhec. DF', nome: 'Conhecimentos do DF', n: 203, dir: ['conhecimentos do distrito federal', 'realidade do distrito federal', 'historia do distrito federal', 'geografia do distrito federal', 'atualidades do distrito federal', 'conhecimentos do df', 'acerca do distrito federal', 'politica para mulheres'], rel: ['distrito federal'] },
  { slug: 'contratos', mat: 'Contratos', nome: 'Gestão e Fiscalização de Contratos', n: 200, dir: ['gestao de contratos', 'fiscalizacao de contratos', 'contratos administrativos'], rel: ['licitacoes'] },
  { slug: 'd-tributario', mat: 'D.Tributário', nome: 'Direito Tributário', n: 300, dir: ['tributario', 'tributos', 'codigo tributario', 'legislacao tributaria'], rel: ['financas publicas'] },
  { slug: 'decreto-44330', mat: 'Decreto 44.330', nome: 'Decreto 44.330', n: 53, dir: ['44.330', '44330'], rel: [] },
  { slug: 'direito-civil', mat: 'Direito Civil', nome: 'Direito Civil', n: 233, dir: ['direito civil', 'codigo civil'], rel: [] },
  { slug: 'in5', mat: 'IN nº 5', nome: 'IN nº 5', n: 100, dir: ['instrucao normativa 5', 'instrucao normativa n 5', 'in 5', 'in n 5', 'terceirizacao'], rel: ['contratos'] },
  { slug: 'licitacoes-contratos', mat: 'Licitações e contratos administrativos', nome: 'Licitações e contratos administrativos', n: 0, dir: ['licitacoes e contratos administrativos', 'licitacoes e contratos'], rel: [] },
  { slug: 'lei-distrital', mat: 'Lei Distrital', nome: 'Lei Distrital nº 4.717/2011', n: 0, dir: ['lei distrital'], rel: [] },
  { slug: 'decreto-distrital', mat: 'Decreto Distrital', nome: 'Decreto Distrital nº 845/1994', n: 0, dir: ['decreto distrital'], rel: [] },
  { slug: 'leis-federais', mat: 'Leis Federais', nome: 'Leis Federais (8.429, 8.137 e 10.028)', n: 0, dir: ['leis federais'], rel: [] },
  { slug: 'lei-14133', mat: 'Lei 14.133 220', nome: 'Lei 14.133/2021 (Licitações)', n: 232, dir: ['14.133', 'licitacoes', 'licitacao', 'licitacoes e contratos'], rel: ['contratos administrativos'] },
  { slug: 'lei-organica-tcdf', mat: 'Lei Orgânica do TCDF', nome: 'Lei Orgânica do TCDF (LC 1/1994)', n: 225, dir: ['lei organica do tcdf', 'lei organica do tribunal de contas', 'lc 1/1994'], rel: ['controle externo', 'tribunal de contas'] },
  { slug: 'lodf', mat: 'LODF', nome: 'LODF', n: 224, dir: ['lei organica do distrito federal', 'lodf', 'lei organica do df'], rel: ['distrito federal'] },
  { slug: 'pdpm', mat: 'PDPM Mulheres', nome: 'PDPM / Mulheres (Lei Maria da Penha)', n: 200, dir: ['maria da penha', 'violencia domestica', 'politicas para mulheres', 'politica para mulheres', 'pdpm'], rel: ['mulher', 'genero'] },
  { slug: 'previdenciario', mat: 'Previdenciário', nome: 'Previdenciário', n: 233, dir: ['previdenciario', 'seguridade social', 'previdencia'], rel: [] },
  { slug: 'primeiros-socorros', mat: 'Primeiros Socorros', nome: 'Primeiros Socorros', n: 100, dir: ['primeiros socorros'], rel: [] },
  { slug: 'reg-interno', mat: 'Reg. Interno', nome: 'Regimento Interno do TCDF', n: 215, dir: ['regimento interno'], rel: ['tribunal de contas', 'controle externo'] },
  { slug: 'rju-lc840', mat: 'RJU LC840', nome: 'RJU (LC 840/2011)', n: 241, dir: ['840', 'regime juridico dos servidores', 'estatuto dos servidores', 'servidores civis'], rel: ['servidores publicos'] }
];
function concNorm(t){ return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9./ ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
function concCatNome(slug){ try{ const e = CONC_CATALOGO.find(x => x.slug === slug); return (typeof RESUMOS_TCDF !== 'undefined' && (RESUMOS_TCDF[slug] || {}).nome) || (e && e.nome) || slug; }catch(_){ return slug; } }
function concEntradaDaMateria(nome){ const nm = concNorm(nome); return CONC_CATALOGO.find(x => concNorm(x.mat) === nm || (x.mat2 || []).some(y => concNorm(y) === nm)) || null; }
function concCatQtd(e){
  try{ const nm = concNorm(e.mat); const n = ALL_QUESTIONS.filter(q => !q.duplicataOculta && concNorm(q.materia) === nm).length; if(n) return n; }catch(_){}
  return e.n;
}
/* retorna { diretas:[entradas], relacionadas:[entradas] } para uma matéria do edital */
function concursoCompararMateria(m){
  const t = ' ' + concNorm(m) + ' '; const dir = [], rel = [];
  try{ if((CONCURSO.semListaMaterias || []).some(x => concNorm(x) === concNorm(m))) return { diretas: [], relacionadas: [], vizinhas: [] }; }catch(_){}      // matéria do edital que o usuário quer separada de qualquer lista da base (fica "FALTA LISTA")
  CONC_CATALOGO.forEach(e => {
    const has = k => { const kk = concNorm(k); return t.includes(' ' + kk + ' ') || (kk.length > 5 && t.includes(kk)); };
    if(e.slug === 'afo' && t.includes(' economia ')) return;      // "Economia e Finanças Públicas" é matéria própria, não a lista de AFO (que tem 'financas publicas' nas palavras-chave)
    const ti = t.includes('tecnologia da informacao');      // contratos de TI: aproveita só em parte a lista de contratos gerais
    if(e.dir.some(has) && !(ti && e.slug === 'contratos')) dir.push(e); else if(e.rel.some(has) || (ti && e.slug === 'contratos' && e.dir.some(has))) rel.push(e);
  });
  return { diretas: dir, relacionadas: dir.length ? [] : rel, vizinhas: rel };      // vizinhas: relacionadas que só mantêm a lista visível
}
/* núcleo do nome de uma lista importada: tira "Banca - " e "- data" e unifica sinônimos (Português = Língua Portuguesa) */
function concNucleo(nome){
  let m = String(nome || ''); try{ if(typeof apostilaMateria === 'function') m = apostilaMateria(m); }catch(_){}
  return concNorm(m).replace(/^lingua /, '');
}
/* todas as palavras do nome da lista (2 ou mais) aparecem no nome da matéria do edital; "DF" vale "Distrito Federal" e artigos/preposições não contam
   (ex.: lista "Auditoria Tributária DF" × "Lei Distrital nº 4.717/2011 (… Carreira de Auditoria Tributária do Distrito Federal)") */
function concPalavrasContidas(nome, alvo){
  const tk = t => String(t).replace(/\bdf\b/g, 'distrito federal').split(' ').filter(w => w.length > 1 && !['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'a', 'o'].includes(w));
  const a = tk(nome), b = new Set(tk(alvo));
  return a.length >= 3 && a.every(w => b.has(w));
}
/* lista importada cujo nome é o de um assunto do edital (ex.: item 13 "Lei Distrital nº 4.717/2011 (…)"): a lista cobre esse assunto e conta como do cargo */
function concListaCasaTopico(nome, titulo){
  const a = concNucleo(nome), b = concNorm(titulo);
  return a.length >= 12 && b.length >= 12 && (a === b || b.includes(a) || a.includes(b));
}
function concTopicosDoCargo(){ try{ return [].concat(...Object.values(CONCURSO.topicos || {})); }catch(_){ return []; } }
/* ligação explícita do concurso (campo listasExtras: matéria do edital → nomes de listas importadas), para quando o nome da matéria não casa com o da lista
   (ex.: RFB "Contabilidade Geral e Avançada" × lista "Contabilidade Geral e de Custos"); sem o campo, nada muda */
function concListaExtra(materia, nucleoLista){
  try{ const ex = (CONCURSO.listasExtras || {})[materia]; return !!ex && ex.some(x => concNucleo(x) === nucleoLista); }catch(_){ return false; }
}
/* listas importadas (fora do catálogo das 20) cujo núcleo bate com a matéria do edital: a lista é da base e vale para qualquer edital */
function concImportadasDaMateria(m){
  const alvo = concNucleo(m); if(!alvo) return [];
  const vistos = new Set(), out = [];
  try{ ALL_QUESTIONS.forEach(q => {
    const nm = q.materia; if(!nm || vistos.has(nm) || q.duplicataOculta) return; vistos.add(nm);
    if(concListaFora(nm)) return;
    if(concEntradaDaMateria(nm)) return;
    const n = concNucleo(nm); if(n && (n === alvo || alvo.includes(n) || n.includes(alvo) || concPalavrasContidas(n, alvo) || concListaExtra(m, n))) out.push({ slug: 'imp:' + concNorm(nm), mat: nm, nome: nm, n: 0, dir: [], rel: [] });
  }); }catch(_){}
  return out;
}
function concursoComparar(c){
  const mats = c.padrao ? [] : (c.materias || []);
  const qt = c.qtd || {}, qn = {}; Object.keys(qt).forEach(k => { qn[concNorm(k)] = qt[k]; });
  const fora = new Set(c.naoCobradas || []);      // listas da base que ESTE edital não cobre (não entram nem como "vizinhas")
  const porNome = new Set(); mats.forEach(m => concursoCompararMateria(m).diretas.forEach(e => porNome.add(e.slug)));      // listas já ligadas por nome: a busca por norma só traz as que sobraram, uma vez
  const linhas = mats.map(m => {
    const r = concursoCompararMateria(m); const imp = concImportadasDaMateria(m); if(imp.length) r.diretas = r.diretas.concat(imp);
    // norma citada nos itens/subitens do edital (ex.: 4.8 "Lei Complementar nº 840/2011") liga a lista da base mesmo que o nome da matéria não a cite
    const txt = ' ' + concNorm(((c.topicos || {})[m] || []).map(x => x.t + ' ' + (x.subs || []).join(' ')).join(' ')) + ' ';
    const semListaM = (c.semListaMaterias || []).some(x => concNorm(x) === concNorm(m));      // matéria separada pelo usuário: nem a norma citada nos itens a liga a uma lista
    if(semListaM) r.diretas = r.diretas.filter(e => String(e.slug).startsWith('imp:'));      // matéria sem lista: nem o nome da matéria a liga a uma lista da base (só lista importada com o nome dela)
    CONC_CATALOGO.forEach(e => {
      const ks = e.dir.filter(k => /\d{2,}|\d\.\d/.test(k)).map(k => '(^|[^0-9.])' + concNorm(k).replace(/\./g, '\\.') + '(?![0-9])');
      if(ks.length && !semListaM && !porNome.has(e.slug) && !r.diretas.includes(e) && new RegExp(ks.join('|')).test(txt)){ r.diretas.push(e); porNome.add(e.slug); (r.norma = r.norma || {})[e.slug] = ks.join('|'); }
    });
    if(fora.size){ r.diretas = r.diretas.filter(e => !fora.has(e.slug)); r.relacionadas = r.relacionadas.filter(e => !fora.has(e.slug)); r.vizinhas = r.vizinhas.filter(e => !fora.has(e.slug)); }
    if(/ licitac/.test(txt)) CONC_CATALOGO.forEach(e => { if((c.tambemMostrar || []).includes(e.slug) && !r.diretas.includes(e)){ (r.explicitas = r.explicitas || []).push(e); if(!r.vizinhas.includes(e)) r.vizinhas.push(e); } });      // escolha do usuário: listas de licitações/contratos ficam visíveis
    /* ligada só pela norma citada no item: não esconde as listas relacionadas pelo nome da matéria (ex.: Noções de Informática cita a LGPD, mas continua relacionada a Análise de Dados) */
    if(r.diretas.length && !(r.norma && r.diretas.every(e => r.norma[e.slug]))) r.relacionadas = [];
    return { materia: m, peso: qn[concNorm(m)] || 0, ...r };
  });
  /* lista visível = ligada por nome/norma (diretas), relacionada ou escolhida pelo concurso (tambemMostrar/mantemVisiveis); "vizinha" (só palavra-chave de outra matéria do edital) conta para a cobertura, mas NÃO mantém a lista visível */
  const usados = new Set(); linhas.forEach(l => l.diretas.concat(l.relacionadas, l.explicitas || []).forEach(e => usados.add(e.slug)));
  (c.mantemVisiveis || []).forEach(sl => usados.add(sl));      // listas da base que continuam visíveis mesmo com a matéria do edital separada (FALTA LISTA)
  return { linhas, usados, cobertas: linhas.filter(l => l.diretas.length).length, parciais: linhas.filter(l => !l.diretas.length && l.relacionadas.length).length, semLista: linhas.filter(l => !l.diretas.length && !l.relacionadas.length) };
}
function concursoAbrirMateriaQuestoes(slug){
  const e = CONC_CATALOGO.find(x => x.slug === slug); if(!e) return false;
  const m = (typeof materiasDisponiveis === 'function' ? materiasDisponiveis() : []).find(x => concNorm(x) === concNorm(e.mat));
  if(!m) return false;
  STATE.materia = m; STATE.tema = 'todos'; STATE.viewImportar = false; STATE.viewAuditoria = false;
  const el = document.getElementById('concurso-plano'); if(el) el.hidden = true;
  if(typeof render === 'function') render(); return true;
}
function concursoCompat(c){
  const cmp = concursoComparar(c || CONCURSO), n = cmp.linhas.length;
  const comPeso = cmp.linhas.some(l => l.peso > 0), w = l => comPeso ? (l.peso || 0) : 1;
  const tot = cmp.linhas.reduce((a, l) => a + w(l), 0);
  const ok = cmp.linhas.reduce((a, l) => a + w(l) * (l.diretas.length ? 1 : (l.relacionadas.length ? 0.5 : 0)), 0);
  return { cmp, n, comPeso, totalQuestoes: tot, pct: tot ? Math.round(ok / tot * 100) : 0 };
}
/* marca nas matérias da base: ★ cobrada no cargo, ◐ relacionada */
function concursoMarca(nomeMateria){
  if(CONCURSO.padrao) return '';
  const cmp = concursoComparar(CONCURSO);
  const e = concEntradaDaMateria(nomeMateria);
  if(!e) return '';
  const dir = cmp.linhas.some(l => l.diretas.includes(e)), rel = cmp.linhas.some(l => l.relacionadas.includes(e));
  return dir ? ' <span class="conc-star" title="Cobrada no seu cargo">★</span>' : (rel ? ' <span class="conc-star rel" title="Relacionada a uma matéria do seu cargo">◐</span>' : ' <span class="conc-star off" title="Não cobrada no seu cargo">·</span>');
}
function concursoPlanoHtml(){
  const c = CONCURSO, cmp = concursoComparar(c);
  const btn = e => `<span class="conc-lst"><b>${esc(concCatNome(e.slug))}</b> <small>${concCatQtd(e)} questões</small> <button type="button" class="prova-det-btn" data-conc-resumo="${esc(concCatNome(e.slug))}">📖 Resumo</button> <button type="button" class="prova-det-btn" data-conc-quest="${esc(e.slug)}">📝 Questões</button></span>`;
  let h = `<div class="conc-cab"><div><b>${esc(c.nome)}</b><br><small>${esc(c.orgao || '')}${c.banca ? ' · ' + esc(c.banca) : ''}</small></div><button type="button" class="side-action-btn compact" data-conc-escolher="1">🎯 Trocar concurso/cargo</button></div>`;
  if(c.padrao){
    h += `<p>Concurso padrão: <b>TCDF</b>. Todas as listas abaixo já são dele (${CONC_CATALOGO.length} matérias).</p><div class="conc-lista">${CONC_CATALOGO.map(btn).map(x => `<div class="conc-linha">${x}</div>`).join('')}</div>`;
    return h;
  }
  h += `<div class="conc-cargo-sel">Cargo: <b>${esc(c.cargo || '(não informado)')}</b></div>`;
  if(!cmp.linhas.length) return h + `<p>Este cargo ainda não tem matérias cadastradas. Abra <b>Carregar edital</b> e preencha "Cargos e matérias".</p><button type="button" class="side-action-btn compact" data-conc-abrir="1">📄 Carregar/editar edital</button>`;
  const cp = concursoCompat(c);
  h += `<div class="conc-compat"><div class="conc-compat-t">Compatibilidade da base com o cargo: <b>${cp.pct}%</b>${cp.comPeso ? ` <small>(ponderada pelas ${cp.totalQuestoes} questões da prova)</small>` : ''}</div><div class="conc-barra"><i style="width:${cp.pct}%"></i></div></div>`;
  h += `<p class="conc-resumo">✅ <b>${cmp.cobertas}</b> de ${cmp.linhas.length} matérias com lista pronta · 🟡 <b>${cmp.parciais}</b> parcial · ❌ <b>${cmp.semLista.length}</b> sem lista</p>`;
  h += `<table class="conc-tab"><thead><tr><th>Matéria do edital</th>${cp.comPeso ? '<th>Questões</th>' : ''}<th>Situação</th><th>Listas que você já tem</th></tr></thead><tbody>`;
  cmp.linhas.forEach(l => {
    const st = l.diretas.length ? '✅ coberta' : (l.relacionadas.length ? '🟡 parcial' : '❌ sem lista');
    const lst = l.diretas.concat(l.relacionadas).map(btn).join('<br>') || '<small>Importar um .md desta matéria (aba Importar)</small>';
    h += `<tr class="${l.diretas.length ? 'conc-ok' : (l.relacionadas.length ? 'conc-par' : 'conc-sem')}"><td>${esc(l.materia)}</td>${cp.comPeso ? `<td>${l.peso ? concNum(l.peso) : '—'}</td>` : ''}<td>${st}</td><td>${lst}</td></tr>`;
  });
  h += `</tbody></table>`;
  const fora = CONC_CATALOGO.filter(e => !cmp.usados.has(e.slug));
  if(fora.length) h += `<details class="conc-fora"><summary>Listas existentes que o cargo não cobra (${fora.length})</summary>${fora.map(e => `<div class="conc-linha">${btn(e)}</div>`).join('')}</details>`;
  return h;
}
function concursoPlanoAbrir(){
  let el = document.getElementById('concurso-plano');
  if(!el){
    el = document.createElement('div'); el.id = 'concurso-plano'; el.className = 'lei-modal'; el.hidden = true;
    el.innerHTML = `<div class="lei-caixa prova-caixa conc-caixa" role="dialog" aria-label="Plano de estudo do cargo"><div class="lei-barra"><strong>Plano de estudo do cargo</strong><button type="button" class="btn-ui" data-conc-fechar="1" title="Fechar">✕</button></div><div class="lei-corpo" id="concurso-plano-corpo"></div></div>`;
    el.addEventListener('mousedown', e => { if(e.target === el) el.hidden = true; });
    el.addEventListener('click', e => {
      const r = e.target.closest && e.target.closest('[data-conc-resumo]'); const q = e.target.closest && e.target.closest('[data-conc-quest]');
      if(r && typeof reta7AbrirResumo === 'function'){ el.hidden = true; reta7AbrirResumo(r.dataset.concResumo); }
      if(q && !concursoAbrirMateriaQuestoes(q.dataset.concQuest)){ alert('Esta lista ainda não foi importada neste aparelho. Importe o .md da matéria na aba Importar.'); }
    });
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && !el.hidden) el.hidden = true; });
    document.body.appendChild(el);
  }
  document.getElementById('concurso-plano-corpo').innerHTML = concursoPlanoHtml();
  el.hidden = false;
}

/* ---------- tela independente: escolher concurso e cargo (antes da plataforma; obrigatória após o login) ---------- */
let CONC_TELA_ABERTA = false;      // aberta de novo pelo usuário (já havia escolhido)
let CONC_SEL = null, CONC_SEL_CARGO = '';
/* sequência: login (tela 1) -> escolha do concurso/cargo com o resumo do edital (tela 2, a cada login) -> plataforma (tela 3) */
function concursoSessaoOk(){ try{ return sessionStorage.getItem('ia_conc_sessao') === '1'; }catch(_){ return false; } }
function concursoSessaoMarcar(v){ try{ if(v) sessionStorage.setItem('ia_conc_sessao', '1'); else sessionStorage.removeItem('ia_conc_sessao'); }catch(_){} }
function concursoTelaAtiva(){ return !CONC_DB.escolhido || CONC_TELA_ABERTA || !concursoSessaoOk(); }
function concursoEscolherAbrir(){
  CONC_TELA_ABERTA = true; CONC_SEL = CONC_DB.ativo || 'padrao'; CONC_SEL_CARGO = CONC_DB.cargo || '';
  ['concurso-plano', 'prova-modal'].forEach(id => { const el = document.getElementById(id); if(el) el.hidden = true; });
  if(typeof render === 'function') render();
}
function concursoCompatDe(c, cargo){
  const cgo = (c.cargos || []).find(x => x.nome === cargo) || {};
  const tmp = Object.assign({}, c, { padrao: false, cargo, materias: concursoMateriasDoCargo(c, cargo), qtd: Object.assign({}, c.qtdComuns || {}, cgo.qtd || {}) });
  return concursoCompat(tmp);
}
function concursoTelaHtml(){
  if(CONC_SEL === null){ CONC_SEL = CONC_DB.ativo || 'padrao'; CONC_SEL_CARGO = CONC_DB.cargo || ''; }
  const todos = [CONCURSO_PADRAO].concat(concursosTodos());
  if(!CONC_SEL || !todos.some(x => x.id === CONC_SEL)) CONC_SEL = CONC_DB.ativo || 'padrao';
  const c = todos.find(x => x.id === CONC_SEL) || CONCURSO_PADRAO;
  const ehPadrao = c.id === 'padrao';
  const cargos = ehPadrao ? [] : (c.cargos || []);
  if(!ehPadrao && cargos.length && !cargos.some(x => x.nome === CONC_SEL_CARGO)) CONC_SEL_CARGO = cargos[0].nome;
  const d = concursoDataObj(c.data); const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const dias = d ? Math.round((d - hoje) / 86400000) : null;
  const cont = dias === null ? 'data a definir' : (dias > 1 ? `faltam <b>${dias} dias</b>` : (dias === 1 ? 'falta <b>1 dia</b>' : (dias === 0 ? '<b>é hoje</b>' : 'prova realizada')));
  const sigla = x => ((String(x.nome || '').match(/\b([A-ZÀ-Ú]{3,7})\s+20\d\d/) || [])[1]) || String(x.orgao || x.nome || '').split(/[\s(]/)[0];
  const dataCurta = x => { const o = concursoDataObj(x.data); return o ? o.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : ''; };
  const qComuns = concNum(Object.values(c.qtdComuns || {}).reduce((a, b) => a + b, 0));
  const comuns = (c.comuns || []).map(m => `<li>${esc(m)}${(c.qtdComuns || {})[m] ? ` <small>· ${concNum(c.qtdComuns[m])} questões</small>` : ''}</li>`).join('');
  const dataTxt = String(c.rotulo || '').replace(/\s*\(.*\)\s*$/, ''), detTxt = (/\((.*)\)\s*$/.exec(c.rotulo || '') || [])[1] || '';
  const diasTxt = c.preEdital ? 'pré-edital' : dias === null ? 'data a definir' : (dias > 1 ? `faltam ${dias} dias` : (dias === 1 ? 'falta 1 dia' : (dias === 0 ? 'é hoje' : 'prova realizada')));
  const tile = (r, v, sub, extra) => v ? `<div class="cx-t ${extra || ''}"><span><i class="cx-ti" aria-hidden="true">${({ 'Prova':'📅', 'Remuneração':'💰', 'Vagas':'👥', 'Cargo':'🎯', 'Cargos':'🎯' })[r] || '•'}</i>${esc(r)}</span><b>${esc(v)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>` : '';
  const cardsCargo = cargos.map(g => {
    const cp = concursoCompatDe(c, g.nome), qEsp = concNum(Object.values(g.qtd || {}).reduce((a, b) => a + b, 0)), req = (g.itens || []).find(i => i[0] === 'Requisito'), nm = (g.materias || []).length;
    const sel = g.nome === CONC_SEL_CARGO, cor = cp.pct >= 60 ? 'alto' : (cp.pct >= 30 ? 'medio' : 'baixo');
    return `<label class="cx-cargo ${sel ? 'sel' : ''}"><input type="radio" name="ct-cargo" value="${esc(g.nome)}" ${sel ? 'checked' : ''}>
      <span class="cx-cargo-topo"><b>${esc(g.nome.split(' — ').pop())}</b><em class="cx-pct ${cor}" title="Quanto da prova deste cargo já tem questões na plataforma">${cp.pct}%</em></span>
      <i class="cx-barra"><u class="${cor}" style="width:${cp.pct}%"></u></i>
      ${req ? `<small class="cx-req" title="${esc(req[1])}">${esc(req[1])}</small>` : ''}
      <small class="cx-meta">${nm} matéria${nm === 1 ? '' : 's'} específica${nm === 1 ? '' : 's'}${qEsp ? ' · ' + qEsp + ' questões' : ''}</small></label>`;
  }).join('');
  /* cor do selo pelo status: pré-edital (amarelo), prova já realizada = finalizado (vermelho), demais = vigente (verde) */
  const hoje0 = new Date(); hoje0.setHours(0, 0, 0, 0);
  const statusDe = x => { if(x.preEdital) return ['pre', 'Pré-edital']; const d = concursoDataObj(x.data); return (d && d < hoje0) ? ['fin', 'Finalizado'] : ['vig', 'Vigente']; };
  const chips = todos.map(x => { const st = statusDe(x); return `<button type="button" class="cx-chip cx-st-${st[0]} ${x.id === CONC_SEL ? 'sel' : ''}" title="${esc(x.nome)} · ${st[1]}" data-ct-conc="${esc(x.id)}" <b>${esc(sigla(x))}</b>${x.preEdital ? '<em class="tag-pre">Pré-edital</em>' : ''}<small>${esc(dataCurta(x))}${x.banca ? ' · ' + esc(x.banca) : ''}</small></button>`; }).join('');
  const podeExcluir = !ehPadrao;
  const usuario = (typeof USUARIO_ATUAL !== 'undefined' && USUARIO_ATUAL) ? USUARIO_ATUAL : null;
  const cargoSel = ehPadrao ? '' : String(CONC_SEL_CARGO || '').split(' — ').pop();
  const gSel = cargos.find(x => x.nome === CONC_SEL_CARGO) || null;
  const matRow = (nome, qtd, comum) => {
    const r = concursoCompararMateria(nome), st = r.diretas.length ? ['ok', 'lista pronta'] : (r.relacionadas.length ? ['par', 'parcial'] : ['sem', 'sem lista']);
    return `<li class="cx-mat ${comum ? 'comum' : ''}"><span class="cx-mat-n">${esc(nome)}</span>${comum ? '<em class="cx-tag-comum">comum</em>' : ''}<span class="cx-mat-q">${qtd ? concNum(qtd) + ' q.' : ''}</span><span class="cx-mat-s ${st[0]}" title="Situação na base da plataforma">${st[1]}</span></li>`;
  };
  const totMat = (c.comuns || []).length + (gSel ? (gSel.materias || []).length : 0);
  const materiasHtml = (!ehPadrao && totMat) ? `<details class="cx-det" open><summary>Matérias do edital <small>${totMat} no total · ${(c.comuns || []).length} comuns (verde) + ${gSel ? (gSel.materias || []).length : 0} do cargo</small></summary>
      <ul class="cx-mats">${(c.comuns || []).map(m => matRow(m, (c.qtdComuns || {})[m], true)).join('')}${gSel ? (gSel.materias || []).map(m => matRow(m, (gSel.qtd || {})[m], false)).join('') : ''}</ul></details>` : '';
  const itensHtml = (c.itens || []).length ? `<details class="cx-det"><summary>Edital e regras <small>${c.itens.length} itens</small></summary><dl>${c.itens.map(p => `<dt>${esc(p[0])}</dt><dd>${esc(p[1])}</dd>`).join('')}</dl></details>` : '';
  return `<div class="cx-tela"><div class="cx-caixa">
    <header class="cx-top"><img src="img/logo-ia-concurseira.png" alt="IA Concurseira" class="cx-logo"><div class="cx-tit"><h1>IA Concurseira</h1><p>${CONC_TELA_ABERTA ? 'Trocar de concurso ou cargo' : (CONC_DB.escolhido ? 'Confirme o concurso e o cargo para entrar' : 'Escolha o concurso e o cargo para começar')}</p></div>
      <div class="cx-user"><button type="button" class="cx-tema" data-ct-tema="1" title="Alternar modo claro/escuro" aria-label="Alternar modo claro ou escuro"><span aria-hidden="true">${document.body.classList.contains('theme-light') ? '🌙' : '☀️'}</span></button>${usuario ? (() => { const nm = String(usuario.nome || usuario.email || '').trim(), ini = nm.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || '?'; return `<div class="cx-conta" title="${esc(usuario.email || nm)}"><span class="cx-av" aria-hidden="true">${esc(ini)}</span><span class="cx-nome">${esc(nm)}</span><button type="button" class="cx-sair" data-ct-sair="1" title="Sair da conta" aria-label="Sair da conta"><span aria-hidden="true">⎋</span> Sair</button></div>`; })() : ''}</div></header>
    <ol class="cx-passos" aria-label="Etapas"><li class="on"><b>1</b> Concurso</li><li class="${(ehPadrao || !cargos.length || CONC_SEL_CARGO) ? 'on' : ''}"><b>2</b> Cargo</li><li><b>3</b> Estudar</li></ol>
    <div class="cx-chips" role="tablist" aria-label="Concursos">${chips}</div>
    <section class="cx-painel">
      <div class="cx-cab"><div><h2>${esc(c.nome)}${c.preEdital ? ' <span class="tag-pre">Pré-edital</span>' : ''}</h2><p>${esc(c.orgao || '')}${c.banca ? ' · banca ' + esc(c.banca) : ''}</p></div>
        <span class="cx-dias ${dias !== null && dias >= 0 ? '' : 'off'}">${esc(diasTxt)}</span></div>
      <div class="cx-tiles">${tile('Prova', dataTxt, detTxt)}${tile('Remuneração', c.remuneracao)}${tile('Vagas', c.vagas)}${ehPadrao ? tile('Cargo', 'Analista de Controle Externo', 'Área de Gestão') : tile('Cargos', String(cargos.length), 'escolha abaixo')}</div>
      ${itensHtml}
      ${ehPadrao ? `<details class="cx-det"><summary>Detalhes do edital do TCDF</summary>${provaDetalhesHtml()}</details><p class="cx-ok">✅ Base completa: as 20 matérias do TCDF já estão na plataforma.</p>` : ''}
      ${!ehPadrao && cargos.length ? `<div class="cx-h">Escolha o cargo <small>% = quanto da prova do cargo já tem questões na plataforma</small></div><div class="cx-cargos">${cardsCargo}</div>` : ''}
      ${materiasHtml}
      ${!ehPadrao && !cargos.length ? '<p>Este concurso não tem cargos cadastrados. Use "＋ Edital" para completar.</p>' : ''}
    </section>
    <div class="cx-barra-acao"><div class="cx-sel"><small>${CONC_TELA_ABERTA ? 'Trocando para' : 'Selecionado'}</small><b>${esc(sigla(c))}${cargoSel ? ' · ' + esc(cargoSel) : ''}</b></div>
      <div class="cx-bt">${CONC_TELA_ABERTA ? '<button type="button" class="side-action-btn compact" data-ct-voltar="1">← Voltar</button>' : ''}${podeExcluir ? '<button type="button" class="side-action-btn compact excluir" data-ct-excluir="1" title="Excluir este concurso da lista">🗑 Excluir Concurso</button>' : ''}
      <button type="button" class="btn btn-primary" data-ct-entrar="1">▶ Entrar na plataforma</button></div></div>
  </div></div>`;
}
function concursoTelaBind(){
  const raiz = document.querySelector('.cx-tela'); if(!raiz) return;
  raiz.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-ct-conc],[data-ct-entrar],[data-ct-voltar],[data-ct-excluir],[data-ct-sair],[data-ct-tema]'); if(!t) return;
    if(t.hasAttribute('data-ct-conc')){ CONC_SEL = t.dataset.ctConc; CONC_SEL_CARGO = (CONC_SEL === CONC_DB.ativo) ? CONC_DB.cargo : ''; return render(); }
    if(t.hasAttribute('data-ct-tema')){ if(typeof alternarTema === 'function') alternarTema(); return; }
    if(t.hasAttribute('data-ct-sair')){ if(typeof sairDaContaConfirmar === 'function') sairDaContaConfirmar(); return; }
    if(t.hasAttribute('data-ct-voltar')){ CONC_TELA_ABERTA = false; concursoSessaoMarcar(true); return render(); }
    if(t.hasAttribute('data-ct-excluir')){ if(confirm('Excluir este concurso?\n\nEle sai da sua lista. Suas listas de questões e o progresso não são apagados.' + (concursoEhEmbutido(CONC_SEL) ? '\nO cadastro no código só é removido por pedido ao Claude.' : ''))){ concursoExcluir(CONC_SEL); CONC_SEL = 'padrao'; render(); } return; }
    if(t.hasAttribute('data-ct-entrar')){
      const c = [CONCURSO_PADRAO].concat(concursosTodos()).find(x => x.id === CONC_SEL) || CONCURSO_PADRAO;
      if(c.id !== 'padrao' && (c.cargos || []).length && !CONC_SEL_CARGO){ alert('Escolha o cargo.'); return; }
      CONC_TELA_ABERTA = false; concursoSessaoMarcar(true); concursoEscolher(c.id, c.id === 'padrao' ? '' : CONC_SEL_CARGO); window.scrollTo(0, 0); render();
      if(typeof ativarPerfilDeEstudo === 'function') ativarPerfilDeEstudo();      // progresso e estatísticas deste concurso/cargo
      concursoAvisoTroca(c);
    }
  });
  raiz.addEventListener('change', e => { if(e.target && e.target.name === 'ct-cargo'){ CONC_SEL_CARGO = e.target.value; render(); } });
}
/* outro aparelho já tinha escolhido: sai da tela obrigatória e abre a plataforma com o concurso escolhido */
function concursoAposSync(){
  if(!CONC_DB.escolhido) return;
  try{ if(typeof render === 'function' && APP_INICIADO) render(); }catch(_){}
}

/* ---------- lista de matérias adaptada ao cargo ---------- */
/* chave única "fora do meu cargo": matérias inteiras que o cargo não cobre + questões de assuntos fora do edital */
function foraDoCargoResumo(){
  let materias = 0; try{ materias = concursoListaAdaptada(materiasDisponiveis()).ocultas.length; }catch(_){}
  const questoes = ALL_QUESTIONS.filter(q => q.foraEdital || q.foraAssunto).length;
  return { materias, questoes };
}
function foraDoCargoBotao(){
  const ver = concursoForaVisivel(), r = foraDoCargoResumo(), partes = [];
  if(r.materias) partes.push(r.materias + ' matéria' + (r.materias > 1 ? 's' : ''));
  if(r.questoes) partes.push(r.questoes + (r.questoes > 1 ? ' questões' : ' questão'));
  return `<button type="button" class="conc-fora-bt${ver ? ' on' : ''}" data-conc-fora="1" role="switch" aria-checked="${ver}" title="${ver ? 'Clique para mostrar só as matérias do edital do seu cargo' : 'Clique para mostrar todas as matérias e questões, inclusive as fora do edital do seu cargo' + (partes.length ? ' (' + partes.join(' e ') + ')' : '')}"><span class="cfb-chave" aria-hidden="true"><i></i></span><span class="cfb-txt">${ver ? 'Todas as matérias' : 'Matérias do edital'}</span></button>`;
}
function concursoForaVisivel(){ try{ return localStorage.getItem('ia_conc_fora_v2') === '1'; }catch(_){ return false; } }      // a escolha "mostrar fora do edital" é lembrada entre sessões
/* listas feitas para um concurso só (usuário, 22/12/2026: lista e apostila da RFB são específicas da RFB; não alteram outro concurso): nome da lista -> id do único concurso onde ela fica visível */
const CONC_LISTA_EXCLUSIVA = { 'Contabilidade Geral e Avançada': 'rfb-2026-carreira-tributaria-aduaneira', 'Auditoria': 'rfb-2026-carreira-tributaria-aduaneira', 'Direito Tributário': 'rfb-2026-carreira-tributaria-aduaneira', 'Direito Previdenciário': 'rfb-2026-carreira-tributaria-aduaneira', 'Legislação Tributária': 'rfb-2026-carreira-tributaria-aduaneira', 'Comércio Internacional': 'rfb-2026-carreira-tributaria-aduaneira' };
/* listas que o concurso NÃO usa (campo listasFora do cadastro): não entram como lista da matéria nem ficam visíveis (ex.: RFB × "Auditoria Fiscal do ICMS e do ISS", feita para o edital da SEEC) */
const concListaFora = nome => { try{ return ((CONCURSO && CONCURSO.listasFora) || []).includes(nome); }catch(_){ return false; } };
function concursoMateriaNoCargo(nome, cmp){
  const exclusivo = CONC_LISTA_EXCLUSIVA[nome]; if(exclusivo && exclusivo !== CONCURSO.id) return false;
  if(concListaFora(nome)) return false;
  const nm = concNorm(nome);
  const e = concEntradaDaMateria(nome);
  /* a lista "Licitações e contratos administrativos" (Lei 14.133) só fica no cargo quando o edital cobre licitações/contratos; antes ficava visível em qualquer concurso */
  if(e) return e.slug === 'licitacoes-contratos' ? ['licitacoes-contratos', 'lei-14133', 'contratos'].some(sl => cmp.usados.has(sl)) : cmp.usados.has(e.slug);
  if(/\bd\.?\s*administrativo\s*\(/i.test(String(nome))) return cmp.linhas.some(l => /administrativ/.test(concNorm(l.materia)));   // D. Administrativo (leis): partes de Direito Administrativo; só ficam se o edital tiver essa matéria
  // lista importada por você que não é uma das 20 da base: fica se o nome bater com alguma matéria do edital
  if(/4\.717\/2011/.test(nm)) return concTopicosDoCargo().some(x => /4\.717\/2011/.test(x.t + ' ' + (x.subs || []).join(' ')));      // Lei Distrital 4.717/2011: só quando o edital a cita
  const nn = concNucleo(nome);
  if(concTopicosDoCargo().some(x => concListaCasaTopico(nome, x.t))) return true;
  /* nome da lista × nome da matéria do edital: por palavras inteiras ("penal" não casa "processual penal" por acaso) */
  const pal = (a, b) => a.length >= 4 && (' ' + b + ' ').includes(' ' + a + ' ');
  return cmp.linhas.some(l => { const ln = concNorm(l.materia), lc = concNucleo(l.materia); return ln === nm || pal(ln, nm) || pal(nm, ln) || (nn && lc && (nn === lc || pal(lc, nn) || pal(nn, lc))); });
}
/* para o cargo ativo: quais matérias da base ficam visíveis, quais saem e quais do edital ainda não têm lista */
function concursoListaAdaptada(nomes){
  if(CONCURSO.padrao || !(CONCURSO.materias || []).length) return { adapta: false, visiveis: nomes, ocultas: [], faltantes: [] };
  const cmp = concursoComparar(CONCURSO);
  const visiveis = [], ocultas = [];
  nomes.forEach(n => (concursoMateriaNoCargo(n, cmp) ? visiveis : ocultas).push(n));
  const faltantes = cmp.semLista.map(l => ({ materia: l.materia, peso: l.peso || 0 }));
  return { adapta: true, visiveis, ocultas, faltantes };
}
/* matérias que contam no perfil (estatísticas, cabeçalho): as do cargo; com "mostrar fora do cargo" ligado, todas */
function materiasDoPerfil(){
  const todas = materiasDisponiveis();
  const a = concursoListaAdaptada(todas);
  return (a.adapta && !concursoForaVisivel()) ? a.visiveis : todas;
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-conc-fora],[data-conc-importar]'); if(!t) return;
  if(t.hasAttribute('data-conc-fora')){ try{ localStorage.setItem('ia_conc_fora_v2', concursoForaVisivel() ? '0' : '1'); }catch(_){} try{ marcarDuplicatas(); }catch(_){} if(typeof render === 'function') render(); return; }
  if(t.hasAttribute('data-conc-importar')){ STATE.viewImportar = true; STATE.viewAuditoria = false; STATE.importLog = null; if(typeof render === 'function') render(); }
});


/* ---------- assuntos estritos do edital nas listas prontas ---------- */
const CONC_STOP = new Set('para sobre entre como pela pelo pelas pelos dessa desse desta deste suas seus esta este essa esse numa numa mais menos todos todas cada dentro apos ante ate com sem sob por uma uns umas que dos das nos nas aos'.split(' '));
const CONC_GENERICAS = new Set(['const', 'distr', 'feder', 'norma', 'artig', 'reali', 'gerai', 'conce', 'aspec', 'disposicoes']);
const CONC_SIN = { sangr: 'hemor', sangu: 'hemor' };
const CONC_ALIAS = [[/\blindb\b/gi, ' lei de introducao as normas do direito brasileiro '], [/\blrf\b/gi, ' lei de responsabilidade fiscal '], [/\blgpd\b/gi, ' lei geral de protecao de dados '], [/\bcpc\b/gi, ' codigo de processo civil ']];
function concNum(x){ return Math.round((Number(x) || 0) * 10) / 10; }
/* número da matéria no edital (ex.: "12. "), só quando o concurso o define (campo numMaterias, anexo do SES-DF) */
function concNumMat(nome){ try{ const n = ((typeof CONCURSO !== 'undefined' && CONCURSO.numMaterias) || {})[nome]; return n ? n + '. ' : ''; }catch(_){ return ''; } }
/* Tabela "Estatísticas por matéria" na ordem do anexo do edital (concursos com numMaterias): uma linha por matéria do anexo, com a lista ligada
   dentro dela (estatísticas da lista) ou FALTA LISTA; lista que cobre 2 matérias fica na 1ª e a 2ª mostra "usa a lista X". Devolve null sem numMaterias. */
let CONC_COMPL = {};      // RFB: matéria do edital -> listas complementares (2ª lista da mesma matéria, ex.: Adm LGPD+LAI); os itens que elas cobrem não são FALTA na lista principal
let CONC_MAT_ANEXO = {};      // nome da lista -> matéria do anexo a que ela pertence na tabela (preenchido por concursoLinhasPorAnexo)
function concursoLinhasPorAnexo(linhas, faltam){
  CONC_MAT_ANEXO = {}; CONC_COMPL = {};
  const num = (typeof CONCURSO !== 'undefined' && CONCURSO.numMaterias) || null; if(!num) return null;
  const cmp = concursoComparar(CONCURSO), ordem = Object.keys(num).sort((x, y) => num[x] - num[y]);
  const porLista = {}; linhas.forEach(l => { porLista[concNorm(l.nome)] = l; });
  const dona = {}, out = [], serve = {};      // serve: lista -> matérias do anexo que ela cobre
  ordem.forEach(m => { const cl = cmp.linhas.find(x => x.materia === m); (cl ? cl.diretas.concat(cl.relacionadas) : []).forEach(e => { const k = concNorm(e.mat); if(porLista[k]){ (serve[k] = serve[k] || []); if(!serve[k].includes(m)) serve[k].push(m); } }); });
  /* abasPorMateria (RFB): lista que cobre 2+ matérias do cargo aparece em CADA matéria, com os itens só dela (matEd), em vez de "usa a lista X" */
  const compart = k => !!(CONCURSO && CONCURSO.abasPorMateria) && (serve[k] || []).length > 1;
  ordem.forEach(m => {
    const cl = cmp.linhas.find(x => x.materia === m), rot = num[m] + '. ' + m;
    const ls = cl ? cl.diretas.concat(cl.relacionadas) : [], donas = [], remetidas = [];
    ls.forEach(e => { const k = concNorm(e.mat), row = porLista[k]; if(!row) return;
      if(compart(k)){ donas.push(Object.assign({}, row, { matEd: m, ativa: !!row.ativa && dona[k] === undefined })); if(dona[k] === undefined) dona[k] = m; return; }
      if(dona[k] === undefined || dona[k] === m){ if(dona[k] === undefined){ dona[k] = m; donas.push(row); if(CONCURSO.abasPorMateria && donas.length > 1) (CONC_COMPL[m] = CONC_COMPL[m] || []).push(row.nome); else CONC_MAT_ANEXO[k] = m; /* RFB: 2ª lista da mesma matéria é complementar (ex.: Adm LGPD+LAI em Direito Administrativo): mostra só os itens que citam a norma dela, não os 90 restantes como FALTA */ } } else remetidas.push(row); });
    if(donas.length){ donas.forEach(row => out.push(Object.assign({}, row, { rotulo: donas.length > 1 ? rot + ' — ' + row.nome : rot }))); return; }
    const f = faltam.find(x => x.nome === m) || { nome: m, faltante: true, peso: 0, acertos: 0, erros: 0, pct: 0, respondidas: 0, total: 0, ativa: false };
    out.push(Object.assign({}, f, { rotulo: rot, refLista: remetidas.length ? remetidas[0].nome : '' }));
  });
  linhas.forEach(l => { if(dona[concNorm(l.nome)] === undefined) out.push(l); });      // listas fora das matérias do anexo (ex.: fora do cargo) ficam no fim
  return out;
}
function concCurto(t, n){ t = String(t || ''); n = n || 150; return t.length > n ? t.slice(0, n - 1) + '…' : t; }
function concStems(txt){
  let t0 = String(txt || ''); CONC_ALIAS.forEach(([re, to]) => { t0 = t0.replace(re, to); });
  const out = new Set(); (t0.match(/\b\d{1,3}(?:\.\d{3})?\/\d{4}\b/g) || []).forEach(n => out.add('n:' + n.replace(/\./g, '')));      // número da lei: 101/2000, 6.404/1976
  t0.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\(arts?\.[^)]*\)/g, ' ').split(/[^a-z]+/).forEach(w => {
    if(w.length < 4 || CONC_STOP.has(w)) return; let st = w.slice(0, 5); if(CONC_SIN[st]) out.add(CONC_SIN[st]); if(!CONC_GENERICAS.has(st)) out.add(st);
  });
  return out;
}
function concIntervalos(txt){      // "arts. 53 a 124", "arts. 114 a 116", "art. 5º"
  const r = []; let m; const re = /arts?\.\s*(\d+)[ºo°]?(?:\s*(?:a|ao|até)\s*(\d+)[ºo°]?)?/gi;
  while((m = re.exec(String(txt || '')))) r.push([+m[1], +(m[2] || m[1])]);
  return r;
}
/* o assunto da lista (tema) consta em algum dos tópicos do edital? */
function concursoTemaCasa(tema, itens){
  // assunto numerado que é exatamente um subitem do edital (ex.: "1.1 Conceito", "4.6.1 Conceito"): casa pelo texto inteiro,
  // pois palavras genéricas sozinhas ("conceito") não geram radicais e a lista ficava "fora do edital" mesmo com o número certo
  if(/^\d+(?:\.\d+)+\s/.test(String(tema))){ const sp = x => ' ' + concNorm(x).replace(/\.(?=\s|$)/g, '') + ' ', tn = sp(tema); if(itens.some(it => sp(it.texto || '').includes(tn))) return true; }
  const ts = concStems(tema), ti = concIntervalos(tema);
  return itens.some(it => {
    if(ti.length && concIntervalos(it.texto).some(a => ti.some(b => a[0] <= b[1] && b[0] <= a[1]))) return true;
    for(const w of ts) if(it.stems.has(w)) return true;
    return false;
  });
}
let _concAnaliseCache = null;
function concursoAnaliseAssuntos(){
  if(CONCURSO.padrao || !(CONCURSO.materias || []).length) return null;
  const chave = [CONC_DB.ativo, CONC_DB.cargo, ALL_QUESTIONS.length].join('|');
  if(_concAnaliseCache && _concAnaliseCache.chave === chave) return _concAnaliseCache.v;
  const cmp = concursoComparar(CONCURSO), tp = CONCURSO.topicos || {};
  const temasPorMateria = {}; ALL_QUESTIONS.forEach(q => { (temasPorMateria[q.materia] = temasPorMateria[q.materia] || new Set()).add(q.tema || 'Geral'); });
  const filtro = {};      // matéria da base -> { permitidos:Set, faltam:[...] }
  // matérias criadas pela importação com o nome exato de uma matéria do edital (ex.: "Legislação Tributária") também filtram pelo edital
  const imps = []; cmp.linhas.forEach(l => l.diretas.forEach(e => { if(String(e.slug).startsWith('imp:') && (concNorm(e.mat) === concNorm(l.materia) || concNucleo(e.mat) === concNucleo(l.materia)) && !imps.includes(e)) imps.push(e); }));
  CONC_CATALOGO.concat(imps).forEach(e => {
    const linhas = cmp.linhas.filter(l => l.diretas.includes(e) && (tp[l.materia] || []).length);
    if(!linhas.length) return;                                   // lista só relacionada (ou sem tópicos no edital): não filtra
    const nomes = [e.mat].concat(e.mat2 || []);
    const temas = new Set(); nomes.forEach(n => (temasPorMateria[n] || new Set()).forEach(t => temas.add(t)));
    const itens = [];
    let soNorma = false, pref = null;      // pref: prefixos (LGPD, LAI) das normas da lista que o edital cita
    linhas.forEach(l => {
      const reN = l.norma && l.norma[e.slug] ? new RegExp(l.norma[e.slug]) : null; if(reN && !e.prefixos) soNorma = true;      // lista ligada ao edital pela norma citada: só os itens que citam essa norma
      tp[l.materia].forEach(x => { const texto = x.t + ' ' + (x.subs || []).join(' '); if(reN && !reN.test(' ' + concNorm(texto) + ' ')) return;
        if(reN && e.prefixos){ pref = pref || new Set(); Object.keys(e.prefixos).forEach(k => { if(new RegExp('(^|[^0-9.])' + concNorm(k).replace(/\./g, '\\.') + '(?![0-9])').test(' ' + concNorm(texto) + ' ')) pref.add(e.prefixos[k]); }); }
        itens.push({ materia: l.materia, n: x.n, t: x.t, texto, stems: concStems(texto), reN }); });
    });
    // matéria criada pela importação: o assunto de cada questão já foi trocado pelo "N item do edital"; sem número = fora do edital
    let permitidos = new Set([...temas].filter(t => soNorma || (pref && [...pref].some(p => String(t).startsWith(p + ' '))) || (imps.includes(e) ? /^\d+(?:\.\d+)*\s/.test(t) : concursoTemaCasa(t, itens))));      // lista da norma inteira (ex.: LC 840): todos os assuntos dela são do edital
    /* o concurso pode fixar os assuntos da lista que o edital cobre (assuntosDaLista: { "Lista": ["Assunto", …] } ou "*" para todos), quando o casamento por palavra não basta */
    const fixo = (CONCURSO.assuntosDaLista || {})[e.mat]; if(fixo) permitidos = fixo === '*' ? new Set(temas) : new Set([...temas].filter(t => fixo.includes(t)));
    filtro[e.mat] = { permitidos, todos: temas, itens, nomes };
    (e.mat2 || []).forEach(n => { filtro[n] = filtro[e.mat]; });
  });
  // tópicos do edital que NENHUMA lista ligada à matéria cobre (diretas, relacionadas e vizinhas somam a cobertura)
  const cobertos = new Set();
  cmp.linhas.forEach(l => {
    const its = tp[l.materia] || []; if(!its.length || !l.diretas.length) return;
    const temas = new Set(); l.diretas.concat(l.relacionadas, l.vizinhas || []).forEach(e => [e.mat].concat(e.mat2 || []).forEach(n => (temasPorMateria[n] || new Set()).forEach(t => temas.add(t))));
    its.forEach(x => { const texto = x.t + ' ' + (x.subs || []).join(' '), it = { texto, stems: concStems(texto) }; if([...temas].some(t => concursoTemaCasa(t, [it]))) cobertos.add(l.materia + '|' + x.n); });
  });
  // lista importada com o nome do próprio assunto do edital também cobre esse assunto
  const nomesListas = Object.keys(temasPorMateria).filter(n => !concEntradaDaMateria(n));
  Object.keys(tp).forEach(m => (tp[m] || []).forEach(x => { if(nomesListas.some(n => concListaCasaTopico(n, x.t))) cobertos.add(m + '|' + x.n); }));
  Object.keys(filtro).forEach(k => { const f = filtro[k]; f.faltam = f.itens.filter(it => !cobertos.has(it.materia + '|' + it.n) && !(((CONCURSO.itensRepetidos || {})[it.materia] || []).includes(it.n))).map(it => ({ materia: it.materia, n: it.n, t: it.t })); });
  _concAnaliseCache = { chave, v: filtro };
  return filtro;
}
function concursoMarcarForaDoCargo(){
  ALL_QUESTIONS.forEach(q => { q.foraAssunto = false; });
  const f = concursoAnaliseAssuntos(); if(!f) return;
  const ver = concursoForaVisivel();      // ligado: a questão aparece, só marcada como fora do edital
  ALL_QUESTIONS.forEach(q => { const a = f[q.materia]; if(a && !a.permitidos.has(q.tema || 'Geral')){ q.foraAssunto = true; if(!ver) q.duplicataOculta = true; } });
  // assunto "Fora do edital — …" é fora do edital em qualquer matéria: some com a chave em "Matérias do edital" e volta em "Todas as matérias"
  ALL_QUESTIONS.forEach(q => { if(!q.foraAssunto && typeof ehForaDoEdital === 'function' && String(q.tema || '').startsWith('Fora do edital')){ q.foraAssunto = true; if(!ver) q.duplicataOculta = true; } });
}
/* linhas do edital (item, subitem, em ordem) das matérias do edital ligadas a esta matéria; null se a matéria não segue o edital do cargo */
function concursoEditalLinhas(m){
  try{
    /* concurso com anexo numerado: a matéria do anexo mostra TODOS os seus itens e subitens (nunca só os que citam a norma da lista); o que a lista não cobre fica como FALTA */
    const ma = CONC_MAT_ANEXO[concNorm(m)];
    if(ma && (CONCURSO.topicos || {})[ma]){
      const out = [];
      CONCURSO.topicos[ma].forEach(x => {
        const t = String(x.t).replace(/\s*\.\s*$/, '');
        out.push({ n: String(x.n), label: x.n + ' ' + t, pai: (x.subs || []).length > 0, rep: false });
        const numsSubs = (x.subs || []).map(sb => (String(sb).match(/^(\d+(?:\.\d+)*)\.?\s/) || [])[1]).filter(Boolean);
        (x.subs || []).forEach(sb => { const mm = String(sb).match(/^(\d+(?:\.\d+)*)\.?\s+(.*)$/); if(mm) out.push({ n: mm[1], label: mm[1] + ' ' + mm[2].replace(/\s*\.\s*$/, ''), pai: numsSubs.some(n => n.startsWith(mm[1] + '.')), rep: false }); });
      });
      return out;
    }
    const an = concursoAssuntosDe(m); if(!an || !an.itens || !an.itens.length) return null;
    const mats = []; an.itens.forEach(it => { if(!mats.includes(it.materia)) mats.push(it.materia); });
    const tp = CONCURSO.topicos || {}, out = [];
    mats.forEach(em => {
      if(mats.length > 1) out.push({ cab: em });
      (tp[em] || []).forEach(x => {
        const it = an.itens.find(i => i.materia === em && i.n === x.n); if(an.itens.some(i => i.reN) && !it) return;      // lista ligada por norma: só os itens que citam a norma
        const t = String(x.t).replace(/\s*\.\s*$/, '');
        const soSubs = it && it.reN && !it.reN.test(' ' + concNorm(x.t) + ' ');
        const rep = ((CONCURSO.itensRepetidos || {})[em] || []).includes(x.n);      // assunto que o edital repete em outra matéria e a lista já cobre lá
        out.push({ n: String(x.n), label: x.n + ' ' + t, pai: (x.subs || []).length > 0, rep });
        const numsSubs = (x.subs || []).map(sb => (String(sb).match(/^(\d+(?:\.\d+)*)\.?\s/) || [])[1]).filter(Boolean);      // subitem que tem filhos (ex.: 4.6 com 4.6.1 e 4.6.2) é cabeçalho: a questão cai na folha, então ele não é FALTA
        (x.subs || []).forEach(sb => { if(soSubs && !it.reN.test(' ' + concNorm(sb) + ' ')) return; const mm = String(sb).match(/^(\d+(?:\.\d+)*)\.?\s+(.*)$/); if(mm) out.push({ n: mm[1], label: mm[1] + ' ' + mm[2].replace(/\s*\.\s*$/, ''), pai: numsSubs.some(n => n.startsWith(mm[1] + '.')), rep }); });
      });
    });
    return out;
  }catch(_){ return null; }
}
/* linhas do edital só da matéria `mat` (entre o cabeçalho dela e o próximo), sem o cabeçalho */
/* RFB (flag agrupaLeis): dentro de cada matéria, os itens cujo título termina com a norma entre parênteses ("Improbidade Administrativa (Lei nº 8.429/1992)") vão para o fim, no tópico Legislação, com a numeração original do edital. Só ordem de exibição: o vínculo assunto×item e o FALTA usam a ordem do edital. */
function concAgrupaLeis(rows){
  if(!rows || typeof CONCURSO === 'undefined' || !CONCURSO.agrupaLeis) return rows;
  const RE_LEI = /\((?:Lei(?: Complementar)?|Decreto(?:-Lei)?|LC)\s*n[ºo°.]?\s*[\d.]+[^)]*\)\s*\.?\s*$/i;
  const out = []; let normais = [], leis = [], destino = normais;
  const fecha = () => { normais.forEach(r => out.push(r)); leis.forEach(r => out.push(Object.assign({}, r, { leiGrupo: true }))); normais = []; leis = []; destino = normais; };
  rows.forEach(r => {
    if(r.cab){ fecha(); out.push(r); return; }
    if(!/\./.test(String(r.n))) destino = RE_LEI.test(String(r.label)) ? leis : normais;      // item de 1º nível decide; os subitens seguem o pai
    destino.push(r);
  });
  fecha(); return out;
}
function concLinhasDaMateriaEd(linhasEd, mat){
  const out = []; let dentro = false;
  (linhasEd || []).forEach(L => { if(L.cab){ dentro = (L.cab === mat); return; } if(dentro) out.push(L); });
  return out;
}
/* concurso com abasPorMateria (RFB): lista ligada a 2+ matérias do edital vira uma linha principal por matéria (Direito Tributário, Legislação Tributária…), cada uma com seus itens e seu "faltam N" */
function concExpandirAbas(linhas){
  if(typeof CONCURSO === 'undefined' || !CONCURSO.abasPorMateria) return linhas;
  const out = [];
  linhas.forEach(l => {
    if(l.faltante || l.foraDoCargo || l.matEd){ out.push(l); return; }      // matEd: linha já separada por matéria (concursoLinhasPorAnexo)
    let ed = null; try{ ed = concursoEditalLinhas(l.nome); }catch(_){}
    const cabs = ed ? ed.filter(x => x.cab).map(x => x.cab) : [];
    if(cabs.length < 2){ out.push(l); return; }
    cabs.forEach((c, k) => out.push(Object.assign({}, l, { rotulo: c, matEd: c, ativa: !!l.ativa && k === 0 })));
  });
  return out;
}
function concursoAssuntosDe(matBase){ const f = concursoAnaliseAssuntos(); return f ? (f[matBase] || null) : null; }
function concursoChipFaltam(matBase, soMat){
  const a = concursoAssuntosDe(matBase); if(!a) return '';
  let falt = a.faltam;
  const ma = CONC_MAT_ANEXO[concNorm(matBase)];
  if(ma && (CONCURSO.topicos || {})[ma]){      // anexo numerado: só os itens da matéria do anexo; item que a norma da lista não cita também é FALTA
    const dentro = new Set((a.itens || []).filter(i => i.materia === ma).map(i => String(i.n)));
    falt = a.faltam.filter(x => x.materia === ma).concat(CONCURSO.topicos[ma].filter(x => !dentro.has(String(x.n))).map(x => ({ n: x.n, t: x.t })));
  }
  /* mesma conta da distribuição por assunto: item e subitem folha do edital sem questão (telas.js: concursoFaltantesDaMateria) */
  const folhas = (typeof concursoFaltantesDaMateria === 'function') ? concursoFaltantesDaMateria(matBase, soMat) : null;
  if(folhas) falt = folhas.map(l => { const mm = String(l).match(/^(\d+(?:\.\d+)*)\s+(.*)$/); return { n: mm ? mm[1] : '', t: mm ? mm[2] : l }; });
  if(!falt.length) return '';
  return ` <span class="conc-tag-falta" title="Itens e subitens do edital sem questões nesta lista: ${esc(falt.map(x => x.n + ' ' + x.t).join(' | ').slice(0, 400))}">faltam ${falt.length} ${falt.length > 1 ? 'itens' : 'item'}</span>`;
}

concursoCarregar();


/* ---------- busca geral (botão ao lado de "Todas as matérias"): matérias, assuntos, itens e subitens ---------- */
function buscaGeralIndice(){
  const mats = {}, out = [];
  ALL_QUESTIONS.forEach(q => { if(q.duplicataOculta || !(q.t === 'CE' || q.t === 'MC')) return; const k = q.materia + '||' + (q.tema || 'Geral'); mats[k] = (mats[k] || 0) + 1; });
  const nomes = [...new Set(ALL_QUESTIONS.map(q => q.materia))].filter(Boolean);
  nomes.forEach(m => out.push({ tipo: 'Matéria', m, tema: '', n: ALL_QUESTIONS.filter(q => q.materia === m && !q.duplicataOculta).length, txt: concNorm(m) }));
  Object.keys(mats).forEach(k => { const [m, tema] = k.split('||'); out.push({ tipo: /^\d+(\.\d+)+\.?\s/.test(tema) ? 'Subitem' : (/^\d+\.?\s/.test(tema) ? 'Item' : 'Assunto'), m, tema, n: mats[k], txt: concNorm(m + ' ' + tema) }); });
  return out;
}
function buscaGeralAbrir(){
  let el = document.getElementById('busca-geral-modal'); if(el) el.remove();
  el = document.createElement('div'); el.id = 'busca-geral-modal'; el.className = 'busca-geral-modal';
  el.innerHTML = '<div class="busca-geral-cx" role="dialog" aria-label="Busca geral"><div class="busca-geral-topo"><input type="search" id="busca-geral-in" placeholder="Buscar em todas as matérias, assuntos, itens e subitens…" autocomplete="off"><button type="button" data-busca-fechar="1" aria-label="Fechar">✕</button></div><div id="busca-geral-res" class="busca-geral-res"><p class="busca-geral-dica">Digite ao menos 2 letras.</p></div></div>';
  document.body.appendChild(el);
  const idx = buscaGeralIndice(), inp = el.querySelector('#busca-geral-in'), res = el.querySelector('#busca-geral-res');
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  inp.addEventListener('input', () => {
    const termos = concNorm(inp.value).split(' ').filter(Boolean);
    if(inp.value.trim().length < 2){ res.innerHTML = '<p class="busca-geral-dica">Digite ao menos 2 letras.</p>'; return; }
    const ach = idx.filter(x => termos.every(t => x.txt.includes(t))).slice(0, 80);
    res.innerHTML = ach.length ? ach.map((x, i) => `<button type="button" class="busca-geral-li" data-busca-i="${i}"><span class="busca-geral-tp">${x.tipo}</span><span class="busca-geral-tx">${esc(x.tema || x.m)}${x.tema ? '<small>' + esc(x.m) + '</small>' : ''}</span><span class="busca-geral-n">${x.n}</span></button>`).join('') : '<p class="busca-geral-dica">Nada encontrado.</p>';
    res._ach = ach;
  });
  el.addEventListener('click', ev => {
    if(ev.target === el || ev.target.closest('[data-busca-fechar]')){ el.remove(); return; }
    const b = ev.target.closest('[data-busca-i]'); if(!b || !res._ach) return;
    const x = res._ach[+b.dataset.buscaI]; el.remove();
    if(x.tema){   // assunto/item/subitem: treina só as questões dele
      const qs = questoesDaMateria(x.m).filter(q => (q.tema || 'Geral') === x.tema);
      if(qs.length){ STATE.materia = x.m; setLocalTab(x.m, 'simulado'); STATE.quiz = { queue: shuffle(qs.map(q => q.uid)), idx: 0, respostas: {}, finished: false, materia: x.m, tema: x.tema, origemErros: true }; salvarQuizEmAndamento(); render(); return; }
    }
    STATE.materia = x.m; render();
  });
  document.addEventListener('keydown', function fx(ev){ if(ev.key === 'Escape'){ el.remove(); document.removeEventListener('keydown', fx); } });
  inp.focus();
}
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-busca-geral]'); if(t) buscaGeralAbrir(); });
