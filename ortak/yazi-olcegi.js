/* dt-type: uygulama genelinde tek yazı ölçeği (başlık 15 / alt başlık 13.5 / metin 12.5 / düğme 12 / etiket 10.5) */
(function(){var K='dt_wordcache_v1';function rd(){try{return JSON.parse(localStorage.getItem(K)||'{}')||{};}catch(e){return {};}}
  window.dtWcGet=function(w){try{var m=rd(),k=String(w||'').toLowerCase().trim();var v=m[k];return v&&v.lemma?v:null;}catch(e){return null;}};
  window.dtWcSet=function(w,info){try{if(!info||!info.lemma)return;var m=rd(),k=String(w||'').toLowerCase().trim();if(!k)return;delete m[k];m[k]=info;var ks=Object.keys(m);if(ks.length>1500){for(var i=0;i<ks.length-1500;i++)delete m[ks[i]];}localStorage.setItem(K,JSON.stringify(m));}catch(e){window.__dtQuota&&window.__dtQuota(e);}};})();
(function(){
  var TITLE='.acc-head>span:first-child,[data-toggle-drawer] span.font-extrabold:first-child,.hex-acc-title,.dlg-h,.kc-h1,[data-gr-acc] span.font-extrabold:first-child,.dt-title';
  var SUB='#dailyOpts>summary,.dlg-more-sugg>summary';
  /* Düğme yüksekliği 44px; modül gerekirse window.DT_DUGME_BOY(düğme, anaDüğmeMi) ile değiştirir */
  function hh(b,pr){return window.DT_DUGME_BOY?window.DT_DUGME_BOY(b,pr):'44px';}
var CHIPSEL='[data-set-text-lvl],[data-set-vocab-lvl],[data-daily-len],[data-page-len],[data-q-count],.hex-lvl-btn,.hex-topic-chip,.dlg-seg .hoeren-mode-btn,.kc-chip';
  var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,SELECT:1,OPTION:1,svg:1,SVG:1};
  function prim(cs){var m=(cs.backgroundColor||'').match(/\d+/g);if(!m||m.length<3)return false;var r=+m[0],g=+m[1],b=+m[2],a=m[3]===undefined?1:+m[3];return a>.5&&b>150&&r<120&&g<120;}
  function set(e,px,w,ls){var s=e.style;s.setProperty('font-size',px+'px','important');if(w)s.setProperty('font-weight',w,'important');if(ls)s.setProperty('letter-spacing',ls,'important');e.dataset.dtt='1';}

  var BI=[[/^(Metin Oluştur|Sınavı Oluştur|Dersi Hazırla|Dersi Oluştur|Diyalog Üret|Diyalog Oluştur|Almanca Metin Oluştur|Yeni Ders|Analiz Et ve Puanla|Analiz Et)$/,'spark'],[/^Rastgele( Konu)?$/,'dice'],[/^(Dosya Yükle)$/,'up'],[/^Örnek Ekle$/,'cam']];
  function iconize(b){
    if(b.dataset.dti||!window.__dtIco||b.querySelector('svg'))return;
    var t=(b.textContent||'').trim();
    for(var i=0;i<BI.length;i++){if(BI[i][0].test(t)){b.dataset.dti='1';b.insertAdjacentHTML('afterbegin',window.__dtIco(BI[i][1]));var v=b.firstChild;if(v&&v.style){v.style.marginRight='6px';}if(b.tagName==='LABEL'){b.style.setProperty('display','inline-flex','important');b.style.setProperty('align-items','center','important');b.style.setProperty('flex-direction','row','important');}return;}}
  }
  function one(e){
    if(e.closest&&e.closest('#dt-dd'))return;
    if(e.tagName==='BUTTON'||e.tagName==='LABEL')iconize(e);
    if(e.dataset.dtt||SKIP[e.nodeName])return;
    var has=false,n=e.firstChild;while(n){if(n.nodeType===3&&n.nodeValue.trim()){has=true;break;}n=n.nextSibling;}
    if(!has)return;
    if(e.closest('.module-tabs,.hoeren-mode-tabs,[data-nav-tab],[data-main-tab]'))return;
    var cs=getComputedStyle(e),fs=parseFloat(cs.fontSize);
    if(e.matches(TITLE)||(/^H[1-3]$/.test(e.nodeName)&&fs<=20&&!e.closest('.passage,[data-passage],.exam-sheet,.hex-sheet'))){set(e,15,800,'-.01em');return;}
    if(e.matches(SUB)){set(e,13.5,700);return;}
    if(cs.textTransform==='uppercase'&&fs<=12.5){set(e,10.5,700,'.04em');return;}
    if(fs>13.6)return;
    var btn=e.closest('button,.btn,summary,label.chip');
    if(btn&&btn.matches&&btn.matches(CHIPSEL))return;
    if(btn&&btn.tagName!=='SUMMARY'){
      var t=(btn.textContent||'').trim();if(t.length>60)return;
      var pr=prim(getComputedStyle(btn))&&t.length>=8;
      if(e===btn||btn.contains(e)){set(e,pr?13:12,pr?800:700);}
      if(!btn.dataset.dtb&&parseFloat(getComputedStyle(btn).flexGrow)===0&&btn.parentElement&&!btn.parentElement.dataset.dtfit&&!btn.closest('[data-toggle-drawer],.deck,.gtile,.tile,.menuitem')&&t.length>=6&&t.length<=30&&!btn.querySelector('div,p,small,br,span+span')&&btn.getBoundingClientRect().height<56){
        btn.dataset.dtb='1';var bs=btn.style;bs.setProperty('border-radius','12px','important');bs.setProperty('min-height',hh(btn,pr),'important');
        var pd=btn.matches('.dt-chipgrid>button')?'8px':'16px';bs.setProperty('padding-left',pd,'important');bs.setProperty('padding-right',pd,'important');bs.setProperty('white-space','nowrap','important');
        if(bs.display!=='none')bs.setProperty('display','inline-flex','important');bs.setProperty('align-items','center','important');bs.setProperty('justify-content','center','important');bs.setProperty('gap','6px','important');bs.setProperty('line-height','1.2','important');
      }
      return;
    }
    var w=+cs.fontWeight,txt=(e.textContent||'').trim();
    if(e.tagName==='LABEL'&&fs<=12.5&&w>=600&&txt.length<=50){set(e,10.5,700,'.04em');return;}
    if(fs>=10.3&&fs<=13.2&&w<=600&&!(parseFloat(cs.borderTopLeftRadius)>=8&&cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&e.tagName!=='DIV'&&e.tagName!=='P')){set(e,12.5,w<=500?400:600);return;}
    if(fs<=12.5&&w>=600){var pill=cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&parseFloat(cs.borderTopLeftRadius)>=8;set(e,pill?11:11.5,700);return;}
    if(fs>12.5&&fs<=13.2&&w>=700&&txt.length<=30){set(e,12,700);}
  }

  /* light-theme tutarlılığı: ikincil düğme / seçenek kutusu / seçili kutu */
  (function(){var st=document.createElement('style');st.id='dt-light';st.textContent=
  'html:not(.dt-dark) [data-dtk="sec"]{background:#fff!important;color:#334155!important;border:1px solid #cbd5e1!important;border-radius:12px!important}'+
  'html:not(.dt-dark) [data-dtk="chip"]{background:#f8fafc!important;color:#334155!important;border:1px solid #e2e8f0!important;border-radius:10px!important}'+
  'html:not(.dt-dark) [data-dtk="chipsel"]{background:#4f46e5!important;color:#fff!important;border:1px solid #4f46e5!important;border-radius:10px!important}'+
  'html:not(.dt-dark) [data-dtk="tilesel"],html:not(.dt-dark) [data-dtk="tilesel"] *{background-color:#4f46e5;color:#fff!important}html:not(.dt-dark) [data-dtk="tilesel"]{border-color:#4f46e5!important}'+
  'html:not(.dt-dark) [data-dtk="hd"]{color:#0f172a!important}';
  document.head.appendChild(st);})();

  /* durum renkleri: temaya uyumlu, hafif degrade + ikonlu */
  (function(){var s=document.createElement('style');s.id='dt-status';
  var RED='button.bg-red-600,button.bg-red-500,button.bg-red-50,button.bg-red-100,.btn-danger,.btn.danger';
  var OK='.btn-success,.btn-success:hover,button.bg-emerald-50,button.bg-green-50,button.bg-emerald-100,button.bg-green-100';
  var SEL='button.bg-emerald-600,button.bg-emerald-500,button.bg-green-600,button.bg-green-500';
  var ICO=function(d){return "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E"+d+"%3C/svg%3E\")";};
  var TRASH=ICO("%3Cpath d='M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5'/%3E"),CHECK=ICO("%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E");
  var pre=function(sel,u){return sel.split(',').map(function(x){return x+'::before'}).join(',')+'{content:"";display:inline-block;width:14px;height:14px;margin-right:6px;vertical-align:-2px;background:currentColor;-webkit-mask:'+u+' center/contain no-repeat;mask:'+u+' center/contain no-repeat}';};
  s.textContent=
  RED+'{background:linear-gradient(180deg,#fff3f5,#ffe3e8)!important;color:#be123c!important;border:1px solid #fbc9d2!important;box-shadow:0 1px 2px rgba(190,18,60,.10)!important}'+
  'button.bg-red-50:hover,button.hover\\:bg-red-100:hover,.btn-danger:hover{background:linear-gradient(180deg,#ffe9ed,#ffd6de)!important}'+
  OK+'{background:linear-gradient(180deg,#eef2ff,#e0e7ff)!important;color:#4338ca!important;border:1px solid #c7d2fe!important;box-shadow:0 1px 2px rgba(79,70,229,.12)!important}'+
  SEL+'{background:#4f46e5!important;color:#fff!important;border-color:#4f46e5!important}'+
  '.btn-warn,.btn-warn:hover{background:linear-gradient(180deg,#fff,#f1f5f9)!important;color:#334155!important;border:1px solid #cbd5e1!important;box-shadow:0 1px 2px rgba(15,23,42,.06)!important}'+
  'html.dt-dark '+RED.split(',').join(',html.dt-dark ')+'{background:linear-gradient(180deg,rgba(244,63,94,.18),rgba(244,63,94,.10))!important;color:#fda4af!important;border-color:rgba(244,63,94,.38)!important;box-shadow:none!important}'+
  'html.dt-dark .btn-success,html.dt-dark .btn-success:hover,html.dt-dark button.bg-emerald-50,html.dt-dark button.bg-green-50{background:linear-gradient(180deg,rgba(99,102,241,.28),rgba(99,102,241,.16))!important;color:#c7c5ff!important;border-color:rgba(129,140,248,.45)!important;box-shadow:none!important}'+
  'html.dt-dark '+SEL.split(',').join(',html.dt-dark ')+'{background:#5b57e6!important;border-color:#5b57e6!important;color:#fff!important}'+
  'html.dt-dark .btn-warn,html.dt-dark .btn-warn:hover{background:rgba(255,255,255,.06)!important;color:#cbd5e1!important;border-color:rgba(255,255,255,.2)!important;box-shadow:none!important}'+
  'html body button[data-dtk2="del"][data-dtk2="del"]{background:linear-gradient(180deg,#fff3f5,#ffe3e8)!important;color:#be123c!important;border:1px solid #fbc9d2!important;box-shadow:0 1px 2px rgba(190,18,60,.10)!important}'+
  'html.dt-dark body button[data-dtk2="del"][data-dtk2="del"]{background:linear-gradient(180deg,rgba(244,63,94,.18),rgba(244,63,94,.10))!important;color:#fda4af!important;border-color:rgba(244,63,94,.38)!important;box-shadow:none!important}'+
  pre('[data-dtk2="del"]',TRASH)+':root{--dt-del:#be123c}html.dt-dark{--dt-del:#fda4af}'+'html body button[data-dtk2="del"]::before{background:#be123c!important}html.dt-dark body button[data-dtk2="del"]::before{background:#fda4af!important}'+pre('.btn-success[data-dtk2="ok"]',CHECK);
  document.head.appendChild(s);})();

  /* durum rozetleri ve kutular: yeşil/sarı/kırmızı yerine indigo / gri / mat gül */
  (function(){var s=document.createElement('style');s.id='dt-status2';var G='green',E='emerald';
  function L(c,sh){return sh.map(function(n){return '[class~="'+c+'-'+n+'"]'}).join(',')}
  var OKbg=L('bg',['green-50','green-100','emerald-50','emerald-100','lime-50']),OKbd=L('border',['green-200','green-300','emerald-200','emerald-300']),OKtx=L('text',['green-600','green-700','green-800','green-900','emerald-600','emerald-700','emerald-800','emerald-900']),OKsol=L('bg',['green-500','green-600','emerald-500','emerald-600']);
  var AMbg=L('bg',['amber-50','amber-100','yellow-50','yellow-100','orange-50','orange-100']),AMbd=L('border',['amber-200','amber-300','yellow-200','orange-200']),AMtx=L('text',['amber-700','amber-800','amber-900','amber-950','yellow-700','yellow-800','orange-700','orange-800','orange-900','orange-950']);
  var RDbg=L('bg',['red-50','red-100','rose-50']),RDbd=L('border',['red-200','red-300','rose-200']),RDtx=L('text',['red-500','red-600','red-700','red-800','red-900','rose-600','rose-700']);
  s.textContent=
  OKbg+'{background-color:#eef2ff!important}'+OKbd+'{border-color:#c7d2fe!important}'+OKtx+'{color:#4338ca!important}'+OKsol+'{background-color:#4f46e5!important}'+
  AMbg+'{background-color:#f1f5f9!important}'+AMbd+'{border-color:#cbd5e1!important}'+AMtx+'{color:#475569!important}'+
  '[class~="bg-red-500"]:not(button),[class~="bg-red-600"]:not(button){background-color:#be123c!important}'+RDbg+'{background-color:#fff1f3!important}'+RDbd+'{border-color:#fecdd3!important}'+RDtx+'{color:#be123c!important}'+
  'html.dt-dark '+OKbg.split(',').join(',html.dt-dark ')+'{background-color:rgba(139,140,255,.16)!important}'+
  'html.dt-dark '+OKbd.split(',').join(',html.dt-dark ')+'{border-color:rgba(139,140,255,.4)!important}'+
  'html.dt-dark '+OKtx.split(',').join(',html.dt-dark ')+'{color:#c7c5ff!important}'+
  'html.dt-dark '+AMbg.split(',').join(',html.dt-dark ')+'{background-color:rgba(255,255,255,.07)!important}'+
  'html.dt-dark '+AMbd.split(',').join(',html.dt-dark ')+'{border-color:rgba(255,255,255,.2)!important}'+
  'html.dt-dark '+AMtx.split(',').join(',html.dt-dark ')+'{color:#cbd5e1!important}'+
  'html.dt-dark '+RDbg.split(',').join(',html.dt-dark ')+'{background-color:rgba(244,63,94,.12)!important}'+
  'html.dt-dark '+RDbd.split(',').join(',html.dt-dark ')+'{border-color:rgba(244,63,94,.35)!important}'+
  'html.dt-dark '+RDtx.split(',').join(',html.dt-dark ')+'{color:#fda4af!important}';
  document.head.appendChild(s);})();
  function rgb(s){var m=(s||'').match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0];}
  function classify(b){
    if(b.tagName!=='BUTTON'||b.closest('#dt-dd'))return;
    if(!b.dataset.dtmain&&b.offsetParent&&/^[✓✔\s]*(Sınavı Oluştur|Dersi Hazırla|Metin Oluştur|Diyalog Üret|Sınav Kâğıdı Oluştur|Cevapları Kontrol Et & Hata Analizi Yap)$/.test((b.textContent||'').trim())){b.dataset.dtmain='1';var pp=b.parentElement,pd=pp?getComputedStyle(pp).display:'';b.style.setProperty('flex','1 1 0','important');b.style.setProperty('display','inline-flex','important');b.style.setProperty('align-items','center','important');b.style.setProperty('justify-content','center','important');b.style.setProperty('gap','6px','important');b.style.setProperty('min-width','0','important');if(pd.indexOf('flex')<0){b.style.setProperty('width','100%','important');}else{pp.style.setProperty('flex-wrap','nowrap','important');pp.style.setProperty('justify-content','stretch','important');}}
    if(b.classList.contains('btn-sm')&&!b.dataset.dtsm&&b.offsetParent){b.dataset.dtsm='1';var T=(b.textContent||'').trim(),st=b.style;st.setProperty('border-radius','12px','important');st.setProperty('padding-left','16px','important');st.setProperty('padding-right','16px','important');st.setProperty('min-height',hh(b,b.classList.contains('btn-primary')&&T.length>=8),'important');st.setProperty('display','inline-flex','important');st.setProperty('align-items','center','important');st.setProperty('justify-content','center','important');}
    if(!b.dataset.dtk2&&b.offsetParent){var tx=(b.textContent||'').trim();if(tx.length>=3&&!b.querySelector('svg')){if(((b.matches('.btn-danger,.btn.danger,button.bg-red-600,button.bg-red-50')&&/(^|\s)(Sil|Kaldır)\b/i.test(tx))||/^(Sil|Anahtarı Sil|Evet, sil|Kalıbı Sil|Dersi Sil|Hepsini Sil)$/i.test(tx))&&!/^[✕×]/.test(tx)){b.dataset.dtk2='del';b.style.setProperty('color','var(--dt-del)','important');}else if(b.matches('.btn-success')&&/Kay[ıi]tl|Eklendi/.test(tx))b.dataset.dtk2='ok';}}
    if(!b.dataset.dtk&&/Tekrar Üret$|Yeniden Üret$|Tekrar Oluştur$|Yeniden Oluştur$/.test((b.textContent||'').trim())&&b.offsetParent){b.dataset.dtk='sec';}
    if(b.dataset.dtk)return;
    var cs=getComputedStyle(b),bg=rgb(cs.backgroundColor),bd=rgb(cs.borderTopColor),c=rgb(cs.color),t=(b.textContent||'').trim();if(!t||!b.offsetParent)return;
    var a=bg.length>3?bg[3]:1,bw=parseFloat(cs.borderTopWidth)||0,rad=parseFloat(cs.borderTopLeftRadius)||0,par=b.parentElement;
    var inGrid=par&&(par.dataset.dtfit||/dt-chipgrid|kc-grid|dlg-chips/.test(par.className||''));
    if(bg[0]===238&&bg[1]===242&&bg[2]===255&&bd[0]===79&&bd[1]===70){b.dataset.dtk='tilesel';return;}
    if(a===0&&c[0]===0&&c[1]===0&&c[2]===0&&rad===0){b.dataset.dtk='hd';return;}
    if(inGrid&&rad<100||inGrid&&rad>=100&&t.length<=3){
      if(a>.5&&bg[2]>200&&bg[0]<120){b.dataset.dtk='chipsel';return;}
      if(bg[0]>=245&&a>.5&&bw>0){b.dataset.dtk='chip';return;}
      return;}
    if(bg[0]>=245&&bg[1]>=245&&bg[2]>=245&&bg[0]-bg[1]<4&&a>.5&&bw>0&&rad<100&&!b.closest('[data-dtfit],.module-tabs,.hoeren-mode-tabs,[data-nav-tab],[data-main-tab]')&&(bd[0]>=190)&&t.length>=4){b.dataset.dtk='sec';}
  }
  (function(){var st=document.createElement('style');st.id='dt-notrans';st.textContent='[data-dtt],[data-dtb],[data-dtk],[data-dtk2],[data-dtmain],[data-dtsm]{transition-property:color,background-color,border-color,opacity,box-shadow,transform!important}';(document.head||document.documentElement).appendChild(st);})();
  var veilT=Date.now();window.addEventListener('message',function(){veilT=Date.now();});
  function pass(root){try{one(root);classify(root);}catch(e){}var a=root.querySelectorAll?root.querySelectorAll('*'):[];for(var i=0;i<a.length;i++){try{one(a[i]);classify(a[i]);}catch(e){}}}
  function unveil(){var w=document.querySelectorAll('[data-dtw=""],[data-dtw="1"]');for(var i=0;i<w.length;i++)w[i].removeAttribute('data-dtw');}
  var t;function run(){clearTimeout(t);t=setTimeout(function(){
    try{var all=document.body.querySelectorAll('*');for(var i=0;i<all.length;i++){one(all[i]);classify(all[i]);}}finally{requestAnimationFrame(unveil);}},50);setTimeout(unveil,500);}
  new MutationObserver(function(ms){var any=false;for(var i=0;i<ms.length;i++){if(ms[i].type!=='childList')continue;any=true;var ad=ms[i].addedNodes;for(var j=0;j<ad.length;j++){if(ad[j].nodeType===1){pass(ad[j]);}}}if(any)run();}).observe(document.documentElement,{childList:true,subtree:true});
  if(document.body){var all=document.body.querySelectorAll('*');for(var i=0;i<all.length;i++){one(all[i]);classify(all[i]);}}
  var lastM=Date.now(),readyDone=false,t0=Date.now(),needSec=/^#s=/.test(location.hash),secGot=false;
  window.addEventListener('message',function(e){var d=e&&e.data;if(d&&(d.type==='dt-section'||d.type==='kelime-view')){secGot=true;lastM=Date.now();}});
  function ready(){if(readyDone)return;readyDone=true;document.documentElement.classList.add('dt-ready');}
  new MutationObserver(function(){lastM=Date.now();}).observe(document.documentElement,{childList:true,subtree:true,attributes:false});
  var iv=setInterval(function(){if(document.readyState==='complete'&&(!needSec||secGot||Date.now()-t0>1400)&&Date.now()-lastM>60){clearInterval(iv);try{var all=document.body.querySelectorAll('*');for(var i=0;i<all.length;i++){one(all[i]);classify(all[i]);}}catch(e){}requestAnimationFrame(function(){ready();unveil();});}},50);
  setTimeout(function(){ready();unveil();},2200);
  (function(){try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    var armT=0,last=0;
    function isNav(b){if(!b)return false;var c=String(b.className||'');if(/mode-btn/.test(c)&&b.getBoundingClientRect().top+window.scrollY>170)return false;if(/nav-pill|nav-tab|mode-btn|hoeren-nav|dtnav/.test(c)||b.getAttribute('role')==='tab')return true;
      if(/gtile|home-card|dtcard/.test(c)||/^gBack/.test(b.id||''))return true;
      var tx=(b.textContent||'').trim(),al=b.getAttribute('aria-label')||'';
      if(/^[←‹‹]/.test(tx)||/geri|back|zur(ü|u)ck/i.test(al))return true;
      var rc=b.getBoundingClientRect();if(b.tagName==='BUTTON'&&rc.height>=56&&rc.width>=140&&tx.length>3)return true;
      return false;}
    window.addEventListener('message',function(e){var d=e&&e.data;if(d&&d.type==='kelime-view'){armT=Date.now();setTimeout(function(){if(document.documentElement.className.indexOf('dt-ready')<0||Date.now()-last<250)return;var a=document.getElementById('app');if(a&&a.getBoundingClientRect().height>70){last=Date.now();try{0;}catch(x){}}},30);}},true);
    document.addEventListener('click',function(e){var t=e.target;var b=t&&t.closest?t.closest('button'):null;if(b&&isNav(b))armT=Date.now();
      var AC='.acc-head,[data-toggle-drawer],.hex-acc-head,[data-gr-acc],[data-toggle-rm-sec],[data-hex-acc-toggle]';var h=t&&t.closest?t.closest(AC):null;
      if(h&&document.documentElement.className.indexOf('dt-ready')>=0){var ix=Array.prototype.indexOf.call(document.querySelectorAll(AC),h);last=Date.now();setTimeout(function(){try{var hh=document.contains(h)?h:document.querySelectorAll(AC)[ix];var bd=hh&&hh.nextElementSibling;if(bd&&bd.getBoundingClientRect().height>20){bd.animate([{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:170,easing:'ease-out'});}}catch(x){}},30);}
    },true);
    new MutationObserver(function(ms){
      if(Date.now()-armT>450||Date.now()-last<250||document.documentElement.className.indexOf('dt-ready')<0)return;
      for(var i=0;i<ms.length;i++){var m=ms[i],el=m.target;if(!el||el.nodeType!==1)continue;var ov=String(m.oldValue||'');
        if(!/hidden|display:\s*none/.test(ov))continue;var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||cs.position==='fixed')continue;
        var r=el.getBoundingClientRect();if(r.width<window.innerWidth*0.6||r.height<120)continue;
        last=Date.now();try{0;}catch(e){}return;}
    }).observe(document.body||document.documentElement,{attributes:true,attributeOldValue:true,attributeFilter:['class','style','hidden'],subtree:true});
    new MutationObserver(function(ms){
      if(Date.now()-armT>450||Date.now()-last<250||document.documentElement.className.indexOf('dt-ready')<0)return;
      var best=null,bh=0,bn=0;
      for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type!=='childList'||m.addedNodes.length<1)continue;var el=m.target;if(!el||el.nodeType!==1)continue;
        var n=0;for(var j=0;j<m.addedNodes.length;j++){if(m.addedNodes[j].nodeType===1)n++;}
        if(n<1)continue;var rr=el.getBoundingClientRect();if(rr.width<window.innerWidth*0.6||rr.height<70)continue;
        if(rr.height>bh){bh=rr.height;best=el;bn=n;}}
      if(!best)return;
      var c=best;while(c&&c!==document.body){var cs=getComputedStyle(c);if(cs.position==='fixed'||c.getAttribute('role')==='dialog')return;c=c.parentElement;}
      last=Date.now();try{0;}catch(e){}
    }).observe(document.body||document.documentElement,{childList:true,subtree:true});
  }catch(e){}})();
  run();
})();

