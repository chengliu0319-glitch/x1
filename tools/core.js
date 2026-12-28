/* 稅費試算工具：語言、格式與計算(2026-12-26) */
var LANGS={'zh-Hant':['繁體中文','zh-TW'],'en':['English','en'],'zh-Hans':['简体中文','zh-CN'],'ja':['日本語','ja'],'ko':['한국어','ko'],'vi':['Tiếng Việt','vi'],'fil':['Filipino','fil'],'yue':['廣東話','zh-HK']};
/* 金額用百萬(M)寫的語言;沒翻到的句子先用英文 */
function isM(){return CUR==='en'||CUR==='vi'||CUR==='fil';}
var CUR='zh-Hant';
function L(k){var a=arguments,t=STR[CUR]||{},s=t[k]||(isM()&&STR.en[k])||STR['zh-Hant'][k]||k;return s.replace(/\{(\d)\}/g,function(m,i){return a[+i+1];});}
function nf(n,d){return Number(n).toLocaleString(CUR==='vi'?'vi-VN':'en-US',{maximumFractionDigits:d||0});}
var T={
  v:function(id){var e=document.getElementById(id);if(!e)return 0;var n=parseFloat(e.value);return isFinite(n)?n:0;},
  w:function(id){return T.v(id)*10000;},
  c:function(id){var e=document.getElementById(id);return !!(e&&e.checked);},
  s:function(id){var e=document.getElementById(id);return e?e.value:'';},
  short:function(n){var neg=n<0?'−':'';n=Math.abs(n);if(isM())return neg+nf(n/1e6,2);return neg+nf(n/10000,1);},
  money:function(n){n=Math.round(n);var neg=n<0?'−':'',a=Math.abs(n);var r=neg+L('m_yuan',nf(a));if(a>=(isM()?1e6:10000))r+='<span class="sub">'+neg+L('m_about',T.short(a))+'</span>';return r;},
  wan:function(n){if(n<0)return '−'+T.wan(-n);if(isM()&&n<1e6)return 'NT$'+nf(n);var s=T.short(n);if(isM())return 'NT$'+s+(CUR==='vi'?' triệu':'M');if(CUR==='ja')return s+'万元';if(CUR==='ko')return s+'만';return s+(CUR==='zh-Hans'?' 万':' 萬');},
  months:function(a,b){if(!a||!b)return null;var x=a.split('-'),y=b.split('-');return (y[0]-x[0])*12+(y[1]-x[1]);},
  giftTax:function(net){if(net<=0)return 0;if(net<=28110000)return net*.10;if(net<=56210000)return net*.15-1405500;return net*.20-4216000;},
  row:function(label,amt,sub){return '<tr><td>'+label+(sub?'<span class="sub">'+sub+'</span>':'')+'</td><td>'+T.money(amt)+'</td></tr>';},
  sum:function(label,amt){return '<tr class="sum"><td>'+label+'</td><td>'+T.money(amt)+'</td></tr>';},
  /* 結果最上面的兩個數字 */
  /* 10 萬以下直接寫到元，不然每月 1,083 元會變成 0.1 萬 */
  big:function(n){return Math.abs(n)<1e5?(n<0?'−':'')+L('m_yuan',nf(Math.abs(n))):T.wan(n);},
  duo:function(a,x,b,y,sub){return '<div class="duo"><div><h3>'+a+'</h3><div class="big">'+T.big(x)+'</div></div><div><h3>'+b+'</h3><div class="big2">'+T.big(y)+'</div>'+(sub?'<span class="sub">'+sub+'</span>':'')+'</div></div>';},
  /* 點開才看的步驟；重算之後保持原本開著或關著。name:傳 LINE、列印時的小標題 */
  opened:{},
  box:function(id,title,name,body){return '<details class="lawmore stp" data-b="'+id+'"'+(T.opened[id]?' open':'')+'><summary>'+title+'</summary><div class="in"><h3>'+name+'</h3>'+body+'</div></details>';},
  /* 編號的計算步驟:[名稱,金額,說明,'sub' 小計|'sum' 合計],空的略過 */
  steps:function(a){return '<table class="rows">'+a.filter(Boolean).map(function(s,k){var n=(k+1)+'. '+s[0];return s[3]==='sum'?T.row(n,s[1],s[2]).replace('<tr>','<tr class="sum">'):s[3]?T.row(n,s[1],s[2]).replace('<tr>','<tr class="sub-t">'):T.row(n,s[1],s[2]);}).join('')+'</table>';},
  bar:function(seg){var tot=seg.reduce(function(x,y){return x+y[1];},0)||1;seg=seg.filter(function(x){return x[1]>0;});return '<div class="bar" role="img" aria-label="'+seg.map(function(x){return x[2]+' '+T.wan(x[1]);}).join(', ')+'">'+seg.map(function(x){return '<i style="width:'+(x[1]/tot*100)+'%;background:'+x[0]+'"></i>';}).join('')+'</div><div class="legend">'+seg.map(function(x){return '<span><b style="background:'+x[0]+'"></b>'+x[2]+'</span>';}).join('')+'</div>';},
  /* 物價指數那一格下面的說明：自動帶入多少、從哪個月到哪個月 */
  cpiHint:function(id,typed,from,auto,to){var e=document.getElementById(id),d=E.D(from);if(!e)return;if(typed>0||!d){e.textContent='';return;}if(auto===null){e.textContent=L('cpi_old');return;}
    var y=function(x){return x.getFullYear()+'/'+(x.getMonth()+1);},t=E.D(to),last=E.D(E.CPI_AT);if(!t||t>last)t=last;e.textContent=L('cpi_auto',auto,y(d),y(t));},
  /* 結果的文字版：標題、每一列的項目和金額 */
  text:function(url){var o=[document.title.split('|')[0]],ck=document.getElementById('chk');if(ck&&ck.textContent)o.push(ck.textContent);document.querySelectorAll('#out .result,#out.result').forEach(function(r){r.querySelectorAll('h3,.rows tr').forEach(function(x){if(x.tagName==='H3'){var n=x;while((n=n.nextElementSibling)&&n.tagName!=='H3')if(n.matches('.rows')){o.push('','【'+x.textContent+'】');break;}return;}
    var c=[].map.call(x.children,function(td){return td.firstElementChild&&td.firstChild===td.firstElementChild?td.textContent:[].filter.call(td.childNodes,function(n){return n.nodeType===3;}).map(function(n){return n.data;}).join('');});o.push(c.join('  '));});});
    var s=document.getElementById('sum');if(s&&s.textContent)o.push('',s.firstElementChild.textContent);
    return o.concat('',L('disc'),L('ac_from')+' '+L('name')+' '+(url||location.href.split('#')[0].split('?')[0])).join('\n');},
  run:function(){},touched:{},
  /* 還是範例數字、或該填沒填的格子，在結果上面提醒。ex:有範例數字的欄位;need:一定要填的欄位 */
  check:function(ex,need,def){
    var c=document.getElementById('chk'),out=document.getElementById('out');
    if(!c){c=document.createElement('p');c.id='chk';c.className='chk';out.parentNode.insertBefore(c,out);}
    var el=function(i){return document.getElementById(i);},name=function(i){var l=document.querySelector('label[for="'+i+'"]');return (l||el(i).closest('.field').querySelector('label')).textContent.trim();},seen=function(e){return !e.closest('[hidden]');};
    var a=ex.filter(function(i){var e=el(i),on=!!(e&&seen(e)&&!T.touched[i]&&e.value!==''&&e.value===def[i]);if(e)e.classList.toggle('ex',on);return on;});
    var b=need.filter(function(i){var e=el(i);return e&&seen(e)&&!(e.type==='date'?e.value:T.v(i)>0);});
    var sep=/^(en|ko|vi|fil)$/.test(CUR)?', ':'、';
    c.textContent=[a.length?L('chk_ex',a.length,a.map(name).join(sep)):'',b.length?L('chk_need',b.map(name).join(sep)):''].filter(Boolean).join('\n');
    c.hidden=!c.textContent;return a.length;
  },
  /* opt.acts:加上保存、分享、列印;opt.before:讀完資料、第一次計算之前要做的事 */
  bind:function(fn,opt){
    opt=opt||{};var all=[].slice.call(document.querySelectorAll('main input,main select')),f=all.filter(function(e){return e.id;});
    var get=function(e){return e.type==='checkbox'?(e.checked?'1':'0'):e.value;},set=function(e,v){if(e.type==='checkbox'){e.checked=v==='1';return;}var o=e.value;e.value=v;if(e.tagName==='SELECT'&&e.selectedIndex<0)e.value=o;};
    var K='tool:'+(location.pathname.split('/').pop()||'').replace('.html',''),def={},go=fn,sample=0;
    if(opt.acts){
      f.forEach(function(e){def[e.id]=get(e);});
      var h=new URLSearchParams(location.hash.slice(1)),src=null;
      if(f.some(function(e){return h.has(e.id);}))src=function(id){return h.get(id);};
      else try{var sv=JSON.parse(localStorage.getItem(K)||'null');if(sv)src=function(id){return sv[id]===undefined?null:String(sv[id]);};}catch(e){}
      if(src)String(src('_t')||'').split(',').forEach(function(k){if(k)T.touched[k]=1;});
      if(src)f.forEach(function(e){var v=src(e.id);if(v!==null)set(e,v);});
      if(opt.before)opt.before();
      go=function(){fn();sample=opt.ex?T.check(opt.ex,opt.need||[],def):0;mini();};
    }
    function save(){if(!opt.acts)return;var o={};f.forEach(function(e){o[e.id]=get(e);});o._t=Object.keys(T.touched).join(',');try{localStorage.setItem(K,JSON.stringify(o));}catch(e){}}
    function link(){var p=new URLSearchParams();f.forEach(function(e){if(get(e)!==def[e.id]||(e.type==='date'&&e.value))p.set(e.id,get(e));});if(!p.toString())p.set(f[0].id,get(f[0]));var k=Object.keys(T.touched).join(',');if(k)p.set('_t',k);return location.href.split('#')[0].split('?')[0]+'#'+p;}
    function flash(b,k,back){b.textContent=L(k);setTimeout(function(){b.textContent=L(back);},2000);}
    function copy(b,t,ok,back){try{navigator.clipboard.writeText(t).then(function(){flash(b,ok,back);},function(){flash(b,'sl_copyfail',back);});}catch(e){flash(b,'sl_copyfail',back);}}
    function mini(){var m=document.getElementById('mini');if(!m)return;var r=document.querySelector('#out .best')||document.getElementById('out'),b=r.querySelector('.big'),t=r.querySelector('h3');m.innerHTML=b?'<span>'+(sample?L('chk_mini'):'')+t.textContent+'</span><b>'+b.textContent+'</b>':'';m.classList.toggle('none',!b);}
    /* 勾選自評、步驟清單:把每一題的答案和結果一起傳 */
    function answers(){
      var o=[document.title.split('|')[0],''];
      document.querySelectorAll('.form .qsel,.form .field,.form .check').forEach(function(q){if(q.closest('[hidden]'))return;var e=q.querySelector('input,select'),n=q.querySelector('[data-i18n]');if(!e||!n)return;if(e.type==='checkbox'){o.push((e.checked?'✓ ':'　 ')+n.textContent);return;}o.push(n.textContent+'：'+(e.tagName==='SELECT'?e.options[e.selectedIndex].textContent:e.value));});
      return o.concat('','【'+document.querySelector('#out h3').textContent+'】',[].slice.call(document.getElementById('out').children,1).map(function(x){return x.innerText.trim();}),'',location.href.split('#')[0].split('?')[0]).join('\n');
    }
    if(!opt.acts&&document.getElementById('out')){
      var B=document.createElement('div'),s1=document.createElement('a'),s2=document.createElement('p');B.className='acts';s1.className='btn';s1.setAttribute('data-i18n','ac_line');s1.textContent=L('ac_line');s2.className='lnmsg';s2.setAttribute('role','status');
      B.appendChild(s1);waBtn(B,answers);B.appendChild(s2);lineBind(s1,answers,s2);var O=document.getElementById('out'),R=document.createElement('div');R.className='rcol';O.parentNode.insertBefore(R,O);R.appendChild(O);R.appendChild(B);
    }
    if(opt.acts){
      var A=document.getElementById('acts'),bt=function(k,on,gh){var b=document.createElement('button');b.type='button';b.className='btn'+(gh?' ghost':'');b.setAttribute('data-i18n',k);b.textContent=L(k);b.onclick=function(){on(b);};A.appendChild(b);};
      /* 用 LINE 傳:結果文字,加上打開就看得到他填了什麼的連結 */
      var ln=document.createElement('a'),lb=document.createElement('p');ln.className='btn';ln.setAttribute('data-i18n','ac_line');ln.textContent=L('ac_line');A.appendChild(ln);
      lb.className='lnmsg';lb.setAttribute('role','status');
      lineBind(ln,function(){return T.text(link());},lb);waBtn(A,function(){return T.text(link());});
      bt('ac_copy',function(b){copy(b,T.text(),'sl_copied','ac_copy');},1);
      bt('ac_share',function(b){var u=link();if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:document.title,url:u}).catch(function(){});else copy(b,u,'ac_linked','ac_share');},1);
      bt('ac_print',function(){print();},1);
      if(!opt.noreset)bt('ac_reset',function(){T.touched={};f.forEach(function(e){set(e,def[e.id]);});go();save();},1);
      A.appendChild(lb);A.insertAdjacentHTML('beforeend','<p class="hint" data-i18n="ac_hint">'+L('ac_hint')+'</p>');
      var mi=document.createElement('a');mi.id='mini';mi.className='mini';mi.href='#out';document.body.appendChild(mi);
      mi.onclick=function(e){e.preventDefault();(document.querySelector('#out .best')||document.getElementById('out')).scrollIntoView({behavior:'smooth',block:'start'});};
      if(window.IntersectionObserver)new IntersectionObserver(function(x){mi.classList.toggle('off',x[0].isIntersecting||x[0].boundingClientRect.top<0);}).observe(document.getElementById('out'));
      document.querySelector('footer').insertAdjacentHTML('beforeend','<p class="pr-only">'+L('pr_by')+' '+L('name')+' · 0970-850-319 · LINE cheng850319</p>');
    }
    window.calc=T.run=go;all.forEach(function(e){['input','change'].forEach(function(v){e.addEventListener(v,function(){if(e.id)T.touched[e.id]=1;go();save();});});});go();
  }
};
(function(){
  function pick(){var q=new URLSearchParams(location.search).get('lang');if(q&&LANGS[q])return q;try{var s=localStorage.getItem('lang');if(s&&LANGS[s])return s;}catch(e){}var n=(navigator.language||'zh-TW').toLowerCase();if(/^zh-(cn|sg|hans)/.test(n))return 'zh-Hans';if(/^(zh-(hk|mo|hant-hk|hant-mo)|yue)/.test(n))return 'yue';if(/^zh/.test(n))return 'zh-Hant';if(/^ja/.test(n))return 'ja';if(/^ko/.test(n))return 'ko';if(/^vi/.test(n))return 'vi';if(/^(fil|tl)/.test(n))return 'fil';return 'en';}
  document.addEventListener('toggle',function(e){var k=e.target.getAttribute&&e.target.getAttribute('data-b');if(k)T.opened[k]=e.target.open;},true);
  addEventListener('beforeprint',function(){document.querySelectorAll('.stp').forEach(function(d){d.open=true;});});
  function set(l,save){CUR=l;document.querySelectorAll('[data-i18n]').forEach(function(el){el.textContent=L(el.getAttribute('data-i18n'));});
    document.documentElement.lang=LANGS[l][1];var tt=document.body.getAttribute('data-title');if(tt)document.title=L(tt)+'|'+L('name');
    var cur=document.getElementById('langCurrent');if(cur)cur.textContent=LANGS[l][0];
    document.querySelectorAll('.lang-menu button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.lang===l?'true':'false');});
    if(save){try{localStorage.setItem('lang',l);}catch(e){}}
    if(window.calc)window.calc();}
  window.setLang=set;
  document.addEventListener('DOMContentLoaded',function(){
    var sw=document.getElementById('langSwitch');
    document.querySelectorAll('.lang-menu button').forEach(function(b){b.addEventListener('click',function(){set(b.dataset.lang,true);if(sw)sw.removeAttribute('open');});});
    document.addEventListener('click',function(e){if(sw&&!sw.contains(e.target))sw.removeAttribute('open');});
    set(pick(),false);
  });
})();
