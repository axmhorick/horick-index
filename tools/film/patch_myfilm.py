#!/usr/bin/env python3
"""Dec 31, 2026: adds the "My film" room to the decrypted Film Room page. Safe to re-run: it swaps the marked blocks."""
import sys, os
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'myfilm'); f=sys.argv[1]; s=open(f,encoding='utf-8').read()
for tag,n in (('MYFILMCSS','myfilm.css'),('MYFILM','myfilm.js')):
    new=open(os.path.join(H,n),encoding='utf-8').read().strip(); a,z='/*%s*/'%tag,'/*/%s*/'%tag
    if a in s: i,j=s.index(a),s.index(z)+len(z); s=s[:i]+new[new.index(a):new.index(z)+len(z)]+s[j:]
    else: assert s.count('</body></html>')==1; s=s.replace('</body></html>',new+'\n</body></html>')
# newest games arrive before PFF charts routes and coverage: say so, and never print an empty route name
for x,y in (("on a ${routeLabel(P.rtg)} (${P.pd","${P.rtg ? 'on a ' + routeLabel(P.rtg) + ' ' : ''}(${P.pd"),("P.pa ? 'play action' : '', P.mo ? 'motion' : ''].filter(Boolean).join(' · ')}","P.pa ? 'play action' : '', P.mo ? 'motion' : '', P.rp === 'P' && !P.rt ? 'routes not charted yet, paths are a guess' : '', P.rp === 'P' && !P.cv ? 'coverage not charted yet' : ''].filter(Boolean).join(' · ')}")):
    if y not in s:
        assert s.count(x)==1,x; s=s.replace(x,y)
a,z='/*NNIFILM*/','/*/NNIFILM*/'; new=a+' window.NNIFILM = { INDEX, CACHE, loadGame, buildPlay, DT, pressOf, callO, covX, situation, describe, isBlock, HASHY, routeLabel }; '+z  # what My film borrows from the Film Room
if a in s: i,j=s.index(a),s.index(z)+len(z); s=s[:i]+new+s[j:]
else:
    k=s.index('</script><style>/*MYFILMCSS*/'); t=s.rindex('}',0,k); s=s[:t]+new+'\n'+s[t:]
open(f,'w',encoding='utf-8').write(s); print('myfilm ok')
