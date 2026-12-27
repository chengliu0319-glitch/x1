/* 檢查每一頁都有「聯絡我」:要先載入 tools/line.js,再載入 contact.js,而且全站是同一版。
   執行:node scripts/contact-check.mjs。GitHub 每次更新也會自動跑(.github/workflows/check.yml)。 */
import {readFileSync,readdirSync} from 'node:fs';
const root=new URL('../',import.meta.url);
/* 不檢查:媒合板維持原樣 */
const SKIP=/^match\//;
const pages=readdirSync(root,{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>f.endsWith('.html')&&!/(^|\/)(node_modules|\.git)\//.test(f)&&!SKIP.test(f)).sort();
let bad=0,n=0;const seen={};
const say=m=>{bad++;console.log(m);};
for(const f of pages){
  const s=readFileSync(new URL(f,root),'utf8');
  if(/http-equiv="refresh"/.test(s))continue; /* 只負責轉到別頁 */
  n++;
  const line=s.search(/<script src="[^"]*tools\/line\.js|<script src="line\.js/),me=s.match(/<script src="[^"]*contact\.js\?v=(\w+)"/);
  if(!me){say(`${f}:沒有「聯絡我」,結尾要加 <script src="…tools/line.js?v=…"></script><script src="…contact.js?v=…"></script>`);continue;}
  if(line<0||line>me.index)say(`${f}:tools/line.js 要放在 contact.js 前面`);
  (seen[me[1]]??=[]).push(f);
}
const v=Object.entries(seen).sort((a,b)=>b[1].length-a[1].length);
for(const [k,list] of v.slice(1))say(`contact.js 版本不一樣(v=${k},其他頁是 v=${v[0][0]}):${list.join('、')}`);
console.log(bad?`${bad} 個地方要補`:`${n} 頁都有「聯絡我」`);process.exit(bad?1:0);
