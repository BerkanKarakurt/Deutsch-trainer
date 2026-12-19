/* dt-icons: renkli emojileri tek stil çizgi simgelere çevirir */
(function(){
  var P={
   cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
   bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
   note:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 11h8M8 15h8"/>',
   gear:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
   star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
   spk:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
   dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="12" cy="12" r="1"/>',
   timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
   folder:'<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
   pen:'<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>',
   trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
   flag:'<path d="M5 21V4M5 5h12l-2 4 2 4H5"/>',
   stack:'<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M7 6h10M9 3h6"/>',
   cycle:'<path d="M20 11a8 8 0 0 0-14-4M4 4v4h4M4 13a8 8 0 0 0 14 4M20 20v-4h-4"/>',
   pause:'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
   play:'<path d="M7 4.5v15l12-7.5z"/>',
   head:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
   puzzle:'<path d="M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4H4a2 2 0 1 1 0-4h2V6h4z"/>',
   trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M10 17h4"/>',
   brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/>',
   home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
   laptop:'<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 19h18"/>',
   pulse:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M7 12h3l1.5-3 2 5 1.5-2h2"/>',
   globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
   ball:'<circle cx="12" cy="12" r="9"/><path d="m12 8 3.5 2.5-1.3 4h-4.4l-1.3-4zM12 3v5M20 10l-4.5.5M17 19l-2.8-4.5M7 19l2.8-4.5M4 10l4.5.5"/>',
   cols:'<path d="M3 9 12 4l9 5zM5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
   flask:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9"/>',
   spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
   news:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
   plane:'<path d="M3 13l18-8-6 15-3-6z"/><path d="M12 14l9-9"/>',
   cap:'<path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/>',
   flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2 0-3-1-5 1-8z"/>',
   bars:'<path d="M5 20V11M12 20V4M19 20v-6"/>',
   book:'<path d="M4 5.5C6 4.5 9 4.5 12 6c3-1.500 6-1.500 8-.5V19c-2-1-5-1-8 .5-3-1.500-6-1.500-8-.5z"/><path d="M12 6v13.500"/>',
   target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
   search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
   sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
   up:'<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
   moon:'<path d="M20 14.5A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/>',
   alert:'<path d="M12 4 2.500 20h19z"/><path d="M12 10v4.500M12 17.500v.1"/>'
  };
  var M={'📷':'cam','💡':'bulb','📝':'note','⚙':'gear','⭐':'star','🔊':'spk','🎲':'dice','⏱':'timer','📁':'folder','✏':'pen','✍':'pen','🗑':'trash','🚩':'flag','🗂':'stack','♻':'cycle','⏸':'pause','▶':'play','🎧':'head','🧩':'puzzle','🏆':'trophy','💼':'brief','🏠':'home','💻':'laptop','🩺':'pulse','🌍':'globe','⚽':'ball','🏛':'cols','🔬':'flask','🎭':'spark','🔮':'spark','📰':'news','✈':'plane','🎓':'cap','🔥':'flame','📊':'bars','📖':'book','🎯':'target','🔎':'search','🎚':'sliders','📤':'up','😴':'moon','🔁':'cycle','🐢':'timer','⚠':'alert','🎉':''};
  var RE=/(?:[\u{1F300}-\u{1FAFF}⚙⭐⏱⏸✨⚽✈✏✍♻⚠]️?|▶️)/gu;
  var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,OPTION:1,TITLE:1,SELECT:1,NOSCRIPT:1};
  function ico(k){return '<svg class="dti" viewBox="0 0 24 24" aria-hidden="true">'+P[k]+'</svg>';}
  window.__dtIco=function(k){return P[k]?ico(k):'';};
  function key(e){var c=e.replace(/️/g,'');return M.hasOwnProperty(c)?M[c]:(c==='✨'?'spark':'');}
  function fix(t){
    var s=t.nodeValue;if(!s||!RE.test(s)){RE.lastIndex=0;return;}RE.lastIndex=0;
    var p=t.parentNode;if(!p||SKIP[p.nodeName]||(p.closest&&p.closest('[contenteditable="true"]')))return;
    var h=s.replace(/[<&>]/g,function(c){return c==='<'?'&lt;':c==='>'?'&gt;':'&amp;';});
    h=h.replace(RE,function(e){var k=key(e);return k&&P[k]?ico(k):'';});
    h=h.replace(/^\s+(?=<svg)/,'');
    var sp=document.createElement('span');sp.className='dti-w';sp.style.display='contents';sp.innerHTML=h;
    p.replaceChild(sp,t);
  }
  function scan(n){
    if(n.nodeType===3){fix(n);return;}
    if(n.nodeType!==1||SKIP[n.nodeName])return;
    var w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),a=[],x;
    while((x=w.nextNode()))a.push(x);
    a.forEach(fix);
  }
  var st=document.createElement('style');
  st.textContent='.dti{width:1.1em;height:1.1em;vertical-align:-.2em;fill:none!important;stroke:currentColor!important;stroke-width:1.9!important;stroke-linecap:round;stroke-linejoin:round;margin-right:.35em;flex:none}.dti-w>.dti:last-child{margin-right:0}.dti:only-child{margin-right:0}';
  document.head.appendChild(st);
  new MutationObserver(function(ms){
    ms.forEach(function(m){
      if(m.type==='characterData')fix(m.target);
      else m.addedNodes.forEach(scan);
    });
  }).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  if(document.body)scan(document.body);else document.addEventListener('DOMContentLoaded',function(){scan(document.body);});
})();
