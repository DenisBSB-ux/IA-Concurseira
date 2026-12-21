"""Confere cada IN do catalogo_ins.py na base oficial de normas da Receita (Sijut, API pública): ato principal (não 'Retificação'), órgão, ementa, vigência e link.
Uso (na raiz do repositório): python3 tools/teoria_base/verifica_ins.py   -> grava tools/teoria_base/verif_ins.json e lista as revogadas/não encontradas."""
import json,sys,html,re
sys.path.insert(0,'tools/teoria_base')
import sijut, catalogo_ins as CI
saida={}
for n,a,sig,mats in CI.INS:
    k=f'{sig}|{n}|{a}'
    try: d=sijut.pesquisar(str(n),str(a),'67' if sig=='CGSN' else '42','51' if sig=='CGSN' else '',pag=20)  # CGSN = Resolução do Comitê Gestor do Simples Nacional
    except Exception as e: saida[k]={'erro':str(e)[:80]}; print('ERRO',k,e); continue
    atos=[x for x in d['atos'] if x['numeroAto']==str(n) and x['anoAto']==str(a) and sig in [o['siglaOrgao'] for o in x['orgaos']]]
    princ=[x for x in atos if not re.match(r'(Retifica|Republica)',html.unescape(x['ementa'] or ''))]
    if not princ: saida[k]={'erro':'ato principal não encontrado'}; print('NÃO ENCONTRADA',k); continue
    x=princ[0]
    saida[k]={'id':x['idAto'],'data':x['dataAto'],'vigente':x['vigente']=='1','ementa':html.unescape(x['ementa']),'url':x['urlVisualizacao'],'obs':html.unescape(str(x.get('textoConsulta') or ''))}
    print(('OK ' if saida[k]['vigente'] else 'REVOGADA ')+f"IN {sig} {n}/{a} ({x['dataAto']}): {saida[k]['ementa'][:110]} {saida[k]['obs'][:70] if not saida[k]['vigente'] else ''}")
json.dump(saida,open('tools/teoria_base/verif_ins.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
