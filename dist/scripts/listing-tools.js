(function () {
  const publicUrl = id => 'https://mayankkkp.github.io/yojana-path/#opportunity/'+encodeURIComponent(id);
  const issueTypes = ['Deadline changed','Application link broken','Qualification unclear','Other listing error'];
  function issueUrl(item,type,lang="en") {
    if (!issueTypes.includes(type)) throw new Error('Unknown report category');
    if(lang==='hi'){
      const problem=['अंतिम तिथि बदली','आवेदन लिंक काम नहीं करता','योग्यता अस्पष्ट है','अन्य त्रुटि'][issueTypes.indexOf(type)];
      return 'https://github.com/mayankkkp/yojana-path/issues/new?'+new URLSearchParams({title:problem+' · '+item.title,body:'सूचना · '+publicUrl(item.id)+'\nआधिकारिक स्रोत · '+item.source+'\nसमस्या · '+problem+'\n\nकेवल सार्वजनिक जानकारी के आधार पर सुधार लिखें।'});
    }
    const query = new URLSearchParams({title:type+' · '+item.title,body:'Listing: '+publicUrl(item.id)+'\nOfficial source: '+item.source+'\nProblem: '+type+'\n\nDescribe the correction using public information only.'});
    return 'https://github.com/mayankkkp/yojana-path/issues/new?'+query;
  }
  function calendar(item,now=new Date(),lang="en") {
    const safe = s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&');
    const utc = d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const day = item.closesOn;
    const end = new Date(day+'T00:00:00Z');
    end.setUTCDate(end.getUTCDate()+1);
    const times=item.closesAt?['DTSTART:'+utc(new Date(item.closesAt)),'DURATION:PT1M']:
      ['DTSTART;VALUE=DATE:'+day.replace(/-/g,''),'DTEND;VALUE=DATE:'+end.toISOString().slice(0,10).replace(/-/g,'')];
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Yojana Path//Deadlines//EN','BEGIN:VEVENT','UID:'+item.id+'@yojana-path','DTSTAMP:'+utc(now),...times,'SUMMARY:'+safe((lang==='hi'?'आवेदन की अंतिम तिथि · ':'Application deadline · ')+item.title),'URL:'+publicUrl(item.id),'DESCRIPTION:'+safe((lang==='hi'?'अंतिम समय और तारीख में बदलाव के लिए आधिकारिक सूचना देखें। ':'Check the official notice for the closing time and any extensions. ')+item.source),'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY',(lang==='hi'?'DESCRIPTION:आवेदन की अंतिम तिथि का अनुस्मारक':'DESCRIPTION:Application deadline reminder'),'END:VALARM','END:VEVENT','END:VCALENDAR'];
    return lines.map(line=>{
      let bytes=0, result='';
      for(const ch of line){const width=ch.codePointAt(0)>65535?4:ch.codePointAt(0)>2047?3:ch.codePointAt(0)>127?2:1;if(bytes+width>74){result+='\r\n ';bytes=1;}result+=ch;bytes+=width;}
      return result;
    }).join('\r\n')+'\r\n';
  }
  window.ListingTools={publicUrl,issueUrl,issueTypes,calendar};
})();
