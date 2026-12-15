#!/usr/bin/env python3
"""Gera a relação semanal de conferência legal: matéria > item > subitem de todos os editais em uso
(TCDF 2026 em js/edital.js e SEEC 2019 em js/concursos-embutidos.js), com selo ⚖️, normas do Senado e fonte a pesquisar.
Uso: python3 tools/gerar_relacao_conferencia.py   -> docs/relacao-conferencia-semanal.{md,json}
Rotina: 1x por semana (skill atualizacao-legal-semanal); matéria pendente = sem selo ou selo com mais de 7 dias."""
import json, os, re, subprocess, datetime
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
EM_USO = ('TCDF 2026', 'SEEC 2019'); LIMITE = 7
# fonte oficial a pesquisar por tipo de matéria (regex no nome da matéria)
PESQUISA = [
 (r'tribut|ICMS|ISS|IPVA|IPTU|ITCD', 'Planalto (CTN, LCs, EC 132), SINJ-DF, Portal STF/STJ (súmulas e temas)'),
 (r'financeir|AFO|or[çc]ament|p[úu]blica', 'Planalto (Lei 4.320, LRF), STN (MCASP, NBC TSP), CFC'),
 (r'contabilidade|custos|auditoria', 'CFC (NBC TG/TA/TSP), CVM, Planalto (Lei 6.404, DL 1.598)'),
 (r'civil|empresarial|penal|processual', 'Planalto (códigos), Portal STF/STJ (súmulas e temas)'),
 (r'licita|contrat|14\.?133', 'Planalto (Lei 14.133 e alterações), decretos de valores, TCU'),
 (r'Distrito Federal|LODF|DF|TCDF|Regimento', 'SINJ-DF (leis e decretos distritais), Câmara Legislativa'),
]
node = r"""
global.window=global;global.document={addEventListener(){}};global.esc=String;
const fs=require('fs');
(0,eval)(fs.readFileSync('js/edital.js','utf8')+';global.ED=EDITAL');
(0,eval)(fs.readFileSync('js/atualizacoes-legais.js','utf8')+';global.AL=ATUALIZACOES_LEGAIS');
const s=fs.readFileSync('js/concursos-embutidos.js','utf8');const i=s.indexOf('[',s.indexOf('CONCURSOS_EMBUTIDOS'));
let d=0,j=i;for(;j<s.length;j++){const c=s[j];if(c=='[')d++;else if(c==']'){d--;if(!d)break;}}
const C=JSON.parse(s.slice(i,j+1));
console.log(JSON.stringify({ED:Object.fromEntries(Object.entries(ED).map(([k,v])=>[k,{itens:v.itens||[]}])),AL:AL.map(a=>({re:a.re,data:a.data})),C:C.map(c=>({id:c.id,nome:c.nome,materias:c.materias,topicosComuns:c.topicosComuns,cargos:(c.cargos||[]).map(g=>({nome:g.nome,materias:g.materias,topicos:g.topicos}))}))}));
"""
dados = json.loads(subprocess.run(['node', '-e', node], capture_output=True, text=True, cwd=RAIZ, check=True).stdout)
fs_json = json.load(open(os.path.join(RAIZ, '.claude/skills/atualizacao-legal-semanal/fontes_senado.json'), encoding='utf-8'))
NORMAS = {k: v for k, v in fs_json.items() if isinstance(v, dict)}   # chave = norma (ex.: 'Lei 4.320'); 'mat' = regex das matérias que a citam
M = {}   # matéria -> dict(concursos=set, itens=[...])
def add(mat, conc, itens):
    m = M.setdefault(mat, dict(concursos=set(), itens=[])); m['concursos'].add(conc)
    for it in itens:
        if it not in m['itens']: m['itens'].append(it)
for mat, v in dados['ED'].items(): add(mat, 'TCDF 2026', [dict(n='', t=t, subs=[]) for t in v['itens']])
for c in dados['C']:
    if c['id'] != 'seec-2019-afrdf-pre': continue
    for mat, tops in (c.get('topicosComuns') or {}).items(): add(mat, 'SEEC 2019', tops)
    for g in c['cargos']:
        for mat, tops in (g.get('topicos') or {}).items(): add(mat, 'SEEC 2019', tops)
def selo(mat):
    for a in dados['AL']:
        if re.search(a['re'], mat, re.I): return a['data']
hoje = datetime.date.today(); saida = []; md = ['# Relação semanal de conferência legal', '', 'Gerada em %s por `tools/gerar_relacao_conferencia.py`. Regra: matéria conferida há no máximo %d dias; selo só avança com fonte realmente aberta (`selo.py`).' % (hoje.strftime('%d/%m/%Y'), LIMITE), '']
for mat in sorted(M):
    m = M[mat]; emuso = any(c in EM_USO for c in m['concursos']); sd = selo(mat)
    idade = (hoje - datetime.date.fromisoformat(sd)).days if sd else None
    dispensada = mat.lower() in [x.lower() for x in json.load(open(os.path.join(RAIZ, '.claude/skills/atualizacao-legal-semanal/sem_base_normativa.json'), encoding='utf-8'))['materias']]
    status = ('dispensada (sem base normativa)' if dispensada else 'em dia' if sd and idade <= LIMITE else ('PENDENTE (selo de %s, %d dias)' % (sd, idade) if sd else 'PENDENTE (sem selo)')) if emuso else 'catálogo (fora da verificação obrigatória)'
    pesq = next((f for r, f in PESQUISA if re.search(r, mat, re.I)), 'Planalto/SINJ-DF/STN conforme o assunto')
    nor = sorted(k for k, n in NORMAS.items() if mat in (n.get('materias') or []) or (n.get('mat') and re.search(n['mat'], mat, re.I)))
    saida.append(dict(materia=mat, concursos=sorted(m['concursos']), selo=sd, status=status, emUso=emuso, senado=nor, pesquisa=pesq, itens=m['itens']))
    md += ['## %s' % mat, '', '- Concursos: %s' % ', '.join(sorted(m['concursos'])), '- Selo ⚖️: %s | Situação: **%s**' % (sd or 'sem selo', status), '- Senado (automático): %s' % (', '.join(nor) or '—'), '- Pesquisar: %s' % pesq, '']
    if m['itens']:
        md += ['| Item | Subitens |', '|---|---|']
        for it in m['itens']: md.append('| %s%s | %s |' % ((str(it.get('n')) + ' ') if it.get('n') != '' else '', str(it.get('t', '')).replace('|', '/'), '; '.join(str(x).replace('|', '/') for x in (it.get('subs') or [])) or '—'))
        md.append('')
os.makedirs(os.path.join(RAIZ, 'docs'), exist_ok=True)
open(os.path.join(RAIZ, 'docs/relacao-conferencia-semanal.md'), 'w', encoding='utf-8').write('\n'.join(md))
json.dump(dict(geradoEm=hoje.isoformat(), limiteDias=LIMITE, materias=saida), open(os.path.join(RAIZ, 'docs/relacao-conferencia-semanal.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
pend = [s for s in saida if s['emUso'] and s['status'].startswith('PENDENTE')]
print('matérias:', len(saida), '| em uso:', sum(s['emUso'] for s in saida), '| pendentes (em uso):', len(pend), '| itens:', sum(len(s['itens']) for s in saida))
