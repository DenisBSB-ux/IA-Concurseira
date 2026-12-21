import json,urllib.request,urllib.parse,sys,os,time
sys.path.insert(0,'tools/teoria_base')
import importlib
TB=os.environ.get('TB_CAT','catalogo')      # catálogo a conferir (catalogo = AFRFB; catalogo_fono = SES-DF Fonoaudiologia)
C=importlib.import_module(TB)
VERIF='tools/teoria_base/verif.json' if TB=='catalogo' else f'tools/teoria_base/verif_{TB}.json'
H={'Accept':'application/json','User-Agent':'TCDF-Plataforma-sync/1.0 (estudo pessoal; leitura de dados abertos)'}
A='https://legis.senado.leg.br/dadosabertos/legislacao/'
def get(u):
    for i in range(3):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60))
        except Exception as e: err=e; time.sleep(2)
    raise err
def lst(x):
    if x in (None,'',{}): return []
    return x if isinstance(x,list) else [x]
cache=json.load(open(VERIF,encoding='utf-8')) if os.path.exists(VERIF) else {}
def achar(t,n,a):
    k=f'{t}|{n}|{a}'
    if k in cache: return cache[k]
    q={'tipo':t}
    if n: q['numero']=n
    if a: q['ano']=a
    try:
        d=get(A+'lista?'+urllib.parse.urlencode(q))['ListaDocumento']['documentos']
    except Exception as e:
        cache[k]={'erro':str(e)[:80]}; return cache[k]
    docs=lst(d.get('documento') if isinstance(d,dict) else d)
    if t=='CON': docs=[x for x in docs if 'REP' in x.get('normaNome','').upper() and '1988' in str(x.get('anoassinatura','1988'))] or docs
    if not docs: cache[k]={'erro':'não encontrada'}; return cache[k]
    x=docs[0]
    det=get(A+str(x['id']))['DetalheDocumento']['documentos']['documento']; det=det[0] if isinstance(det,list) else det
    ide=det.get('identificacao',{})
    cache[k]={'id':x['id'],'nome':x.get('normaNome'),'ementa':(x.get('ementa') or det.get('ementa') or '')[:400],'sit':ide.get('situacao',''),'url':ide.get('urlDocumento',''),'data':x.get('dataassinatura'),'n':len(docs)}
    return cache[k]
tot=0
for m,v in C.CAT.items():
    for e in v.get('leis',[]):
        if e['t']=='CON' and False: continue
        r=achar(e['t'],e['n'],e['a']); tot+=1
        flag='' if 'erro' not in r else '  ❌ '+r['erro']
        if 'erro' not in r: flag=(' [REVOGADA]' if r['sit']=='R' else '')+(f' [{r["n"]} docs]' if r['n']>1 else '')
        print(f"M{m:>2} | {e['r'][:48]:48} | {r.get('nome','')[:34]:34} | {r.get('ementa','')[:90]}{flag}")
json.dump(cache,open(VERIF,'w',encoding='utf-8'),ensure_ascii=False)
print(tot,'normas')
