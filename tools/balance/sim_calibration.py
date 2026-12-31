# headless AI-vs-AI measurement by down/distance, coverage, blitz, box -> table comparable to real26.py
import sys,json,asyncio
from playwright.async_api import async_playwright
JS="""(N)=>{const D=window.__SIM__;const T=Object.keys(D.teams).filter(n=>D.teams[n].rush_ypc);const A={};
const add=(k,f)=>{const c=A[k]=A[k]||{};for(const q in f)c[q]=(c[q]||0)+(+f[q]);};let pts=0,games=0,gd={};
for(let i=0;i<N;i++){const a=T[(i*37+11)%T.length],b=T[(i*53+5)%T.length];if(a===b)continue;const g=SimEngine.init(D,a,b,{seed:1000+i});SimAdv.setup(g,{});SimAdv.simToEnd(g);games++;pts+=g.score.home+g.score.away;
for(const e of g.log){if(!e.adv||!e.offKey||!e.down||e.type==='penalty')continue;let m=Math.abs(e.lead||0);if(e.q>=4&&m>=22)continue;
const C=SimAdv.CON[e.adv.oc.concept];let res=e.res==='fumble'?(/SACK/.test(e.text)?'sack':/Complete/.test(e.text)?'comp':'run'):e.res;const p=res!=='run'||e.scr;const y=e.yards||0,t=e.togo,d=e.down;
const b=d===1?'1':Math.min(d,3)+'&'+(t<=2?'1-2':t<=6?'3-6':t<=10?'7-10':'11+');const ks=['all','dd '+b];if(e.ball0>=80)ks.push('z rz');
if(p){ks.push('cov '+e.adv.dc.cov,'pres '+e.adv.dc.pres,'fam '+C.fam);if(e.adv.why&&e.adv.why.prot!=null)ks.push('press '+!!e.adv.why.press,'prot '+e.adv.why.prot,'read '+e.adv.why.read);if(e.adv.seq)ks.push('seq '+e.adv.seq.lv)}else{ks.push('box '+Math.floor(e.adv.box),'rc '+e.adv.oc.concept);if(e.adv.seq)ks.push('rseq '+e.adv.seq.lv)}
const s=y>=(d===1?.4:d===2?.6:1)*t;const f={n:1,y,suc:s};if(p)Object.assign(f,{p:1,py:y,comp:res==='comp',cy:res==='comp'?y:0,sk:res==='sack',int:res==='int',att:!e.scr&&res!=='sack',scr:!!e.scr,big:y>=20,pr:!!(e.adv.why&&e.adv.why.press)});else Object.assign(f,{r:1,ry:y,stuff:y<=0,rb:y>=10});if(d>=3){f.c3=1;f.conv=y>=t}
for(const k of ks)add(k,f);}}
return {A,ppt:pts/games/2,games};}"""
async def main(f,n):
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:200]))
    await pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
    await pg.goto('file://'+f);await pg.wait_for_timeout(1500)
    r=await pg.evaluate(JS,n);print('games',r['games'],'pts/team %.1f'%r['ppt'],'plays/game %.0f'%(r['A']['all']['n']/r['games']),er[:3])
    pc=lambda a,b:'%5.1f'%(100*a/b) if b else '  -  '
    print('key               n    run%  ypr stuff r10+ | comp% yds/c yd/db sack% int% 20+% press | succ conv')
    for k in sorted(r['A']):
      c={**dict.fromkeys('n y suc p py comp cy sk int att scr big pr r ry stuff rb c3 conv'.split(),0),**r['A'][k]}
      if c['n']<60:continue
      print(f"{k:16s}{c['n']:6.0f} {pc(c['r'],c['n'])} {c['ry']/max(1,c['r']):5.2f} {pc(c['stuff'],c['r'])} {pc(c['rb'],c['r'])} | {pc(c['comp'],c['att'])} {c['cy']/max(1,c['comp']):5.1f} {c['py']/max(1,c['p']):5.2f} {pc(c['sk'],c['p'])} {pc(c['int'],c['p'])} {pc(c['big'],c['p'])} {pc(c['pr'],c['p'])} scr{pc(c['scr'],c['p'])} | {pc(c['suc'],c['n'])} {pc(c['conv'],c['c3'])}")
    await b.close()
asyncio.run(main(sys.argv[1],int(sys.argv[2])))
