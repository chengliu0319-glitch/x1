/* 稅費計算引擎(2026-12-27)
   只有數字和規則，不碰畫面。稅率、免稅額、門檻都集中在 R,改法令時只改這裡。金額一律是新台幣元。 */
(function(root){
var C=(typeof module!=='undefined'&&module.exports)?require('./cpi.js'):{CPI:root.CPI,CPI_AT:root.CPI_AT};
var W=1e4;
var R={
  estate:{2026:{ex:1333*W,b1:5621*W,b2:11242*W},2027:{ex:1492*W,b1:5621*W,b2:11242*W}},
  gift:{2026:{ex:244*W},2027:{ex:273*W},b1:2811*W,b2:5621*W},
  ded:{spouse:553*W,child:56*W,parent:138*W,disabled:693*W,dep:56*W,funeral:138*W},
  /* 綜合所得稅 115、116 年度級距相同 */
  income:[.05,.12,.20,.30,.40],
  /* start:115、116 年地價稅累進起點地價;th:116 年期房屋稅全國單一自住 1% 的現值門檻;hi:舊制高價住宅總價;
     ex:住家房屋免稅現值(沒寫的用法定 10 萬);other、rent、org:和財政部基準不同的縣市自訂稅率 */
  city:{
    tpe:{start:43957000,th:3091400,muni:1,hi:6000*W,qa:3500*W,ex:109000},
    ntp:{start:7878000,th:2322200,muni:1,hi:4000*W,qa:2500*W,ex:114000},
    tyc:{start:3439000,th:1817100,muni:1,hi:3000*W,qa:2000*W,ex:111000},
    txg:{start:1741000,th:1526400,muni:1,hi:3000*W,qa:2000*W,ex:104000},
    tnn:{start:2195000,th:1565000,muni:1,hi:3000*W,qa:2000*W,ex:114000,other:[.026,.038,.042,.048]},
    khh:{start:4032000,th:2151100,muni:1,hi:3000*W,qa:2000*W,ex:106000},
    hsz:{start:5808000,th:1825500,muni:0,hi:3000*W,qa:2500*W,ex:105000},
    hsq:{start:1765000,th:1791500,muni:0,hi:3000*W,qa:2500*W,ex:111000,rent:.016,org:.015},
    oth:{start:0,th:0,muni:0,hi:2200*W,qa:2000*W}
  },
  /* 青安 3.0:基準利率減碼，第 1～3 年、第 4、5、6 年 */
  qa:{cut:[.5,.5,.5,.375,.25,.125],cap:{gen:1000*W,wed:1200*W,kid:1500*W},ltv:.8,years:40,grace:5}
};
function D(s){var p=String(s||'').split('-').map(Number);if(!(p[0]>1900&&p[1]>=1&&p[1]<=12))return null;return new Date(p[0],p[1]-1,p[2]||1);}
/* 加 y 年;2 月 29 日遇到平年用 2 月 28 日 */
function addY(d,y){var n=new Date(d.getFullYear()+y,d.getMonth(),d.getDate());if(n.getMonth()!==d.getMonth())n=new Date(d.getFullYear()+y,d.getMonth()+1,0);return n;}
function cpiAt(d){var a=C.CPI[d.getFullYear()];return a?a[d.getMonth()]:undefined;}
/* 從 from 到 to 的物價指數(%)。to 比最新公告晚就用最新的；低於 100 以 100 計;1959 年以前沒有資料回傳 null */
function cpi(from,to){
  if(!from)return null;
  var a=cpiAt(from);if(a===undefined)return from.getFullYear()<1959?null:100;
  var b=to?cpiAt(to):undefined;if(b===undefined)b=100;
  return Math.max(100,Math.round(a/b*1000)/10);
}
/* 土地增值稅:inc 漲價總數額、base 調整後前次移轉現值、yrs 持有年數(超過 20/30/40 年減徵) */
function lvit(inc,base,yrs){
  if(!(inc>0))return {tax:0,tier:0};
  var cut=yrs>40?.4:yrs>30?.3:yrs>20?.2:0,r=base>0?inc/base:Infinity;
  if(r<1)return {tax:inc*.2,tier:1};
  if(r<2)return {tax:inc*(.3-.1*cut)-base*(.1*(1-cut)),tier:2};
  return {tax:inc*(.4-.2*cut)-base*(.3*(1-cut)),tier:3};
}
function bracket(n,b1,b2){return n<=0?0:n<=b1?n*.1:n<=b2?n*.15-b1*.05:n*.2-b1*.05-b2*.05;}
function yKey(y){return +y>=2027?2027:2026;}
function estateTax(n,y){var r=R.estate[yKey(y)];return bracket(n,r.b1,r.b2);}
function giftTax(n){return bracket(n,R.gift.b1,R.gift.b2);}
function hrate(over,res){return over(2)?(!res?.35:over(5)?(over(10)?.15:.2):.35):.45;}
/* 地價稅一般用地累進 */
function landTax(v,start){
  if(!(v>0))return 0;if(!(start>0)||v<=start)return v*.01;
  var m=v/start;
  return m<=6?v*.015-start*.005:m<=11?v*.025-start*.065:m<=16?v*.035-start*.175:m<=21?v*.045-start*.335:v*.055-start*.545;
}
function houseRate(use,n,city,hval){
  var c=R.city[city]||R.city.oth;n=Math.max(1,n||1);
  if(use==='one')return c.th&&hval>c.th?.012:.01;
  if(use==='self'||use==='pub')return .012;
  if(use==='rent')return n<=4?(c.rent||.015):n<=6?.02:.024;
  if(use==='biz'||use==='clinic')return .03;
  if(use==='org')return c.org||.02;
  var m=c.other||[.032,.038,.042,.048];if(c.muni)return n<=2?m[0]:n<=4?m[1]:n<=6?m[2]:m[3];
  return n<=1?.026:n<=4?.032:n<=6?.038:.048;
}
/* 賣房。回傳 at(price):同一組條件、換一個成交價重算 */
function sell(i){
  var a=D(i.acq),s=D(i.sell),ok=!!(a&&s&&s>=a),cut=new Date(2016,0,1);
  var ia=i.how==='inh'?D(i.inhAcq):null;if(ia&&a&&ia>=a)ia=null;
  var o={a:a,s:s,ok:ok};
  /* 被繼承人 2015 年底以前取得、2016 年以後才繼承：原則適用舊制。財政部令只寫繼承，受遺贈(beq)照新制算 */
  o.inhOld=!!(!i.beq&&ia&&a&&a>=cut&&ia<cut);
  o.isNew=!a||(a>=cut&&!o.inhOld);
  o.useI=!!(ia&&a&&a>=cut);
  o.hstart=o.useI?ia:a;
  function over(d,k){return ok&&s>addY(d,k);}
  o.over=function(k){return over(o.hstart,k);};
  /* 土地增值稅 */
  var pd=D(i.prevYm)||a;
  o.cpiAuto=pd?cpi(pd,s):null;
  o.cpi=i.cpi>0?i.cpi:(o.cpiAuto||100);
  var ly=!ok||!pd?0:s>addY(pd,40)?41:s>addY(pd,30)?31:s>addY(pd,20)?21:1;
  o.lyrs=ly;
  if(i.lman){o.inc=i.minc;o.lt=i.mtax;o.ltGen=o.ltSelf=i.mtax;o.selfPart=0;}
  else{
    var ar=i.area*(i.den>0?i.num/i.den:0),base=ar*i.prev*o.cpi/100,dv=Math.max(i.now,i.declv||0),inc=Math.max(0,ar*dv-base),g=lvit(inc,base,ly);
    var lim=i.lself==='house'?(i.urban?150:350):(i.urban?300:700),p=ar>0?Math.min(1,lim/ar):0;
    /* 申報移轉現值高於公告現值時:土增稅照申報的算，房地合一稅只能減公告現值的漲價，多出來那段的土增稅改當費用(申報書附表三 ZB3) */
    o.ar=ar;o.declv=dv;o.incD=inc;o.inc=Math.max(0,ar*i.now-base);o.zbR=inc>0?Math.min(1,ar*(dv-i.now)/inc):0;o.base=base;o.tier=g.tier;o.lim=lim;o.selfPart=p;
    o.ltGen=g.tax;o.ltSelf=Math.min(g.tax,inc*p*.1+g.tax*(1-p));
    o.lt=i.lself?o.ltSelf:o.ltGen;o.zb3=o.lt*o.zbR;
  }
  /* 取得成本：繼承、受贈的現值依物價指數調整 */
  var gifted=i.how==='inh'||i.how==='gift';
  o.costCpi=gifted&&a?(cpi(a,s)||100):100;
  o.cost=i.cost*o.costCpi/100+i.improve;
  o.debtX=i.how==='inh'&&!i.beq?Math.max(0,i.debt0-i.cost):0;
  /* 自住 400 萬免稅額按賣出的產權比例算(財政部 2026 年訴願決定) */
  o.free=400*W*(i.own>0&&i.own<1?i.own:1);
  o.selfOK=!!(i.selfH&&i.res&&o.over(6));
  o.rate0=hrate(o.over,i.res);
  o.special=!!(i.spec&&i.res&&!o.over(5)&&o.rate0>.2);
  o.rate=o.selfOK?.1:o.special?.2:o.rate0;
  function newTax(price,exp){
    var gain=price-o.cost-o.debtX-exp-o.inc,t=Math.max(0,gain-(gain>0?i.loss:0));
    t=Math.max(0,t-(o.selfOK?o.free:0));/* 應納稅額不滿 1 元捨去;先買新家再賣的，重購扣抵照附表五 */
    var af=Math.floor(t*o.rate+1e-6),zd=i.newP>0?Math.floor(af*Math.min(1,price>0?i.newP/price:1)+1e-6):0;
    return {gain:gain,taxable:t,af:af,zd:zd,tax:af-zd};
  }
  function oldTax(price,real){
    var tot=i.hval+i.landNow,sh=tot>0?i.hval/tot:0,hi=price>=(R.city[i.city]||R.city.oth).hi,inc,kind;
    if(i.oldMode==='real'){
      kind='real';
      inc=gifted?price*sh-i.hval0*o.costCpi/100-(i.improve+real)*sh:(price-i.cost-i.improve-real)*sh;
    }else if(hi){kind='hi';inc=price*sh*.2;}
    else{kind='std';inc=i.hval*i.oldPct/100;}
    inc=Math.max(0,inc);return {income:inc,share:sh,kind:kind,tax:inc*i.marg};
  }
  o.at=function(price){
    var agent=price*i.agent/100,esc=price*i.esc/100,real=agent+esc+i.scr,std=Math.min(Math.ceil(price*.03-1e-6),30*W),exp=Math.max(real,std);
    var r={price:price,agent:agent,esc:esc,scr:i.scr,other:i.other,real:real,std:std,exp:exp,sys:'new'};
    r.zb3=o.zb3||0;
    if(o.isNew){r.n=newTax(price,exp+r.zb3);r.ht=r.n.tax;}
    else{
      r.sys='old';r.o=oldTax(price,real);r.ht=r.o.tax;
      if(o.inhOld&&o.selfOK){r.n=newTax(price,exp+r.zb3);if(r.n.tax<r.ht){r.sys='new';r.ht=r.n.tax;}}
    }
    r.fee=agent+esc+i.scr+i.other;r.tax=o.lt+r.ht;
    r.net=price-r.tax-r.fee-i.loan;r.profit=price-r.tax-r.fee-i.cost-i.improve;
    return r;
  };
  o.need=function(want){var lo=0,hi=1e11;for(var j=0;j<80;j++){var c=(lo+hi)/2;if(o.at(c).net<want)lo=c;else hi=c;}return Math.ceil(hi/W-1e-6)*W;};
  /* 再等多久稅率會降：下一個級距 */
  o.next=function(){
    if(!ok||!o.isNew||o.selfOK)return null;
    var st=i.res?[[2,.35],[5,.2],[10,.15]]:[[2,.35]];
    for(var k=0;k<st.length;k++)if(!o.over(st[k][0])){if(st[k][1]>=o.rate)continue;var d=addY(o.hstart,st[k][0]);d.setDate(d.getDate()+1);return {date:d,rate:st[k][1]};}
    return null;
  };
  return o;
}
/* 房貸:rate(m) 回傳第 m 個月(從 0 起)的年利率 %，利率變動時用剩餘期數重算 */
function loan(amt,years,grace,rate){
  var n=Math.round(years*12),g=Math.min(Math.round(grace*12),n-1),bal=amt,out={rows:[],interest:0,max:0,first:0,after:0},pay=0,last=null,y=null;
  if(!(amt>0)||n<1)return out;
  for(var m=0;m<n;m++){
    var r=rate(m)/1200,it=bal*r,pr;
    if(m<g){pay=it;pr=0;last=null;}
    else{if(last!==r){pay=r>0?bal*r/(1-Math.pow(1+r,-(n-m))):bal/(n-m);last=r;}pr=m===n-1?bal:pay-it;}
    var p=pr+it;bal-=pr;out.interest+=it;out.max=Math.max(out.max,p);
    if(m===0)out.first=p;if(m===g)out.after=p;
    if(m%12===0){y={y:m/12+1,pay:0,pr:0,it:0,bal:0,rate:rate(m),m:p};out.rows.push(y);}
    y.pay+=p;y.pr+=pr;y.it+=it;y.bal=Math.max(0,bal);
  }
  return out;
}
function qaRate(base){return function(m){var c=R.qa.cut[Math.floor(m/12)];return base-(c||0);};}
function buy(i){
  var c=R.city[i.city]||R.city.oth,o={},qa=i.plan!=='bank',ltv=qa?Math.min(R.qa.ltv,i.ltv/100):Math.min(1,i.ltv/100);
  o.want=i.price*ltv;o.loan=qa?Math.min(o.want,R.qa.cap[i.plan]):o.want;o.capped=o.loan<o.want;
  o.overPrice=qa&&i.price>c.qa;o.limit=c.qa;
  o.years=qa?Math.min(i.years,R.qa.years):i.years;o.grace=qa?Math.min(i.grace,R.qa.grace):i.grace;o.grace=Math.min(o.grace,Math.max(0,o.years-1));
  o.down=i.price-o.loan;
  o.deed=i.hval*.06;o.stamp=(i.hval+i.land)*.001;o.reg=(i.hval+i.decl)*.001;
  o.mort=o.loan*1.2*.001;o.book=80*i.books;
  o.agent=i.price*i.agent/100;o.esc=i.price*i.esc/100;
  o.tax=o.deed+o.stamp+o.reg+o.mort+o.book;
  o.cost=o.tax+o.agent+o.esc+i.scr+i.other;o.cash=o.down+o.cost+i.deco;
  o.L=loan(o.loan,o.years,o.grace,qa?qaRate(i.rate):function(){return i.rate;});
  o.ratio=i.income>0?(o.L.max+i.debt)/i.income:0;
  o.gap=o.cash-i.saved;
  return o;
}
function rebuy(i){
  var o={},a=D(i.d1),b=D(i.d2);
  o.h=i.oldP>0?i.htax*Math.min(1,i.newP/i.oldP):0;
  o.need=Math.max(0,i.oldL-i.ltax);
  o.l=Math.max(0,Math.min(i.ltax,i.newL-o.need));
  o.sum=o.h+o.l;
  o.first=a&&b?(a<b?a:b):(a||b);o.deadline=o.first?addY(o.first,2):null;
  o.both=!!(a&&b);o.inTime=o.both?(a<b?b:a)<=o.deadline:null;
  o.until=b?addY(b,5):null;
  return o;
}
function hold(i){
  var o={},c=R.city[i.city]||R.city.oth,n=Math.max(1,i.n);
  /* 自然人的住家房屋，現值在免稅標準以下、全國 3 戶以內免房屋稅 */
  o.ex=c.ex||10*W;var free=i.hval<=o.ex&&n<=3,home=['one','self','pub','rent','other'].indexOf(i.use)>=0;
  o.free=free&&home&&i.hval>0;o.maybe=!c.ex&&home&&n<=3&&i.hval>o.ex&&i.hval<=12*W;
  o.rate=o.free?0:houseRate(i.use,n,i.city,i.hval);o.ht=i.hval*o.rate;
  o.start=i.start||c.start;
  o.ltSelf=i.decl*.002;o.ltGen=landTax(i.decl,o.start);o.lt=i.lself?o.ltSelf:o.ltGen;
  o.sum=o.ht+o.lt;
  o.alts=['one','self','rent','other'].map(function(u){var r=free?0:houseRate(u,n,i.city,i.hval);return {use:u,rate:r,tax:i.hval*r};});
  o.rentY=i.rent*i.months;o.rentInc=o.rentY*.57;o.rentTax=o.rentInc*i.marg;
  o.rentNet=o.rentY-o.rentTax-o.sum-i.cost;
  o.gross=i.price>0?o.rentY/i.price:0;o.net=i.price>0?o.rentNet/i.price:0;
  return o;
}
/* 民法應繼分、特留分。sibR:兄弟姊妹還有沒有特留分(2027-02-17 起沒有) */
function heirs(i){
  var r=[],s=i.spouse?1:0,cls=i.kids>0?'kids':i.parents>0?'parents':i.sibs>0?'sibs':i.grand>0?'grand':'';
  if(!cls)return s?[{who:'spouse',n:1,share:1,res:.5}]:[];
  var n=i[cls],pool=cls==='kids'?n/(n+s):s?(cls==='grand'?1/3:1/2):1,rate=cls==='kids'||cls==='parents'?1/2:cls==='sibs'?(i.sibR?1/3:0):1/3;
  if(s)r.push({who:'spouse',n:1,share:1-pool,res:(1-pool)/2});
  r.push({who:cls,n:n,share:pool/n,res:pool/n*rate});
  return r;
}
function estate(i){
  var o={},d=R.ded,y=yKey(i.year);
  o.gross=i.land+i.house+i.cash+i.stock+i.ins+i.oth+i.gift2;
  o.ex=R.estate[y].ex;
  o.ded=(i.spouse?d.spouse:0)+i.kids*d.child+i.minorY*d.child+i.parents*d.parent+i.disabled*d.disabled+i.dep*d.dep+d.funeral;
  o.claim=i.spouse?Math.max(0,(i.mar-i.smar)/2):0;
  o.net=Math.max(0,o.gross-i.farm-o.ex-o.ded-i.debt-o.claim);
  o.tax=estateTax(o.net,y);o.taxNoClaim=estateTax(Math.max(0,o.gross-i.farm-o.ex-o.ded-i.debt),y);
  o.fee=((i.decl||i.land)+i.house)*.001;o.book=80*i.books;o.late=Math.min(20,i.late);o.fine=o.fee*o.late;
  o.total=o.tax+o.fee+o.book+o.fine+i.scriv;o.stamp=(i.land+i.house)*.001;
  o.split=Math.max(0,o.gross-i.gift2-i.debt-o.claim-o.total);
  o.heirs=heirs(i);
  return o;
}
/* 過戶比較：贈與、繼承、買賣，加上孩子日後再賣的稅。日後的公告現值假設不變 */
function transfer(i){
  var o={},y=yKey(i.year),val=i.land+i.house,base=i.prev*i.cpi/100,gain=Math.max(0,i.land-base);
  var reg=((i.decl||i.land)+i.house)*.001+160,stamp=val*.001,deed=i.house*.06,gv=i.two?2:1;
  var yo=function(n){return function(k){return n>k;};};
  o.lvG=lvit(gain,base,i.yrs).tax;o.lvS=i.selfl?Math.min(o.lvG,gain*.1):o.lvG;
  o.reg=reg;o.stamp=stamp;o.deed=deed;
  var ex=Math.max(0,R.gift[y].ex-i.used);
  o.gt=gv*giftTax((val-o.lvG-deed)/gv-ex);
  o.g=o.gt+o.lvG+deed+stamp+reg;
  var ded=R.estate[y].ex+(i.spouse?R.ded.spouse:0)+i.kids*R.ded.child+R.ded.funeral;
  o.et=estateTax(i.other+val-ded,y)-estateTax(i.other-ded,y);o.i=o.et+reg;
  /* 2016 年以後取得和持有年數對不起來；賣價低於現值，差額會被當成贈與 */
  o.badYrs=i.yrs>0&&(i.pnew?i.yrs>=+i.year-2015:i.yrs<+i.year-2016);o.low=i.sp>0&&i.sp<val?val-i.sp:0;
  o.srate=hrate(yo(i.yrs),true);o.sht=0;
  if(i.pnew)o.sht=Math.max(0,i.sp-i.pc-Math.min(i.sp*.03,30*W)-gain)*o.srate;
  o.s=o.sht+o.lvS+deed+stamp+reg;
  /* 孩子日後再賣 */
  var exp=Math.min(i.rp*.03,30*W);
  function nt(cost,yrs,selfY){var t=Math.max(0,i.rp-cost-exp),self=i.rself&&selfY>=6;return self?{tax:Math.max(0,t-400*W)*.1,rate:.1,self:1}:{tax:t*hrate(yo(yrs),true),rate:hrate(yo(yrs),true)};}
  o.later=i.rp>0;
  if(o.later){
    /* 受贈時孩子繳的土增稅、契稅等，有單據可以加進成本(申報作業要點第 13 點) */
    o.gl=nt(val+o.lvG+deed+stamp+reg,i.ry,i.ry);
    o.sl=nt(i.sp+deed+stamp+reg,i.ry,i.ry);
    if(i.pnew)o.il=nt(val+reg,i.yrs+i.ry,i.ry);
    else{
      var sh=val>0?i.house/val:0,inc=Math.max(0,i.rp*sh-i.house-exp*sh);
      o.il={tax:inc*i.marg,old:1};
      if(i.rself&&i.ry>=6){var a=nt(val+reg,i.yrs+i.ry,i.ry);if(a.tax<o.il.tax)o.il=a;}
    }
    o.gT=o.g+o.gl.tax;o.iT=o.i+o.il.tax;o.sT=o.s+o.sl.tax;
  }
  return o;
}
/* 用附近成交抓行情。rows:[{p 總價,pp 車位價,a 總坪數,pa 車位坪數}],坪數、金額同單位即可。
   車位有坪數沒拆價的不採用(單價會失真);mine:{a,pa,pp} */
function market(rows,mine){
  var o={rows:rows.map(function(r){
    var x={},a=r.a-r.pa,p=r.p-r.pp;
    x.empty=!(r.p>0)&&!(r.a>0);
    x.bad=x.empty?'':!(r.p>0&&r.a>0)?'miss':r.pa>0&&!(r.pp>0)?'park':r.pp>0&&!(r.pa>0)?'area':!(a>0&&p>0)?'neg':'';
    x.unit=!x.empty&&!x.bad?p/a:0;return x;})};
  var u=o.rows.filter(function(x){return x.unit>0;}).map(function(x){return x.unit;}).sort(function(a,b){return a-b;}),n=u.length;
  o.n=n;o.ok=n>=3;if(!n)return o;
  o.lo=u[0];o.hi=u[n-1];o.mid=n%2?u[(n-1)/2]:(u[n/2-1]+u[n/2])/2;
  o.gap=(o.hi-o.lo)/((o.hi+o.lo)/2);
  var ar=mine.a-mine.pa;o.area=ar;
  if(ar>0&&mine.a>0){var t=function(x){return x*ar+mine.pp;};o.tLo=t(o.lo);o.tMid=t(o.mid);o.tHi=t(o.hi);}
  return o;
}
var E={R:R,market:market,D:D,addY:addY,cpi:cpi,lvit:lvit,estateTax:estateTax,giftTax:giftTax,landTax:landTax,houseRate:houseRate,sell:sell,loan:loan,buy:buy,rebuy:rebuy,hold:hold,heirs:heirs,estate:estate,transfer:transfer,CPI_AT:C.CPI_AT};
if(typeof module!=='undefined'&&module.exports)module.exports=E;else root.E=E;
})(this);
