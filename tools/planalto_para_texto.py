#!/usr/bin/env python3
"""Converte o HTML compilado do Planalto em js/<arq>-texto.js ({"N":[caput, §, incisos...]}), descartando o texto tachado (redação antiga).
Uso: planalto2js.py <html> <saida.js> <GLOBAL> "<comentario>" """
import sys, re, json, html
from html.parser import HTMLParser
src, out, glob, com = sys.argv[1:5]
raw = open(src, 'rb').read().decode('windows-1252', 'replace')
class P(HTMLParser):
    def __init__(s): super().__init__(convert_charrefs=True); s.paras=[]; s.cur=[]; s.strike=0; s.stack=[]; s.sbuf=[]
    def handle_starttag(s, t, a):
        if t in ('strike','s','del'): s.strike+=1; s.stack.append(t)
        elif t in ('p','br','div','tr','h1','h2','h3','h4','li','table'): s.flush()
        elif t=='script' or t=='style': s.strike+=1; s.stack.append(t)
    def handle_endtag(s, t):
        if t in ('strike','s','del','script','style') and s.stack and t in s.stack:
            while s.stack:
                x=s.stack.pop(); s.strike-=1
                if x==t: break
            if s.strike==0:
                # o Planalto às vezes tacha só o sinal ordinal (§ 1<strike>º</strike>): isso não é redação antiga
                if ''.join(s.sbuf).strip() in ('º','°','o','ª'): s.cur.append('º')
                s.sbuf=[]
        elif t in ('p','div','tr','h1','h2','h3','h4','li','table'): s.flush()
    def handle_data(s, d):
        if not s.strike: s.cur.append(d)
        elif s.stack and s.stack[0] in ('strike','s','del'): s.sbuf.append(d)
    def flush(s):
        t=re.sub(r'\s+',' ',''.join(s.cur).replace('\xa0',' ')).strip(); s.cur=[]
        t=re.sub(r'(?<=\d)o\b','º',t)   # 1o -> 1º (padrão dos demais js/*-texto.js)
        if t: s.paras.append(t)
p=P(); p.feed(raw); p.flush()
art=re.compile(r'^Art\.?\s*(\d+)\s*[ºo°]?(?:-([A-Z]{1,2})\b)?\s*[.\-–]?\s*(.*)$')
import os as _os
if _os.environ.get('TRATADO') == '1': art=re.compile(r'(?i:^Artigo)\s+(\d+)\s*[ºo°]?(?:-([A-Z]{1,2})\b)?\s*[.\-–]?\s*(.*)$')   # tratado internacional promulgado por decreto: os artigos do tratado são "Artigo N" (os do decreto, "Art. Nº", ficam de fora)   # sufixo de artigo só com hífen colado (Art. 5º-A); \"Art. 2º - A União\" não é o art. 2º-A
cab=re.compile(r'^(LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O|PARTE|ANEXO|DISPOSI[ÇC][ÕO]ES)\b', re.I)
import os
SO_ANEXO = os.environ.get('SO_ANEXO') == '1'     # decreto que aprova regulamento (ex.: RIR, Decreto 9.580): só vale o texto do ANEXO (o regulamento), não os artigos do decreto
res={}; k=None; fim=False; em_anexo=not SO_ANEXO
for t in p.paras:
    if SO_ANEXO and not em_anexo:
        if re.match(r'^ANEXO\b',t,re.I): em_anexo=True
        continue
    if not SO_ANEXO and re.match(r'^ANEXO\b',t,re.I) and res: fim=True
    if fim: break
    m=art.match(t)
    if m and not re.match(r'^Art\.?\s*\d+\S*\s*(?:a|e)\s',t):
        key=m.group(1)+('-'+m.group(2) if m.group(2) else '')
        if key in res: k=None; continue
        res[key]=[re.sub(r'\s+',' ',t)]; k=key; continue
    if cab.match(t) and t.upper()==t: k=k; continue
    if k and not re.match(r'^(Texto compilado|Presid[êe]ncia|Subchefia|Brasília|Mensagem de veto|Vide|Regulamento|Convers[ãa]o)',t):
        res[k].append(t)
js='/* '+com+' — carregado só quando alguém abre um artigo. */\nconst '+glob+' = '+json.dumps(res,ensure_ascii=False,separators=(',',':'))+';\n'
open(out,'w',encoding='utf-8').write(js)
print(out, len(res),'artigos', len(js)//1024,'KB')
