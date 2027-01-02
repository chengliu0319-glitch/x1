#!/usr/bin/env python3
"""每一頁的翻譯。網頁只寫繁體中文,譯文在 i18n/(語言)/(路徑).json。
用法(在專案根目錄):
  python3 scripts/i18n.py missing [頁面…]          列出每一頁、每個語言還缺幾句
  python3 scripts/i18n.py export 檔名 [頁面…]       把缺譯的中文句子編號寫進 檔名(給翻譯用),全部頁面就不用寫頁面
  python3 scripts/i18n.py import 檔名 語言 譯文檔   譯文檔每行「編號|譯文」,編號對 export 的檔名
  python3 scripts/i18n.py build                    重新產生所有 json;简体中文、廣東話自動轉(要先 pip install opencc beautifulsoup4 lxml)
改了中文句子之後:export → 翻五種語言(en ja ko vi fil)→ import → build。沒補的句子網頁上會先顯示中文。
"""
import json, os, re, sys, glob
from urllib.parse import urlparse
from bs4 import BeautifulSoup, NavigableString
CJK = re.compile('[\u3400-\u9fff]')
HAND = ['en', 'ja', 'ko', 'vi', 'fil']
SKIP = ('en/', 'ja/', 'ko/', 'vi/', 'fil/', 'yue/', 'zh-hans/', 'match/', 'net/', 'index.html', 'read/how-i-think.html', 'tax/news.html')
ATTR = ['aria-label', 'placeholder', 'title', 'alt']
norm = lambda s: re.sub(r'\s+', ' ', s).strip()

def pages(args=()):
    a = [f for f in sorted(glob.glob('**/*.html', recursive=True)) if not f.startswith(SKIP)]
    return [f for f in a if not args or f in args]

def lits(js):
    js = re.sub(r'/\*.*?\*/', '', js, flags=re.S)
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"", js):
        for t in re.split(r'<[^<>]*>?|[^<>]*>', m[1] or m[2] or ''):
            if CJK.search(t): yield norm(t)

def strings(f):
    """回傳 {中文: 來源網址或 None}"""
    d = BeautifulSoup(open(f, encoding='utf8').read(), 'lxml'); out = {}
    own = d.find(id='langSwitch') is not None
    def add(s, src=None):
        s = norm(s)
        if CJK.search(s): out.setdefault(s, src)
    if d.title and not own: add(d.title.string or '')
    for t in d.body.find_all(string=True):
        p = t.parent
        if type(t) is not NavigableString or p.name in ('script', 'style', 'noscript', 'textarea'): continue
        if t.find_parent(attrs={'data-i18n': True}) or t.find_parent(class_='lang-menu') or p.get('id') == 'langCurrent' or t.find_parent(attrs={'data-no-i18n': True}): continue
        a = t.find_parent('a', href=re.compile('^http'))
        add(t, a['href'] if a and t.find_parent(class_='src') else None)
    for e in d.body.find_all(True):
        if e.find_parent(class_='lang-menu') or e.find_parent(id='langSwitch'): continue
        for k in ATTR:
            if e.get(k): add(e[k])
    for s in d.find_all('script'):
        if 'mapdata' in (s.get('class') or []):
            for z in json.loads(s.string): add(z['n'])
        elif not s.get('src') and s.get('type') != 'application/ld+json' and not own and 'i18n:extra' not in (s.string or ''):
            for x in lits(s.string or ''): add(x)   # 句子用程式拼起來的頁面,在 script 裡註明 i18n:extra,句型改寫在 i18n/extra.json
    ex = json.load(open('i18n/extra.json', encoding='utf8')) if os.path.exists('i18n/extra.json') else {}
    for k, v in ex.items():
        if k == '*' or f == k or (k.endswith('*') and f.startswith(k[:-1])):
            for s in v: add(s)
    return out

def jpath(l, f): return f'i18n/{l}/{f[:-5]}.json'
def memory(l):
    m = {}
    for f in glob.glob(f'i18n/{l}/**/*.json', recursive=True): m.update(json.load(open(f, encoding='utf8')))
    p = f'/tmp/i18n-in/{l}.json'
    if os.path.exists(p): m.update(json.load(open(p, encoding='utf8')))
    return m
def source(s, u):
    """資料出處:外文版只放網站名稱和日期,原文標題點進去就看得到"""
    h = urlparse(u).netloc.replace('www.', ''); m = re.findall(r'\((\d{4}(?:[/.-]\d+)*[^()\u3400-\u9fff]*)\)', s)
    return h + (f' ({m[-1]})' if m else '')

