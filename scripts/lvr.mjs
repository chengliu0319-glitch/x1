// 下載內政部實價登錄開放資料(買賣),整理成每個行政區一個 JSON,給 match/ 查行情用。解析規則和網頁共用 match/lvr.js
import fs from 'node:fs';
const OUT=process.argv[2],SEASONS=8;
globalThis.window={};(0,eval)(fs.readFileSync(new URL('../match/lvr.js',import.meta.url),'utf8'));
const LVR=globalThis.window.LVR,wait=ms=>new Promise(r=>setTimeout(r,ms));
async function get(u){let e;for(let i=0;i<3;i++){try{const r=await fetch(u,{headers:{'user-agent':'Mozilla/5.0 (x1 property site, open data)'},signal:AbortSignal.timeout(90000)});return new TextDecoder().decode(await r.arrayBuffer())}catch(x){e=x;await wait(4000*(i+1))}}console.log('連不到',u,e?.cause?.code||e?.message);return''}
const d=new Date();let y=d.getFullYear()-1911,q=Math.floor(d.getMonth()/3)+1;const S=['now'];for(let i=0;i<=SEASONS;i++){S.push([y,q]);if(!--q){q=4;y--}}
const D={},ids=new Set();let files=0,rows=0;
for(const s of S){let miss=0;for(const c of Object.keys(LVR.CITY)){if(miss>=4&&files===0||miss>=8)break;
  const u=s==='now'?`https://plvr.land.moi.gov.tw/Download?fileName=${c}_lvr_land_A.csv`:LVR.url(c,s),t=await get(u);await wait(300);
  if(!t.slice(0,200).includes('鄉鎮市區')){miss++;if(miss<3)console.log('不是資料檔',u,JSON.stringify(t.slice(0,80)));continue}
  if(!files)console.log('欄位',t.slice(0,t.indexOf('\n')));
  try{const p=LVR.parse(t,c+'_lvr');files++;for(const di in p.out)for(const r of p.out[di]){if(ids.has(r[0]))continue;ids.add(r[0]);((D[p.city]??={})[di]??=[]).push(r);rows++}}catch(e){console.log(u,e.message)}}
  console.log(String(s),'檔案',files,'筆數',rows)}
if(rows<100000){console.log('資料太少,這次不更新');process.exit(1)}
const idx={v:2,updated:d.toISOString().slice(0,10),cities:{}};
for(const c in D){fs.mkdirSync(`${OUT}/${c}`,{recursive:true});const m=idx.cities[c]={dist:{},from:99999999,to:0};for(const di in D[c]){const a=D[c][di].sort((x,z)=>z[1]-x[1]);m.dist[di]=a.length;m.from=Math.min(m.from,a.at(-1)[1]);m.to=Math.max(m.to,a[0][1]);fs.writeFileSync(`${OUT}/${c}/${di}.json`,JSON.stringify(a))}}
fs.writeFileSync(`${OUT}/index.json`,JSON.stringify(idx));console.log('完成',rows);
