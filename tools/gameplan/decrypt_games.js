// decrypt the Film Room game files for the given ids into a folder (private working copy, never committed)
const fs=require('fs'),zlib=require('zlib'),{webcrypto:c}=require('crypto');
(async()=>{const [dir,out,...ids]=process.argv.slice(2);
const base=await c.subtle.importKey('raw',new TextEncoder().encode(process.env.PASS),'PBKDF2',false,['deriveKey']);
const key=await c.subtle.deriveKey({name:'PBKDF2',salt:Buffer.from(process.env.SALT,'base64'),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
let n=0;for(const id of ids){const f=`${dir}/${id}.bin`;if(!fs.existsSync(f))continue;const b=fs.readFileSync(f);
const pt=await c.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12));fs.writeFileSync(`${out}/${id}.json`,zlib.gunzipSync(Buffer.from(pt)));n++;}
console.log('decrypted',n);})();
