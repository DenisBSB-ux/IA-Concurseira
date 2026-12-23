#!/usr/bin/env node
/* NOVO EDITAL: do edital ao carrinho. Dado um concurso (embutido no site ou um JSON de cadastro), lê as questões que já existem (nuvem pública ou listas .md exportadas),
   liga cada item/subitem folha do edital às questões de TODAS as listas (norma citada × campo Artigo/⚖️, ligação curada do concurso e assunto equivalente),
   conta o que já é próprio, o que há em outras listas e o que falta para chegar a 10, e (com --copiar) gera os arquivos de cópia por matéria de destino.
   Só leitura: não altera o site, as listas nem o cadastro. Regras do projeto: mínimo de 10 por item folha, sem teto; cópia só onde o item tem menos de 10 próprias;
   resolução e gabarito intactos, só o Assunto vira o do edital; inéditas só no final (o relatório de lacunas diz quantas faltam).

   Uso:
     node tools/novo_edital.js --concurso <id> [--cargo "parte do nome"] [--fonte nuvem|<pasta|zip>] [--saida pasta] [--copiar] [--vias norma,curada,assunto]
     node tools/novo_edital.js --edital cadastro.json ...   (cadastro no mesmo formato de js/concursos-embutidos.js, para edital ainda não publicado)
   Saída (pasta --saida, padrão ./novo_edital_saida): relatorio.md, relatorio.json e, com --copiar, "Copiadas de outras listas - <destino> - <data> (<n>).md" + relatorio-copias.md. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = require('./prateleira.js');
const carregarSite = require('./harness_site.js');
const nrm = P.nrm;
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const NIVEL = { baixa: 'Baixa incidência', media: 'Média incidência', alta: 'Alta incidência' };
const tendCurta = td => !td ? 'estável' : td.includes('↑') ? 'crescente' : td.includes('↓') ? 'decrescente' : 'estável';

/* ---------- questões (nuvem ou .md) ---------- */
function normasDaResolucao(r){
  const m = String(r || '').match(/⚖️\s*\*\*(?:Art\.?|Artigos?)\s*([\d.]+)[^\n]*?·\s*([^\n]+)/); return m ? { n: +m[1].replace(/\./g, ''), nome: m[2].replace(/\*\*/g, '').trim() } : null;
}
function questaoParaMd(raw, n, assunto){
  const ano = (String(raw.bc || '').match(/\b(19|20)\d{2}\b/g) || []).slice(-1)[0] || raw.ar || '—';
  let md = `## QUESTÃO ${n}\n\n**ID:** ${raw.uid}\n**Banca/Cargo:** ${raw.bc || '—'}\n**Ano:** ${ano} | **Nível:** ${NIVEL[raw.nv] || 'Média incidência'} | **Tendência:** ${tendCurta(raw.td)}\n**Assunto:** ${assunto}\n`;
  if(raw.cob) md += `**Cobrança:** ${raw.cob}\n`;
  /* classificação (armadilha/sinal): mesmos campos do export do site (js/estudo.js gerarMarkdownDaMateria + armEfetiva) */
  const errado = raw.g === 'Errado', ap = String(raw.ap || '').toUpperCase(), as_ = String(raw.as || '').toUpperCase(), sc = String(raw.sc || '').toUpperCase();
  if(raw.t === 'CE' && (errado ? !!ap : !!(ap || sc || raw.ao))){
    if(errado){ md += `**Armadilha:** ${[ap, as_].filter(Boolean).join(' + ')}\n`; if(raw.tr) md += `**Trecho:** ${raw.tr}\n`; if(raw.co) md += `**Correção:** ${raw.co}\n`; if(raw.ex) md += `**Explicação:** ${typeof raw.ex === 'string' ? raw.ex : JSON.stringify(raw.ex)}\n`; }
    else { if(sc) md += `**Sinal:** ${sc}\n`; if(raw.tr) md += `**Trecho:** ${raw.tr}\n`; }
    md += `**Origem da classificação:** ${raw.ao || 'ia'}\n`;
  }
  md += `\n### Enunciado\n${raw.q}\n\n`;
  if(raw.t === 'MC' && Array.isArray(raw.alt)){ md += '### Alternativas\n'; raw.alt.forEach(a => { md += `- **${String(a.letra).toUpperCase()})** ${a.texto}\n`; }); md += `\n**Gabarito:** ${raw.g}\n\n`; }
  else md += `**Gabarito:** ${raw.g}\n\n`;
  return md + `### Resolução\n${raw.r || ''}\n`;
}
function lerQuestoes(fonte, S){
  const Q = []; let u = 0;
  if(fonte === 'nuvem'){
    const n = P.lerNuvem(true);
    n.Q.forEach(x => { const q = { uid: 'n' + (u++), materia: x.lista, tema: x.tema, t: x.tipo, q: String(x.raw.q || ''), raw: x.raw };
      /* o registro da nuvem já traz artn/art estruturados (campo Artigo): vale mais que ler a linha ⚖️ da resolução */
      if(Array.isArray(x.raw.artn) && x.raw.artn.length){ q.artn = x.raw.artn; q.art = x.raw.art; }
      else { const nm = normasDaResolucao(x.raw.r); if(nm){ const nn = S.normalizarNorma(nm.nome); if(nn) { q.artn = [nn + '|' + nm.n]; q.art = [nm.n]; } } }
      Q.push(q); });
    return { Q, descricao: 'nuvem pública: ' + n.listas.length + ' matérias, ' + Q.length + ' questões' };
  }
  const pasta = P.pastaDeMd(fonte);
  for(const f of fs.readdirSync(pasta).filter(f => f.endsWith('.md')).sort()){
    const t = fs.readFileSync(path.join(pasta, f), 'utf8'), lista = ((t.match(/^# (.*)$/m) || [, f])[1]).trim();
    for(const b of t.split(/^(?=## QUESTÃO \d+\s*$)/m).slice(1)){
      const g = r => { const m = b.match(r); return m ? m[1].trim() : null; };
      const q = { uid: g(/\*\*ID:\*\*\s*(\S+)/) || 'm' + (u++), materia: lista, tema: g(/\*\*Assunto:\*\*\s*(.+)/), t: /### Alternativas/.test(b) ? 'MC' : 'CE', bloco: b,
        q: (b.match(/### Enunciado\s*\n([\s\S]*?)(?=\n\*\*Gabarito|\n### Alternativas|$)/) || [0, ''])[1].trim() };
      const campo = g(/\*\*Art(?:igos?)?\.?:\*\*\s*([^\n]+)/); if(campo){ const r = S.artigosDoCampo(campo); q.art = r.art; q.artn = r.artn; }
      const nm = normasDaResolucao(b); if(nm && !q.artn){ const nn = S.normalizarNorma(nm.nome); if(nn){ q.artn = [nn + '|' + nm.n]; q.art = [nm.n]; } }
      Q.push(q);
    }
  }
  return { Q, descricao: 'pasta/zip ' + fonte + ': ' + Q.length + ' questões' };
}

/* ---------- candidatas (mesma lógica do chip "↗ N em outras listas") ---------- */
function candidatas(sb, Q, label, listasProprias, lc){
  const res = new Map(), add = (q, via) => { if(!res.has(q.uid)) res.set(q.uid, { q, via }); };
  const ti = sb.outrasTextoItem(label), st = sb.concStems(ti);
  const normas = sb.normasNoTextoTodas(label), faixas = sb.faixasArtigosNoTexto(label), AMPLAS = new Set(['CF', 'CTN']);
  if(/Constitui[çc][ãa]o Federal|\bCF\b/i.test(label)) normas.push('CF');
  const cur = Object.keys(lc || {}).filter(k => nrm(ti).startsWith(k));
  for(const q of Q){
    if(listasProprias.includes(q.materia)) continue;
    if(q.tema && ti && sb.outrasAssuntoEquivale(ti, st, q.tema)) add(q, 'assunto');
    if(q.artn){
      const refs = q.artn.map(sb.parArtn).map(([nm, n]) => [sb.normalizarNorma(nm), +n]);
      normas.forEach(nm => { if(AMPLAS.has(nm) && !faixas.length) return; if(refs.some(([rn, n]) => rn === nm && (!AMPLAS.has(nm) || faixas.some(([d, h]) => n >= d && n <= h)))) add(q, 'norma'); });
      cur.forEach(k => lc[k].forEach(([nm, d, h]) => { if(refs.some(([rn, n]) => rn === nm && (d == null || (n >= d && n <= h)))) add(q, 'curada'); }));
    }
  }
  return [...res.values()];
}

/* ---------- análise do concurso ---------- */
function folhasDaMateria(ed){
  const fol = [];
  ed.forEach(x => { const subs = (x.subs || []).map(String), nums = subs.map(s => (s.match(/^(\d+(?:\.\d+)*)\.?\s/) || [])[1]).filter(Boolean);
    if(!subs.length) fol.push({ n: String(x.n), t: String(x.t).replace(/\s*\.\s*$/, '') });
    else subs.forEach(s => { const m = s.match(/^(\d+(?:\.\d+)*)\.?\s+(.*)$/); if(m && !nums.some(n => n.startsWith(m[1] + '.'))) fol.push({ n: m[1], t: m[2].replace(/\s*\.\s*$/, '') }); }); });
  return fol;
}
function listasDaMateria(sb, rows, matEd, nomesQ){
  const nomes = new Set();
  if(rows) rows.filter(r => r.rotulo && !r.faltante && (r.matEd || r.rotulo.replace(/^\d+\.\s*/, '').split(' — ')[0]) === matEd).forEach(r => nomes.add(r.nome));
  try{ const cm = sb.concursoCompararMateria(matEd); (cm.diretas || []).forEach(e => { [e.mat, e.nome].forEach(n => { if(n && nomesQ.has(n)) nomes.add(n); }); }); }catch(_){}
  try{ sb.concImportadasDaMateria(matEd).forEach(e => nomes.add(e.nome)); }catch(_){}
  return [...nomes].filter(n => nomesQ.has(n));
}
/* linhas do edital só da matéria pedida: em lista ligada a 2 matérias (D.Tributário × Legislação Tributária) as linhas vêm em seções por cabeçalho {cab} e o número do item (n) se repete entre elas; procurar por n na lista inteira devolvia o rótulo da 1ª matéria */
function linhasDaSecao(edl, mat){
  edl = edl || []; if(!edl.some(x => x.cab)) return edl;
  const out = []; let dentro = false;
  edl.forEach(x => { if(x.cab){ dentro = (x.cab === mat); return; } if(dentro) out.push(x); });
  return out;
}
function analisar(sb, ativar, concurso, cargoNome, Q, vias){
  const c = ativar(concurso, cargoNome), porMat = {}; Q.forEach(q => (porMat[q.materia] = porMat[q.materia] || []).push(q));
  const nomesQ = new Set(Object.keys(porMat));
  const rows = sb.concursoLinhasPorAnexo ? sb.concursoLinhasPorAnexo([...nomesQ].map(m => ({ nome: m, total: 1 })), c.materias.map(m => ({ nome: m, faltante: true, total: 0 }))) : null;
  const out = { cargo: c.cargo, materias: [] }, ligadosDaLista = {};      // lista -> assuntos ligados a algum item de QUALQUER matéria do cargo (lista compartilhada: D.Tributário serve a 2 matérias)
  for(const matEd of c.materias){
    const listas = listasDaMateria(sb, rows, matEd, nomesQ), fol = folhasDaMateria(c.topicos[matEd] || []), proprias = {}, avisos = [], semItem = [], faltaSite = new Set();
    listas.forEach(l => { const edl = sb.concursoEditalLinhas(l); if(!edl) return; const cont = {};
      (porMat[l] || []).forEach(q => { const k = q.tema || 'Geral'; cont[k] = (cont[k] || 0) + 1; });
      const lig = sb.ligarTemasAoEdital(Object.keys(cont), edl), ligados = ligadosDaLista[l] = ligadosDaLista[l] || new Set();
      /* o rótulo do item vem das linhas do SITE (edl), nunca reconstruído: assim texto/pontuação diferentes não zeram a contagem em silêncio */
      const edlSec = linhasDaSecao(edl, matEd);
      fol.forEach(f => { const L = edlSec.find(x => !x.cab && String(x.n) === f.n); if(!L){ return; } const lab = L.label, ex = lig.porLabel.get(nrm(lab));
        /* assunto com o MESMO texto do item cai direto nele (o site trata esse caso à parte: ligarTemasAoEdital o ignora e porLabel o devolve); os demais vêm de doItem */
        const cobreEx = ex ? (cont[ex] || 0) : 0, via = (lig.doItem.get(lab) || []); if(ex) ligados.add(ex); via.forEach(a => ligados.add(a));
        proprias[f.n] = (proprias[f.n] || 0) + cobreEx + via.reduce((s, a) => s + (cont[a] || 0), 0); });
      /* reconciliação: assuntos da lista que não caem em nenhum item folha do edital desta matéria (ficam de fora do edital, não somem em silêncio) */
      Object.keys(cont).forEach(t => { if(!ligados.has(t) && !fol.some(f => { const L = edlSec.find(x => !x.cab && String(x.n) === f.n); return L && (lig.cobre.get(L.label) || []).includes(t); })) semItem.push({ lista: l, tema: t, q: cont[t] }); });
      fol.forEach(f => { const L = edlSec.find(x => !x.cab && String(x.n) === f.n); if(L) (lig.cobre.get(L.label) || []).forEach(t => ligados.add(t)); });
      /* conferência cruzada com a regra do próprio site: o que o site marca como FALTA nesta lista não pode ter questão própria na ferramenta */
      try{ (sb.concursoFaltantesDaMateria(l) || []).forEach(lbl => faltaSite.add(lbl)); }catch(_){}
    });
    /* item do edital sem linha correspondente no site em NENHUMA lista da matéria: o rótulo não bate e a contagem ficaria zerada em silêncio (lista complementar tem só os itens da sua norma: isso é normal) */
    if(listas.length) fol.forEach(f => { if(!listas.some(l => linhasDaSecao(sb.concursoEditalLinhas(l), matEd).some(x => !x.cab && String(x.n) === f.n))) avisos.push(`item ${f.n} sem linha no site em nenhuma lista da matéria (rótulo do edital não bate)`); });
    fol.forEach(f => { const L = listas.map(l => linhasDaSecao(sb.concursoEditalLinhas(l), matEd).find(x => !x.cab && String(x.n) === f.n)).find(Boolean); if(L && faltaSite.has(L.label) && (proprias[f.n] || 0) > 0) avisos.push(`DIVERGÊNCIA: o site marca FALTA no item ${f.n}, mas a ferramenta contou ${proprias[f.n]} próprias`); });
    /* candidata que já existe (mesmo enunciado) na lista própria da matéria não conta: é uma cópia já importada */
    const chaveQ = q => nrm(q.q).slice(-160), jaTem = new Set(); listas.forEach(l => (porMat[l] || []).forEach(q => jaTem.add(chaveQ(q))));
    const itens = fol.map(f => { const lab = f.n + ' ' + f.t, p = proprias[f.n] || 0, cs = candidatas(sb, Q, lab, listas, c.ligacoesNorma).filter(x => vias.includes(x.via) && !jaTem.has(chaveQ(x.q)));
      return { n: f.n, t: f.t, rotulo: lab, proprias: p, candidatas: cs, depois: p + cs.length, faltam: Math.max(0, 10 - p - cs.length) }; });
    out.materias.push({ materia: matEd, listas, itens, avisos, semItem });
  }
  /* assunto só conta como "sem item" se NENHUMA matéria do cargo que usa a lista o ligou */
  out.materias.forEach(m => { m.semItem = m.semItem.filter(x => !(ligadosDaLista[x.lista] && ligadosDaLista[x.lista].has(x.tema))); });
  return out;
}

/* ---------- apostilas: "Atualizar de acordo com o edital" ---------- */
/* Para cada matéria do edital com lista ligada e apostila no site (js/apostilas-dados.js; `.md` ao lado do PDF), compara os títulos da apostila com as folhas do edital.
   Item do edital sem seção na apostila e seção da apostila que o edital não cita viram a marca "Atualizar de acordo com o edital". Só relata: não gera nem altera apostila. */
function secoesDaApostila(raiz, url){
  const dir = path.join(raiz, path.dirname(url)), arqs = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.md') && !/^LEIA/i.test(f)) : [];
  const md = arqs.find(f => /apostila/i.test(f)) || arqs[0]; if(!md) return null;
  const tit = []; fs.readFileSync(path.join(dir, md), 'utf8').split('\n').forEach(l => { const m = l.match(/^#{2,3}\s+(.+)$/); if(m && !/^(Sumário|Anexo|Palavras-chave|Checklist)/i.test(m[1])) tit.push(m[1].trim()); });
  return { arquivo: path.join(path.dirname(url), md), titulos: tit };
}
function apostilasDoEdital(sb, a){
  const raiz = path.join(__dirname, '..'), out = [];
  for(const m of a.materias){
    /* várias apostilas da mesma lista (ex.: D.Tributário e Legislação Tributária): vale a de título mais parecido com a matéria do edital */
    const cand = (sb.APOSTILAS || []).filter(x => x.url && m.listas.includes(x.m)), pal = nrm(m.materia).split(' ').filter(w => w.length > 3);
    const ap = cand.map(x => ({ x, pt: pal.filter(w => nrm(x.t + ' ' + x.url).includes(w)).length })).sort((u, v) => v.pt - u.pt)[0]; const apx = ap && ap.x;
    if(!apx){ out.push({ materia: m.materia, estado: 'sem apostila' }); continue; }
    const sec = secoesDaApostila(raiz, apx.url); if(!sec){ out.push({ materia: m.materia, estado: 'apostila só em PDF (sem .md para comparar)', arquivo: apx.url }); continue; }
    const semSecao = m.itens.filter(i => { const ti = sb.outrasTextoItem(i.rotulo), st = sb.concStems(ti); return !sec.titulos.some(t => sb.outrasAssuntoEquivale(ti, st, t.replace(/^\d+(?:\.\d+)*\.?\s*/, ''))); });
    out.push({ materia: m.materia, estado: semSecao.length ? 'ATUALIZAR DE ACORDO COM O EDITAL' : 'cobre o edital', arquivo: sec.arquivo, folhas: m.itens.length, semSecao: semSecao.map(i => i.rotulo) });
  }
  return out;
}

/* ---------- saída ---------- */
const hoje = new Date().toISOString().slice(0, 10);
function relatorio(analises, concurso, desc){
  const L = ['# Novo edital — ' + (concurso.nome || concurso.id), '', 'Fonte das questões: ' + desc + ' · gerado em ' + hoje + ' · só leitura (nada foi alterado no site).', ''];
  const resumo = [];
  for(const a of analises){
    L.push('## ' + a.cargo, '', '| Matéria | Lista ligada | Folhas | ≥10 próprias | Com candidatas (q) | ≥10 após copiar | Inéditas p/ 10 |', '|---|---|---:|---:|---:|---:|---:|');
    let tf = 0, tfalta = 0;
    a.materias.forEach(m => { const f = m.itens.length, ok = m.itens.filter(i => i.proprias >= 10).length, com = m.itens.filter(i => i.candidatas.length), nq = com.reduce((s, i) => s + i.candidatas.length, 0), ok2 = m.itens.filter(i => i.depois >= 10).length, falta = m.itens.reduce((s, i) => s + i.faltam, 0);
      tf += f; tfalta += falta; L.push(`| ${m.materia} | ${m.listas.join('; ') || '**SEM LISTA**'} | ${f} | ${ok} | ${com.length} (${nq}) | ${ok2} | ${falta} |`); });
    L.push('', `Total do cargo: ${tf} folhas · ${tfalta} inéditas para chegar a 10 em todas (só depois de esgotar o TEC e as cópias).`, '');
    resumo.push([a.cargo, tf, tfalta]);
  }
  const av = analises.flatMap(a => a.materias.flatMap(m => m.avisos.map(x => `${m.materia}: ${x}`))); if(av.length){ L.push('## ⚠️ Avisos da conferência (ferramenta × site)', ''); av.forEach(x => L.push('- ' + x)); L.push(''); }
  L.push('## Assuntos das listas ligadas que não caem em nenhum item do edital', '', 'Ficam fora do edital deste concurso (não se perdem: continuam na lista). Confira se algum devia ter item.', '');
  for(const a of analises) for(const m of a.materias){ if(!m.semItem.length) continue; L.push(`**${m.materia}**: ` + m.semItem.sort((u, v) => v.q - u.q).slice(0, 12).map(x => `${x.tema.slice(0, 50)} (${x.q})`).join('; ') + (m.semItem.length > 12 ? ` … +${m.semItem.length - 12}` : '')); }
  L.push('');
  L.push('## Apostilas: atualizar de acordo com o edital', '', 'Compara os títulos da apostila (`.md` ao lado do PDF) com os itens folha do edital. Só informa; gerar a apostila exige matéria completa e conferida há no máximo 7 dias.', '');
  for(const a of analises){ L.push('### ' + a.cargo, '', '| Matéria | Apostila | Situação | Itens do edital sem seção |', '|---|---|---|---:|'); (a.apostilas || []).forEach(x => L.push(`| ${x.materia} | ${x.arquivo || '—'} | ${x.estado} | ${x.semSecao ? x.semSecao.length + '/' + x.folhas : '—'} |`)); L.push(''); }
  L.push('## Itens abaixo de 10 (por matéria)', '');
  for(const a of analises){ L.push('### ' + a.cargo, ''); a.materias.forEach(m => { const ruins = m.itens.filter(i => i.depois < 10); if(!ruins.length) return;
    L.push('**' + m.materia + '**', ''); ruins.forEach(i => L.push(`- ${i.rotulo.slice(0, 90)} — próprias ${i.proprias}, em outras listas ${i.candidatas.length}, faltam ${i.faltam}`)); L.push(''); }); }
  return L.join('\n');
}
function copiar(analises, Q, saida){
  const destinos = {}, chave = q => nrm(q.q).slice(-160), jaNoDest = {}, linhas = ['# Relatório de cópias — ' + hoje, '', 'Cópia só onde o item tem menos de 10 próprias; resolução e gabarito intactos; só o Assunto vira o do edital. Importar cada arquivo em **+ Nova matéria** (➕ Somar só as novas).', '', '| Destino | Item do edital | Candidatas | Copiadas | Vias | Origens |', '|---|---|---:|---:|---|---|'];
  const porMat = {}; Q.forEach(q => (porMat[q.materia] = porMat[q.materia] || []).push(q));
  for(const a of analises) for(const m of a.materias){
    const dest = m.listas[0] || m.materia; const set = jaNoDest[dest] = jaNoDest[dest] || new Set((porMat[dest] || []).map(chave));
    for(const i of m.itens){ if(i.proprias >= 10 || !i.candidatas.length) continue;
      const novas = []; i.candidatas.forEach(({ q, via }) => { const k = chave(q); if(set.has(k)) return; set.add(k); novas.push({ q, via }); });
      if(!novas.length) continue;
      const org = {}; novas.forEach(({ q }) => { org[q.materia] = (org[q.materia] || 0) + 1; });
      linhas.push(`| ${dest} | ${i.rotulo.slice(0, 70)} | ${i.candidatas.length} | ${novas.length} | ${[...new Set(novas.map(x => x.via))].join('+')} | ${Object.entries(org).map(([k, v]) => k + ' ' + v).join('; ')} |`);
      (destinos[dest] = destinos[dest] || []).push({ rotulo: i.rotulo, novas }); } }
  const arquivos = [];
  for(const [dest, itens] of Object.entries(destinos)){
    let n = 0; const blocos = [];
    itens.forEach(({ rotulo, novas }) => novas.forEach(({ q }) => { n++; blocos.push(q.bloco ? q.bloco.replace(/^## QUESTÃO\s+\d+/m, '## QUESTÃO ' + n).replace(/^\*\*Assunto:\*\*.*$/m, '**Assunto:** ' + rotulo).replace(/\s+$/, '') + '\n' : questaoParaMd(q.raw, n, rotulo)); }));
    const nome = `Copiadas de outras listas - ${dest} - ${hoje} (${n}).md`; fs.writeFileSync(path.join(saida, nome), '# ' + dest + '\n\n' + blocos.join('\n') + '\n'); arquivos.push(nome);
  }
  fs.writeFileSync(path.join(saida, 'relatorio-copias.md'), linhas.join('\n') + '\n'); return arquivos;
}

function main(){
  const fonte = arg('fonte', 'nuvem'), saida = arg('saida', 'novo_edital_saida'), vias = String(arg('vias', 'norma,curada')).split(',');
  fs.mkdirSync(saida, { recursive: true });
  const { sb: sb0 } = carregarSite([]), S = { normalizarNorma: sb0.normalizarNorma, artigosDoCampo: sb0.artigosDoCampo };
  const { Q, descricao } = lerQuestoes(fonte, S);
  const { sb, ativar } = carregarSite(Q);
  let concurso;
  if(arg('edital')) concurso = JSON.parse(fs.readFileSync(arg('edital'), 'utf8'));
  else concurso = sb.CONCURSOS_EMBUTIDOS.find(c => c.id === arg('concurso'));
  if(!concurso){ console.log('Concurso não encontrado. Use --concurso <id> (ids: ' + sb.CONCURSOS_EMBUTIDOS.map(c => c.id).join(', ') + ') ou --edital cadastro.json'); process.exit(1); }
  const filtro = arg('cargo', ''), cargos = (concurso.cargos || []).length ? concurso.cargos.map(c => c.nome).filter(n => filtro === '' || filtro === true || nrm(n).includes(nrm(filtro))) : [''];
  const analises = cargos.map(cn => analisar(sb, ativar, concurso, cn, Q, vias));
  analises.forEach(a => { a.apostilas = apostilasDoEdital(sb, a); });
  fs.writeFileSync(path.join(saida, 'relatorio.md'), relatorio(analises, concurso, descricao));
  fs.writeFileSync(path.join(saida, 'relatorio.json'), JSON.stringify(analises.map(a => ({ cargo: a.cargo, materias: a.materias.map(m => ({ materia: m.materia, listas: m.listas, itens: m.itens.map(i => ({ n: i.n, t: i.t, proprias: i.proprias, candidatas: i.candidatas.length, faltam: i.faltam })) })) })), null, 1));
  console.log('Fonte:', descricao);
  const nav = analises.reduce((t, a) => t + a.materias.reduce((u, m) => u + m.avisos.length, 0), 0); if(nav) console.log('⚠️  ' + nav + ' aviso(s) de conferência ferramenta × site: veja o relatório.');
  analises.forEach(a => { const tf = a.materias.reduce((s, m) => s + m.itens.length, 0), fa = a.materias.reduce((s, m) => s + m.itens.reduce((x, i) => x + i.faltam, 0), 0); console.log(' ', a.cargo.slice(0, 60), '|', a.materias.length, 'matérias |', tf, 'folhas |', fa, 'inéditas para 10'); });
  if(arg('copiar')){ const arq = copiar(analises, Q, saida); console.log('Cópias geradas:', arq.length ? '\n  ' + arq.join('\n  ') : 'nenhuma (nada a copiar)'); }
  console.log('Relatório em', path.join(saida, 'relatorio.md'));
}
if(require.main === module) main();
module.exports = { linhasDaSecao, questaoParaMd, candidatas, analisar, copiar, lerQuestoes, folhasDaMateria, relatorio };
