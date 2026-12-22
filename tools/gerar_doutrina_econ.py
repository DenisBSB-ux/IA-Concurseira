#!/usr/bin/env python3
"""Gera o pop-up de teoria (📖) de Economia e Finanças Públicas (edital RFB/AFRFB, matéria 6):
  js/doutrina-econ.js (uma ficha por item folha do edital, a partir de tools/apostila_econrfb_dados.json:
  resumo teórico, tabelas comparativas e checklist, os mesmos textos da apostila) + bloco ECON_BLOCO de js/teoria.js
  (mapa: número do assunto da questão -> ficha) + carregador e ligação em doutrinaDaQuestao/doutrinaTitulo/leiAbrirDoutrina.
Uso: python3 tools/gerar_doutrina_econ.py   (rodar de novo sempre que o JSON da apostila mudar)"""
import re, os, json
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(RAIZ, 'tools', 'apostila_econrfb_dados.json'), encoding='utf-8'))
def plano(t):                       # o pop-up escreve texto simples: tira o negrito e o destaque do .md
    t = re.sub(r'==(.+?)==', r'\1', t); t = re.sub(r'\*\*(.+?)\*\*', r'\1', t)
    return re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)', r'“\1”', t).strip()
def titulo_item(k):                 # título do item no edital da RFB (matéria 6)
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
    fichas[k] = {'titulo': tit, 'secs': secs, 'fontes': [['Resumo próprio feito a partir das resoluções das questões e do texto das normas carregadas no site; conferido em 22/12/2026', '']]}
open(os.path.join(RAIZ, 'js', 'doutrina-econ.js'), 'w', encoding='utf-8').write(
    '/* Teoria de Economia e Finanças Públicas (edital RFB, matéria 6): resumo, tabelas comparativas e checklist por item (gerado por tools/gerar_doutrina_econ.py a partir de tools/apostila_econrfb_dados.json).\n   Carregado só ao abrir o pop-up (o mapa assunto -> ficha fica em js/teoria.js, bloco ECON_BLOCO). */\nconst DOUTRINA_ECON = ' + json.dumps(fichas, ensure_ascii=False, indent=1) + ';\n')
bloco = '''/* ECON_BLOCO:INI (gerado por tools/gerar_doutrina_econ.py) */
const ECON_TITULOS = ''' + json.dumps(titulos, ensure_ascii=False) + ''';
function doutrinaEconDaQuestao(q){
  if(!/^economia e finan[çc]as p[úu]blicas/i.test(String(q.materia||'').trim())) return null;
  for(const x of [q.tema, q.temaOriginal]){
    const m = String(x||'').trim().match(/^(\\d+(?:\\.\\d+)*)\\b/);
    if(m && ECON_TITULOS[m[1]]) return 'econ:' + m[1];
  }
  return null;
}
/* ECON_BLOCO:FIM */'''
p = os.path.join(RAIZ, 'js', 'teoria.js'); t = open(p, encoding='utf-8').read()
if 'ECON_BLOCO:INI' in t: t = re.sub(r'/\* ECON_BLOCO:INI.*?ECON_BLOCO:FIM \*/', lambda _m: bloco, t, flags=re.S)
else:
    a = 'function doutrinaDaQuestao(q){'; assert t.count(a) == 1; t = t.replace(a, bloco + '\n' + a, 1)
    a = '|| doutrinaCpDaQuestao(q); if(k) return k;'; assert t.count(a) == 1; t = t.replace(a, '|| doutrinaCpDaQuestao(q) || doutrinaEconDaQuestao(q); if(k) return k;', 1)
    a = "  if(/^cp:/.test(chave)) return 'Contabilidade Pública · '"; assert t.count(a) == 1
    t = t.replace(a, "  if(/^econ:/.test(chave)) return 'Economia · ' + (ECON_TITULOS[String(chave).slice(5)] || 'teoria');\n" + a, 1)
    a = 'let doutrinaCpPromessa = null;'; assert t.count(a) == 1
    t = t.replace(a, '''let doutrinaEconPromessa = null;
function doutrinaEconCarregar(){
  if(typeof DOUTRINA_ECON!=='undefined') return Promise.resolve();
  if(doutrinaEconPromessa) return doutrinaEconPromessa;
  doutrinaEconPromessa = new Promise((ok,falha)=>{
    const sc = document.createElement('script'); sc.src = 'js/doutrina-econ.js?v=' + ((window.__TCDF_BUILD__||{}).versao||'');
    sc.onload = ok; sc.onerror = ()=>{ doutrinaEconPromessa = null; falha(new Error('Não foi possível carregar a teoria.')); };
    anexarScriptComTimeout(sc);
  });
  return doutrinaEconPromessa;
}
''' + a, 1)
    a = "  } else if(!d && /^cp:/.test(chave)){"; assert t.count(a) == 1
    t = t.replace(a, """  } else if(!d && /^econ:/.test(chave)){
    document.getElementById('lei-corpo').textContent = 'Carregando…';
    try{ await doutrinaEconCarregar(); }catch(e){ document.getElementById('lei-corpo').textContent = e.message; return; }
    d = DOUTRINA_ECON[String(chave).slice(5)]; if(d) ini = doutrinaDfSecao(d, BY_UID[uid]||{});
""" + a, 1)
open(p, 'w', encoding='utf-8').write(t); print(len(fichas), 'fichas gravadas')
