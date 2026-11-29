(function () {
  const guides = {};
  const admission = ['Admission record','प्रवेश प्रमाण (Admission record)'];
  const income = ['Income certificate','आय प्रमाणपत्र (Income certificate)'];
  const marks = ['Qualifying examination marksheet','अर्हता परीक्षा की अंकतालिका (Marksheet)'];
  const board = ['Check your marksheet and admission letter.','अपनी अंकतालिका और प्रवेश पत्र देखें।'];
  const institute = ['Ask the scholarship nodal officer at your institution.','अपने संस्थान के छात्रवृत्ति नोडल अधिकारी से पूछें।'];
  const funding = ['Check your award letter and the guidelines on receiving other support.','अपना स्वीकृति पत्र और अन्य सहायता से जुड़े नियम देखें।'];
  function q(en,hi,help=institute){return [en,hi,...help];}
  function add(id,file,limit,questions,docs,strict=false){
    guides['source-'+id]={source:'https://scholarships.gov.in/public/schemeGuidelines/'+file,verified:'2026-11-29',limit,strict,questions,docs};
  }
  for(const [id,file,scheme,level] of [
    ['01a1f8006263a18886eb','2013','Saksham','diploma'],['d5f458b9a4c679cb656c','2012','Saksham','degree'],
    ['435c18e3f79899cb0492','2011','Pragati','diploma'],['c9c96489546b401db8d3','2010','Pragati','degree'],
    ['4e0b8d9b7401648cb338','3038','Swanath','diploma'],['60c4a1a5ed5937a4ebff','3039','Swanath','degree']
  ]){
    const hi=level==='degree'?'डिग्री':'डिप्लोमा';
    const questions=[],docs=[admission,income,marks];
    if(scheme==='Swanath'){
      questions.push(q('Are you studying a regular '+level+' course approved by AICTE at an approved institution?','क्या आप AICTE से मान्य संस्थान में मान्य नियमित '+hi+' पाठ्यक्रम में पढ़ रहे हैं?'),
        q('Does one of the family circumstances in section 2 apply to you?','क्या दिशानिर्देश की धारा 2 में बताई गई कोई पारिवारिक परिस्थिति आप पर लागू होती है?',
        ['Section 2 covers orphans, specified parental deaths, critical illness and severe accident-related disability. Read its exact definitions privately.','धारा 2 में अनाथ विद्यार्थियों, माता-पिता की कुछ परिस्थितियों में मृत्यु, गंभीर बीमारी और दुर्घटना से गंभीर दिव्यांगता के नियम हैं। सही परिभाषा दिशानिर्देश में देखें।']),
        q('Are you currently free of any other central, state or AICTE scholarship?','क्या आप अभी केंद्र, राज्य या AICTE की कोई अन्य छात्रवृत्ति नहीं ले रहे हैं?',funding));
      docs.push(['Evidence for the qualifying family circumstance','पात्र पारिवारिक परिस्थिति का प्रमाण']);
    }else{
      questions.push(q('Did you enter the first year of an AICTE-approved '+level+' course, or the second year through lateral entry, at an approved institution?','क्या आपने AICTE से मान्य संस्थान के '+hi+' पाठ्यक्रम के प्रथम वर्ष में, या लेटरल एंट्री से दूसरे वर्ष में प्रवेश लिया है?'),
        q('Was the gap from passing the qualifying exam to admission two years or less?','क्या अर्हता परीक्षा पास करने और प्रवेश के बीच अधिकतम दो वर्ष का अंतर था?',board),
        q('Will you study without receiving another scholarship, salary, stipend or similar payment during the award?','क्या छात्रवृत्ति अवधि में आपको कोई अन्य छात्रवृत्ति, वेतन, वजीफा या ऐसा भुगतान नहीं मिलेगा?',funding));
      if(scheme==='Saksham'){
        questions.push(q('Does your disability certificate record at least 40% disability?','क्या आपके दिव्यांगता प्रमाणपत्र पर कम से कम 40% दिव्यांगता दर्ज है?',['Check the percentage on your certificate.','प्रमाणपत्र पर दर्ज प्रतिशत देखें।']));
        docs.push(['Disability certificate','दिव्यांगता प्रमाणपत्र (Disability certificate)']);
      }else questions.push(q('Are you a girl student within the limit of two girls receiving this scheme per family?','क्या आप छात्रा हैं और आपके परिवार में आपको मिलाकर इस योजना का लाभ लेने वाली अधिकतम दो छात्राएँ हैं?'));
    }
    add(id,'AICTE/AICTE_'+file+'_G.pdf',800000,questions,docs);
  }
  const category=q('Do you belong to an OBC, EBC or DNT category covered by this scheme?','क्या आप इस योजना की OBC, EBC या DNT श्रेणी में आते हैं?');
  const categoryDoc=['Category certificate','श्रेणी प्रमाणपत्र (Category certificate)'];
  add('435a151fc1da769b5f7b','ApprovedmodifieddraftofTopClassCollege.pdf',250000,[category,q('Are you admitted to a prescribed full-time course at an institution notified for this scholarship?','क्या आप इस छात्रवृत्ति के लिए अधिसूचित संस्थान में निर्धारित पूर्णकालिक पाठ्यक्रम में हैं?'),q('Would you be the first or second sibling in your family receiving this benefit?','क्या आप परिवार के पहले या दूसरे भाई-बहन होंगे जिन्हें इसका लाभ मिलेगा?')],[categoryDoc,income,admission]);
  add('4a18c1e4cbf9c0eb5bd1','3061_G.pdf',250000,[category,q('Are you in Class 9–12 at a school selected under this scheme?','क्या आप योजना के लिए चयनित विद्यालय में कक्षा 9 से 12 में पढ़ रहे हैं?'),q('Are the expenses you are claiming free of other government assistance for the same purpose?','क्या इन खर्चों के लिए आपको किसी अन्य सरकारी योजना से उसी उद्देश्य की सहायता नहीं मिल रही है?',funding)],[categoryDoc,income,marks],true);
  const soleAward=q('If selected, can you meet the UGC conditions on holding only one award and on other payments?','चयन होने पर क्या आप एक ही छात्रवृत्ति और अन्य भुगतान से जुड़े UGC के नियम पूरे कर सकते हैं?',funding);
  add('a15168d7cac67ab25e19','Guidelines_ISHAN UDAY_2324.pdf',450000,[q('Do you hold a North Eastern Region domicile certificate and did you pass Class 12 at a school in that region through a recognised board?','क्या आपके पास पूर्वोत्तर क्षेत्र का निवास प्रमाणपत्र है और आपने वहीं के विद्यालय से मान्य बोर्ड की कक्षा 12 पास की है?',board),q('Are you in the first year of your first recognised full-time undergraduate degree at an eligible institution in India, with admission outside the management quota?','क्या आप भारत में पात्र संस्थान में अपनी पहली मान्य पूर्णकालिक स्नातक डिग्री के प्रथम वर्ष में हैं और प्रवेश मैनेजमेंट कोटे से बाहर हुआ है?'),soleAward],[income,admission,marks,['NER domicile certificate','पूर्वोत्तर क्षेत्र का निवास प्रमाणपत्र']],true);
  add('cf2394fcea7a195af787','Guidelines_NATIONAL_SCHOLARSHIP_FOR_POSTGRADUATE_STUDIES_UGC_2324.pdf',null,[q('Are you an Indian student with a recognised undergraduate degree, in year one of your first recognised regular full-time postgraduate degree at an eligible Indian institution?','क्या आप भारतीय विद्यार्थी हैं, आपके पास मान्य स्नातक डिग्री है और आप भारत के पात्र संस्थान में अपनी पहली मान्य नियमित पूर्णकालिक स्नातकोत्तर डिग्री के प्रथम वर्ष में हैं?'),q('Were you under 30 on the date of admission to the postgraduate programme?','क्या स्नातकोत्तर पाठ्यक्रम में प्रवेश की तारीख पर आपकी आयु 30 वर्ष से कम थी?',board),soleAward],[admission,marks,['Proof of date of birth','जन्मतिथि का प्रमाण']]);
  window.SCHOLARSHIP_GUIDES=guides;
})();
