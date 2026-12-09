#!/usr/bin/env python3
"""Varredura entre matérias (regra de 09/12/2026): para cada item/subitem folha do edital em uso que tem MENOS de 10 questões na lista da própria matéria,
procura questões prontas em OUTRAS listas do site cujo assunto cobre o mesmo tema, para copiar (resolução intacta) em vez de refazer. Só relatório.
Uso: varredura_entre_materias.py <zip-ou-pasta-do-site> [id-do-concurso=seec-2019-afrdf-pre] [saida.md] [pasta-de-saida]
Com a 4ª opção (após aprovação do relatório) grava um .md por matéria de destino com as questões COPIADAS (resolução e gabarito intactos; só o Assunto vira o do item do edital)."""
import re, sys, json, zipfile, os, glob, unicodedata, collections
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def norm(t): return re.sub(r'[^a-z0-9 ]', ' ', unicodedata.normalize('NFKD', t.lower()).encode('ascii', 'ignore').decode())
STOP = set('de da do das dos e a o as os em na no nas nos para por com sem sobre ao aos que um uma ou se sua seu'.split())
def toks(t): return {w for w in norm(t).split() if len(w) > 2 and w not in STOP}
def listas(o):
    if os.path.isdir(o): return {os.path.basename(f): open(f, encoding='utf-8').read() for f in glob.glob(o + '/*.md')}
    z = zipfile.ZipFile(o); return {n: z.read(n).decode('utf-8') for n in z.namelist() if n.endswith('.md')}
# matéria do edital → listas do site que são a "própria" (a lista de D.Tributário alimenta Direito Tributário e Legislação Tributária; as demais, nome igual)
PROPRIAS = {'direito tributario': ['d tributario'], 'legislacao tributaria': ['d tributario']}
def edital(cid):
    emb = open(os.path.join(RAIZ, 'js', 'concursos-embutidos.js'), encoding='utf-8').read()
    i0 = emb.index(f'"id": "{cid}"'); m = re.search(r'\n   \{\n     "id": "', emb[i0 + 20:]); fim = i0 + 20 + m.start() if m else len(emb)
    out = {}
    for mm in re.finditer(r'^ {4,6}"([^"]+)": \[\n\s+\{\s*"n":', emb[i0:fim], re.M):
        j = i0 + mm.end() - len(mm.group(0)) + mm.group(0).index('['); d = 0
        for p in range(j, fim):
            if emb[p] == '[': d += 1
            elif emb[p] == ']':
                d -= 1
                if d == 0: break
        try: out[mm.group(1)] = json.loads(emb[j:p + 1])
        except Exception: pass
    return out
def main():
    cid = sys.argv[2] if len(sys.argv) > 2 else 'seec-2019-afrdf-pre'; saida = sys.argv[3] if len(sys.argv) > 3 else None
    ED = edital(cid); L = listas(sys.argv[1]); por = collections.defaultdict(list)   # matéria da lista -> [(assunto, bloco)]
    for nome, ex in L.items():
        mat = (re.search(r'(?m)^# (.*)$', ex) or [0, nome])[1].strip()
        for b in re.split(r'(?m)^(?=## QUESTÃO \d+\s*$)', ex)[1:]:
            a = re.search(r'\*\*Assunto:\*\*\s*(.*)', b); por[mat].append((a.group(1).strip() if a else '', b))
    pasta = sys.argv[4] if len(sys.argv) > 4 else None; copiar = collections.defaultdict(dict)   # matéria destino -> {id: bloco}
    linhas = ['# Varredura entre matérias — itens abaixo de 10 questões com candidatas em outras listas', '', f'Edital: `{cid}`. Só relatório: nada foi copiado.', '']; tot = 0
    for mat, itens in ED.items():
        proprias = [m for m in por if norm(m).strip() == norm(mat).strip() or norm(m).strip() in PROPRIAS.get(norm(mat).strip(), [])]
        folhas = []
        for it in itens:
            subs = it.get('subs') or []
            if subs:
                for sb in subs:
                    n = (re.match(r'^(\d+(?:\.\d+)*)', sb) or [0, ''])[1]
                    if n and not any(s2.startswith(n + '.') for s2 in subs): folhas.append((n, re.sub(r'^\d+(?:\.\d+)*\.?\s*', '', sb).strip(' .')))
            else: folhas.append((str(it['n']), it['t']))
        rel = []
        for n, t in folhas:
            tk = toks(t)
            if len(tk) < 2: continue
            propria = sum(1 for m_ in proprias for a, _ in por[m_] if toks(re.sub(r'^\d+(?:\.\d+)*\.?\s*', '', a)) and len(tk & toks(re.sub(r'^\d+(?:\.\d+)*\.?\s*', '', a))) / len(tk | toks(re.sub(r'^\d+(?:\.\d+)*\.?\s*', '', a))) >= 0.6)
            if propria >= 10: continue
            achou = collections.Counter()
            for outra, qs in por.items():
                if outra in proprias: continue
                for a, b in qs:
                    ta = toks(re.sub(r'^\d+(?:\.\d+)*\.?\s*', '', a))
                    if ta and len(tk & ta) / len(tk | ta) >= 0.6:
                        achou[outra] += 1
                        idq = (re.search(r'\*\*ID:\*\*\s*(\S+)', b) or [0, b[:80]])[1]
                        if idq not in copiar[mat]: copiar[mat][idq] = re.sub(r'(\*\*Assunto:\*\*).*', lambda m_: m_.group(1) + f' {n} {t}', b, count=1)
            if achou: rel.append(f'- **{n} {t}** (tem {propria}): ' + ', '.join(f'{k} ({v})' for k, v in achou.most_common())); tot += sum(achou.values())
        if rel: linhas += [f'## {mat}' + ('' if proprias else ' (sem lista própria no site)'), ''] + rel + ['']
    linhas.insert(3, f'Total de candidatas: **{tot}**.'); txt = '\n'.join(linhas)
    if saida: open(saida, 'w', encoding='utf-8').write(txt)
    if pasta:
        os.makedirs(pasta, exist_ok=True)
        for mat, blocos in copiar.items():
            out = [f'# {mat}', '']
            for i, b in enumerate(blocos.values(), 1): out.append(re.sub(r'^## QUESTÃO \d+', f'## QUESTÃO {i}', b.rstrip(), count=1, flags=re.M) + '\n')
            nome = os.path.join(pasta, f'Copiadas de outras listas - {mat} - 2026-12-09.md'); open(nome, 'w', encoding='utf-8').write('\n'.join(out)); print(len(blocos), nome)
    print(txt[:3000])
main()