(function(){ if(window.parent===window) return; var last=null,t=null;
  function chk(){ var open=false;
    try{ var c=document.querySelectorAll('[class*="backdrop"],[class*="overlay"],[class*="scrim"],[id*="Modal"],[id*="modal"],[id*="Sheet"],[id*="sheet"]');
      for(var i=0;i<c.length&&!open;i++){ var e=c[i],cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden'||cs.position!=='fixed') continue; var r=e.getBoundingClientRect(); if(r.width>=innerWidth*.9&&r.height>=innerHeight*.9&&+cs.opacity>0.1) open=true; }
    }catch(e){}
    if(open!==last){ last=open; try{ window.parent.postMessage({type:'dt-modal',open:open},'*'); }catch(e){} } }
  function sched(){ clearTimeout(t); t=setTimeout(chk,60); }
  try{ new MutationObserver(sched).observe(document.documentElement,{attributes:true,subtree:true,childList:true,attributeFilter:['class','style','hidden','open']}); }catch(e){}
})();

(function(){ var G={'‹':'Geri','←':'Geri','⋮':'Daha fazla','✕':'Kapat','×':'Kapat','＋':'Ekle','+':'Ekle','✓':'Tamam'};
  function lab(){ try{
    document.querySelectorAll('button:not([aria-label])').forEach(function(b){ var t=(b.textContent||'').trim(); if(!t||t.length<=2){ var a=b.getAttribute('title')||G[t]||''; if(!a){ var id=b.id||''; if(/close/i.test(id)) a='Kapat'; else if(/back/i.test(id)) a='Geri'; else if(/menu/i.test(id)) a='Menü'; } if(a) b.setAttribute('aria-label',a); } });
    document.querySelectorAll('.modal-backdrop,[id*="Modal"]').forEach(function(m){ if(!m.getAttribute('role')){ m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); } });
  }catch(e){} }
  var t=null; function s(){ clearTimeout(t); t=setTimeout(lab,250); }
  try{ new MutationObserver(s).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){} s();
  var hv=0; document.addEventListener('pointerdown',function(e){ var b=e.target&&e.target.closest&&e.target.closest('button,[role=button]'); if(!b||b.disabled) return; var n=Date.now(); if(n-hv<60) return; hv=n; try{ if(localStorage.getItem('dt_haptic')!=='0'&&navigator.vibrate) navigator.vibrate(8); }catch(x){} },true);
})();

