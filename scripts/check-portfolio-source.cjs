// Read-only pre-publication check. Findings show filenames, never secret values.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..');
const list=cp.spawnSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{cwd:root,encoding:'utf8'});
if(list.status!==0) throw new Error('Initialize a local Git repository first.');
const files=[...new Set(list.stdout.split('\0').filter(Boolean))];
const privateValues=[];
for(const dir of [root,path.join(root,'backend')]) for(const entry of fs.readdirSync(dir)) {
  if(!entry.startsWith('.env')||entry.endsWith('.example'))continue;
  const full=path.join(dir,entry);if(!fs.statSync(full).isFile())continue;
  for(const line of fs.readFileSync(full,'utf8').split(/\r?\n/)) {
    const match=line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);if(!match)continue;
    const value=match[2].replace(/^['"]|['"]$/g,'');
    if(/SECRET|PASSWORD$|TOKEN$|DATABASE_URL|API_KEY$/.test(match[1])&&value.length>=8)privateValues.push({key:match[1],value});
  }
}
const findings=[];let bytes=0;
for(const file of files){
  if(/(^|\/)(node_modules|\.pg|tools|database|\.vercel|runtime\/[^.])\//.test(file)||/credentials|\.(backup|dump|sqlite|pem|p12|zip)$/i.test(file)||(/(^|\/)\.env/.test(file)&&!file.endsWith('.example'))) findings.push(file+' [excluded material]');
  const full=path.join(root,file);if(!fs.existsSync(full))continue;
  const size=fs.statSync(full).size;bytes+=size;
  if(size>95*1024*1024)findings.push(file+' [GitHub file limit]');
  if(/\.(png|jpg|jpeg|webp|avif|mp4|woff2?|ico|gif)$/i.test(file))continue;
  const text=fs.readFileSync(full,'utf8');
  const matches=privateValues.filter(secret=>text.includes(secret.value));
  if(matches.length)findings.push(file+' [matches private configuration keys: '+[...new Set(matches.map(s=>s.key))].join(', ')+']');
  if(/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}|\bAKIA[A-Z0-9]{16}\b/.test(text))findings.push(file+' [credential signature]');
}
if(findings.length){console.error('Source check failed:\n'+[...new Set(findings)].join('\n'));process.exitCode=1;}
else console.log(`PASS: ${files.length} candidate source files (${(bytes/1048576).toFixed(1)} MiB); private local values and prohibited files absent. Review new secrets separately before every push.`);
