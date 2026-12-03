/* Desfazer a última importação.
   Antes de cada importação (normal, distribuída pelo edital ou "Importar várias matérias") guarda uma cópia das matérias que ela vai mexer:
   questões, progresso, edições, gabaritos alterados e o texto original. O botão "Desfazer última importação" devolve tudo a esse estado
   (matéria que não existia antes é removida) e republica na nuvem. Só a última importação fica guardada. */
const DESF_IMP_KEY = 'tcdf-ultima-importacao';
let DESF_IMP = null;            // { ts, itens: [{ materia, existia, questoes, progresso, edicoes, gabaritos, texto, atualizada }] }
let _desfProf = 0, _desfGrupo = null, _desfBusy = false;

function _desfCopia(o){ try{ return JSON.parse(JSON.stringify(o)); }catch(_){ return null; } }
function desfImpAbrir(){ if(_desfProf++ === 0) _desfGrupo = { ts: Date.now(), itens: [] }; }
async function desfImpFechar(){
  if(--_desfProf > 0) return;
  _desfProf = 0;
  const g = _desfGrupo; _desfGrupo = null;
  if(!g || !g.itens.length) return;
  DESF_IMP = g;
  try{ await storageSet(DESF_IMP_KEY, JSON.stringify(g)); }catch(e){ console.warn('Cópia para desfazer a importação não coube no armazenamento; vale só até recarregar a página.', e); }
  try{ render(); }catch(_){}
}
function desfImpCapturar(materia){
  try{
    if(!_desfGrupo || !materia || String(materia).startsWith('__mesclagem_temp__')) return;
    if(_desfGrupo.itens.some(i => i.materia === materia)) return;
    const qs = ALL_QUESTIONS.filter(q => q.materia === materia && q.origem !== 'embutido');
    const progresso = {};
    chavesProgressoDaMateria(materia).forEach(k => { progresso[k] = _desfCopia(PROGRESS[k]); });
    const edicoes = {}, gabaritos = {};
    qs.forEach(q => {
      if(EDICOES_USUARIO[q.uid]) edicoes[q.uid] = _desfCopia(EDICOES_USUARIO[q.uid]);
      if(GABARITOS_ALTERADOS[q.uid]) gabaritos[q.uid] = _desfCopia(GABARITOS_ALTERADOS[q.uid]);
    });
    _desfGrupo.itens.push({
      materia, existia: qs.length > 0, questoes: _desfCopia(qs) || [], progresso, edicoes, gabaritos,
      texto: TEXTOS_ORIGINAIS[materia] ? _desfCopia(TEXTOS_ORIGINAIS[materia]) : null,
      atualizada: (typeof MATERIA_ULTIMA_ATUALIZACAO !== 'undefined' && MATERIA_ULTIMA_ATUALIZACAO[materia]) || null,
    });
  }catch(e){ console.warn('Não foi possível guardar a cópia para desfazer a importação', e); }
}
async function desfImpCarregar(){
  try{ const r = await storageGet(DESF_IMP_KEY); const g = (r && r.value) ? JSON.parse(r.value) : null; DESF_IMP = (g && Array.isArray(g.itens) && g.itens.length) ? g : null; }
  catch(_){ DESF_IMP = null; }
  try{ render(); }catch(_){}
}
function desfImpDisponivel(){ return !!(DESF_IMP && DESF_IMP.itens && DESF_IMP.itens.length); }

async function desfazerUltimaImportacao(){
  if(_desfBusy || !desfImpDisponivel()) return;
  const g = DESF_IMP;
  const quando = new Date(g.ts).toLocaleString('pt-BR');
  const nomes = g.itens.map(i => '• ' + i.materia + (i.existia ? '' : ' (será removida: não existia antes)')).join('\n');
  if(!window.confirm(`Desfazer a última importação (${quando})?\n\n${nomes}\n\nAs questões, o progresso, as edições e os gabaritos dessas matérias voltam ao que eram antes dela.`)) return;
  _desfBusy = true;
  const resumo = [];
  try{
    for(const it of g.itens){
      const nome = it.materia;
      if(!it.existia){
        await removerMateria(nome);
        resumo.push(nome + ' (removida)');
        continue;
      }
      await comTravaDeEscrita(async () => {
        const atuais = ALL_QUESTIONS.filter(q => q.materia === nome && q.origem !== 'embutido');
        atuais.forEach(q => { delete EDICOES_USUARIO[q.uid]; delete GABARITOS_ALTERADOS[q.uid]; });
        ALL_QUESTIONS = ALL_QUESTIONS.filter(q => !(q.materia === nome && q.origem !== 'embutido')).concat(it.questoes);
        Object.keys(it.edicoes || {}).forEach(u => { EDICOES_USUARIO[u] = it.edicoes[u]; });
        Object.keys(it.gabaritos || {}).forEach(u => { GABARITOS_ALTERADOS[u] = it.gabaritos[u]; });
        chavesProgressoDaMateria(nome).forEach(k => { delete PROGRESS[k]; });
        Object.keys(it.progresso || {}).forEach(k => { PROGRESS[k] = it.progresso[k]; marcarProgressoSujo(k); });
        if(it.texto) TEXTOS_ORIGINAIS[nome] = it.texto; else delete TEXTOS_ORIGINAIS[nome];
        salvarTextosOriginaisLocalmente();
        try{ if(it.atualizada) MATERIA_ULTIMA_ATUALIZACAO[nome] = it.atualizada; else delete MATERIA_ULTIMA_ATUALIZACAO[nome]; }catch(_){}
        try{ limparQuizSalvo(nome); if(STATE.quiz && STATE.quiz.materia === nome) STATE.quiz = null; }catch(_){}
        reindex();
        await saveCustomQuestions();
        salvarEdicoesUsuario(); salvarGabaritosAlterados();
        saveProgress();
        try{ await publicarQuestoesNoFirestore([nome], true); }catch(e){ console.warn('Não foi possível republicar ' + nome + ' na nuvem', e); }
      });
      resumo.push(nome + ' (' + it.questoes.length + ' questões restauradas)');
    }
    DESF_IMP = null;
    try{ await storageSet(DESF_IMP_KEY, ''); }catch(_){}
    STATE.importLote = null;
    STATE.importLog = { desfeito: true, materia: resumo.join(' · '), importadas: 0 };
  }catch(e){
    STATE.importLog = { error: 'Não foi possível desfazer a importação: ' + (e && e.message || e) };
  }finally{
    _desfBusy = false;
    try{ render(); }catch(_){}
  }
}