(function(){ var RX=/^(\s*)([▶▲▼])\s+|\s+([▲▼])\s*$/;
  var SV=function(g){ var r=g==='▲'?180:g==='▶'?-90:0; return '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate('+r+'deg);vertical-align:-1px"><path d="M6 9l6 6 6-6"/></svg>'; };
  function conv(root){ try{
    var w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT,null),n,list=[];
    while((n=w.nextNode())){ var v=n.nodeValue; if(v&&/[▲▼▶]/.test(v)&&v.length<60){ var p=n.parentNode; if(p&&!/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName)&&!(p.classList&&p.classList.contains('dt-chev'))) list.push(n); } }
    list.forEach(function(n){ var v=n.nodeValue,m=v.match(RX); if(!m) return; var g=m[2]||m[3]; var sp=document.createElement('span'); sp.className='dt-chev'; sp.setAttribute('aria-hidden','true'); sp.style.cssText='display:inline-block;margin:0 0 0 4px'; sp.innerHTML=SV(g);
      try{ var pe=n.parentNode; if(pe&&pe.nodeType===1&&pe.tagName!=='BUTTON'&&(pe.textContent||'').length<24&&!pe.dataset.dtchev){ pe.dataset.dtchev='1'; pe.style.setProperty('display','inline-flex','important'); pe.style.setProperty('align-items','center','important'); pe.style.setProperty('min-height','40px','important'); pe.style.setProperty('padding','0 4px','important'); } }catch(e){}
      if(m[2]){ sp.style.margin='0 6px 0 0'; var t=document.createTextNode(v.replace(RX,'')); var f=document.createDocumentFragment(); f.appendChild(sp); f.appendChild(t); n.parentNode.replaceChild(f,n); }
      else { var t2=document.createTextNode(v.replace(RX,'')); var f2=document.createDocumentFragment(); f2.appendChild(t2); f2.appendChild(sp); n.parentNode.replaceChild(f2,n); } }); }catch(e){} }
  var t=null; function s(){ clearTimeout(t); t=setTimeout(function(){conv();},120); }
  try{ new MutationObserver(s).observe(document.documentElement,{childList:true,subtree:true,characterData:true}); }catch(e){} s();
})();
(function(){ if(window.parent===window) return; var last=0; function a(){ var n=Date.now(); if(n-last<3000) return; last=n; try{ window.parent.postMessage({type:'dt-act'},'*'); }catch(e){} }
  ['pointerdown','keydown','touchstart','scroll'].forEach(function(ev){ document.addEventListener(ev,a,{passive:true,capture:true}); }); })();
