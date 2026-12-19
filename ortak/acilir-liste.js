/* dt-select: yerel (Android) açılır liste yerine uygulama temasında, dışarı dokununca kapanan özel liste */
(function(){
  if(window.__dtSel)return;window.__dtSel=1;
  var st=document.createElement('style');
  st.textContent='#dt-dd{position:fixed;z-index:2147483000;background:#fff;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 18px 44px -14px rgba(15,23,42,.30),0 2px 8px rgba(15,23,42,.06);padding:6px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;box-sizing:border-box;font-family:inherit}'
  +'#dt-dd .o{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:0;background:transparent;color:#1e293b;font-family:inherit;font-size:13.5px;line-height:1.3;font-weight:600;padding:10px 12px;border-radius:11px;cursor:pointer;min-height:42px;-webkit-tap-highlight-color:transparent;outline:none}'
  +'#dt-dd .o:active,#dt-dd .o:focus-visible{background:#eef2ff}#dt-dd .o.sel{background:#eef2ff;color:#4338ca;font-weight:800}#dt-dd .o[disabled]{opacity:.4;cursor:default}'
  +'#dt-dd .o .t{flex:1;min-width:0}#dt-dd .o .ck{flex:none;width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}'
  +'#dt-dd .g{padding:8px 12px 4px;font-size:10.5px;line-height:1.2;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#64748b}'
  +'html.dt-dark #dt-dd{background:#1c2030;border-color:#2c3348;box-shadow:0 18px 44px -14px rgba(0,0,0,.6)}html.dt-dark #dt-dd .o{color:#e2e8f0}html.dt-dark #dt-dd .o:active,html.dt-dark #dt-dd .o:focus-visible{background:rgba(99,102,241,.2)}html.dt-dark #dt-dd .o.sel{background:rgba(99,102,241,.22);color:#c7d2fe}html.dt-dark #dt-dd .g{color:#94a3b8}';
  (document.head||document.documentElement).appendChild(st);
  var dd=null,cur=null;
  function ok(t){return t&&t.tagName==='SELECT'&&!t.multiple&&!(t.size>1)&&!t.disabled&&!t.hasAttribute('data-native');}
  function close(){if(dd){try{dd.remove();}catch(e){}dd=null;}if(cur){try{cur.removeAttribute('aria-expanded');}catch(e){}}cur=null;}
  function choose(sel,opt){try{sel.selectedIndex=opt.index;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));}catch(e){}close();}
  function item(sel,opt){
    var b=document.createElement('button');b.type='button';b.className='o'+(opt.selected?' sel':'');b.setAttribute('role','option');
    var s=document.createElement('span');s.className='t';s.textContent=opt.textContent;b.appendChild(s);
    if(opt.selected){b.insertAdjacentHTML('beforeend','<svg class="ck" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>');}
    if(opt.disabled)b.disabled=true;else b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();choose(sel,opt);});
    return b;
  }
  function open(sel){
    close();cur=sel;
    dd=document.createElement('div');dd.id='dt-dd';dd.className='dt-nofit';dd.setAttribute('role','listbox');
    var k=sel.children,i,j;
    for(i=0;i<k.length;i++){
      if(k[i].tagName==='OPTGROUP'){var g=document.createElement('div');g.className='g';g.textContent=k[i].label||'';dd.appendChild(g);for(j=0;j<k[i].children.length;j++){if(k[i].children[j].tagName==='OPTION')dd.appendChild(item(sel,k[i].children[j]));}}
      else if(k[i].tagName==='OPTION')dd.appendChild(item(sel,k[i]));
    }
    document.body.appendChild(dd);
    var r=sel.getBoundingClientRect(),vw=window.innerWidth,vh=window.innerHeight;
    var w=Math.min(Math.max(r.width,170),vw-16),left=Math.min(Math.max(8,r.left),vw-w-8);
    dd.style.width=w+'px';dd.style.left=left+'px';
    var h=dd.scrollHeight+2,below=vh-r.bottom-12,above=r.top-12,top,mh;
    if(below>=Math.min(h,240)||below>=above){top=r.bottom+6;mh=Math.min(h,below-6,420);}else{mh=Math.min(h,above-6,420);top=r.top-6-mh;}
    mh=Math.max(mh,96);dd.style.top=Math.max(8,top)+'px';dd.style.maxHeight=mh+'px';
    var s=dd.querySelector('.sel');if(s){dd.scrollTop=Math.max(0,s.offsetTop-dd.clientHeight/2+s.offsetHeight/2);}
    try{if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches))dd.animate([{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:130,easing:'ease-out'});}catch(e){}
    sel.setAttribute('aria-expanded','true');
  }
  document.addEventListener('mousedown',function(e){if(ok(e.target))e.preventDefault();},true);
  document.addEventListener('click',function(e){var t=e.target;if(!ok(t))return;e.preventDefault();if(dd&&cur===t)close();else open(t);},true);
  document.addEventListener('pointerdown',function(e){if(dd&&!dd.contains(e.target)&&e.target!==cur)close();},true);
  document.addEventListener('keydown',function(e){
    var t=e.target;
    if(dd){
      if(e.key==='Escape'){e.preventDefault();var c=cur;close();try{c.focus();}catch(x){}return;}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var L=[].slice.call(dd.querySelectorAll('.o:not([disabled])')),i=L.indexOf(document.activeElement);i=e.key==='ArrowDown'?Math.min(L.length-1,i+1):Math.max(0,i<0?L.length-1:i-1);if(L[i])L[i].focus({preventScroll:false});return;}
      if(e.key==='Tab'){close();return;}
    }else if(ok(t)&&(e.key==='Enter'||e.key===' '||e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();open(t);var f=dd&&(dd.querySelector('.sel')||dd.querySelector('.o'));if(f)f.focus();}
  },true);
  window.addEventListener('scroll',function(e){if(dd&&!dd.contains(e.target))close();},true);
  window.addEventListener('resize',close);window.addEventListener('blur',close);
  document.addEventListener('visibilitychange',function(){if(document.hidden)close();});
})();
