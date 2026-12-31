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
  "kb": 505,
  "url": "apostilas/direito-empresarial/Direito_Empresarial_apostila.pdf",
  "local": true
 },
 {
  "m": "Direito Penal",
  "t": "Direito Penal — apostila por itens do edital + anexo",
  "id": "",
  "kb": 252,
  "url": "apostilas/direito-penal/Direito_Penal_apostila.pdf",
  "local": true
 },
 {
  "m": "Contabilidade Pública",
  "t": "Contabilidade Pública — apostila por itens do edital (SEEC-DF)",
  "id": "",
  "kb": 391,
  "url": "apostilas/contabilidade-publica/Contabilidade_Publica_apostila.pdf",
  "local": true
 },
 {
  "m": "D.Tributário",
  "t": "Direito Tributário — apostila completa (04/09 + itens complementares)",
  "id": "",
  "kb": 1270,
  "url": "apostilas/d-tributario/Direito_Tributario_apostila.pdf",
  "local": true
 },
 {
  "m": "D.Tributário",
  "t": "Legislação Tributária do DF — apostila por itens do edital",
  "id": "",
  "kb": 713,
  "url": "apostilas/legislacao-tributaria/Legislacao_Tributaria_apostila.pdf",
  "local": true
 },
 {
  "m": "Direito Civil",
  "t": "Direito Civil — apostila completa (todos os itens do edital + anexo)",
  "id": "",
  "kb": 4807,
  "url": "apostilas/direito-civil/Direito_Civil_apostila.pdf",
  "local": true
 },
 {
  "m": "Previdenciário",
  "t": "Previdenciário — apostila por itens do edital + anexo",
  "id": "",
  "kb": 2823,
  "url": "apostilas/previdenciario/Previdenciario_apostila.pdf",
  "local": true
 },
 {
  "m": "LODF",
  "t": "Lei Orgânica do Distrito Federal — apostila por itens do edital + anexo",
  "id": "",
  "kb": 1837,
  "url": "apostilas/lodf/LODF_apostila.pdf",
  "local": true
 },
 {
  "m": "RJU LC840",
  "t": "RJU LC 840/2011 — apostila por itens do edital + anexo",
  "id": "",
  "kb": 1672,
  "url": "apostilas/rju-lc840/RJU_LC840_apostila.pdf",
  "local": true
 },
 {
  "m": "Lei Orgânica do TCDF",
  "t": "Lei Orgânica do TCDF — apostila por itens do edital + anexo",
  "id": "",
  "kb": 1352,
  "url": "apostilas/lei-organica-tcdf/Lei_Organica_TCDF_apostila.pdf",
  "local": true
 },
 {
  "m": "Reg. Interno",
  "t": "Regimento Interno do TCDF — apostila por itens do edital + anexo",
  "id": "",
  "kb": 975,
  "url": "apostilas/regimento-interno-tcdf/Regimento_Interno_TCDF_apostila.pdf",
  "local": true
 },
 {
  "m": "Lei 14.133 220",
  "t": "Lei 14.133/2021 (Licitações e Contratos) — apostila por itens do edital + anexo",
  "id": "",
  "kb": 2847,
  "url": "apostilas/lei-14-133/Lei_14133_apostila.pdf",
  "local": true
 },
 {
  "m": "PDPM Mulheres",
  "t": "PDPM Mulheres (Lei Maria da Penha e PDPM-II DF) — apostila por itens do edital + anexo",
  "id": "",
  "kb": 2092,
  "url": "apostilas/pdpm-mulheres/PDPM_Mulheres_apostila.pdf",
  "local": true
 },
 {
  "m": "Conhec. DF",
  "t": "Conhecimentos do Distrito Federal — apostila por itens do edital + anexo",
  "id": "",
  "kb": 1144,
  "url": "apostilas/conhec-df/Conhecimentos_DF_apostila.pdf",
  "local": true
 },
 {
  "m": "Direito Financeiro",
  "t": "Direito Financeiro — apostila por itens do edital + anexo",
  "id": "",
  "kb": 3264,
  "url": "apostilas/direito-financeiro/Direito_Financeiro_apostila.pdf",
  "local": true
 },
 {
  "m": "Auditoria Fiscal do ICMS e do ISS",
  "t": "Auditoria Fiscal do ICMS e do ISS — apostila por itens do edital + anexo",
  "id": "",
  "kb": 778,
  "url": "apostilas/auditoria-icms-iss/Auditoria_ICMS_ISS_apostila.pdf",
  "local": true
 },
 {
  "m": "Contabilidade Geral e de Custos",
  "t": "Contabilidade Geral e de Custos — apostila por itens do edital + anexo",
  "id": "",
  "kb": 550,
  "url": "apostilas/contabilidade-geral-custos/Contabilidade_Geral_Custos_apostila.pdf",
  "local": true
 },
 {
  "m": "Economia e Finanças Públicas",
  "t": "Economia e Finanças Públicas — apostila por itens do edital + anexo",
  "id": "",
  "kb": 772,
  "url": "apostilas/economia-financas-publicas/Economia_Financas_Publicas_apostila.pdf",
  "local": true
 },
 {
  "m": "Economia e Finanças Públicas",
  "t": "Economia e Finanças Públicas — apostila por itens do edital (RFB)",
  "id": "",
  "kb": 241,
  "url": "apostilas/economia-financas-publicas-rfb/Economia_Financas_Publicas_RFB_apostila.pdf",
  "local": true,
  "c": "rfb-2026-carreira-tributaria-aduaneira",
  "rev": "202612221519"
 },
 {
  "m": "Contabilidade Geral e Avançada",
  "t": "Contabilidade Geral e Avançada — apostila por itens do edital (RFB)",
  "id": "",
  "kb": 1016,
  "url": "apostilas/contabilidade-geral-avancada-rfb/Contabilidade_Geral_Avancada_RFB_apostila.pdf",
  "local": true,
  "c": "rfb-2026-carreira-tributaria-aduaneira",
  "rev": "202612231657"
 },
 {
  "m": "Auditoria",
  "t": "Auditoria — apostila por itens do edital (RFB)",
  "id": "",
  "kb": 675,
  "url": "apostilas/auditoria-rfb/Auditoria_RFB_apostila.pdf",
  "local": true,
  "c": "rfb-2026-carreira-tributaria-aduaneira",
  "rev": "202612231820"
 },
 {
  "m": "Direito Tributário",
  "t": "Direito Tributário — apostila por itens do edital (RFB)",
  "id": "",
  "kb": 859,
  "url": "apostilas/direito-tributario-rfb/Direito_Tributario_RFB_apostila.pdf",
  "local": true,
  "c": "rfb-2026-carreira-tributaria-aduaneira",
  "rev": "202612261755"
 },
 {
  "m": "Direito Previdenciário",
  "t": "Direito Previdenciário — apostila por itens do edital (RFB)",
  "id": "",
  "kb": 736,
  "url": "apostilas/direito-previdenciario-rfb/Direito_Previdenciario_RFB_apostila.pdf",
  "local": true,
  "c": "rfb-2026-carreira-tributaria-aduaneira",
  "rev": "202612262023"
 },
 {
  "m": "Legislação Tributária",
  "t": "Legislação Tributária — apostila por itens do edital (RFB)",
  "id": "",
  "kb": 1503,
  "url": "apostilas/legislacao-tributaria-rfb/Legislacao_Tributaria_RFB_apostila.pdf",
  "local": true,
  "c": "rfb-2026-carreira-tributaria-aduaneira",
  "rev": "202612311832"
 },
 {
  "m": "Comércio Internacional",
  "t": "Comércio Internacional — apostila por itens do edital (RFB)",
  "id": "",
  "kb": 378,
  "url": "apostilas/comercio-internacional-rfb/Comercio_Internacional_RFB_apostila.pdf",
  "local": true,
  "c": "rfb-2026-carreira-tributaria-aduaneira",
  "rev": "202612311830"
 },
];
/* nomes alternativos da matéria na base (o chip 📄 e a aba Matérias reconhecem os dois) */
const APOSTILA_ALIAS = { 'auditoria tributaria df': 'Lei Distrital nº 4.717/2011 (reestrutura a Carreira de Auditoria Tributária do Distrito Federal)', 'redes': 'Redes de Computadores', 'direito constitucional': 'Constitucional', 'lingua portuguesa': 'Português', 'portugues': 'Português' };
function apostilaMateria(m){ const t = String(m || '').match(/^.+? - (.+) - \d{4}(?:-\d{2}-\d{2})?$/); if(t) m = t[1];      // título "Banca - Matéria - data" → só a matéria
  const k = String(m || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase(); return APOSTILA_ALIAS[k] || m; }
function apostilaUrl(a){ return a.url || ("https://drive.google.com/file/d/"+a.id+"/view"); }
