/* 檢查「直接問」題庫(ask-data.js)的數字是不是都還寫在出處頁上、連結的頁面在不在、常見問題的題目有沒有改名。
   執行:node scripts/ask-check.mjs */
import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
const T=createRequire(import.meta.url)('../ask-data.js'),root=new URL('../',import.meta.url);
const text=p=>readFileSync(new URL(p,root),'utf8').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,'').replace(/\s+/g,'');
let bad=0;const say=m=>{bad++;console.log(m);};
const faq=text('global/faq.html');
for(const t of T){
  if(t.faq&&!faq.includes(t.faq.replace(/\s+/g,'')))say(`常見問題找不到這一題:${t.faq}`);
  const files=(t.s||[]).filter(x=>!/^https?:/.test(x[1])).map(x=>x[1].replace(/[#?].*$/,'').replace(/^\.\/$/,'index.html')).concat(t.x||[]);
  for(const f of files)if(!existsSync(new URL(f,root)))say(`${t.id||t.faq}:沒有這個頁面 ${f}`);
  if(!t.a)continue;
  const src=files.filter(f=>existsSync(new URL(f,root))).map(text).join(' ')+text('tools/strings.js');
  for(const line of t.a)for(const m of line.replace(/「[^」]*」/g,'').replace(/\s+/g,'').matchAll(/\d[\d,.]*(?:%|萬|年|個月|天|公頃|倍|月)?/g))
    if(!src.includes(m[0]))say(`${t.id}:「${m[0]}」不在出處頁裡 → ${line}`);
}
console.log(bad?`${bad} 個地方要對一下`:'題庫的數字和出處都對得上');process.exit(bad?1:0);
