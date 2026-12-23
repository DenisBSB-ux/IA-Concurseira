#!/usr/bin/env python3
"""Gera o pop-up de teoria (📖) de Contabilidade Geral e de Custos para as questões SEM norma carregada (escrituração, folha, mercadorias, análise etc.):
  js/doutrina-cont.js (uma ficha por assunto, a partir de tools/doutrina_cont_dados.json: resumo, tabelas e checklist) + bloco CONT_BLOCO de js/teoria.js
  (mapa: número + início do título do assunto da questão -> ficha; só a matéria "Contabilidade Geral e de Custos") + carregador e ligação.
Uso: python3 tools/gerar_doutrina_cont.py   (rodar de novo sempre que o JSON mudar). A ficha só vale quando a questão não tem ⚖️ com norma carregada."""
import re, os, json
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(RAIZ, 'tools', 'doutrina_cont_dados.json'), encoding='utf-8'))
def plano(t):
    t = re.sub(r'==(.+?)==', r'\1', str(t)); t = re.sub(r'\*\*(.+?)\*\*', r'\1', t)
    return re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)', r'“\1”', t).strip()
fichas = {}; titulos = {}
for k, f in D.items():
    secs = [{'titulo': 'Resumo teórico', 'lei': [plano(f['resumo'])]}]
    for t in f.get('tabelas', []):
        linhas = [plano(' · '.join(t['cab']))] + [plano(f'{r[0]}: ' + ' | '.join(str(x) for x in r[1:])) for r in t['linhas']]
        secs.append({'titulo': t['titulo'], 'lei': linhas})
    if f.get('checklist'): secs.append({'titulo': 'Checklist de fixação', 'lei': [plano(x) for x in f['checklist']]})
    titulos[k] = f['titulo']
    # o pop-up lê d.fontes.map(...): sem o campo a ficha não abre
    fichas[k] = {'titulo': f['titulo'], 'secs': secs, 'fontes': [['Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (NBC TG, ITG 2000, Lei 6.404); conferir a norma vigente', '']]}
open(os.path.join(RAIZ, 'js', 'doutrina-cont.js'), 'w', encoding='utf-8').write(
    '/* Teoria de Contabilidade Geral e de Custos (assuntos sem norma carregada): resumo, tabelas e checklist (gerado por tools/gerar_doutrina_cont.py a partir de tools/doutrina_cont_dados.json). Carregado só ao abrir o pop-up; o mapa assunto -> ficha fica em js/teoria.js, bloco CONT_BLOCO. */\nconst DOUTRINA_CONT = '
    + json.dumps(fichas, ensure_ascii=False, indent=1) + ';\n')
bloco = '''/* CONT_BLOCO:INI (gerado por tools/gerar_doutrina_cont.py) */
const CONT_TITULOS = ''' + json.dumps(titulos, ensure_ascii=False) + ''';
function doutrinaContDaQuestao(q){
  if(!/^contabilidade geral e (?:de custos|avan[çc]ada)/i.test(String(q.materia||'').trim())) return null;
  const norm = s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\\s+/g,' ').trim();
  for(const x of [q.tema, q.temaOriginal]){
    const m = String(x||'').trim().match(/^(\\d+(?:\\.\\d+)*)\\s+(.*)$/);
    if(m && CONT_TITULOS[m[1]] && norm(m[2]).slice(0,28) === norm(CONT_TITULOS[m[1]]).slice(0,28)) return 'cont:' + m[1];   // número E início do título iguais (a lista da SEEC usa outra numeração)
  }
  return null;
}
/* CONT_BLOCO:FIM */'''
p = os.path.join(RAIZ, 'js', 'teoria.js'); t = open(p, encoding='utf-8').read()
if 'CONT_BLOCO:INI' in t: t = re.sub(r'/\* CONT_BLOCO:INI.*?CONT_BLOCO:FIM \*/', lambda _m: bloco, t, flags=re.S)
else:
    a = 'function doutrinaDaQuestao(q){'; assert t.count(a) == 1; t = t.replace(a, bloco + '\n' + a, 1)
    a = '|| doutrinaEconDaQuestao(q); if(k) return k;'; assert t.count(a) == 1; t = t.replace(a, '|| doutrinaEconDaQuestao(q) || doutrinaContDaQuestao(q); if(k) return k;', 1)
    a = "  if(/^econ:/.test(chave)) return 'Economia · '"; assert t.count(a) == 1
    t = t.replace(a, "  if(/^cont:/.test(chave)) return 'Contabilidade · ' + (CONT_TITULOS[String(chave).slice(5)] || 'teoria');\n" + a, 1)
    a = 'let doutrinaEconPromessa = null;'; assert t.count(a) == 1
    t = t.replace(a, '''let doutrinaContPromessa = null;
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
''' + a, 1)
    a = "  } else if(!d && /^econ:/.test(chave)){"; assert t.count(a) == 1
    t = t.replace(a, """  } else if(!d && /^cont:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaContCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_CONT[String(chave).slice(5)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
""" + a, 1)
open(p, 'w', encoding='utf-8').write(t); print(len(fichas), 'fichas gravadas')
