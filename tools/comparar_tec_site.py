#!/usr/bin/env python3
"""Compara a lista original do TEC com TODAS as listas já prontas do site (zip/pasta de exportação), não só a da mesma matéria.
Regra de duplicata do site: início + fim do enunciado normalizados (80+80 caracteres).
Uso: comparar_tec_site.py <tec.txt> <zip-ou-pasta-com-listas.md> <matéria-alvo> [saida.json]
Saída (JSON): na_materia (já existe na matéria-alvo), em_outra (existe em outra matéria: reaproveitar resolução, só reclassificar pelo edital), faltantes (de fato inéditas p/ o site)."""
import re, sys, json, zipfile, unicodedata, os, glob
def norm(t): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', t.lower()).encode('ascii', 'ignore').decode())
def key(t): n = norm(t); return (n[:80], n[-80:])
def enun_tec(b):
    m = re.search(r'(?m)^\d+\)\s*\n(.*?)(?:\n\s*a\)|\n\s*Certo\s*\n\s*Errado|\Z)', b, re.S); return m.group(1) if m else b
def listas(origem):
    if ',' in origem:      # várias fontes (zip e/ou pastas) separadas por vírgula
        d = {}
        for o in origem.split(','): d.update(listas(o))
        return d
    if os.path.isdir(origem): return {os.path.basename(f): open(f, encoding='utf-8').read() for f in glob.glob(origem + '/**/*.md', recursive=True)}
    z = zipfile.ZipFile(origem); return {n: z.read(n).decode('utf-8') for n in z.namelist() if n.endswith('.md')}
def main():
    tec, origem, alvo = sys.argv[1:4]; saida = sys.argv[4] if len(sys.argv) > 4 else None
    blocks = re.split(r'(?m)^(?=www\.tecconcursos\.com\.br/questoes/\d+\s*$)', open(tec, encoding='utf-8').read())[1:]
    idx = {}   # chave -> (lista, assunto, matéria)
    for nome, ex in listas(origem).items():
        mat = (re.search(r'(?m)^# (.*)$', ex) or [0, nome])[1] if True else nome
        for b in re.split(r'(?m)^(?=## QUESTÃO \d+\s*$)', ex)[1:]:
            m = re.search(r'### Enunciado\n(.*?)\n\n\*\*Gab', b, re.S)
            if not m: continue
            a = re.search(r'\*\*Assunto:\*\*\s*(.*)', b)
            idx.setdefault(key(re.sub(r'(?m)^[a-e]\) .*$', '', m.group(1))), (nome, a.group(1).strip() if a else '', mat))
    r = dict(na_materia=[], em_outra=[], faltantes=[])
    for i, b in enumerate(blocks):
        k = key(enun_tec(b)); h = idx.get(k)
        if not h: r['faltantes'].append(i)
        elif norm(alvo) in norm(h[0] + h[2]): r['na_materia'].append(dict(i=i, assunto=h[1]))
        else: r['em_outra'].append(dict(i=i, lista=h[0], assunto=h[1]))
    print(f'TEC {len(blocks)} | já na matéria {len(r["na_materia"])} | em OUTRA lista do site (reaproveitar) {len(r["em_outra"])} | realmente faltantes {len(r["faltantes"])}')
    for x in r['em_outra'][:15]: print('  em outra:', x['lista'][:55], '|', x['assunto'][:60])
    if saida: json.dump(r, open(saida, 'w'), ensure_ascii=False, indent=1)
main()
