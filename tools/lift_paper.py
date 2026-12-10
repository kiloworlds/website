"""One-time lift of paper 01 from the earlier single-file site into src/.

Text, tables and data arrays are copied by string slicing, never retyped, so every
number stays the run files' own. Usage: python lift_paper.py <old index.html>
"""
import sys, pathlib
old = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
src = pathlib.Path(__file__).resolve().parent.parent / 'src'
a = old.index('<div class="body">') + len('<div class="body">')
b = old.index('<div class="end-cta">')
body = old[a:b].strip('\n').rstrip()
d0 = old.index('/* name, other three wins')
d1 = old.index('const drawChart=')
(src / 'paper-01.body.html').write_text(body + '\n', encoding='utf-8', newline='\n')
(src / 'paper-01.data.js').write_text(old[d0:d1].rstrip() + '\n', encoding='utf-8', newline='\n')
print(len(body), d1 - d0)
