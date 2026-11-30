(function () {
  'use strict';
  const catalog = window.CATALOG;
  const {blank, evaluate, availability} = window.YP;
  const key = 'yojana-path.workspace.v1';
  const shell = document.querySelector('#shell');
  const dialog = document.querySelector('#preview');
  let storeAvailable = true;
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { storeAvailable = false; }
  const state = {
    language: stored.language==='hi'?'hi':'en',
    profile: {...blank, ...stored.profile},
    saved: Array.isArray(stored.saved) ? stored.saved.filter(id => catalog.some(x => x.id === id)) : [],
    ready: {...stored.ready}, tracker: {...stored.tracker}, answers: {...stored.answers}, changes: Array.isArray(stored.changes) ? stored.changes : []
  };
  const study=window.YPStudy;
  const initialFilters = {level:'',stream:'',status:'',months:'',sort:'best',query: '', type: '', match: '', availability: ''};
  const filters = {...initialFilters};
  let mobileOpen = false;
  let toastTimer;
  const icons = {
    overview:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4L16 8Z"/>',
    stages:'<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h7a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 6h7"/>',
    profile:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>',
    bookmark:'<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/>',
    folder:'<path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    clipboard:'<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m8.5 14 2.5 2.5 4.5-5"/>',
    location:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
    menu:'<path d="M3 6h18M3 12h18M3 18h18"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>', back:'<path d="m15 5-7 7 7 7"/>',
    briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a23 23 0 0 0 18 0M10 13v2h4v-2"/>',
    school:'<path d="m2 9 10-5 10 5-10 5L2 9Zm4 3v5c4 3 8 3 12 0v-5m4-3v7"/>',
    book:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
    home:'<path d="m3 11 9-8 9 8M5 10v11h14V10M10 21v-7h4v7"/>',
    leaf:'<path d="M20 3C9 3 4 7 5 14c1 7 12 7 14-2 1-4 1-9 1-9ZM4 21c2-6 5-9 11-13"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
    tools:'<path d="m8 3 5 5-3 3-5-5m6 5 8 8-2 2-8-8m6-3 4-4 2 1V3l-4 1v2l-4 4M6 15l-4 4 3 3 4-4"/>',
    building:'<path d="m3 8 9-5 9 5H3Zm2 12h14M3 22h18M6 10v7m6-7v7m6-7v7"/>',
    document:'<path d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6m-6 4h6"/>',
    stack:'<path d="m3 7 9-4 9 4-9 4-9-4Zm0 5 9 4 9-4m-18 5 9 4 9-4"/>',
    shield:'<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6z"/><path d="m8.5 11.5 2.5 2.5 4.5-5"/>',
    search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
    check:'<path d="m4 12 5 5L20 6"/>',question:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01"/>',
    circle:'<circle cx="12" cy="12" r="8"/>',external:'<path d="M14 3h7v7m0-7L11 13M11 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
  };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = name => `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">${icons[name] || icons.compass}</svg>`;
  const pill = (text, tone='neutral') => `<span class="flag ${tone}">${esc(translated(text))}</span>`;
  const box = (name,tone='green') => `<span class="iconbox ${tone}">${icon(name)}</span>`;
  const link = (path,label,cl='btn',image='') => `<a class="${cl}" href="#${path}">${image ? icon(image) : ''}${esc(translated(label))}</a>`;
  const date = value => new Intl.DateTimeFormat(state.language==='hi'?'hi-IN':'en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}).format(new Date(value.length === 10 ? `${value}T12:00:00+05:30` : value));
  const nav = [
    ['Explore',[['overview','Overview','overview'],['opportunities','Opportunities','compass'],['stages','Life stages','stages'],['sources','Source updates','clipboard']]],
    ['My workspace',[['profile','My profile','profile'],['saved','Saved','bookmark'],['documents','Documents','folder'],['applications','Applications','clipboard']]]
  ];
  const stages = [
    {id:'school',title:'School years',icon:'book',desc:'Scholarships and support for children in school.'},
    {id:'higher',title:'Higher education',icon:'school',desc:'Tuition support, student scholarships and study expenses.'},
    {id:'first',title:'Starting work',icon:'briefcase',desc:'Apprenticeships, job services and support when you start work.'},
    {id:'working',title:'Working life',icon:'tools',desc:'Skills training, self-employment and support for workers.'},
    {id:'family',title:'Home & family',icon:'home',desc:'Household services and benefits for family members.'},
    {id:'later',title:'Later life',icon:'sun',desc:'Pensions, senior citizen services and care support.'}
  ];
  const meta = {
    overview:['Overview','Your opportunities and next steps, in one place.'],
    opportunities:['Opportunities','Search by qualification, provider or location, or choose a life stage.'],
    stages:['Life stages','Choose a stage to see scholarships, benefits and opportunities.'],
    sources:['Source updates','See which official directories supplied the latest listings and when they were checked.'],
    profile:['My profile','Your answers help check the rules for each opportunity.'],
    saved:['Saved opportunities','Opportunities you want to come back to.'],
    documents:['Document checklist','Keep track of what you have ready for your applications.'],
    applications:['My applications','Track your progress on this device as you apply on official websites.']
  };
  const matches = {match:['Profile matches','good'],possible:['More details needed','review'],mismatch:['Criteria not met','neutral'],review:['Check official rules','review']};
  const availabilityLabels = {today:['Due today · check time','review'],upcoming:['Upcoming','cool'],open:['Open notice','good'],registration:['Portal registration','cool'],check:['Check conditions','review'],closed:['Closed','neutral']};
  const progress = ['Preparing','Submitted','Under review','Selected / offered','Benefit received','Not selected','Closed'];
  const profileOptions = {
    state:[['UP','Uttar Pradesh'],['other','Another state or union territory']],
    education:[['diploma','Completed diploma'],['degree','Completed degree'],['school','School education (up to Class 12)'],['none','No completed qualification'],['other','Another qualification']],
    branch:[['mechanical','Mechanical / Automobile'],['electrical','Electrical / Electrical & Electronics'],['electronics','Electronics / Telecom / Instrumentation'],['civil','Civil'],['computer','Computer / IT'],['other','Other / not applicable']],
    experience:[['none','No experience yet'],['under1','Less than one year'],['1to2','1 to under 2 years'],['2plus','2 years or more']],
    priorApprentice:[['no','No'],['yes','Yes']],
    employment:[['seeking','Looking for my first job'],['employed','Employed'],['student','Studying'],['self','Self-employed'],['retired','Retired'],['other','Other']]
  };
  function save() {
    try {localStorage.setItem(key,JSON.stringify(state)); storeAvailable=true;} catch {storeAvailable=false;}
  }
  function toast(message) {
    clearTimeout(toastTimer);
    document.querySelector('#toast').textContent = translated(message) + (!storeAvailable ? ' '+translated('Storage is unavailable. Changes last for this visit.') : '');
    toastTimer = setTimeout(()=>document.querySelector('#toast').textContent='',3200);
  }
  function info(x) {return evaluate(x,state.profile,state.answers[x.id]);}
  function currentRoute() {
    const [page='overview', id=''] = (location.hash.slice(1) || 'overview').split('/');
    return {page: page === 'opportunity' || Object.hasOwn(meta,page) ? page : 'overview',id};
  }
  function navHtml(page) {
    return nav.map(([name,items])=>`<div class="nav-group"><div class="nav-cap">${name}</div>${items.map(([id,label,glyph])=>`<a class="navlink ${id===page?'active':''}" ${id===page?'aria-current="page"':''} href="#${id}">${icon(glyph)}${label}</a>`).join('')}</div>`).join('');
  }
  function layout(page,inner,title) {
    const active = page==='opportunity' ? 'opportunities' : page;
    const localProfile = Object.values(state.profile).some(x=>Array.isArray(x)?x.length>0:x !== '');
    const profileLabel = localProfile ? 'My local profile' : 'Guest profile';
    document.title = `${translated(title)} · ${translated('Yojana Path')}`;
    return `<div class="shell"><aside id="rail" class="rail ${mobileOpen?'mobile-open':''}"><a class="brand" href="#overview"><img src="images/mark.svg" alt="">Yojana Path</a><nav aria-label="Workspace">${navHtml(active)}</nav><a class="rail-foot" href="#profile"><span class="avatar">${icon('profile')}</span><span><strong>${profileLabel}</strong><small>On this device</small></span></a></aside>
    ${mobileOpen?'<button class="menu-scrim" data-action="menu" aria-label="Close navigation"></button>':''}
    <div class="appcol"><header class="topbar"><div class="crumb">Workspace ${icon('chevron')} <strong>${esc(page==='opportunity'?'Opportunity details':meta[page][0])}</strong></div><a href="#overview" class="mobile-brand"><img src="images/mark.svg" alt="">Yojana Path</a><span class="toploc">${icon('location')} India · UP & national</span><button class="subbtn" data-action="language" aria-label="Switch application guidance language">${bi('हिन्दी','English')}</button><button class="iconbtn menu-btn" data-action="menu" aria-label="${mobileOpen?'Close':'Open'} navigation" aria-expanded="${mobileOpen}" aria-controls="rail">${icon(mobileOpen?'close':'menu')}</button></header><main id="main" tabindex="-1">${inner}</main></div></div>`;
  }
  function intro(page,action='') {return `<div class="intro"><div><h1>${meta[page][0]}</h1><p>${meta[page][1]}</p></div>${action}</div>`;}
  function chosenItems() {return catalog.filter(x=>state.saved.includes(x.id)||state.tracker[x.id]);}
  const bi = (en,hi)=>state.language==='hi'?hi:en;
  const translated = value=>state.language==='hi'?window.YPHindi.text(value):value;
  function paint(root,html){root.innerHTML=html;if(state.language==='hi')window.YPHindi.localize(root);}
  function canCalendar(x) {return x.closesOn && ['open','today','upcoming'].includes(availability(x));}
  function savedActions(x) {
    const todo=x.documents.find(d=>!state.ready[d]), a=availability(x), progress=state.tracker[x.id];
    let next;
    if(progress && progress!=='Preparing') next=bi('Application status · ','आवेदन की स्थिति · ')+progress;
    else if(a==='closed') next=bi('Check the provider for the next application cycle.','आवेदन की अगली अवधि के लिए आधिकारिक सूचना देखें।');
    else if(a==='check' && window.yojanaSourceNote(x)) next=bi('Confirm the latest notice with the provider.','आधिकारिक सूचना की पुष्टि करें।');
    else if(todo) next=bi('Next document · ','अगला दस्तावेज़ · ')+translated(todo);
    else next=x.documents.length?bi('Checklist ready. Review your application on the official site.','दस्तावेज़ तैयार हैं। आधिकारिक पोर्टल पर आवेदन जाँचें।'):bi('Check the official notice for required documents.','ज़रूरी दस्तावेज़ आधिकारिक सूचना में देखें।');
    const today=new Date(Date.now()+19800000).toISOString().slice(0,10);
    const days=(Date.parse(x.closesOn)-Date.parse(today))/86400000;
    const due=days===0?bi('Due today','आज अंतिम दिन'):days===1?bi('Due tomorrow','कल अंतिम दिन'):bi('Due in '+days+' days',days+' दिन शेष');
    return `<div class="saved-next"><p>${esc(next)}</p>${canCalendar(x)?`<strong>${esc(due)}</strong> <button class="subbtn" data-calendar="${x.id}">${bi('Add to calendar','कैलेंडर में जोड़ें')}</button>`:''}</div>`;
  }
  function questionHelp(x,c){
    if(c.result!=='unknown'||c.index==null) return '';
    const q=x.guide?.questions[c.index];
    const tip=q?bi(q[2],q[3]):x.id==='pm-usp-csss-2026' && c.index===0?bi('Ask your board or school for the 80th percentile cutoff for your stream and compare your Class 12 result.','अपने बोर्ड या स्कूल से अपनी स्ट्रीम का 80वाँ पर्सेंटाइल कटऑफ पूछें और अपना परिणाम मिलाएँ।'):bi('Check the official guidelines or ask the provider before answering.','उत्तर देने से पहले आधिकारिक दिशानिर्देश पढ़ें या संस्था से पूछें।');
    return `<details><summary>${bi('How can I check?','कैसे जाँचें?')}</summary><small>${esc(tip)}</small></details>`;
  }
  function docRows(items) {
    const docs = new Map();
    for(const x of items) for(const d of x.documents) {if(!docs.has(d)) docs.set(d,[]);docs.get(d).push(x.abbr);}
    return [...docs].map(([d,ids])=>`<label class="doc-row ${state.ready[d]?'done':''}"><input type="checkbox" data-doc="${esc(d)}" ${state.ready[d]?'checked':''}><span><strong>${esc(translated(d))}</strong><small>${esc(ids.join(' · '))}</small></span></label>`).join('');
  }
  function accountStatus(id) {return Object.prototype.hasOwnProperty.call(state.tracker,id) ? state.tracker[id] : '';}
  function bookmark(x) {
    const selected = state.saved.includes(x.id);
    return `<button type="button" class="iconbtn ${selected?'selected':''}" data-bookmark="${x.id}" aria-label="${selected?'Unsave':'Save'} ${esc(translated(x.title))}" aria-pressed="${selected}" title="${selected?'Remove from saved':'Save opportunity'}">${icon('bookmark')}</button>`;
  }
  function mark(x){return box(({nats:'school',indianoil:'tools',rojgaar:'briefcase',ncs:'compass',pmvbry:'building','icts-civil-2026-09':'briefcase','iitk-technical-officer-2026-228':'briefcase','up-cm-yuva':'building'})[x.id],({orange:'peach',purple:'lilac'})[x.theme]||x.theme);}
  function sorted(items) {
    const rank = x => {
      const base=({match:0,possible:1,mismatch:4,review:2})[info(x).status]+(availability(x)==='closed'?6:0);
      const row=study.bestStudy(x,state.profile);
      const requirements=study.requirements(x);
      if(!row.level || !requirements.length)return base;
      const months=state.profile.workMonths;
      const fits=requirements.some(r=>study.accepts(r,row) && (months==null || months==='' || (months>=(r.min??0) && months<=(r.max??Infinity))));
      return base+(fits?-0.4:0.4);
    };
    if(currentRoute().page==='opportunities' && filters.sort==='deadline'){
      const deadline=x=>{const date=Date.parse(x.closesAt || (x.closesOn && x.closesOn+'T23:59:59+05:30'));return date>=Date.now()?date:Infinity;};
      return [...items].sort((a,b)=>deadline(a)-deadline(b) || rank(a)-rank(b));
    }
    return [...items].sort((a,b)=>rank(a)-rank(b) || (availability(b)==='open')-(availability(a)==='open'));
  }
  function listingFacts(x) {
    const autoHindi=state.language==='hi' && Object.values(x).some(v=>typeof v==='string' && Object.hasOwn(window.AUTO_HI,v));
    return `${autoHindi?'<p class="hint">सूचना का कुछ पाठ मशीन से अनूदित है। विवरण की पुष्टि आधिकारिक सूचना से करें।</p>':''}<dl class="listing-facts"><dt>Qualifications</dt><dd>${esc(x.qualification)}</dd><dt>Location</dt><dd>${esc(x.location)}</dd></dl>`;
  }
  function oppCard(x,compact=false) {
    const a=availability(x), m=info(x).status;
    return `<article class="opp-card">${mark(x)}<div class="tile-main"><div class="eyetext">${esc(x.type)}</div><h3><a href="#opportunity/${x.id}">${esc(x.title)}</a></h3>${compact?'':`<p>${esc(x.summary)}</p>${listingFacts(x)}${practicalReason(x)}`}<div class="tile-meta">${pill(...availabilityLabels[a])}${x.closesOn?`<span>${a==='closed'?'Closed':a==='check'?'Last listed deadline':'Closes'} ${date(x.closesOn)}</span>`:''}${compact?'':pill(...matches[m])}</div>${currentRoute().page==='saved'?savedActions(x):''}</div>${bookmark(x)}</article>`;
  }
  function section(title,path,label){return `<div class="section-head"><h2>${title}</h2>${path?link(path,label,'linkbtn'):''}</div>`;}
  function metric(path,glyph,tone,count,title) {return `<a class="metric" href="#${path}">${box(glyph,tone)}<span><b>${count}</b><small>${title}</small></span></a>`;}
  function inStage(s) {return catalog.filter(x=>x.stages.includes(s.id) && !x.removed);}
  function listingCount(s) {const count=inStage(s).length;return count+' '+(count===1?'listing':'listings');}
  function stageLink(s) {return link('opportunities/'+s.id,s.title,'stage-link');}
  function selectedStage() {return stages.find(s=>s.id===currentRoute().id);}
  function overview() {
    return intro('overview')+`<section class="journey"><img src="images/journey.png" alt="" class="journey-art"><div class="hero-copy"><span class="kicker">${icon('stages')} Scheme finder</span><h2>Opportunities for every life stage</h2><p>Find scholarships, jobs and benefits from national and Uttar Pradesh providers.</p><div class="hero-actions">${link('opportunities','Explore opportunities','btn','compass')}${link('profile','Edit profile','linkbtn')}</div></div></section>
    <div class="metrics">${metric('opportunities','compass','green',catalog.filter(x=>!x.removed).length,'Opportunities')}${metric('saved','bookmark','peach',state.saved.length,'Saved for later')}${metric('applications','clipboard','blue',Object.keys(state.tracker).length,'Applications tracked')}</div>
    <div class="overview-grid"><section class="pane pane-pad">${section('Featured opportunities','opportunities','View all')}<div class="opp-list">${sorted(catalog.filter(x=>!x.removed)).slice(0,3).map(x=>oppCard(x,true)).join('')}</div></section>
    <section class="pane pane-pad">${section('Your life stages','stages','View all')}<ol class="path-list">${stages.map(s=>`<li><span class="stepdot live">${icon(s.icon)}</span>${stageLink(s)}<div class="stage-meta live">${listingCount(s)}</div></li>`).join('')}</ol></section></div>`;
  }
  function empty(glyph,title,desc,path='',label=''){return `<div class="empty">${box(glyph)}<h3>${esc(title)}</h3><p>${esc(desc)}</p>${path?link(path,label,'subbtn'):''}</div>`;}
  function option(value,label,selected){return `<option value="${esc(value)}" ${String(selected)===String(value)?'selected':''}>${esc(translated(label))}</option>`;}
  function results() {
    const terms = filters.query.toLocaleLowerCase('en-IN').split(/\s+/).filter(Boolean);
    const items = sorted(catalog.filter(x => {
      if (x.removed || (selectedStage() && !x.stages.includes(selectedStage().id))) return false;
      const searchable = [x.title, x.abbr, x.provider, x.type, x.summary, x.qualification, x.location].flatMap(v=>[v,translated(v)]).join(' ').toLocaleLowerCase('en-IN');
      return study.filter(x,filters) && terms.every(term => searchable.includes(term)) && (!filters.type || x.type === filters.type)
        && (!filters.match || info(x).status === filters.match)
        && (!filters.availability || availability(x) === filters.availability);
    }));
    return `<div class="countline" aria-live="polite">${items.length} ${items.length===1?'opportunity':'opportunities'}</div>${items.length?`<div class="browse-grid">${items.map(x=>oppCard(x)).join('')}</div>`:`<div class="pane">${empty('search','No opportunities fit these filters','Try another search term or clear the filters.')}<div style="text-align:center;margin:-21px 0 24px"><button class="subbtn" data-action="clear">Clear filters</button></div></div>`}`;
  }
  const nameOf=k=>study.names[k]?.[state.language==='hi'?1:0] || '';
  function choiceList(keys,value,empty){
    return option('',empty,value)+keys.map(k=>option(k,nameOf(k),value)).join('');
  }
  function practicalFilters(){
    const select=(key,label,choices)=>`<label class="field">${label}<select class="control" data-filter="${key}">${choices}</select></label>`;
    const any=bi('Any','कोई भी');
    return `<section class="pane pane-pad practical"><h2>${bi('Education and experience','शिक्षा और अनुभव')}</h2><div class="form-grid">
    ${select('level',bi('Qualification','योग्यता'),choiceList(study.levels,filters.level,any))}
    ${select('stream',bi('Stream or trade','शाखा या ट्रेड'),choiceList(study.streams[filters.level]||[],filters.stream,filters.level?any:bi('Choose a qualification first','पहले योग्यता चुनें')))}
    ${select('status',bi('Study status','पढ़ाई की स्थिति'),choiceList(['studying','final','completed'],filters.status,any))}
    <label class="field">${bi('Relevant experience in months','संबंधित अनुभव (महीनों में)')}<input type="number" min="0" max="960" step="1" class="control" data-filter="months" value="${esc(filters.months)}" placeholder="${bi('0 for fresher','नए उम्मीदवार के लिए 0')}"></label>
    ${select('sort',bi('Sort by','क्रम चुनें'),option('best',bi('Best fit','सबसे उपयुक्त'),filters.sort)+option('deadline',bi('Closing soonest','निकटतम अंतिम तिथि'),filters.sort))}
    </div><p class="hint">${bi('These filters use documented requirements. Clear them to include notices with incomplete criteria.','ये फ़िल्टर प्रकाशित आवश्यकताओं पर आधारित हैं। अधूरी जानकारी वाली सूचनाएँ देखने के लिए फ़िल्टर हटाएँ।')}</p><button type="button" class="linkbtn" data-action="clear">${bi('Clear filters','फ़िल्टर हटाएँ')}</button></section>`;
  }
  function practicalReason(x){
    const rules=study.requirements(x);
    if(!rules.length)return '';
    const row=study.bestStudy(x,state.profile);
    const browsing=currentRoute().page==='opportunities' && (filters.level || filters.status || filters.months!=='');
    const s=browsing?filters:row;
    if(!s.level && !browsing)return '';
    const r=rules.find(r=>study.accepts(r,s));
    let reason='';
    if(!r)reason=rules.some(r=>r.levels.includes(s.level)&&r.status==='completed'&&s.status && s.status!=='completed')?bi('Qualification must be completed.','योग्यता पूरी होनी चाहिए।'):bi('Check the accepted qualification and stream.','स्वीकृत योग्यता और शाखा जाँचें।');
    else {
      if(s.level)reason=[nameOf(s.level),nameOf(s.stream),nameOf(s.status)].filter(Boolean).join(' · ');
      if(r.verifyStream || (r.streams && !s.stream) || r.firstYear)reason+=' '+bi('Confirm the course rules in the official notice.','आधिकारिक सूचना में पाठ्यक्रम के नियम जाँचें।');
      const months=browsing?filters.months:state.profile.workMonths;
      if(r.min!=null && months!=null && months!=='')reason+=' '+bi('Experience','अनुभव')+' · '+months+' / '+r.min+' '+bi('months required','महीने आवश्यक');
      if(r.max!=null)reason+=' '+bi('Experience limit','अनुभव सीमा')+' · '+r.max+' '+bi('months','महीने');
    }
    return reason?`<p class="hint">${esc(reason.trim())}</p>`:'';
  }
  function opportunities() {
    const newlyRelevant = catalog.filter(x => state.changes.includes(x.id) && availability(x) !== 'closed');
    const update = newlyRelevant.length ? '<div class="notice update-note"><strong>New since your profile update</strong><p>' + newlyRelevant.map(x=>link('opportunity/'+x.id,x.title,'source-link')).join(' · ') + ' may now be relevant. Review the remaining conditions.</p></div>' : '';
    const types = [...new Set(catalog.map(x => x.type))].sort();
    return intro('opportunities') + update + practicalFilters() +`<div class="pane filterbar"><label class="searchwrap">${icon('search')}<input class="control" data-filter="query" value="${esc(filters.query)}" type="search" placeholder="Qualification or location" aria-label="Search opportunities by keyword, qualification or location"></label><select class="control" data-stage-picker aria-label="Filter by life stage">${option('','All life stages',selectedStage()?.id || '')}${stages.map(s=>option(s.id,s.title,selectedStage()?.id)).join('')}</select><select class="control" data-filter="type" aria-label="Filter by opportunity type">${option('','All opportunity types',filters.type)}${types.map(t=>option(t,t,filters.type)).join('')}</select><select class="control" data-filter="match" aria-label="Filter by profile match">${option('','All profile matches',filters.match)}${Object.entries(matches).map(([v,[l]])=>option(v,l,filters.match)).join('')}</select><select class="control" data-filter="availability" aria-label="Filter by availability">${option('','All availability',filters.availability)}${Object.entries(availabilityLabels).map(([v,[l]])=>option(v,l,filters.availability)).join('')}</select></div><div id="results">${results()}</div>`;
  }
  function lifeStages() {
    return intro('stages') + `<div class="stage-grid">${stages.map(s=>`<a class="stage-tile" href="#opportunities/${s.id}"><div class="tile-top">${box(s.icon)}${pill(listingCount(s))}</div><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p></a>`).join('')}</div>`;
  }
  function sources() {
    const snapshot = window.SOURCE_UPDATES;
    const pretty = t => t ? new Intl.DateTimeFormat(state.language==='hi'?'hi-IN':'en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date(t))+' '+translated('IST') : 'No completed check';
    const feeds = Object.entries(snapshot.feeds).map(([id,f])=>{
      const fresh = f.status==='ok' && Date.now()-Date.parse(f.lastSuccess)<172800000;
      return `<article class="pane pane-pad"><div class="section-head"><h2>${esc(f.label)}</h2>${pill(fresh?'Retrieved':'Check delayed',fresh?'good':'review')}</div><p>Last successful retrieval · ${esc(pretty(f.lastSuccess))}</p><p class="hint">${catalog.filter(x=>x.feed===id&&!x.removed).length} imported listings in this catalog</p><a class="source-link" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">Official directory ${icon('external')}</a></article>`;
    });
    const alerts = catalog.filter(x=>!x.discovered && window.yojanaSourceNote(x));
    const portals=[['myScheme',state.language==='hi'?'https://www.myscheme.gov.in/hi':'https://www.myscheme.gov.in/'],['UP Scholarship Portal','https://scholarship.up.gov.in/'],['National Career Service','https://www.ncs.gov.in/'],['Staff Selection Commission','https://ssc.gov.in/'],['UP Rojgaar Sangam','https://rojgaarsangam.up.gov.in/']];
    return intro('sources')+`<section class="pane pane-pad source-intro"><h2>Catalog refresh</h2><p>Scheduled every six hours. Last attempt · ${esc(pretty(snapshot.attempted))}.</p><p class="hint">Directory entries update automatically. Reviewed listings have profile rules. Changes to their official sources are flagged for review.</p></section><div class="stage-grid">${feeds.join('')}</div><section class="pane pane-pad source-intro"><h2>Reviewed listings needing a source check</h2>${alerts.length?`<ul>${alerts.map(x=>`<li>${link('opportunity/'+x.id,x.title,'source-link')} · ${esc(window.yojanaSourceNote(x))}</li>`).join('')}</ul>`:'<p>All monitored sources were reached on their latest check.</p>'}</section><section class="pane pane-pad"><h2>Other official portals</h2><p>Open these portals for additional listings. They are separate from the scheduled imports above.</p><ul>${portals.map(([label,url])=>`<li><a class="source-link" href="${url}" target="_blank" rel="noopener noreferrer">${esc(label)}</a></li>`).join('')}</ul></section>`;
  }
  const selectField=(name,label)=>{
    const choices = [...profileOptions[name]];
    if (name === 'experience' && state.profile.experience === '1plus') choices.push(['1plus', 'One year or more (previous answer)']);
    return `<label class="field">${esc(translated(label))}<select class="control" name="${name}">${option('','Choose an answer',state.profile[name])}${choices.map(([v,t])=>option(v,t,state.profile[name])).join('')}</select></label>`;
  };
  const numberField=(name,label,max,step)=>`<label class="field">${esc(translated(label))}<input name="${name}" class="control" type="number" inputmode="${step===1?'numeric':'decimal'}" min="0" max="${max}" step="${step}" placeholder="Optional" value="${esc(state.profile[name])}"></label>`;
  function educationRow(s={}){
    const select=(key,label,options)=>`<label class="field">${label}<select class="control" name="${key}">${options}</select></label>`;
    const choose=bi('Choose an answer','उत्तर चुनें');
    return `<fieldset class="study-row"><legend>${bi('Qualification','योग्यता')}</legend><div class="form-grid">
    ${select('level',bi('Qualification type','योग्यता का प्रकार'),choiceList(study.levels,s.level,choose))}
    ${select('stream',bi('Stream or trade','शाखा या ट्रेड'),choiceList(study.streams[s.level]||[],s.stream,choose))}
    ${select('studyStatus',bi('Study status','पढ़ाई की स्थिति'),choiceList(['studying','final','completed'],s.status,choose))}
    <label class="field">${bi('Aggregate marks (%)','कुल अंक (%)')}<input class="control" name="studyMarks" type="number" min="0" max="100" step="0.01" value="${esc(s.marks)}"></label></div>
    <button type="button" class="linkbtn" data-action="remove-study">${bi('Remove qualification','योग्यता हटाएँ')}</button></fieldset>`;
  }
  function experienceInputs(){
    const total=state.profile.workMonths, known=Number.isInteger(total);
    const field=(name,label,max,value)=>`<label class="field">${label}<input class="control" name="${name}" type="number" min="0" max="${max}" step="1" value="${value}"></label>`;
    return field('workYears',bi('Years of relevant work after qualification','योग्यता के बाद संबंधित काम के वर्ष'),80,known?Math.floor(total/12):'')+
      field('workRemainder',bi('Additional months (0–11)','अतिरिक्त महीने (0–11)'),11,known?total%12:'');
  }
  function profile() {
    return intro('profile')+`<div class="details-grid"><form id="profile-form" class="pane pane-pad"><div class="form-head"><h2>About you</h2><p>${bi('Leave a field blank if you’re unsure.','उत्तर मालूम न हो तो जगह खाली छोड़ दें।')}</p></div><div class="form-grid"><label class="field">${bi('Preferred name (optional)','पसंदीदा नाम (वैकल्पिक)')}<input class="control" name="preferredName" maxlength="80" autocomplete="given-name" value="${esc(state.profile.preferredName)}"></label>${numberField('age','Age in years',120,1)}</div><h3>${bi('Education','शिक्षा')}</h3><div id="study-rows">${(study.records(state.profile).length?study.records(state.profile):[{}]).map(educationRow).join('')}</div><button type="button" class="subbtn" data-action="add-study">${bi('Add another qualification','एक और योग्यता जोड़ें')}</button><h3>${bi('Work experience','कार्य अनुभव')}</h3><div class="form-grid">${experienceInputs()}${state.profile.experience && !Number.isInteger(state.profile.workMonths)?selectField('experience','Work experience after qualification'):''}${selectField('employment','Current work status')}</div><h3>${bi('Other eligibility details','अन्य पात्रता विवरण')}</h3><div class="form-grid">${selectField('state','State of residence')}${numberField('income','Annual family income (₹)',9999999999,1)}${selectField('priorApprentice','Previous apprenticeship under the Apprentices Act')}</div><div class="actions"><button class="btn" type="submit">${icon('check')}${bi('Save & see matches','सहेजें और पात्रता देखें')}</button><button type="button" class="linkbtn" data-action="sample">${bi('Try an example','उदाहरण आज़माएँ')}</button><select class="control" name="exampleChoice" aria-label="${bi('Example profile','उदाहरण प्रोफ़ाइल')}">${option('aman',bi('Aman · diploma and final-year degree','अमन · डिप्लोमा और डिग्री का अंतिम वर्ष'),'aman')}${option('riya',bi('Riya · IT diploma, fresher','रिया · सूचना प्रौद्योगिकी डिप्लोमा, नया उम्मीदवार'),'')}${option('neha',bi('Neha · biotechnology, 18 months of work','नेहा · जैव प्रौद्योगिकी, 18 महीने का काम'),'')}</select></div></form><aside class="pane pane-pad"><div class="form-head">${box('shield')}<h2 class="spaced">Your profile stays here</h2></div><p class="hint">Answers, saved schemes and checklist progress stay in this browser. You can track which documents you have without uploading them.</p><div class="actions"><button class="subbtn" data-action="reset">Clear local workspace</button></div></aside></div>`;
  }
  function saved(){const items=catalog.filter(x=>state.saved.includes(x.id));return intro('saved')+(items.length?`<div class="browse-grid">${sorted(items).map(x=>oppCard(x)).join('')}</div>`:`<div class="pane">${empty('bookmark','No saved opportunities yet','Use the bookmark on an opportunity to keep it here.','opportunities','Explore opportunities')}</div>`);}
  function documents() {
    const items=chosenItems();
    const names=[...new Set(items.flatMap(x=>x.documents))], ready=names.filter(x=>state.ready[x]).length;
    return intro('documents')+(!items.length?`<div class="pane">${empty('folder','Build your checklist','Save or track an opportunity to see its document requirements here.','opportunities','Explore opportunities')}</div>`:`<section class="pane pane-pad">${section('Documents and information')}<p class="hint">${names.length ? ready+' of '+names.length+' marked ready across your saved and tracked opportunities.' : 'Open the official notice for document requirements. These listings have no reviewed checklist yet.'}</p>${docRows(items)}</section>`);
  }
  function trackerSelect(id,label){return `<select class="control" data-progress="${id}" aria-label="Application progress for ${esc(translated(label))}">${progress.map(p=>option(p,p,state.tracker[id])).join('')}</select>`;}
  function applications(){const items=catalog.filter(x=>accountStatus(x.id));return intro('applications')+(items.length?`<section class="pane pane-pad">${items.map(x=>`<div class="track-row">${mark(x)}<div class="track-info"><a href="#opportunity/${x.id}">${esc(x.title)}</a><div class="hint">${esc(x.provider)}</div></div>${trackerSelect(x.id,x.title)}<button class="iconbtn" aria-label="Stop tracking ${esc(translated(x.title))}" data-remove="${x.id}">${icon('trash')}</button></div>`).join('')}</section>`:`<div class="pane">${empty('clipboard','No applications tracked yet','Open an opportunity and choose Track progress to start your own record.','opportunities','Explore opportunities')}</div>`);}
  function detail(x) {
    if(!x) return empty('search','Opportunity unavailable','This link does not point to a catalog entry.','opportunities','Browse opportunities');
    const {status,checks}=info(x), a=availability(x),tracked=accountStatus(x.id);
    const statusText=({possible:'Add missing profile details or answer the questions below.',match:'Your answers meet the checks shown here. The provider makes the final decision.',mismatch:'One or more answers fall outside the listed rules.',review:x.discovered?'Review the provider’s complete qualifications before applying.':'This listing needs a fresh source review. Confirm the rules directly with the provider.'})[status];
    return `<a class="back" href="#opportunities">${icon('back')} Opportunities</a><section class="pane detail-top"><div class="block-title">${mark(x)}<div><div class="detail-kicker">${esc(x.provider)}</div><h1>${esc(x.title)}</h1></div></div><div class="badge-line">${pill(x.type)}${pill(...availabilityLabels[a])}</div><p>${esc(x.benefit)}</p>${listingFacts(x)}${window.yojanaSourceNote(x)?`<p class="notice">${esc(window.yojanaSourceNote(x))}</p>`:''}</section>
    <div class="details-grid detail"><div class="stack"><section class="pane pane-pad"><div class="section-head"><h2>${bi('Eligibility check','पात्रता जाँच')}</h2>${pill(...matches[status])}</div><p class="hint">${esc(translated(statusText))} ${link('profile','Edit profile','linkbtn')}</p>${checks.map(c=>`<div class="rule-row ${c.result}">${icon(({yes:'check',no:'close',unknown:'question'})[c.result])}<div class="rule-text">${esc(translated(c.label))}${c.index==null?`<small>${esc(c.result==='unknown'?translated(c.missing):c.result==='yes'?bi('Matches your profile','प्रोफ़ाइल से मेल खाता है'):bi('Outside this rule','शर्त पूरी नहीं होती'))}</small>`:''}${questionHelp(x,c)}</div>${c.index!=null?`<select class="control" data-confirm="${x.id}" data-index="${c.index}" aria-label="${esc(translated(c.label))}">${option('unknown',bi('I don’t know','पता नहीं'),c.result)}${option('yes',bi('Yes','हाँ'),c.result)}${option('no',bi('No','नहीं'),c.result)}</select>`:''}</div>`).join('')}</section>
    <section class="pane pane-pad"><h2>${bi('How to proceed','आवेदन कैसे करें')}</h2><ol class="step-list">${x.steps.map(s=>`<li>${esc(translated(s))}</li>`).join('')}</ol></section><section class="pane pane-pad"><h2>${bi('Document checklist','दस्तावेज़ सूची')}</h2><p class="hint">${x.documents.length?'Mark what you have ready. Save or track this opportunity to see it in Documents.':'The provider lists the required documents in the official notice.'}</p>${docRows([x])}</section></div>
    <aside class="stack"><section class="pane pane-pad"><h2>Availability</h2>${pill(...availabilityLabels[a])}<p class="spaced">${a==='closed'&&x.intake!=='closed'?'The published application window has ended. ':''}${esc(x.intakeNote)}</p><div class="actions"><a class="btn" href="${esc(x.apply)}" target="_blank" rel="noopener noreferrer">${a==='closed'?bi('View official listing','आधिकारिक सूचना देखें'):a==='registration'?bi('Visit registration portal','पंजीकरण पोर्टल खोलें'):bi('Visit official site','आधिकारिक पोर्टल खोलें')}${icon('external')}</a></div><div class="spaced hint">${x.discovered?'Directory listing seen '+date(x.seen):'Rules reviewed '+date(x.verified)}</div><a class="source-link" target="_blank" rel="noopener noreferrer" href="${esc(state.language==='hi' && x.hindiSource || x.source)}">${bi('Official source','आधिकारिक नियम')} ${icon('external')}</a>${x.additionalSource?`<div><a class="source-link" target="_blank" rel="noopener noreferrer" href="${esc(x.additionalSource.url)}">${esc(x.additionalSource.label)} ${icon('external')}</a></div>`:''}<div class="actions"><button class="subbtn" data-share="${x.id}">${bi('Share listing','लिंक साझा करें')}</button><button class="linkbtn" data-report="${x.id}">${bi('Report an issue','समस्या बताएँ')}</button></div></section><section class="pane pane-pad"><h2>Your progress</h2><p class="hint">Update your status here after taking action on the official site.</p><div class="actions">${tracked?trackerSelect(x.id,x.title):`<button class="subbtn" data-track="${x.id}">${icon('clipboard')}Track progress</button>`}${bookmark(x)}</div></section></aside></div>`;
  }
  function render() {
    const {page,id}=currentRoute();
    const item=catalog.find(x=>x.id===id);
    const pages={overview,opportunities,sources,stages:lifeStages,profile,saved,documents,applications,opportunity:()=>detail(item)};
    paint(shell,layout(page,pages[page](),page==='opportunity'?(item?.title||'Opportunity'):meta[page][0]));
    if(document.documentElement)document.documentElement.lang=state.language;
    const skip=document.querySelector('.skip');if(skip)skip.textContent=translated('Skip to content');
  }
  function displayDialog(content) {paint(dialog,`<button class="iconbtn close" aria-label="Close dialog" data-action="dismiss">${icon('close')}</button>${content}`);dialog.showModal();}
  function redraw(focusSelector) {
    const y=window.scrollY;
    render();
    const next=document.querySelector(focusSelector);
    if(next) next.focus({preventScroll:true});
    window.scrollTo(0,y);
  }
  document.addEventListener('click',async event=>{
    const el=event.target.closest('button,a');
    if(!el)return;
    const tools=window.ListingTools;
    if(el.dataset.action==='language'){state.language=state.language==='hi'?'en':'hi';save();render();return;}
    const actionId=el.dataset.share||el.dataset.report||el.dataset.calendar;
    if(actionId){
      const item=catalog.find(x=>x.id===actionId);
      if(!item)return;
      if(el.dataset.calendar && canCalendar(item)){
        const url=URL.createObjectURL(new Blob([tools.calendar({...item,title:translated(item.title)},new Date(),state.language)],{type:'text/calendar;charset=utf-8'}));
        const a=document.createElement('a');a.href=url;a.download=item.id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);return;
      }
      if(el.dataset.report){
        const labels=['अंतिम तिथि बदली','आवेदन लिंक काम नहीं करता','योग्यता स्पष्ट नहीं','अन्य त्रुटि'];
        displayDialog(`<h2>${bi('Report an issue','समस्या बताएँ')}</h2><p>${bi('Choose a problem to draft a public GitHub issue. Sign in there to submit. Include only public listing information.','सार्वजनिक गिटहब रिपोर्ट का मसौदा खोलने के लिए समस्या चुनें। जमा करने के लिए वहाँ साइन इन करें। केवल सार्वजनिक जानकारी लिखें।')}</p><div class="stack">${tools.issueTypes.map((type,i)=>`<a class="subbtn" target="_blank" rel="noopener noreferrer" href="${esc(tools.issueUrl({...item,title:translated(item.title)},type,state.language))}">${esc(bi(type,labels[i]))}</a>`).join('')}</div>`);return;
      }
      if(el.dataset.share){
        const url=tools.publicUrl(actionId),text=translated(item.title)+(item.closesOn?' · '+bi('Published deadline','प्रकाशित अंतिम तिथि')+' '+date(item.closesOn):'');
        try{if(navigator.share){await navigator.share({title:translated(item.title),text,url});return;}}catch(e){if(e.name==='AbortError')return;}
        const message=text+'\n'+url;
        try{await navigator.clipboard.writeText(message);toast(bi('Listing copied.','लिंक कॉपी हुआ।'));}catch{displayDialog(`<h2>${bi('Share listing','लिंक साझा करें')}</h2><textarea class="control" readonly aria-label="Public listing link">${esc(message)}</textarea>`);}return;
      }
    }
    if(el.matches('a[href^="#"]')&&mobileOpen){mobileOpen=false; if(el.hash===location.hash)render();}
    if(el.dataset.bookmark){const id=el.dataset.bookmark,was=state.saved.includes(id);state.saved=was?state.saved.filter(v=>v!==id):[...state.saved,id];save();redraw(`[data-bookmark="${id}"]`);toast(was?'Removed from saved opportunities.':'Opportunity saved.');return;}
    if(el.dataset.track){const id=el.dataset.track;state.tracker[id]='Preparing';save();redraw(`[data-progress="${id}"]`);toast('Application added to your tracker.');return;}
    if(el.dataset.remove){const id=el.dataset.remove;displayDialog(`<h2>Stop tracking this application?</h2><p>${esc(catalog.find(x=>x.id===id).title)}</p><div class="actions"><button class="btn" data-untrack="${id}">Stop tracking</button><button class="subbtn" data-action="dismiss">Keep tracking</button></div>`);return;}
    if(el.dataset.untrack){delete state.tracker[el.dataset.untrack];save();dialog.close();render();toast('Application removed from your tracker.');return;}
    switch(el.dataset.action){
      case 'menu':mobileOpen=!mobileOpen;render();document.querySelector('.menu-btn').focus();break;
      case 'dismiss':dialog.close();break;
      case 'add-study':{const group=document.querySelector('#study-rows');group.insertAdjacentHTML('beforeend',educationRow());group.lastElementChild.querySelector('select').focus();break;}
      case 'remove-study':{el.closest('fieldset').remove();document.querySelector('[data-action=add-study]').focus();break;}
      case 'sample':{
        const form=document.querySelector('#profile-form'),choice=form.elements.namedItem('exampleChoice').value;
        const examples={
          aman:[bi('Aman','अमन'),21,0,[{level:'diploma',stream:'mechanical',status:'completed',marks:72},{level:'btech',stream:'computer',status:'final'}]],
          riya:[bi('Riya','रिया'),19,0,[{level:'diploma',stream:'it',status:'completed'}]],
          neha:[bi('Neha','नेहा'),23,18,[{level:'bsc',stream:'biotech',status:'completed'}]]
        };
        const [preferredName,age,months,studies]=examples[choice];
        for(const [name,value] of Object.entries({preferredName,age,state:'UP',income:'',priorApprentice:'',employment:choice==='neha'?'employed':choice==='aman'?'student':'seeking',workYears:Math.floor(months/12),workRemainder:months%12})){
          form.elements.namedItem(name).value=value;
        }
        document.querySelector('#study-rows').innerHTML=studies.map(educationRow).join('');
        toast('Example filled. Save it to see matching results.');break;}
      case 'reset':displayDialog(`<h2>Clear this workspace?</h2><p>Your profile, saved opportunities, answers, document checks and application progress will be cleared from this browser.</p><div class="actions"><button class="btn" data-action="erase">Clear workspace</button><button class="subbtn" data-action="dismiss">Cancel</button></div>`);break;
      case 'erase':Object.assign(state,{profile:{...blank},saved:[],ready:{},tracker:{},answers:{},changes:[]});Object.assign(filters, initialFilters);save();dialog.close();render();toast('Local workspace cleared.');break;
      case 'clear':Object.assign(filters, initialFilters);if (selectedStage()) location.hash='opportunities';render();document.querySelector('[data-filter=query]')?.focus();break;
    }
  });
  document.addEventListener('input',e=>{if(e.target.dataset.filter==='query'){filters.query=e.target.value;paint(document.querySelector('#results'),results());}});
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.name==='level'){const stream=el.closest('fieldset').querySelector('[name=stream]');stream.innerHTML=choiceList(study.streams[el.value]||[],'',bi('Choose an answer','उत्तर चुनें'));return;}
    if(el.hasAttribute('data-stage-picker')) {location.hash=el.value?'opportunities/'+el.value:'opportunities';return;}
    if(el.dataset.filter&&el.dataset.filter!=='query'){if(el.validity && !el.validity.valid)return;filters[el.dataset.filter]=el.value;if(el.dataset.filter==='level'){filters.stream='';render();document.querySelector('[data-filter=level]').focus();return;}paint(document.querySelector('#results'),results());}
    if(el.dataset.doc){state.ready[el.dataset.doc]=el.checked;save();redraw(`[data-doc="${CSS.escape(el.dataset.doc)}"]`);toast(el.checked?'Marked ready.':'Marked as still needed.');}
    if(el.dataset.progress){state.tracker[el.dataset.progress]=el.value;save();toast('Progress updated.');}
    if(el.dataset.confirm){const id=el.dataset.confirm;state.answers[id]={...state.answers[id],[el.dataset.index]:el.value};save();redraw(`[data-confirm="${id}"][data-index="${el.dataset.index}"]`);toast('Eligibility check updated.');}
  });
  document.addEventListener('submit',e=>{
    if(e.target.id!=='profile-form')return;e.preventDefault();
    const data=new FormData(e.target),next={...blank};
    for(const k of Object.keys(next))next[k]=data.get(k)||'';
    for(const k of ['age','marks','income'])if(next[k]!=='')next[k]=Number(next[k]);
    next.preferredName=String(data.get('preferredName')||'').trim();
    next.studies=Array.from(e.target.querySelectorAll('.study-row'),row=>{
      const get=name=>row.querySelector('[name='+name+']').value;
      return {level:get('level'),stream:get('stream'),status:get('studyStatus'),marks:get('studyMarks')};
    }).filter(s=>s.level);
    const years=data.get('workYears'),months=data.get('workRemainder');
    next.workMonths=years || months?Number(years)*12+Number(months):'';
    if(next.workMonths!=='')next.experience=next.workMonths===0?'none':next.workMonths<12?'under1':next.workMonths<24?'1to2':'2plus';
    const changedFields = Object.keys(next).filter(field => JSON.stringify(next[field]) !== JSON.stringify(state.profile[field]));
    if (changedFields.length) {
      const previousStatus = new Map(catalog.map(x => [x.id, info(x).status]));
      const hasPriorProfile = Object.values(state.profile).some(value => Array.isArray(value)?value.length>0:value !== '');
      for (const x of catalog) {
        if (x.criteria.some(rule => changedFields.includes(rule.field) || (changedFields.includes('studies') && ['branch','education','marks'].includes(rule.field)))) delete state.answers[x.id];
      }
      state.profile = next;
      state.changes = hasPriorProfile ? catalog.filter(x =>
        ['mismatch'].includes(previousStatus.get(x.id)) &&
        ['match','possible'].includes(info(x).status)
      ).map(x => x.id) : [];
    }
    save();location.hash='opportunities';toast('Profile saved. Your matches have been updated.');
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobileOpen){mobileOpen=false;render();document.querySelector('.menu-btn').focus();}});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const box=dialog.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();}});
  document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();document.querySelector('#main').focus();});
  window.addEventListener('hashchange',event=>{mobileOpen=false;if(dialog.open)dialog.close();render();window.scrollTo(0,0);document.querySelector('#main').focus({preventScroll:true});});
  render();
})();
