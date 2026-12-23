const fs=require('fs');const [,,which,N]=process.argv;const s=fs.readFileSync('/tmp/tpl_eng.html','utf8');
const dir=which==='old'?'/home/claude/games_old/':'/home/claude/film/out/games/';const ROUTES0=JSON.parse(fs.readFileSync(which==='old'?'/home/claude/routes_old.json':'/home/claude/film/out/routes.json'));
const grab=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b));const pre=grab('const lerp = ','// ======================================================================== play reconstruction');
const clampL=(s.match(/^const clamp = .*$/m)||s.match(/clamp = \([^\n]*/)||[''])[0];const hashL=(s.match(/^.*HASHY = .*$/m)||[''])[0];
const eng=which==='old'?grab('// ======================================================================== play reconstruction','// ======================================================================== 3D renderer'):fs.readFileSync('/home/claude/film/play_engine.js','utf8');
globalThis.ROUTES=ROUTES0;globalThis.COLORS={};
(0,eval)((/clamp/.test(pre)&&/const clamp/.test(pre)?'':clampL.startsWith('const')?clampL:'const '+clampL)+'\n'+(/HASHY =/.test(pre)?'':hashL)+'\n'+pre+'\n'+eng+'\nglobalThis.buildPlay=buildPlay;globalThis.getSnap=()=>SNAP;');
const files=fs.readdirSync(dir).filter((_,i)=>i%Math.ceil(1006/(+N||40))===3);const M={};const add=(k,v)=>{(M[k]=M[k]||[]).push(v)};let n=0,err=0,t0=Date.now();
for(const f of files){const G=JSON.parse(fs.readFileSync(dir+f));for(const P of G.plays){let S;try{S=buildPlay(G,P)}catch(e){err++;if(err<4)console.log(f,P.i,e.stack.split('\n').slice(0,3).join('|'));continue}n++;const snap=getSnap(),ix=q=>S.pl.indexOf(q),at=(q,t)=>{const F=S.frames[Math.min(S.frames.length-1,Math.round(t/0.05))],i=ix(q);return[F[i*2],F[i*2+1]]},d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 let bad=0,mx=0;for(let k=1;k<S.frames.length;k++)for(let i=0;i<S.pl.length;i++){const v=Math.hypot(S.frames[k][i*2]-S.frames[k-1][i*2],S.frames[k][i*2+1]-S.frames[k-1][i*2+1])/0.05;if(v>mx)mx=v;if(!Number.isFinite(v))bad=1}
 add('NaN',bad);add('plays with impossible speed (>11 yd/s)',mx>11?1:0);add('maxspeed',mx);
 const c=S.carrier&&S.carrier.side==='O'?S.carrier:null,tk=S.pl.find(q=>q.num===P.tk&&q.side==='D');
 if(c&&(P.rp==='R'||P.pr==='COMPLETE')&&!P.to){add('carrier ends off the charted spot (yds)',Math.abs(at(c,S.tEnd+.15)[0]-S.xe));if(tk){add('tackler gap at the tackle (yds)',d(at(c,S.tEnd),at(tk,S.tEnd)));}
  const fc=S.pl.find(q=>q.num===P.fc&&q.side==='D');if(fc&&P.yc!=null&&S.tContact)add('first-contact man gap (yds)',d(at(c,S.tContact),at(fc,S.tContact)));
  let ear=0;const tc=S.tContact||S.tEnd;for(let t=snap+.6;t<tc-.35;t+=.1)for(const q of S.pl)if(q.side==='D'&&d(at(q,t),at(c,t))<1&&!(P.mt||[]).includes(q.num))ear=1;if(P.rp==='R')add('runs where an untouched defender reaches him early',ear)}
 if(P.rp==='R'){add('run time to end',S.tEnd-snap)}
 if(S.throwInfo&&S.target&&!P.to)add('receiver gap at the catch (yds)',d(at(S.target,S.throwInfo.t1),S.throwInfo.to));
 if(P.rp==='P'&&S.tThrow){const q=S.qb,R=S.pl.filter(x=>x.side==='D'&&S.rushers.has(x.num));if(R.length&&!P.sk){const m=Math.min(...R.map(x=>d(at(x,S.tThrow),at(q,S.tThrow))));add(P.pres?'closest rusher at throw, pressured':'closest rusher at throw, clean',m)}}
}}
console.log(which,n,'plays err',err,((Date.now()-t0)/n).toFixed(2)+'ms');for(const k in M){const a=M[k].sort((x,y)=>x-y);console.log(k.padEnd(52),'mean',(a.reduce((x,y)=>x+y,0)/a.length).toFixed(3),'med',a[a.length>>1].toFixed(2),'p90',a[a.length*.9|0].toFixed(2),'max',a[a.length-1].toFixed(1),'n',a.length)}
