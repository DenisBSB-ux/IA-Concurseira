#!/usr/bin/env python3
"""Confere a lista BRUTA feita no Gemini contra o texto do PDF original.
Uso: python3 conferir_bruto.py <bruto.md> <fonte.txt> [--min 0.95]
  fonte.txt = texto do PDF original (pdftotext -layout original.pdf fonte.txt).
Verifica: numeração (lacunas/repetidas), Gabarito, alternativas, marcadores suspeitos
('[...]', 'ver texto acima', reticências no meio) e se o ENUNCIADO e as ALTERNATIVAS vieram do PDF
(cobertura por janelas de 6 palavras). Não altera nada; só relata."""
import re, sys, argparse
ap = argparse.ArgumentParser(); ap.add_argument('bruto'); ap.add_argument('fonte'); ap.add_argument('--min', type=float, default=0.95)
a = ap.parse_args()
def plano(s):
    s = s.replace('­', '').replace('-\n', '').replace('‐\n', '')
    s = re.sub(r'[*_`~\\]', '', s).replace('“', '"').replace('”', '"').replace('‘', "'").replace('’', "'")
    s = re.sub(r'[^\w\s%-]', ' ', s)      # sem pontuação: o PDF e o Gemini divergem em aspas e vírgulas
    return re.sub(r'\s+', ' ', s).lower().strip()
fonte = plano(open(a.fonte, encoding='utf-8', errors='ignore').read())
palavras_fonte = fonte.split(' ')
JAN = set(' '.join(palavras_fonte[i:i + 6]) for i in range(max(0, len(palavras_fonte) - 5)))
txt = open(a.bruto, encoding='utf-8').read()
partes = re.split(r'(?m)^## ?QUEST[ÃA]O (\d+)\s*$', txt)
qs = [(int(partes[k]), partes[k + 1]) for k in range(1, len(partes), 2)]
nums = [n for n, _ in qs]
print(f'Questões no bruto: {len(qs)}  (intervalo {min(nums) if nums else "-"}–{max(nums) if nums else "-"})')
rep = sorted({n for n in nums if nums.count(n) > 1}); lac = [k for k in range(min(nums), max(nums) + 1) if k not in nums] if nums else []
if rep: print('REPETIDAS:', rep)
if lac: print('LACUNAS:', lac)
probs = []
for n, corpo in qs:
    p = []
    g = re.search(r'(?m)^\**Gabarito:?\**:?\s*(\S+)\s*$', corpo)
    if not g: p.append('sem Gabarito')
    enun = re.split(r'### Alternativas', re.sub(r'^.*?### Enunciado', '', corpo, flags=re.S), maxsplit=1)[0]
    enun = re.sub(r'(?m)^\**Gabarito:?\**:?.*$', '', enun)
    alts = re.findall(r'(?m)^\s*(?:- )?(?:\*\*)?([A-E])\)(?:\*\*)?\s*(.+)$', corpo)
    me = bool(alts) or '### Alternativas' in corpo
    if me and len(alts) < 4: p.append(f'só {len(alts)} alternativas reconhecidas')
    if g and me and not re.fullmatch(r'[A-Ea-e]', g.group(1)): p.append(f'Gabarito "{g.group(1)}" não é letra')
    if g and not me and g.group(1).lower() not in ('certo', 'errado'): p.append(f'Gabarito "{g.group(1)}" não é Certo/Errado')
    if re.search(r'\[(?:figura|tabela|imagem|texto)[^\]]*\]|ver texto acima|texto acima|conforme o texto anterior|\[\.\.\.\]|\(\.\.\.\)', corpo, re.I):
        p.append('marcador no lugar do texto (figura/“texto acima”/[...]): conferir')
    for nome, bloco in (('enunciado', enun), ('alternativas', ' '.join(t for _, t in alts))):
        w = plano(bloco).split(' ')
        if len(w) < 6: continue
        js = [' '.join(w[i:i + 6]) for i in range(len(w) - 5)]
        cob = sum(1 for j in js if j in JAN) / len(js)
        if cob < a.min:
            falta = next((j for j in js if j not in JAN), '')
            p.append(f'{nome} só {cob:.0%} no PDF (a partir de “…{falta}…”)')
    if p: probs.append((n, p))
if probs:
    print(f'\nQUESTÕES COM PENDÊNCIA: {len(probs)}')
    for n, p in probs: print(f'  Q{n}: ' + ' | '.join(p))
else:
    print('\nOK: nenhuma pendência (numeração, gabarito, alternativas e texto conferem com o PDF).')
