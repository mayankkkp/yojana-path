const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dist = path.join(__dirname, '../dist');
const entry = fs.readFileSync(path.join(dist,'index.html'),'utf8');
const scripts = [...entry.matchAll(/<script src="([^"]+)"/g)].map(match=>match[1]);
const events = {}, documentEvents = {}, nodes = new Map();
const doc = {
  addEventListener(name, fn){documentEvents[name] = fn;},
  querySelector(selector){
    if (!nodes.has(selector)) nodes.set(selector,{innerHTML:'',focus(){},addEventListener(){},close(){}});
    return nodes.get(selector);
  }
};
const legacy = {profile:{education:'diploma',state:'UP',experience:'1plus'},saved:['nats']};
const env = {Intl,Date,setTimeout,clearTimeout,document:doc,location:{hash:'#stages'},
  localStorage:{getItem(){return JSON.stringify(legacy);},setItem(){}},
  addEventListener(name,fn){events[name]=fn;}, scrollTo(){}};
env.window=env;
vm.createContext(env);
for(const script of scripts) vm.runInContext(fs.readFileSync(path.join(dist,script),'utf8'),env,{filename:script});
const records=env.CATALOG, snapshot=env.SOURCE_UPDATES;
const shell=doc.querySelector('#shell');
function route(hash){
  const oldURL=env.location.hash;
  env.location.hash=hash;
  events.hashchange({oldURL});
  return shell.innerHTML;
}
function browseFilter(kind,value){
  const target={dataset:{filter:kind},value,hasAttribute(){return false;}};
  documentEvents[kind==='query'?'input':'change']({target});
  return doc.querySelector('#results').innerHTML;
}
assert.equal(new Set(records.map(x=>x.id)).size,records.length);
// Different scholarships sometimes use the same set of official guidelines.
const identities=records.map(x=>x.recordKey || x.source);
assert.equal(new Set(identities).size,records.length);
const stages=['school','higher','first','working','family','later'];
for(const stage of stages){
  assert.ok(route('#stages').includes('href="#opportunities/'+stage+'"'));
  const count=records.filter(x=>x.stages.includes(stage)&&!x.removed).length;
  assert.ok(count>0,stage);
  assert.equal((route('#opportunities/'+stage).match(/<article class="opp-card">/g)||[]).length,count);
}
for(const x of records){
  assert.ok(/^[a-z0-9-]+$/.test(x.id));
  assert.ok(x.stages.every(s=>stages.includes(s)));
  assert.ok(x.qualification && x.location && x.steps.length);
  for(const url of [x.source,x.apply,x.additionalSource?.url].filter(Boolean))assert.equal(new URL(url).protocol,'https:');
  const detail=route('#opportunity/'+x.id);
  assert.ok(detail.includes('Eligibility check') && detail.includes('Official source') && !detail.includes('undefined'),x.id);
  if(x.discovered)assert.equal(env.YP.evaluate(x,{},{}).status,'review');
}
assert.ok(route('#sources').includes('IIT Kanpur'));
assert.ok(route('#saved').includes('National Apprenticeship Training Scheme'));
assert.ok(route('#profile').includes('value="1plus" selected'));
route('#opportunities');
assert.match(browseFilter('query','bengaluru civil'),/Project Junior Engineer/);
assert.match(browseFilter('type','School scholarship'),/No opportunities fit/);
const senior=records.find(x=>x.id==='ayushman-vay-vandana');
const savedCheck=snapshot.checks[senior.id];
snapshot.checks[senior.id]={status:'unchanged',lastSuccess:new Date().toISOString()};
assert.equal(env.YP.evaluate(senior,{age:70,state:'other',education:'none'},{0:'yes',1:'yes'}).status,'match');
assert.equal(env.YP.evaluate(senior,{age:69},{0:'yes',1:'yes'}).status,'mismatch');
assert.equal(env.YP.evaluate(senior,{age:''},{}).status,'possible');
snapshot.checks[senior.id].status='changed';
assert.equal(env.YP.evaluate(senior,{age:70},{0:'yes',1:'yes'}).status,'review');
snapshot.checks[senior.id]=savedCheck;
const job={id:'test-window',intake:'open',verified:'2026-12-02',opensOn:'2026-12-01',closesOn:'2026-12-02'};
for(const [time,expected] of [['2026-11-30T22:00:00','upcoming'],['2026-12-01T23:59:59','open'],['2026-12-02T12:00:00','today'],['2026-12-03T00:00:00','closed']]){
  assert.equal(env.YP.availability(job,Date.parse(time+'+05:30')),expected);
}
assert.equal(env.YP.availability({...job,closesAt:'2026-12-02T17:00:00+05:30'},Date.parse('2026-12-02T17:00:01+05:30')),'closed');
console.log('Checked six stage routes, '+records.length+' listing pages, profile matching, filters, source status, bookmarks and IST deadlines.');
