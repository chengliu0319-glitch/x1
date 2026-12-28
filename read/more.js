/* 每一頁最下面的「有空再慢慢看」(2026-12-27)
   由 contact.js 載入。依頁面主題挑一篇長文，看過的下次換一篇;看過哪些只記在客人自己的瀏覽器。
   新增文章:1. 複製 read/ 裡一篇改內容 2. 在 LIST 最上面加一筆 3. read/index.html 加一條 4. sitemap.xml 加網址。
   topic:fam 過戶、贈與、繼承;tw 台灣買賣;global 國外買房;land 土地農地。文章只有中文,其他語言不顯示(read.css)。 */
(function(){
var LIST=[
  {"slug": "how-i-look", "topic": "tw", "title": "我怎麼看一間房子", "hook": "為什麼買、扛不扛得起、隱憂在哪、整理要花多少。出價之前先想這五題。", "min": 2},
  {"slug": "wont-promise", "topic": "me", "title": "我不會答應你的事", "hook": "有些話你可能很想聽。做不到的，我先跟你講。", "min": 2},
  {"slug": "house-to-kids", "topic": "fam", "title": "爸媽的房子，要現在過戶嗎", "hook": "同一間房子，現在贈與和以後繼承，孩子將來賣掉時的稅可以差到四百多萬。", "min": 4},
  {"slug": "sell-net", "topic": "tw", "title": "賣 1,600 萬，為什麼只拿回 775 萬", "hook": "成交價和拿回來的錢是兩個數字。先算後面那個，再談要賣多少。", "min": 3},
  {"slug": "overseas-exit", "topic": "global", "title": "在國外買房之前，先想好以後賣給誰", "hook": "買的時候每個人都歡迎你。轉手那天，買方是誰、稅先扣多少、錢怎麼回來，才是難的地方。", "min": 3},
  {"slug": "farmland", "topic": "land", "title": "便宜的農地，便宜在哪裡", "hook": "同一塊農地，賣給自然人可以不用繳稅，換個買方就要繳四十幾萬。買之前先看懂它的脾氣。", "min": 3},
  {"slug": "interview", "topic": "me", "title": "訪談紀錄", "hook": "你會更懂我。客人常問我的 9 題，先看一句，想聽完再點開。", "min": 4}
];
var me=document.currentScript.src,P=location.pathname,page=P.split('/').pop().replace('.html',''),inRead=/\/read\//.test(P);
var T={estate:'fam',transfer:'fam',inherit:'fam',gift:'fam',selfinherit:'fam',land:'land',reserve:'land',factory:'land',farmhouse:'land',landtax:'land'};
var topic=/\/(global)\//.test(P)||(/\/news\//.test(P)&&page&&page!=='index')?'global':/\/(tools|tax|news)\//.test(P)||T[page]?T[page]||'tw':'fam';
var seen=[];try{seen=JSON.parse(localStorage.getItem('read')||'[]');}catch(e){}
if(inRead){
  if(!LIST.some(function(a){return a.slug===page;}))return;
  if(seen.indexOf(page)<0){seen.push(page);try{localStorage.setItem('read',JSON.stringify(seen));}catch(e){}}
}
var rest=LIST.filter(function(a){return a.slug!==page;}),fresh=rest.filter(function(a){return seen.indexOf(a.slug)<0;});
function same(a){return a.topic===topic;}
var a=(inRead?null:fresh.filter(same)[0])||fresh[0]||rest.filter(same)[0]||rest[0];
if(!a)return;
if(document.querySelector('.path-read'))return; /* 首頁已經有「慢慢看」那一格 */
var foot=document.querySelector('footer');if(!foot)return;
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n;}
var css=el('link');css.rel='stylesheet';css.href=new URL('read.css?v=2',me).href;document.head.appendChild(css);
/* 客人是照「慢慢看」的路線看過來的(read/route.js),就接那條路線的下一步 */
var rt=null,done={};try{rt=JSON.parse(localStorage.getItem('rt')||'null');done=JSON.parse(localStorage.getItem('rt-done')||'{}');}catch(e){}
var at=-1;
if(rt)rt.steps.forEach(function(s,i){if(s[0]===P)at=i;});
if(rt&&at<0)rt.steps.forEach(function(s,i){if(/\/global\/$/.test(s[0])&&P.indexOf(s[0])===0)at=i;});
var step=at>=0&&rt.steps[at+1];
var box=el('aside','mr');box.setAttribute('aria-label','延伸閱讀');
box.appendChild(el('p','mr-k',step?rt.name+'，第 '+(at+2)+' 步，共 '+rt.steps.length+' 步':inRead?'還想看的話，下一篇':'有空再慢慢看'));
var l=el('a','mr-a');l.href=step?step[0]:new URL(a.slug+'.html',me).href;
if(step)l.addEventListener('click',function(){done[step[0]]=1;try{localStorage.setItem('rt-done',JSON.stringify(done));}catch(e){}});
l.appendChild(el('b','',step?step[1]:a.title));l.appendChild(el('span','',step?step[2]:a.hook));if(!step)l.appendChild(el('small','','大約 '+a.min+' 分鐘'));box.appendChild(l);
var all=el('a','mr-all-link',at>=0?'回到這條路線':'想研究清楚，照順序看');all.href=new URL(at>=0?'./#'+rt.id:'./',me).href;box.appendChild(all);
foot.parentNode.insertBefore(box,foot);
})();
