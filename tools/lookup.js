/* 輸入地址查成交行情。只讀 lvr-data 分支上每月自動更新的實價登錄資料,不改它。
   每筆成交的欄位順序見 match/lvr.js 的說明(0編號 1日期 2門牌 3類型 4坪數不含車位 5每坪萬 6總價萬 7屋齡 8房 9土地坪 10旗標
   11車位坪 12車位總價 13車位數 14平/機 15樓別 16樓高 17格局 18主建物坪 19電梯 20分區 21備註)。
   7 屋齡:-1 是沒寫;-2 以下是蓋好以前就簽約,也就是預售時的價格。 */
(function(root){
  var WEB='https://raw.githubusercontent.com/chengliu0319-glitch/x1/lvr-data/';
  var CN='零一二三四五六七八九十',IDX=null,CACHE={};
  function norm(s){return String(s||'').normalize('NFKC').replace(/臺/g,'台').replace(/[\s,，。]/g,'')}
  function get(path){return fetch(WEB+path.split('/').map(encodeURIComponent).join('/')).then(function(r){if(!r.ok)throw new Error('net');return r.json()})}
  function init(){return IDX?Promise.resolve(IDX):get('index.json').then(function(x){return IDX=x})}
  function load(city,dist){var k=city+'/'+dist;return CACHE[k]?Promise.resolve(CACHE[k]):get(k+'.json').then(function(a){return CACHE[k]=fill(a.map(function(r){return wrap(r,dist)}))})}
  /* 有些成交沒寫屋齡:同一個門牌、樓高一樣的其他成交有寫,就補上 */
  function fill(L){var m={};function key(x){return[x.road,x.lane,x.alley,x.no,x.r[16]].join('|')}
    L.forEach(function(x){if(x.built&&x.road&&x.no)m[key(x)]=x.built});L.forEach(function(x){if(!x.built&&x.road&&x.no)x.built=m[key(x)]||0;x.pre=x.r[7]<-1||x.built>Math.floor(x.r[1]/1e4)});return L}

  /* 門牌拆成路名、巷、弄、號。成交資料和輸入的地址用同一套拆法,才對得起來 */
  function split(s,loose){
    var o={road:'',lane:'',alley:0,no:0,land:false,floor:0},m;
    s=s.replace(/(\d+)段/g,function(x,n){return (CN[+n]||n)+'段'});
    if(/地號/.test(s)){m=s.match(/^(.+?段(?:.*?小段)?)(\d+)?/);o.land=true;if(m){o.road=m[1];o.no=+m[2]||0;o.lot=(s.slice(m[1].length).match(/^[\d-]+/)||[''])[0]}return o}
    m=s.match(/^(.*?(?:大道|路|街)(?:[一二三四五六七八九十]+段)?)/);
    var rest=s;if(m){o.road=m[1];rest=s.slice(m[1].length)}
    var l=rest.match(/^([^號]*?)巷/);if(l){if(o.road)o.lane=l[1];else o.road=l[1]+'巷';rest=rest.slice(l[0].length)}
    var a=rest.match(/^(\d+)弄/);if(a){o.alley=+a[1];rest=rest.slice(a[0].length)}
    if(!o.road){m=rest.match(/^([\u4e00-\u9fff]+?)(?=\d+(?:之\d+|-\d+)?號)/);if(m){o.road=m[1];rest=rest.slice(m[1].length)}}
    var n=rest.match(/(\d+)(?:之\d+|-\d+)?號/)||(loose&&rest.match(/^(\d+)(?:之\d+|-\d+)?/));if(n){o.no=+n[1];rest=rest.slice(rest.indexOf(n[0])+n[0].length)}
    var f=rest.match(/^(?:之\d+)?[,、]?(\d+|[一二三四五六七八九十]+)(?:樓|[Ff])/);if(f)o.floor=/\d/.test(f[1])?+f[1]:f[1]==='一'?1:2;
    return o}
  function village(s){return s.replace(/^[\u4e00-\u9fff]{1,4}[里村](?![路街道巷大號\d])(\d+鄰)?/,'').replace(/^[\u4e00-\u9fff]{1,4}[里村]?\d+鄰/,'')}
  function wrap(r,dist){var a=split(village(r[2]));a.r=r;a.built=r[7]>=0||r[7]<-1?Math.floor(r[1]/1e4)-r[7]:0;return a}

  /* 找縣市和行政區。回傳 ask 時,cand 是可能的選項,讓使用者自己點 */
  function parse(input,pick){
    var s=norm(input).replace(/^\d{3,6}(?=[\u4e00-\u9fff])/,''),cities=Object.keys(IDX.cities),city='',dist='',i;
    function start(list,t){return list.filter(function(x){return t.indexOf(x)===0}).sort(function(a,b){return b.length-a.length})[0]||''}
    function dists(c){return Object.keys(IDX.cities[c].dist)}
    /* 「北屯文心路」少打「區」也認得,但「西屯路」是路名,不能當成西屯區 */
    function findDist(c,t){var ds=dists(c),d=start(ds,t);if(d)return[d,t.slice(d.length)];
      d=ds.filter(function(x){var k=x.slice(0,-1);return x.length>2&&t.indexOf(k)===0&&!/^(路|街|大道|[一二三四五六七八九十\d]+[段街路]|[東西南北中][路街一二三四五六七八九十])/.test(t.slice(k.length))}).sort(function(a,b){return b.length-a.length})[0];
      return d?[d,t.slice(d.length-1)]:null}
    if(pick){city=pick[0];dist=pick[1]}
    var c=start(cities,s);if(c){s=s.slice(c.length);if(!city)city=c}
    else{var sh=cities.filter(function(x){return s.indexOf(x.slice(0,2))===0});
      if(sh.length){var t=s.slice(2),hit=sh.filter(function(x){return findDist(x,t)});
        if(hit.length===1||(sh.length===1&&!/^(路|街|大道|[東西南北中一二三四五六七八九十][路街段])/.test(t))){if(!city)city=(hit[0]||sh[0]);s=t}}}
    if(city&&dists(city).length===1&&dists(city)[0]===city){dist=city;s=s.replace(/^(東區|西區|北區|香山區)/,'')}
    else if(city){var h=findDist(city,s);if(h){if(!dist||dist===h[0]){dist=h[0];s=h[1]}}}
    else{var cand=[];cities.forEach(function(x){dists(x).forEach(function(d){if(d!==x&&s.indexOf(d)===0)cand.push([x,d])})});
      if(/^香山區/.test(s))cand=[['新竹市','新竹市']];
      if(cand.length===1){city=cand[0][0];dist=cand[0][1];s=s.replace(/^香山區/,'').replace(dist,'')}
      else if(cand.length)return{ask:'city',cand:cand,rest:s}}
    if(!city||!dist)return{ask:city?'dist':'both',city:city,rest:s};
    var o=split(village(s),true);o.city=city;o.dist=dist;return o}

  function q(a,p){var i=(a.length-1)*p,l=Math.floor(i);return a[l]+(a[Math.ceil(i)]-a[l])*(i-l)}
  function stat(v){v=v.filter(function(x){return x>0&&isFinite(x)}).sort(function(a,b){return a-b});if(!v.length)return null;
    /* 8 筆以下看最低和最高,區間才不會窄得像很準;8 筆以上去掉頭尾各 15%,避免一兩筆特別的拉歪 */
    return{n:v.length,mid:q(v,.5),lo:v.length<8?v[0]:q(v,.15),hi:v.length<8?v[v.length-1]:q(v,.85)}}
  function back(m,now){var d=new Date(now||Date.now()),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()-m);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()}
  var HOUSE={'透天':1,'廠房':1};
  function kind(t){return t==='土地'?'land':HOUSE[t]?'house':'flat'}
  function bld(r){return r[4]+(r[12]?r[11]||0:0)}
  function unit(r,k){return k==='land'?r[6]/r[9]:k==='house'?r[6]/bld(r):r[5]}
  function base(road){return road.replace(/[一二三四五六七八九十]+段$/,'')}
  function same(x,a){return x.road===a.road&&x.lane===a.lane&&x.alley===a.alley&&x.no===a.no}
  function counts(L){var c={};L.forEach(function(x){c[x.r[3]]=(c[x.r[3]]||0)+1});return Object.keys(c).map(function(k){return[k,c[k]]}).sort(function(a,b){return b[1]-a[1]})}
  function zone(r){var z=String(r[20]||'').replace(/^都市[：:]其他[：:]/,'').replace(/[(（].*$/,'').replace(/。$/,'');return{'住':'住宅區','商':'商業區','工':'工業區','農':'都市計畫農業區','':'沒寫'}[z]||z}

  /* o:{addr:parse 的結果,type,area 總坪數,car ''/平/機,carArea,land 地坪,age [少,多],months,zone} */
  function find(all,o){
    var A=o.addr,today=back(0,o.now),row=A.road?all.filter(function(x){return x.road===A.road&&x.land===A.land}):[],
      wide=A.road&&!A.land?all.filter(function(x){return !x.land&&base(x.road)===base(A.road)}):row,
      hit=A.no?row.filter(function(x){return same(x,A)}):[];
    var nr=A.no&&!A.land?row.filter(function(x){return x.lane===A.lane&&x.alley===A.alley&&Math.abs(x.no-A.no)<=30}):[];
    var types=counts(hit.length?hit:nr.length>=3?nr:row.length>=3?row:wide.length?wide:all),ty=o.type||(A.land?'土地':(types.filter(function(t){return t[0]!=='其他'&&(t[0]!=='土地'||types.length===1)})[0]||types[0]||['大樓'])[0]);
    var k=kind(ty),out={addr:A,type:ty,guess:!o.type&&!hit.length&&!A.land,types:counts(row.length?row:all),kind:k,known:row.length>0,onlyWide:!row.length&&wide.length>0};
    /* 同社區:同一條路、門牌相近、同一年蓋好、樓高一樣 */
    var ref=hit.filter(function(x){return x.r[3]===ty&&x.built&&x.r[16]})[0],built=ref?ref.built:0;out.built=built;out.floors=ref?ref.r[16]:0;
    function comm(x){return ref&&k==='flat'&&x.road===A.road&&x.r[16]===ref.r[16]&&Math.abs(x.no-A.no)<=100&&x.lane===A.lane&&x.built===built}
    function rank(x){return x.road!==A.road||!A.road?(A.road&&!A.land&&base(x.road)===base(A.road)?4:5):A.no&&same(x,A)&&!A.land?0:comm(x)?1:A.no&&!A.land&&x.lane===A.lane&&x.alley===A.alley&&Math.abs(x.no-A.no)<=60?2:3}
    var pool=all.filter(function(x){return x.r[3]===ty&&x.r[1]<=today&&(k!=='house'||x.r[9]>=3&&bld(x.r)>=5)&&(k!=='land'||x.r[9]>=.5)});
    pool.forEach(function(x){x.rank=rank(x);x.unit=unit(x.r,k);x.area=k==='flat'?x.r[4]:x.r[9];x.est=0});
    if(k==='flat')split2(pool,o.now);

    /* 車位:自己這間沒填車位坪數時,用附近同類車位的常見坪數和價格 */
    var car=null;
    if(k==='flat'&&o.car){var P=pool.filter(function(x){return x.r[13]&&x.r[14]===o.car&&x.r[1]>=back(36,o.now)&&!(x.r[10]&1)});car={};
      [['price',function(r){return r[12]/r[13]}],['area',function(r){return r[11]/r[13]}]].forEach(function(f){
        for(var lv=1;lv<=5;lv++){var v=P.filter(function(x){return x.rank<=lv&&f[1](x.r)>0}).map(function(x){return f[1](x.r)});if(v.length>=3){car[f[0]]=stat(v).mid;car[f[0]+'N']=v.length;break}}});
      if(o.carArea)car.area=o.carArea;car.given=!!o.carArea}
    out.car=car;
    var area=o.area||0;if(area&&car){area=area-(car.area||0);if(area<=0){out.badArea=true;area=0}}out.area=area;
    var tb=o.age?null:built,yr=Math.floor(today/1e4);
    function ageOk(x){if(o.age){if(!x.built)return false;var g=yr-x.built;return g>=o.age[0]&&g<=o.age[1]}return !tb||(x.built?true:k!=='flat')&&Math.abs((x.built||tb)-tb)<=(yr-tb>=30?12:7)}
    function sizeOk(x){return k==='flat'?!area||Math.abs(x.area-area)<=area*(x.rank<2?.5:.35):(!o.land||Math.abs(x.r[9]-o.land)<=o.land*(k==='land'?.5:.35))&&(k==='land'||!o.area||Math.abs(bld(x.r)-o.area)<=o.area*.4)}
    function carOk(x){return k!=='flat'||!o.area&&!o.car||!!x.r[13]===!!o.car}
    function low(x){return k==='flat'&&(ty==='大樓'||ty==='華廈'||ty==='公寓'||ty==='套房')&&/^(1$|1-|B|整棟)/.test(String(x.r[15]))}
    /* 一筆不能拿來算的理由;空白就是可以用 */
    function why(x){var r=x.r;return r[10]&1?'特殊交易'+(r[21]?'：'+r[21]:''):k==='flat'&&r[10]&2&&!x.est?'車位沒有分開寫價錢':x.pre?'預售時簽的約':low(x)?'一樓或含地下室':k==='land'&&r[9]<3?'面積太小':k==='land'&&zn&&zone(r)!==zn?'使用分區不同':''}
    /* 土地不同分區不能混著比:沒選就先用同一筆地號、同地段、同一區最常見的分區 */
    var zn=o.zone||'';if(k==='land'&&!zn){[hit,row,pool].some(function(L){var c={};L.forEach(function(x){var n=zone(x.r);if(n!=='沒寫')c[n]=(c[n]||0)+1});zn=Object.keys(c).sort(function(a,b){return c[b]-c[a]})[0]||'';return zn})}
    out.zone=zn;pool.forEach(function(x){x.why=why(x)});
    var ok=pool.filter(function(x){return !x.why}),M=o.months||0;
    function tier(rk,mo,min,strict,label){if(M&&mo>M)return null;var d=back(mo,o.now),g=ok.filter(function(x){return x.rank<=rk&&x.r[1]>=d&&(strict<1||sizeOk(x))&&(!strict||x.rank<2||ageOk(x)&&(strict<2||carOk(x)))});return g.length>=min?{g:g,label:label,months:mo,rank:rk,strict:strict}:null}
    /* strict:2 坪數、屋齡、車位都要接近;1 不看車位;0.5 只看屋齡;0 都不看 */
    var T=[],w=[12,24];
    if(A.no&&!A.land&&k==='flat')T.push([0,12,3,1,'同一個門牌'],[1,12,3,1,'同社區'],[1,24,3,1,'同社區'],[1,36,3,1,'同社區'],[1,24,3,0,'同社區']);
    if(A.no&&!A.land)w.forEach(function(m){T.push([2,m,3,2,'前後 60 號內'])});
    if(A.road){w.forEach(function(m){T.push([3,m,4,2,A.land?'同一個地段':'同一條路'])});if(!A.land)w.forEach(function(m){T.push([4,m,5,2,'同一條路(含其他段)'])});T.push([3,24,4,1,A.land?'同一個地段':'同一條路'],[3,36,4,1,A.land?'同一個地段':'同一條路'],[3,24,4,.5,A.land?'同一個地段':'同一條路'])}
    T.push([5,12,8,2,A.dist],[5,24,8,2,A.dist],[5,24,8,1,A.dist],[5,36,5,1,A.dist],[5,36,3,0,A.dist]);
    var best=null;for(var i=0;i<T.length&&!best;i++)best=tier.apply(null,T[i]);
    if(best&&best.rank===1&&best.g.every(function(x){return x.rank===0}))best.label='同一個門牌';
    out.basis=best;
    var used=best?best.g:[],set=new Set(used);
    function byNear(a,b){return a.rank-b.rank||b.r[1]-a.r[1]}
    out.used=used.slice().sort(byNear);
    /* 沒被拿來算、但離得近的也列出來,讓他自己決定要不要加 */
    var lim=Math.min(4,best&&best.rank>=5?4:3);
    out.others=pool.filter(function(x){return x.rank<=lim&&!set.has(x)&&x.r[1]>=back(M||36,o.now)}).sort(byNear);
    out.others.forEach(function(x){if(!x.why)x.note=best&&x.r[1]<back(best.months,o.now)?'時間比較久':!sizeOk(x)?'坪數差比較多':!ageOk(x)?'屋齡差比較多':!carOk(x)?(x.r[13]?'有車位':'沒車位'):''});
    if(k==='land'){var z={};pool.filter(function(x){return !(x.r[10]&1)&&x.r[9]>=3&&x.r[1]>=back(24,o.now)}).forEach(function(x){var n=zone(x.r);(z[n]=z[n]||[]).push(x.unit)});
      out.zones=Object.keys(z).map(function(n){return[n,stat(z[n])]}).filter(function(x){return x[1]&&x[0]!=='沒寫'&&(x[1].n>=3||x[0]===zn)}).sort(function(a,b){return b[1].n-a[1].n}).slice(0,8)}
    if(k==='flat')out.blocks=blocks(pool,A,back(24,o.now));
    out.latest=pool.reduce(function(m,x){return Math.max(m,x.r[1])},0);
    if(A.road&&!wide.length)out.like=similar(all,A.road);
    return out}

  /* 很多成交有車位、只寫一個總價。這種先用附近同類車位的常見價格扣掉,再算每坪;est 記下扣了多少,畫面上要寫明 */
  function split2(pool,now){var P=pool.filter(function(x){return x.r[12]>0&&x.r[13]&&!(x.r[10]&1)&&x.r[1]>=back(36,now)}),memo={};
    function price(t,lv){var key=t+lv;if(!(key in memo)){memo[key]=0;var v=P.filter(function(x){return x.rank<=lv&&(!t||x.r[14]===t)}).map(function(x){return x.r[12]/x.r[13]});if(v.length>=3)memo[key]=stat(v).mid}return memo[key]}
    pool.forEach(function(x){var r=x.r;if(!(r[10]&2)||!(r[11]>0)||!r[13])return;var c=0;for(var lv=x.rank<=2?2:3;lv<=5&&!c;lv++)c=price(r[14],lv);
      var a=r[4]-r[11],t=r[6]-c*r[13];if(c&&a>=5&&t>0&&c*r[13]<r[6]*.4){x.est=c*r[13];x.area=Math.round(a*10)/10;x.unit=t/a}})}

  /* 附近各棟:同一條路,同一年蓋好、樓高一樣、門牌相近的算同一棟 */
  function blocks(pool,A,since){if(!A.road||!A.no)return[];var G=[];
    pool.filter(function(x){return x.road===A.road&&x.lane===A.lane&&x.no&&x.built&&!x.why&&x.r[1]>=since}).sort(function(a,b){return a.no-b.no}).forEach(function(x){
      var g=G.filter(function(y){return y.built===x.built&&y.fl===x.r[16]&&x.no-y.to<=30})[0];if(g){g.to=x.no;g.u.push(x.unit)}else G.push({from:x.no,to:x.no,built:x.built,fl:x.r[16],u:[x.unit]})});
    return G.filter(function(g){return g.u.length>=2}).map(function(g){g.s=stat(g.u);g.away=A.no>=g.from&&A.no<=g.to?0:Math.min(Math.abs(g.from-A.no),Math.abs(g.to-A.no));return g}).sort(function(a,b){return a.away-b.away}).slice(0,6)}
  function similar(all,road){var c={},b=base(road);all.forEach(function(x){if(!x.land&&x.road&&/(路|街|大道|段)$/.test(x.road))c[base(x.road)]=(c[base(x.road)]||0)+1});
    return Object.keys(c).map(function(n){var h=0;for(var i=0;i<b.length;i++)if(n.indexOf(b[i])>=0)h++;return[n,h/Math.max(n.length,b.length),c[n]]}).filter(function(x){return x[1]>=.6}).sort(function(a,b){return b[1]-a[1]||b[2]-a[2]}).slice(0,4).map(function(x){return x[0]})}

  /* 用選到的成交算區間 */
  function value(res,list,o){
    var k=res.kind,s=stat(list.map(function(x){return x.unit})),v={n:list.length,unit:s};if(!s)return v;
    function set(lo,mid,hi){v.lo=lo;v.mid=mid;v.hi=hi}
    if(k==='flat'){if(res.area){var c=res.car&&res.car.price||0;v.carPrice=c;v.noCar=!!res.car&&!c;set(s.lo*res.area+c,s.mid*res.area+c,s.hi*res.area+c)}}
    else if(k==='land'){if(o.land)set(s.lo*o.land,s.mid*o.land,s.hi*o.land)}
    else{v.landUnit=stat(list.map(function(x){return x.r[6]/x.r[9]}));v.total=stat(list.map(function(x){return x.r[6]}));
      var a=o.land?v.landUnit.mid*o.land:0,b=o.area?s.mid*o.area:0;v.byLand=a;v.byBld=b;
      if(a&&b)set((v.landUnit.lo*o.land+s.lo*o.area)/2,(a+b)/2,(v.landUnit.hi*o.land+s.hi*o.area)/2);else if(a)set(v.landUnit.lo*o.land,a,v.landUnit.hi*o.land);else if(b)set(s.lo*o.area,b,s.hi*o.area)}
    v.gap=(s.hi-s.lo)/s.mid;v.split=v.byLand&&v.byBld?Math.max(v.byLand,v.byBld)/Math.min(v.byLand,v.byBld)>1.25:false;
    return v}
  root.LOOK={init:init,load:load,parse:parse,find:find,value:value,kind:kind,bld:bld,zone:zone,wrap:wrap,fill:fill,get idx(){return IDX}};
})(typeof window==='undefined'?globalThis:window);
