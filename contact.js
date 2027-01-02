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
  css.textContent+='.cm-only{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:12px 20px;background:#14233a;color:#fff;font-size:16px;line-height:1.6}.cm-only span{flex:1 1 14em}.cm-only button{min-height:44px;padding:0 16px;border:1px solid #fff;border-radius:6px;background:none;color:#fff;font:700 16px/1.2 "Noto Sans TC",sans-serif;cursor:pointer}';
  /* 圓章:酒紅底、金色點線,外圈的字 5 秒轉一圈。手機滑動時縮成小圓頭像,停下來、底下沒有字才放大 */
  css.textContent+='.cm-fab{right:clamp(22px,3vw,44px);bottom:calc(26px + env(safe-area-inset-bottom,0px));justify-content:center;gap:0;width:104px;height:104px;min-height:0;padding:0;border-radius:50%;background:#7a2626;box-shadow:0 8px 24px rgba(60,20,20,.28);font:600 18px/1.3 "Noto Serif TC",serif;letter-spacing:.06em;text-align:center}'
   +'.cm-fab::before{content:"";position:absolute;inset:5px;border:2px dotted #c8a570;border-radius:50%}.cm-fab::after{content:"";position:absolute;z-index:-1;inset:0;border-radius:50%;background:rgba(122,38,38,.16);transition:transform .5s}'
   +'.cm-fab span{position:relative;max-width:78px;writing-mode:horizontal-tb;letter-spacing:.06em}.cm-fab img{display:none}.cm-ring{position:absolute;inset:-21px;width:calc(100% + 42px);height:calc(100% + 42px);overflow:visible;pointer-events:none;animation:cm-round 5s linear infinite}.cm-ring text{font:400 11.5px Cardo,"Noto Serif TC",serif;letter-spacing:.16em;fill:#b08d4f}'
   +'@keyframes cm-round{to{transform:rotate(360deg)}}@media(hover:hover){.cm-fab:hover::after{transform:scale(1.3)}}html:not([lang^=zh]) .cm-fab{font-size:15px;letter-spacing:0}'
   +'@media(max-width:699px){.cm-fab{right:16px;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:80px;height:80px;padding:0;border-radius:50%;font-size:17px;transition:width .4s,height .4s,right .4s,background-color .4s}html:not([lang^=zh]) .cm-fab{font-size:13px}.cm-fab span{max-width:64px;writing-mode:horizontal-tb;letter-spacing:.04em}'
   +'.cm-fab.cm-slim{width:46px;height:46px;right:4px;padding:0;border-radius:50%}.cm-slim span,.cm-slim .cm-ring{display:none}.cm-slim::before{inset:0;z-index:1}.cm-fab.cm-slim img{display:block;width:42px;height:42px;border-radius:50%}}'
   +'@media(prefers-reduced-motion:reduce){.cm-ring{animation:none}}';
  document.head.appendChild(css);
  function txt(){return W[document.documentElement.lang]||W['zh-TW'];}
  /* 他正在看哪一頁的哪一段,一起帶過去 */
  function where(){var h='',a=document.querySelectorAll('main section h2');for(var i=0;i<a.length;i++)if(a[i].getBoundingClientRect().top<innerHeight*.6)h=a[i].textContent.trim();return document.title.split(/[|｜]/)[0].trim()+(h?'，看到「'+h+'」':'');}
  /* 手機才有:按了直接打開通訊錄的新增畫面,名字、照片、電話都填好 */
  var SAVE={'zh-TW':'把我存進通訊錄','zh-CN':'把我存进通讯录',en:'Save my contact',ja:'連絡先に保存する',ko:'연락처에 저장하기',vi:'Lưu số của tôi vào danh bạ',fil:'I-save ang contact ko','zh-HK':'將我存入通訊錄'};
  var d;
  /* 每一頁先幫客人寫好第一句,WhatsApp 和簡訊會帶進去。LINE 個人帳號不能帶字 */
  var PG={"sell": "sell", "value": "value", "rebuy": "rebuy", "buy": "buy", "compare": "abroad", "transfer": "kids", "gift": "kids", "inherit": "gone", "selfinherit": "gone", "estate": "plan", "hold": "tax", "landtax": "tax", "land": "land", "query": "land", "farmhouse": "land", "farmland": "land", "reserve": "land", "factory": "land", "renovation": "fix", "sell-net": "sell", "house-to-kids": "kids", "how-i-look": "buy"};
  var SAY1={"zh-TW": {"sell": "我想賣房子，地址在：", "value": "我想知道我的房子值多少，地址在：", "rebuy": "我想賣掉舊的再買一間，現在住在：", "buy": "我看中一間房子，總價大約：", "abroad": "我想在國外買房，在考慮的國家是：", "kids": "我想把房子給孩子，房子在：", "gone": "家人過世了，留下的房子在：", "plan": "家裡有房子，想先安排好，情況是：", "tax": "我想問每年要繳的稅，房子在：", "land": "我有一塊地想問，在：", "fix": "我想整理房子，地點和坪數是："},
   "zh-CN": {"sell": "我想卖房子，地址在：", "rebuy": "我想卖掉旧的再买一间，现在住在：", "buy": "我看中一间房子，总价大约：", "kids": "我想把房子给孩子，房子在：", "gone": "家人过世了，留下的房子在：", "tax": "我想问每年要缴的税，房子在：", "land": "我有一块地想问，在：", "plan": "家里有房子，想先安排好，情况是："},
   "en": {"sell": "I would like to sell my home. The address is: ", "rebuy": "I would like to sell and buy another home. I live in: ", "buy": "I found a home I like. The price is about: ", "kids": "I would like to pass a home to my children. It is in: ", "gone": "A family member has passed away. The home is in: ", "tax": "I have a question about yearly property taxes. The home is in: ", "land": "I have a question about a piece of land in: ", "plan": "I would like to plan ahead for my home. My situation: "},
   "ja": {"sell": "家を売りたいです。住所は：", "rebuy": "今の家を売って買い替えたいです。今の住まいは：", "buy": "気になる家があります。価格はおよそ：", "kids": "子どもに家を渡したいです。場所は：", "gone": "家族が亡くなりました。残された家の場所は：", "tax": "毎年の税金について聞きたいです。家の場所は：", "land": "土地について聞きたいです。場所は：", "plan": "家のことを早めに準備したいです。状況は："},
   "ko": {"sell": "집을 팔고 싶습니다. 주소는: ", "rebuy": "지금 집을 팔고 새로 사고 싶습니다. 현재 사는 곳은: ", "buy": "마음에 드는 집이 있습니다. 가격은 대략: ", "kids": "자녀에게 집을 주고 싶습니다. 위치는: ", "gone": "가족이 돌아가셨습니다. 남은 집의 위치는: ", "tax": "매년 내는 세금을 묻고 싶습니다. 집 위치는: ", "land": "땅에 대해 묻고 싶습니다. 위치는: ", "plan": "집을 미리 정리해 두고 싶습니다. 상황은: "},
   "vi": {"sell": "Tôi muốn bán nhà. Địa chỉ: ", "rebuy": "Tôi muốn bán nhà cũ để mua nhà khác. Hiện ở: ", "buy": "Tôi thấy một căn nhà ưng ý. Giá khoảng: ", "kids": "Tôi muốn để nhà lại cho con. Nhà ở: ", "gone": "Người thân của tôi đã qua đời. Căn nhà ở: ", "tax": "Tôi muốn hỏi về thuế đóng hằng năm. Nhà ở: ", "land": "Tôi muốn hỏi về một mảnh đất ở: ", "plan": "Tôi muốn sắp xếp trước chuyện nhà. Tình hình: "},
   "fil": {"sell": "Gusto kong magbenta ng bahay. Ang address: ", "rebuy": "Gusto kong ibenta ang bahay at bumili ng iba. Nakatira ako sa: ", "buy": "May nagustuhan akong bahay. Ang presyo ay mga: ", "kids": "Gusto kong ibigay ang bahay sa anak ko. Nasa: ", "gone": "May pumanaw sa pamilya ko. Ang bahay ay nasa: ", "tax": "May tanong ako sa buwis na binabayaran taon-taon. Ang bahay ay nasa: ", "land": "May tanong ako tungkol sa lupa sa: ", "plan": "Gusto kong ayusin nang maaga ang tungkol sa bahay. Ang sitwasyon: "},
   "zh-HK": {"sell": "我想賣樓，地址喺：", "rebuy": "我想賣咗舊樓再買，而家住喺：", "buy": "我睇中一間樓，總價大約：", "kids": "我想將層樓畀仔女，層樓喺：", "gone": "屋企人過咗身，留低嘅樓喺：", "tax": "我想問每年要交嘅稅，層樓喺：", "land": "我有塊地想問，喺：", "plan": "屋企有樓，想預先安排好，情況係："}};
  function first(){
    var say=SAY1[document.documentElement.lang]||{};
    var c=/\/global\//.test(P)&&{japan:['日本','Japan','日本','일본','Nhật Bản','Japan'],malaysia:['馬來西亞','Malaysia','マレーシア','말레이시아','Malaysia','Malaysia'],thailand:['泰國','Thailand','タイ','태국','Thái Lan','Thailand'],vietnam:['越南','Vietnam','ベトナム','베트남','Việt Nam','Vietnam'],philippines:['菲律賓','the Philippines','フィリピン','필리핀','Philippines','Pilipinas'],singapore:['新加坡','Singapore','シンガポール','싱가포르','Singapore','Singapore'],australia:['澳洲','Australia','オーストラリア','호주','Úc','Australia'],newzealand:['紐西蘭','New Zealand','ニュージーランド','뉴질랜드','New Zealand','New Zealand'],canada:['加拿大','Canada','カナダ','캐나다','Canada','Canada'],uk:['英國','the UK','イギリス','영국','Anh','UK'],usa:['美國','the US','アメリカ','미국','Mỹ','US'],dubai:['杜拜','Dubai','ドバイ','두바이','Dubai','Dubai']}[page];
    if(c){
      var mv=/\/move\//.test(P),L={en:[1,'I would like to buy a home in {c}. My question: ','I would like to move to {c}. My question: '],ja:[2,'{c}で家を買いたいです。聞きたいことは：','{c}へ移り住みたいです。聞きたいことは：'],ko:[3,'{c}에서 집을 사고 싶습니다. 궁금한 점은: ','{c}(으)로 이주하고 싶습니다. 궁금한 점은: '],vi:[4,'Tôi muốn mua nhà ở {c}. Tôi muốn hỏi: ','Tôi muốn chuyển đến sống ở {c}. Tôi muốn hỏi: '],fil:[5,'Gusto kong bumili ng bahay sa {c}. Ang tanong ko: ','Gusto kong lumipat sa {c}. Ang tanong ko: ']}[document.documentElement.lang];
      return L?L[mv?2:1].replace('{c}',c[L[0]]):mv?'我想搬去'+c[0]+'，想問：':'我想在'+c[0]+'買房，想問：';
    }
    return (/\/tools\/compare/.test(P)?say.buy:say[PG[page]])||'';
  }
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
    var g=document.createElement('div');link(g,w[6]+' 0970-850-319','tel:+886970850319','full');link(g,'LINE',LINE_ADD,'',1);if(WHATSAPP)link(g,'WhatsApp',waUrl(first()),'',1);var ph=matchMedia('(pointer:coarse)').matches;if(ph)link(g,SMS_T[document.documentElement.lang]||SMS_T['zh-TW'],smsUrl(first()));link(g,'Instagram',IG_URL,WHATSAPP&&!ph?'full':'',1);if(ph)link(g,SAVE[document.documentElement.lang]||SAVE['zh-TW'],new URL('ho-wen-cheng.vcf',me).href,'full');d.appendChild(g);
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
    b.appendChild(i);b.insertAdjacentHTML('beforeend','<svg class="cm-ring" viewBox="0 0 146 146" aria-hidden="true"><defs><path id="cmRing" d="M73 73m-61 0a61 61 0 1 1 122 0a61 61 0 1 1 -122 0"/></defs><text><textPath href="#cmRing">HO WEN-CHENG</textPath></text><text><textPath href="#cmRing" startOffset="50%">HOME &amp; LAND</textPath></text></svg>');b.appendChild(s);b.onclick=function(){contactMe();};document.body.appendChild(b);document.body.classList.add('cm-pad');if(document.getElementById('backToTop'))document.body.classList.add('cm-home');
    var W=0,H=0,phone=matchMedia('(max-width:699px)');function t(){s.textContent=txt()[0];b.classList.remove('cm-slim');W=phone.matches?96:104;H=phone.matches?80:104;document.body.style.setProperty('--cm-w',W+'px');soon();}
    /* 手機:滑動時縮成小圓頭像;停下來,底下沒有字或輸入格才放大,所以不會蓋到內文 */
    var tm=0;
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
  /* 從外文首頁點進只有中文的頁面:最上面先講清楚。會看中文的(簡體、廣東話)不用 */
  var ONLY={en:['This page is in Chinese only. You can message me with your question.','Contact me'],ja:['このページは中国語だけです。聞きたいことがあれば、そのまま私に送ってください。','連絡する'],ko:['이 페이지는 중국어로만 되어 있습니다. 궁금한 점은 저에게 바로 보내 주세요.','연락하기'],vi:['Trang này chỉ có tiếng Trung. Bạn cứ nhắn câu hỏi cho tôi.','Liên hệ tôi'],fil:['Chinese lang ang pahinang ito. Ipadala lang sa akin ang tanong ninyo.','Kontakin ako']};
  function only(){
    if(document.getElementById('langSwitch')||document.documentElement.lang!=='zh-TW')return;
    var l='',m=/\/x1\/(en|ja|ko|vi|fil)\//.exec(document.referrer);if(m)l=m[1];else try{l=localStorage.getItem('lang')||'';}catch(e){}
    var o=ONLY[l];if(!o)return;
    var p=document.createElement('div'),s=document.createElement('span'),b=document.createElement('button');p.lang=l;p.className='cm-only';s.textContent=o[0];b.type='button';b.textContent=o[1];b.onclick=function(){contactMe();};
    p.appendChild(s);p.appendChild(b);var k=document.querySelector('.page')||document.body;k.insertBefore(p,k.firstChild);
  }
  function start(){only();fab();if(location.hash==='#contact')contactMe();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
/* 每頁最下面的「有空再慢慢看」。從這裡載入,因為要放的頁面都有這支程式;需求頁正在填表,不放 */
(function(){if(/\/need(\.html)?$/.test(location.pathname))return;var s=document.createElement('script');s.src=new URL('read/more.js?v=2',document.currentScript.src).href;document.body.appendChild(s);})();
