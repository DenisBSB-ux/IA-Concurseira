#!/usr/bin/env python3
"""Gera o pop-up de teoria (📖) de Direito Previdenciário (matéria "Direito Previdenciário" da RFB) para as questões SEM dispositivo de norma carregado (origem e evolução da seguridade social, doutrina):
  js/doutrina-prev.js (uma ficha por assunto, a partir de tools/doutrina_prev_dados.json: resumo, tabelas e checklist) + bloco PREV_BLOCO de js/teoria.js
  (mapa: número + início do título do assunto da questão -> ficha; só a matéria "Direito Previdenciário") + carregador e ligação.
Uso: python3 tools/gerar_doutrina_prev.py   (rodar de novo sempre que o JSON mudar). A ficha só vale quando a questão não tem ⚖️ com norma carregada."""
import re, os, json
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(RAIZ, 'tools', 'doutrina_prev_dados.json'), encoding='utf-8'))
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
    fichas[k] = {'titulo': f['titulo'], 'secs': secs, 'fontes': [[f.get('fontes') or 'Síntese própria feita a partir das resoluções das questões e do texto das normas carregadas no site (textos conferidos no Planalto: Decreto 4.682/1923, Decreto-Lei 72/1966, Lei 6.439/1977, Constituição de 1891, EC 20/1998, EC 41/2003, EC 47/2005; CF/1988 carregada no site); a doutrina citada nas questões (Boschetti, 2009; Silva, 2020) segue o gabarito da banca', '']]}
open(os.path.join(RAIZ, 'js', 'doutrina-prev.js'), 'w', encoding='utf-8').write(
    '/* Teoria de Direito Previdenciário (assuntos sem dispositivo de norma carregado): resumo, tabelas e checklist (gerado por tools/gerar_doutrina_prev.py a partir de tools/doutrina_prev_dados.json). Carregado só ao abrir o pop-up; o mapa assunto -> ficha fica em js/teoria.js, bloco PREV_BLOCO. */\nconst DOUTRINA_PREV = '
    + json.dumps(fichas, ensure_ascii=False, indent=1) + ';\n')
bloco = '''/* PREV_BLOCO:INI (gerado por tools/gerar_doutrina_prev.py) */
const PREV_TITULOS = ''' + json.dumps(titulos, ensure_ascii=False) + ''';
function doutrinaPrevDaQuestao(q){
  if(!/^direito previdenci[áa]rio/i.test(String(q.materia||'').trim())) return null;
  const norm = s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\\s+/g,' ').trim();
  for(const x of [q.tema, q.temaOriginal]){
    const m = String(x||'').trim().match(/^(\\d+(?:\\.\\d+)*)\\s+(.*)$/);
    if(m && PREV_TITULOS[m[1]] && norm(m[2]).slice(0,28) === norm(PREV_TITULOS[m[1]]).slice(0,28)) return 'prev:' + m[1];   // número E início do título iguais (a lista da SEEC usa outra numeração)
  }
  return null;
}
/* PREV_BLOCO:FIM */'''
p = os.path.join(RAIZ, 'js', 'teoria.js'); t = open(p, encoding='utf-8').read()
if 'PREV_BLOCO:INI' in t: t = re.sub(r'/\* PREV_BLOCO:INI.*?PREV_BLOCO:FIM \*/', lambda _m: bloco, t, flags=re.S)
else:
    a = 'function doutrinaDaQuestao(q){'; assert t.count(a) == 1; t = t.replace(a, bloco + '\n' + a, 1)
    a = '|| doutrinaAudDaQuestao(q); if(k) return k;'; assert t.count(a) == 1; t = t.replace(a, '|| doutrinaAudDaQuestao(q) || doutrinaPrevDaQuestao(q); if(k) return k;', 1)
    a = "  if(/^econ:/.test(chave)) return 'Economia · '"; assert t.count(a) == 1
    t = t.replace(a, "  if(/^prev:/.test(chave)) return 'Previdenciário · ' + (PREV_TITULOS[String(chave).slice(4)] || 'teoria');\n" + a, 1)
    a = 'let doutrinaEconPromessa = null;'; assert t.count(a) == 1
    t = t.replace(a, '''let doutrinaPrevPromessa = null;
function doutrinaPrevCarregar(){
  if(typeof DOUTRINA_PREV!=='undefined') return Promise.resolve();
  if(doutrinaPrevPromessa) return doutrinaPrevPromessa;
  doutrinaPrevPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-prev.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaPrevPromessa = null; falha(new Error('Não foi possível carregar a teoria.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaPrevPromessa;
}
''' + a, 1)
    a = "  } else if(!d && /^econ:/.test(chave)){"; assert t.count(a) == 1
    t = t.replace(a, """  } else if(!d && /^prev:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaPrevCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_PREV[String(chave).slice(4)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
""" + a, 1)
open(p, 'w', encoding='utf-8').write(t); print(len(fichas), 'fichas gravadas')
