/* 稅費試算工具:語言、格式與計算(2026-12-26) */
var LANGS={'zh-Hant':['繁體中文','zh-TW'],'en':['English','en'],'zh-Hans':['简体中文','zh-CN'],'ja':['日本語','ja'],'ko':['한국어','ko']};
var CUR='zh-Hant';
function L(k){var a=arguments,t=STR[CUR]||{},s=t[k]||STR['zh-Hant'][k]||k;return s.replace(/\{(\d)\}/g,function(m,i){return a[+i+1];});}
function nf(n,d){return Number(n).toLocaleString('en-US',{maximumFractionDigits:d||0});}
var T={
  v:function(id){var e=document.getElementById(id);if(!e)return 0;var n=parseFloat(e.value);return isFinite(n)?n:0;},
  w:function(id){return T.v(id)*10000;},
  c:function(id){var e=document.getElementById(id);return !!(e&&e.checked);},
  s:function(id){var e=document.getElementById(id);return e?e.value:'';},
  short:function(n){var neg=n<0?'−':'';n=Math.abs(n);if(CUR==='en')return neg+nf(n/1e6,2);return neg+nf(n/10000,1);},
  money:function(n){n=Math.round(n);var neg=n<0?'−':'',a=Math.abs(n);var r=neg+L('m_yuan',nf(a));if(a>=10000)r+='<span class="sub">'+neg+L('m_about',T.short(a))+'</span>';return r;},
  wan:function(n){if(n<0)return '−'+T.wan(-n);var s=T.short(n);if(CUR==='en')return 'NT$'+s+'M';if(CUR==='ja')return s+'万元';if(CUR==='ko')return s+'만';return s+(CUR==='zh-Hans'?' 万':' 萬');},
  months:function(a,b){if(!a||!b)return null;var x=a.split('-'),y=b.split('-');return (y[0]-x[0])*12+(y[1]-x[1]);},
  lvit:function(a,b,years,self){
    if(a<=0)return {tax:0,tier:L('lv_none')};
    if(self)return {tax:a*0.10,tier:L('lv_self')};
    var r=b>0?a/b:99,k=years>40?3:years>30?2:years>20?1:0;
    var t2=[[.30,.10],[.28,.08],[.27,.07],[.26,.06]][k],t3=[[.40,.30],[.36,.24],[.34,.21],[.32,.18]][k];
    if(r<1)return {tax:a*0.20,tier:L('lv_t1')};
    if(r<2)return {tax:a*t2[0]-b*t2[1],tier:L('lv_t2')};
    return {tax:a*t3[0]-b*t3[1],tier:L('lv_t3')};
  },
  hrate:function(years,resident){if(!resident)return years<=2?.45:.35;return years<=2?.45:years<=5?.35:years<=10?.20:.15;},
  estateTax:function(net){if(net<=0)return 0;if(net<=56210000)return net*.10;if(net<=112420000)return net*.15-2810500;return net*.20-8431500;},
  giftTax:function(net){if(net<=0)return 0;if(net<=28110000)return net*.10;if(net<=56210000)return net*.15-1405500;return net*.20-4216000;},
  row:function(label,amt,sub){return '<tr><td>'+label+(sub?'<span class="sub">'+sub+'</span>':'')+'</td><td>'+T.money(amt)+'</td></tr>';},
  bind:function(fn){window.calc=fn;document.querySelectorAll('input,select').forEach(function(e){e.addEventListener('input',fn);e.addEventListener('change',fn);});fn();}
};
(function(){
  function pick(){var q=new URLSearchParams(location.search).get('lang');if(q&&LANGS[q])return q;try{var s=localStorage.getItem('lang');if(s&&LANGS[s])return s;}catch(e){}var n=(navigator.language||'zh-TW').toLowerCase();if(/^zh-(cn|sg|hans)/.test(n))return 'zh-Hans';if(/^zh/.test(n))return 'zh-Hant';if(/^ja/.test(n))return 'ja';if(/^ko/.test(n))return 'ko';return 'en';}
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
