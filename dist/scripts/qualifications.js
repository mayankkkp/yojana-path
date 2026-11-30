(function () {
  const degree = ['btech','bsc','bca','ba','bcom','degree'];
  const engineering = ['it','computer','biotech','mechanical','automobile','civil','electrical','electronics','other'];
  const streams = {
    iti:['electrician','fitter','other'], diploma:engineering, btech:engineering,
    bsc:['computer','it','biotech','math','chemistry','physics','other'], bca:['computer','other'],
    ba:['humanities','other'], bcom:['commerce','other'], pg:[...engineering,'math','chemistry','physics','other'],
    class12:['science','commerce','humanities','other']
  };
  const names = {class10:['Class 10','कक्षा 10'],class12:['Class 12','कक्षा 12'],iti:['ITI','आईटीआई'],diploma:['Diploma','डिप्लोमा'],btech:['B.Tech. / B.E.','बीटेक / बीई'],bsc:['B.Sc.','बीएससी'],bca:['BCA','बीसीए'],ba:['B.A.','बीए'],bcom:['B.Com.','बीकॉम'],pg:['Postgraduate degree','स्नातकोत्तर डिग्री'],degree:['Other undergraduate degree','अन्य स्नातक डिग्री'],school:['School education (unspecified)','स्कूली शिक्षा (कक्षा अनिर्दिष्ट)'],none:['No completed qualification','कोई योग्यता पूरी नहीं हुई'],other:['Other','अन्य'],it:['Information Technology','सूचना प्रौद्योगिकी'],computer:['Computer Science','कंप्यूटर विज्ञान'],biotech:['Biotechnology','जैव प्रौद्योगिकी'],mechanical:['Mechanical','यांत्रिक'],automobile:['Automobile','ऑटोमोबाइल'],civil:['Civil','सिविल'],electrical:['Electrical','विद्युत'],electronics:['Electronics','इलेक्ट्रॉनिक्स'],electrician:['Electrician','इलेक्ट्रीशियन'],fitter:['Fitter','फ़िटर'],math:['Mathematics','गणित'],chemistry:['Chemistry','रसायन विज्ञान'],physics:['Physics','भौतिक विज्ञान'],commerce:['Commerce','वाणिज्य'],humanities:['Humanities','मानविकी'],science:['Science','विज्ञान'],studying:['Currently studying','अध्ययनरत'],final:['Final year','अंतिम वर्ष'],completed:['Completed','पूर्ण']};
  const levels=['class10','class12','iti','diploma',...degree,'pg','school','none','other'];
  function records(profile){
    if(Array.isArray(profile.studies))return profile.studies;
    if(!profile.education)return [];
    // The old Computer / IT answer cannot identify the individual stream.
    return [{level:profile.education,stream:profile.branch==='computer'?'':profile.branch,status:'completed',marks:profile.marks}];
  }
  function requirements(x){
    const done={status:'completed'};
    switch(x.id){
      case 'indianoil':return [{...done,levels:['diploma'],streams:['mechanical','automobile','electrical','electronics'],max:11}];
      case 'icts-civil-2026-09':return [{...done,levels:['diploma'],streams:['civil'],min:24}];
      case 'iitk-technical-officer-2026-228':return [{...done,levels:['diploma'],streams:engineering.filter(k=>k!=='other'),min:180},{...done,levels:['bsc'],min:180}];
      case 'nats':return [{...done,levels:['diploma',...degree],verifyStream:true}];
      case 'pm-usp-csss-2026':return [{levels:['class12'],status:'completed'},{levels:degree,status:'studying',firstYear:true}];
    }
    if(x.guide && /^AICTE - (Saksham|Pragati|Swanath)/i.test(x.title)){
      const diploma=/technical diploma/i.test(x.title);
      return [{levels:diploma?['diploma']:['btech'],status:'studying',firstYear:!/Swanath/i.test(x.title),verifyStream:true}];
    }
    if(x.guide && /^National Scholarship For Post Graduate Studies/i.test(x.title))return [{levels:['pg'],status:'studying',firstYear:true,verifyStream:true}];
    if(x.feed==='icts' && x.education==='Diploma, Science Graduate'){
      const years=/^(\d+) years?$/i.exec(x.experience);
      return [{...done,levels:['diploma','bsc'],verifyStream:true,min:years?12*Number(years[1]):undefined}];
    }
    const excerpt=x.excerpt || '';
    if(/^M\.Tech\/B\.Tech\+3years Experience in Computer Science Engineering\./i.test(excerpt))
      return [{...done,levels:['btech'],streams:['computer'],min:36}];
    if(/^High School \+ 4 years of relevant experience\./i.test(excerpt))return [{...done,levels:['class10'],min:48}];
    if(/^any graduate\b|^graduation in any (discipline|stream)\b/i.test(excerpt))return [{...done,levels:degree}];
    return [];
  }
  function accepts(r,s){
    return (!s.level || r.levels.includes(s.level)) && (!s.stream || !r.streams || r.streams.includes(s.stream)) &&
      (!s.status || !r.status || r.status===s.status || (s.status==='final' && r.status==='studying' && !r.firstYear));
  }
  function filter(x,s){
    if(!s.level && !s.stream && !s.status && s.months==='')return true;
    return requirements(x).some(r=>accepts(r,s) && (s.months==='' || ((r.min!=null || r.max!=null) && Number(s.months)>=(r.min??0) && Number(s.months)<=(r.max??Infinity))));
  }
  function bestStudy(x,p){
    const rows=records(p);
    if(!rows.length)return {};
    const rules=requirements(x);
    const score=s=>rules.reduce((best,r)=>Math.max(best,(r.levels.includes(s.level)?8:0)+(r.status===s.status?4:0)+(!r.streams||r.streams.includes(s.stream)?2:0)),0);
    return [...rows].sort((a,b)=>score(b)-score(a) || Number(b.marks||0)-Number(a.marks||0))[0];
  }
  function forRules(x,p){
    if(!Array.isArray(p.studies))return p;
    const s=bestStudy(x,p);
    const education=s.status==='completed'?(degree.includes(s.level)||s.level==='pg'?'degree':s.level):s.status?'none':'';
    const branch=s.level==='diploma' && s.status==='completed'?(s.stream==='automobile'?'mechanical':s.stream):education?'other':'';
    return {...p, education, branch, marks:s.level==='diploma'?s.marks:''};
  }
  window.YPStudy={levels,streams,names,records,requirements,accepts,filter,bestStudy,forRules};
})();
