/* 全站動畫,配合 motion.css。自己寫的,沒有用套件。放在 <head>,一載入就先標記 .mo,沒有這支程式時所有內容照常看得到。 */
(function(){
  var root=document.documentElement,me=document.currentScript.src,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(window.IntersectionObserver)root.classList.add('mo');
  var fl=document.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Cardo&display=swap';document.head.appendChild(fl);
  function el(t,c,p){var e=document.createElement(t);if(c)e.className=c;if(p)p.appendChild(e);return e;}
  function $(s){return Array.prototype.slice.call(document.querySelectorAll(s));}

  /* 首屏:3 秒換一張,淡入 1 秒,五種移動隨機挑 */
  function slides(){
    var box=document.querySelector('.hs');if(!box)return;
    var s=box.children,d=document.querySelectorAll('.hs-dots i'),n=0;
    function show(k){for(var i=0;i<s.length;i++){s[i].classList.toggle('on',i===k);if(d[i])d[i].classList.toggle('on',i===k);}
      var base='s'+(k+1);s[k].className=base;void s[k].offsetWidth;s[k].className=base+' on m'+(1+Math.floor(Math.random()*5));n=k;}
    show(0);if(!calm)setInterval(function(){if(!document.hidden)show((n+1)%s.length);},4000);
  }

  /* 往下滑的淡入。首頁每次滑到都會再動一次;子頁動一次就好,看長文、查稅率時不會一直閃 */
  var HOME='.section-title,.section-subtitle,.paths>*,.list-title,.next-steps li,.also li,.ask-more,.arch,.about-text,.iv,.team-box,.faq-item,.sec-text,.more,.ct-q,.contact-card,.pc,.deco,.footer-privacy',
      SUB='main h2,.key,.zone,.list>li,.five>li,.card,.tcard,.rcard,.qa,.nitem,.tbl,.me,.lk,.lw,.map,.toc,.nnum>div,.fbox,.rt,.mr-a,.lawavoid,.lawstage,.note-box,.pc,.step,.sop>li';
  function reveal(){
    if(!root.classList.contains('mo'))return;
    var home=!!document.getElementById('hero'),list=$(home?HOME:SUB).filter(function(e){return !e.closest('.pn,dialog')&&!(e.parentElement&&e.parentElement.closest('[data-mo]'));});
    var io=new IntersectionObserver(function(es){es.forEach(function(x){
      var t=x.target;
      if(x.isIntersecting){if(home)t.classList.add('mo-in');else for(var i=list.indexOf(t);i>=0&&!(list[i].classList.contains('mo-in')&&list[i]!==t&&list[i].moUp);i--){if(list[i].parentElement.closest('details:not([open])')&&list[i]!==t)continue;list[i].classList.add('mo-in');list[i].moUp=1;io.unobserve(list[i]);}}
      else if(home&&t.classList.contains('mo-in')&&x.boundingClientRect.width){t.dataset.mo=x.boundingClientRect.top<0?'down':'up';t.classList.remove('mo-in');}
    });},{threshold:0});
    list.forEach(function(e){
      var sib=e.parentElement?Array.prototype.indexOf.call(e.parentElement.children,e):0;
      if(/^(LI|A|DIV)$/.test(e.tagName)&&e.parentElement&&e.parentElement.children.length>1)e.style.setProperty('--mo-d',(sib%3)*.12+'s');
      e.dataset.mo='up';
    });
    requestAnimationFrame(function(){list.forEach(function(e){io.observe(e);});});
    /* 按目錄跳過去、或用搜尋找字的時候,不要停在空白 */
    addEventListener('hashchange',function(){list.forEach(function(e){var r=e.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)e.classList.add('mo-in');});});
  }

  /* 目錄搬到左邊的滑出面板。開關還是原本那顆 <details>,其他程式照舊 */
  function panel(){
    var nav=document.getElementById('siteNav'),menu=nav&&nav.querySelector('.nav-menu');if(!menu)return;
    var sum=nav.querySelector('summary'),bars=document.createElement('span');bars.className='bars';bars.setAttribute('aria-hidden','true');bars.innerHTML='<i></i><i></i><i></i>';sum.insertBefore(bars,sum.firstChild);
    var bg=el('div','pn-bg',document.body),p=el('div','pn',document.body),nm=el('p','pn-name',p),x=el('button','pn-x',p);
    nm.textContent='何文正';x.type='button';x.setAttribute('aria-label','✕');p.appendChild(menu);
    function shut(){nav.removeAttribute('open');}
    bg.onclick=shut;x.onclick=function(){shut();sum.focus();};
    addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.open){shut();sum.focus();}});
    nav.addEventListener('toggle',function(){root.classList.toggle('pn-on',nav.open);if(nav.open)x.focus({preventScroll:true});});
  }

  /* 跑馬燈:第二組是為了接得起來,讀報軟體和鍵盤只會碰到第一組 */
  function cards(){
    $('.pc-in').forEach(function(b){
      Array.prototype.slice.call(b.children).forEach(function(a){var c=a.cloneNode(true);c.setAttribute('aria-hidden','true');c.tabIndex=-1;b.appendChild(c);});
      var w=b.parentElement;w.addEventListener('touchstart',function(){w.classList.add('hold');},{passive:true});
      ['touchend','touchcancel'].forEach(function(k){w.addEventListener(k,function(){setTimeout(function(){w.classList.remove('hold');},1200);},{passive:true});});
    });
  }

  function foot(){
    var f=document.querySelector('main>footer,.page>footer,body>footer');if(!f){var m=document.querySelector('.page')||document.querySelector('main');if(!m)return;f=el('div','mo-foot',m);}
    root.classList.add('mo-ft');f.classList.add('mo-foot');f.classList.remove('fade-in');el('span','mo-rule',f).setAttribute('aria-hidden','true');el('span','mo-sky',f).setAttribute('aria-hidden','true');
  }

  var ICON={tel:'<path d="M6 3h4l2 5-2.5 1.8a12 12 0 0 0 4.7 4.7L16 12l5 2v4a2 2 0 0 1-2.2 2A16 16 0 0 1 4 5.200A2 2 0 0 1 6 3Z"/>',line:'<path d="M12 4c5 0 9 3 9 6.800 0 3.500-4 6.500-9 9.700v-3c-5 0-9-2.700-9-6.700S7 4 12 4Z"/>',wa:'<path d="M4 20l1.300-4A8 8 0 1 1 8.200 19Z"/><path d="M9 9.500c.5 2.500 2.800 4.800 5.500 5.200"/>',ig:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.600"/><path d="M16.800 7.200h.01"/>'};
  function side(){
    var s=el('div','sidebtns',document.body),t=el('button','pgtop',document.body);
    [['tel','0970-850-319','tel:+886970850319','#14233a'],['line','LINE',window.LINE_ADD||'https://line.me/ti/p/~cheng850319','#1a9c3c'],['wa','WhatsApp','https://wa.me/886970850319','#1c8c6e'],['ig','Instagram',window.IG_URL||'https://www.instagram.com/estate16888','#a93e7f']].forEach(function(k){
      var a=el('a','',s);a.href=k[2];a.style.background=k[3];a.setAttribute('aria-label',k[1]);a.title=k[1];if(k[0]!=='tel'){a.target='_blank';a.rel='noopener';}
      a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[k[0]]+'</svg>';});
    t.type='button';t.textContent='PAGE TOP';
    /* 回頂端:1.5 秒,慢快慢 */
    t.onclick=function(){if(calm)return scrollTo(0,0);var y=scrollY,t0=performance.now(),b=root.style.scrollBehavior;root.style.scrollBehavior='auto';
      (function go(n){var k=Math.min(1,(n-t0)/1500),e=k<=0?0:k>=1?1:k<.5?Math.pow(2,20*k-10)/2:(2-Math.pow(2,-20*k+10))/2;scrollTo(0,y*(1-e));if(k<1)requestAnimationFrame(go);else root.style.scrollBehavior=b;})(t0);};
    function on(){root.classList.toggle('mo-down',scrollY>200);}addEventListener('scroll',on,{passive:true});on();
  }

  function start(){
    $('.path,.next-steps a,.card,.tcard,.rcard,.nday .nitem,.also a').forEach(function(e){if(getComputedStyle(e,'::after').content==='none')e.classList.add('mo-line');});
    slides();cards();foot();panel();side();reveal();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
