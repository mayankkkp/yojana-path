(function () {
  'use strict';
  const blank = {state: '', education: '', branch: '', age: '', marks: '', experience: '', priorApprentice: '', employment: ''};
  const sample = {state: 'UP', education: 'diploma', branch: 'mechanical', age: 20, marks: 72, experience: 'none', priorApprentice: 'no', employment: 'seeking'};
  function ruleResult(rule, profile) {
    const answer = profile[rule.field];
    if (answer === '' || answer == null || rule.undetermined?.includes(answer)) return 'unknown';
    if (rule.test === 'in') return rule.value.includes(answer) ? 'yes' : 'no';
    if (rule.test === 'min') return Number(answer) >= rule.value ? 'yes' : 'no';
    if (rule.test === 'max') return Number(answer) <= rule.value ? 'yes' : 'no';
    return 'unknown';
  }
  function evaluate(item, profile, confirmations) {
    const checks = item.criteria.map(rule => ({label: rule.label, missing: rule.missing || rule.label, result: ruleResult(rule, profile)}));
    (item.confirmations || []).forEach((label, i) => checks.push({label, missing: label, result: confirmations?.[i] || 'unknown', index: i}));
    const outOfScope = (profile.state && profile.state !== 'UP') || (profile.education && profile.education !== 'diploma');
    let status = 'match';
    if (outOfScope) status = 'outside';
    else if (checks.some(x => x.result === 'no')) status = 'mismatch';
    else if (!profile.education || !profile.state || checks.some(x => x.result === 'unknown')) status = 'possible';
    return {status, checks};
  }
  function availability(item, now = Date.now()) {
    const limit = item.closesAt || (item.closesOn && item.closesOn + 'T23:59:59.999+05:30');
    if (limit && now > Date.parse(limit)) return 'closed';
    return item.intake;
  }
  window.YP = {blank, sample, evaluate, availability};
})();
