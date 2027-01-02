"""首頁和各國頁用的插圖,全部自己用幾何圖形畫的,沒有用別人的圖。
執行:python3 scripts/make-art.py  → images/art/*.svg、images/hero-cut.webp"""
import math, os, random
R = os.path.join(os.path.dirname(__file__), '..', 'images')
OUT = os.path.join(R, 'art'); os.makedirs(OUT, exist_ok=True)
NAVY, DEEP, WINE, GOLD = '#14233a', '#22364f', '#7a2e2e', '#c2a46e'
CREAM, SAND, CLAY, LEAF = '#f3ede3', '#dfd0bb', '#c29a78', '#6f7f6c'

def f(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def rect(x, y, w, h, c, **k): return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" fill="{c}"{at(k)}/>'
def at(k): return ''.join(f' {a.replace("_","-")}="{v}"' for a, v in k.items())
def poly(p, c, **k): return f'<path d="M{"L".join(f(x)+" "+f(y) for x, y in p)}Z" fill="{c}"{at(k)}/>'
def circ(x, y, r, c, **k): return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{c}"{at(k)}/>'
def path(d, c='none', **k): return f'<path d="{d}" fill="{c}"{at(k)}/>'
def line(d, c, w=2, **k): return path(d, 'none', stroke=c, stroke_width=w, stroke_linecap='round', stroke_linejoin='round', **k)
def save(name, w, h, body):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{"".join(body)}</svg>'
    open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8').write(s); return len(s)

def windows(x, y, w, h, nx, ny, c, fx=.5, fy=.5, skip=0, rng=None):
    o = []; cw, ch = w / nx, h / ny
    for i in range(nx):
        for j in range(ny):
            if rng and rng.random() < skip: continue
            o.append(rect(x + cw * (i + (1 - fx) / 2), y + ch * (j + (1 - fy) / 2), cw * fx, ch * fy, c))
    return ''.join(o)
def gable(x, y, w, h, roof, wall, rc, over=8):
    return rect(x, y, w, h, wall) + poly([(x - over, y), (x + w / 2, y - roof), (x + w + over, y)], rc)
def palm(x, y, h, c=LEAF, t=CLAY, lean=14, r=46):
    tx, ty = x + lean, y - h
    o = line(f'M{x} {y}Q{x+lean*.2} {y-h*.55} {tx} {ty}', t, 6)
    for a in (-170, -140, -100, -62, -30, -5):
        ex, ey = tx + r * math.cos(math.radians(a)), ty + r * .75 * math.sin(math.radians(a)) + r * .42
        mx, my = tx + r * .55 * math.cos(math.radians(a)), ty + r * .9 * math.sin(math.radians(a)) - 4
        o += path(f'M{f(tx)} {f(ty)}Q{f(mx)} {f(my)} {f(ex)} {f(ey)}Q{f(mx)} {f(my+15)} {f(tx)} {f(ty)}Z', c)
    return o
def pine(x, y, h, c):
    return ''.join(poly([(x - h * (.17 + .07 * i), y - h * (.62 - .25 * i)), (x, y - h * (1 - .2 * i)), (x + h * (.17 + .07 * i), y - h * (.62 - .25 * i))], c) for i in range(3)) + rect(x - 2.5, y - h * .13, 5, h * .13, CLAY)
def waves(y0, y1, c, n=4, w=300, o=.5):
    s = ''
    for i in range(n):
        y = y0 + (y1 - y0) * (i + .5) / n; x = 18 + (i * 67) % 90
        s += line(f'M{x} {f(y)}h{60+i*14}M{x+120} {f(y+6)}h{40+i*10}', c, 2, opacity=o)
    return s
def sky(c): return rect(0, 0, 300, 400, c)

P = {}
# 日本:山、太陽、町家
P['japan'] = [sky('#e9ddcb'), circ(212, 92, 34, WINE), poly([(10, 262), (118, 112), (146, 112), (290, 262)], '#64798a'),
  poly([(90, 151), (118, 112), (146, 112), (182, 150), (164, 144), (150, 158), (134, 142), (118, 160), (106, 146)], CREAM),
  rect(0, 258, 300, 142, SAND), rect(34, 296, 232, 74, '#8b6a50'), poly([(14, 300), (52, 258), (248, 258), (286, 300)], NAVY), rect(30, 300, 240, 5, GOLD),
  ''.join(rect(48 + i * 9, 314, 3.5, 56, '#5d4433') for i in range(10)), rect(158, 314, 42, 56, CREAM), line('M179 314v56M158 342h42', '#8b6a50', 2), rect(212, 320, 40, 30, '#f0dfae'), line('M232 320v30', '#8b6a50', 2), rect(0, 370, 300, 30, '#cdb89d')]
# 馬來西亞:雨林、高腳屋
P['malaysia'] = [sky('#e6dccb'), circ(70, 84, 26, GOLD), path('M0 200Q70 140 140 186T300 160V400H0Z', '#93a08c'), path('M0 244Q90 196 170 236T300 222V400H0Z', LEAF),
  palm(44, 330, 150, '#4f6150'), palm(262, 322, 176, '#4f6150', lean=-16, r=54), rect(0, 324, 300, 76, SAND),
  ''.join(rect(x, 300, 6, 48, '#5d4433') for x in (84, 124, 170, 214)), rect(76, 240, 152, 62, CREAM), poly([(58, 242), (100, 186), (204, 186), (246, 242)], WINE), poly([(132, 200), (152, 166), (172, 200)], '#642424'),
  rect(96, 254, 26, 34, NAVY), rect(184, 254, 26, 34, NAVY), rect(138, 252, 30, 50, '#8b6a50'), poly([(138, 302), (168, 302), (180, 348), (126, 348)], CLAY), line('M134 318h38M130 333h46', CREAM, 2)]
# 泰國:塔、河、船
def chedi(x, y, s, c, g): return path(f'M{f(x-46*s)} {y}h{f(92*s)}l{f(-10*s)} {f(-20*s)}h{f(-72*s)}ZM{f(x-34*s)} {f(y-20*s)}Q{f(x-32*s)} {f(y-72*s)} {f(x-8*s)} {f(y-88*s)}L{f(x)} {f(y-176*s)}L{f(x+8*s)} {f(y-88*s)}Q{f(x+32*s)} {f(y-72*s)} {f(x+34*s)} {f(y-20*s)}Z', c) + line(f'M{f(x-30*s)} {f(y-46*s)}h{f(60*s)}M{f(x-12*s)} {f(y-86*s)}h{f(24*s)}M{f(x-6*s)} {f(y-108*s)}h{f(12*s)}', g, 2)
P['thailand'] = [sky('#ecdcc2'), circ(150, 128, 62, '#e4c590'), chedi(70, 286, .8, CLAY, CREAM), chedi(232, 286, .72, CLAY, CREAM), chedi(150, 288, 1.25, GOLD, WINE), rect(0, 284, 300, 116, DEEP), waves(300, 392, CREAM, 4, o=.35),
  path('M66 340Q150 372 246 328Q222 372 150 372Q92 372 66 340Z', WINE), rect(122, 322, 62, 5, CREAM), line('M130 327v24M176 327v22', CREAM, 3)]
# 越南:海上的石灰岩、帆船
P['vietnam'] = [sky('#dfe0d6'), circ(224, 84, 24, WINE), path('M-10 270Q0 150 42 138Q84 150 92 270ZM190 270Q200 120 244 104Q300 130 310 270Z', '#9aa79a'), path('M60 282Q72 176 112 166Q150 180 158 282Z', LEAF), rect(0, 268, 300, 132, '#3c566b'), waves(282, 392, CREAM, 5, o=.3),
  path('M96 336h112l-16 26h-82Z', '#5d4433'), path('M148 336V216Q206 244 196 330ZM142 336V238Q102 262 104 330Z', CLAY), line('M150 322Q176 318 196 322M151 296Q178 290 199 296M152 268Q174 264 192 268M141 316Q122 312 105 316M141 284Q126 280 112 284', '#8a5f45', 2), line('M145 336V206', '#5d4433', 4)]
# 菲律賓:沙灘、螃蟹船
P['philippines'] = [sky('#dde4e0'), circ(78, 92, 30, '#e9c98b'), path('M0 214Q60 176 120 210T230 196T300 210V300H0Z', '#8d9c8c'), rect(0, 210, 300, 190, '#5b8290'), waves(218, 300, CREAM, 4, o=.45), path('M0 334Q90 300 190 324Q250 338 300 318V400H0Z', '#ecdcc0'),
  path('M52 272Q150 300 254 264Q234 292 150 294Q84 294 52 272Z', CREAM), line('M60 300H230M96 284v18M196 282v20', WINE, 4), path('M150 278V186L206 268Z', WINE), path('M144 278V204L106 270Z', GOLD), palm(252, 372, 172, LEAF, lean=-22, r=58), palm(30, 384, 104, '#4f6150', lean=12, r=44)]
# 新加坡:店屋和高樓
g = random.Random(4)
P['singapore'] = [sky('#e3ddd2'), rect(30, 92, 46, 220, '#a9b1b4'), rect(84, 56, 54, 260, DEEP), rect(150, 108, 44, 210, '#8d99a1'), rect(206, 72, 60, 240, '#5c6f80'), windows(84, 62, 54, 190, 4, 16, '#8ea1b0', .5, .4, .25, g), windows(206, 80, 60, 180, 5, 15, '#a9b9c4', .5, .4, .25, g), windows(30, 100, 46, 150, 3, 10, '#c9ced0'), windows(150, 116, 44, 140, 3, 9, '#b6c0c6')]
for i, (c, r) in enumerate([(WINE, CREAM), ('#e3c48d', NAVY), ('#7f9688', CREAM), ('#d9a98b', NAVY)]):
    x = 6 + i * 72
    P['singapore'] += [rect(x, 232, 72, 136, c), poly([(x - 2, 234), (x + 8, 216), (x + 64, 216), (x + 74, 234)], '#a3573f'), ''.join(path(f'M{x+10+j*19} 290v-30a7 7 0 0 1 14 0v30Z', r) for j in range(3)), rect(x, 300, 72, 6, CREAM), path(f'M{x+8} 368v-36a28 24 0 0 1 56 0v36Z', '#2c2622')]
P['singapore'] += [rect(0, 368, 300, 32, '#cbbda9')]
# 澳洲:海灣拱橋
P['australia'] = [sky('#e8dcc8'), circ(226, 96, 30, CLAY), rect(0, 250, 300, 150, '#456879'), path('M0 250V216Q40 198 84 222T150 250ZM300 250V204Q262 190 226 226T190 250Z', LEAF),
  line('M22 246Q150 84 278 246', NAVY, 9), line('M22 246Q150 120 278 246', NAVY, 4), ''.join(line(f'M{x} 232V{f(246-4*(1-((x-150)/128)**2)*31)}', NAVY, 2) for x in range(42, 262, 18)), rect(0, 230, 300, 9, NAVY), rect(14, 214, 20, 58, CLAY), rect(266, 214, 20, 58, CLAY), waves(272, 392, CREAM, 5, o=.35),
  path('M112 342h74l-12 18h-50Z', CREAM), path('M146 338V276L186 334Z', CREAM), path('M141 338V290L114 334Z', WINE)]
# 紐西蘭:雪山、湖、羊
def sheep(x, y, s=1): return ''.join(circ(x + a * s, y + b * s, r * s, '#fbf7f0') for a, b, r in ((-9, 0, 9), (0, -5, 10), (9, 0, 9), (0, 3, 10))) + circ(x + 18 * s, y - 3 * s, 5 * s, NAVY) + line(f'M{f(x-6*s)} {f(y+10*s)}v{f(7*s)}M{f(x+6*s)} {f(y+10*s)}v{f(7*s)}', NAVY, 2.4 * s)
P['newzealand'] = [sky('#dfe4e2'), poly([(-20, 238), (70, 110), (130, 190), (196, 84), (320, 238)], '#6c7f8d'), poly([(44, 147), (70, 110), (97, 146), (82, 140), (70, 154), (58, 140)], '#fbf7f0'), poly([(166, 132), (196, 84), (236, 134), (214, 126), (198, 146), (182, 126)], '#fbf7f0'), rect(0, 236, 300, 56, '#47697c'), waves(240, 288, CREAM, 2, o=.4), path('M0 300Q80 262 160 288T300 274V400H0Z', '#8fa07c'), path('M0 346Q110 306 300 340V400H0Z', LEAF), sheep(74, 322, 1), sheep(206, 312, .8), sheep(160, 362, 1.25)]
# 加拿大:松林、木屋
P['canada'] = [sky('#e4e2da'), circ(66, 84, 24, CLAY), poly([(-10, 250), (92, 96), (176, 214), (226, 148), (320, 250)], '#73858f'), poly([(62, 141), (92, 96), (124, 140), (106, 134), (92, 150), (78, 132)], '#fbf7f0'), *[pine(x, 300, h, c) for x, h, c in ((24, 130, '#4f6150'), (62, 104, LEAF), (246, 142, '#4f6150'), (282, 112, LEAF), (204, 96, LEAF))], path('M0 292Q150 276 300 292V400H0Z', '#f1ebe0'),
  rect(92, 274, 104, 66, '#8b5a3c'), line('M92 290h104M92 306h104M92 322h104', '#6e442b', 2), poly([(78, 278), (144, 226), (210, 278)], WINE), rect(170, 224, 14, 30, NAVY), rect(132, 300, 26, 40, NAVY), rect(102, 292, 20, 20, '#f0dfae'), rect(168, 292, 20, 20, '#f0dfae'), pine(40, 378, 78, '#4f6150')]
# 英國:連棟磚房
P['uk'] = [sky('#dcdad4'), path('M30 92q10-18 30-10q16-16 34 0q20-4 20 14h-88q-6-2 4-4ZM190 64q10-14 26-6q16-12 28 4q16 0 14 12h-70q-6-4 2-10Z', '#f3efe7')]
for i, c in enumerate(('#9c5340', '#b46a50', '#8c4636')):
    x = 12 + i * 92
    P['uk'] += [rect(x + 66, 120, 16, 42, '#6e3a2d'), rect(x + 68, 112, 4, 10, CLAY), rect(x + 76, 112, 4, 10, CLAY), rect(x, 176, 92, 180, c), poly([(x - 1, 178), (x + 16, 142), (x + 76, 142), (x + 93, 178)], NAVY), windows(x + 4, 190, 84, 62, 2, 1, CREAM, .52, .72), line(f'M{x+25} 199v44M{x+67} 199v44M{x+14} 221h22M{x+56} 221h22', c, 2), poly([(x + 8, 276), (x + 50, 276), (x + 46, 342), (x + 12, 342)], CREAM), line(f'M{x+22} 276v66M{x+36} 276v66M{x+9} 300h40', c, 2), path(f'M{x+60} 356v-62a12 12 0 0 1 24 0v62Z', (NAVY, WINE, LEAF)[i]), circ(x + 79, 326, 1.8, GOLD)]
P['uk'] += [rect(0, 354, 300, 46, '#c3b8a8'), line('M0 356H300', '#a59a8a', 3)]
# 美國:門廊木屋和吊橋
P['usa'] = [sky('#e7ddcf'), circ(60, 104, 26, '#e0b98a'), line('M-20 150Q60 232 128 150Q206 250 320 150', '#a24b3a', 4), rect(122, 124, 11, 130, '#a24b3a'), rect(0, 216, 300, 8, '#a24b3a'), ''.join(line(f'M{x} 216V{f(216-abs(x-128)**0*(8+((x-70)/58)**2*50))}', '#a24b3a', 1.6) for x in range(20, 122, 12)), rect(0, 224, 300, 176, '#a5b3a4'),
  rect(62, 264, 176, 92, '#fbf7f0'), line('M62 278h176M62 292h176M62 306h176', SAND, 1.5), poly([(46, 268), (104, 200), (196, 200), (254, 268)], NAVY), rect(132, 214, 36, 34, '#fbf7f0'), poly([(124, 216), (150, 190), (176, 216)], WINE), rect(142, 222, 16, 20, DEEP), poly([(48, 308), (60, 292), (240, 292), (252, 308)], DEEP), ''.join(rect(x, 308, 6, 50, '#fbf7f0') for x in (58, 106, 188, 236)), rect(136, 312, 26, 46, WINE), rect(76, 314, 24, 26, DEEP), rect(200, 314, 24, 26, DEEP), rect(50, 356, 200, 8, CREAM), rect(0, 364, 300, 36, LEAF), poly([(134, 364), (164, 364), (186, 400), (112, 400)], SAND)]
# 杜拜:沙丘、高塔
P['dubai'] = [sky('#efdcc0'), circ(84, 116, 36, '#d99f6c'), rect(52, 196, 30, 120, '#a9a79f'), rect(92, 170, 26, 150, '#8b98a2'), rect(206, 184, 34, 130, '#8b98a2'), rect(248, 214, 26, 100, '#a9a79f'), poly([(138, 316), (138, 214), (146, 214), (146, 150), (153, 150), (153, 96), (158, 96), (160, 34), (162, 96), (167, 96), (167, 150), (174, 150), (174, 214), (184, 214), (184, 316)], DEEP), line('M150 220v90M160 104v206M170 220v90', '#5f7488', 2), windows(92, 178, 26, 120, 2, 9, '#b6c0c6'), windows(206, 192, 34, 110, 3, 8, '#b6c0c6'),
  path('M0 322Q70 268 150 306T300 284V400H0Z', '#dcb283'), path('M0 368Q100 300 190 344T300 330V400H0Z', CLAY), palm(262, 356, 92, LEAF, lean=-8, r=36), palm(236, 366, 66, '#4f6150', lean=6, r=30)]
tot = sum(save(k, 300, 400, v) for k, v in P.items())

# 首屏照片後面的淡色線稿,三張輪流
BG, L1, L2, L3 = '#efe9db', '#e5dac6', '#dccfb7', '#cdbd9f'
def scene(name, body): return save(name, 1000, 1150, [rect(0, 0, 1000, 1150, BG)] + body)
g = random.Random(11); b = [circ(790, 230, 110, '#f0dcc0'), path('M0 620Q160 470 330 560T640 500T1000 590V1150H0Z', L1)]
x = -20
while x < 1000:
    w = g.choice((84, 104, 126)); h = g.randint(330, 720); t = 1150 - h
    b += [rect(x, t, w, h, L2 if g.random() < .55 else '#e1d6c1'), windows(x + 8, t + 20, w - 16, h - 40, g.choice((3, 4)), h // 46, BG, .46, .46, .15, g)]
    if g.random() < .5: b += [line(f'M{x+w/2} {t}v-46', L3, 4)]
    x += w + g.choice((0, 10, 22))
n = scene('scene-city', b)
b = [path('M0 420Q240 250 470 380T1000 300V1150H0Z', L1)]
for i in range(4):
    x = -30 + i * 268; t = 440 + (i % 2) * 54
    b += [rect(x, t, 250, 720, '#e4d9c5' if i % 2 else L2), poly([(x - 14, t), (x + 24, t - 74), (x + 226, t - 74), (x + 264, t)], L3), rect(x, t + 262, 250, 14, L3)]
    for r in range(2):
        for c in range(3): b += [path(f'M{x+26+c*72} {t+150+r*190}v-76a27 27 0 0 1 54 0v76Z', BG), line(f'M{x+53+c*72} {t+150+r*190}v-100M{x+26+c*72} {t+108+r*190}h54', L2, 3)]
    b += [path(f'M{x+30} 1150v-150a95 84 0 0 1 190 0v150Z', '#d6c8ae')]
n += scene('scene-street', b)
b = [circ(300, 300, 120, '#f0dcc0'), path('M0 590Q180 440 380 540T760 480T1000 560V760H0Z', L1), rect(0, 690, 1000, 460, '#e3d9c6')]
for i in range(9): b += [line(f'M{(i*173)%520} {730+i*44}h{170+i*16}M{(i*173)%520+430} {748+i*44}h{120+i*10}', L3, 4, opacity=.7)]
b += [path('M620 820h210l-34 56H654Z', L3), path('M732 812V590L836 800ZM716 812V630L628 800Z', '#d6c8ae'), f'<g transform="translate(-10 0)">{palm(120, 1150, 560, "#cfc2a4", L3, 46, 190)}</g>', palm(930, 1150, 420, '#cfc2a4', L3, -40, 150)]
n += scene('scene-sea', b)

# 會輕輕搖的鑰匙,和旁邊兩條酒紅直條
save('key', 150, 300, [line('M75 0V54', GOLD, 3), circ(75, 78, 24, 'none', stroke=GOLD, stroke_width=5),
  f'<g transform="rotate(14 75 98)">{circ(75, 132, 27, "none", stroke=GOLD, stroke_width=11)}{rect(69.5, 156, 11, 104, GOLD)}{rect(80, 222, 20, 9, GOLD)}{rect(80, 240, 27, 9, GOLD)}</g>',
  f'<g transform="rotate(-24 75 98)">{path("M48 122l27-26 27 26v92H48Z", WINE)}{circ(75, 118, 5, CREAM)}{path("M58 168l17-15 17 15v24H58Z", "none", stroke=CREAM, stroke_width=3, stroke_linejoin="round")}{line("M75 192v-12", CREAM, 3)}</g>'])
# 頁尾會慢慢橫移的街景線稿
g = random.Random(7); d = ''; x = 0
while x < 1600:
    w = g.choice((46, 60, 74, 92)); h = g.randint(34, 120); y = 150 - h; k = g.random()
    if k < .35: d += f'M{x} 150V{y+16}L{x+w/2} {y}L{x+w} {y+16}V150'
    elif k < .8: d += f'M{x} 150V{y}H{x+w}V150' + ''.join(f'M{x+12+i*16} {y+12+j*18}h6' for i in range((w - 14) // 16) for j in range(max(1, (h - 20) // 18)))
    else: d += f'M{x+w/2} 150V{y+30}M{x+w/2-18} {y+34}a18 22 0 1 1 36 0a18 14 0 0 1 -36 0'
    x += w + 6
save('skyline', 1600, 152, [line(d + 'M0 150H1600', '#8f7a62', 1.5)])
print('svg', tot + n, 'bytes')

# 首屏照片去背:底色是單一米色,從四周往內找,襯衫被西裝圍住所以不會被吃掉
from PIL import Image, ImageFilter, ImageChops
import numpy as np
im = Image.open(os.path.join(R, 'hero-portrait.jpg')).convert('RGB'); a = np.asarray(im).astype(float); H, W = a.shape[:2]
bg = np.median(np.concatenate([a[:60].reshape(-1, 3), a[:, :40].reshape(-1, 3)]), 0)
dist = np.sqrt(((a - bg) ** 2).sum(2)); like = dist < 15
seen = np.zeros_like(like); seen[0] = like[0]; seen[:900, 0] = like[:900, 0]; seen[:900, -1] = like[:900, -1]
while True:
    n2 = seen.copy(); n2[1:] |= seen[:-1]; n2[:-1] |= seen[1:]; n2[:, 1:] |= seen[:, :-1]; n2[:, :-1] |= seen[:, 1:]; n2 &= like
    if (n2 == seen).all(): break
    seen = n2
near = np.asarray(Image.fromarray((seen * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
al = np.where(seen, np.clip((dist - 8) / 60, 0, 1), np.where(near, np.clip((dist - 8) / 60, 0, 1), 1)); al[dist < 8] = np.where(near[dist < 8], 0, 1)
c = np.where(al[..., None] > .05, np.clip((a - bg * (1 - al[..., None])) / np.maximum(al[..., None], .05), 0, 255), a)
Image.fromarray(np.dstack([c, al * 255]).astype('uint8'), 'RGBA').save(os.path.join(R, 'hero-cut.webp'), quality=86, method=6)
print('bg', bg, 'cut', os.path.getsize(os.path.join(R, 'hero-cut.webp')))
