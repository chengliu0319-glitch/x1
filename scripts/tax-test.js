// 稅費試算引擎的驗算:node scripts/tax-test.js 。對照官方速算表和稅務機關公布的例子
const E=require('../tools/engine.js');let n=0,bad=0;
function eq(name,a,b,tol=1){n++;if(!(Math.abs(a-b)<=tol)){bad++;console.log('FAIL',name,a,'應為',b);}}
// 地價稅:臺北市速算表各級(官方累進差額)
const S=43957000;[[263742000,.015,219785],[483527000,.025,2857205],[703312000,.035,7692475],[923097000,.045,14725595],[1e9,.055,23956565]].forEach(r=>eq('地價稅'+r[0],E.landTax(r[0],S),r[0]*r[1]-r[2]));
// 贈與、遺產
eq('贈與3000萬',E.giftTax(3e7),3e7*.15-1405500);eq('贈與6000萬',E.giftTax(6e7),6e7*.2-4216000);
eq('遺產6000萬',E.estateTax(6e7,2027),6e7*.15-2810500);eq('遺產1.2億',E.estateTax(1.2e8,2026),1.2e8*.2-8431500);
// 土增稅速算
eq('土增2級',E.lvit(150,100,10).tax,150*.3-10,.001);eq('土增3級40年',E.lvit(300,100,41).tax,300*.32-18,.001);eq('土增3級20年',E.lvit(300,100,21).tax,300*.36-24,.001);
// 財政部例:重購土增稅 出售100萬繳30萬,買80萬退10萬;買70萬以下不退;工商時報例
const rb=(a)=>E.rebuy(Object.assign({oldP:1,newP:1,htax:0,oldL:0,ltax:0,newL:0},a));
eq('重購80',rb({oldL:1e6,ltax:3e5,newL:8e5}).l,1e5);eq('重購70',rb({oldL:1e6,ltax:3e5,newL:7e5}).l,0);eq('重購100+',rb({oldL:1e6,ltax:3e5,newL:1.1e6}).l,3e5);
eq('工商12M',rb({oldP:15e6,newP:12e6,htax:4e5}).h,32e4);eq('工商18M',rb({oldP:15e6,newP:18e6,htax:4e5}).h,4e5);eq('工商土增',rb({oldL:1.2e6,ltax:2.5e5,newL:1.1e6}).l,1.5e5);
// 剩餘財產官方例 (1000-200)/2=400
const es=o=>E.estate(Object.assign({year:'2027',spouse:true,kids:2,minorY:0,parents:0,sibs:0,grand:0,disabled:0,dep:0,books:0,late:0,land:0,house:0,cash:0,stock:0,ins:0,oth:0,gift2:0,debt:0,farm:0,mar:0,smar:0,decl:0,scriv:0},o));
eq('剩餘財產',es({mar:1e7,smar:2e6}).claim,4e6);
eq('遺產 5000萬',es({cash:5e7}).tax,(5000-1492-553-112-138)*1e4*.1);
// 應繼分
const hs=o=>E.heirs(Object.assign({spouse:1,kids:0,parents:0,sibs:0,grand:0,sibR:1},o)).map(h=>h.share.toFixed(3)+'/'+h.res.toFixed(3)+'x'+h.n).join(' ');
console.log('配偶+2子',hs({kids:2}),'| 配偶+父母',hs({parents:2}),'| 配偶+3手足',hs({sibs:3}),'| 新法',hs({sibs:3,sibR:0}),'| 配偶+祖',hs({grand:2}),'| 只有配偶',hs({}));
// 房貸:1000萬 2.5% 30年 -> 39,512
let L=E.loan(1e7,30,0,()=>2.5);eq('月付',L.first,39512.09,.5);eq('還清',L.rows[29].bal,0);eq('總和',L.rows.reduce((a,r)=>a+r.pr,0),1e7,1);
L=E.loan(1e7,40,5,m=>2.275-([.5,.5,.5,.375,.25,.125][Math.floor(m/12)]||0));eq('青安首月息',L.first,1e7*.01775/12,.01);eq('青安還清',L.rows[39].bal,0,.01);console.log('青安1000萬',Math.round(L.first),Math.round(L.after),Math.round(L.max),L.rows.slice(0,8).map(r=>r.rate).join());
// 賣房
const sl=o=>E.sell(Object.assign({acq:'2019-05-20',sell:'2026-12-27',how:'buy',inhAcq:'',prevYm:'',cost:9e6,improve:4e5,debt0:0,loss:0,hval:8e5,hval0:0,res:true,selfH:false,spec:'',lman:false,area:120,num:1,den:5,now:95000,prev:78000,cpi:0,lself:'',urban:true,agent:4,esc:.03,scr:15000,other:0,loan:52e5,oldMode:'real',oldPct:30,marg:.12,city:'txg',landNow:228e4},o));
let o=sl({}),r=o.at(128e5);
// 手算:持分24㎡;2019/5 指數114.7;前次現值24*78000*1.147=2147184;漲價=2280000-2147184=132816;土增20%=26563
eq('漲價',o.inc,132816);eq('土增',o.lt,26563.2);
// 費用 512000+3840+15000=530840>30萬;獲利=1280-940-53.084-13.2816萬;7年 20%
eq('房地合一',r.ht,(12800000-9400000-530840-132816)*.2);eq('實拿',r.net,12800000-26563.2-r.ht-530840-5200000);
eq('反推',o.at(o.need(6e6)).net>=6e6&&o.at(o.need(6e6)-1e4).net<6e6?1:0,1,0);
// 持有邊界:剛好滿2年 45%,隔天35%
eq('2年整',sl({acq:'2024-12-27'}).rate,.45,0);eq('2年+1',sl({acq:'2024-12-26'}).rate,.35,0);eq('10年+1',sl({acq:'2016-12-26'}).rate,.15,0);eq('非居住者',sl({res:false}).rate,.35,0);
eq('調職',sl({acq:'2025-06-01',spec:'job'}).rate,.2,0);eq('調職但長期',sl({acq:'2010-01-01',spec:'job'}).isNew?1:0,0,0);
// 自住 6 年
r=sl({selfH:true}).at(2e7);eq('自住',r.ht,Math.max(0,2e7-94e5-(8e5+6000+15000)-132816-4e6)*.1);
// 繼承:被繼承人 1990 取得、2020 繼承 -> 舊制;2017 取得、2020 繼承 -> 新制,合併
o=sl({how:'inh',inhAcq:'1990-01-01',acq:'2020-03-01',hval0:7e5});eq('繼承舊制',o.isNew?1:0,0,0);console.log('繼承舊制',o.at(128e5).sys,o.at(128e5).o);
o=sl({how:'inh',inhAcq:'2017-01-01',acq:'2022-03-01',cost:25e5});eq('繼承合併稅率',o.rate,.2,0);eq('成本CPI',o.costCpi,110.8,0);
// 舊制:聯合報例 95萬 指數95->110 換算倍率;以引擎倍率檢查 2014/5→2026/3 = 119.1/102.3
o=sl({how:'inh',acq:'2014-05-10',sell:'2026-03-10'});eq('舊制倍率',o.costCpi,Math.round(1191/1023*1000)/10,.05);
// 舊制 標準、高價
o=sl({acq:'2005-01-01',oldMode:'std'});eq('舊制標準',o.at(128e5).ht,8e5*.3*.12);eq('舊制高價',o.at(4e7).ht,4e7*(8/30.8)*.2*.12);eq('持有21年減徵',o.lyrs,21,0);
// 超過 300㎡
o=sl({area:600,den:1,prev:20000,lself:'life'});eq('300㎡',o.lt,o.inc*.5*.1+o.ltGen*.5);
// 房屋稅
eq('房屋稅',E.houseRate('one',1,'tpe',4e6),.012,0);eq('空屋六都3戶',E.houseRate('other',3,'txg',1),.038,0);eq('空屋其他1戶',E.houseRate('other',1,'oth',1),.026,0);
// 農地、農舍。例子:東森國際地產試算(3,000㎡、前次 1,200、指數 135%、現值 3,500 -> 漲價 564 萬、稅約 119 萬)
const fm=o=>E.farm(Object.assign({mode:'sell',area:3000,num:1,den:1,now:3500,prev:1200,prevYm:'2001-06',acq:'2001-06-01',date:'2026-12-27',cpi:135,v2000:0,hasH:false,hval:0,hprice:0,hcost:0,pct:20,hdone:'',marg:.12,price:13e6,how:'buy',inhAcq:'',cost:9e6,improve:0,res:true,buyer:'p',agent:0,scr:35e4,used:0,heir:true,year:'2027',other:3e7,spouse:true,kids:2,decl:0,city:'txg',use:'one'},o));
let f=fm({});eq('農地漲價',f.inc,5640000);eq('農地土增稅',f.lt0,564e4*.28-486e4*.08);eq('農用不課徵',f.yes.tax,0);eq('舊制土地免所得稅',f.no.land,0);
eq('賣給公司不能免',fm({buyer:'co'}).yes.tax,f.no.tax);
// 2020 年取得:(1,300-900-35-漲價)×20%;漲價 = 3000×(3500-3100×1.10)=27 萬
f=fm({acq:'2020-01-01',prev:3100,prevYm:'2020-01',cpi:110});eq('農地房地合一',f.no.land,(13e6-9e6-35e4-27e4)*.2);eq('農地免房地合一',f.yes.land,0);
// 農舍一律舊制:(300-220)萬 ×12%,不看取得日期
f=fm({hasH:true,hval:6e5,hprice:3e6,hcost:22e5,scr:0,acq:'2020-01-01'});eq('農舍所得稅',f.yes.tax,8e5*.12);eq('農舍沒成本用現值比例',fm({hasH:true,hval:6e5,hprice:3e6}).yes.house,6e5*.2*.12);
eq('農舍5年鎖定',fm({hasH:true,hdone:'2023-01-01'}).locked?1:0,1,0);eq('農舍滿5年',fm({hasH:true,hdone:'2021-12-01'}).locked?1:0,0,0);
eq('2000 年原地價',fm({v2000:2000,cpi:140}).inc,3000*(3500-2800));
// 贈與、繼承、持有
f=fm({mode:'gift',hasH:true,hval:6e5});eq('農地贈與有農用',f.yes.gt,0);eq('農地贈與沒農用',f.no.gt,(10.5e6+6e5-f.lt0-36000-273e4)*.1);
f=fm({mode:'inherit'});eq('農地繼承補稅',f.back,105e4);eq('農地地價稅',fm({mode:'hold',decl:2e6}).no.land,2e6*.015-1741000*.005);
// 遺產稅 2026-09 新制。工商時報例:遺產 4,000 萬、贈與長孫 200 萬、稅 200 萬 -> 受贈人 10 萬
f=es({cash:38e6,gift2:2e6});eq('受贈人比例',f.giftee,f.tax*.05);eq('配偶贈與計入請求權',es({cash:2e7,gift2:5e6,gift2s:5e6,mar:1e7,smar:2e6}).claim,65e5);
eq('高價住宅每坪',sl({acq:'2010-01-01',city:'tpe',oldMode:'std',ping:10}).at(13e6).o.kind==='hi'?1:0,1,0);
eq('新竹縣 1% 門檻',E.houseRate('one',1,'hsq',18e5),.012,0);
console.log(n+' 項,失敗 '+bad);
