/* 內政部實價登錄:讀官方 CSV、存在自己的瀏覽器、換算每坪行情 */
window.LVR=(()=>{
const CITY={A:'台北市',B:'台中市',C:'基隆市',D:'台南市',E:'高雄市',F:'新北市',G:'宜蘭縣',H:'桃園市',I:'嘉義市',J:'新竹縣',K:'苗栗縣',M:'南投縣',N:'彰化縣',O:'新竹市',P:'雲林縣',Q:'嘉義縣',T:'屏東縣',U:'花蓮縣',V:'台東縣',W:'金門縣',X:'澎湖縣',Z:'連江縣'};
const P=3.305785,TY=[['住宅大樓','大樓'],['華廈','華廈'],['公寓','公寓'],['套房','套房'],['透天','透天'],['店','店面'],['辦公','辦公'],['廠','廠房']];
const BAD=/親友|員工|共有人|特殊關係|債權|債務|親屬|[二三]親等|繼承|贈與|法拍|拍賣|瑕疵|凶宅|急買|急賣|政府機關|標讓|協議價購|公共設施保留地|畸零地/;
const norm=s=>String(s||'').normalize('NFKC').replace(/臺/g,'台').replace(/\s/g,'');
const N=s=>parseFloat(String(s||'').replace(/,/g,''))||0;
const roc=s=>{s=String(s||'').replace(/\D/g,'');if(s.length<5)return 0;const y=+s.slice(0,-4)+1911,m=+s.slice(-4,-2),d=+s.slice(-2);return m>0&&m<13&&d>0&&d<32&&y>1911&&y<2100?y*1e4+m*100+d:0};
function csv(t){const R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"')q=true;else if(x===','){r.push(c);c=''}else if(x==='\n'){r.push(c.replace(/\r$/,''));R.push(r);r=[];c=''}else c+=x}if(c||r.length){r.push(c);R.push(r)}return R}
/* 一列:0編號 1日期 2門牌 3類型 4坪數(不含車位) 5每坪萬(扣車位) 6總價萬 7屋齡 8房 9土地坪 10旗標(1特殊交易 2車位沒拆價)
   11車位坪 12車位總價萬 13車位數 14車位(平/機) 15樓別 16樓高 17格局 18主建物坪 19電梯(1有0無-1沒寫) 20分區 21備註(特殊交易才留) */
const CNN='零一二三四五六七八九';
const cn=t=>{t=String(t||'').replace(/[層樓]/g,'');if(/^\d+$/.test(t))return +t;if(!/^[零一二三四五六七八九十]+$/.test(t))return 0;const[a,b]=t.split('十');return b===undefined?CNN.indexOf(t):(a?CNN.indexOf(a):1)*10+(b?CNN.indexOf(b):0)};
const flr=t=>{const a=String(t||'').split(/[,，、]/).map(x=>x.trim()).filter(Boolean);if(/^全/.test(a[0]||''))return'整棟';const n=a.map(x=>x.startsWith('地下')?'B'+(cn(x.slice(2))||1):cn(x)).filter(Boolean);return!n.length?'':n.length>1?n[0]+'-'+n[n.length-1]:String(n[0])};
function parse(text,name){
  const R=csv(text.replace(/^\ufeff/,'')),H=R[0]||[],I=k=>H.findIndex(h=>h.startsWith(k));
  if(!H.includes('鄉鎮市區')||I('建物移轉總面積')<0)throw new Error('這不是實價登錄的買賣檔。');
  const f=Object.fromEntries(Object.entries({di:'鄉鎮市區',tg:'交易標的',ad:'土地位置',la:'土地移轉總面積',dt:'交易年月日',ty:'建物型態',bu:'建築完成',bl:'建物移轉總面積',rm:'建物現況格局-房',to:'總價元',pa:'車位移轉總面積',pp:'車位總價',no:'備註',id:'編號',nb:'交易筆棟數',fl:'移轉層次',tf:'總樓層數',ha:'建物現況格局-廳',ba:'建物現況格局-衛',pt:'車位類別',mn:'主建物面積',el:'電梯',z1:'都市土地使用分區',z2:'非都市土地使用編定'}).map(([k,v])=>[k,I(v)]));
  let city='';for(const r of R.slice(2,60)){const a=norm(r[f.ad]);city=Object.values(CITY).find(c=>a.startsWith(c))||'';if(city)break}
  if(!city)city=CITY[(String(name||'').match(/([a-zA-Z])_lvr/)||[])[1]?.toUpperCase()]||'';
  if(!city)throw new Error('看不出是哪個縣市的檔案。');
  const out={};let n=0;
  for(const r of R.slice(1)){
    const di=norm(r[f.di]),d=roc(r[f.dt]),to=N(r[f.to]),tg=r[f.tg]||'';if(!/[\u4e00-\u9fff]/.test(di)||!d||to<1e5||tg.startsWith('車位'))continue;
    const bl=N(r[f.bl])/P,la=N(r[f.la])/P,pa=N(r[f.pa])/P,pp=N(r[f.pp]);let fl=BAD.test(r[f.no]||'')?1:0,ty,sz,un;
    if(tg.startsWith('土地')){ty='土地';sz=la;un=to/la}
    else{ty=(TY.find(([k])=>(r[f.ty]||'').includes(k))||[0,'其他'])[1];if(pp>0&&bl-pa>1){sz=bl-pa;un=(to-pp)/sz}else{sz=bl;un=to/bl;if(tg.includes('車位')||pa>0||pp>0)fl|=2}}
    if(!(sz>=.5)||!(un>100&&un<2e7))continue;
    let a=norm(r[f.ad]);for(const p of[city,di])if(a.startsWith(p))a=a.slice(p.length);
    const b=roc(r[f.bu]),x=v=>Math.round(v*10)/10;
    (out[di]=out[di]||[]).push([r[f.id]||a+d+to,d,a,ty,x(sz),x(un/1e4),Math.round(to/1e4),b?Math.floor(d/1e4)-Math.floor(b/1e4):-1,N(r[f.rm]),x(la),fl,x(pa),Math.round(pp/1e4),tg.includes('車位')||pa>0||pp>0?Math.max(1,N((r[f.nb]||'').match(/車位(\d+)/)?.[1])):0,/平面/.test(r[f.pt]||'')?'平':/機械|塔/.test(r[f.pt]||'')?'機':'',flr(r[f.fl]),cn(r[f.tf]),ty==='土地'?'':[N(r[f.rm]),N(r[f.ha]),N(r[f.ba])].join('/'),x(N(r[f.mn])/P),r[f.el]==='有'?1:r[f.el]==='無'?0:-1,(r[f.z1]||r[f.z2]||'').trim().slice(0,12),fl&1?(r[f.no]||'').trim().slice(0,28):'']);n++}
  if(!n)throw new Error('檔案裡沒有可以用的資料。');
  return{city,out,n}}
const read=async f=>{const b=await f.arrayBuffer(),h=new Uint8Array(b,0,Math.min(2,b.byteLength));if(h[0]===80&&h[1]===75)throw new Error('這是壓縮檔，先解壓縮再選裡面的 csv。');try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){return new TextDecoder('big5').decode(b)}};
let dbp;const db=()=>dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open('x1-lvr',1);r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=async(m,fn)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('d',m),q=fn(t.objectStore('d'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})};
let META={},cache={};
const now=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const WEB='https://raw.githubusercontent.com/chengliu0319-glitch/x1/lvr-data/';let web=null;
const init=async()=>{let own={};try{own=await tx('readonly',s=>s.get('meta'))||{}}catch(e){}
  try{const r=await fetch(WEB+'index.json',{signal:AbortSignal.timeout(12000)});if(r.ok)web=await r.json()}catch(e){}
  META={...own};if(web)for(const c in web.cities){const w=web.cities[c],o=own[c];META[c]=o?{dist:{...w.dist,...o.dist},from:Math.min(o.from,w.from),to:Math.max(o.to,w.to)}:w}return META};
async function add(text,name){const{city,out,n}=parse(text,name);const own=await tx('readonly',s=>s.get('meta'))||{},m=own[city]||{dist:{},from:99999999,to:0};let fresh=0;
  for(const di in out){const k=city+di,old=await tx('readonly',s=>s.get(k))||[],ids=new Set(old.map(r=>r[0])),add=out[di].filter(r=>!ids.has(r[0])&&ids.add(r[0]));fresh+=add.length;const all=old.concat(add);await tx('readwrite',s=>s.put(all,k));delete cache[k];m.dist[di]=all.length;for(const r of add){if(r[1]<m.from)m.from=r[1];if(r[1]>m.to)m.to=r[1]}}
  own[city]=m;await tx('readwrite',s=>s.put(own,'meta'));cache={};await init();return{city,n,fresh}}
const wipe=async()=>{await tx('readwrite',s=>s.clear());cache={};await init()};
const rows=async(c,d)=>{if(cache[c+d])return cache[c+d];let o=[],w=[];try{o=await tx('readonly',s=>s.get(c+d))||[]}catch(e){}
  if(web?.cities[c]?.dist[d]){const r=await fetch(WEB+encodeURIComponent(c)+'/'+encodeURIComponent(d)+'.json',{signal:AbortSignal.timeout(20000)}).catch(()=>null);if(r?.ok)w=await r.json();else if(!o.length)throw new Error('net')}
  const ids=new Set(w.map(r=>r[0]));return cache[c+d]=w.concat(o.filter(r=>!ids.has(r[0]))).filter(r=>r[1]<=now()&&r[1]>=now()-5e4)};
const CN='零一二三四五六七八九十';
function addr(s,areas){let a=norm(s);const cs=Object.keys(META);let city=Object.values(CITY).find(c=>a.includes(c))||cs.find(c=>a.includes(c.slice(0,2)))||'',dist='';
  const all=city?[city]:cs,pick=t=>{for(const c of all)for(const d of Object.keys(META[c]?.dist||{}).sort((x,y)=>y.length-x.length))if(t.includes(d)||(d.length>2&&t.includes(d.slice(0,-1))))return[c,d]};
  const h=pick(a)||pick(norm((areas||[]).join(' ')));if(h)[city,dist]=h;
  if(!dist)dist=(a.replace(city,'').match(/^[\u4e00-\u9fff]{1,3}[區鄉鎮市]/)||[''])[0];
  let r=a;for(const p of[city,city.slice(0,2),dist,dist.length>2?dist.slice(0,-1):''])if(p&&r.startsWith(p))r=r.slice(p.length);
  r=r.replace(/^[區鄉鎮市]/,'').replace(/^[\u4e00-\u9fff]{1,4}里(\d+鄰)?/,'').replace(/(\d+)段/,(m,n)=>(CN[+n]||n)+'段');
  return{city,dist,...road(r)}}
const road=r=>{const m=r.match(/^(.*?(?:路|街|大道)(?:[一二三四五六七八九十]+段)?)/);return{road:m?m[1]:'',lane:+(r.match(/(\d+)巷/)||[])[1]||0,no:+(r.match(/(\d+)(?:之\d+|-\d+)?號/)||[])[1]||0}};
const Q=(a,p)=>{const i=(a.length-1)*p,l=Math.floor(i);return a[l]+(a[Math.ceil(i)]-a[l])*(i-l)};
async function est({address,areas,ping,type}){
  const A=addr(address,areas);if(!A.dist)return{err:'nodist',A};
  if(!META[A.city]?.dist[A.dist])return{err:'nodata',A};
  let raw;try{raw=await rows(A.city,A.dist)}catch(e){return{err:'net',A}}const all=raw.map(r=>({r,...road(r[2])}));
  const same=A.road&&A.no?all.filter(x=>x.road===A.road&&x.lane===A.lane&&x.no===A.no):[];
  let ty=type||'';if(!ty&&same.length){const c={};same.forEach(x=>c[x.r[3]]=(c[x.r[3]]||0)+1);ty=Object.keys(c).sort((x,y)=>c[y]-c[x])[0]}
  const sizes=[...same.filter(x=>x.r[3]!=='土地').reduce((m,x)=>m.set(x.r[4],(m.get(x.r[4])||0)+1),new Map())].sort((x,y)=>x[0]-y[0]);
  const ok=x=>!x.r[10]&&(ty?x.r[3]===ty:x.r[3]!=='土地'),near=x=>!ping||Math.abs(x.r[4]-ping)<=ping*.35;
  const T=[['同一個門牌',same,2],['同一段路、前後 60 號內',A.road&&A.no?all.filter(x=>x.road===A.road&&x.lane===A.lane&&Math.abs(x.no-A.no)<=60):[],3],['同一條路',A.road?all.filter(x=>x.road===A.road):[],3],[A.dist+'同類型',all,3]];
  for(const[label,L,min]of T)for(const f of label==='同一個門牌'?[x=>ok(x)]:[x=>ok(x)&&near(x),ok]){const g=L.filter(f);if(g.length>=min){const u=g.map(x=>x.r[5]).sort((a,b)=>a-b);
    return{A,ty,sizes,label:label+(f!==ok&&ping&&label!=='同一個門牌'?'、坪數相近':''),n:g.length,mid:Q(u,.5),lo:Q(u,.25),hi:Q(u,.75),list:g.map(x=>x.r).sort((a,b)=>b[1]-a[1]).slice(0,30)}}}
  return{err:'few',A,ty,sizes}}
const seasons=()=>{const d=new Date();let y=d.getFullYear()-1911,q=Math.floor(d.getMonth()/3),o=[];if(!q){q=4;y--}while(o.length<4){o.push([y,q]);if(!--q){q=4;y--}}return o};
const url=(c,[y,q])=>`https://plvr.land.moi.gov.tw/DownloadSeason?season=${y}S${q}&fileName=${c}_lvr_land_A.csv`;
return{CITY,now,read,init,add,wipe,est,seasons,url,parse,get meta(){return META},get auto(){return web?.updated||''},types:['大樓','華廈','公寓','套房','透天','店面','辦公','廠房','土地']}})();
