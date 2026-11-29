const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const {parseHTML} = require('linkedom');
const dist = path.resolve(__dirname,'../../dist');
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
const {document}=parseHTML(html);
const events={};
let local={language:'hi',saved:['nats','pm-usp-csss-2026'],tracker:{nats:'Preparing'}};
const env={document,location:{hash:'#overview'},Intl,Date,URLSearchParams,setTimeout,clearTimeout,
  addEventListener(k,f){events[k]=f},scrollTo(){},localStorage:{getItem(){return JSON.stringify(local)},setItem(k,v){local=JSON.parse(v)}}};
env.window=env;
vm.createContext(env);
for(const [,file] of html.matchAll(/<script src="([^"]+)"/g)){
  vm.runInContext(fs.readFileSync(path.join(dist,file),'utf8'),env,{filename:file});
}
const failures=new Set();
function audit(root){
  const check=s=>{if(/[a-z]/i.test(s.replace(/https?:\/\/\S+|ICTS-Notice-[\d/]+|P\.Rect\.\/R&D\/[\d/]+|SCDT\/FlexE\/[\d/]+|[A-Z]{4,}\d{5,}/g,'')))failures.add(s)};
  const walker=document.createTreeWalker(root,4);
  let n;while((n=walker.nextNode()))check(n.nodeValue);
  for(const el of root.querySelectorAll('[aria-label],[placeholder],[title],[alt]')){
    for(const attr of ['aria-label','placeholder','title','alt'])if(el.hasAttribute(attr))check(el.getAttribute(attr));
  }
}
for(const page of ['overview','profile','sources','opportunities','stages','saved','documents','applications',...env.CATALOG.map(x=>'opportunity/'+x.id)]){
  const oldURL=env.location.hash;
  env.location.hash='#'+page;
  events.hashchange({oldURL});
  audit(document.querySelector('#shell'));
}
if(failures.size){console.error([...failures].sort().join('\n'));process.exitCode=1;}
else console.log('Verified Hindi text and accessibility labels across '+env.CATALOG.length+' detail pages and eight workspace views.');
