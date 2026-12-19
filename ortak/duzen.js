/* dt-fit: kısa seçenek düğmelerini eşit genişlikli ızgaraya, uzun öneri etiketlerini 2 sütuna dizer */
(function(){
  function ok(el){
    if(el.dataset.dtfit)return;
    var k=el.children;if(k.length<2||k.length>12)return;
    var cs=getComputedStyle(el);if(cs.display!=='flex'&&cs.display!=='block'&&cs.display!=='inline-flex')return;
    var maxL=0,i;
    for(i=0;i<k.length;i++){
      var c=k[i];if(c.tagName!=='BUTTON'||c.offsetParent===null)return;
      if(c.querySelector('button,input,select,textarea'))return;
      maxL=Math.max(maxL,(c.textContent||'').trim().length);
    }
    var cl=(el.className||'')+'';
    if(/tab|seg|nav|bar|menu|toggle|dlg-sc|chipgrid|kc-grid|kc-lvrow/i.test(cl))return;
    if(el.closest('.module-tabs,.hoeren-mode-tabs,.hoeren-nav-wrap,nav,[role="tablist"],header,.dt-nofit'))return;
    var n=k.length,cols;
    if(maxL<=14&&n<=6)cols=n;
    else if(maxL>14&&n>=3&&maxL<=70)cols=2;
    else return;
    el.dataset.dtfit=String(cols);
    el.style.display='grid';el.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';el.style.gap='8px';
    for(i=0;i<k.length;i++){var s=k[i].style;s.width='auto';s.minWidth='0';s.textAlign='center';s.justifyContent='center';if(cols===2){s.whiteSpace='normal';}}
    if(cols===2&&n%2===1){/* tek kalan son düğme sola yaslı kalmasın */}
  }
  var t;
  function run(){clearTimeout(t);t=setTimeout(function(){
    document.querySelectorAll('div,span,section').forEach(function(e){if(e.firstElementChild&&e.firstElementChild.tagName==='BUTTON')ok(e);});
  },60);}
  function sync(n){if(n.nodeType!==1)return;try{if(n.firstElementChild&&n.firstElementChild.tagName==='BUTTON')ok(n);var a=n.querySelectorAll('div,span,section');for(var i=0;i<a.length;i++){if(a[i].firstElementChild&&a[i].firstElementChild.tagName==='BUTTON')ok(a[i]);}}catch(e){}}
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var ad=ms[i].addedNodes;for(var j=0;j<ad.length;j++)sync(ad[j]);}run();}).observe(document.documentElement,{childList:true,subtree:true});
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.target&&m.target.nodeType===1&&/hidden|display|active|show|open/i.test(String(m.oldValue||'')+m.attributeName))sync(m.target);}}).observe(document.documentElement,{attributes:true,attributeOldValue:true,attributeFilter:['class','style','hidden'],subtree:true});
  run();
})();
