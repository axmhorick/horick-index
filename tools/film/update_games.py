"""Swap fresh game data into the live (decrypted) Film Room page: python3 update_games.py <page> <outdir from build_film.py + natl.js + next.json>"""
import json,sys
f,o=sys.argv[1:3];s=open(f,encoding='utf-8').read();j=lambda n:json.dumps(json.load(open(f'{o}/{n}.json')),separators=(',',':'),ensure_ascii=False)
for k,n in(('INDEX','index'),('ROUTES','routes'),('NATL','natl'),('NEXT','next')):
    a=s.index(f'const {k} = ')+len(f'const {k} = ');_,e=json.JSONDecoder().raw_decode(s[a:]);s=s[:a]+j(n)+s[a+e:]
open(f,'w',encoding='utf-8').write(s);print('updated',len(s))
