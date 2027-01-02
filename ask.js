/* 直接問(ask.html):客人用說的或打字,從網站自己的內容找答案。
   沒有後台、沒有 AI 服務,問的內容不會傳出去;查不到就說查不到,不湊答案。
   順序:聽到數字先試算 → 有國名就去那一國的頁面抓 → 台灣題庫(ask-data.js) → 全站搜尋 → 請他直接找何文正。 */
(function(){
'use strict';
var S=window.SiteSearch,N=S.norm,$=function(i){return document.getElementById(i);},W=1e4;
var log=$('log'),box=$('say'),st=$('mst'),mic=$('mic'),rec=null,asked=[],ctx={},turn=0;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function re(s){return new RegExp(N(s));}
function has(q,s){return re(s).test(q);}
function fmt(n){return Math.round(n).toLocaleString('en-US');}
function wan(y){var n=Math.round(y/W);return n>=10000?(Math.floor(n/10000)+' 億'+(n%10000?' '+fmt(n%10000)+' 萬':'')):fmt(n)+' 萬';}
function ab(y){return Math.round(y/W)>0?'約 '+wan(y):'0';}
function txt(e){return e?e.textContent.replace(/\s+/g,' ').trim():'';}

/* ---------- 聽懂數字 ---------- */
var CN={'零':0,'〇':0,'一':1,'二':2,'兩':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9},UN={'十':10,'百':100,'千':1000};
function num(s){
  s=s.replace(/[,，\s]/g,'');if(/^[\d.]+$/.test(s))return parseFloat(s);
  var t=0,c=0,last=0,u=1,digit=false;
  for(var i=0;i<s.length;i++){
    if(UN[s[i]]){u=UN[s[i]];t+=(c||1)*u;c=0;digit=false;last=u;}
    else if(/\d/.test(s[i])){var m=s.slice(i).match(/^[\d.]+/)[0];c=parseFloat(m);i+=m.length-1;digit=true;}
    else if(CN[s[i]]!=null){c=digit?c*10+CN[s[i]]:CN[s[i]];digit=true;if(s[i]==='零')last=0;}
  }
  /* 「一千五」=1500 */
  return t+(c&&last>=100&&i===s.length&&CN[s[s.length-1]]?c*last/10:c);
}
var D='[\\d.,]*[\\d零一二两三四五六七八九十百千]+';
/* 把話裡的金額(萬、億)找出來,回傳 [{v 元,i,e}] */
function amounts(q){
  var out=[],m,r=new RegExp('('+D+')\\s*亿\\s*(?:('+D+')\\s*万?)?|('+D+')\\s*万','g');
  while((m=r.exec(q))){
    var v=m[3]!=null?num(m[3])*W:num(m[1])*1e8+(m[2]?num(m[2])*(/^[一二两三四五六七八九]$/.test(m[2])?1000:1)*W:0);
    if(v>0)out.push({v:v,i:m.index,e:m.index+m[0].length});
  }
  /* 「賣一千八」「賣 1800」:沒說萬,當成萬 */
  r=new RegExp('(?:卖|买|开价)\\s*([一二两三四五六七八九]千[一二三四五六七八九]?百?(?:[一二三四五六七八九]十?)?|[\\d,]{3,6})(?![\\d,万亿年千百坪元块.])','g');
  while((m=r.exec(q))){var e=m.index+m[0].length,s0=e-m[1].length;if(!out.some(function(x){return x.i<=s0&&x.e>=s0;}))out.push({v:num(m[1])*W,i:s0,e:e});}
  return out.sort(function(x,y){return x.i-y.i;});
}
var ROLE=[['price','卖|值|成交|开价|市价|行情|现在值|出价'],['cost','买|当初|原价|成本|购入|入手'],['loan','贷款|房贷|还欠|欠银行|贷'],['cash','手上|现金|自备|存款|头期|准备了|只有'],['income','月薪|收入|薪水|月入']];
function facts(q){
  var f={},a=amounts(q);if(a.length)f.any=a[0].v;
  var used=0;
  a.forEach(function(x,k){
    var b=q.slice(k?Math.max(used,a[k-1].e):0,x.i),n=q.slice(x.e,k<a.length-1?a[k+1].i:q.length),best=null;
    b=b.split(/[,，。、;；]/).pop();n=n.split(/[,，。、;；]/)[0];
    var post=n.match(/^\s*(?:块|元|左右|多)*\s*(买的|买进|买|卖掉|卖出|卖|的?房贷|的?贷款|的?现金|的?存款)/);
    /* 「900 萬買的」看後面;「想買 1200 萬的房子」看前面 */
    if(/^\s*(元|块)?的?(房子|房|公寓|大楼|透天|物件)/.test(n)&&!/(卖|买)/.test(b))best='cost';
    if(!best&&post&&!/^\s*买得/.test(n)&&(/买的|买进/.test(post[1])||!/(卖|买|贷款|房贷|手上|现金|薪|薪水|收入)[^\d]{0,3}$/.test(b)))ROLE.some(function(r){if(new RegExp(r[1]).test(post[1])){best=r[0];used=x.e+post[0].length;return true;}});
    if(!best){var bd=99;ROLE.forEach(function(r){var m,g=new RegExp(r[1],'g');while((m=g.exec(b))){var d=b.length-m.index-m[0].length;if(d<bd){bd=d;best=r[0];}}});}
    if(!best){var nd=99;ROLE.forEach(function(r){var p=n.search(new RegExp(r[1]));if(p>=0&&p<nd){nd=p;best=r[0];}});}
    if(best&&f[best]==null)f[best]=x.v;else if(!best)f.other=x.v;
  });
  var y=q.match(/民国\s*(\d{2,3}|[一二三四五六七八九十百零]+)\s*年/),c=q.match(/(?:^|[^\d])((?:19|20)\d\d)\s*(?:年|买)/),now=new Date().getFullYear();
  var yr=y?num(y[1])+1911:c?+c[1]:0;
  if(yr>1945&&yr<=now)f.year=yr;
  else{var r=new RegExp('(屋龄|贷款|房贷|房龄|再|过|分)?\\s*('+D+')\\s*年(?!级)(半|多)?(前|的?老屋|的?房子|的?贷款)?','g'),m;
    while((m=r.exec(q))){if(m[1]||/老屋|贷款/.test(m[4]||''))continue;var v=num(m[2]);if(v>0&&v<80){f.years=v+(m[3]==='半'?.5:0);break;}}}
  if(has(q,'出租|租給|租人|營業'))f.home=false;
  else if(has(q,'自住|設籍|戶籍|自己住|住了'))f.home=true;
  if(has(q,'繼承|贈與|過戶給我'))f.got=true;
  return f;
}
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}

/* ---------- 試算:用網站同一套計算引擎 ---------- */
function calcSell(f){
  var now=new Date(),heard=f.price?['賣 '+wan(f.price)]:[];
  if(f.cost)heard.push('當初 '+wan(f.cost)+'買');
  if(f.years)heard.push('持有 '+f.years+' 年');else if(f.year)heard.push(f.year+' 年買的');
  if(f.loan)heard.push('貸款還有 '+wan(f.loan));
  var A={q:'賣掉大概要繳多少、拿回多少',heard:heard.join('，'),src:[['賣房稅費試算','tools/sell.html?price='+Math.round(f.price/W)]],more:['土地增值稅怎麼算','賣掉再買可以退稅嗎'],c:'簽委託、收斡旋之前，先把這份傳給我。我跟你一起對過數字，再決定賣不賣、賣多少。'};
  if(f.got){A.lines=['繼承或別人送的房子，買價和年數的算法不一樣，用說的算容易錯，我不想給你一個錯的數字。','請到賣房稅費試算選「繼承來的」或「別人贈與的」，或直接把狀況傳給我。'];A.more=['繼承來的房子要賣，稅怎麼算','賣房子要扣哪些錢'];return A;}
  var need=[];if(!f.price)need.push('想賣多少');if(!f.cost)need.push('當初多少錢買');if(!f.years&&!f.year)need.push('買幾年了');
  if(need.length){A.lines=['我記下了。再跟我說'+need.join('、')+'，就能先幫你算一個大概。','例如：「'+[f.price?'':'想賣 1500 萬',f.cost?'':'900 萬買的',f.years||f.year?'':'住了 8 年'].filter(Boolean).join('，')+'」。'];A.wait=1;return A;}
  var a;
  if(f.years){a=new Date(now);a.setMonth(a.getMonth()-Math.round(f.years*12));}else a=new Date(f.year,6,1);
  if(a>now)a=new Date(now.getFullYear(),0,1);
  var i={acq:iso(a),sell:iso(now),how:'buy',city:'oth',res:true,selfH:false,own:1,cost:f.cost,improve:0,debt0:0,loss:0,agent:4,esc:.03,scr:1.5*W,other:0,loan:f.loan||0,lman:true,mtax:0,minc:0,hval:0,hval0:0,landNow:0,marg:.12,oldMode:'real',oldPct:0,area:0,num:1,den:1,now:0,prev:0,cpi:0,urban:true};
  var o=E.sell(i),r=o.at(f.price);
  A.calc=[['成交價',wan(f.price)]];
  var fee=['仲介費、履約保證、代書費（仲介費先抓最高 4%）','約 '+wan(r.fee)];
  if(!o.isNew){
    A.calc.push(fee);if(f.loan)A.calc.push(['剩下的貸款',wan(f.loan)]);
    A.calc.push(['扣完大約剩（稅還沒扣）','約 '+wan(f.price-r.fee-(f.loan||0)),1]);
    A.lines=['2015 年底以前買的，不用繳房地合一稅。土地增值稅，還有房屋那部分的所得稅，上面還沒扣。'+(a.getFullYear()===2015?'剛好在交界，要看謄本上的登記日期。':''),'這兩項要看土地謄本和房屋稅單，填進試算頁就會算出來。'];
    return A;
  }
  A.calc.push(['房地合一稅（持有'+(o.over(10)?'超過 10 年':o.over(5)?'超過 5 年':o.over(2)?'超過 2 年':' 2 年以內')+'，稅率 '+Math.round(o.rate*100)+'%）',ab(r.ht)]);
  A.calc.push(fee);if(f.loan)A.calc.push(['剩下的貸款',wan(f.loan)]);
  A.calc.push(['扣完大約剩（土地增值稅還沒扣）','約 '+wan(r.net),1]);
  A.lines=[];
  if(r.n.gain<=0)A.lines.push('照這個數字沒有賺到錢，房地合一稅是 0，但賣完 30 天內還是要申報。');
  if(r.ht>0&&f.home!==false){
    if(o.over(6)){i.selfH=true;var p=E.sell(i).at(f.price);A.lines.push('如果你有在這裡設籍住滿 6 年、沒出租也沒營業，房地合一稅會變成'+(p.ht>0?'約 '+wan(p.ht):' 0')+'，差很多，先確認戶籍。');}
    else A.lines.push('設籍自住滿 6 年再賣，賺的錢 400 萬以內免稅。你還沒滿，不急的話可以先算一下時間。');
  }
  if(f.home===false)A.lines.push('有出租過的話，自住的優惠可能用不到，我先照一般稅率算。');
  if([2,5,6,10].indexOf(f.years)>=0)A.lines.push(f.years+' 年剛好在分界上，差一天稅就差很多。簽約前一定要對過謄本上的登記日期。');
  A.lines.push('土地增值稅要看土地謄本才算得出來。裝修、契稅有留單據的話，稅還會再少一點。');
  if(!f.years)A.lines.push('月份我先抓 7 月，稅率看的是登記日期，剛好在 2 年、5 年、10 年邊緣的要對過謄本。');
  return A;
}
function calcBuy(f){
  var P=f.price||f.cost||f.other,i={plan:'bank',city:'oth',price:P,hval:0,land:0,decl:0,ltv:80,rate:2.5,years:30,grace:0,agent:2,esc:.03,scr:0,other:0,deco:0,books:2,income:0,debt:0,saved:f.cash||0},o=E.buy(i);
  var A={q:'買 '+wan(P)+'的房子，要準備多少',heard:'買 '+wan(P)+(f.cash?'，手上有 '+wan(f.cash):'')+(f.income?'，每月收入 '+wan(f.income):''),src:[['買房總花費與房貸','tools/buy.html']],more:['青安貸款的條件','買老屋要注意什麼','房子每年要繳什麼稅'],c:'付斡旋金或簽約之前，把物件傳給我。行情、合約和格局，我陪你看過再決定。'};
  var agent=o.agent+o.esc,need=o.down+agent;
  A.calc=[['自備款（先抓貸款 8 成）',wan(o.down)],['仲介費、履約保證（先抓最高 2%）','約 '+wan(agent)],['先準備的現金','約 '+wan(need),1],['每個月房貸（30 年、利率 2.5%）','約 '+fmt(Math.round(o.L.after/100)*100)+' 元']];
  A.lines=[];
  if(f.cash)A.lines.push(f.cash>=need?'照這樣抓，手上的錢夠付自備款和仲介費，還剩約 '+wan(f.cash-need)+'，再留給契稅、代書費和整理房子。':'照這樣抓，還差約 '+wan(need-f.cash)+'。可以看總價低一點的，或先問銀行能不能貸高一點。');
  if(f.income)A.lines.push('房貸大約佔月收入 '+Math.round(o.L.after/f.income*100)+'%。');
  A.lines.push('契稅、代書費、裝潢還沒算進去。能貸幾成、利率多少，以銀行核准的為準。');
  return A;
}
function calcLoan(v){
  var m=function(y){return '約 '+fmt(Math.round(E.loan(v,y,0,function(){return 2.5;}).after/100)*100)+' 元';};
  return {q:'貸款 '+wan(v)+'，每個月要繳多少',heard:'貸款 '+wan(v),calc:[['分 20 年',m(20)],['分 30 年',m(30),1],['分 40 年',m(40)]],lines:['利率先用 2.5% 抓，沒有算寬限期。實際利率和年限，以銀行核准的為準。'],src:[['買房總花費與房貸','tools/buy.html']],more:['青安貸款的條件','買房要準備多少錢','銀行鑑價跟行情一樣嗎'],c:'簽約前，把物件和你的收入狀況跟我說，我陪你看負擔得起多少。'};
}
function calcCan(v){
  var p=v/(.2+.0203);
  return {q:'手上有 '+wan(v)+'，大概能買到多少',heard:'手上有 '+wan(v),calc:[['總價上限（貸款 8 成）','約 '+wan(Math.floor(p/(10*W))*10*W),1],['每個月房貸（30 年、利率 2.5%）','約 '+fmt(Math.round(E.loan(p*.8,30,0,function(){return 2.5;}).after/100)*100)+' 元']],lines:['這是把錢全部用在自備款和仲介費的上限。契稅、代書費、裝潢和生活預備金都還沒留，實際要抓低一點。','還要看你的收入，銀行會不會貸到 8 成。跟我說月薪，再幫你看房貸佔幾成。例如：「想買 '+fmt(Math.floor(p*.85/(100*W))*100)+' 萬的房子，月薪 8 萬」。'],src:[['買房總花費與房貸','tools/buy.html']],more:['青安貸款的條件','買老屋要注意什麼'],c:'付斡旋金或簽約之前，把物件傳給我。行情、合約和格局，我陪你看過再決定。'};
}
function calcGift(v){
  var y=new Date().getFullYear(),yy=y>=2027?2027:2026,ex=E.R.gift[yy].ex,one=E.giftTax(v-ex),two=E.giftTax(v/2-ex)*2;
  return {q:'給 '+wan(v)+'，要繳多少贈與稅',heard:'要給 '+wan(v),calc:[['一個人給，一次給完',ab(one)],['爸爸媽媽各給一半',ab(two)]],
    lines:[yy+' 年每個人可以送出 '+wan(ex)+'元免稅，看的是給的人，不是收的人。','金額大的話，分幾年給可以更省。房子和土地要用公告現值算，不是用市價。','過世前 2 年內給配偶、子女的，會算回遺產。'],src:[['分年贈與規劃','tools/gift.html']],more:['房子現在給孩子，還是以後再傳？','遺產稅免稅額多少'],c:'要分幾年、誰給誰，先跟我說你家的狀況，我陪你排。'};
}

/* ---------- 各國:直接從那一國的頁面抓,頁面改了這裡就跟著改 ---------- */
var C={japan:['日本','日本|東京|大阪|京都|福岡|北海道'],malaysia:['馬來西亞','馬來西亞|大馬|吉隆坡|檳城|新山|雪蘭莪'],thailand:['泰國','泰國|曼谷|清邁|芭達雅|普吉'],vietnam:['越南','越南|胡志明|河內|峴港'],philippines:['菲律賓','菲律賓|馬尼拉|宿霧'],singapore:['新加坡','新加坡|星國'],australia:['澳洲','澳洲|澳大利亞|雪梨|墨爾本|布里斯本'],newzealand:['紐西蘭','紐西蘭|新西蘭|奧克蘭'],canada:['加拿大','加拿大|溫哥華|多倫多'],uk:['英國','英國|倫敦|曼徹斯特'],usa:['美國','美國|加州|洛杉磯|紐約|德州|佛州|西雅圖'],dubai:['杜拜','杜拜|迪拜|阿聯']};
var OTHER='韓國|首爾|中國|大陸|香港|澳門|法國|德國|義大利|西班牙|葡萄牙|希臘|印尼|峇里島|柬埔寨|緬甸|寮國|印度|土耳其|荷蘭|瑞士|巴拿馬|墨西哥|巴西|關島|帛琉|蒙古|埃及|沙烏地';
var DOC={};
function page(p){return DOC[p]||(DOC[p]=fetch(S.root+p).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(h){return new DOMParser().parseFromString(h,'text/html');}).catch(function(e){delete DOC[p];throw e;}));}
function stage(d,name){
  var s=[].filter.call(d.querySelectorAll('details.lawstage'),function(x){return txt(x.querySelector('summary')).indexOf(name)===0;})[0];
  return s?[].map.call(s.querySelectorAll('tbody tr'),function(r){var c=r.children;return [txt(c[0]),txt(c[1])];}):[];
}
function parts(x){return x.innerHTML.split(/<br\s*\/?>/i).map(function(h){var e=new DOMParser().parseFromString(h,'text/html').body;return txt(e);}).filter(Boolean);}
function item(d,name){
  var l=[].filter.call(d.querySelectorAll('.list li'),function(x){return txt(x.querySelector('b'))===name;})[0];if(!l)return [];
  l=l.cloneNode(true);l.querySelector('b').remove();return parts(l);
}
function byTitle(d,sel,t){return [].filter.call(d.querySelectorAll(sel),function(x){return txt(x).indexOf(t)===0;})[0];}
var GO={ways:'誰可以買',fee:'稅費一覽',list:'全家移居要考慮的事',area:'哪裡好住、哪裡要小心',step:'簽約到拿權狀，一步一步',deal:'成交價怎麼查',avoid:'這幾件事一定要避開'};
/* t:小標;w:客人的說法;f:從頁面抓什麼。由上往下,先中的先用 */
var INTENT=[
 {t:'小孩讀書',w:'讀書|上學|學校|念書|學費|國際學校|小學',go:'list',li:'小孩讀書'},
 {t:'看病',w:'看病|醫療|健保|醫院|醫生',go:'list',li:'看病'},
 {t:'生活開銷',w:'生活費|開銷|物價|花費多少生活',go:'list',li:'生活開銷'},
 {t:'過世或贈與',w:'遺產|繼承|過世|贈與|留給|給小孩|給孩子',go:'fee',st:'過世或贈與的時候'},
 {t:'貸款',w:'貸款|房貸|利率|借錢',go:'ways',loan:1},
 {t:'居留、簽證',w:'第二家園|退休|居留|簽證|移民|移居|永住|綠卡|長住|身分',go:'list',li:'居留身分'},
 {t:'哪裡好住',w:'哪一區|哪區|哪裡|地段|治安|安全|好住|住哪|區域',go:'area',area:1},
 {t:'要避開的事',w:'注意|小心|避開|陷阱|風險|被騙|詐騙|糟糕',go:'avoid',avoid:1},
 {t:'買的流程',w:'流程|步驟|怎麼買|手續|多久',go:'step',step:1},
 {t:'成交價怎麼查',w:'成交價|實價|行情|怎麼查|房價',go:'deal',deal:1},
 {t:'賣的時候',w:'賣',go:'fee',st:'賣的時候'},
 {t:'出租的時候',w:'出租|租金|收租|租人|房東|包租|投報',go:'fee',st:'出租的時候'},
 {t:'每年要繳的',w:'每年|持有|房屋稅|管理費|養',go:'fee',st:'持有的時候'},
 {t:'買的時候',w:'稅|費用|多少錢|要付|花多少|印花',go:'fee',st:'買的時候'},
 {t:'誰可以買',w:'可以買|能買|能不能|可不可以|買得到|資格|限制|外國人|台灣人|土地|公寓|買',go:'ways',who:1},
 {t:'工作做生意',w:'工作|做生意|開公司|創業',go:'list',li:'工作做生意'}
];
function follow(n,skip){return ['可以買嗎','買的時候要繳什麼稅','賣的時候要繳什麼稅','有什麼要避開的事','哪裡好住','小孩讀書','居留、簽證'].filter(function(x){return !skip||x.indexOf(skip)<0;}).slice(0,5).map(function(x){return n+x;});}
function country(k,q){
  var n=C[k][0],p='global/'+k+'.html',rest=q;C[k][1].split('|').forEach(function(w){rest=rest.split(N(w)).join(' ');});
  /* 「台灣的房子賣掉,去日本買」問的是買 */
  rest=rest.replace(/台湾[^去到]*卖[^去到]*(?=[去到])/,' ');
  var it=INTENT.filter(function(x){return has(rest,x.w);})[0];
  return page(p).then(function(d){
    var A={src:[[n,p]],lines:[],more:follow(n),c:'付訂金之前，把物件資料傳給我。規定、要繳的稅、匯款的順序，我陪你對過一遍再付。'},go=it&&GO[it.go];
    if(!it){
      A.q='買'+n+'的房子，先知道這幾件事';A.lines=[txt(d.querySelector('.lead'))].concat([].slice.call(d.querySelectorAll('.keys .key p'),0,3).map(txt));return A;
    }
    A.q=n+'：'+it.t;A.src=[[n+' › '+go,p+'#go='+encodeURIComponent(go)]];A.more=follow(n,it.t.slice(0,3));
    if(it.st){A.calc=stage(d,it.st).slice(0,6);A.lines=[it.st==='賣的時候'||it.st==='出租的時候'?'這是人住在國外的算法。每一項的條件和例外，頁面上有寫。':'每一項的條件和例外，頁面上有寫。'];if(!A.calc.length)A.lines=[];}
    else if(it.li)A.lines=item(d,it.li);
    else if(it.who){
      var who=/大陆|中国/.test(q)?'中國':/香港|港澳|澳门/.test(q)?'港澳':'台灣',b=[].filter.call(d.querySelectorAll('.lw'),function(x){return txt(x.querySelector('b')).indexOf(who)===0;})[0];
      A.q=n+'：拿'+(who==='中國'?'中國大陸':who)+'護照可以買嗎';if(b)A.lines=[txt(b.querySelector('p'))];
      A.lines=A.lines.concat([].slice.call(d.querySelectorAll('.lawrules li'),0,2).map(txt));
    }
    else if(it.loan)A.lines=[].map.call(d.querySelectorAll('.lawrules li,.keys .key p,.lead'),txt).concat([].map.call(d.querySelectorAll('.list li,.lawavoid li p'),txt)).filter(function(x){return x.indexOf('貸')>=0;}).slice(0,3);
    else if(it.avoid)A.lines=[].slice.call(d.querySelectorAll('.lawavoid li'),0,4).map(function(x){return txt(x.querySelector('b'))+'：'+txt(x.querySelector('p'));});
    else if(it.area){
      A.calc=[];var h=byTitle(d,'h2',GO.area),sec=h&&h.closest('section'),city='',want='';
      C[k][1].split('|').slice(1).forEach(function(w){if(q.indexOf(N(w))>=0)want=w;});
      if(sec)[].forEach.call(sec.querySelectorAll('h3.city,.zone'),function(z){if(z.matches('h3'))city=txt(z);else if((!want||city.indexOf(want)>=0||A.none)&&A.lines.length<4&&!z.matches('.busy'))A.lines.push((city?city+'，':'')+txt(z.querySelector('h4'))+'：'+txt(z.querySelector('p')));});
      if(want&&!A.lines.length)[].slice.call(sec?sec.querySelectorAll('.zone.safe,.zone.care'):[],0,2).forEach(function(z){A.lines.push(txt(z.querySelector('h4'))+'：'+txt(z.querySelector('p')));});
    }
    else if(it.step||it.deal){
      var s=byTitle(d,'details.lawmore summary',go),x=s&&s.parentElement;
      if(x&&it.step){A.calc=[].slice.call(x.querySelectorAll('tbody tr'),0,8).map(function(r){return [txt(r.children[0]),txt(r.children[1])];});}
      else if(x)A.lines=[].slice.call(x.querySelectorAll('.in p'),0,2).map(txt);
    }
    if(!A.lines.length&&!(A.calc&&A.calc.length))return null;
    return A;
  });
}
/* 帶爸媽過去:答案在那一國的移居問答頁 */
var PARENT='爸媽|父母|爸爸|媽媽|長輩|公婆|岳父';
function parent(k){
  var n=C[k][0],p='global/move/'+k+'.html';
  return page(p).then(function(d){
    var s=[].filter.call(d.querySelectorAll('details.lawmore summary'),function(x){return /爸媽/.test(txt(x.querySelector('b')));})[0];if(!s)return null;
    return {q:n+'：可以帶爸媽嗎',lines:[txt(s.querySelector('i'))].concat([].map.call(s.parentElement.querySelectorAll('.in p:not(.fr)'),txt)),src:[[n+'移居問答',p]],more:['哪一國可以帶爸媽一起去？'].concat(follow(n).slice(0,3)),c:'爸媽幾歲、有沒有在看病，先跟我說。這兩件事會決定去哪一國。'};
  });
}
function faq(t){
  return page('global/faq.html').then(function(d){
    var s=[].filter.call(d.querySelectorAll('.qa summary'),function(x){return txt(x).indexOf(t.faq)>=0;})[0];if(!s)return null;
    var p=s.parentElement.querySelector('.ans p:not(.from)'),c=s.cloneNode(true),n=c.querySelector('.n');if(n)n.remove();
    return {q:txt(c).replace(/\?/g,'？'),lines:parts(p),src:[['海外買房常見問題','global/faq.html#go='+encodeURIComponent(txt(c))]].concat(t.s||[]),more:t.m,c:'付訂金之前，把物件資料傳給我。規定、要繳的稅、匯款的順序，我陪你對過一遍再付。'};
  });
}

