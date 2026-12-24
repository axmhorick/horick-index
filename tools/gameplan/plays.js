// ---- X's and O's for a call: tap a call on the call sheet (or in the booth) and it is drawn in the look we run it from.
// The top drawing is the textbook version, strong side on the right, against the coverage they show most in that spot.
// Under it, when the call is one of our top runs or passes, is one of our own charted snaps, taken from our own report.
// Routes per call are written outside in: s = strong side, w = weak side, b = the back. plays_test.js reads every pass
// drawing back with the Film Room's own concept namer, so a drawing cannot disagree with the name above it.
const XO=(()=>{
const LOS=112,W=300;let RUN=false; // runs are drawn zoomed in on the box so the blocking can be read
const fx=(x)=>{const a=Math.abs(x),g=x>0?1:-1;return W/2+g*(RUN?(a<=7?a*12.5:87.5+(Math.min(a,21)-7)*3.6):a<=2.8?a*8.6:24+(Math.min(a,27)-2.8)*4.85)},fy=(y)=>RUN?LOS-Math.max(-5.4,Math.min(y,10.5))*(y<0?6.4:8.6):LOS-Math.max(-8,Math.min(y,20))*5;
const D={s:['curl 10','flat 2','seam'],w:['curl 10','flat 2'],b:'check-down 4'};
// t = who gets the ball: side and place outside in. b3 = with only two receivers on the strong side the back runs this one.
const PASS={
'four verticals':{s:['go','seam','seam'],w:['go','seam'],f:'go',t:'s1'},
'mesh':{s:['corner 12','drag 5','curl 8'],s3:['corner 12','curl 8','drag 5'],w:['curl 10','drag 4'],w1:['drag 4'],b:'swing 1',t:'w1'},
'yankee (post-cross)':{s:['post 18','block','block'],w:['deep over 15','block'],b:'block',t:'w0'},
'shallow cross':{s:['go','dig 11','flat 2'],w:['curl 10','shallow cross 4'],w1:['shallow cross 4'],t:'w1'},
'drive':{s:['shallow cross 4','dig 11','corner 13'],t:'s0'},
'y-cross':{s:['dig 14','over 14'],s3:['dig 14','curl 6','over 14'],w:['go','flat 2'],t:'s9'},
'all hitches':{s:['curl 6','curl 6','curl 6'],w:['curl 6','curl 6'],t:'s1'},
'comebacks':{s:['comeback 15','seam','flat 2'],w:['comeback 15','flat 2'],t:'s0'},
'max-protect shots':{s:['go','dig 14','block'],w:['go','block'],b:'block',f:'block',t:'s0'},
'snag':{s:['slant-curl 5','corner 12','flat 2'],b3:'flat 2',t:'s0'},
'flood':{s:['go','out 12','flat 2'],b3:'flat 2',t:'s1'},
'smash':{s:['curl 5','corner 13','seam'],t:'s1'},
'scissors':{s:['post 15','corner 13','curl 6'],t:'s1'},
'mills':{s:['post 17','dig 12','flat 2'],t:'s0'},
'dagger':{s:['dig 14','seam','flat 2'],t:'s0'},
'stick':{s:['go','curl 6','flat 2'],s3:['go','flat 2','curl 6'],b3:'flat 2',t:'s9'},
'post-wheel':{s:['post 15','wheel','curl 6'],t:'s1'},
'double slants':{s:['slant 4','slant 4','flat 2'],t:'s0'},
'slant-flat':{s:['slant 4','flat 2','curl 6'],t:'s0'},
'curl-flat':{s:['curl 10','flat 2','seam'],t:'s0'},
'curl-seam':{s:['curl 12','seam','curl 6'],t:'s0'},
'corner-out':{s:['corner 14','out 6','dig 10'],t:'s1'},
'levels':{s:['dig 5','dig 12','seam'],t:'s1'},
'double outs':{s:['out 7','out 7','seam'],t:'s1'},
'go-out':{s:['go','out 6','curl 6'],t:'s1'},
'go-curl':{s:['go','curl 9','dig 10'],t:'s1'},
'double verticals':{s:['go','seam','dig 10'],t:'s1'},
'double curls':{s:['curl 10','curl 10','dig 12'],t:'s0'}};
const ISO={go:'go',fade:'fade',slant:'slant 4',curl:'curl 8',out:'out 7',dig:'dig 11',post:'post 14',corner:'corner 13',comeback:'comeback 15',drag:'drag 4',over:'over 8',seam:'seam',wheel:'wheel',flat:'flat 2','slant-curl':'slant-curl 5'};
const SAME={'iso out-curl':'iso out','iso cross-curl':'iso curl','iso shallow cross':'iso drag','iso deep over':'iso over','iso double move':'iso go'};
const spec=(k)=>{k=SAME[k]||k;if(PASS[k])return PASS[k];const m=/^iso (.+)$/.exec(k);if(!m||!ISO[m[1]])return null;return{s:/drag|over/.test(m[1])?['comeback 14','block','block']:['dig 12','flat 2','curl 6'],w:[ISO[m[1]],'block'],t:'w0'}};
const RUNS=['inside zone','outside zone','split zone','counter','power','trap','pin-pull','duo / man','draw','qb sneak','jet / end around','fb run'];
const has=(c)=>{const k=c.toLowerCase();return RUNS.includes(k)||k==='screen'||!!spec(k)};
// where everybody lines up: [letter, x, depth], s and w outside in
function line(look,run,k){const m=/^(\d)(\d) (.+)$/.exec(look||''),nb=m?+m[1]:1,te=m?+m[2]:1,f=m?m[3]:'Doubles',emp=f==='Empty',two=f==='2-Back';
const ns=f==='Trips'||emp?3:2,nw=emp||f==='Doubles'?2:1,XS=ns===3?[21,13.5,6.5]:[21,11],XW=nw===2?[-21,-11]:[-21];
const s=XS.map((x)=>['',x,1]),w=XW.map((x)=>['',x,1]);let t=te;const tight=(a,i,x,l,d)=>{a[i]=[l,x,d]};
if(t-->0)tight(s,ns-1,4.3,'Y',.3);if(t-->0){if(nw===2)tight(w,1,-4.3,'U',.3);else tight(s,ns-2,6.6,'U',1.3)}if(t-->0){if(nw===2)tight(s,ns-2,6.6,'T',1.3);else tight(w,0,-4.3,'T',.3)}
if(!w[0][0])w[0][0]='X';if(!s[0][0])s[0][0]=te&&s[0][0]?s[0][0]:'Z';const pool=['S','W'];[...s,...w].forEach((p)=>{if(!p[0])p[0]=pool.shift()||'H'});
const b=emp?[]:[['H',run?(k==='duo / man'||k==='trap'?-1.6:-2.2):2.4,5]];if(two)b.push(['F',run?1.9:-2.4,run?3.6:5]);return{s,w,b,f}}
function route(lab,d,x,dep){const o=x>0?1:-1;d=Math.max(d||6,1);const f=(...a)=>[[x,-dep],...a.map(([dx,y])=>[x+o*dx,y])];switch(lab){
case'go':case'seam':return f([0,19]);case'fade':return f([1,3],[3,19]);case'wheel':return f([4,1],[6,4],[6,18]);case'slant':case'slant-curl':return f([0,2],[-Math.max(4,d),2+d]);
case'out':return f([0,d],[6,d]);case'dig':return f([0,d],[-9,d]);case'curl':return f([0,d+1.5],[-1.8,d-1]);case'comeback':return f([0,d+2.5],[2.5,d-.3]);case'corner':return f([0,Math.max(4,d-5)],[6,d+3]);
case'post':return f([0,Math.max(5,d-4)],[-6,d+4]);case'drag':case'shallow cross':return f([-2,2],[-15,Math.max(2,Math.min(d,5))]);case'over':case'deep over':return f([0,Math.max(2,d*.4)],[-16,d]);
case'flat':return f([3,.5],[8,Math.min(d,3)]);case'swing':return f([4,-dep],[10,-Math.max(1,dep-3)]);case'check-down':return f([1.5,.5],[1.5,4]);default:return null}}
const rt=(z)=>{const m=/^(.*?)(?: (\d+))?$/.exec(z);return[m[1],m[2]?+m[2]:m[1]==='wheel'?15:18]};
// every route in the drawing, also what the test reads: [letter, x, depth, route, yards, gets the ball]
function routes(call,look){const q=spec(call.toLowerCase());if(!q)return null;const F=line(look,false),S=F.s.length===3&&q.s3||q.s||D.s,Wk=F.w.length===1&&q.w1||q.w||D.w,o=[];
F.s.forEach((p,i)=>o.push([...p,...rt(S[i])]));F.w.forEach((p,i)=>o.push([...p,...rt(Wk[i])]));
F.b.forEach((p,i)=>{const three=q.b3&&F.s.length<3;if(three&&i===0)o.push([p[0],2.4,5,...rt(q.b3)]);else o.push([p[0],i===0&&!three?-2.4:three?-2.4:2.4,5,...rt(i===0?q.b||D.b:q.f||D.b)])});
const n=F.s.length,j=+q.t[1],at=q.t[0]==='s'?Math.min(j,q.b3&&n<3&&j===9?n+F.w.length-0:n-1):n+Math.min(j,F.w.length-1);o.forEach((r,i)=>r.push(i===at));
if(call.toLowerCase()==='stick')o.forEach((r)=>{r[5]=r[3]==='curl'&&r[1]>0});return o}
const P=(pts,c,arrow=1)=>`<path class="${c}" d="M${pts.map(([x,y])=>fx(x).toFixed(0)+' '+fy(y).toFixed(0)).join(' L')}"${arrow?' marker-end="url(#xa)"':''}/>`;
const OL={T:-2.6,G:-1.3,C:0,g:1.3,t:2.6};
// d = +1, every run is drawn to the strong side
function runs(k,F){let o='';const b=F.b[0],L=Object.values(OL),y=F.s.find((p)=>p[0]==='Y'),u=F.w.find((p)=>p[0]==='U'),f=F.b[1],yo=y&&k==='power'&&!f,ho=y&&!yo?5.5:3.4; // ho = the hole: outside a tight end who blocks down, inside one who blocks out
for(const x of L){if(k==='inside zone'||k==='split zone')o+=P([[x,0],[x+.6,1.5]],'bl',0);else if(k==='outside zone'||k==='jet / end around')o+=P([[x,0],[x+1.2,1.5]],'bl',0);
else if(k==='counter'&&x===-1.3)o+=P([[x,-.2],[-.3,-1.7],[ho+.2,-1.1],[ho+1.1,1.6]],'bl pull',0);else if((k==='counter'&&x===-2.6)||(k==='power'&&x===-1.3))o+=P([[x,-.2],[x+1,-2.3],[ho-.6,-1.7],[ho-.5,2.4]],'bl pull',0);else if(k==='trap'&&x===-1.3)o+=P([[x,-.2],[-.3,-1.8],[1.2,-1.2],[2.1,1]],'bl pull',0);
else if(k==='pin-pull'&&x===1.3)o+=P([[x,-.2],[2.3,-1.8],[6.2,-1],[7,2.2]],'bl pull',0);else if(['counter','power','trap','pin-pull'].includes(k))o+=P([[x,0],[x-.7,1.5]],'bl',0);
else if(k==='draw')o+=P([[x,0],[x*1.12,-1.2]],'bl',0);else o+=P([[x,0],[x,1.5]],'bl',0)}
if(y&&k!=='split zone')o+=P([[y[1],0],[y[1]+(k==='outside zone'||k==='jet / end around'?1.2:yo?.8:['pin-pull','power','counter'].includes(k)?-.9:.3),1.7]],'bl',0);
if(k==='split zone'){const z=u||y||f;if(z)o+=z===u?P([[z[1],-.5],[-3,-1.6],[3.6,-1.2],[4.4,.8]],'bl pull',0):P([[z[1],-z[2]-.3],[2.6,-1.9],[-3.4,-1.4],[-4.2,.8]],'bl pull',0)}
if(f&&k!=='split zone'&&k!=='fb run')o+=P([[f[1],-f[2]],[k==='inside zone'||k==='duo / man'?1.9:k==='power'?ho+1.2:4,1.6]],'bl pull',0);
const jet=F.w[F.w.length-1];if(k==='jet / end around')return o+P([[jet[1],-1],[-4,-3],[4,-3],[9,-.5],[10.5,7]],'ball');if(k==='qb sneak')return o+P([[0,-1.6],[.6,3]],'ball');if(!b)return o+P([[0,-4.4],[1.3,-1],[1.8,7]],'ball');
if(k==='fb run'){const z=f||b;return o+P([[z[1],-z[2]],[.8,-1],[1,7]],'ball')}
const s=[b[1],-b[2]],E={'inside zone':[[.7,-1],[.9,7]],'split zone':[[.4,-1],[.2,7]],'outside zone':[[2.4,-2.6],[4.6,0],[5.6,7]],counter:[[b[1]-1.1,-4.3],[ho-1.4,-2.7],[ho+.2,0],[ho+.4,7]],power:[[ho-1.4,-2.7],[ho+.2,0],[ho+.4,7]],trap:[[.4,-1],[.6,7]],'pin-pull':[[3.4,-3],[6.4,-.4],[7.6,7]],'duo / man':[[.7,-1],[.9,7]],draw:[[b[1]+.6,-4],[.3,-1],[.4,7]]}[k];return o+P([s,...E],'ball')}
function screen(F){const n=F.s.length;let o='';F.s.forEach((p,i)=>{o+=i===0?P([[p[1],-p[2]],[p[1],1],[p[1]-3.5,-1.5]],'ball'):P([[p[1],-p[2]],[p[1]+3,2]],'bl',0)});o+=P([[2.6,0],[4,.8],[9.5,1.6]],'bl pull',0)+P([[1.3,0],[3,1.4],[7.5,3]],'bl pull',0);for(const x of[-2.6,-1.3,0])o+=P([[x,0],[x*1.12,-1.2]],'bl',0);return o}
// a plain nickel look for the coverage, enough to see the picture; grey so it stays behind the play
function defense(cv,F){const o=[-4,-1,1.6,4].map((x)=>[x,RUN?1.6:2.2]),c=/^Cover \d|^2-Man/.exec(cv||'')?.[0];if(!c)return[];const man=['Cover 0','Cover 1','2-Man'].includes(c),dc=c==='Cover 0'||c==='2-Man'?2:c==='Cover 1'?4:c==='Cover 2'?5:7;
o.push([F.w[0][1]<-8?F.w[0][1]:-9,dc],[F.s[0][1]>8?F.s[0][1]:9,dc]);const in_=[...F.s.slice(1),...F.w.slice(1)].map((p)=>[p[1]*(man?1:.88),man?4.2:5]);
const deep={'Cover 0':[],'Cover 1':[[0,13]],'Cover 3':[[0,13]],'Cover 2':[[-11,13],[11,13]],'2-Man':[[-11,13],[11,13]],'Cover 4':[[-7,11],[7,11]],'Cover 6':[[-11,13],[7,11]]}[c]||[];
let left=11-o.length-deep.length;for(const p of in_)if(left>0&&!o.some((q)=>Math.abs(q[0]-p[0])<1.6&&Math.abs(q[1]-p[1])<2.5)){o.push(p);left--}
for(const x of[-1.7,1.9,0,-4.6])if(left>0){o.push([x,4.6]);left--}return o.concat(deep)}
function svg(call,look,cv){const k=call.toLowerCase(),run=RUNS.includes(k),F=line(look,run,k);if(!has(call))return'';RUN=run;let pts,body='';
if(run){body=runs(k,F);pts=[...F.s,...F.w,...F.b]}else if(k==='screen'){body=screen(F);pts=[...F.s,...F.w,...F.b]}
else{const L=routes(call,look);pts=L.map((r)=>r.slice(0,3));for(const r of L){if(r[3]==='block')body+=r[2]>3?P([[r[1],-r[2]],[r[1]*1.1,-2.6]],'bl',0):P([[r[1],-.8],[r[1],1.2]],'bl',0);else body+=P(route(r[3],r[4],r[1],r[2]),r[5]?'ball':'rt')}}
const X=defense(cv,F).map(([x,y])=>`<path class="xx" d="M${(fx(x)-3).toFixed(1)} ${(fy(y)-3).toFixed(1)}l6 6m0 -6l-6 6"/>`).join(''),qb=k==='qb sneak'?1.6:4.6;
const O=(l,x,y)=>`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="6.4"/><text x="${x.toFixed(0)}" y="${(y+2.8).toFixed(1)}">${l}</text>`;
return`<svg class="play" role="img" aria-label="${E(call)} from ${E(look||'11 Doubles')}" viewBox="0 ${run?14:8} ${W} ${run?142:148}"><line x1="4" x2="${W-4}" y1="${LOS-6}" y2="${LOS-6}" class="los"/>${X}${body}${Object.entries(OL).map(([l,x])=>l==='C'?`<rect x="${fx(x)-4}" y="${LOS-4}" width="8" height="8"/>`:`<circle cx="${fx(x).toFixed(0)}" cy="${LOS}" r="4.4"/>`).join('')}${O('Q',W/2,fy(-qb))}${pts.map(([l,x,d])=>O(l,fx(x),fy(-d))).join('')}</svg>`}
return{svg,has,routes,PASS,ISO,RUNS}})();
const xoLink=(c,j)=>XO.has(c.n)?`<a class="xo" role="button" tabindex="0" data-c="${E(c.n)}" data-l="${E(c.look)}" data-j="${j}"><span class="t">${E(c.n)}</span></a>`:`<span class="t">${E(c.n)}</span>`;
const OWN={},own=(t)=>OWN[t]??=load(t).catch((e)=>{delete OWN[t];throw e});async function ownPlay(us,call){const r=await own(us),id='play-'+call.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
for(const p of[...r.pages].sort((a,b)=>(b.pk==='def')-(a.pk==='def'))){const t=document.createElement('template');t.innerHTML=p.h;const e=t.content.querySelector(`[data-e="${id}"]`);if(e&&e.querySelector('svg'))return{e,r}}return null}
let XON=0;async function showPlay(c,look,j){const th=TAB==='def',us=th?OPP():US(),cv=th?'':(META.cs.exp[OPP()]||[])[j]?.[0]||'',n=++XON,d=$('dx'),name=/^(Cover \d|2-Man)/.exec(cv)?.[0],pc=/(\d+%)/.exec(cv)?.[0];
d.innerHTML=`<div class="ph"><b>${E(terms(c))}</b><button data-x="1">Close</button></div><p class="xl">${E(terms(look||'11 Doubles'))}${th||hasMine()?'':' · '+E(META.cs.sits[j])}</p>${XO.svg(c,look,cv)}<p class="mut">Dark line = ${XO.RUNS.includes(c.toLowerCase())?'ball carrier':'where the ball usually goes'}. Strong side on the right. Textbook version${c==='Screen'?' of a tunnel screen; our film counts every screen together':''}${name?`, against ${E(terms(name))}, which ${E(OPP())} shows most here (${pc})`:''}.</p><div id="xf"></div>`;
if(!d.open)d.showModal();d.scrollTop=0;if(!us)return;let g=null;try{g=await ownPlay(us,c)}catch(e){}if(!g||n!==XON||!d.open)return;const h=g.e.querySelector('h4');h.textContent=(th?'From their film: ':'From our film: ')+us;g.e.removeAttribute('data-e');g.e.querySelectorAll('.t').forEach((e)=>{e.textContent=terms(e.textContent)});
g.e.querySelectorAll('.f').forEach((f)=>{const q=g.r.reels[f.dataset.r];if(!q)return f.remove();f.onclick=()=>{d.close();openReel(q[0].replace(/&amp;/g,'&'),q[1],q[2])}});$('xf').replaceChildren(g.e)}
{const t=(e)=>{const a=e.target.closest('.xo');if(a&&!EDIT){e.preventDefault();e.stopPropagation();showPlay(a.dataset.c,a.dataset.l,+a.dataset.j)}};$('m').addEventListener('click',t);$('m').addEventListener('keydown',(e)=>{if(e.key==='Enter')t(e)});
$('dx').onclick=(e)=>{if(e.target.id==='dx'||e.target.dataset.x)$('dx').close()}}
