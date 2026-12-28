// 稅費試算引擎的驗算:node scripts/tax-test.js 。對照官方速算表和稅務機關公布的例子
const E=require('../tools/engine.js');let n=0,bad=0;
function eq(name,a,b,tol=1){n++;if(!(Math.abs(a-b)<=tol)){bad++;console.log('FAIL',name,a,'應為',b);}}
// 地價稅:臺北市速算表各級(官方累進差額)
const S=43957000;[[263742000,.015,219785],[483527000,.025,2857205],[703312000,.035,7692475],[923097000,.045,14725595],[1e9,.055,23956565]].forEach(r=>eq('地價稅'+r[0],E.landTax(r[0],S),r[0]*r[1]-r[2]));
// 房地合一申報書附表:ZB3 = (申報移轉現值-公告現值)÷以申報移轉現值算的漲價總數額×土增稅;ZB2 無條件進位;AF 捨去;ZD 重購比率
{const f=(o,p)=>E.sell(Object.assign({acq:'2022-01-01',sell:'2026-12-27',how:'buy',inhAcq:'',prevYm:'',cost:8e6,improve:0,debt0:0,loss:0,hval:0,hval0:0,res:true,selfH:false,spec:'',lman:false,area:100,num:1,den:1,now:8000,prev:6000,cpi:100,lself:'',urban:true,agent:0,esc:0,scr:0,other:0,loan:0,own:1,oldMode:'real',oldPct:0,marg:.05,city:'txg',landNow:8e5},o)).at(p);
let r=f({declv:10000},1e7);eq('ZB3',r.zb3,4e4,.01);eq('ZB3 課稅所得',r.n.taxable,1e7-8e6-3e5-4e4-2e5,.01);eq('ZB3 沒填',f({},1e7).zb3,0);eq('ZB3 低於公告現值不算',f({declv:7000},1e7).zb3,0);
eq('ZB2 進位',f({},8500001).std,255001,0);r=f({cost:7999999.5},1e7);eq('AF 捨去',r.n.af%1,0,0);
r=f({newP:5e6},1e7);eq('ZD 一半',r.n.zd,Math.floor(r.n.af/2),0);r=f({newP:12e6},1e7);eq('ZD 全扣',r.n.tax,0,0);
const q={how:'inh',acq:'2020-01-01',inhAcq:'2010-01-01'};eq('繼承走舊制',f(q,1e7).sys==='old'?1:0,1,0);eq('受遺贈照新制、併計持有',f(Object.assign({beq:true},q),1e7).n.af,Math.floor(f(Object.assign({beq:true},q),1e7).n.taxable*.15),0);}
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
// 新北市稅捐處土增稅例:50㎡、16 萬、前次 2 萬、指數 200%、工程受益費 8 萬、35 年 -> 1,592,800
eq('新北土增例',E.lvit(5920000,2000000,31).tax,1592800);
// 聯合報遺產稅例:2,200 萬、配偶+1 子 -> 12 萬;配偶拋棄 -> 67.3 萬
eq('遺產聯合報',es({year:'2026',kids:1,cash:2.2e7}).tax,12e4);eq('遺產拋棄',es({year:'2026',spouse:false,kids:1,cash:2.2e7}).tax,673e3);
// 財政部訴願例:賣 6 成持分,所得 345 萬 -> 免稅 240 萬、稅 10.5 萬
o=sl({selfH:true,own:.6,cost:0,improve:0,lman:true,minc:0,mtax:0,agent:0,esc:0,scr:0});r=o.at(3556701.03);eq('持分6成',r.ht,105000,2);eq('持分免稅額',o.free,24e5);
// 物價指數倍率:聯合報例 2011/1→2026/8 = 112.32/90.25
eq('CPI',E.cpi(E.D('2011-01'),E.D('2026-08')),112.32/90.25*100,.1);
// 房屋稅:縣市自訂稅率、免稅現值
const hd=o=>E.hold(Object.assign({city:'txg',use:'other',n:1,hval:1e6,decl:0,start:0,lself:false,marg:.12,rent:0,months:12,cost:0,price:0},o));
eq('臺南非自住',hd({city:'tnn',n:2}).ht,26000);eq('臺中非自住',hd({n:2}).ht,32000);eq('新竹縣出租',hd({city:'hsq',use:'rent'}).ht,16000);
eq('免稅',hd({city:'ntp',hval:114000,use:'one'}).ht,0);eq('免稅第4戶',hd({hval:9e4,n:4}).ht,3420);eq('營業不免',hd({hval:9e4,use:'biz'}).ht,2700);
// 受贈後再賣:受贈時繳的土增稅加進成本
const tf=o=>E.transfer(Object.assign({year:'2027',yrs:25,two:false,spouse:true,kids:2,pnew:false,selfl:true,ry:8,rself:false,marg:.12,land:8e6,house:15e5,decl:0,prev:4e6,used:0,other:15e6,sp:18e6,pc:0,rp:2e7,cpi:100},o));
o=tf({});eq('贈與再賣',o.gl.tax,(2e7-3e5-95e5-o.lvG-o.deed-o.stamp-o.reg)*.2);eq('低於現值',tf({sp:8e6}).low,15e5);eq('年數矛盾',tf({pnew:true}).badYrs?1:0,1,0);eq('年數一致',tf({pnew:true,yrs:8}).badYrs||tf({}).badYrs?1:0,0,0);
// 各縣市免稅現值:臺北 10.9 萬、臺中 10.4 萬、新竹市 10.5 萬
[['tpe',109000],['txg',104000],['hsz',105000],['khh',106000],['hsq',111000]].forEach(r=>{eq('免稅現值'+r[0],hd({city:r[0],hval:r[1],use:'self'}).ht,0);eq('超過免稅'+r[0],hd({city:r[0],hval:r[1]+1,use:'self'}).ht,(r[1]+1)*.012);});
// 孩子自住剛好填 6 年要給 400 萬免稅
o=tf({rself:true,ry:6});eq('自住滿6年',o.gl.rate,.1,0);eq('自住5年',tf({rself:true,ry:5}).gl.rate,.35,0);
// 財政部地方稅手冊:重購土增 450 萬、已繳 50 萬 -> 買 430 萬退 30 萬;買 500 萬全退
eq('手冊重購430',rb({oldL:45e5,ltax:5e5,newL:43e5}).l,3e5);eq('手冊重購500',rb({oldL:45e5,ltax:5e5,newL:5e6}).l,5e5);
// 國稅局例:陶先生先購 1500 萬後售 2000 萬、應繳 20 萬 -> 減 15 萬
eq('國稅局重購',rb({oldP:2e7,newP:15e6,htax:2e5}).h,15e4);
// 不動產補習班受贈例:調整後成本 750 萬、費用 35 萬、漲價 100 萬、賣 1500 萬自住 -> 18.5 萬
o=sl({selfH:true,cost:75e5,improve:35e4,lman:true,minc:1e6,mtax:0,agent:0,esc:0,scr:0});eq('受贈自住例',o.at(15e6).ht,185000);
// 地方稅節稅手冊 2026 年 1 月版:遺產範例一(拋棄、不拋棄)、五、七;贈與範例七、八
const e6=o=>es(Object.assign({year:'2026',kids:4},o)).tax;
eq('手冊遺產一拋棄',e6({spouse:false,kids:1,land:44e6,house:8e5,cash:303e5}),6164000);eq('手冊遺產一',e6({disabled:1,land:44e6,house:8e5,cash:303e5}),4569000);
eq('手冊遺產五',e6({land:8e7,house:2e7,cash:1e7,stock:16e6}),12717500);eq('手冊遺產五之二',e6({land:4e7,stock:8e6,cash:2e6}),2752000);eq('手冊遺產七',e6({kids:2,land:5e6,house:8e5,cash:5e5}),0);
eq('手冊贈與七',E.giftTax(58e5-105e4-244e4),231000);eq('手冊贈與八',E.giftTax(5e6-35e4-244e4),221000);
// 級距剛好滿
eq('土增剛好1倍',E.lvit(100,100,20).tax,20,.001);eq('土增剛好2倍',E.lvit(200,100,20).tax,50,.001);eq('贈與剛好第1級',E.giftTax(2811e4),2811e3);eq('遺產剛好第2級',E.estateTax(11242e4,2027),5621e3+5621e4*.15);
eq('5年整',sl({acq:'2021-12-27'}).rate,.35,0);eq('5年+1',sl({acq:'2021-12-26'}).rate,.2,0);eq('10年整',sl({acq:'2016-12-27'}).rate,.2,0);
// 行情:頁面上的例子
let k=E.market([{p:1480,pp:150,a:45,pa:10},{p:1350,pp:150,a:42,pa:10},{p:1570,pp:170,a:45,pa:10},{p:900,pp:0,a:40,pa:8},{p:0,pp:0,a:0,pa:0}],{a:44,pa:10,pp:150});
eq('行情筆數',k.n,3,0);eq('行情低',k.tLo,1425,.01);eq('行情中',k.tMid,1442,.01);eq('行情高',k.tHi,1510,.01);
console.log(n+' 項,失敗 '+bad);
