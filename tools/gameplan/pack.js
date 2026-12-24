// put the reports together: each team's file is gzipped and encrypted with a fresh random key that lives only inside the (encrypted) page
// page-only change (no rebuild): node pack.js --page <old plain page> <scout.html> <page out>
// usage: node pack.js <out dir from report.py> <scout.html> <page out, plain, temp> <private/scout>
const path=require('path'),fs=require('fs'),z=require('zlib'),c=require('crypto'),[dir,tpl,page,bin]=process.argv.slice(2);
const put=(t)=>t.replace('/*__BOOTH__*/',()=>['booth.js','plays.js','deep_ui.js','booth_ui.js'].map((f)=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n'));
if(dir==='--page'){const o=fs.readFileSync(tpl,'utf8'),k=/const KEY=("[^"]+"),META=(\{.*\}),\$=/.exec(o);if(!k)throw new Error('key not found');fs.writeFileSync(bin,put(fs.readFileSync(page,'utf8')).replace("'__KEY__'",()=>k[1]).replace('__META__',()=>k[2]));console.log('page only');process.exit()}
fs.mkdirSync(bin,{recursive:true});for(const f of fs.readdirSync(bin))if(f.endsWith('.bin'))fs.unlinkSync(bin+'/'+f);
const key=c.randomBytes(32);let n=0,b=0;
for(const f of fs.readdirSync(dir)){if(!f.endsWith('.json')||f==='meta.json')continue;const iv=c.randomBytes(12),e=c.createCipheriv('aes-256-gcm',key,iv),o=Buffer.concat([iv,e.update(z.gzipSync(fs.readFileSync(dir+'/'+f),{level:9})),e.final(),e.getAuthTag()]);fs.writeFileSync(bin+'/'+f.replace('.json','.bin'),o);n++;b+=o.length}
fs.writeFileSync(page,put(fs.readFileSync(tpl,'utf8')).replace("'__KEY__'",()=>JSON.stringify(key.toString('base64'))).replace('__META__',()=>fs.readFileSync(dir+'/meta.json','utf8').replace(/</g,'\\u003c')));console.log(n,'reports',(b/1e6).toFixed(1)+' MB');
