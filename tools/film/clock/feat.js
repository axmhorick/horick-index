const fs=require('fs'),C=require('./clockread.js');const b=fs.readFileSync(process.argv[2]);let o=0,n=0,k=0;const xs=[],ys=[];
while(o<b.length){const l=b[o],s=b.readUInt16LE(o+1),w=b.readUInt16LE(o+3),h=b.readUInt16LE(o+5);o+=7;const t=b.slice(o,o+l).toString();o+=l;const d=b.slice(o,o+w*h);o+=w*h;n++;
 const want=t.replace(/[^0-9]/g,'');let hit=null;for(const br of [true,false]){const S=C.segment({w,h,d},br);if(!S)continue;const D=C.digits(S);if(D.length===want.length){if(hit){hit=null;break}hit=D}else if(Math.random()<.25)for(const q of D)if(q.g&&D.length>want.length+1){xs.push(q.g);ys.push(10)}}
 if(hit){k++;hit.forEach((q,i)=>{xs.push(q.g);ys.push(+want[i])})}}
const X=Buffer.alloc(xs.length*280);xs.forEach((g,i)=>{for(let j=0;j<280;j++)X[i*280+j]=Math.round(g[j]*255)});fs.writeFileSync(process.argv[3]+'.x',X);fs.writeFileSync(process.argv[3]+'.y',Buffer.from(ys));console.log(n,'images, segmented',k,'glyphs',ys.length);
