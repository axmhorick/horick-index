// every pass drawing must read back as the call it is named for, in every look. usage: node plays_test.js
const fs=require('fs'),p=require('path'),rd=(f)=>fs.readFileSync(p.join(__dirname,f),'utf8'),src=rd('plays.js'),E=(x)=>String(x);
const XO=new Function('E',src.slice(0,src.indexOf('const xoLink'))+';return XO')(E);
const con=new Function(`const isBlock=(c)=>c==='block',routeLabel=(c)=>c.replace(/ \\(.*/,''),routeGeom=()=>[0];${rd('../film/concepts.js')};return passCon`)();
let n=0,bad=0;const looks=[];for(const pe of['10','11','12','13','20','21','22'])for(const f of['Doubles','Trips','2-Back','Empty'])if((f==='2-Back')===(pe[0]==='2'))looks.push(pe+' '+f);
for(const c of[...Object.keys(XO.PASS),...Object.keys(XO.ISO).map((k)=>'iso '+k)])for(const l of looks){const L=XO.routes(c,l),P={rp:'P',O:[],rt:{}};L.forEach((r,i)=>{P.O.push([i,/^[HF]$/.test(r[0])&&r[2]>3?'HB':'WR',r[1]]);P.rt[i]=r[3]==='block'?'block':`${r[3]} (${r[4]})`;if(r[5])P.tg=i});
const want=c.replace(/^iso /,'isolated ').replace('isolated fade','isolated go'),got=con(P).toLowerCase();n++;if(got!==want||P.tg==null){bad++;console.log(l,'|',c,'->',got,P.tg)}}
for(const c of[...XO.RUNS,'Screen'])for(const l of looks){n++;const s=XO.svg(c,l,'Cover 3 32%');if(!s||/NaN|undefined/.test(s)){bad++;console.log('bad drawing',c,l)}}
console.log(n,'drawings,',bad,'wrong');process.exit(bad?1:0);
