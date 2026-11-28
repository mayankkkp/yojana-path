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
    if (snapshot.directoryDeadlines?.[item.id] && snapshot.directoryDeadlines[item.id] !== item.closesOn) return 'The official directory gives a different deadline from the reviewed notice. Confirm the current date with the provider.';
    const check = snapshot.checks[item.id];
    if (check?.pendingReview || check?.status === 'changed') return 'The official source changed after editorial review. Check the latest notice for qualifications and deadlines.';
    if (check?.status === 'unavailable') return 'The latest automated check could not confirm the official source. The last reviewed details are shown.';
    if (!check?.lastSuccess || now - Date.parse(check.lastSuccess) > 2 * day) return 'The source has no recent automated check. Confirm the details with the provider.';
    return '';
  };

  window.yojanaNeedsReview = function (item, now = Date.now()) {
    if (item.discovered) return !!window.yojanaSourceNote(item, now);
    const check = snapshot.checks[item.id];
    const last = Math.max(Date.parse(item.verified + 'T00:00:00+05:30'), Date.parse(check?.lastSuccess) || 0);
    const directoryDate = snapshot.directoryDeadlines?.[item.id];
    return !!(directoryDate && directoryDate !== item.closesOn) || !!check?.pendingReview || check?.status === 'changed' || now - last > 2 * day;
  };

  for (const row of snapshot.items) {
    const scheme = row.feed === 'up-msme';
    const provider = scheme ? 'Government of Uttar Pradesh · MSME Department' : 'Indian Institute of Technology Kanpur';
    window.CATALOG.push({
      ...row, discovered: true, provider, abbr: scheme ? 'UP MSME' : 'IITK',
      type: scheme ? 'State scheme or service' : 'Project recruitment',
      theme: scheme ? 'green' : 'blue',
      summary: scheme ? 'Listed in the Uttar Pradesh MSME scheme directory.' : 'Recruitment notice from ' + (row.department || 'IIT Kanpur') + '.',
      benefit: scheme ? 'Read the department’s description for benefits, eligible applicants and how to apply.' : 'Read the recruitment notice for the appointment terms, payment and selection process.',
      qualification: row.excerpt ? 'From the official page · ' + row.excerpt : 'See the requirements in the official notice.',
      location: scheme ? 'Uttar Pradesh' : 'IIT Kanpur recruitment · work location in notice',
      intake: !scheme && row.closesOn ? 'open' : 'check',
      intakeNote: scheme ? 'The department lists this scheme. Confirm current intake and any district-specific requirements with the provider.' : 'The deadline is taken from the institute’s vacancy directory. Check the linked notice for the closing time and any extension.',
      apply: row.source, verified: row.detailChecked?.slice(0,10) || row.seen.slice(0,10),
      documents: [], criteria: [], confirmations: [],
      steps: ['Open the official listing and read its complete qualifications and document requirements.', 'Use the application method and contact details specified by the provider.']
    });
  }
})();
