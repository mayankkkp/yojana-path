(function () {
  const publicUrl = id => 'https://mayankkkp.github.io/yojana-path/#opportunity/'+encodeURIComponent(id);
  const issueTypes = ['Deadline changed','Application link broken','Qualification unclear','Other listing error'];
  function issueUrl(item,type) {
    if (!issueTypes.includes(type)) throw new Error('Unknown report category');
    const query = new URLSearchParams({title:type+' · '+item.title,body:'Listing: '+publicUrl(item.id)+'\nOfficial source: '+item.source+'\nProblem: '+type+'\n\nDescribe the correction using public information only.'});
    return 'https://github.com/mayankkkp/yojana-path/issues/new?'+query;
  }
  function calendar(item,now=new Date()) {
    const safe = s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&');
    const utc = d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const day = item.closesOn;
    const end = new Date(day+'T00:00:00Z');
    end.setUTCDate(end.getUTCDate()+1);
    const times=item.closesAt?['DTSTART:'+utc(new Date(item.closesAt)),'DURATION:PT1M']:
      ['DTSTART;VALUE=DATE:'+day.replace(/-/g,''),'DTEND;VALUE=DATE:'+end.toISOString().slice(0,10).replace(/-/g,'')];
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Yojana Path//Deadlines//EN','BEGIN:VEVENT','UID:'+item.id+'@yojana-path','DTSTAMP:'+utc(now),...times,'SUMMARY:'+safe('Application deadline · '+item.title),'URL:'+publicUrl(item.id),'DESCRIPTION:'+safe('Check the official notice for the closing time and any extensions. '+item.source),'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Application deadline reminder','END:VALARM','END:VEVENT','END:VCALENDAR'];
    return lines.map(line=>{
      let bytes=0, result='';
      for(const ch of line){const width=ch.codePointAt(0)>65535?4:ch.codePointAt(0)>2047?3:ch.codePointAt(0)>127?2:1;if(bytes+width>74){result+='\r\n ';bytes=1;}result+=ch;bytes+=width;}
      return result;
    }).join('\r\n')+'\r\n';
  }
  window.ListingTools={publicUrl,issueUrl,issueTypes,calendar};
})();
