// page-only change in one step: unlock private/gameplan.html, put in the current scout.html and scripts, lock it again.
// usage: PASS=... node publish_page.js [page]   Plain text lives only in a temp folder that is deleted; nothing secret is printed.
const fs=require('fs'),os=require('os'),path=require('path'),c=require('crypto'),{execFileSync}=require('child_process');
const f=process.argv[2]||path.join(__dirname,'../../private/gameplan.html'),pw=process.env.PASS;if(!pw){console.error('PASS is not set');process.exit(1)}
const h=fs.readFileSync(f,'utf8'),g=(k)=>{const m=new RegExp('[ ,]'+k+'="([^"]+)"').exec(h);if(!m)throw new Error('page format changed: '+k);return m[1]},S=g('S'),V=g('V'),D=g('D'),N=+/,N=(\d+)/.exec(h)[1];
const key=c.pbkdf2Sync(pw,Buffer.from(S,'base64'),N,32,'sha256'),un=(v,d)=>{const b=Buffer.from(d,'base64'),x=c.createDecipheriv('aes-256-gcm',key,Buffer.from(v,'base64'));x.setAuthTag(b.subarray(-16));return Buffer.concat([x.update(b.subarray(0,-16)),x.final()])};
let old;try{old=un(V,D)}catch(e){console.error('Wrong password. Nothing changed.');process.exit(1)}
const T=fs.mkdtempSync(path.join(os.tmpdir(),'gp-'));let page;try{fs.writeFileSync(T+'/old.html',old,{mode:0o600});execFileSync('node',[path.join(__dirname,'pack.js'),'--page',T+'/old.html',path.join(__dirname,'scout.html'),T+'/new.html'],{stdio:'ignore'});page=fs.readFileSync(T+'/new.html')}finally{fs.rmSync(T,{recursive:true,force:true})}
const iv=c.randomBytes(12),x=c.createCipheriv('aes-256-gcm',key,iv),d=Buffer.concat([x.update(page),x.final(),x.getAuthTag()]).toString('base64'),v=iv.toString('base64');
if(!un(v,d).equals(page))throw new Error('check failed');fs.writeFileSync(f,h.replace(`V="${V}"`,()=>`V="${v}"`).replace(D,()=>d));console.log('Page updated and checked.');
