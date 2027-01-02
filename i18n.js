/* 每一頁的語言選單和翻譯(2027-01-02)
   - 網頁本身只寫繁體中文。翻譯放在 i18n/(語言)/(同一個路徑).json,內容是「中文句子:譯文」。
   - 中文句子改了、還沒補翻譯,那一句會先顯示中文,不會出錯。補翻譯:python3 scripts/i18n.py missing
   - 試算、新聞、首頁、遺產規劃頁本來就有自己的選單,這支程式只跟著它翻剩下的句子。
   - 放在 <head>,先等翻譯讀完再顯示,才不會閃一下中文。 */
(function(){
  'use strict';
  var root=document.documentElement,me=document.currentScript,BASE=new URL('.',me.src).href;
  var LANGS={'zh-Hant':['繁體中文','zh-TW'],en:['English','en'],'zh-Hans':['简体中文','zh-CN'],yue:['廣東話','zh-HK'],ja:['日本語','ja'],ko:['한국어','ko'],vi:['Tiếng Việt','vi'],fil:['Filipino','fil']};
  var NOTE={en:'This page is not in English yet. Message me with your question.',ja:'このページはまだ日本語になっていません。聞きたいことがあれば、そのまま私に送ってください。',ko:'이 페이지는 아직 한국어로 준비되지 않았습니다. 궁금한 점은 저에게 바로 보내 주세요.',vi:'Trang này chưa có tiếng Việt. Bạn cứ nhắn câu hỏi cho tôi.',fil:'Wala pa sa Filipino ang pahinang ito. Ipadala lang sa akin ang tanong ninyo.'};
  var CJK=/[\u3400-\u9fff]/,ATTR=['aria-label','placeholder','title','alt'];
  var path=decodeURIComponent(location.href.split(/[?#]/)[0]).slice(decodeURIComponent(BASE).length).replace(/(^|\/)$/,'$1index.html').replace(/\.html$/,'');
  if(me.dataset.page)path=me.dataset.page;
  var own=false,cur='zh-Hant',dict=null,cache={},seen=new WeakMap(),seenA=new WeakMap(),title0='',mo=null;

  function code(html){for(var k in LANGS)if(LANGS[k][1]===html)return k;return 'zh-Hant';}
  function pick(){
    var q=new URLSearchParams(location.search).get('lang');if(q&&LANGS[q])return q;
    try{var s=localStorage.getItem('lang');if(s&&LANGS[s])return s;}catch(e){}
    if(/bot|crawl|spider|slurp/i.test(navigator.userAgent))return 'zh-Hant';
    var l=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'zh-TW']).map(function(x){return x.toLowerCase();});
    if(/^(zh-hk|zh-mo|yue)/.test(l[0]))return 'yue';if(/^zh-(cn|sg|hans)/.test(l[0]))return 'zh-Hans';
    if(l.some(function(x){return /^zh/.test(x);}))return 'zh-Hant';
    var a=l[0].slice(0,2);return /^(fil|tl)/.test(l[0])?'fil':LANGS[a]?a:'en';
  }
  function load(l){
    if(l==='zh-Hant')return Promise.resolve(null);
    if(!cache[l])cache[l]=fetch(BASE+'i18n/'+l+'/'+path+'.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():{};}).catch(function(){delete cache[l];return {};});
    return cache[l];
  }
  /* 譯文裡的 {0} 放數字;{0w} 是把「萬」換算成完整金額,越南文換成它的小數點寫法 */
  function put(t,n){
    return t.replace(/\{(\d)(w?)\}/g,function(m,i,w){
      var v=n[i];if(v===undefined||v===null)return m;v=String(v);
      if(w)v=Math.round(parseFloat(v.replace(/,/g,''))*1e4).toLocaleString('en-US');
      return cur==='vi'&&/^[\d.,]+$/.test(v)?v.replace(/[.,]/g,function(c){return c===','?'.':',';}):v;
    });
  }
  function tr(s){
    if(!dict)return s;
    var k=s.replace(/\s+/g,' ').trim(),t=dict[k];
    if(t===undefined){var n=[],p=k.replace(/\d+(?:[,.]\d+)*/g,function(x){n.push(x);return '{'+(n.length-1)+'}';});if(n.length)t=dict[p];if(t===undefined)return s;t=put(t,n);}
    return (/^\s/.test(s)?' ':'')+t+(/\s$/.test(s)?' ':'');
  }
  /* 英文這類語言:一句被粗體、連結切成幾段時,段落中間要補空格 */
  function glue(n,t){
    if(!/^(en|ko|vi|fil)$/.test(cur)||!t)return t;
    var p=n.previousSibling,q=n.nextSibling,inl=/^(A|B|STRONG|SPAN|EM|SMALL|I)$/;
    if(p&&inl.test(p.nodeName)&&p.textContent.trim()&&!/^[\s,.;:!?)’”%]/.test(t)&&getComputedStyle(p).display==='inline')t=' '+t;
    if(q&&inl.test(q.nodeName)&&q.textContent.trim()&&!/[\s(“]$/.test(t)&&getComputedStyle(q).display==='inline')t+=' ';
    return t;
  }
  function text(n){
    var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p.nodeName)||p.closest('[data-i18n],.lang-menu,#langCurrent,[data-no-i18n]'))return;
    var m=seen.get(n),z;if(m&&n.data===m[1])z=m[0];else z=n.data;
    if(!CJK.test(z))return;
    var t=tr(z);if(t!==z)t=glue(n,t);
    seen.set(n,[z,t]);if(n.data!==t)n.data=t;
  }
  function attrs(e){
    if(e.closest('.lang-menu,[data-no-i18n]')||e.parentElement&&e.parentElement.id==='langSwitch')return;
    var m=seenA.get(e);
    ATTR.forEach(function(a){
      var v=e.getAttribute(a);if(!v)return;var o=m&&m[a],z=o&&o[1]===v?o[0]:v;if(!CJK.test(z))return;
      var t=tr(z);if(!m){m={};seenA.set(e,m);}m[a]=[z,t];if(t!==v)e.setAttribute(a,t);
    });
  }
  function walk(r){
    if(r.nodeType===3)return text(r);if(r.nodeType!==1)return;
    var w=document.createTreeWalker(r,5),n=r,i;while(n){if(n.nodeType===3)text(n);else attrs(n);n=w.nextNode();}
  }
  function paint(){
    if(mo)mo.disconnect();
    if(!own){if(!title0)title0=document.title;document.title=tr(title0);}
    walk(document.body);
    if(!mo&&window.MutationObserver)mo=new MutationObserver(function(ms){if(!dict)return;mo.disconnect();ms.forEach(function(m){if(m.type==='characterData')text(m.target);else m.addedNodes.forEach(walk);});watch();});
    var on=document.querySelector('.chips [aria-current]');if(on&&cur!=='zh-Hant'){var bx=on.parentElement;bx.scrollLeft+=on.getBoundingClientRect().left-bx.getBoundingClientRect().left-(bx.clientWidth-on.offsetWidth)/2;}
    watch();
  }
  function watch(){if(mo)mo.observe(document.body,{childList:true,subtree:true,characterData:true});}
  function note(l,empty){
    var o=document.querySelector('.i18n-note');if(o)o.remove();if(!empty||!NOTE[l])return;
    var p=document.createElement('p');p.className='i18n-note';p.lang=LANGS[l][1];p.setAttribute('data-no-i18n','');p.textContent=NOTE[l];
    var k=document.querySelector('.page')||document.body;k.insertBefore(p,k.firstChild);
  }
  function show(){root.classList.remove('i18n-wait');}
  var turn=0;
  function set(l,save){
    var me=++turn;if(save)try{localStorage.setItem('lang',l);}catch(e){}
    return load(l).then(function(d){
      if(me!==turn)return;
      var n=d?Object.keys(d).length:0,empty=l!=='zh-Hant'&&!n;dict=n?d:null;cur=l;
      if(!own){
        root.lang=empty?'zh-TW':LANGS[l][1];
        var c=document.getElementById('langCurrent');if(c)c.textContent=LANGS[l][0];
        document.querySelectorAll('.lang-menu button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.lang===l?'true':'false');});
        note(l,empty);
      }
      paint();show();
      document.dispatchEvent(new CustomEvent('i18n',{detail:l}));
    });
  }
  /* 給其他程式用:目前語言的譯文,沒有就回中文 */
  window.I18N={t:function(s){return tr(s);},T:function(s){return put(tr(s),[].slice.call(arguments,1));},lang:function(){return cur;},set:function(l){return set(l,true);}};

  function menu(){
    var top=document.querySelector('header.top');if(!top)return;
    var d=document.createElement('details'),s=document.createElement('summary'),c=document.createElement('span'),m=document.createElement('div');
    d.className='lang-switch';d.id='langSwitch';s.setAttribute('aria-label','Language / 語言');c.id='langCurrent';c.textContent='繁體中文';m.className='lang-menu';
    Object.keys(LANGS).forEach(function(k){var b=document.createElement('button');b.type='button';b.dataset.lang=k;b.lang=LANGS[k][1];b.textContent=LANGS[k][0];b.onclick=function(){set(k,true);d.removeAttribute('open');s.focus();};m.appendChild(b);});
    s.appendChild(c);d.appendChild(s);d.appendChild(m);
    var back=top.querySelector('.back'),box=top.querySelector('.right,.ss-tools');
    if(!box){box=document.createElement('div');box.className='right';if(back){back.parentNode.insertBefore(box,back);box.appendChild(back);}else top.appendChild(box);}
    box.insertBefore(d,box.firstChild);
    document.addEventListener('click',function(e){if(!d.contains(e.target))d.removeAttribute('open');});
    addEventListener('keydown',function(e){if(e.key==='Escape'&&d.open){d.removeAttribute('open');s.focus();}});
  }
  var css=document.createElement('style');
  css.textContent='.top .right,.top .ss-tools{display:flex;align-items:center;gap:8px}.lang-switch{position:relative}.lang-switch summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:30px;border:1px solid rgba(42,34,28,.35);color:#2a221c;font-size:15px;font-weight:500;white-space:nowrap}.lang-switch summary::-webkit-details-marker{display:none}.lang-menu{position:absolute;right:0;top:calc(100% + 8px);z-index:1002;display:grid;min-width:160px;padding:6px;border-radius:12px;background:#fbf7f0;border:1px solid rgba(107,74,48,.14);box-shadow:0 2px 8px rgba(84,61,38,.12)}.lang-menu button{min-height:44px;padding:0 14px;border:0;border-radius:8px;background:transparent;color:#2a221c;font:inherit;font-size:16px;text-align:left;cursor:pointer}.lang-menu button:hover,.lang-menu button[aria-pressed="true"]{background:rgba(107,74,48,.08);font-weight:600}html.i18n-wait body{visibility:hidden}.i18n-note{margin:0;padding:12px 20px;background:#f1e7d6;color:#2a221c;font-size:16px;line-height:1.6}';
  document.head.appendChild(css);
  var first=pick();if(first!=='zh-Hant'){root.classList.add('i18n-wait');setTimeout(show,2500);load(first);}
  function start(){
    own=!!document.getElementById('langSwitch');
    if(!own){menu();set(first,false);return;}
    function follow(){set(code(root.lang),false);}
    new MutationObserver(follow).observe(root,{attributes:true,attributeFilter:['lang']});follow();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
