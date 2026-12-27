/* 稅費計算引擎(2026-12-27)
   只有數字和規則,不碰畫面。稅率、免稅額、門檻都集中在 R,改法令時只改這裡。金額一律是新台幣元。 */
(function(root){
var C=(typeof module!=='undefined'&&module.exports)?require('./cpi.js'):{CPI:root.CPI,CPI_AT:root.CPI_AT};
var W=1e4;
var R={
  estate:{2026:{ex:1333*W,b1:5621*W,b2:11242*W},2027:{ex:1492*W,b1:5621*W,b2:11242*W}},
  gift:{2026:{ex:244*W},2027:{ex:273*W},b1:2811*W,b2:5621*W},
  ded:{spouse:553*W,child:56*W,parent:138*W,disabled:693*W,dep:56*W,funeral:138*W},
  /* 綜合所得稅 115、116 年度級距相同 */
  income:[.05,.12,.20,.30,.40],
  /* start:115、116 年地價稅累進起點地價;th:116 年期房屋稅全國單一自住 1% 的現值門檻;hi、hp:舊制高價住宅的總價和每坪單價 */
  city:{
    tpe:{start:43957000,th:3091400,muni:1,hi:6000*W,hp:120*W,qa:3500*W},
    ntp:{start:7878000,th:2322200,muni:1,hi:4000*W,hp:75*W,qa:2500*W},
    tyc:{start:3439000,th:1817100,muni:1,hi:3000*W,hp:50*W,qa:2000*W},
    txg:{start:1741000,th:1526400,muni:1,hi:3000*W,hp:50*W,qa:2000*W},
    tnn:{start:2195000,th:1565000,muni:1,hi:3000*W,hp:50*W,qa:2000*W},
    khh:{start:4032000,th:2151100,muni:1,hi:3000*W,hp:50*W,qa:2000*W},
    hsz:{start:5808000,th:1825500,muni:0,hi:3000*W,hp:50*W,qa:2500*W},
    hsq:{start:0,th:1791500,muni:0,hi:3000*W,hp:50*W,qa:2500*W},
    oth:{start:0,th:0,muni:0,hi:2200*W,hp:35*W,qa:2000*W}
  },
  /* 青安 3.0:基準利率減碼,第 1～3 年、第 4、5、6 年 */
  qa:{cut:[.5,.5,.5,.375,.25,.125],cap:{gen:1000*W,wed:1200*W,kid:1500*W},ltv:.8,years:40,grace:5}
};
function D(s){var p=String(s||'').split('-').map(Number);if(!(p[0]>1900&&p[1]>=1&&p[1]<=12))return null;return new Date(p[0],p[1]-1,p[2]||1);}
/* 加 y 年;2 月 29 日遇到平年用 2 月 28 日 */
function addY(d,y){var n=new Date(d.getFullYear()+y,d.getMonth(),d.getDate());if(n.getMonth()!==d.getMonth())n=new Date(d.getFullYear()+y,d.getMonth()+1,0);return n;}
function cpiAt(d){var a=C.CPI[d.getFullYear()];return a?a[d.getMonth()]:undefined;}
/* 從 from 到 to 的物價指數(%)。to 比最新公告晚就用最新的;低於 100 以 100 計;1959 年以前沒有資料回傳 null */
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
  if(use==='rent')return n<=4?.015:n<=6?.02:.024;
  if(use==='biz'||use==='clinic')return .03;
  if(use==='org')return .02;
  if(c.muni)return n<=2?.032:n<=4?.038:n<=6?.042:.048;
  return n<=1?.026:n<=4?.032:n<=6?.038:.048;
}
/* 賣房。回傳 at(price):同一組條件、換一個成交價重算 */
function sell(i){
  var a=D(i.acq),s=D(i.sell),ok=!!(a&&s&&s>=a),cut=new Date(2016,0,1);
  var ia=i.how==='inh'?D(i.inhAcq):null;if(ia&&a&&ia>=a)ia=null;
  var o={a:a,s:s,ok:ok};
  /* 被繼承人 2015 年底以前取得、2016 年以後才繼承:原則適用舊制 */
  o.inhOld=!!(ia&&a&&a>=cut&&ia<cut);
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
    var ar=i.area*(i.den>0?i.num/i.den:0),base=ar*i.prev*o.cpi/100,inc=Math.max(0,ar*i.now-base),g=lvit(inc,base,ly);
    var lim=i.lself==='house'?(i.urban?150:350):(i.urban?300:700),p=ar>0?Math.min(1,lim/ar):0;
    o.ar=ar;o.inc=inc;o.base=base;o.tier=g.tier;o.lim=lim;o.selfPart=p;
    o.ltGen=g.tax;o.ltSelf=Math.min(g.tax,inc*p*.1+g.tax*(1-p));
    o.lt=i.lself?o.ltSelf:o.ltGen;
  }
  /* 取得成本:繼承、受贈的現值依物價指數調整 */
  var gifted=i.how==='inh'||i.how==='gift';
  o.costCpi=gifted&&a?(cpi(a,s)||100):100;
  o.cost=i.cost*o.costCpi/100+i.improve;
  o.debtX=i.how==='inh'?Math.max(0,i.debt0-i.cost):0;
  o.selfOK=!!(i.selfH&&i.res&&o.over(6));
  o.rate0=hrate(o.over,i.res);
  o.special=!!(i.spec&&i.res&&!o.over(5)&&o.rate0>.2);
  o.rate=o.selfOK?.1:o.special?.2:o.rate0;
  function newTax(price,exp){
    var gain=price-o.cost-o.debtX-exp-o.inc,t=Math.max(0,gain-(gain>0?i.loss:0));
    t=Math.max(0,t-(o.selfOK?400*W:0));return {gain:gain,taxable:t,tax:t*o.rate};
  }
  function oldTax(price,real){
    var tot=i.hval+i.landNow,sh=tot>0?i.hval/tot:0,ct=R.city[i.city]||R.city.oth,hi=price>=ct.hi||(i.ping>0&&price/i.ping>=ct.hp),inc,kind;
    if(i.oldMode==='real'){
      kind='real';
      inc=gifted?price*sh-i.hval0*o.costCpi/100-(i.improve+real)*sh:(price-i.cost-i.improve-real)*sh;
    }else if(hi){kind='hi';inc=price*sh*.2;}
    else{kind='std';inc=i.hval*i.oldPct/100;}
    inc=Math.max(0,inc);return {income:inc,share:sh,kind:kind,tax:inc*i.marg};
  }
  o.at=function(price){
    var agent=price*i.agent/100,esc=price*i.esc/100,real=agent+esc+i.scr,std=Math.min(price*.03,30*W),exp=Math.max(real,std);
    var r={price:price,agent:agent,esc:esc,scr:i.scr,other:i.other,real:real,std:std,exp:exp,sys:'new'};
    if(o.isNew){r.n=newTax(price,exp);r.ht=r.n.tax;}
    else{
      r.sys='old';r.o=oldTax(price,real);r.ht=r.o.tax;
      if(o.inhOld&&o.selfOK){r.n=newTax(price,exp);if(r.n.tax<r.ht){r.sys='new';r.ht=r.n.tax;}}
    }
    r.fee=agent+esc+i.scr+i.other;r.tax=o.lt+r.ht;
    r.net=price-r.tax-r.fee-i.loan;r.profit=price-r.tax-r.fee-i.cost-i.improve;
    return r;
  };
  o.need=function(want){var lo=0,hi=1e11;for(var j=0;j<80;j++){var c=(lo+hi)/2;if(o.at(c).net<want)lo=c;else hi=c;}return Math.ceil(hi/W-1e-6)*W;};
  /* 再等多久稅率會降:下一個級距 */
  o.next=function(){
    if(!ok||!o.isNew||o.selfOK)return null;
    var st=i.res?[[2,.35],[5,.2],[10,.15]]:[[2,.35]];
    for(var k=0;k<st.length;k++)if(!o.over(st[k][0])){if(st[k][1]>=o.rate)continue;var d=addY(o.hstart,st[k][0]);d.setDate(d.getDate()+1);return {date:d,rate:st[k][1]};}
    return null;
  };
  return o;
}
/* 房貸:rate(m) 回傳第 m 個月(從 0 起)的年利率 %,利率變動時用剩餘期數重算 */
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
  o.rate=houseRate(i.use,n,i.city,i.hval);o.ht=i.hval*o.rate;
  o.start=i.start||c.start;
  o.ltSelf=i.decl*.002;o.ltGen=landTax(i.decl,o.start);o.lt=i.lself?o.ltSelf:o.ltGen;
  o.sum=o.ht+o.lt;
  o.alts=['one','self','rent','other'].map(function(u){var r=houseRate(u,n,i.city,i.hval);return {use:u,rate:r,tax:i.hval*r};});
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
  /* 2026-09-11 公布的新制:過世前 2 年贈與配偶的,算進被繼承人的婚後財產 */
  o.claim=i.spouse?Math.max(0,(i.mar+Math.min(i.gift2s||0,i.gift2)-i.smar)/2):0;
  o.net=Math.max(0,o.gross-i.farm-o.ex-o.ded-i.debt-o.claim);
  o.tax=estateTax(o.net,y);o.taxNoClaim=estateTax(Math.max(0,o.gross-i.farm-o.ex-o.ded-i.debt),y);
  o.fee=((i.decl||i.land)+i.house)*.001;o.book=80*i.books;o.late=Math.min(20,i.late);o.fine=o.fee*o.late;
  o.total=o.tax+o.fee+o.book+o.fine+i.scriv;
  /* 新制:受贈人按受贈財產占遺產總額的比例,自己負擔遺產稅 */
  o.giftee=o.gross>0?o.tax*i.gift2/o.gross:0;
  o.split=Math.max(0,o.gross-i.gift2-i.debt-o.claim-(o.total-o.giftee));
  o.heirs=heirs(i);
  return o;
}
/* 過戶比較:贈與、繼承、買賣,加上孩子日後再賣的稅。日後的公告現值假設不變 */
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
  o.srate=hrate(yo(i.yrs),true);o.sht=0;
  if(i.pnew)o.sht=Math.max(0,i.sp-i.pc-Math.min(i.sp*.03,30*W)-gain)*o.srate;
  o.s=o.sht+o.lvS+deed+stamp+reg;
  /* 孩子日後再賣 */
  var exp=Math.min(i.rp*.03,30*W);
  function nt(cost,yrs,selfY){var t=Math.max(0,i.rp-cost-exp),self=i.rself&&selfY>6;return self?{tax:Math.max(0,t-400*W)*.1,rate:.1,self:1}:{tax:t*hrate(yo(yrs),true),rate:hrate(yo(yrs),true)};}
  o.later=i.rp>0;
  if(o.later){
    o.gl=nt(val+deed+stamp+reg,i.ry,i.ry);
    o.sl=nt(i.sp+deed+stamp+reg,i.ry,i.ry);
    if(i.pnew)o.il=nt(val+reg,i.yrs+i.ry,i.ry);
    else{
      var sh=val>0?i.house/val:0,inc=Math.max(0,i.rp*sh-i.house-exp*sh);
      o.il={tax:inc*i.marg,old:1};
      if(i.rself&&i.ry>6){var a=nt(val+reg,i.yrs+i.ry,i.ry);if(a.tax<o.il.tax)o.il=a;}
    }
    o.gT=o.g+o.gl.tax;o.iT=o.i+o.il.tax;o.sT=o.s+o.sl.tax;
  }
  return o;
}
/* 農地、農舍。mode:sell 賣、gift 贈與、inherit 繼承、hold 每年持有。回傳 yes(有農用證明)、no(沒有)兩組結果 */
var F0=new Date(2000,0,28);
function farm(i){
  var o={},ar=i.area*(i.den>0?i.num/i.den:0),s=D(i.date)||new Date(),from=i.v2000>0?F0:(D(i.prevYm)||D(i.acq));
  o.ar=ar;o.lv=ar*i.now;o.hv=i.hasH?i.hval:0;
  /* 2000-01-28 時是農業用地且作農業使用:原地價改用當時的公告現值(土地稅法 39-2 第 4 項),持有年數也從那天起算 */
  o.cpiAuto=from?cpi(from,s):null;o.cpi=i.cpi>0?i.cpi:(o.cpiAuto||100);
  o.base=ar*(i.v2000>0?i.v2000:i.prev)*o.cpi/100;o.inc=Math.max(0,o.lv-o.base);
  o.yrs=!from?0:s>addY(from,40)?41:s>addY(from,30)?31:s>addY(from,20)?21:1;
  o.lt0=lvit(o.inc,o.base,o.yrs).tax;
  o.stamp=(o.lv+o.hv)*.001;o.deed=o.hv*.06;o.reg=((i.decl||o.lv)+o.hv)*.001+80*(i.hasH?2:1);
  if(i.mode==='sell'){
    o.hprice=!i.hasH?0:i.hprice>0?Math.min(i.hprice,i.price):(o.lv+o.hv>0?i.price*o.hv/(o.lv+o.hv):0);o.lprice=i.price-o.hprice;
    var ps=i.price>0?o.lprice/i.price:1;
    o.agent=i.price*i.agent/100;o.fee=o.agent+i.scr;
    o.hreal=i.hcost>0;o.hinc=!i.hasH?0:o.hreal?Math.max(0,o.hprice-i.hcost-o.fee*(1-ps)):o.hv*i.pct/100;
    var hs=function(ok){
      var r={ok:ok,lt:ok?0:o.lt0},k=sell({acq:i.acq,sell:i.date,how:i.how,inhAcq:i.inhAcq,cost:i.cost,improve:i.improve,debt0:0,loss:0,hval:0,hval0:0,landNow:1,res:i.res,lman:true,minc:o.inc,mtax:o.lt0,agent:i.agent,esc:0,scr:i.scr*ps,other:0,loan:0,oldMode:'real',oldPct:0,marg:i.marg,city:'oth'}),a=k.at(o.lprice);
      r.isNew=k.isNew;r.rate=k.rate;r.n=k.isNew?a.n:null;r.land=ok||!k.isNew?0:a.n.tax;
      r.house=o.hinc*i.marg;r.tax=r.lt+r.land+r.house;r.net=i.price-r.tax-o.fee;return r;};
    /* 買方是一般公司時不能申請不課徵 */
    o.can=i.buyer!=='co';o.yes=hs(o.can);o.no=hs(false);
    var b=i.hasH&&D(i.hdone);o.free=b?addY(b,5):null;o.locked=!!(b&&s<o.free);
  }else if(i.mode==='gift'){
    var ex=Math.max(0,R.gift[yKey(i.year)].ex-i.used),g=function(ok){
      var r={lt:ok?0:o.lt0,land:ok&&i.heir?0:o.lv};r.net=Math.max(0,r.land+o.hv-r.lt-o.deed-ex);r.gt=giftTax(r.net);r.tax=r.gt+r.lt+o.deed+o.stamp+o.reg;return r;};
    o.yes=g(true);o.no=g(false);o.back=Math.max(0,i.heir?giftTax(o.lv+o.hv-o.deed-ex)-o.yes.gt:0);
  }else if(i.mode==='inherit'){
    var y=yKey(i.year),dd=R.estate[y].ex+(i.spouse?R.ded.spouse:0)+i.kids*R.ded.child+R.ded.funeral,t0=estateTax(i.other-dd,y),h=function(ok){
      var r={lt:0,et:estateTax(i.other+(ok?0:o.lv)+o.hv-dd,y)-t0};r.tax=r.et+o.reg;return r;};
    o.yes=h(true);o.no=h(false);o.back=o.no.et-o.yes.et;
  }else{
    var c=R.city[i.city]||R.city.oth;o.start=c.start;o.hrate=houseRate(i.use,1,i.city,o.hv);o.ht=o.hv*o.hrate;
    o.yes={land:0,tax:o.ht};o.no={land:landTax(i.decl,c.start)};o.no.tax=o.no.land+o.ht;
  }
  return o;
}
var E={R:R,farm:farm,D:D,addY:addY,cpi:cpi,lvit:lvit,estateTax:estateTax,giftTax:giftTax,landTax:landTax,houseRate:houseRate,sell:sell,loan:loan,buy:buy,rebuy:rebuy,hold:hold,heirs:heirs,estate:estate,transfer:transfer,CPI_AT:C.CPI_AT};
if(typeof module!=='undefined'&&module.exports)module.exports=E;else root.E=E;
})(this);
