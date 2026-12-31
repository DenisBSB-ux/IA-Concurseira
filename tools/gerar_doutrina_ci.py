#!/usr/bin/env python3
"""Gera o pop-up de teoria (📖) de Comércio Internacional (edital RFB/AFRFB, matéria 14):
  js/doutrina-ci.js (uma ficha por item folha do edital, a partir de tools/apostila_cirfb_dados.json:
  resumo teórico, tabelas comparativas e checklist, os mesmos textos da apostila) + bloco CI_BLOCO de js/teoria.js
  (mapa: número do assunto da questão -> ficha) + carregador e ligação em doutrinaDaQuestao/doutrinaTitulo/leiAbrirDoutrina.
Uso: python3 tools/gerar_doutrina_ci.py   (rodar de novo sempre que o JSON da apostila mudar)"""
import re, os, json
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(RAIZ, 'tools', 'apostila_cirfb_dados.json'), encoding='utf-8'))
def plano(t):                       # o pop-up escreve texto simples: tira o negrito e o destaque do .md
    t = re.sub(r'==(.+?)==', r'\1', t); t = re.sub(r'\*\*(.+?)\*\*', r'\1', t)
    return re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)', r'“\1”', t).strip()
def titulo_item(k):                 # título do item no edital da RFB (matéria 14)
    emb = open(os.path.join(RAIZ, 'js', 'concursos-embutidos.js'), encoding='utf-8').read()
    L = json.loads(emb[emb.index('['):emb.rindex(']') + 1]); c = [x for x in L if x['id'] == 'rfb-2026-carreira-tributaria-aduaneira'][0]
    m = c['cargos'][0]['materias'][5]; nome = c['cargos'][0]['topicos'][m] if False else None
    for it in c['cargos'][0]['topicos'][m]:
        if it['n'] == k: return it['t']
        for s in it.get('subs', []):
            if s.split(' ')[0] == k: return s.split(' ', 1)[1]
    return k
fichas = {}; titulos = {}
for k, f in D.items():
    secs = [{'titulo': 'Resumo teórico', 'lei': [plano(f['resumo'])]}]
    for t in f.get('tabelas', []):
        linhas = [plano(' · '.join(t['cab']))] + [plano(f'{r[0]}: ' + ' | '.join(r[1:])) for r in t['linhas']]
        secs.append({'titulo': t['titulo'], 'lei': linhas})
    if f.get('checklist'): secs.append({'titulo': 'Checklist de fixação', 'lei': [plano(x) for x in f['checklist']]})
    if f.get('nota_revisao'): secs[0]['peg'] = plano(f['nota_revisao'])
    tit = titulo_item(k); titulos[k] = tit
    # o pop-up lê d.fontes.map(...) para o rodapé "Síntese própria; fontes:": sem o campo a ficha não abre (ficava em "Carregando…")
    fichas[k] = {'titulo': tit, 'secs': secs, 'fontes': (f.get('fontes') or [['Resumo próprio feito a partir das resoluções das questões e do texto das normas carregadas no site; conferido em 30/12/2026', '']])}
open(os.path.join(RAIZ, 'js', 'doutrina-ci.js'), 'w', encoding='utf-8').write(
    '/* Teoria de Comércio Internacional (edital RFB, matéria 14): resumo, tabelas comparativas e checklist por item (gerado por tools/gerar_doutrina_ci.py a partir de tools/apostila_cirfb_dados.json).\n   Carregado só ao abrir o pop-up (o mapa assunto -> ficha fica em js/teoria.js, bloco CI_BLOCO). */\nconst DOUTRINA_CI = ' + json.dumps(fichas, ensure_ascii=False, indent=1) + ';\n')
bloco = '''/* CI_BLOCO:INI (gerado por tools/gerar_doutrina_ci.py) */
const CI_TITULOS = ''' + json.dumps(titulos, ensure_ascii=False) + ''';
function doutrinaCiDaQuestao(q){
  if(!/^com[ée]rcio internacional/i.test(String(q.materia||'').trim())) return null;
  for(const x of [q.tema, q.temaOriginal]){
    const m = String(x||'').trim().match(/^(\\d+(?:\\.\\d+)*)\\b/);
    if(m && CI_TITULOS[m[1]]) return 'ci:' + m[1];
  }
  return null;
}
/* CI_BLOCO:FIM */'''
p = os.path.join(RAIZ, 'js', 'teoria.js'); t = open(p, encoding='utf-8').read()
if 'CI_BLOCO:INI' in t: t = re.sub(r'/\* CI_BLOCO:INI.*?CI_BLOCO:FIM \*/', lambda _m: bloco, t, flags=re.S)
else:
    a = 'function doutrinaDaQuestao(q){'; assert t.count(a) == 1; t = t.replace(a, bloco + '\n' + a, 1)
    a = '|| doutrinaEconDaQuestao(q)'; assert t.count(a) == 1; t = t.replace(a, '|| doutrinaEconDaQuestao(q) || doutrinaCiDaQuestao(q)', 1)
    a = "  if(/^econ:/.test(chave)) return 'Economia · '"; assert t.count(a) == 1
    t = t.replace(a, "  if(/^ci:/.test(chave)) return 'Comércio Internacional · ' + (CI_TITULOS[String(chave).slice(5)] || 'teoria');\n" + a, 1)
    a = 'let doutrinaEconPromessa = null;'; assert t.count(a) == 1
    t = t.replace(a, '''let doutrinaCiPromessa = null;
function doutrinaCiCarregar(){
  if(typeof DOUTRINA_CI!=='undefined') return Promise.resolve();
  if(doutrinaCiPromessa) return doutrinaCiPromessa;
  doutrinaCiPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-ci.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaCiPromessa = null; falha(new Error('Não foi possível carregar a teoria.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaCiPromessa;
}
''' + a, 1)
    a = "  } else if(!d && /^econ:/.test(chave)){"; assert t.count(a) == 1
    t = t.replace(a, """  } else if(!d && /^ci:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaCiCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_CI[String(chave).slice(5)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
""" + a, 1)
open(p, 'w', encoding='utf-8').write(t); print(len(fichas), 'fichas gravadas')
