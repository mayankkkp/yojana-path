(function () {
  'use strict';
  const blank = {state: '', education: '', branch: '', age: '', income: '', marks: '', experience: '', priorApprentice: '', employment: ''};
  const sample = {state: 'UP', education: 'diploma', branch: 'mechanical', age: 20, marks: 72, experience: 'none', priorApprentice: 'no', employment: 'seeking'};
  function ruleResult(rule, profile) {
    const answer = profile[rule.field];
    if (answer === '' || answer == null || rule.undetermined?.includes(answer)) return 'unknown';
    if (rule.test === 'in') return rule.value.includes(answer) ? 'yes' : 'no';
    if (rule.test === 'min') return Number(answer) >= rule.value ? 'yes' : 'no';
    if (rule.test === 'max') return Number(answer) <= rule.value ? 'yes' : 'no';
    if (rule.test === 'below') return Number(answer) < rule.value ? 'yes' : 'no';
    return 'unknown';
  }
  function evaluate(item, profile, confirmations) {
    const study=window.YPStudy, rows=study.records(profile);
    const practical=study.requirements(item), months=profile.workMonths;
    profile = study.forRules(item,profile);
    const checks = item.criteria.map(rule => ({label: rule.label, missing: rule.missing || rule.label, result: ruleResult(rule, profile)}));
    if(!item.discovered && !item.guide && practical.length && rows.length){
      const compatible=practical.filter(r=>rows.some(row=>study.accepts(r,row)));
      if(!compatible.length && rows.every(row=>row.level && row.status)){
        checks.push({label:'Accepted qualification and study status',result:'no'});
      }
      if(Number.isInteger(months) && compatible.length && compatible.every(r=>r.min!=null || r.max!=null)){
        const ok=compatible.some(r=>months>=(r.min??0) && months<=(r.max??Infinity));
        checks.push({label:'Published work experience range',result:ok?'yes':'no'});
      }
    }
    (item.confirmations || []).forEach((label, i) => checks.push({label, missing: label, result: confirmations?.[i] || 'unknown', index: i}));
    let status = 'match';
    if (item.discovered || window.yojanaNeedsReview(item)) status = 'review';
    else if (checks.some(x => x.result === 'no')) status = 'mismatch';
    else if (!checks.length || checks.some(x => x.result === 'unknown')) status = 'possible';
    return {status, checks};
  }
  function availability(item, now = Date.now()) {
    const limit = item.closesAt || (item.closesOn && item.closesOn + 'T23:59:59.999+05:30');
    if (window.yojanaNeedsReview(item, now)) return 'check';
    if (limit && now > Date.parse(limit)) return 'closed';
    if (item.closesOn && !item.closesAt && now >= Date.parse(item.closesOn + 'T00:00:00+05:30')) return 'today';
    if (item.opensOn && now < Date.parse(item.opensOn + 'T00:00:00+05:30')) return 'upcoming';
    return item.intake;
  }
  window.YP = {blank, sample, evaluate, availability};
})();
