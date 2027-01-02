/* 房子比較表(tools/compare.html)
   資料只存在客人自己的瀏覽器(localStorage 的 homes:v1)。「存一份連結」把內容放在網址 # 後面,那一段不會送到網站。
   一間房子:n 名字 p 開價 c 車位 i 室內坪 a 權狀坪 y 屋齡 f 樓層 r 整理 k 管理費 m 附近成交單價 g 喜歡 b 擔心 q 八個項目的答案(0 還沒看 1 沒問題 2 要再問 3 不行) */
(function(){
var KEY='homes:v1',MAX=5,NUM=['p','c','i','a','y','r','k','m'],TXT={n:16,f:12,g:80,b:80},LOAN=[80,2.5,30];
/* 名稱、看的時候注意什麼、還沒確認的話下次怎麼問 */
var LOOK=[
 ['屋況','漏水、壁癌、水電','看窗框四周、浴室外牆、天花板角落。','漏水、壁癌：請屋主在不動產說明書的現況說明寫清楚，下過雨再去看一次。'],
 ['屋況','採光和通風','把燈關掉，窗戶打開，站一下。','採光、通風：換個時間再去，下午去看西曬。'],
 ['格局','格局順不順','想一下床、冰箱、洗衣機放哪裡。','格局：帶捲尺量房間和冰箱的位置，家具放不放得下。'],
 ['生活','安不安靜','聽馬路、樓上、隔壁。','安靜：晚上九點以後和假日，各去站十分鐘。'],
 ['生活','上班、上學、買菜','用你平常出門的方式想。','上班、上學：照平常出門的時間，實際走一次。'],
 ['生活','管理和公共區域','看樓梯間、電梯、垃圾間乾不乾淨。','管理：問公共基金剩多少，最近有沒有大修要住戶分攤。沒有管委會，就問水塔和樓梯間誰在顧。'],
 ['轉手','以後好不好賣','想一下，換你賣的時候誰會買。','轉手：查同一棟這兩年賣掉幾間、賣多少。'],
 ['交易','產權、增建、有沒有出過事','問仲介，也看不動產說明書。','產權：看謄本有沒有查封或限制登記。增建、外推的部分有沒有被報過違建。屋內有沒有發生過非自然死亡，請屋主寫下來。']
];
var MARK=['還沒看','沒問題','要再問','不行'];
var EG=[
 {n:'公園旁那間',p:1380,c:150,i:21,a:32,y:14,f:'8 樓，共 15 樓',r:30,k:2300,m:38,g:'客廳看得到樹',b:'管理費之後會不會漲',q:[1,1,1,1,1,2,1,1]},
 {n:'三樓沒電梯',p:1180,c:0,i:26,a:29,y:38,f:'3 樓，共 5 樓',r:260,k:0,m:36,g:'房間大，走路就到市場',b:'浴室外牆有水痕',q:[3,1,1,2,1,1,2,0]},
 {n:'捷運站旁新大樓',p:1880,c:230,i:20,a:33,y:3,f:'11 樓，共 24 樓',r:20,k:3300,m:50,g:'出門就是捷運',b:'房間小',q:[1,1,2,0,1,1,1,1]}];
/* 換語言:句型在 i18n/extra.json */
function T(s){return window.I18N?I18N.T.apply(null,arguments):s.replace(/\{(\d)\}/g,function(a){return function(_,i){return a[+i+1];};}(arguments));}
function TH(s){return s.replace(/([^<>]+)(?=<|$)/g,function(x){return T(x);});}
var $=function(i){return document.getElementById(i);};
function num(x){var n=parseFloat(x);return isFinite(n)&&n>=0?Math.min(n,1e7):'';}
function blank(){return clean({});}
/* 存檔和連結都可能是舊的或被改過,一律整理成固定的樣子 */
function clean(o){
  o=o&&typeof o==='object'?o:{};var h={};
  NUM.forEach(function(k){h[k]=num(o[k]);});
  Object.keys(TXT).forEach(function(k){h[k]=typeof o[k]==='string'?o[k].slice(0,TXT[k]):'';});
  h.q=LOOK.map(function(_,j){var v=Array.isArray(o.q)?o.q[j]:0;return v===1||v===2||v===3?v:0;});
  return h;
}
function load(o){
  if(!o||!Array.isArray(o.h))return null;
  var l=Array.isArray(o.l)?o.l:[];
  return {h:o.h.slice(0,MAX).map(clean),l:LOAN.map(function(d,j){var n=num(l[j]);return n===''?d:n;})};
}
function used(h){return NUM.some(function(k){return h[k]!=='';})||Object.keys(TXT).some(function(k){return h[k].trim();})||h.q.some(Boolean);}
function filled(s){return s.h.filter(used);}
function name(h){return h.n.trim()||T('第 {0} 間',S.h.indexOf(h)+1);}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function nf(n,d){return Number(n).toLocaleString('en-US',{maximumFractionDigits:d||0});}
function store(){try{localStorage.setItem(KEY,JSON.stringify(S));return true;}catch(e){return false;}}

var S=null,cur=0,sent=null;
try{S=load(JSON.parse(localStorage.getItem(KEY)||'null'));}catch(e){}
if(!S||!S.h.length)S={h:[blank()],l:LOAN.slice()};

/* 連結:JSON 轉成網址可以用的字 */
function pack(s){var b='';new TextEncoder().encode(JSON.stringify({h:filled(s),l:s.l})).forEach(function(c){b+=String.fromCharCode(c);});return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function unpack(t){try{var b=atob(t.replace(/-/g,'+').replace(/_/g,'/'));return load(JSON.parse(new TextDecoder().decode(Uint8Array.from(b,function(c){return c.charCodeAt(0);}))));}catch(e){return null;}}
function url(){return location.href.split('#')[0].split('?')[0];}
function link(){return url()+'#d='+pack(S);}

/* 一間房子算出來的數字,缺資料就是 null */
function calc(h){
  var o={},net=h.p===''?null:h.p-(h.c||0);if(net!==null&&net<=0)net=null;
  o.in=net!==null&&h.i>0?net/h.i:null;
  o.un=net!==null&&h.a>0?net/h.a:null;
  o.pub=h.i>0&&h.a>0&&h.a>=h.i?(1-h.i/h.a)*100:null;
  o.gap=o.un!==null&&h.m>0?(o.un/h.m-1)*100:null;
  o.all=h.p===''?null:h.p+(h.r||0);
  o.pay=h.p>0?E.loan(h.p*1e4*Math.min(S.l[0],100)/100,Math.min(S.l[2],50),0,function(){return S.l[1];}).first:null;
  o.mon=o.pay===null?null:o.pay+(h.k||0);
  return o;
}
/* 每一列:[名稱, 顯示什麼, 拿來比低的數字] */
function wan(n){return T('{0} 萬',nf(n,1));}
var ROWS=[
 ['價格'],
 ['開價',function(h){return h.p===''?'':wan(h.p)+(h.c?'<small>'+T('含車位 {0}',wan(h.c))+'</small>':'');},function(h){return h.p;}],
 ['室內一坪<small>扣掉車位</small>',function(h,o){return o.in===null?'':wan(o.in);},function(h,o){return o.in;}],
 ['權狀一坪<small>扣掉車位</small>',function(h,o){return o.un===null?'':wan(o.un);}],
 ['跟附近成交比',function(h,o){if(o.gap===null)return '';var g=Math.round(o.gap);return (g?T(g>0?'高 {0}%':'低 {0}%',Math.abs(g)):T('差不多'))+'<small>'+T('附近一坪 {0}',wan(h.m))+'</small>';}],
 ['要付多少'],
 ['加上整理的錢',function(h,o){return o.all===null?'':wan(o.all)+(h.r?'<small>'+T('整理 {0}',wan(h.r))+'</small>':'<small>'+T(h.r===''?'整理費還沒填':'不用整理')+'</small>');},function(h,o){return h.r===''?null:o.all;}],
 ['每月要付',function(h,o){return o.mon===null?'':T('{0} 元',nf(o.mon))+'<small>'+T('房貸 {0}',nf(o.pay))+(h.k?T('，管理費 {0}',nf(h.k)):h.k===''?T('，管理費還沒填'):'')+'</small>';},function(h,o){return h.k===''?null:o.mon;}],
 ['房子'],
 ['室內',function(h,o){return h.i===''?'':T('{0} 坪',nf(h.i,2))+(o.pub===null?'':'<small>'+T('公設約 {0}%',nf(o.pub))+'</small>');}],
 ['屋齡、樓層',function(h){return [h.y===''?'':T('{0} 年',nf(h.y,1)),h.f?esc(h.f):''].filter(Boolean).join('<br>');}],
 ['現場看到的']
].concat(LOOK.map(function(l,j){return [l[1],function(h){return '<span class="s'+h.q[j]+'">'+T(MARK[h.q[j]])+'</span>';}];}),[
 ['自己的感覺'],
 ['最喜歡',function(h){return esc(h.g.trim());}],
 ['最放心不下',function(h){return esc(h.b.trim());}]
]);
/* 並列最低就不標,免得看起來像推薦 */
function low(row,hs,os){
  if(!row[2])return -1;
  var v=hs.map(function(h,j){var x=row[2](h,os[j]);return x===''||x===null?Infinity:x;}),n=v.filter(isFinite);
  if(n.length<2)return -1;
  var m=Math.min.apply(null,v);return v.filter(function(x){return x===m;}).length>1?-1:v.indexOf(m);
}
function table(hs,nm){
  var os=hs.map(calc);
  return '<div class="side" tabindex="0" role="region" aria-label="房子比較表，可以左右滑"><table><tbody>'
  /* 每一段都重複房子的名字,手機往下滑才不會忘記哪一欄是哪一間 */
  +ROWS.map(function(r){
    if(r.length===1)return '<tr class="grp"><th scope="row">'+r[0]+'</th>'+hs.map(function(h){return '<th scope="col">'+esc(nm(h))+'</th>';}).join('')+'</tr>';
    var b=low(r,hs,os);
    return '<tr><th scope="row">'+r[0]+'</th>'+hs.map(function(h,j){var t=r[1](h,os[j]);return '<td'+(j===b?' class="lo"':'')+'>'+(t||'<span class="s0">還沒填</span>')+(j===b?'<small class="m">這列最低</small>':'')+'</td>';}).join('')+'</tr>';
  }).join('')+'</tbody></table></div>';
}
/* 表格上面幾句白話 */
function words(hs,nm){
  var os=hs.map(calc),o=[],q=function(j){var t=nm(hs[j]),l=window.I18N?I18N.lang():'zh';return l==='ko'?'‘'+t+'’':/^(en|vi|fil)$/.test(l)?'“'+t+'”':'「'+t+'」';},best=function(label){return low(ROWS.filter(function(r){return r[0].indexOf(label)===0;})[0],hs,os);};
  var a=best('開價'),b=best('加上整理'),c=best('室內一坪');
  if(a>=0&&b>=0&&hs.every(function(h){return h.p===''||h.r!=='';})){
    if(a!==b)o.push(['',T('開價最低的是{0}，加上整理的錢，變成{1}最省，差 {2}。',q(a),q(b),wan(os[a].all-os[b].all))]);
    else o.push(['',T('加上整理的錢，還是{0}最省，總共 {1}。',q(a),wan(os[a].all))]);
  }
  if(c>=0){var x=-1;os.forEach(function(k,j){if(k.in!==null&&(x<0||k.in>os[x].in))x=j;});o.push(['',T('只算室內，{0}一坪 {1}，{2}一坪 {3}。',q(c),wan(os[c].in),q(x),wan(os[x].in))]);}
  hs.forEach(function(h,j){var n=LOOK.filter(function(_,k){return h.q[k]===3;}).map(function(l){return l[1];});if(n.length)o.push(['no',T('{0}你標了不行：{1}。先想清楚能不能接受，再談價錢。',q(j),n.map(function(x){return T(x);}).join('；'))]);});
  return o;
}
function asks(h){return LOOK.filter(function(_,k){return h.q[k]===2||h.q[k]===0;}).map(function(l){return l[3];});}

/* 傳出去的文字 */
function text(){
  var hs=filled(S),plain=function(t){return t.replace(/<small>/g,'（').replace(/<\/small>/g,'）').replace(/<br>/g,'，').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');};
  var o=[T('房子比較表')];words(hs,name).forEach(function(w){o.push('・'+w[1]);});
  hs.forEach(function(h){
    var c=calc(h);o.push('','【'+name(h)+'】');
    ROWS.forEach(function(r){if(r.length===1)return;var j=LOOK.map(function(l){return l[1];}).indexOf(r[0]);if(j>=0)return;var t=r[1](h,c);if(t)o.push(plain(TH(r[0]))+'：'+plain(t));});
    [3,2,1].forEach(function(v){var n=LOOK.filter(function(_,k){return h.q[k]===v;}).map(function(l){return l[1];});if(n.length)o.push(T(MARK[v])+'：'+n.map(function(x){return T(x);}).join('；'));});
  });
  return o.concat('',T('打開看整張表：'),link()).join('\n');
}

/* 畫面 */
function tabs(){
  var b=$('hs');b.textContent='';
  S.h.forEach(function(h,j){var x=document.createElement('button');x.type='button';x.textContent=name(h);x.setAttribute('aria-pressed',j===cur);x.onclick=function(){cur=j;fill();tabs();};b.appendChild(x);});
  if(S.h.length<MAX){var a=document.createElement('button');a.type='button';a.className='add';a.textContent='＋ 加一間';a.onclick=function(){S.h.push(blank());cur=S.h.length-1;fill();draw();save();$('n').focus();};b.appendChild(a);}
}
function fill(){
  var h=S.h[cur];NUM.concat(Object.keys(TXT)).forEach(function(k){$(k).value=h[k];});
  document.querySelectorAll('.tri button').forEach(function(b){b.setAttribute('aria-pressed',h.q[b.dataset.k]===+b.dataset.v);});
}
function draw(){
  tabs();
  var hs=filled(S),eg=!hs.length,nm=eg?function(h){return T(h.n);}:name,show=eg?EG.map(clean):hs,w=words(show,nm);
  $('out').innerHTML=(eg?'<p class="eg">這是範例，不是真的房子。你在上面填了第一間，這裡就換成你的。</p>':hs.length===1?'<p class="eg">現在只有一間，再加一間就能比。</p>':'')
   +(w.length?'<ul class="say">'+w.map(function(x){return '<li class="'+x[0]+'">'+esc(x[1])+'</li>';}).join('')+'</ul>':'')+table(show,nm);
  var bad=hs.filter(function(h){return h.i>0&&h.a>0&&h.i>h.a;}).map(name),car=hs.filter(function(h){return h.p!==''&&h.c>=h.p&&h.c>0;}).map(name);
  if(bad.length||car.length)$('out').insertAdjacentHTML('afterbegin','<p class="chk">'+esc((bad.length?T('{0}的室內比權狀還大，坪數再看一下。',bad.join('、')):'')+(car.length?T('{0}的車位比開價還高，再看一下。',car.join('、')):''))+'</p>');
  $('askbox').hidden=eg;
  $('ls').textContent=T('房貸用 {0}%、利率 {1}%、{2} 年算，可以自己改',nf(S.l[0],1),nf(S.l[1],3),nf(S.l[2],1));
  var was={};document.querySelectorAll('#asks details').forEach(function(d,j){was[j]=d.open;});
  $('asks').innerHTML=hs.map(function(h,j){var a=asks(h);return '<details class="lawmore"'+((j in was?was[j]:j===0)?' open':'')+'><summary>'+esc(a.length?T('{0}，還有 {1} 件',name(h),a.length):T('{0}，都確認過了',name(h)))+'</summary><div class="in">'+(a.length?'<ul class="ask">'+a.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul>':'<p>現場的八件事你都有答案了。</p>')+'</div></details>';}).join('');
  $('mini').innerHTML='<span>'+T('看比較表')+'</span><b>'+T('{0} 間並排',hs.length)+'</b>';$('mini').classList.toggle('none',hs.length<2);
  document.querySelectorAll('#acts .btn').forEach(function(b){b.hidden=eg;});$('none').hidden=!eg;$('tip').hidden=eg;$('lnmsg').hidden=eg;
}
function save(){
  if(sent)return;
  $('saved').textContent=!filled(S).length&&S.h.length===1?(store(),''):store()?'已經存在這支手機或電腦。下次用同一個瀏覽器打開，都還在。':'這個瀏覽器不讓網頁存資料。填完請按下面的「存一份連結」，不然關掉就沒了。';
}

$('looks').innerHTML=LOOK.map(function(l,k){return '<fieldset class="look"><legend>'+l[1]+'</legend><div class="hint">'+l[2]+'</div><div class="tri">'+[1,2,3].map(function(v){return '<button type="button" data-k="'+k+'" data-v="'+v+'" aria-pressed="false">'+MARK[v]+'</button>';}).join('')+'</div></fieldset>';}).join('');
$('looks').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var h=S.h[cur],k=b.dataset.k,v=+b.dataset.v;h.q[k]=h.q[k]===v?0:v;fill();draw();save();});
NUM.forEach(function(k){$(k).addEventListener('input',function(){S.h[cur][k]=num(this.value);draw();save();});});
Object.keys(TXT).forEach(function(k){$(k).addEventListener('input',function(){S.h[cur][k]=this.value.slice(0,TXT[k]);draw();save();});});
[0,1,2].forEach(function(j){$('l'+j).value=S.l[j];$('l'+j).addEventListener('input',function(){var n=num(this.value);S.l[j]=n===''?LOAN[j]:n;draw();save();});});
$('del').onclick=function(){var h=S.h[cur];if(used(h)&&!confirm(T('刪掉「{0}」？刪了就找不回來。',name(h))))return;S.h.splice(cur,1);if(!S.h.length)S.h.push(blank());cur=Math.min(cur,S.h.length-1);fill();draw();save();};

/* 留一份、拿給人看 */
(function(){
  var A=$('acts');
  A.innerHTML='<p class="hint" id="none">填了第一間之後，這裡可以存一份連結，或傳給家人、傳給我。</p>';
  var ln=document.createElement('a'),msg=document.createElement('p');ln.className='btn';ln.textContent='用 LINE 傳給何文正';A.appendChild(ln);msg.id='lnmsg';msg.className='lnmsg';msg.setAttribute('role','status');lineBind(ln,text,msg);waBtn(A,text);
  function bt(t,on){var b=document.createElement('button');b.type='button';b.className='btn ghost';b.textContent=t;b.onclick=function(){on(function(x){b.textContent=x;setTimeout(function(){b.textContent=t;},2500);});};A.appendChild(b);}
  bt('傳給家人',function(say){if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({text:text()}).catch(function(){});else say(copyNow(text())?'複製好了，貼給家人':'這個瀏覽器不能自動複製');});
  bt('存一份連結',function(say){say(copyNow(link())?'複製好了，貼給自己':'這個瀏覽器不能自動複製');});
  bt('列印',function(){print();});
  A.appendChild(msg);
  A.insertAdjacentHTML('beforeend','<p class="hint" id="tip">你按了傳送，我才看得到。iPhone 太久沒開這一頁，資料可能會被瀏覽器清掉，換手機也不會跟著過去。按「存一份連結」貼到自己的 LINE 或備忘錄，點開整張表就回來了。拿到連結的人都看得到內容，只傳給信得過的人。</p>');
})();

/* 打開別人傳來、或自己存的連結:先給他看,不蓋掉原本的 */
function open(){
  var m=/^#d=([\w-]+)$/.exec(location.hash);if(!m)return;
  var x=unpack(m[1]),mine=sent||S,box=$('sent');
  history.replaceState(null,'',url());
  if(!x||!filled(x).length){box.innerHTML='<p class="chk">這個連結不完整，打不開。請對方再傳一次。</p>';return;}
  x.h=filled(x);
  function done(s){S=s;sent=null;cur=0;box.textContent='';refresh();save();}
  if(!filled(mine).length||pack(mine)===pack(x)){done(x);return;}
  sent=mine;S=x;cur=0;
  box.innerHTML='<div class="sent"><p>這是連結裡的比較表。你這支手機原本就有一張，還在，沒有被蓋掉。想改這張的內容，先按「改用這一張」。</p><div class="acts"><button type="button" class="btn">回到我原本的</button><button type="button" class="btn ghost">改用這一張</button></div></div>';
  var b=box.querySelectorAll('button');b[0].onclick=function(){done(mine);};b[1].onclick=function(){if(confirm(T('改用這一張，你原本那張就會被換掉。')))done(S);};
  $('saved').textContent='';refresh();
}
function refresh(){[0,1,2].forEach(function(j){$('l'+j).value=S.l[j];});fill();draw();}
refresh();if(filled(S).length)save();
open();addEventListener('hashchange',open);document.addEventListener('i18n',draw);
$('mini').onclick=function(e){e.preventDefault();$('cmp').scrollIntoView({behavior:'smooth',block:'start'});};
if(window.IntersectionObserver)new IntersectionObserver(function(x){$('mini').classList.toggle('off',x[0].isIntersecting||x[0].boundingClientRect.top<0);}).observe($('cmp'));
})();
