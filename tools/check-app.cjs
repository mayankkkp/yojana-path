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
const env = {Intl,Date,URLSearchParams,setTimeout,clearTimeout,document:doc,location:{hash:'#stages'},
  localStorage:{getItem(){return JSON.stringify(legacy);},setItem(){}},
  addEventListener(name,fn){events[name]=fn;}, scrollTo(){}};
env.window=env;
vm.createContext(env);
for(const script of scripts) vm.runInContext(fs.readFileSync(path.join(dist,script),'utf8'),env,{filename:script});
const records=env.CATALOG, snapshot=env.SOURCE_UPDATES;
// Exercise the deadline discrepancy even when today's directory agrees with the notice.
const exampleDate='2031-04-17';
const deadlineExample={id:'test-deadline-discrepancy',closesOn:'2031-04-10'};
snapshot.directoryDeadlines[deadlineExample.id]=exampleDate;
const deadlineNote=env.yojanaSourceNote(deadlineExample);
delete snapshot.directoryDeadlines[deadlineExample.id];
for(const prefix of ['', ' · ']){
  const hindi=env.YPHindi.text(prefix+deadlineNote);
  assert.ok(hindi.startsWith(prefix) && hindi.includes(exampleDate));
  assert.match(hindi,/पुष्टि/);
  assert.doesNotMatch(hindi,/[a-z]/i);
}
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
const guided = records.filter(x=>x.guide);
assert.equal(Object.keys(env.SCHOLARSHIP_GUIDES).length,10);
for(const x of guided){
  assert.ok(x.confirmations.length>=2 && x.documents.length>=2);
  const old=snapshot.checks[x.id];
  snapshot.checks[x.id]={lastSuccess:new Date().toISOString(),status:'unchanged'};
  const answers=Object.fromEntries(x.confirmations.map((_,i)=>[i,'yes']));
  assert.equal(env.YP.evaluate(x,{income:1},answers).status,'match');
  if(x.guide.limit)assert.equal(env.YP.evaluate(x,{income:x.guide.limit},answers).status,x.guide.strict?'mismatch':'match');
  snapshot.checks[x.id].status='changed';
  assert.equal(env.YP.evaluate(x,{income:1},answers).status,'review');
  snapshot.checks[x.id]=old;
}
const listing=records.find(x=>x.id==='pm-usp-csss-2026');
const report=new URL(env.ListingTools.issueUrl(listing,'Deadline changed'));
assert.equal(report.hostname,'github.com');
assert.ok(report.searchParams.get('body').includes(env.ListingTools.publicUrl(listing.id)));
const calendar=env.ListingTools.calendar(listing);
assert.ok(calendar.includes('DTSTART;VALUE=DATE:20261130') && calendar.includes('DTEND;VALUE=DATE:20261201') && calendar.includes('BEGIN:VALARM'));
assert.ok(route('#opportunity/'+listing.id).includes('How can I check?'));
assert.ok(route('#saved').includes('Next document'));
documentEvents.click({target:{closest(){return {dataset:{action:'language'}};}}});
assert.ok(route('#opportunity/'+listing.id).includes('पात्रता जाँच'));
console.log('Checked guided eligibility, income boundaries, Hindi, saved next actions, private-data-free report links and calendar events.');
const study=env.YPStudy;
const filter=(item,values)=>study.filter(item,{level:'',stream:'',status:'',months:'',...values});
const civil=records.find(x=>x.id==='icts-civil-2026-09');
assert.equal(filter(civil,{level:'diploma',stream:'civil',status:'completed',months:'18'}),false);
assert.equal(filter(civil,{level:'diploma',stream:'civil',status:'completed',months:'24'}),true);
assert.equal(filter(civil,{level:'bsc',stream:'civil'}),false);
assert.equal(filter(civil,{level:'diploma',status:'final'}),false);
const cs={excerpt:'M.Tech/B.Tech+3years Experience in Computer Science Engineering.'};
assert.equal(filter(cs,{level:'btech',stream:'computer',months:'36'}),true);
assert.equal(filter(cs,{level:'btech',stream:'it',months:'36'}),false);
assert.equal(filter({excerpt:'Any graduate'},{level:'bsc',stream:'biotech'}),true);
assert.equal(filter({excerpt:''},{level:'bsc'}),false);
const aman={studies:[{level:'btech',stream:'computer',status:'final'},{level:'diploma',stream:'mechanical',status:'completed',marks:72}]};
assert.equal(study.forRules(records.find(x=>x.id==='indianoil'),aman).branch,'mechanical');
assert.equal(study.records({education:'diploma',branch:'computer'})[0].stream,'');
assert.equal(study.records({education:'diploma',branch:'civil'})[0].status,'completed');
console.log('Verified qualification and stream pairs, study status, experience boundaries and older profiles.');
