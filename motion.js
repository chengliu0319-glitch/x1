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
      if(x.isIntersecting){if(home)t.classList.add('mo-in');else for(var i=list.indexOf(t);i>=0&&!(list[i].classList.contains('mo-in')&&list[i]!==t&&list[i].moUp);i--){if(list[i].closest('details:not([open]) *')&&list[i]!==t)continue;list[i].classList.add('mo-in');list[i].moUp=1;io.unobserve(list[i]);}}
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

  /* 目錄:從右邊滑進來,後面變暗變模糊;點下去那一格變酒紅,選單滑走,再換頁(2027-01-03)。
     子頁原本沒有目錄,這裡幫它加一顆。項目的名稱八種語言都寫在 NAV,順序照「en、ja、ko、zh-CN、vi、fil、zh-HK」 */
  var BASE=new URL('.',me).href,IDX=['zh-TW','en','ja','ko','zh-CN','vi','fil','zh-HK'],
      NAV=[['','回首頁','Home','ホーム','홈','回首页','Trang chủ','Home','返首頁'],
        ['global/','國外買房','Buying abroad','海外で家を買う','해외 부동산','国外买房','Mua nhà nước ngoài','Bumili sa abroad','海外買樓'],
        ['tools/value.html','查附近賣多少錢','Nearby sale prices','近くの成約価格','근처 거래 가격','查附近卖多少钱','Giá bán quanh đó','Bentahan sa paligid','查附近賣幾多錢'],
        ['tools/','算稅費','Tax calculators','税金の計算','세금 계산','算税费','Tính thuế, phí','Kuwenta ng tax','計稅費'],
        ['estate.html','遺產規劃','Estate planning','相続の準備','상속 준비','遗产规划','Thừa kế','Pamana','遺產規劃'],
        ['read/','慢慢看','Read more','じっくり読む','천천히 읽기','慢慢看','Đọc từ từ','Basahin','慢慢睇'],
        ['news/','最新新聞','Latest news','最新ニュース','최신 소식','最新新闻','Tin mới','Balita','最新新聞'],
        ['#about','關於我','About me','プロフィール','소개','关于我','Về tôi','Tungkol sa akin','關於我'],
        ['#contact','聯絡我','Contact me','お問い合わせ','연락하기','联系我','Liên hệ tôi','Kontakin ako','聯絡我']],
      WORD=['目錄','Menu','目次','목차','目录','Mục lục','Menu','目錄'],SHUT=['關閉','CLOSE','閉じる','닫기','关闭','ĐÓNG','ISARA','關閉'];
  function lg(){return Math.max(0,IDX.indexOf(root.lang));}
  function panel(){
    var nav=document.getElementById('siteNav'),menu=nav&&nav.querySelector('.nav-menu'),home=!!menu,top=document.querySelector('header.top'),word;
    if(!home){
      if(!top)return;
      nav=document.createElement('details');nav.className='site-nav';nav.id='siteNav';nav.setAttribute('data-no-i18n','');
      el('summary','',nav);menu=el('nav','nav-menu',nav);top.insertBefore(nav,top.firstChild);
      /* 小手機放不下時,先收名字的字距,還是不夠才把「← 回首頁」縮成箭頭 */
      var fit=function(){top.classList.remove('t1','t2');var w=innerWidth-8,over=function(){var l=top.lastElementChild;return l.getBoundingClientRect().right>w||top.scrollWidth>top.clientWidth+1;};
        if(over()){top.classList.add('t1');if(over())top.classList.add('t2');}};
      var late=function(){setTimeout(fit,60);};late();addEventListener('load',late);addEventListener('resize',late);if(document.fonts)document.fonts.ready.then(late);new MutationObserver(late).observe(top,{childList:true,subtree:true,characterData:true});
    }
    var sum=nav.querySelector('summary'),bars=document.createElement('span'),mine=[];bars.className='bars';bars.setAttribute('aria-hidden','true');bars.innerHTML='<i></i><i></i><i></i>';sum.insertBefore(bars,sum.firstChild);
    /* 首頁原本的五格都留著,其他頁的入口接在第一格後面 */
    var after=home?menu.children[1]:null;
    NAV.forEach(function(n){
      if(home&&(!n[0]||n[0].charAt(0)==='#'))return;
      var a=document.createElement('a');a.href=BASE+n[0];a.setAttribute('data-no-i18n','');menu.insertBefore(a,after);mine.push([a,n]);
      if(a.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,'')&&!a.hash&&!home)a.setAttribute('aria-current','page');
    });
    var bg=el('div','pn-bg',document.body),p=el('div','pn',document.body),pic=el('img','pn-mk',p),x=el('button','pn-x',p),xt=el('span','',x);
    p.setAttribute('data-no-i18n','');pic.src=BASE+'images/art/mark-swallow.svg';pic.alt='';pic.width=pic.height=400;x.type='button';p.appendChild(menu);
    Array.prototype.forEach.call(menu.children,function(a,i){a.style.setProperty('--i',i);});
    function names(){var k=lg();mine.forEach(function(m){m[0].textContent=m[1][k+1];});xt.textContent=SHUT[k];if(!home){sum.setAttribute('aria-label',WORD[k]);menu.setAttribute('aria-label',WORD[k]);}}
    names();new MutationObserver(names).observe(root,{attributes:true,attributeFilter:['lang']});
    function shut(){nav.removeAttribute('open');}
    bg.onclick=shut;x.onclick=function(){shut();sum.focus();};
    addEventListener('keydown',function(e){if(!nav.open)return;if(e.key==='Escape'){shut();sum.focus();}
      if(e.key==='Tab'){var f=[x].concat(Array.prototype.slice.call(menu.querySelectorAll('a'))),l=f.length-1;if(e.shiftKey&&document.activeElement===x){e.preventDefault();f[l].focus();}else if(!e.shiftKey&&document.activeElement===f[l]){e.preventDefault();x.focus();}}});
    nav.addEventListener('toggle',function(){root.classList.toggle('pn-on',nav.open);if(nav.open)x.focus({preventScroll:true});});
    /* 掛在 window 的最前面:contact.js 會先攔下「聯絡我」,要在它打開小視窗前把選單收起來 */
    addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('.pn .nav-menu a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
      a.classList.add('hit');setTimeout(function(){a.classList.remove('hit');},1200);shut();
    },true);
  }

  /* 換頁:點站內連結,畫面先收成一片素色再過去,新頁的標題和內文由淡到濃浮上來(在 motion.css)。
     只延後 0.2 秒(目錄 0.38 秒);新分頁、下載、同一頁的錨點都照瀏覽器原本的做法 */
  function leave(){
    if(calm)return;
    document.addEventListener('click',function(e){
      if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
      var u;try{u=new URL(a.href);}catch(x){return;}
      if(u.origin!==location.origin||u.href.indexOf(BASE)!==0||/\/match\//.test(u.pathname)||u.pathname.search(/(\/|\.html)$/)<0)return;
      if(u.pathname===location.pathname&&u.search===location.search&&(u.hash||u.href===location.href))return;
      var inMenu=!!a.closest('.pn');e.preventDefault();root.classList.add(inMenu?'pg-menu':'pg-out');
      setTimeout(function(){location.href=u.href;},inMenu?380:200);
      setTimeout(back,4000);
    });
    /* 按上一頁回來時,畫面要是亮的 */
    function back(){root.classList.remove('pg-out','pg-menu');}
    addEventListener('pageshow',back);addEventListener('pagehide',function(e){if(e.persisted)back();});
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
    slides();cards();foot();panel();leave();side();reveal();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
