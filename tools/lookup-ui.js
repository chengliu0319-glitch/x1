/* 輸入地址查行情的畫面。計算在 lookup.js */
(function(){
  var $=function(i){return document.getElementById(i)},out=$('lo'),R=null,O=null,SEL=null,PICK=null,job=0,edited=false;
  var NAME={'大樓':'電梯大樓','透天':'透天','其他':'其他'},RANK=['同一個門牌','同社區','前後 60 號內','同一條路','同一條路的其他段',''];
  /* 換語言:句型在 i18n/extra.json。只有數字會變的句子,i18n.js 會自己對 */
  function T(s){return window.I18N?I18N.T.apply(null,arguments):s.replace(/\{(\d)\}/g,function(a){return function(_,i){return a[+i+1];};}(arguments));}
  function zh(){return !window.I18N||/^(zh|yue)/.test(I18N.lang())}
  function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function f0(n){return Math.round(n).toLocaleString('en-US')}
  function f1(n){return (Math.round(n*10)/10).toLocaleString('en-US')}
  /* 總價抓到 10 萬,免得看起來像很準 */
  function big(n){return n>=300?(Math.round(n/10)*10).toLocaleString('en-US'):f0(n)}
  function day(d){return Math.floor(d/1e4)-(zh()?1911:0)+'/'+String(Math.floor(d/100)%100).padStart(2,'0')+'/'+String(d%100).padStart(2,'0')}
  function nm(t){return T(NAME[t]||t)}
  function num(i){var n=parseFloat($(i).value);return n>0?n:0}
  function msg(t,c){return '<p class="msg '+(c||'')+'">'+t+'</p>'}
  function fields(k){$('wl').hidden=k==='flat';$('wa').hidden=k==='land';$('wc').hidden=$('wk').hidden=k!=='flat';$('lpt').textContent=k==='house'?'建物坪數':'權狀總坪數'}
  function opts(list,on,attr){return '<div class="opts">'+list.map(function(x){return '<button type="button" data-'+attr+'="'+E(x[0])+'" aria-pressed="'+(x[0]===on)+'">'+E(x[1])+'</button>'}).join('')+'</div>'}
  function busy(b){$('lb').disabled=b;$('lb').textContent=b?'查詢中…':'查行情'}

  function run(){
    var me=++job,text=$('la').value.trim();R=null;
    if(!text){out.innerHTML='<div class="result">'+msg('先填地址，打到路名就可以。','warn')+'</div>';$('la').focus();return}
    busy(true);
    LOOK.init().then(function(){
      if(me!==job)return;
      var A=LOOK.parse(text,PICK);
      if(A.ask){busy(false);ask(A);return}
      return LOOK.load(A.city,A.dist).then(function(all){
        if(me!==job)return;busy(false);
        var g=$('lg').value,t=$('lt').value;
        O={addr:A,type:t,area:$('wa').hidden?0:num('lp'),land:$('wl').hidden?0:num('ll'),car:$('wc').hidden?'':$('lc').value,carArea:$('wk').hidden?0:num('lk'),age:g?g.split('-').map(Number):null,months:+$('lm').value||0,zone:O&&O.keep===text?O.zone:''};O.keep=text;
        var r=LOOK.find(all,O),k=r.kind,before=$('wa').hidden+'|'+$('wl').hidden;fields(k);
        /* 自動判斷換了類型,欄位意思不同,重新算一次 */
        if(before!==$('wa').hidden+'|'+$('wl').hidden){O.land=k==='flat'?0:num('ll');O.area=k==='land'?0:num('lp');if(k!=='flat')O.car='';r=LOOK.find(all,O)}
        R=r;SEL=new Set(r.used);edited=false;draw();
        var y=out.getBoundingClientRect().top;if(y>innerHeight*.6)out.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})})
    }).catch(function(e){if(me!==job)return;busy(false);out.innerHTML='<div class="result">'+msg('成交資料暫時讀不到，檢查一下網路，再按一次。','warn')+askMe()+'</div>';R=null;bind()})}

  /* 地址少了縣市或行政區,讓他點,不用重打 */
  function ask(A){var I=LOOK.idx.cities,h;
    if(A.ask==='city')h=msg('好幾個縣市都有這個區，是哪一個？','big-msg')+opts(A.cand.map(function(c){return[c.join('|'),c[0]+c[1]]}),'','pick');
    else if(A.city)h=msg(T('在{0}的哪一區？',E(A.city)),'big-msg')+opts(Object.keys(I[A.city].dist).map(function(d){return[A.city+'|'+d,d]}),'','pick');
    else h=msg('在哪個縣市？','big-msg')+opts(Object.keys(I).map(function(c){return[c,c]}),'','city');
    out.innerHTML='<div class="result">'+h+'</div>'}

  function basis(){var b=R.basis;if(!b)return'';var far=b.rank===5;return (far?T('整個{0}',R.addr.dist):T(b.label))+(zh()||I18N.lang()==='ja'?'、':', ')+T(b.months===12&&!O.months?'近一年':O.months===6?'近半年':b.months===24?'近兩年':b.months===36?'近三年':'近一年').replace(/^[A-Z]/,function(c){return c.toLowerCase()})}
  function result(){
    var list=Array.from(SEL),v=LOOK.value(R,list,O),k=R.kind,h='',m=[];
    if(!v.unit)return msg(R.basis?'一筆都沒有選。在下面勾幾筆，就會重新算。':T('這附近的{0}成交太少，算不出來。換個類型，或把條件放寬再試。',E(nm(R.type))),'big-msg')+(R.basis?'':askMe());
    if(v.mid){h+='<div class="big">'+big(v.lo)+' 到 '+big(v.hi)+' 萬<small>中間大約 '+big(v.mid)+' 萬</small></div>'}
    else if(k==='house')h+='<div class="big">總價 '+big(v.total.lo)+' 到 '+big(v.total.hi)+' 萬<small>'+T('附近{0}的成交總價，中間大約 {1} 萬',E(nm(R.type)),big(v.total.mid))+'</small></div>';
    else h+='<div class="big">每坪 '+f1(v.unit.lo)+' 到 '+f1(v.unit.hi)+' 萬<small>中間大約每坪 '+f1(v.unit.mid)+' 萬'+(k==='flat'?'，不含車位':'')+'</small></div>';
    var t='';function row(a,b,s){t+='<tr><td>'+a+(s?'<span class="sub">'+s+'</span>':'')+'</td><td>'+b+'</td></tr>'}
    if(k==='flat'){if(v.mid){row('房屋 '+f1(R.area)+' 坪','每坪 '+f1(v.unit.mid)+' 萬',(v.n<8?'最低 ':'多數在 ')+f1(v.unit.lo)+(v.n<8?'、最高 ':' 到 ')+f1(v.unit.hi)+' 萬');if(v.carPrice)row((O.car==='平'?'平面':'機械')+'車位','約 '+f0(v.carPrice)+' 萬',R.car.given?'':'坪數先用附近常見的 '+f1(R.car.area||0)+' 坪扣掉')}}
    else if(k==='land'){row('使用分區',E(R.zone||'沒寫'));row('每坪',f1(v.unit.mid)+' 萬')}
    else{row('用土地坪數看','每坪 '+f1(v.landUnit.mid)+' 萬',v.byLand?f1(O.land)+' 坪，大約 '+big(v.byLand)+' 萬':'填土地坪數會換成總價');row('用建物坪數看','每坪 '+f1(v.unit.mid)+' 萬',v.byBld?f1(O.area)+' 坪，大約 '+big(v.byBld)+' 萬':'填建物坪數會換成總價')}
    if(t)h+='<table class="rows">'+t+'</table>';
    h+=msg(edited?'用你勾的 '+v.n+' 筆成交算的。<button type="button" class="lk" data-reset="1">回到原本的挑選</button>':T('用{0}的 {1} 筆成交算的。',E(basis()),v.n));
    if(R.basis&&R.basis.rank===5&&!edited)m.push(['warn',R.addr.road&&!R.known?T('找不到這條路的成交，先看整個{0}的行情，只能抓個大概。',E(R.addr.dist)):R.addr.road?T('這條路近期條件接近的成交不夠，先看整個{0}的行情，只能抓個大概。',E(R.addr.dist)):'只看行政區會很粗，加上路名和門牌會準很多。']);
    if(v.n<3)m.push(['warn','只有 '+v.n+' 筆，容易剛好遇到特別高或特別低的，先當參考。']);
    if(v.gap>.3||v.split)m.push(['warn',v.split?'用土地看和用建物看差很多。老透天多半看土地，新透天看建物比較接近。':k==='land'?'每坪高低差很多，臨路和形狀影響很大，看下面條件最像的那幾筆。':(k==='house'?'每坪高低差很多，透天的屋況、臨路和增建影響很大。':'每坪高低差很多，通常是新舊混在一起。')+(R.built||O.age?'把條件不像的取消勾選，會更接近。':'在「想查得更細」選屋齡，會更接近。')]);
    if(R.badArea)m.push(['warn','車位坪數比總坪數還大，請檢查。']);
    if(v.noCar)m.push(['warn','附近查不到這種車位的價格，上面的總價沒有算車位。']);
    if(R.addr.floor===1&&k==='flat')m.push(['','一樓的價格跟樓上常常不一樣，這裡是用樓上的成交算的。']);
    if(k==='flat'&&!O.area)m.push(['','填上權狀坪數，會換算成總價。']);
    if(k==='land'&&!O.land)m.push(['','填上土地坪數，會換算成總價。']);
    h+=m.map(function(x){return msg(x[1],x[0])}).join('');
    h+=msg('裝潢、樓層、採光和屋況還沒算進去。要開多少、出多少，把結果傳給我，我幫你一起看。')
      +'<div class="acts"><a class="btn" id="lnb" href="#">用 LINE 傳給何文正</a><span id="lnw" style="display:contents"></span><button type="button" class="btn ghost" data-copy="1">複製結果</button>'+(v.mid?'<a class="btn ghost" href="sell.html?price='+Math.round(v.mid/10)*10+'">算賣掉實拿多少</a>':'')+'<p class="lnmsg" id="lnm"></p></div>';
    return h}
  function deal(x,i,g){var r=x.r,k=R.kind,on=SEL.has(x),dead=k==='flat'&&r[10]&2&&!x.est,a=String(r[17]||'').split('/').map(Number),m=[day(r[1])];
    if(RANK[x.rank]&&k!=='land')m.push(RANK[x.rank]);if(r[7]>=0)m.push('屋齡 '+r[7]+' 年');
    if(k!=='land'&&r[15])m.push(r[15]==='整棟'?'整棟':r[15]+' 樓'+(r[16]?'／共 '+r[16]+' 樓':''));
    if(k!=='land'&&(a[0]||a[1]||a[2]))m.push(a[0]+'房'+a[1]+'廳'+a[2]+'衛');
    m.push(k==='flat'?'房屋 '+f1(x.area)+' 坪'+(dead&&r[13]?'（含車位）':''):k==='land'?f1(r[9])+' 坪':'土地 '+f1(r[9])+' 坪、建物 '+f1(LOOK.bld(r))+' 坪');
    if(k==='land')m.push(LOOK.zone(r));
    if(r[13]&&r[12])m.push((r[14]==='平'?'平面':r[14]==='機'?'機械':'')+'車位'+(r[13]>1?' '+r[13]+' 個':'')+' '+f0(r[12])+' 萬');
    var w=(x.why||x.note||'').replace(/^[^：]+/,function(s){return T(s)});
    return '<label class="deal'+(on?'':' no')+'"><input type="checkbox" data-g="'+g+'" data-i="'+i+'"'+(on?' checked':'')+(dead?' disabled':'')+'><span><b>'+E(r[2])+'</b><small>'+E(m.map(function(s){return T(s)}).join('・'))+'</small>'+(x.est?'<small>車位沒分開寫價錢，先用附近行情扣掉 '+f0(x.est)+' 萬</small>':'')+(w?'<small class="w">'+E(w)+'</small>':'')+'</span><span class="r"><b>'+(dead?'—':(k==='house'?'建物每坪 ':'每坪 ')+f1(x.unit)+' 萬')+'</b><small>總價 '+f0(r[6])+' 萬</small></span></label>'}
  var SHOW={u:10,o:10};
  function deals(g){var L=g==='u'?R.used:R.others,n=SHOW[g];return '<div class="deals">'+L.slice(0,n).map(function(x,i){return deal(x,i,g)}).join('')+'</div>'+(L.length>n?'<p style="margin-top:12px"><button type="button" class="lk" data-more="'+g+'">再看 '+Math.min(20,L.length-n)+' 筆（共 '+L.length+' 筆）</button></p>':'')}
  function draw(){SHOW={u:10,o:10};var A=R.addr,k=R.kind,h='<div class="result"><h3>'+E(A.city+(A.dist===A.city?'':A.dist)+A.road+(A.lane?A.lane+'巷':'')+(A.alley?A.alley+'弄':'')+(A.lot?A.lot+' 地號':A.no?A.no+'號':''))+'</h3>';
    if(R.like&&R.like.length)h+=msg(T('找不到「{0}」。你要找的是這幾條嗎？',E(A.road)))+opts(R.like.map(function(x){return[x,x]}),'','road');
    var ty=R.types.filter(function(t){return t[0]!=='其他'}).slice(0,5);if(ty.length>1||ty.length&&ty[0][0]!==R.type)h+=opts(ty.map(function(t){return[t[0],T('{0} {1} 筆',nm(t[0]),t[1].toLocaleString('en-US'))]}),R.type,'type')+(R.guess&&ty.length>1?msg(T('先用「{0}」算，不對就點別的。',E(nm(R.type)))):'');
    if(k==='land'&&R.zones.length>1)h+=msg('土地要看同樣的使用分區，先選一種：')+opts(R.zones.map(function(z){return[z[0],T('{0}（{1} 筆）',T(z[0]),z[1].n)]}),R.zone,'zone');
    h+='<div id="lr" style="margin-top:14px">'+result()+'</div></div>';
    if(R.used.length)h+='<h2 style="margin:28px 0 4px">拿來算的成交</h2><p class="note" style="margin:0 0 8px">覺得哪一筆跟你家不像，取消勾選，上面的數字會跟著變。</p><div id="du">'+deals('u')+'</div>';
    if(R.others.length)h+='<details class="fold" style="margin-top:14px"'+(R.used.length?'':' open')+'><summary>附近其他成交，沒有算進去（'+R.others.length+' 筆）</summary><p class="note" style="margin:0 0 8px">每筆都寫了原因。想算進去就勾起來。</p><div id="do">'+deals('o')+'</div></details>';
    if(R.blocks&&R.blocks.length>1)h+='<details class="fold"><summary>附近各棟大樓比一比</summary><div class="tbl bl"><table><thead><tr><th>門牌</th><th>哪年蓋好</th><th>樓高</th><th>每坪（近兩年）</th></tr></thead><tbody>'+R.blocks.map(function(b){return '<tr><td>'+(b.from===b.to?b.from:b.from+'–'+b.to)+' 號</td><td>'+(zh()?'民國 '+(b.built-1911)+' 年':b.built)+'</td><td>'+(b.fl||'—')+' 樓</td><td>'+f1(b.s.mid)+' 萬<br><small>'+b.s.n+' 筆</small></td></tr>'}).join('')+'</tbody></table></div></details>';
    h+='<p class="note">資料來自內政部實價登錄，整理到 '+E(LOOK.idx.updated.replace(/-/g,'/'))+'。成交後要過一陣子才會公布，所以最近一兩個月的筆數會比較少。想再對一次，可以到 <a href="https://lvr.land.moi.gov.tw/jsp/index.jsp" target="_blank" rel="noopener">內政部的查詢網站</a>。</p>';
    out.innerHTML=h;bind()}
  function text(){var v=LOOK.value(R,Array.from(SEL),O),A=R.addr,L=['查行情結果',$('la').value.trim(),nm(R.type)+(O.area?'，'+(R.kind==='house'?'建物 ':'權狀 ')+f1(O.area)+' 坪':'')+(O.land?'，土地 '+f1(O.land)+' 坪':'')+(O.car?'，'+(O.car==='平'?'平面':'機械')+'車位':'')];
    if(v.mid)L.push('參考區間：'+big(v.lo)+' 到 '+big(v.hi)+' 萬，中間大約 '+big(v.mid)+' 萬');
    else if(v.total)L.push('附近成交總價：'+big(v.total.lo)+' 到 '+big(v.total.hi)+' 萬');
    if(v.unit)L.push((R.kind==='house'?'建物每坪 ':'每坪 ')+f1(v.unit.lo)+' 到 '+f1(v.unit.hi)+' 萬'+(R.kind==='flat'?'（不含車位）':''),edited?'依據：自己挑的 '+v.n+' 筆':'依據：'+basis()+' '+v.n+' 筆');
    Array.from(SEL).slice(0,5).forEach(function(x){L.push('・'+day(x.r[1])+' '+x.r[2]+' 總價 '+f0(x.r[6])+' 萬，每坪 '+f1(x.unit)+' 萬')});
    L.push('資料來自實價登錄，是行情參考，不是估價報告。');return L.join('\n')}
  function bind(){var a=$('lnb'),t=R&&SEL&&LOOK.value(R,Array.from(SEL),O).unit?text:plea;if(a){lineBind(a,t,$('lnm'));waBtn($('lnw'),t)}}
  /* 算不出來或讀不到資料時,讓他把地址傳過來,不要停在這裡 */
  function plea(){return '想請你幫我看附近行情\n'+$('la').value.trim()+'\n類型：'+($('lt').value||'沒選')+(num('lp')?'\n坪數：'+f1(num('lp'))+' 坪':'')+(num('ll')?'\n土地：'+f1(num('ll'))+' 坪':'')+'\n網站上算不出來。'}
  function askMe(){return msg('把地址傳給我，我幫你找附近的成交，再回你。')+'<div class="acts"><a class="btn" id="lnb" href="#">用 LINE 傳給何文正</a><span id="lnw" style="display:contents"></span><p class="lnmsg" id="lnm"></p></div>'}

  document.addEventListener('i18n',function(){if(R&&$('lr'))draw()});
  $('lf').addEventListener('submit',function(e){e.preventDefault();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();run()});
  $('la').addEventListener('input',function(){PICK=null});
  $('lt').addEventListener('change',function(){fields(LOOK.kind(this.value||'大樓'))});
  /* 查過一次以後,改條件就直接重算 */
  ['lt','lc','lg','lm','lp','ll','lk'].forEach(function(i){$(i).addEventListener('change',function(){if(R)run()})});
  out.addEventListener('change',function(e){var c=e.target;if(!c.dataset.g)return;var x=(c.dataset.g==='u'?R.used:R.others)[+c.dataset.i];if(c.checked)SEL.add(x);else SEL.delete(x);c.closest('.deal').classList.toggle('no',!c.checked);edited=true;$('lr').innerHTML=result();bind()});
  out.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
    if(d.pick){PICK=d.pick.split('|');run()}
    else if(d.city){var ds=Object.keys(LOOK.idx.cities[d.city].dist);if(ds.length===1){PICK=[d.city,ds[0]];run()}else ask({ask:'dist',city:d.city})}
    else if(d.type){$('lt').value=d.type;fields(LOOK.kind(d.type));run()}
    else if(d.zone){O.zone=d.zone;run()}
    else if(d.road){var A=R.addr;$('la').value=A.city+(A.dist===A.city?'':A.dist)+d.road+((A.road.match(/[一二三四五六七八九十]+段$/)||[''])[0])+(A.lane?A.lane+'巷':'')+(A.alley?A.alley+'弄':'')+(A.no?A.no+'號':'');PICK=null;run()}
    else if(d.more){SHOW[d.more]+=20;$(d.more==='u'?'du':'do').innerHTML=deals(d.more)}
    else if(d.reset){SEL=new Set(R.used);edited=false;draw()}
    else if(d.copy){var t=b.textContent;navigator.clipboard.writeText(text()).then(function(){b.textContent='複製好了'},function(){b.textContent='這個瀏覽器不能自動複製'});setTimeout(function(){b.textContent=t},2500)}});
})();
