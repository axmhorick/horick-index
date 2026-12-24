// runs a page patch on a locked page: unlock, patch, check, lock with the same password. usage: PASS=... node patch_private.js private/sim.html tools/x.py [more.py]
// Plain text lives only in a temp folder that is deleted. If a patch does not fit, the page is left as it was.
const fs=require('fs'),os=require('os'),path=require('path'),c=require('crypto'),vm=require('vm'),{spawnSync}=require('child_process');
const [f,...P]=process.argv.slice(2),pw=process.env.PASS;if(!pw){console.error('PASS is not set');process.exit(1)}
const h=fs.readFileSync(f,'utf8'),g=(k)=>{const m=new RegExp('[ ,]'+k+'="([^"]+)"').exec(h);if(!m)throw new Error('page format changed: '+k);return m[1]},V=g('V'),D=g('D'),key=c.pbkdf2Sync(pw,Buffer.from(g('S'),'base64'),+/,N=(\d+)/.exec(h)[1],32,'sha256');
const un=(v,d)=>{const b=Buffer.from(d,'base64'),x=c.createDecipheriv('aes-256-gcm',key,Buffer.from(v,'base64'));x.setAuthTag(b.subarray(-16));return Buffer.concat([x.update(b.subarray(0,-16)),x.final()])};
let old;try{old=un(V,D)}catch(e){console.error('Wrong password. Nothing changed.');process.exit(1)}
const T=fs.mkdtempSync(path.join(os.tmpdir(),'pp-')),t=T+'/page.html';let page;
try{fs.writeFileSync(t,old,{mode:0o600});for(const p of P){const r=spawnSync('python3',[p,t]);if(r.status){console.error(path.basename(p)+' does not fit '+path.basename(f)+'. Nothing changed.');process.exitCode=1;return}}page=fs.readFileSync(t)}finally{fs.rmSync(T,{recursive:true,force:true})}
if(page.equals(old)){console.log(path.basename(f)+': already up to date');return}
for(const m of page.toString().matchAll(/<script>([\s\S]*?)<\/script>/g))try{new vm.Script(m[1])}catch(e){console.error('The patched page has a code error. Nothing changed.');process.exitCode=1;return}
const iv=c.randomBytes(12),x=c.createCipheriv('aes-256-gcm',key,iv),d=Buffer.concat([x.update(page),x.final(),x.getAuthTag()]).toString('base64'),v=iv.toString('base64');
if(!un(v,d).equals(page))throw new Error('check failed');fs.writeFileSync(f,h.replace(`V="${V}"`,()=>`V="${v}"`).replace(D,()=>d));console.log(path.basename(f)+': updated');
