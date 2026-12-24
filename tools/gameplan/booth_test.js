// honest test of the Booth predictions: learn from every game but each team's last three, then predict those three
// usage: node booth_test.js <out dir from report.py>
const fs=require('fs'),{BO,predO,predD,teamLean}=require('./booth.js'),dir=process.argv[2],M=JSON.parse(fs.readFileSync(dir+'/meta.json')),T=[];
for(const f of fs.readdirSync(dir))if(f!=='meta.json'){const r=JSON.parse(fs.readFileSync(dir+'/'+f));T.push([r.bo,r.bd])}
const gi=[14,11],split=T.map((x)=>x.map((S,k)=>{const g=[...new Set(S.map((s)=>s[gi[k]]))].slice(-3);return[S.filter((s)=>!g.includes(s[gi[k]])),S.filter((s)=>g.includes(s[gi[k]]))]}));
const cell=(L,n,f)=>{const m=new Map();for(const s of L){const k=s.slice(0,n).join();if(!m.has(k))m.set(k,s.slice(0,n).concat(f(null)));const c=m.get(k),v=f(s);v.forEach((x,i)=>c[n+i]+=x)}return[...m.values()]};
const co=cell(split.flatMap((x)=>x[0][0]),7,(s)=>s?[1,s[7]]:[0,0]),cd=cell(split.flatMap((x)=>x[1][0]).filter((s)=>!s[6]),6,(s)=>{const a=Array(9).fill(0);if(s){a[0]=1;a[1]=s[8];if(s[7]>=0)a[2+s[7]]=1}return a});
let n=0,ok=0,B={},t3=[0,0,0,0],dn=0,c1=0,c2=0,mn=0,mo=0,bz={},bn=0;
for(const [[tr,te],[dr,dt]] of split){const lean=teamLean(tr,co);te.forEach((s,i)=>{if(i%3)return;const p=predO(s,tr,co,lean),c=Math.max(p.run,1-p.run),h=(p.run>.5)===!!s[7],b=Math.floor(c*10);n++;ok+=h;(B[b]??=[0,0])[0]++;B[b][1]+=h;if(s[8]>=0){const L=s[7]?p.runs:p.pass.slice(0,3);t3[s[7]*2]++;t3[s[7]*2+1]+=L.some((x)=>+x[0]===s[8])}});
dt.forEach((s,i)=>{if(i%3||s[6]||s[7]<0)return;const p=predD(s,dr,cd);dn++;c1+=p.cov[0][0]===s[7];c2+=p.cov.slice(0,2).some((x)=>x[0]===s[7]);mo+=(p.man>.5)===(s[7]<3);const b=Math.min(6,Math.floor(p.blitz*10));(bz[b]??=[0,0])[0]++;bz[b][1]+=s[8]})}
console.log('run/pass right',(ok/n).toFixed(3),'of',n);for(const b in B)console.log(' says',b*10+'-'+(b*10+10)+'%','share',(B[b][0]/n).toFixed(2),'right',(B[b][1]/B[b][0]).toFixed(3));
console.log('run call in top 3',(t3[3]/t3[2]).toFixed(3),'pass call in top 3',(t3[1]/t3[0]).toFixed(3));console.log('coverage first guess',(c1/dn).toFixed(3),'in top 2',(c2/dn).toFixed(3),'man or zone',(mo/dn).toFixed(3));for(const b in bz)console.log(' blitz said',b*10+'%+',bz[b][0],'came',(bz[b][1]/bz[b][0]).toFixed(3));