def missing(fs):
    seen = {}
    M = {l: memory(l) for l in HAND}
    for f in fs:
        for s, u in strings(f).items():
            if u: continue
            lack = [l for l in HAND if s not in M[l]]
            if lack: seen.setdefault(s, lack)
    return seen

def main():
    c, a = sys.argv[1], sys.argv[2:]
    if c == 'missing':
        M = {l: memory(l) for l in HAND}
        for f in pages(a):
            S = [s for s, u in strings(f).items() if not u]
            n = {l: sum(s not in M[l] for s in S) for l in HAND}
            if any(n.values()): print(f, len(S), '缺', n)
    elif c == 'export':
        L = list(missing(pages(a[1:])))
        json.dump(L, open(a[0] + '.json', 'w', encoding='utf8'), ensure_ascii=False)
        open(a[0] + '.txt', 'w', encoding='utf8').write(''.join(f'{i}|{s}\n' for i, s in enumerate(L, 1)))
        print(len(L), '句', sum(map(len, L)), '字')
    elif c == 'import':
        L = json.load(open(a[0] + '.json', encoding='utf8')); l = a[1]; got = {}
        for line in open(a[2], encoding='utf8'):
            if not line.strip(): continue
            n, t = line.rstrip('\n').split('|', 1); got[int(n)] = t.strip()
        lost = [i for i in range(1, len(L) + 1) if i not in got]
        if lost and len(lost) < 60: print('少了:', lost)
        for i, t in got.items():
            if i > len(L): print('多的編號', i); continue
            s = L[i - 1]
            # 數字漏掉或打錯:月份、萬億千百會換寫法,不比
            x = lambda q: re.findall(r'\d+(?:\.\d+)?', re.sub(r'(?<=\d),(?=\d{3})', '', q))
            have = set(x(t)) | set(x(t.replace('.', '').replace(',', '.')))
            lack = [n for n in x(re.sub(r'\d+(?:\.\d+)? *(月|[萬億千百成])', '', re.sub(r'(?<=\d),(?=\d{3})', '', s))) if n not in have and n.lstrip('0') not in have]
            if lack: print(f'數字 {i} 缺 {lack}: {s[:60]} → {t[:90]}')
            if l in ('en', 'ko', 'vi', 'fil') and CJK.search(re.sub(r'何文正|[（(][^（）()]*[)）]', '', t)): print(f'還有中文 {i}: {t[:80]}')
        os.makedirs('/tmp/i18n-in', exist_ok=True); p = f'/tmp/i18n-in/{l}.json'
        m = json.load(open(p, encoding='utf8')) if os.path.exists(p) else {}
        m.update({L[i - 1]: t for i, t in got.items() if i <= len(L) and t}); json.dump(m, open(p, 'w', encoding='utf8'), ensure_ascii=False)
        print(l, len(got), '句')
    elif c == 'build':
        try:
            import opencc
            cn = opencc.OpenCC('tw2sp').convert; hk = opencc.OpenCC('tw2s').convert; hk2 = opencc.OpenCC('s2hk').convert
        except ImportError: cn = None; print('沒有 opencc,简体和廣東話沿用舊的')
        fix = json.load(open('i18n/terms.json', encoding='utf8')) if os.path.exists('i18n/terms.json') else {}
        def sub(s, l):
            for x, y in fix.get(l, []): s = s.replace(x, y)
            return s
        M = {l: memory(l) for l in HAND + ['zh-Hans', 'yue']}; total = {}
        for l in HAND + ['zh-Hans', 'yue']:
            keep = set()
            for f in pages():
                o = {}
                for s, u in strings(f).items():
                    if l == 'zh-Hans': t = sub(cn(s), l) if cn else M[l].get(s)
                    elif l == 'yue': t = sub(s, l) if cn else M[l].get(s)
                    elif u: t = source(s, u)
                    else: t = M[l].get(s)
                    if t: o[s] = t
                # 一頁翻不到六成,先不放出來,免得中外文夾雜
                S = [s for s, u in strings(f).items() if not u]
                EX = {x for v in json.load(open('i18n/extra.json', encoding='utf8')).values() for x in v}; S = [s for s in S if s not in EX]
                if l in HAND and S and 'id="langSwitch"' not in open(f, encoding='utf8').read() and sum(s in M[l] for s in S) < .6 * len(S): o = {}
                p = jpath(l, f)
                if o:
                    os.makedirs(os.path.dirname(p), exist_ok=True); keep.add(p)
                    open(p, 'w', encoding='utf8').write(json.dumps(o, ensure_ascii=False, indent=0) + '\n')
            total[l] = len(keep)
            for p in glob.glob(f'i18n/{l}/**/*.json', recursive=True):
                if p not in keep: os.remove(p)
        print(total)
main()
