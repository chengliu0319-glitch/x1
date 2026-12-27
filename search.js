/* 全站搜尋(2026-12-27)
   - 首頁：大照片下面的搜尋框，加上右上角的放大鏡；其他頁：頁首的「搜尋」按鈕。
   - 要搜尋哪些頁由 sitemap.xml 決定，內容在使用者點進搜尋框時才讀，所以頁面改了不用另外更新索引。
     新增頁面時，把網址加進 sitemap.xml,並在 </body> 前放 <script src="(路徑)/search.js" defer></script>。
   - 連結後面的 #go= 是要跳到的小標，頁面打開後由這支程式捲過去。
   - 輸入的字只在瀏覽器裡比對，不會傳出去。 */
(function () {
  'use strict';
  var ROOT = new URL('.', document.currentScript.src).href;
  var HERE = location.href.split(/[?#]/)[0].replace(/index\.html$/, '');
  var IS_HOME = !!document.querySelector('.app-container');

  /* ---------- 介面文字 ---------- */
  var UI = {
    'zh-TW': { b: '搜尋', t: '想找什麼？', s: '輸入關鍵字或想問的問題，按搜尋就會跳到那一段。', p: '例如：日本買房要繳什麼稅', x: '關閉', load: '搜尋中…', none: '找不到相關內容，換個說法試試，或直接問我。', ask: '跟我聯絡', fail: '內容讀取失敗，請檢查網路後再試一次。', n: ' 筆結果', part: '有些頁面沒讀到，結果可能不完整。', lang: '' },
    'zh-CN': { b: '搜索', t: '想找什么？', s: '输入关键字或想问的问题，按搜索就会跳到那一段。', p: '例如：日本买房要缴什么税', x: '关闭', load: '搜索中…', none: '找不到相关内容，换个说法试试，或直接问我。', ask: '跟我联系', fail: '内容读取失败，请检查网络后再试一次。', n: ' 条结果', part: '有些页面没读到，结果可能不完整。', lang: '搜索结果以繁体中文显示。' },
    en: { b: 'Search', t: 'What are you looking for?', s: 'Type a keyword or a question and press Search to jump to that section.', p: 'e.g. Japan property tax', x: 'Close', load: 'Searching…', none: 'Nothing found. Try other words, or ask me directly.', ask: 'Contact me', fail: 'Could not load the content. Check your connection and try again.', n: ' results', part: 'Some pages did not load, so results may be incomplete.', lang: 'Results are shown in Traditional Chinese.' },
    ja: { b: '検索', t: '何をお探しですか？', s: 'キーワードや質問を入力して検索を押すと、該当箇所へ移動します。', p: '例：日本 税金', x: '閉じる', load: '検索中…', none: '見つかりませんでした。別の言葉で試すか、直接お問い合わせください。', ask: 'お問い合わせ', fail: '読み込みに失敗しました。通信環境を確認して、もう一度お試しください。', n: ' 件', part: '一部のページを読み込めなかったため、結果が不完全な場合があります。', lang: '検索結果は繁体字中国語で表示されます。' },
    ko: { b: '검색', t: '무엇을 찾으세요?', s: '키워드나 질문을 입력하고 검색을 누르면 해당 부분으로 이동합니다.', p: '예: 일본 세금', x: '닫기', load: '검색 중…', none: '찾을 수 없습니다. 다른 단어로 검색하거나 직접 문의해 주세요.', ask: '문의하기', fail: '내용을 불러오지 못했습니다. 연결을 확인하고 다시 시도해 주세요.', n: '건', part: '일부 페이지를 불러오지 못해 결과가 불완전할 수 있습니다.', lang: '검색 결과는 번체 중국어로 표시됩니다.' }
  };
  var CHIPS = {
    'zh-TW': ['日本買房要繳什麼稅', '賣房實拿多少', '農地變建地', '房子留給小孩', '買房移居哪一國'],
    'zh-CN': ['日本买房要缴什么税', '卖房实拿多少', '农地变建地', '房子留给小孩', '买房移居哪一国'],
    en: ['Japan tax', 'Sell a home', 'Inheritance', 'Visa', 'Contact'],
    ja: ['日本 税金', '売却', '相続', 'ビザ', '連絡先'],
    ko: ['일본 세금', '매도', '상속', '비자', '연락처']
  };
  function lang() { var l = document.documentElement.lang; return UI[l] ? l : /^zh-(cn|hans)/i.test(l) ? 'zh-CN' : 'zh-TW'; }
  function T(k) { return UI[lang()][k]; }

  /* ---------- 字的整理：繁簡視為同一個字，長度不變，標示關鍵字時位置才對得上 ---------- */
  var FROM = '丟並亂亞佔併來侶係個們倫側傑備傳債僅價儀億償優儲兌兒內兩冊凍別刪則創剷劃劍動務勞勢匯區協卻參員問啟喪喬單嗎嘯嚀嚴囑國圍園圓圖團執報場塊塗塵墊壓夠夢夾奧婁婦孫學實寧審寫寬寵將專尋對導層屬島師帳帶幣幫幾庫廚廟廠廢廣廳張強彈彙後徑從復徵愛態慣慮憂憑憲應戰戶拋捲掃掛採揚換損搶撥擁擇擊擋擔據擬擺擾攏攝攤敗數斷於昇時晉暫書會東査條棄棟業極構槍槓樓標樣樹機橫檔檢檯檳檻櫚欄權歲歷歸殺氣決沒況淨減測準溝溫滯滾滿漁漲漸潔潛潤澀濟濤濱灘灣災為烏無煩熱燈燒營爛爭爾牆狀狹獄獨獲獻現環產産畝畫異當疊療發盜盡監盤眾瞞碩確碼磯礎礙祿禮稅種稱積窪竊筆節範築簡簽籠紀約紅紋納紐紓純紙級紛細紹終組結絕絡給統經綜綠維綱網綴緊緒線締編緩練縣縫縮總績織繕繪繫繰繳繼續罰罵羅義習聖聞聯聲職聽脫腦腳臨臺與興舉舊華菸萊萬蓋蕩薩藍藥蘆蘇蘭處虛號虧螢術衛衝裏補裝裡製複襲見規視親覺覽觀觸訂計訊討訓託記訪設許訴診註証詐評詢試詩話該詳誌認誕語誠誤誦說説誰課調談請論諧諮諱諸諾謄講證識譯議護讀變讓豬貓貝負財貢貨責貴買貸費貼貿賃資賊賓賠賣賦質賺購贈跡蹤躉車軍軒較載輔輕輩輪輯輸轉辦農這連週進遊運過達違遞遠適遲遷選遺邁還邊邏郵鄰醫釋針鈕銀銖銷鋪錄錢錨錯録鍰鍵鎊鎖鎮鏈鏡鐘鐵鑑鑰長門閉開閒間閣閱關陰陸隊階際隨險隱隻雖雙雜離難電霧靈靜韓響頁頂頃項順須預頓領頭頻題額顏願類顧顯風颱飛飯飾養餘館饋馬駐駕騙驅驗驟髒體髮鬆鬧麼黃點黨齊齋齡龍', TO = '丢并乱亚占并来侣系个们伦侧杰备传债仅价仪亿偿优储兑儿内两册冻别删则创铲划剑动务劳势汇区协却参员问启丧乔单吗啸咛严嘱国围园圆图团执报场块涂尘垫压够梦夹奥娄妇孙学实宁审写宽宠将专寻对导层属岛师帐带币帮几库厨庙厂废广厅张强弹汇后径从复征爱态惯虑忧凭宪应战户抛卷扫挂采扬换损抢拨拥择击挡担据拟摆扰拢摄摊败数断于升时晋暂书会东查条弃栋业极构枪杠楼标样树机横档检台槟槛榈栏权岁历归杀气决没况净减测准沟温滞滚满渔涨渐洁潜润涩济涛滨滩湾灾为乌无烦热灯烧营烂争尔墙状狭狱独获献现环产产亩画异当叠疗发盗尽监盘众瞒硕确码矶础碍禄礼税种称积洼窃笔节范筑简签笼纪约红纹纳纽纾纯纸级纷细绍终组结绝络给统经综绿维纲网缀紧绪线缔编缓练县缝缩总绩织缮绘系缲缴继续罚骂罗义习圣闻联声职听脱脑脚临台与兴举旧华烟莱万盖荡萨蓝药芦苏兰处虚号亏萤术卫冲里补装里制复袭见规视亲觉览观触订计讯讨训托记访设许诉诊注证诈评询试诗话该详志认诞语诚误诵说说谁课调谈请论谐咨讳诸诺誊讲证识译议护读变让猪猫贝负财贡货责贵买贷费贴贸赁资贼宾赔卖赋质赚购赠迹踪趸车军轩较载辅轻辈轮辑输转办农这连周进游运过达违递远适迟迁选遗迈还边逻邮邻医释针钮银铢销铺录钱锚错录锾键镑锁镇链镜钟铁鉴钥长门闭开闲间阁阅关阴陆队阶际随险隐只虽双杂离难电雾灵静韩响页顶顷项顺须预顿领头频题额颜愿类顾显风台飞饭饰养余馆馈马驻驾骗驱验骤脏体发松闹么黄点党齐斋龄龙', MAP = { '臺': '台' };
  for (var i = 0; i < FROM.length; i++) MAP[FROM[i]] = TO[i];
  function norm(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) {
      var c = s[i], n = s.charCodeAt(i);
      if (n >= 0xFF01 && n <= 0xFF5E) c = String.fromCharCode(n - 0xFEE0);
      c = MAP[c] || c; var low = c.toLowerCase(); o += low.length === 1 ? low : c;
    }
    return o;
  }

  /* ---------- 國家與同義詞 ---------- */
  var COUNTRY = {
    japan: '日本 japan 일본', malaysia: '馬來西亞 大馬 malaysia マレーシア 말레이시아', thailand: '泰國 thailand タイ 태국', vietnam: '越南 vietnam ベトナム 베트남',
    philippines: '菲律賓 philippines フィリピン 필리핀', singapore: '新加坡 星國 singapore シンガポール 싱가포르', australia: '澳洲 澳大利亞 australia オーストラリア 호주',
    newzealand: '紐西蘭 新西蘭 new_zealand newzealand ニュージーランド 뉴질랜드', canada: '加拿大 canada カナダ 캐나다', uk: '英國 united_kingdom england britain uk イギリス 영국',
    usa: '美國 united_states america usa アメリカ 미국', dubai: '杜拜 迪拜 阿聯 阿聯酋 dubai uae ドバイ 두바이'
  };
  /* 「說法 說法 | 網站上的用字」：左邊任何一個說法出現，就去找右邊的字(左邊的中文字本身也會找) */
  var SYN = [
    '賣房子 賣房 賣屋 售屋 出售 賣掉 sell selling 売却 매도 | 賣房',
    '買房子 買房 買屋 購屋 置產 buy buying 購入 매수 부동산 | 買房 購屋',
    '實拿 拿到多少 剩多少 | 實際拿到 實拿 賣房稅費試算',
    '稅金 稅費 繳稅 報稅 課稅 稅法 稅 tax taxes 税金 세금 | 稅',
    '費用 花費 花多少 多少錢 要花多少 手續費 cost costs fee fees 費用 비용 | 費用 總花費 要付哪些錢',
    '遺產 繼承 過世 去世 往生 死亡 身後 inheritance inherit estate 相続 상속 | 繼承 遺產 過世',
    '贈與 贈予 送給小孩 送小孩 給小孩 給孩子 給子女 過給小孩 過戶給小孩 過戶給孩子 留給小孩 留給孩子 留給子女 gift 贈与 증여 | 贈與 給孩子 過戶方式',
    '過戶 transfer 名義変更 명의이전 | 過戶',
    '房貸 貸款 借錢 銀行 利率 mortgage loan ローン 대출 | 貸款 房貸',
    '移民 移居 長住 搬去 居留 簽證 綠卡 pr visa residency immigration ビザ 移住 비자 이민 | 移居 居留 簽證',
    '讀書 上學 學校 念書 教育 school schools 学校 학교 | 小孩讀書 學校',
    '治安 安全 危險 哪一區 哪區 住哪 地段 area areas safe safety 治安 치안 | 治安 哪裡好住 要小心',
    '看病 醫療 醫院 健保 hospital medical 病院 병원 | 看病 醫療',
    '生活費 物價 開銷 living | 生活開銷',
    '出租 租金 收租 房東 包租 投報 投報率 rent rental 賃貸 임대 | 出租 租金',
    '農建地 農轉建 農地變更 農地變建地 農地轉建地 變更地目 地目變更 | 農地變建地 農地變更',
    '農地 田地 農田 farmland 農地 농지 | 農地',
    '土地 land 토지 | 土地',
    '增值稅 土增稅 | 土地增值稅',
    '房地合一 合一稅 | 房地合一',
    '重購 換屋 換房 退稅 | 重購退稅',
    '房屋稅 地價稅 每年繳 | 房屋稅 地價稅',
    '地號 公告現值 使用分區 謄本 地籍 | 查地號 公告現值 使用分區',
    '實價登錄 成交價 行情 房價 估價 鑑價 房子值多少 price prices | 房屋行情 成交價 實價登錄 不動產交易實價查詢',
    '匯款 匯錢 匯出去 外匯 remittance 送金 송금 | 匯出去 匯款',
    '陷阱 詐騙 被騙 風險 小心 注意 scam risk 詐欺 사기 | 陷阱 注意 避開',
    '新聞 最新消息 時事 news ニュース 뉴스 | 購屋新聞',
    '比較 哪一國 哪國 哪個國家 推薦 compare 比較 비교 | 比較',
    '聯絡 聯繫 連絡 電話 手機 找你 預約 諮詢 line email contact phone 連絡先 問い合わせ 연락처 문의 | 聯絡我 電話',
    '作品 案例 裝潢 格局 改造 設計 翻新 portfolio renovation リフォーム 인테리어 | 格局 改造 作品',
    '關於你 你是誰 經歷 何文正 about プロフィール 소개 | 關於我',
    '保單 保險 insurance 保険 보험 | 保險 保單',
    '遺囑 will 遺言 유언 | 遺囑',
    '代書 代書費 地政士 | 代書',
    '房仲 仲介 仲介費 agent 仲介 중개 | 仲介'
  ];
  var TW = '台灣 臺灣 國內 taiwan 台湾 대만', ABROAD = '海外 國外 各國 外國 overseas abroad foreign 海外 해외';
  var STOP = '我想要知道 我想知道 我想問 請問一下 想了解 想知道 怎麼計算 怎麼算 怎麼辦 怎麼做 怎麼樣 可不可以 能不能 是不是 有沒有 會不會 要不要 可以嗎 要多少 多少 什麼 甚麼 怎麼 怎樣 如何 哪裡 哪些 哪個 哪一 請問 我想 想要 想看 想找 想問 查詢 查找 搜尋 可以 需要 應該 必須 關於 有關 相關 資訊 資料 規定 問題 一下 時候 要繳 要付 要準備 準備 我要 我們 你們 你 我 他 嗎 呢 吧 啊 的 了 要 會 能 想 看 查 找 繳 付 在 去 到 跟 和 與 及 或 是 有 嘛 the a an in of to for how what is are do does i my and or can with on about much want house home property'.split(' ');
  var CJK = /[㐀-鿿぀-ヿ가-힯]/;
  function words(s) { return s.trim().split(/\s+/).map(function (w) { return norm(w.replace(/_/g, ' ')); }); }
  var LEX = [];
  Object.keys(COUNTRY).forEach(function (k) { words(COUNTRY[k]).forEach(function (w) { LEX.push({ w: w, c: k }); }); });
  words(TW).forEach(function (w) { LEX.push({ w: w, tw: 1 }); });
  words(ABROAD).forEach(function (w) { LEX.push({ w: w, ab: 1 }); });
  SYN.forEach(function (l, i) { var p = l.split('|'), alt = words(p[1]); words(p[0]).forEach(function (w) { LEX.push({ w: w, g: i, alt: alt }); }); });
  STOP.forEach(function (w) { LEX.push({ w: norm(w), stop: 1 }); });
  LEX.sort(function (a, b) { return b.w.length - a.w.length; });

  /* 把一句話拆成要找的詞 */
  function parse(q) {
    var s = norm(q).replace(/[\s,.?!:;'"()\/、,。?!:;「」『』()~\-]+/g, ' ').trim(), r = { c: {}, nc: 0, tw: 0, ab: 0, terms: [], raw: s }, rest = '', seen = {};
    function add(key, alt, exact) { if (seen[key]) { if (exact && seen[key].alt.indexOf(exact) < 0) seen[key].alt.push(exact); return; } var t = seen[key] = { alt: alt.slice() }; if (exact && t.alt.indexOf(exact) < 0) t.alt.push(exact); r.terms.push(t); }
    for (var i = 0; i < s.length;) {
      var hit = null;
      for (var j = 0; j < LEX.length; j++) {
        var L = LEX[j];
        if (s.substr(i, L.w.length) !== L.w) continue;
        if (!CJK.test(L.w) && (/[a-z0-9]/.test(s[i - 1] || '') || /[a-z0-9]/.test(s[i + L.w.length] || ''))) continue;
        hit = L; break;
      }
      if (!hit) { rest += s[i++]; continue; }
      rest += ' '; i += hit.w.length;
      if (hit.c) { if (!r.c[hit.c]) { r.c[hit.c] = 1; r.nc++; } }
      else if (hit.tw) r.tw = 1;
      else if (hit.ab) r.ab = 1;
      else if (hit.alt) add('g' + hit.g, hit.alt, /[㐀-鿿]/.test(hit.w) ? hit.w : null);
    }
    rest.split(' ').forEach(function (w) { if (w && (w.length > 1 || (CJK.test(w) && !r.terms.length && !r.nc))) add('w' + w, [w], null); });
    /* 整句都是口頭語時，就照原字找 */
    if (!r.terms.length && !r.nc && !r.tw && !r.ab && s) add('w' + s, [s], null);
    return r;
  }

  /* ---------- 讀取頁面，切成一段一段 ---------- */
  var HEAD = 'h1,h2,h3,h4,summary,.section-subtitle,.service-title,.faq-question,.list li>b,.key>b';
  var SKIP = 'script,style,noscript,template,.related,details.src,.mapdata,.lang-switch,.section-title,.crumbs,.bar';
  function clean(s) { return s.replace(/\s+/g, ' ').trim(); }
  function label(h) {
    if (h.matches('.qa summary')) { var c = h.cloneNode(true), n = c.querySelector('.n'); if (n) n.remove(); return clean(c.textContent); } /* 去掉題號 */
    return clean(h.textContent).replace(/\s*\d+ 項$/, '');
  }
  function heads(root) {
    return Array.prototype.filter.call(root.querySelectorAll(HEAD), function (h) { return !h.closest('.related,details.src,.lang-switch,.site-nav,.ss') && !h.matches('.section-title,.hero-role') && clean(h.textContent); });
  }
  /* 跳轉用的記號：有翻譯代號的用代號(換語言也找得到)，沒有的用小標文字；同名的加上第幾個 */
  function key(h) { var d = h.hasAttribute('data-i18n') ? h : h.querySelector('[data-i18n]'); return d ? 'k:' + d.getAttribute('data-i18n') : label(h); }
  function rank(h) { return h.matches('h1') ? 1 : h.matches('h2,.section-subtitle') ? 2 : h.matches('h3,summary,.faq-question') ? 3 : 4; }

  function index(path, doc) {
    var main = doc.querySelector('main') || doc.body, home = path === '', out = [], count = {};
    var kind = (path.match(/^(global|news|tools|tax)\//) || [])[1] || (home ? 'home' : 'estate');
    var ct = (path.match(/^(?:global|news)\/(\w+)\.html$/) || [])[1]; if (!COUNTRY[ct]) ct = null;
    var title = clean(doc.title.split(/[|｜]/)[0]);
    heads(main).forEach(function (h) { var k = key(h); count[k] = (count[k] || 0) + 1; h.__go = k + (count[k] > 1 ? '~' + count[k] : ''); });
    var cur = null, stack = [];
    function open(h) {
      var r = rank(h), box = h.closest('section[id]');
      if (home && r === 1) { cur = null; return; }
      while (stack.length && stack[stack.length - 1].r >= r) stack.pop();
      cur = { path: path, kind: kind, ct: ct, page: home ? '' : title, r: r, head: r === 1 ? title : label(h), up: stack.filter(function (x) { return x.r > 1; }).map(function (x) { return x.head; }), go: r === 1 ? '' : home && r === 2 && box ? box.id : 'go=' + encodeURIComponent(h.__go), body: '' };
      stack.push(cur); out.push(cur);
    }
    (function walk(n) {
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) { if (cur) cur.body += c.nodeValue; continue; }
        if (c.nodeType !== 1 || c.matches(SKIP)) continue;
        if (c.__go) { open(c); continue; }
        walk(c);
        if (cur && /^(P|LI|TD|TH|DIV|H\d|DT|DD|BR|LABEL|OPTION|TR|TIME)$/.test(c.tagName)) cur.body += ' ';
      }
    })(main);
    out.forEach(function (e) { e.body = clean(e.body); e.nh = norm(e.head); e.nb = norm(e.body); e.nt = norm(e.page); e.nu = norm(e.up.join(' ')); });
    return out.filter(function (e) { return e.body || e.r <= 2 || home; });
  }

  var DATA = null, PARTIAL = false, loading = null;
  function get(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }); }
  function load() {
    if (loading) return loading;
    loading = get(ROOT + 'sitemap.xml').then(function (x) {
      var seen = {}, pages = [];
      (x.match(/<loc>[^<]+/g) || []).forEach(function (l) {
        var p = l.replace(/^<loc>https?:\/\/[^\/]+\/(x1\/)?/, '');
        if (/^(en|ja|ko|zh-hans|match|net)\//.test(p) || seen[p]) return; seen[p] = 1; pages.push(p);
      });
      return Promise.all(pages.map(function (p) {
        return get(ROOT + p).then(function (h) { return index(p, new DOMParser().parseFromString(h, 'text/html')); }).catch(function () { PARTIAL = true; return []; });
      }));
    }).then(function (a) {
      DATA = [].concat.apply([], a); if (!DATA.length) throw new Error('empty');
      if (PARTIAL) loading = null; return DATA;
    }).catch(function (e) { loading = null; DATA = null; throw e; });
    PARTIAL = false; return loading;
  }

  /* ---------- 比對與排序 ---------- */
  function hits(s, w) {
    var n = 0, i = -1, en = !CJK.test(w);
    while ((i = s.indexOf(w, i + 1)) >= 0) { if (!en || !(/[a-z0-9]/.test(s[i - 1] || '') || /[a-z0-9]/.test(s[i + w.length] || ''))) n++; }
    return n;
  }
  /* 小標和輸入的句子最長連續相同的字數：越像原句，越往前排 */
  function common(a, b) {
    var best = 0;
    for (var i = 0; i < b.length - best; i++) while (i + best < b.length && b[i] !== ' ' && a.indexOf(b.substr(i, best + 1)) >= 0) best++;
    return best;
  }
  function find(q) {
    var p = parse(q), terms = p.terms, N = DATA.length;
    /* 整個詞找不到時，拆成兩個字一組再找 */
    terms = [].concat.apply([], terms.map(function (t) {
      if (t.alt.length > 1 || t.alt[0].length < 3 || !CJK.test(t.alt[0]) || DATA.some(function (e) { return (e.nh + e.nb).indexOf(t.alt[0]) >= 0; })) return [t];
      var w = t.alt[0], g = []; for (var i = 0; i < w.length - 1; i++) { var b = w.substr(i, 2); if (DATA.some(function (e) { return (e.nh + e.nb).indexOf(b) >= 0; })) g.push({ alt: [b] }); }
      return g.length ? g : [t];
    }));
    terms.forEach(function (t) {
      var df = 0; t.s = DATA.map(function (e) {
        var best = 0;
        t.alt.forEach(function (w) {
          var h = hits(e.nh, w), s = 0;
          if (h) s += 8 + 6 * w.length / Math.max(e.nh.length, w.length);
          if (hits(e.nt, w)) s += e.r === 1 ? 5 : 2.5;
          if (hits(e.nu, w)) s += 3;
          var b = hits(e.nb, w); if (b) s += 1 + Math.min(2, Math.log(b) + 200 / (200 + e.nb.length));
          if (s > best) best = s;
        });
        if (best) df++; return best;
      });
      t.idf = Math.log(1 + N / (1 + df));
    });
    var res = [];
    DATA.forEach(function (e, i) {
      var s = 0, m = 0;
      terms.forEach(function (t) { if (t.s[i]) { m++; s += t.s[i] * t.idf; } });
      if (terms.length) { if (!m) return; s *= Math.pow(m / terms.length, 1.5); } else s = 4;
      var inC = e.ct && p.c[e.ct];
      if (p.nc) {
        if (inC) s *= e.kind === 'news' ? 1.2 : 3;
        else {
          var named = Object.keys(p.c).some(function (k) { var w = words(COUNTRY[k])[0]; return e.nh.indexOf(w) >= 0; });
          if (named) s *= 1.6; else if (Object.keys(p.c).some(function (k) { return e.nb.indexOf(words(COUNTRY[k])[0]) >= 0; })) s *= .7; else return;
        }
        if (!terms.length) s *= e.r === 1 ? 6 : e.r === 2 ? 2 : 1;
      } else {
        var tw = e.kind === 'tools' || e.kind === 'tax' || e.kind === 'estate' || e.path === 'news/' || e.go === 'taiwan';
        if (p.tw) { if (tw) s *= 2; else if (e.kind !== 'home') s *= .4; }
        else if (p.ab) { if (e.kind === 'global') s *= e.ct ? 1.2 : 2; else s *= .5; if (!terms.length && e.r === 1) s *= 4; }
        else if (tw) s *= 1.5; else if (e.ct) s *= .4;
        if (p.tw && !terms.length && e.r === 1) s *= 3;
      }
      if (e.kind === 'news' && !terms.some(function (t) { return t.alt.indexOf(norm('購屋新聞')) >= 0; })) s *= .45;
      s *= 1 + 2 * Math.pow(common(e.nh, p.raw) / Math.max(4, p.raw.length), 2);
      if (e.r === 1) s *= 1.15; else if (e.r === 4) s *= .75;
      if (e.path === 'tools/' && e.r > 1) s *= .4;
      res.push({ e: e, s: s, cover: terms.length ? m / terms.length : 1 });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    var per = {}, out = [], max = p.nc === 1 ? 5 : 2;
    res.some(function (x) {
      if (out.length && x.s < out[0].s * .12) return true;
      per[x.e.path] = (per[x.e.path] || 0) + 1; if (per[x.e.path] <= max) out.push(x);
      return out.length >= 8;
    });
    out.words = [].concat.apply([], terms.map(function (t) { return t.alt; })).concat([].concat.apply([], Object.keys(p.c).map(function (k) { return words(COUNTRY[k]).slice(0, 1); })));
    out.words.sort(function (a, b) { return b.length - a.length; });
    return out;
  }

  /* ---------- 畫面 ---------- */
  function mark(el, text, ws) {
    var n = norm(text), i = 0, buf = '';
    function flush() { if (buf) { el.appendChild(document.createTextNode(buf)); buf = ''; } }
    while (i < text.length) {
      var w = ws.filter(function (w) { return n.substr(i, w.length) === w; })[0];
      if (w) { flush(); var m = document.createElement('mark'); m.textContent = text.substr(i, w.length); el.appendChild(m); i += w.length; } else buf += text[i++];
    }
    flush();
  }
  function snippet(e, ws) {
    var at = -1; ws.some(function (w) { at = e.nb.indexOf(w); return at >= 0; });
    var st = at > 24 ? at - 16 : 0; return (st ? '…' : '') + e.body.substr(st, 64) + (e.body.length > st + 64 ? '…' : '');
  }
  function url(e) { return ROOT + e.path + (e.go ? '#' + e.go : ''); }
  var uid = 0;
  function mk(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt) x.textContent = txt; return x; }

  function build(host, done) {
    var id = 'ss-r' + (++uid), form = mk('form', 'ss-form'), input = mk('input'), btn = mk('button', 'ss-go'), chips = mk('div', 'ss-chips'), info = mk('p', 'ss-info'), list = mk('ul', 'ss-list'), ime = 0, timer, turn = 0, last = null;
    form.setAttribute('role', 'search'); input.type = 'search'; input.autocomplete = 'off'; input.maxLength = 80; input.setAttribute('enterkeyhint', 'search'); input.setAttribute('aria-controls', id);
    btn.type = 'submit'; list.id = id; info.setAttribute('role', 'status'); form.appendChild(input); form.appendChild(btn);
    [form, chips, info, list].forEach(function (x) { host.appendChild(x); });
    function text() {
      input.placeholder = T('p'); input.setAttribute('aria-label', T('t')); btn.textContent = T('b'); chips.textContent = '';
      CHIPS[lang()].forEach(function (c) { var b = mk('button', '', c); b.type = 'button'; b.addEventListener('click', function () { input.value = c; run(false); }); chips.appendChild(b); });
      if (last) draw(last);
    }
    function jump(e) {
      if (done) done();
      var u = url(e), base = u.split('#')[0].replace(/index\.html$/, '');
      if (base === HERE || (e.path === '' && IS_HOME)) {
        if (!e.go) { window.scrollTo(0, 0); return; }
        if (location.hash === '#' + e.go) land(); else location.hash = e.go;
      } else location.href = u;
    }
    function draw(r) {
      last = r; list.textContent = ''; info.textContent = '';
      if (!r.length) { info.textContent = T('none') + ' '; var a = mk('a', '', T('ask')); a.href = ROOT + '#contact'; a.addEventListener('click', function (ev) { ev.preventDefault(); jump({ path: '', go: 'contact' }); }); info.appendChild(a); return; }
      info.textContent = r.length + T('n') + (PARTIAL ? ' · ' + T('part') : '') + (T('lang') ? ' · ' + T('lang') : '');
      r.forEach(function (x) {
        var e = x.e, li = mk('li'), a = mk('a'), where = [e.page].concat(e.up.slice(-1)).filter(function (s) { return s && s !== e.head; }).join(' › '), b = mk('b'), sp = mk('span');
        a.href = url(e); a.lang = 'zh-TW'; if (where) a.appendChild(mk('small', '', where));
        mark(b, e.head, r.words); a.appendChild(b); if (e.body) { mark(sp, snippet(e, r.words), r.words); a.appendChild(sp); }
        a.addEventListener('click', function (ev) { if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return; ev.preventDefault(); jump(e); });
        li.appendChild(a); list.appendChild(li);
      });
    }
    /* go = 按下搜尋：跳到最符合的那一段；只對上一部分字時不亂跳，留在清單讓人選 */
    function run(go) {
      var q = input.value.trim(), my = ++turn; clearTimeout(timer);
      if (!q) { last = null; list.textContent = ''; info.textContent = ''; if (go) input.focus(); return; }
      if (!DATA) info.textContent = T('load');
      load().then(function () { if (my !== turn) return; var r = find(q); draw(r); if (go && r.length && r[0].cover > .5) jump(r[0].e); }, function () { if (my !== turn) return; last = null; list.textContent = ''; info.textContent = T('fail'); });
    }
    function warm() { load().catch(function () {}); }
    input.addEventListener('focus', warm);
    input.addEventListener('compositionstart', function () { ime = 1; });
    input.addEventListener('compositionend', function () { ime = 0; timer = setTimeout(run, 120); });
    input.addEventListener('input', function () { clearTimeout(timer); if (!ime) timer = setTimeout(run, 180); });
    /* 注音、拼音選字時按 Enter 不送出 */
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.preventDefault(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); if (!ime) run(true); });
    text(); return { text: text, focus: function () { input.focus(); input.select(); }, warm: warm };
  }

  /* ---------- 跳到指定的小標 ---------- */
  var again = [];
  function land() {
    var m = location.hash.match(/^#go=(.+)$/); if (!m) return;
    var k; try { k = decodeURIComponent(m[1]); } catch (e) { return; }
    var n = 1, t = k.match(/^(.*)~(\d+)$/); if (t) { k = t[1]; n = +t[2]; }
    var all = heads(document.querySelector('main') || document.body).filter(function (h) { return key(h) === k; }), h = all[n - 1] || all[0]; if (!h) return;
    for (var d = h.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
    if (h.matches('.faq-question') && h.getAttribute('aria-expanded') === 'false') h.click();
    var bar = document.querySelector('nav.bar'), top = IS_HOME ? 72 : (bar ? bar.offsetHeight : 0) + 16;
    var box = h.matches('.list li>b,.key>b,.zone>h4') ? h.parentElement : h;
    /* 試算頁有些欄位要選了才出現：還沒出現時，跳到它外面那一塊 */
    while (!box.getClientRects().length && box.parentElement) box = box.parentElement;
    function go() { window.scrollTo({ top: Math.max(0, box.getBoundingClientRect().top + window.pageYOffset - top), behavior: 'auto' }); }
    /* 字型、地圖載入後版面會動，使用者還沒自己捲動前再對準一次 */
    var moved = false; ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (v) { window.addEventListener(v, function () { moved = true; }, { passive: true, once: true }); });
    document.documentElement.style.scrollBehavior = 'auto'; go();
    again.forEach(clearTimeout);
    again = [150, 600, 1400].map(function (ms) { return setTimeout(function () { if (!moved) go(); if (ms === 1400) document.documentElement.style.scrollBehavior = ''; }, ms); });
    box.classList.remove('ss-hit'); void box.offsetWidth; box.classList.add('ss-hit');
  }

  /* ---------- 樣式 ---------- */
  var CSS = '.ss{font-family:"Noto Sans TC",sans-serif;color:#2f2620;text-align:left}.ss *{box-sizing:border-box}' +
    '.ss h2{font-family:"Noto Serif TC",serif;font-size:1.5rem;line-height:1.35;margin:0 0 .35rem;letter-spacing:.04em}.ss-sub{margin:0 0 1rem;color:#6d5d4d;font-size:.95rem;line-height:1.7}' +
    '.ss-form{display:flex;gap:8px;margin:0}.ss-form input{flex:1;min-width:0;height:52px;padding:0 14px;border:1px solid rgba(107,74,48,.4);border-radius:4px;background:#fffdf9;color:#2f2620;font:inherit;font-size:16px;-webkit-appearance:none;appearance:none}.ss-form input::placeholder{color:#7d6c5b;opacity:1}' +
    '.ss-form input:focus{outline:2px solid #6b4a30;outline-offset:1px}.ss-go{flex:none;height:52px;padding:0 20px;border:0;border-radius:4px;background:#6b4a30;color:#fbf7f0;font:inherit;font-size:16px;font-weight:500;cursor:pointer}.ss-go:hover{background:#54391f}' +
    '.ss-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.ss-chips button{min-height:44px;padding:0 14px;border:1px solid rgba(107,74,48,.22);border-radius:4px;background:transparent;color:#6b4a30;font:inherit;font-size:14px;cursor:pointer}.ss-chips button:hover{background:rgba(107,74,48,.08)}' +
    '.ss button:focus-visible,.ss a:focus-visible,.ss-open:focus-visible{outline:2px solid #6b4a30;outline-offset:2px}' +
    '.ss-info{margin:12px 0 0;font-size:14px;line-height:1.7;color:#6d5d4d}.ss-info:empty{display:none}.ss-info a{color:#6b4a30;text-decoration:underline;font-weight:600}' +
    '.ss-list{list-style:none;margin:6px 0 0;padding:0}.ss-list li{margin:0;padding:0;border-bottom:1px solid rgba(107,74,48,.14)}.ss-list li:last-child{border-bottom:0}.ss-list a{display:block;padding:12px 8px;text-decoration:none;color:inherit;line-height:1.6}.ss-list a:hover{background:rgba(107,74,48,.06)}' +
    '.ss-list small{display:block;font-size:13px;color:#6d5d4d}.ss-list b{display:block;font-size:17px;font-weight:700}.ss-list span{display:block;font-size:14px;color:#6d5d4d;overflow-wrap:anywhere}.ss mark{background:#f3dfb8;color:inherit;padding:0 1px;border-radius:2px}' +
    '.ss-dlg{width:min(640px,calc(100vw - 24px));max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);margin:16px auto auto;padding:18px;border:1px solid rgba(107,74,48,.2);border-radius:6px;background:#fbf7f0;overflow:auto;overscroll-behavior:contain}.ss-dlg::backdrop{background:rgba(47,38,32,.45)}' +
    '.ss-dh{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}.ss-dh h2{margin:0;font-size:1.25rem}.ss-x{min-height:44px;padding:0 12px;border:0;background:transparent;color:#6b4a30;font:inherit;font-size:15px;cursor:pointer}' +
    '.ss-open{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 14px;border-radius:999px;background:rgba(251,247,240,.92);border:1px solid rgba(107,74,48,.18);color:#6b4a30;font:500 15px "Noto Sans TC",sans-serif;cursor:pointer;flex:none;white-space:nowrap}.ss-open svg{width:18px;height:18px;flex:none}' +
    '.ss-tools{display:flex;align-items:center;gap:8px}' +
    '.app-container .ss-home{padding-top:2.75rem!important;padding-bottom:2.75rem!important}.ss-home .ss{max-width:820px;margin:0 auto}.ss-home h2{font-size:1.75rem;color:#2a221c}' +
    '.ss-say{display:flex;align-items:center;gap:16px;min-height:84px;padding:14px 22px;margin:0 0 1.75rem;border-radius:4px;background:#6b4a30;color:#fbf7f0;text-decoration:none}.ss-say[hidden]{display:none}.ss-say:hover{background:#54391f}.ss-say svg{width:34px;height:34px;flex:none}.ss-say b,.ss-say small{display:block}.ss-say b{font-size:21px;line-height:1.4}.ss-say small{font-size:16px;line-height:1.5}.ss-say:focus-visible{outline:2px solid #2f2620;outline-offset:3px}' +
    '.ss-fix{position:fixed;top:12px;z-index:1001;width:44px;padding:0;border-radius:0;background:rgba(12,24,40,.82);border:1px solid rgba(194,164,110,.38);color:#c2a46e}.ss-fix span{display:none}' +
    '@media(max-width:480px){.top .ss-open{width:44px;padding:0}.top .ss-open span{display:none}.top .ss-tools,.top .right{gap:6px!important}.top .home{white-space:nowrap}.top .back,.top .lang-switch summary{padding:0 10px!important;white-space:nowrap}}' +
    '.ss-hit{animation:ss-hit 3s ease-out}@keyframes ss-hit{0%,60%{outline:3px solid #b9853c;outline-offset:5px}100%{outline:3px solid rgba(185,133,60,0);outline-offset:5px}}' +
    '@media print{.ss-open,.ss-home{display:none!important}}';
  document.head.appendChild(mk('style', '', CSS));
  /* 給 ask.js(直接問)共用同一套找資料的方法 */
  window.SiteSearch = { norm: norm, load: load, find: function (q) { return find(q); }, url: url, root: ROOT };

  /* ---------- 放進頁面 ---------- */
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
  var MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var parts = [], dlg, dlgBox;
  function openDlg() {
    if (!dlg) {
      dlg = mk('dialog', 'ss-dlg ss'); var dh = mk('div', 'ss-dh'), h = mk('h2'), x = mk('button', 'ss-x'); x.type = 'button'; dh.appendChild(h); dh.appendChild(x); dlg.appendChild(dh);
      document.body.appendChild(dlg); dlgBox = build(dlg, function () { dlg.close(); });
      var t = function () { h.textContent = T('t'); x.textContent = T('x'); dlgBox.text(); }; t(); parts.push(t);
      x.addEventListener('click', function () { dlg.close(); }); dlg.addEventListener('click', function (e) { if (e.target === dlg) { var r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); } });
      dlg.setAttribute('aria-label', T('t'));
    }
    dlg.showModal(); dlgBox.focus(); dlgBox.warm();
  }
  function opener() {
    var b = mk('button', 'ss-open'); b.type = 'button'; b.innerHTML = ICON + '<span></span>'; b.addEventListener('click', openDlg);
    var t = function () { b.lastChild.textContent = T('b'); b.setAttribute('aria-label', T('b')); }; t(); parts.push(t); return b;
  }
  if (IS_HOME) {
    var hero = document.getElementById('ask') || document.getElementById('hero'), sec = mk('section', 'ss-home'), box = mk('div', 'ss'), h2 = mk('h2'), sub = mk('p', 'ss-sub'); sec.id = 'search';
    /* 「用說的問」放在大照片正下方;回答只有中文,其他語言維持原本的搜尋框和位置 */
    var say = mk('a', 'ss-say'); say.href = ROOT + 'ask.html'; box.appendChild(say);
    box.appendChild(h2); box.appendChild(sub); sec.appendChild(box);
    var inline = build(box), tx = function () {
      var zh = /^zh/.test(lang()), at = zh ? document.getElementById('hero') : hero;
      if (at.nextSibling !== sec) at.parentNode.insertBefore(sec, at.nextSibling);
      say.hidden = !zh; say.innerHTML = MIC; var w = mk('span'); w.appendChild(mk('b', '', lang() === 'zh-CN' ? '用说的，直接问' : '用說的，直接問')); w.appendChild(mk('small', '', lang() === 'zh-CN' ? '讲出房子的状况，马上找答案给你' : '講出房子的狀況，馬上找答案給你')); say.appendChild(w);
      h2.textContent = T('t'); sub.textContent = T('s'); inline.text();
    }; tx(); parts.push(tx);
    var fix = opener(), ls = document.getElementById('langSwitch'), nav = document.querySelector('#siteNav summary'); fix.classList.add('ss-fix'); document.body.appendChild(fix);
    var place = function () { var w = ls.querySelector('summary').offsetWidth; fix.style.right = (12 + w + 8) + 'px'; nav.style.maxWidth = Math.min(window.innerWidth * .46, window.innerWidth - w - 44 - 40) + 'px'; };
    place(); parts.push(place); window.addEventListener('resize', place); window.addEventListener('load', place); if (document.fonts) document.fonts.ready.then(place);
  } else {
    var top = document.querySelector('header.top');
    if (top) {
      var right = top.querySelector('.right') || top.querySelector('.back'), o = opener();
      if (right && right.classList.contains('right')) right.insertBefore(o, right.firstChild);
      else if (right) { var wrap = mk('div', 'ss-tools'); right.parentNode.insertBefore(wrap, right); wrap.appendChild(o); wrap.appendChild(right); }
      else top.appendChild(o);
    }
  }
  new MutationObserver(function () { parts.forEach(function (f) { f(); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  window.addEventListener('hashchange', land);
  /* 等頁面自己的翻譯和試算先跑完再跳 */
  if (document.readyState === 'complete') land(); else { document.addEventListener('DOMContentLoaded', function () { setTimeout(land, 0); }); window.addEventListener('load', land, { once: true }); }
})();
