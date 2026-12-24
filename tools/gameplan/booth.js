// ---- Booth: what is coming, from down, distance, field, personnel and look. Tested on games it had not seen: see booth_test.js.
// offense snap: [down 0-3, to go 0-3, personnel, formation, back, field 0-3, score 0-2, run, call, strong(1/0/-1), who, worked, coverage, rushers, game, play]
// defense snap: [down, to go, personnel, formation, field, shell(0 two high,1 one high,-1), run, coverage, blitz, call, worked, game, play]
const BO={PE:['11','12','21','10','13','22','20'],FA:['2x2','3x1','Empty','Two-back','Other'],BK:['Gun strong','Gun weak','Pistol','Under center','Gun split','Gun two-back','Empty'],CV:['Cover 0','Cover 1','2-Man','Cover 2','Cover 3','Cover 4','Cover 6'],
wT:[.05,.2,.05,.05,.05,.3,.4],wL:[.05,.05,.05,.05,.05,.05,.05],wD:[.15,.35,.25,.25,.3,.12]};
const bsim=(q,s,w,n)=>{let v=1;for(let j=0;j<n;j++)if(q[j]!=null&&q[j]>=0&&s[j]!==q[j])v*=j===1?Math.pow(w[1],Math.min(2,Math.abs(s[1]-q[1]))):w[j];return v};
const blg=(p)=>Math.log(p/(1-p)),bsg=(z)=>1/(1+Math.exp(-z));
function leagueRun(q,cells){let n=1,k=.5;for(const c of cells){const v=bsim(q,c,BO.wL,7);n+=v*c[7];k+=v*c[8]}return k/n}
function teamLean(S,cells){const M=new Map(),L=S.map((s)=>{const k=s.slice(0,7).join();if(!M.has(k))M.set(k,blg(leagueRun(s,cells)));return M.get(k)});let o=0;for(let r=0;r<8;r++){let a=-o/.15,b=1/.15;S.forEach((s,i)=>{const p=bsg(L[i]+o);a+=s[7]-p;b+=p*(1-p)});o+=a/b}return o}
const btop=(d,n)=>{const t=Object.values(d).reduce((a,b)=>a+b,0)||1;return Object.entries(d).map(([k,v])=>[k,v/t]).sort((a,b)=>b[1]-a[1]).slice(0,n)};
function predO(q,S,cells,lean,today){const base=bsg(blg(leagueRun(q,cells))+lean);let n=0,k=0,ex=[],D=[{},{}],T=[{},{}],st=[0,0],all=[{},{}],an=[0,0];
for(const s of S){const v=bsim(q,s,BO.wT,7),r=s[7];n+=v;k+=v*r;if(v===1)ex.push(s);if(s[8]>=0){D[r][s[8]]=(D[r][s[8]]||0)+v;all[r][s[8]]=(all[r][s[8]]||0)+1;an[r]++}if(s[10])T[r][s[10]]=(T[r][s[10]]||0)+v;if(r&&s[9]>=0)st[s[9]]+=v}
for(const s of today||[]){const v=3*bsim(q,s,BO.wT,7);n+=v;k+=v*s[7]}
for(const r of[0,1])for(const c in all[r])D[r][c]=(D[r][c]||0)+8*all[r][c]/an[r];
return{run:(k+20*base)/(n+20),ex,runs:btop(D[1],3),pass:btop(D[0],4),who:[btop(T[0],3),btop(T[1],2)],strong:(st[1]+1)/(st[0]+st[1]+2)}}
function predD(q,S,cells){const C=Array(7).fill(0),L=Array(7).fill(0),A=Array(7).fill(0);let n=0,b=0,ln=0,lb=0,an=0,ab=0,ex=[];
for(const c of cells){const v=bsim(q,c,BO.wL,6);ln+=v*c[6];lb+=v*c[7];for(let j=0;j<7;j++)L[j]+=v*c[8+j]}const ls=L.reduce((a,x)=>a+x,1e-9);
for(const s of S){if(s[6])continue;const v=bsim(q,s,BO.wD,6);n+=v;b+=v*s[8];an++;ab+=s[8];if(v===1)ex.push(s);if(s[7]>=0){C[s[7]]+=v;A[s[7]]++}}const as=A.reduce((a,x)=>a+x,1e-9);
const p=C.map((x,j)=>x+6*L[j]/ls+6*A[j]/as),t=p.reduce((a,x)=>a+x,1e-9);return{cov:p.map((x,j)=>[j,x/t]).sort((x,y)=>y[1]-x[1]),man:(p[0]+p[1]+p[2])/t,blitz:(b+8*lb/(ln||1)+8*ab/(an||1))/(n+16),ex}}
if(typeof module!=='undefined')module.exports={BO,predO,predD,teamLean};
