/* Apostilas em PDF: matéria da base, título, id do arquivo no Drive e tamanho em KB. "url" aponta para a cópia no site (pasta apostilas/); sem "url", abre no Drive. */
const APOSTILAS = [
 {
  "m": "Português",
  "t": "Língua Portuguesa — apostila por assuntos do edital",
  "id": "",
  "kb": 94,
  "url": "apostilas/portugues/Portugues_apostila.pdf",
  "local": true
 },
 {
  "m": "Redes de Computadores",
  "t": "DPDF — Analista de Apoio à Assistência Judiciária · Informática - Redes",
  "id": "",
  "kb": 279,
  "url": "apostilas/redes-de-computadores-apostila-edital.pdf",
  "local": true
 },
 {
  "m": "Primeiros Socorros",
  "t": "Primeiros Socorros",
  "id": "14w3EpZCJlZthh6Xc8DfJTzJfUWQyeaUx",
  "kb": 558,
  "url": "apostilas/primeiros-socorros-primeiros-socorros.pdf",
  "local": true
 },
 {
  "m": "AFO",
  "t": "Lei 4.320/1964",
  "id": "1tfXzHtCPjM3j-Y6WNlLo6RKpO76WaKuu",
  "kb": 1868,
  "url": "apostilas/afo-lei-4-320-1964.pdf",
  "local": true
 },
 {
  "m": "AFO",
  "t": "Lei de Responsabilidade Fiscal (LC 101/2000)",
  "id": "1XF32kIJVshJHco5XgF8sXkCxv5qTvOdt",
  "kb": 422,
  "url": "apostilas/afo-lei-de-responsabilidade-fiscal-lc-101-2000.pdf",
  "local": true
 },
 {
  "m": "AFO",
  "t": "Decreto Distrital 32.598/2010",
  "id": "1akYf8--jVEc5N8jby6yqxThGdGIJ2kxP",
  "kb": 389,
  "url": "apostilas/afo-decreto-distrital-32-598-2010.pdf",
  "local": true
 },
 {
  "m": "Lei Distrital nº 4.717/2011 (reestrutura a Carreira de Auditoria Tributária do Distrito Federal)",
  "t": "Lei 4.717/2011 — Auditoria Tributária do DF (apostila por capítulos)",
  "id": "",
  "kb": 71,
  "url": "apostilas/auditoria-tributaria-df/Auditoria_Tributaria_DF_apostila.pdf",
  "local": true
 },
 {
  "m": "AFO",
  "t": "Contabilidade Pública: MCASP e NBC TSP (Estrutura Conceitual, mensuração, variações patrimoniais e DVP)",
  "id": "",
  "kb": 77,
  "url": "apostilas/afo/AFO_apostila_MCASP.pdf",
  "local": true
 },
 {
  "m": "Direito Empresarial",
  "t": "Direito Empresarial — apostila por itens do edital + anexo",
  "id": "",
  "kb": 444,
  "url": "apostilas/direito-empresarial/Direito_Empresarial_apostila.pdf",
  "local": true
 },
 {
  "m": "Direito Penal",
  "t": "Direito Penal — apostila por itens do edital + anexo",
  "id": "",
  "kb": 227,
  "url": "apostilas/direito-penal/Direito_Penal_apostila.pdf",
  "local": true
 },
 {
  "m": "Contabilidade Pública",
  "t": "Contabilidade Pública — apostila por itens do edital (SEEC-DF)",
  "id": "",
  "kb": 371,
  "url": "apostilas/contabilidade-publica/Contabilidade_Publica_apostila.pdf",
  "local": true
 },
 {
  "m": "D.Tributário",
  "t": "Direito Tributário — apostila completa (04/09 + itens complementares)",
  "id": "",
  "kb": 1161,
  "url": "apostilas/d-tributario/Direito_Tributario_apostila.pdf",
  "local": true
 },
 {
  "m": "D.Tributário",
  "t": "Legislação Tributária do DF — apostila por itens do edital",
  "id": "",
  "kb": 615,
  "url": "apostilas/legislacao-tributaria/Legislacao_Tributaria_apostila.pdf",
  "local": true
 },
 {
  "m": "Direito Civil",
  "t": "Direito Civil — apostila completa (todos os itens do edital + anexo)",
  "id": "",
  "kb": 4592,
  "url": "apostilas/direito-civil/Direito_Civil_apostila.pdf",
  "local": true
 },
 {
  "m": "Previdenciário",
  "t": "Previdenciário — apostila por itens do edital + anexo",
  "id": "",
  "kb": 2785,
  "url": "apostilas/previdenciario/Previdenciario_apostila.pdf",
  "local": true
 },
 {
  "m": "LODF",
  "t": "Lei Orgânica do Distrito Federal — apostila por itens do edital + anexo",
  "id": "",
  "kb": 1825,
  "url": "apostilas/lodf/LODF_apostila.pdf",
  "local": true
 },
 {
  "m": "RJU LC840",
  "t": "RJU LC 840/2011 — apostila por itens do edital + anexo",
  "id": "",
  "kb": 1644,
  "url": "apostilas/rju-lc840/RJU_LC840_apostila.pdf",
  "local": true
 },
 {
  "m": "Lei Orgânica do TCDF",
  "t": "Lei Orgânica do TCDF — apostila por itens do edital + anexo",
  "id": "",
  "kb": 1341,
  "url": "apostilas/lei-organica-tcdf/Lei_Organica_TCDF_apostila.pdf",
  "local": true
 },
 {
  "m": "Reg. Interno",
  "t": "Regimento Interno do TCDF — apostila por itens do edital + anexo",
  "id": "",
  "kb": 950,
  "url": "apostilas/regimento-interno-tcdf/Regimento_Interno_TCDF_apostila.pdf",
  "local": true
 },
 {
  "m": "Lei 14.133 220",
  "t": "Lei 14.133/2021 (Licitações e Contratos) — apostila por itens do edital + anexo",
  "id": "",
  "kb": 2783,
  "url": "apostilas/lei-14-133/Lei_14133_apostila.pdf",
  "local": true
 },
 {
  "m": "PDPM Mulheres",
  "t": "PDPM Mulheres (Lei Maria da Penha e PDPM-II DF) — apostila por itens do edital + anexo",
  "id": "",
  "kb": 2072,
  "url": "apostilas/pdpm-mulheres/PDPM_Mulheres_apostila.pdf",
  "local": true
 },
 {
  "m": "Conhec. DF",
  "t": "Conhecimentos do Distrito Federal — apostila por itens do edital + anexo",
  "id": "",
  "kb": 1143,
  "url": "apostilas/conhec-df/Conhecimentos_DF_apostila.pdf",
  "local": true
 },
];
/* nomes alternativos da matéria na base (o chip 📄 e a aba Matérias reconhecem os dois) */
const APOSTILA_ALIAS = { 'auditoria tributaria df': 'Lei Distrital nº 4.717/2011 (reestrutura a Carreira de Auditoria Tributária do Distrito Federal)', 'redes': 'Redes de Computadores', 'direito constitucional': 'Constitucional', 'lingua portuguesa': 'Português', 'portugues': 'Português' };
function apostilaMateria(m){ const t = String(m || '').match(/^.+? - (.+) - \d{4}(?:-\d{2}-\d{2})?$/); if(t) m = t[1];      // título "Banca - Matéria - data" → só a matéria
  const k = String(m || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase(); return APOSTILA_ALIAS[k] || m; }
function apostilaUrl(a){ return a.url || ("https://drive.google.com/file/d/"+a.id+"/view"); }
