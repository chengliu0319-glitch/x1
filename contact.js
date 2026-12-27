/* 隨時找得到何文正:右下角的「聯絡我」(文字都靠左,放右邊比較不會擋到),和每一顆「跟我聯絡」,按下去都打開同一個小視窗,不再跳去首頁。
   電話、LINE、WhatsApp、Instagram 按了就直接開。「用說的、用勾的」到 need.html(只有中文)。號碼和帳號都在 tools/line.js。 */
(function(){
  var me=document.currentScript.src,P=location.pathname,page=P.split('/').pop().replace('.html',''),IS_NEED=page==='need';
  var W={'zh-TW':['聯絡我','想怎麼找我？','我會讀清楚留言後回覆你','用說的','用勾的','直接找我','打電話','關閉'],
   'zh-CN':['联络我','想怎么找我？','我会读清楚留言后回复你','用说的','用勾的','直接找我','打电话','关闭'],
   en:['Contact me','How would you like to reach me?','','','','','Call','Close'],
   ja:['連絡する','どの方法で連絡しますか？','','','','','電話','閉じる'],
   ko:['연락하기','어떻게 연락하시겠어요?','','','','','전화','닫기'],
   vi:['Liên hệ tôi','Bạn muốn liên hệ bằng cách nào?','','','','','Gọi điện','Đóng'],
   fil:['Kontakin ako','Paano ninyo ako gustong kontakin?','','','','','Tumawag','Isara'],
   'zh-HK':['聯絡我','想點樣搵我？','我會睇清楚留言再回覆你','用講嘅','用剔嘅','直接搵我','打電話','關閉']};
  var TOPIC={sell:'sell',value:'sell',rebuy:'sell',buy:'buy',compare:'buy',transfer:'fam',inherit:'fam',gift:'fam',selfinherit:'fam',estate:'fam',land:'land',reserve:'land',factory:'land',farmhouse:'land','house-to-kids':'fam','sell-net':'sell',farmland:'land','overseas-exit':'buy'};
  var css=document.createElement('style');css.textContent='.cm-fab{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:900;display:flex;align-items:center;gap:8px;min-height:48px;padding:4px 16px 4px 5px;border:0;border-radius:30px;background:#14233a;color:#fff;font:700 16px/1.2 "Noto Sans TC",sans-serif;box-shadow:0 4px 16px rgba(20,35,58,.35);cursor:pointer}.cm-fab img{width:40px;height:40px;border-radius:50%;background:#f1ebdf}body.cm-pad{padding-bottom:80px}.cm-home .back-to-top{bottom:calc(76px + env(safe-area-inset-bottom,0px))!important}'
   +'.cm{width:min(420px,calc(100vw - 28px));max-height:calc(100dvh - 28px);overflow:auto;margin:auto;padding:20px;border:0;border-radius:12px;background:#fffdf9;color:#2a221c;font:17px/1.6 "Noto Sans TC",sans-serif;box-shadow:0 12px 48px rgba(0,0,0,.35)}.cm::backdrop{background:rgba(20,28,40,.6)}'
   +'.cm h2{margin:0 0 14px;padding:0;border:0;font:700 22px/1.4 "Noto Serif TC",serif;color:#2a221c}.cm h2::before{content:none}.cm p{margin:0 0 8px;font-size:16px;color:#5d5046}.cm div{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:18px}'
   +'.cm a,.cm button{display:flex;align-items:center;justify-content:center;min-height:56px;padding:6px 10px;border:1px solid #14233a;border-radius:8px;background:#fffdf9;color:#14233a;font:700 18px/1.3 "Noto Sans TC",sans-serif;text-align:center;text-decoration:none;cursor:pointer}.cm .on{background:#14233a;color:#fff}.cm .full{grid-column:1/-1}.cm button{width:100%;min-height:48px;border-color:transparent;font-weight:500;font-size:16px;color:#5d5046}'
   +'.cm a:focus-visible,.cm button:focus-visible,.cm-fab:focus-visible{outline:3px solid #b98b3a;outline-offset:2px}@media print{.cm-fab{display:none}}'
   /* 試算頁手機底部的結果列:跟「聯絡我」排成同一排,名稱在上、金額在下 */
   +'@media(max-width:1023px){.cm-pad .mini{right:calc(var(--cm-w,118px) + 22px);bottom:calc(14px + env(safe-area-inset-bottom,0px));flex-direction:column;align-items:flex-start;justify-content:center;gap:0;padding:6px 14px;font-size:13px}.cm-pad .mini b{font-size:19px;line-height:1.25}}'
   /* 手機:直的小方塊,少蓋住一點字 */
   +'@media(max-width:699px){.cm-fab{right:0;flex-direction:column;justify-content:center;gap:5px;width:42px;padding:6px 3px 9px;border-radius:12px 0 0 12px;font-size:15px;line-height:1.1}.cm-fab span{writing-mode:vertical-rl;letter-spacing:.08em}.cm-fab.cm-slim{width:20px;padding:12px 0;border-radius:8px 0 0 8px;font-size:14px}.cm-slim img{display:none}.cm-fab img{width:34px;height:34px}.cm-pad .mini{right:calc(var(--cm-w,60px) + 16px);min-height:66px;bottom:calc(16px + env(safe-area-inset-bottom,0px))}}';
  document.head.appendChild(css);
  function txt(){return W[document.documentElement.lang]||W['zh-TW'];}
  /* 他正在看哪一頁的哪一段,一起帶過去 */
  function where(){var h='',a=document.querySelectorAll('main section h2');for(var i=0;i<a.length;i++)if(a[i].getBoundingClientRect().top<innerHeight*.6)h=a[i].textContent.trim();return document.title.split(/[|｜]/)[0].trim()+(h?'，看到「'+h+'」':'');}
  var d;
  function link(box,t,href,cls,out){var a=document.createElement('a');a.textContent=t;a.href=href;if(cls)a.className=cls;if(out){a.target='_blank';a.rel='noopener';}box.appendChild(a);return a;}
  window.contactMe=function(){
    var w=txt(),from=where();if(d)d.remove();d=document.createElement('dialog');d.className='cm';d.setAttribute('aria-label',w[1]);
    var h=document.createElement('h2');h.textContent=w[1];d.appendChild(h);
    if(w[2]&&!IS_NEED){
      var q=/\/(global|news)\//.test(P)&&!/^(index|compare|tax|faq|guide|)$/.test(page)?'&c='+page:TOPIC[page]?'&t='+TOPIC[page]:'',p=document.createElement('p'),b=document.createElement('div');
      p.textContent=w[2];d.appendChild(p);
      [['say',w[3]],['tick',w[4]]].forEach(function(x){link(b,x[1],new URL('need.html?m='+x[0]+q,me).href,'on').addEventListener('click',function(){try{sessionStorage.setItem('need:from',from);}catch(e){}});});
      d.appendChild(b);var p2=document.createElement('p');p2.textContent=w[5];d.appendChild(p2);
    }
    var g=document.createElement('div');link(g,w[6]+' 0970-850-319','tel:+886970850319','full');link(g,'LINE',LINE_ADD,'',1);if(WHATSAPP)link(g,'WhatsApp',waUrl(''),'',1);link(g,'Instagram',IG_URL,WHATSAPP?'full':'',1);d.appendChild(g);
    var x=document.createElement('button');x.type='button';x.textContent=w[7];x.onclick=function(){d.close();};d.appendChild(x);
    d.addEventListener('click',function(e){if(e.target===d)d.close();});
    document.body.appendChild(d);d.showModal();
  };
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href$="#contact"]');
    if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();e.stopPropagation();contactMe();
  },true);
  /* 每一頁都要有,不設例外;scripts/contact-check.mjs 會檢查有沒有頁面漏載入 */
  function fab(){
    var b=document.createElement('button'),i=document.createElement('img'),s=document.createElement('span');b.type='button';b.className='cm-fab';i.src=new URL('images/portrait-small.jpg',me).href;i.alt='';i.width=i.height=40;
    b.appendChild(i);b.appendChild(s);b.onclick=function(){contactMe();};document.body.appendChild(b);document.body.classList.add('cm-pad');if(document.getElementById('backToTop'))document.body.classList.add('cm-home');
    var W=0,H=0;function t(){s.textContent=txt()[0];b.classList.remove('cm-slim');W=b.offsetWidth;H=b.offsetHeight;document.body.style.setProperty('--cm-w',W+'px');soon();}
    /* 手機:滑動時縮成窄條;停下來,底下沒有字或輸入格才放寬,所以不會蓋到內文 */
    var tm=0,phone=matchMedia('(max-width:699px)');
    function covers(){
      var x0=innerWidth-W,y1=b.getBoundingClientRect().bottom,y0=y1-H,seen=[],hit=function(q){return q.width&&q.right>x0+1&&q.left<innerWidth&&q.bottom>y0&&q.top<y1;};
      for(var y=y0+2;y<y1;y+=10)for(var x=x0+3;x<innerWidth;x+=9)document.elementsFromPoint(x,y).forEach(function(e){if(!b.contains(e)&&seen.indexOf(e)<0)seen.push(e);});
      return seen.some(function(e){
        if(/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(e.tagName)||e.classList.contains('btn'))return hit(e.getBoundingClientRect());
        return [].some.call(e.childNodes,function(n){if(n.nodeType!==3||!n.data.trim())return false;var r=document.createRange();r.selectNodeContents(n);return [].some.call(r.getClientRects(),hit);});
      });
    }
    function rest(){tm=0;b.classList.toggle('cm-slim',phone.matches&&covers());}
    function soon(){clearTimeout(tm);tm=setTimeout(rest,260);}
    addEventListener('scroll',function(){if(phone.matches)b.classList.add('cm-slim');soon();},{passive:true});document.addEventListener('click',soon);setTimeout(rest,0);
    t();addEventListener('load',t);addEventListener('resize',t);new MutationObserver(t).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  }
  function start(){fab();if(location.hash==='#contact')contactMe();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
/* 每頁最下面的「有空再慢慢看」。從這裡載入,因為要放的頁面都有這支程式;需求頁正在填表,不放 */
(function(){if(/\/need(\.html)?$/.test(location.pathname))return;var s=document.createElement('script');s.src=new URL('read/more.js?v=2',document.currentScript.src).href;document.body.appendChild(s);})();
