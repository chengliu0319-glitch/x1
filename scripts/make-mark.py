# 專屬圖案(燕子、台灣犬、何字印),自己畫的。在空資料夾執行,選定的兩個檔複製成 images/art/mark-bird.svg、mark-swallow.svg
N,D,W,G,C,K='#14233a','#2c4463','#8a2f2f','#c2a46e','#f6efe2','#0d1726'
def key(x,y,s=1,r=0): return f'<g transform="translate({x} {y}) rotate({r}) scale({s})" fill="none" stroke="{G}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="0" cy="16" r="15"/><path d="M0 31V84M0 66h15M0 82h20"/></g>'
def svg(b,w=400,h=400): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{b}</svg>'
# 燕子:停在屋脊上,嘴裡叼鑰匙
swallow=(f'<path d="M282 286C312 318 346 346 384 372C352 372 322 358 300 342C312 362 324 378 340 394C304 384 270 350 250 312Z" fill="{K}"/>'
 f'<path d="M96 132C78 214 112 306 196 318C262 326 300 268 280 196C266 150 236 112 200 92Z" fill="#fffdf8" stroke="#dccab0" stroke-width="3"/>'
 f'<path d="M92 128C84 176 112 206 150 206C188 206 214 182 216 146C180 110 120 104 92 128Z" fill="{W}"/>'
 f'<path d="M88 130C86 82 124 46 172 48C236 50 268 108 284 172C296 222 306 262 330 308C268 296 214 252 204 190C200 164 184 152 156 152C128 152 104 148 88 130Z" fill="{N}"/>'
 f'<path d="M216 148C262 160 300 226 342 326C276 314 208 262 200 204C198 180 202 158 216 148Z" fill="{D}"/>'
 f'<path d="M222 206C240 246 274 282 312 304M236 190C254 230 280 264 308 286" fill="none" stroke="{G}" stroke-width="4" stroke-linecap="round"/>'
 f'<path d="M92 104C76 106 60 114 50 126C64 134 80 136 94 134Z" fill="{G}"/><path d="M52 126C66 124 80 122 92 122" stroke="{N}" stroke-width="3" fill="none"/>'
 f'<circle cx="134" cy="108" r="15" fill="{C}"/><circle cx="131" cy="109" r="10" fill="{K}"/><circle cx="127" cy="105" r="3.4" fill="#fff"/>'
 f'<path d="M172 316v22M204 318v20" stroke="{G}" stroke-width="7" stroke-linecap="round"/>'+key(62,130,.95,6))
roof=f'<path d="M70 388L188 340L306 388" fill="none" stroke="{W}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>'
# 台灣犬
dog=(f'<path d="M286 330C350 318 364 250 326 226C306 214 286 230 296 248C304 242 316 250 312 268C308 290 290 298 274 300Z" fill="{N}"/>'
 f'<path d="M122 372C112 286 140 216 200 216C260 216 290 286 280 372Z" fill="{N}"/><path d="M168 372C160 310 172 262 200 262C228 262 240 310 232 372Z" fill="{D}"/>'
 f'<path d="M104 58C96 88 98 118 112 148L172 92C152 72 128 60 104 58ZM296 58C304 88 302 118 288 148L228 92C248 72 272 60 296 58Z" fill="{N}"/><path d="M114 74C110 92 112 108 119 122L146 97C137 86 126 78 114 74ZM286 74C290 92 288 108 281 122L254 97C263 86 274 78 286 74Z" fill="{W}"/>'
 f'<path d="M108 140C110 96 152 78 200 78C248 78 290 96 292 140C292 190 244 232 200 232C156 232 108 190 108 140Z" fill="{N}"/>'
 f'<path d="M192 84H208C210 112 214 138 230 152C244 166 244 190 232 206C222 218 178 218 168 206C156 190 156 166 170 152C186 138 190 112 192 84Z" fill="{C}"/>'
 f'<circle cx="152" cy="140" r="12" fill="{C}"/><circle cx="248" cy="140" r="12" fill="{C}"/><circle cx="154" cy="141" r="8" fill="{K}"/><circle cx="246" cy="141" r="8" fill="{K}"/>'
 f'<path d="M186 160h28c0 12-8 18-14 18s-14-6-14-18Z" fill="{K}"/><path d="M200 178v12M182 192c8 10 28 10 36 0" stroke="{K}" stroke-width="4" fill="none" stroke-linecap="round"/>'
 f'<path d="M148 230C176 250 224 250 252 230" stroke="{W}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M200 244l24 20v28h-48v-28Z" fill="{G}"/><rect x="193" y="272" width="14" height="20" fill="{N}"/>')
# 何字印:左邊是人,右邊的「可」是屋簷和門
seal=(f'<rect x="30" y="30" width="340" height="340" rx="26" fill="{W}"/><g fill="none" stroke="{C}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"><path d="M134 88C122 130 102 166 76 194M108 160V312"/><path d="M150 152L240 90L330 152M304 142V288C304 306 294 314 272 308"/></g><path d="M176 196h78v88h-78Z" fill="none" stroke="{C}" stroke-width="20" stroke-linejoin="round"/><circle cx="236" cy="242" r="7" fill="{G}"/>')
for n,b in dict(swallow=swallow+roof,bird=swallow,dog=dog,seal=seal).items(): open(n+'.svg','w').write(svg(b))
