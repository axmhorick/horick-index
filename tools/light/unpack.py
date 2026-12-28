"""Unpack the encrypted light-refresh kit: PASS=... python3 tools/light/unpack.py <folder>   (run from the repo clone)"""
import json, os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.dirname(os.path.dirname(here)); dst = os.path.abspath(sys.argv[1]); os.makedirs(dst, exist_ok=True)
t = os.path.join(dst, '_kit.json'); subprocess.run(['node', f'{here}/decrypt_page.js', f'{repo}/private/kit.html', t], check=True)
K = json.load(open(t, encoding='utf-8')); os.remove(t)
for n, c in K.items(): open(os.path.join(dst, os.path.basename(n)), 'w', encoding='utf-8', newline='').write(c)
print('unpacked', len(K), 'files into', dst)