/* ---------- 台灣題庫:哪一題的說法最像 ---------- */
var KEYS=ASK_TOPICS.map(function(t){return t.k.map(function(k){return k.split('+').map(function(g){return g.split('/').map(N);});});});
function rank(q){
  return ASK_TOPICS.map(function(t,i){
    var best=0;if(t.no&&has(q,t.no))return {t:t,s:0};KEYS[i].forEach(function(gs){var s=0,ok=gs.every(function(g){var m=0;g.forEach(function(w){if(q.indexOf(w)>=0&&w.length>m)m=w.length;});s+=m;return m;});if(ok)s+=(gs.length-1)*1.5;if(ok&&s>best)best=s;});
    if(t.q&&N(t.q).replace(/[？?，,]/g,'')===q.replace(/[？?，,\s]/g,''))best=99;
    return {t:t,s:best};
  }).filter(function(x){return x.s;}).sort(function(a,b){return b.s-a.s;});
}
function topic(t){return t.faq?faq(t):Promise.resolve({q:t.q,lines:t.a,src:t.s,more:t.m,c:t.c});}

/* ---------- 外文:題庫只有中文。聽關鍵字,帶到已經翻好的那幾頁;對不上就請客人直接傳給我 ---------- */
var FL={en:'en-US',ja:'ja-JP',ko:'ko-KR',vi:'vi-VN',fil:'fil-PH'};
function fl(){var l=window.I18N?I18N.lang():'';return FL[l]?l:'';}
function T(x){return fl()?I18N.T.apply(null,arguments):x;}
var FC={japan:'japan|tokyo|osaka|kyoto|日本|東京|大阪|京都|일본|도쿄|오사카|nhật|hapon',malaysia:'malaysia|kuala lumpur|penang|johor|マレーシア|말레이시아|mã lai',thailand:'thailand|thai|bangkok|phuket|タイ(?!ミング|プ)|태국|방콕|thái lan',vietnam:'vietnam|viet nam|hanoi|ho chi minh|ベトナム|베트남|việt nam|hà nội|hồ chí minh',philippines:'philippines|philippine|manila|cebu|フィリピン|필리핀|pilipinas|maynila',singapore:'singapore|シンガポール|싱가포르',australia:'australia|sydney|melbourne|brisbane|オーストラリア|호주|úc(?![a-z])',newzealand:'new zealand|auckland|ニュージーランド|뉴질랜드',canada:'canada|toronto|vancouver|カナダ|캐나다',uk:'britain|england|united kingdom|(?:^|\\W)uk(?!\\w)|london|イギリス|英国|영국|anh quốc|nước anh',usa:'america|united states|(?:^|\\W)usa?(?!\\w)|california|new york|アメリカ|米国|미국|nước mỹ|hoa kỳ',dubai:'dubai|ドバイ|두바이'};
var FR=[
 ['farm|農地|農家|농지|nông nghiệp|đất|sakahan|bukid|lupa|(?:^|\\W)land(?!\\w)|土地|토지|땅',[['便宜的農地，便宜在哪裡？','read/farmland.html'],['農地過戶、變建地，要花多少？','tax/land.html'],['這塊農地，能蓋農舍嗎？','tools/farmhouse.html']]],
 ['inherit|passed away|death|died|相続|亡くな|상속|돌아가|thừa kế|qua đời|mất rồi|mana(?!\\w)|pumanaw|namatay',[['家人過世，要照什麼順序辦？','tax/inherit.html'],['以後繼承，要先準備多少錢？','tools/inherit.html'],['繼承登記，自己辦得來嗎？','tools/selfinherit.html']]],
 ['child|children|(?:^|\\W)(?:kids?|son|daughter|gift)(?!\\w)|子ども|子供|贈与|息子|娘|자녀|아이|아들|딸|증여|cho con|tặng|con cái|anak|ibigay|regalo',[['爸媽的房子，要現在過戶嗎？','read/house-to-kids.html'],['換成我家，哪一種比較划算？','tools/transfer.html'],['每年給一點，幾年給得完？','tools/gift.html']]],
 ['renovat|repair|remodel|リフォーム|修理|인테리어|수리|sửa nhà|sửa chữa|pagpapaayos|ayusin',[['裝修報價單，要先看哪裡？','renovation.html']]],
 ['sell|sale|sold|売|매도|팔|매각|(?:^|[^a-zà-ỹ])bán|benta',[['我的房子賣掉，拿得回多少？','tools/sell.html'],['賣 1,600 萬，為什麼只拿回 775 萬？','read/sell-net.html'],['我家附近，最近實際賣多少？','tools/value.html']]],
 ['abroad|overseas|海外|国外|해외|nước ngoài|ibang bansa',[['12 國裡，哪幾國買得到？','global/compare.html'],['買之前，最常卡在哪裡？','global/guide.html'],['別人都問了什麼？','global/faq.html']]],
 ['tax|税|세금|thuế|buwis',[['買了以後，每年要繳多少稅？','tools/hold.html'],['地價稅，你家適用便宜的那一種嗎？','tools/landtax.html'],['我的房子賣掉，拿得回多少？','tools/sell.html']]],
 ['buy|purchase|mortgage|loan|down payment|買|購入|ローン|매수|사고|살 |구입|대출|(?:^|[^a-zà-ỹ])mua|vay|bibili|bumili|bilhin|utang',[['手上的錢，買這間夠不夠？','tools/buy.html'],['這一區的房子，實際賣多少？','tools/value.html'],['我怎麼看一間房子','read/how-i-look.html']]]
];
/* 外國護照在台灣買房,問的人多,答案直接寫出來 */
var FX='foreign|passport|nationality|外国人|パスポート|国籍|외국인|여권|국적|người nước ngoài|hộ chiếu|quốc tịch|dayuhan|pasaporte';
function guide(raw,zh){
  var q=raw.toLowerCase().normalize('NFC'),tw=/taiwan|台湾|대만|đài loan/.test(q),A={lines:[],src:[],more:[]};
  function hit(p){return new RegExp(p).test(q);}
  var cs=zh?Object.keys(C).filter(function(k){return has(N(zh),C[k][1]);}):Object.keys(FC).filter(function(k){return hit(FC[k]);});
  if(hit(FX)&&!/abroad|overseas|海外|해외/.test(q)||tw&&cs.length){
    if(!cs.length||tw){var t=ASK_TOPICS.filter(function(x){return x.id==='foreign';})[0];A.q=t.q;A.lines=t.a;A.src=[['內政部名單（PDF）',t.s[0][1]]];return A;}
  }
  if(cs.length){
    A.q='這幾頁有你要的答案';A.lines=['付訂金之前，把物件資料傳給我，我陪你對過一遍再付。'];
    cs.slice(0,3).forEach(function(k){A.src.push([C[k][0],'global/'+k+'.html'],['搬去'+C[k][0],'global/move/'+k+'.html']);});A.src.push(['稅法總覽','global/tax.html']);return A;
  }
  var z={'當初 900 萬買，住了 8 年，想賣 1500 萬':4,'想買 1200 萬的房子，手上有 300 萬':7,'房子要現在過戶給小孩嗎':2,'爸爸過世，房子要怎麼辦':1}[zh],r=z!=null?[FR[z]]:FR.filter(function(x){return hit(x[0]);}).slice(0,2);
  if(!r.length)return {q:'這一題直接問我比較快',miss:1,lines:['這裡聽不懂的，我看得懂。把問題傳給我，用你的語言寫就好。'],src:[],more:[]};
  A.q='這幾頁有你要的答案';A.lines=['先看這幾頁。打開試算，可以填你自己的數字。'];
  r.forEach(function(x){A.src=A.src.concat(x[1]);});A.src=A.src.filter(function(x,i,l){return l.map(function(y){return y[1];}).indexOf(x[1])===i;}).slice(0,4);return A;
}

