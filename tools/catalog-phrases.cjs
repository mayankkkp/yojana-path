const path=require('node:path');
global.window=global;
const dir=path.join(__dirname,'../dist');
for(const f of ['data/catalog','data/life-stages','data/source-updates','data/hindi','data/scholarship-guides','scripts/catalog','data/interface-hi','data/catalog-hi'])require(path.join(dir,f+'.js'));
const all=new Set();
for(const x of CATALOG){
  for(const k of ['title','provider','abbr','type','summary','benefit','qualification','location','intakeNote'])all.add(x[k]);
  if(x.additionalSource)all.add(x.additionalSource.label);
}
for(const f of Object.values(SOURCE_UPDATES.feeds))all.add(f.label);
const manual={...HINDI_COPY,...INTERFACE_HI,...CATALOG_HI};
console.log(JSON.stringify([...all].filter(k=>k && /[a-z]/i.test(k) && !manual[k]).sort()));
