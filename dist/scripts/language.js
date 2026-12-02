(function () {
  const extra = {
    ...{"OBC-NCL":"अन्य पिछड़ा वर्ग (गैर-क्रीमी लेयर)","SC":"अनुसूचित जाति","ST":"अनुसूचित जनजाति","PwBD":"मानक दिव्यांगता वाले व्यक्ति","Pipelines Division":"पाइपलाइन प्रभाग","IndianOil":"इंडियन ऑयल","General job seeker":"सामान्य नौकरी अभ्यर्थी","Campus Student":"परिसर विद्यार्थी","Jobseekers":"नौकरी चाहने वाले","Login / Signup":"प्रवेश या पंजीकरण","EPF":"कर्मचारी भविष्य निधि","UAN":"सार्वभौमिक खाता संख्या","DBT":"प्रत्यक्ष लाभ अंतरण","UMANG":"उमंग","One Time Registration":"एकबारगी पंजीकरण","How to Apply":"आवेदन की विधि","Apply online":"ऑनलाइन आवेदन","IIT":"आईआईटी","NMMS":"राष्ट्रीय साधन-सह-योग्यता","LPG":"रसोई गैस","KYC":"पहचान सत्यापन","CGHS":"केंद्र सरकार स्वास्थ्य योजना","ECHS":"पूर्व सैनिक अंशदायी स्वास्थ्य योजना","Ayushman CAPF":"आयुष्मान केंद्रीय सशस्त्र पुलिस बल","PM-JAY":"प्रधानमंत्री जन आरोग्य योजना","Ayushman App":"आयुष्मान ऐप","OBC":"अन्य पिछड़ा वर्ग","EBC":"आर्थिक रूप से पिछड़ा वर्ग","DNT":"विमुक्त जनजाति","B":"बी","C":"सी","F":"एफ","G":"जी","I":"प्रथम","II":"द्वितीय","pm":"अपराह्न","am":"पूर्वाह्न","Aadhaar":"आधार","Technical Diploma":"तकनीकी डिप्लोमा","Technical Degree":"तकनीकी डिग्री"},
    'Project Junior Engineer':'परियोजना कनिष्ठ अभियंता','Class 12 Mark Sheet':'कक्षा 12 की अंकतालिका',
    'Accepted qualification and study status':'स्वीकृत योग्यता और पढ़ाई की स्थिति','Published work experience range':'प्रकाशित कार्य अनुभव सीमा',
    'English':'अंग्रेज़ी', 'IST':'भारतीय समय','AM':'पूर्वाह्न','PM':'अपराह्न',
    'Other official portals':'अन्य आधिकारिक पोर्टल',
    'Open these portals for additional listings. They are separate from the scheduled imports above.':'अन्य सूचनाएँ इन आधिकारिक पोर्टलों पर देखें। ऊपर दिखाई गई सूचियों की स्वचालित जाँच अलग से होती है।',
    'Staff Selection Commission':'कर्मचारी चयन आयोग','UP Scholarship Portal':'उत्तर प्रदेश छात्रवृत्ति पोर्टल',
    'myScheme':'मेरी योजना','National Career Service':'राष्ट्रीय करियर सेवा',
    'UP Rojgaar Sangam':'उत्तर प्रदेश रोज़गार संगम','Student deadlines and benefits':'विद्यार्थियों के लिए समय सीमाएँ और लाभ',
    'UPSC · recruitment advertisements':'संघ लोक सेवा आयोग · भर्ती विज्ञापन','ICTS–TIFR · staff recruitment':'अंतरराष्ट्रीय सैद्धांतिक विज्ञान केंद्र · कर्मचारी भर्ती',
    'Machine-translated listing text. Confirm details with the official notice.':'सूचना का कुछ पाठ मशीन से अनूदित है। विवरण की पुष्टि आधिकारिक सूचना से करें।',
    'IIT Kanpur · administrative jobs':'आईआईटी कानपुर · प्रशासनिक पद','IIT Kanpur · technical jobs':'आईआईटी कानपुर · तकनीकी पद',
    'IIT Kanpur · research jobs':'आईआईटी कानपुर · शोध पद','UP MSME · state schemes':'उत्तर प्रदेश सूक्ष्म, लघु एवं मध्यम उद्यम विभाग · राज्य योजनाएँ',
    'National Scholarship Portal · scholarships':'राष्ट्रीय छात्रवृत्ति पोर्टल · छात्रवृत्तियाँ',
    'This listing was issued in English.':'यह सूचना अंग्रेज़ी में जारी की गई थी।'
  };
  let vocabulary, phrases;
  function init() {
    if(vocabulary)return;
    vocabulary=Object.assign(Object.create(null),window.AUTO_HI,window.HINDI_COPY,window.INTERFACE_HI,window.CATALOG_HI,window.SOURCE_HI,extra);
    delete vocabulary['हिन्दी'];
    phrases=Object.keys(vocabulary).filter(k=>/[a-z]/i.test(k)).sort((a,b)=>b.length-a.length);
    const escaped=phrases.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    phrases=new RegExp('(?<![A-Za-z0-9])(?:'+escaped.join('|')+')(?![A-Za-z0-9])','g');
  }
  function text(value){
    init();
    const s=String(value??'').replace(
      /The latest official directory gives (\d{4}-\d{2}-\d{2}) as the deadline\. This differs from the reviewed notice\. Confirm the date with the provider\./g,
      'नवीनतम आधिकारिक सूची में अंतिम तिथि $1 दी गई है। यह जाँची गई सूचना में दी गई तिथि से अलग है। संबंधित संस्था से अंतिम तिथि की पुष्टि करें।'
    );
    if(!/[a-z]/i.test(s) || /^https?:\/\//i.test(s))return s;
    const key=s.trim();
    const clean = str=>str.split(/(https?:\/\/\S+|ICTS-Notice-[\d/]+|P\.Rect\.\/R&D\/[\d/]+|SCDT\/FlexE\/[\d/]+|[A-Z]{4,}\d{5,})/g).map((part,i)=>i%2?part:part.replace(/([\u0900-\u097f])\s*\([A-Za-z][A-Za-z0-9 /-]*\)/g,'$1').replace(phrases,k=>vocabulary[k])).join('');
    if(Object.hasOwn(vocabulary,key))return s.replace(key,()=>clean(vocabulary[key]));
    const counts=key.match(/^(\d+) of (\d+) marked ready across your saved and tracked opportunities\.$/);
    if(counts)return counts[2]+' में से '+counts[1]+' दस्तावेज़ तैयार हैं।';
    return clean(s);
  }
  function localize(root){
    if(!root?.ownerDocument)return;
    root.normalize();
    const walker=root.ownerDocument.createTreeWalker(root,4);
    let node;
    while((node=walker.nextNode())){
      if(node.parentElement?.closest('script,style'))continue;
      node.nodeValue=text(node.nodeValue);
    }
    for(const el of root.querySelectorAll('[aria-label],[title],[placeholder],[alt]')){
      for(const attr of ['aria-label','title','placeholder','alt']){
        if(el.hasAttribute(attr))el.setAttribute(attr,text(el.getAttribute(attr)));
      }
    }
  }
  window.YPHindi={text,localize};
})();