/* ---------- 決定怎麼回 ---------- */
var NOANS='離婚|預售|凶宅|漏水|都更|危老|法拍|違約|糾紛|官司|被告|提告|租客|房客|鄰居|斡旋金|訂金|退訂|查封|信託|借名|人頭|公司名義|租約|轉讓|換約|壁癌';
/* 沒有現成答案的題目,只有這裡列的才附相關段落 */
var NEAR=[['漏水|壁癌',[['裝修 › 買老屋，簽約前先看什麼？','renovation.html#go='+encodeURIComponent('買老屋，簽約前先看什麼？')]]]];
var IDCARD='人|國籍|籍|護照|配偶|太太|老婆|先生|新娘|新住民';
function answer(raw){
  var q=N(raw).replace(/\s+/g,' '),f=facts(q),cs=Object.keys(C).filter(function(k){return has(q,C[k][1]);}),r=rank(q),top=r[0];
  if(cs.length)ctx={};
  /* 「越南人可以在台灣買房嗎」問的是台灣,不是那一國 */
  if(has(q,'在台灣|買台灣|台灣的房|台灣房')&&has(q,'買')&&!has(q,'台灣人|賣')&&(cs.length||has(q,OTHER))&&has(q,IDCARD))return topic(ASK_TOPICS.filter(function(t){return t.id==='foreign';})[0]);
  if(cs.length===1&&has(q,PARENT)&&!has(q,'遺產|繼承|贈與|過世|過戶'))return parent(cs[0]).then(function(A){if(A){ctx={c:cs[0]};return A;}return country(cs[0],q);});
  var foreign=has(q,'美金|日圓|日幣|歐元|英鎊|澳幣|台幣換|匯');
  /* 出國題之後的短問句:「那貸款呢」接著同一國 */
  if(!cs.length&&ctx.c&&(q.length<=6||q.length<=14&&has(q,'^那|^有什麼|^哪裡|呢[?？]?$'))&&!has(q,'台灣')&&INTENT.some(function(x){return has(q,x.w);})&&(!top||top.s<4||/^那/.test(q)))cs=[ctx.c];
  if(!cs.length&&!foreign){
    var num=f.any,selling=has(q,'賣|值'),waiting=ctx.sell&&(f.cost||f.years||f.year||f.loan||f.price||f.other);
    if((selling&&f.price)||waiting){
      if(waiting){if(f.other){if(!ctx.sell.price&&!f.price)f.price=f.other;else if(!f.cost&&!ctx.sell.cost)f.cost=f.other;}Object.keys(ctx.sell).forEach(function(k){if(f[k]==null)f[k]=ctx.sell[k];});}
      else if(!f.cost&&f.other)f.cost=f.other;
      delete f.other;ctx={sell:f};return Promise.resolve(calcSell(f));
    }
    if(num&&has(q,'給|贈與')&&has(q,'小孩|孩子|兒子|女兒|子女|贈與')&&!has(q,'房子|土地|農地|過戶|賣')){ctx={};return Promise.resolve(calcGift(num));}
    if(f.loan&&!f.price&&!f.cost&&has(q,'每個月|每月|一個月|月付|要繳多少|要還多少')){ctx={};return Promise.resolve(calcLoan(f.loan));}
    if(f.cash&&f.cash===num&&!f.price&&!f.cost&&has(q,'買')&&has(q,'多少錢的|多貴|什麼樣|買得起|能買|可以買')){ctx={};return Promise.resolve(calcCan(f.cash));}
    if((f.price||f.cost||f.other)&&has(q,'買|看中|總價|房貸|自備')&&!has(q,'賣|繼承|過世')&&!f.years&&!f.year){ctx={};return Promise.resolve(calcBuy(f));}
  }
  if(cs.length>1)return page('global/guide.html').then(function(d){
    var rows=[].map.call(d.querySelectorAll('.tbl tbody tr'),function(x){return [].map.call(x.children,txt);}),A={q:cs.map(function(k){return C[k][0];}).join('、')+'，外國人能買什麼',lines:[],src:[['12 國比較','global/compare.html']],more:cs.map(function(k){return C[k][0]+'有什麼要避開的事';}).slice(0,4)};
    cs.forEach(function(k){var w=rows.filter(function(x){return x[0]===C[k][0];})[0];if(w)A.lines.push(w[0]+'：'+w[1]+'。'+w[2]+'。');});
    return A.lines.length?A:null;});
  if(cs.length){ctx={c:cs[0]};return country(cs[0],q);}
  var o=q.match(re(OTHER));
  if(o&&!(top&&top.s>=6)&&!has(q,'台灣')){var name=OTHER.split('|').filter(function(x){return N(x)===o[0];})[0];
    return Promise.resolve({q:name+'的資料，我還沒整理',miss:1,lines:['網站上目前有 12 國：'+Object.keys(C).map(function(k){return C[k][0];}).join('、')+'。','沒查過的我不亂講。把你想問的傳給我，我去查清楚再回你。'],more:['哪一國外國人可以買','買海外房子錢怎麼匯出去']});}
  ctx={};
  /* 網站沒寫過的題目,別拿相近的來充數 */
  if(has(q,NOANS)&&!has(q,'海外|國外')&&!(top&&top.s===99))return Promise.resolve(null);
  if(top&&top.s>=2){return topic(top.t).then(function(A){if(!A)return null;if(top.s<99)A.near=r.slice(1,3).filter(function(x){return x.s>=top.s*.6&&x.t.q;}).map(function(x){return x.t.q;});if(/^(sell|buy)$/.test(top.t.id))ctx=top.t.id==='sell'?{sell:f}:{};return A;});}
  return Promise.resolve(null);
}
/* 題庫沒有:用全站搜尋找相關段落,說清楚這不是答案 */
var ABOUT='房|屋|地|稅|貸|利率|租|買|賣|產|契|約|仲介|過戶|繼承|贈與|保險|車位|公設|社區|法拍|斡旋|訂金|離婚|都更|預售';
function miss(raw){
  if(/^(你好|您好|哈囉|嗨|hi|hello|在嗎|有人在嗎|早安|晚安|謝謝|感謝)[\s啊喔嗎!！。,，]*$/i.test(raw.trim()))return Promise.resolve({q:'你好，想問哪一件事？',lines:['像平常講話那樣說就好，例如想賣房子、想買房子、房子要過給小孩，或想看哪一國。'],src:[],more:['賣房子要扣哪些錢','買房要準備多少錢','房子現在給孩子，還是以後再傳？','哪一國外國人可以買']});
  if(!has(N(raw),ABOUT))return Promise.resolve({q:'這一題直接問我比較快',miss:1,lines:['網站上寫的是房子、土地、稅和海外買房。換個說法再問一次，或把問題傳給我，我看到就回你。'],src:[],more:['賣房子要扣哪些錢','買房要準備多少錢']});
  var q=N(raw),abroad=has(q,'海外|國外|出國|移民|移居'),near=NEAR.filter(function(x){return has(q,x[0]);})[0];
  if(has(q,NOANS)&&!abroad)return Promise.resolve({q:'這一題我沒有現成的答案',miss:1,lines:['每一件的狀況差很多，我不在這裡亂講。把你的狀況傳給我，我查清楚再回你。'].concat(near?['下面這一段有關，可以先看。']:[]),src:near?near[1]:[],more:near?[]:['賣房子要扣哪些錢','我的房子該不該賣？']});
  return S.load().then(function(){return S.find(raw).filter(function(x){return x.cover>.5&&x.e.path!=='ask.html'&&(abroad||!/^(global|news)\//.test(x.e.path));}).slice(0,3);},function(){return [];}).then(function(r){
    return {q:'這一題我沒有現成的答案',miss:1,lines:[r.length?'網站上這幾段可能有關，你先看看。不確定的我不亂講，直接把問題傳給我，我查清楚再回你。':'不確定的我不亂講。可以換個說法再問一次，或直接把問題傳給我，我查清楚再回你。'],src:r.map(function(x){return [[x.e.page,x.e.head].filter(function(s,i,a){return s&&a.indexOf(s)===i;}).join(' › '),S.url(x.e)];}),more:r.length?[]:['賣房子要扣哪些錢','買房要準備多少錢','房子現在給孩子，還是以後再傳？']};
  });
}

/* ---------- 畫面 ---------- */
var hush=function(){try{speechSynthesis.cancel();}catch(e){}};
function draw(raw,A){
  var old=log.querySelector('.last');if(old){old.classList.remove('last');var h=old.querySelector('.hand');if(h)h.remove();}
  var d=el('article','turn last'),you=el('p','you',raw),a=el('div','ans'),h=el('h2','',A.q);h.tabIndex=-1;d.appendChild(you);
  if(A.heard)a.appendChild(el('p','heard','我聽到的是：'+A.heard+'。不對的話，再說一次就好。'));
  a.appendChild(h);
  if(A.calc&&A.calc.length){var t=el('dl','calc');A.calc.forEach(function(r){var w=el('div',r[2]?'sum':'');w.appendChild(el('dt','',r[0]));w.appendChild(el('dd','',r[1]));t.appendChild(w);});a.appendChild(t);}
  A.lines.forEach(function(x){if(x)a.appendChild(el('p','',x));});
  if(A.src&&A.src.length){var s=el('p','from',A.miss?'可能有關：':A.calc&&A.heard?'自己細算：':'看完整的：');A.src.forEach(function(x){var l=el('a','',x[0]);l.href=/^https?:/.test(x[1])?x[1]:S.root+x[1].replace(/^\.\//,'');s.appendChild(l);});a.appendChild(s);}
  if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
    var b=el('button','read','唸給我聽');b.type='button';b.onclick=function(){
      if(b.dataset.on){hush();return;}
      hush();var u=new SpeechSynthesisUtterance([T(A.q)].concat((A.calc||[]).map(function(r){return r[0]+'，'+r[1];}),A.lines.map(function(x){return T(x);})).join(fl()?'. ':'。'));u.lang=FL[fl()]||'zh-TW';u.rate=.95;
      u.onend=u.onerror=function(){b.textContent='唸給我聽';delete b.dataset.on;};b.textContent='停止';b.dataset.on=1;speechSynthesis.speak(u);};
    a.appendChild(b);}
  d.appendChild(a);
  var more=(A.near||[]).concat(A.more||[]).filter(function(x,i,l){return l.indexOf(x)===i&&asked.indexOf(x)<0;}).slice(0,5);
  var hand=el('div','hand');
  if(more.length){hand.appendChild(el('p','mh',A.near&&A.near.length?'你是不是也想問':'接著可以問'));var g=el('div','opts');more.forEach(function(x){var b=el('button','',x);b.type='button';b.onclick=function(){run(x);};g.appendChild(b);});hand.appendChild(g);}
  var c=el('div','reach');c.appendChild(el('p','',A.c||'每一家的狀況不同，這裡只能說個大概。直接跟我說你的狀況，我陪你看。'));
  var n=el('div','nav'),l=el('a','btn','用 LINE 傳給何文正'),tel=el('a','btn ghost','打 0970-850-319'),af=el('div','after');tel.href='tel:+886970850319';af.hidden=true;af.setAttribute('role','status');
  var msg=function(){if(fl())return T('何文正，你好。我在你的網站上問了：')+'\n'+asked.slice(-5).map(function(x){return '・'+x;}).join('\n')+'\n（從網站「直接問」傳來）';return '何文正，你好。我在你的網站上問了：\n'+asked.slice(-5).map(function(x){return '・'+x;}).join('\n')+(A.miss?'\n網站上沒有答案，想請你幫我看。':'\n\n網站回我的是「'+A.q+'」'+(A.calc&&A.heard?'\n'+A.calc.map(function(r){return r[0]+'：'+r[1];}).join('\n'):'')+'\n想請你幫我看我的狀況。');};
  lineBind(l,msg,af);
  var wa=el('a','btn ghost','用 WhatsApp 傳');wa.target='_blank';wa.rel='noopener';wa.href=waUrl(msg());
  n.appendChild(l);smsBtn(n,msg,'btn ghost');if(WHATSAPP)n.appendChild(wa);n.appendChild(tel);c.appendChild(n);c.appendChild(af);hand.appendChild(c);d.appendChild(hand);
  log.appendChild(d);h.focus({preventScroll:true});d.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
}
function run(raw,zh){
  raw=raw.trim().slice(0,300);if(!raw){box.focus();return;}
  hush();var my=++turn;st.textContent='找答案中…';asked=asked.filter(function(x){return x!==raw;}).concat(raw);
  Promise.resolve().then(function(){if(fl())return guide(raw,zh);return answer(zh||raw).then(function(A){return A||miss(zh||raw);});}).catch(function(){return {q:'現在讀不到資料',miss:1,lines:['可能是網路不穩，等一下再問一次。急的話直接找我。'],more:[]};}).then(function(A){
    if(my!==turn)return;st.textContent='';box.value='';grow();$('start').hidden=true;$('again').hidden=false;draw(raw,A);
  });
}
$('form').addEventListener('submit',function(e){e.preventDefault();run(box.value);});
/* 字變多時,格子跟著變高 */
function grow(){box.style.height='auto';box.style.height=Math.min(box.scrollHeight+2,180)+'px';}
box.addEventListener('input',grow);
box.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();run(box.value);}});
document.querySelectorAll('#start button').forEach(function(b){var z=b.textContent;b.onclick=function(){run(b.textContent,z);};});
/* 換語言:前一種語言的回答收掉,重新問 */
var was='';document.addEventListener('i18n',function(){var l=fl();if(l!==was&&log.firstChild)$('again').click();was=l;});
$('again').onclick=function(){hush();turn++;log.textContent='';asked=[];ctx={};$('start').hidden=false;$('again').hidden=true;st.textContent='';box.value='';window.scrollTo(0,0);};

/* ---------- 用說的(和需求頁同一套處理方式) ---------- */
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,UA=navigator.userAgent,inLine=/Line\//i.test(UA),inApp=/Line\/|Instagram|FBAN|FBAV|FB_IAB|; wv\)/i.test(UA);
var ios=/iPhone|iPad|iPod/.test(UA)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
function keyboard(x){st.textContent=x+'點上面的空白框，再按手機鍵盤上的麥克風，一樣可以用說的。說完按「問」。';box.focus();}
if(!SR||inApp){
  mic.onclick=function(){keyboard('');if(inLine){var a=el('a','',ios?'或用 Safari 打開這一頁':'或用瀏覽器打開這一頁');a.href=S.root+'ask.html?openExternalBrowser=1';st.appendChild(a);}};
}else mic.onclick=function(){
  if(rec){rec.stop();return;}
  hush();var got='',r=rec=new SR(),w;
  function done(){clearTimeout(w);if(rec===r)rec=null;$('mt').textContent='按一下，開始說';mic.classList.remove('on');}
  function quiet(ms){clearTimeout(w);w=setTimeout(function(){if(rec===r&&!got){done();try{r.abort();}catch(e){}keyboard('沒有收到聲音。');}},ms);}
  r.lang=FL[fl()]||'zh-TW';r.interimResults=true;r.continuous=false;r.onstart=function(){quiet(12000);};
  r.onresult=function(e){if(rec!==r)return;got='';for(var i=0;i<e.results.length;i++)got+=e.results[i][0].transcript;box.value=got.slice(0,300);grow();};
  r.onerror=function(e){if(rec!==r)return;done();
    if(e.error==='service-not-allowed'&&ios)st.textContent='iPhone 的「聽寫」可能沒開。到「設定」→「一般」→「鍵盤」，打開「啟用聽寫」，回來再按一次。';
    else if(/not-allowed/.test(e.error)&&ios)st.textContent='這個網站還不能用麥克風。重新整理這一頁再按一次，跳出詢問時選「允許」。';
    else if(/not-allowed/.test(e.error))keyboard('麥克風沒有開。');else if(e.error!=='aborted')keyboard('這次沒有聽到。');};
  r.onend=function(){if(rec!==r)return;done();if(got)run(got);else keyboard('這次沒有聽到。');};
  try{r.start();$('mt').textContent='我在聽，說完按這裡';mic.classList.add('on');st.textContent='停下來一會兒，就會自動幫你找答案。';quiet(30000);}catch(e){done();keyboard('這支手機打不開語音。');}
};
var q0=new URLSearchParams(location.search).get('q');if(q0)run(q0);
window.Ask={answer:answer,facts:function(s){return facts(N(s));},miss:miss,reset:function(){ctx={};}};
})();
