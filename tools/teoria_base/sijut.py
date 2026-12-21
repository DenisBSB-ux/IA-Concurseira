import json,urllib.request,sys
API='https://normas.receita.fazenda.gov.br/api/indexacao/ato/pesquisar'
def pesquisar(numero,ano,tipos='IN',orgaos='',pag=20,termo='',vig=False):
    body={"termo":termo,"tipoData":"dataPublicacao","dataInicio":"","dataFim":"","anoAto":str(ano),"numeroAto":str(numero),"apenasAtosVigentes":vig,"apenasAtosInternos":False,"publicado":True,"internet":True,"orgaosSelecionados":orgaos,"tiposAtosSelecionados":tipos,"refino":{},"ordenacaoColuna":"publicacao","ordenacaoDirecao":"desc","paginacaoPaginaAtual":1,"paginacaoQuantidadePorPagina":pag,"skipAggregations":True}
    r=urllib.request.Request(API,data=json.dumps(body).encode(),headers={'Content-Type':'application/json','Accept':'application/json','User-Agent':'Mozilla/5.0'})
    return json.load(urllib.request.urlopen(r,timeout=60))
if __name__=='__main__':
    d=pesquisar(sys.argv[1],sys.argv[2],sys.argv[3] if len(sys.argv)>3 else 'IN')
    print(type(d), list(d.keys())[:12] if isinstance(d,dict) else len(d))
    print(json.dumps(d,ensure_ascii=False)[:1800])
