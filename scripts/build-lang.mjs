// 由首頁 index.html 產生 en、ja、ko、zh-hans、vi、fil、yue 七個語言的首頁。改完 index.html 後在專案根目錄執行:node scripts/build-lang.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync('index.html', 'utf8');
const D = JSON.parse(src.match(/var D = (\{.*?\}\})(?=[,;\n])/s)[1]);
const LANG = { en: ['en', 'en', 'English'], ja: ['ja', 'ja', '日本語'], ko: ['ko', 'ko', '한국어'], 'zh-Hans': ['zh-hans', 'zh-CN', '简体中文'], vi: ['vi', 'vi', 'Tiếng Việt'], fil: ['fil', 'fil', 'Filipino'], yue: ['yue', 'zh-HK', '廣東話'] };
// 這兩種語言的人看得懂中文頁,連結照中文首頁
const READS_ZH = ['zh-Hans', 'yue'];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), attr = s => esc(s).replace(/"/g, '&quot;');
const un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const zh = { title: un(src.match(/<title>(.*?)<\/title>/)[1]), desc: un(src.match(/name="description" content="([^"]*)/)[1]) };
for (const m of src.matchAll(/<\w+[^<>]* data-i18n="(\w+)"[^<>]*>([^<]*)</g)) zh[m[1]] = un(m[2]);
for (const m of src.matchAll(/aria-label="([^"]*)" data-i18n-aria="(\w+)"/g)) zh[m[2]] ??= un(m[1]);
const BASE = 'https://chengliu0319-glitch.github.io/x1/';
const must = (s, a, b) => { if (!s.includes(a)) throw new Error('首頁裡找不到:' + a); return s.replace(a, () => b); };
for (const [k, [dir, code, name]] of Object.entries(LANG)) {
  mkdirSync(dir, { recursive: true });
  const t = D[k], miss = Object.keys(zh).filter(x => !t[x]);
  if (miss.length) throw new Error(`${k} 少了翻譯:${miss.join(', ')}`);
  let h = src.replace('<html lang="zh-TW">', `<html lang="${code}">`)
    .replace(/<title>.*?<\/title>/, () => `<title>${esc(t.title)}</title>`)
    .replace(/((?:og|twitter):title" content=")[^"]*/g, (_, a) => a + attr(t.title))
    .replace(/((?:"description"|:description") content=")[^"]*/g, (_, a) => a + attr(t.desc))
    .replace(/(<\w+[^<>]* data-i18n="(\w+)"[^<>]*>)[^<]*/g, (_, a, id) => a + esc(t[id]))
    .replace(/aria-label="[^"]*"( data-i18n-aria="(\w+)")/g, (_, a, id) => `aria-label="${attr(t[id])}"${a}`)
    .replace(/(id="langCurrent">)[^<]*/, (_, a) => a + name)
    .replace(`rel="canonical" href="${BASE}"`, `rel="canonical" href="${BASE}${dir}/"`)
    .replace(`property="og:url" content="${BASE}"`, `property="og:url" content="${BASE}${dir}/"`)
    // 「直接問」只有中文,其他語言改成直接聯絡
    .replace('class="path path-ask" href="ask.html"', m => READS_ZH.includes(k) ? m : 'class="path path-ask" href="#contact"')
    // 「慢慢看」的路線只有中文,其他語言改成往下看首頁的整理
    .replace('class="path path-read" href="read/"', m => READS_ZH.includes(k) ? m : 'class="path path-read" href="#browse"')
    // 需求表只有中文,越南文、菲律賓文直接打開聯絡的小視窗
    .replace(/href="need\.html[^"]*"/g, m => k === 'vi' || k === 'fil' ? 'href="#contact"' : m)
    .replace(/((?:href|src)=")(?!https?:|#|mailto:|tel:|data:)(?:\.\/)?/g, '$1../');
  // 語言首頁:原本的中文放進字典,預設顯示這一頁的語言
  h = h.replace(/var D = \{.*?\}\}(?=[,;\n])/s, () => "var D = " + JSON.stringify({ ...D, 'zh-Hant': zh }));
  h = must(h, "if (el.dataset.zh === undefined) el.dataset.zh = el.textContent;", "if (el.dataset.zh === undefined) el.dataset.zh = D['zh-Hant'][el.dataset.i18n];");
  h = must(h, "if (el.dataset.zhAria === undefined) el.dataset.zhAria = el.getAttribute('aria-label');", "if (el.dataset.zhAria === undefined) el.dataset.zhAria = D['zh-Hant'][el.dataset.i18nAria];");
  h = h.replace(/var ZH = \{.*?\};\n/s, () => "var ZH = D['zh-Hant'];\n");
  h = h.replace(/function pick\(\) \{.*?return 'en';\n        \}/s, () => `function pick() {\n            var q = new URLSearchParams(location.search).get('lang');\n            return q && D[q] ? q : '${k}';\n        }`);
  h = must(h, 'setLang(pick(), false);', "setLang(pick(), !new URLSearchParams(location.search).get('lang'));");
  // 樣式不能被翻譯取代動到
  const css = x => (x.match(/<style.*?<\/style>/gs) || []).join('');
  if (css(h) !== css(src)) throw new Error(`${dir} 的樣式和首頁不一致`);
  writeFileSync(`${dir}/index.html`, h);
  console.log(dir, h.length);
}
