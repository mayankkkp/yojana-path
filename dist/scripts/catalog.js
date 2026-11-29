(function () {
  'use strict';
  const snapshot = window.SOURCE_UPDATES;
  const day = 86400000;

  window.yojanaSourceNote = function (item, now = Date.now()) {
    if (item.discovered) {
      const feed = snapshot.feeds[item.feed];
      if (item.removed) return 'This listing no longer appears in the latest directory. Check its official notice before acting.';
      if (!feed || feed.status !== 'ok' || now - Date.parse(item.seen) > 2 * day) return 'A recent directory check is unavailable. The last retrieved listing is shown.';
      if (item.stale) return 'The directory listed this opportunity, but its detail page could not be refreshed.';
      return '';
    }
    if (snapshot.directoryDeadlines?.[item.id] && snapshot.directoryDeadlines[item.id] !== item.closesOn) {
      const directoryDate = snapshot.directoryDeadlines[item.id];
      return 'The latest official directory gives '+directoryDate+' as the deadline. This differs from the reviewed notice. Confirm the date with the provider.';
    }
    const check = snapshot.checks[item.id];
    if (item.guide && (!check || check.status !== 'unchanged')) return 'The latest guideline check needs confirmation. Read the official rules.';
    if (check?.pendingReview || check?.status === 'changed') return 'The official source changed after editorial review. Check the latest notice for qualifications and deadlines.';
    if (check?.status === 'unavailable') return 'The latest automated check could not confirm the official source. The last reviewed details are shown.';
    if (!check?.lastSuccess || now - Date.parse(check.lastSuccess) > 2 * day) return 'The source has no recent automated check. Confirm the details with the provider.';
    return '';
  };

  window.yojanaNeedsReview = function (item, now = Date.now()) {
    if (item.discovered) {
      const feed = snapshot.feeds[item.feed];
      return item.removed || feed?.status !== 'ok' || now - Date.parse(item.seen) > 2 * day;
    }
    const check = snapshot.checks[item.id];
    if (item.guide && (!check || check.status !== 'unchanged' || item.removed || snapshot.feeds[item.feed]?.status !== 'ok')) return true;
    const last = Math.max(Date.parse(item.verified + 'T00:00:00+05:30'), Date.parse(check?.lastSuccess) || 0);
    const directoryDate = snapshot.directoryDeadlines?.[item.id];
    return !!(directoryDate && directoryDate !== item.closesOn) || !!check?.pendingReview || check?.status === 'changed' || now - last > 2 * day;
  };

  for (const row of snapshot.items) {
    let description;
    if (row.feed === 'nsp') {
      description = {
        provider: 'National Scholarship Portal', abbr: 'NSP', type: 'Scholarship notice', theme: 'purple',
        summary: 'Scholarship listed on the National Scholarship Portal for the cycle beginning in '+row.opensOn.slice(0,4)+'.',
        location: 'India · check region and institution rules in the guidelines',
        benefit: 'See the scheme guidelines for the award amount, course coverage and renewal rules.',
        intakeNote: 'The date shown is the NSP student application deadline. Check announcements for separate fresh or renewal instructions.',
        additionalSource: {label:'NSP student application calendar', url:row.apply}
      };
    } else if (row.feed === 'upsc' || row.feed === 'icts') {
      const upsc = row.feed === 'upsc';
      description = {
        provider: upsc ? 'Union Public Service Commission' : 'International Centre for Theoretical Sciences',
        abbr: upsc ? 'UPSC' : 'ICTS', type: 'Recruitment notice', theme: 'blue',
        summary: upsc ? 'Official recruitment advertisement. Check each post separately.' : 'Staff recruitment at the Bengaluru campus.',
        location: upsc ? 'India · see the posting in the advertisement' : 'Bengaluru, Karnataka',
        benefit: 'Read the official advertisement for pay, contract terms and selection details.',
        intakeNote: upsc ? 'The index lists the advertisement. Check the PDF for each post and deadline.' : 'The application deadline comes from the official staff recruitment table.'
      };
    } else if (row.feed === 'up-msme') {
      description = {
        provider: 'Government of Uttar Pradesh · MSME Department', abbr: 'UP MSME', type: 'State scheme or service', theme: 'green',
        summary: 'Listed in the Uttar Pradesh MSME scheme directory.', location:'Uttar Pradesh',
        benefit:'Read the department’s description for benefits, eligible applicants and how to apply.',
        intakeNote:'Confirm current intake and any district-specific requirements with the department.'
      };
    } else {
      description = {
        provider: 'Indian Institute of Technology Kanpur', abbr: 'IITK', type: 'Project recruitment', theme: 'blue',
        summary: 'Recruitment notice from ' + (row.department || 'IIT Kanpur') + '.',
        location: 'IIT Kanpur recruitment · work location in notice',
        benefit: 'Read the recruitment notice for the appointment terms, payment and selection process.',
        intakeNote: 'The deadline comes from the institute’s vacancy directory. Check the notice for its closing time and any extension.'
      };
    }
    const item = {
      ...row, ...description, discovered: true,
      qualification: row.feed === 'icts' && row.education ? [row.education, row.minimumMarks && 'Minimum marks: '+row.minimumMarks, row.experience && 'Experience: '+row.experience].filter(Boolean).join(' · ') : row.excerpt ? 'From the official rules · ' + row.excerpt : 'Read the full qualifications in the official guidelines.',
      intake: row.closesOn ? 'open' : 'check',
      apply: row.apply || row.source, verified: row.detailChecked?.slice(0,10) || row.seen.slice(0,10),
      documents: [], criteria: [], confirmations: [],
      steps: ['Open the official listing and read its complete qualifications and document requirements.', 'Use the application method and contact details specified by the provider.']
    };
    const guide = window.SCHOLARSHIP_GUIDES[row.id];
    if (guide && encodeURI(guide.source) === encodeURI(row.source)) {
      item.discovered = false;
      item.guide = guide;
      item.verified = guide.verified;
      item.confirmations = guide.questions.map(q=>q[0]);
      item.documents = guide.docs.map(d=>d[0]);
      for (const [en,hi] of [...guide.questions,...guide.docs]) window.HINDI_COPY[en]=hi;
      if (guide.limit) {
        const amount = '₹'+guide.limit.toLocaleString('en-IN');
        const label = 'Annual family income '+(guide.strict?'below ':'up to ')+amount;
        window.HINDI_COPY[label]='वार्षिक पारिवारिक आय '+amount+(guide.strict?' से कम':' तक');
        item.criteria.push({field:'income',test:guide.strict?'below':'max',value:guide.limit,label,missing:'Add annual family income.'});
      }
    }
    window.CATALOG.push(item);
  }
})();
