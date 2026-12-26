/* 共用:數字讀取與格式(輸入用萬元,內部用元) */
var T={
  v:function(id){var e=document.getElementById(id);if(!e)return 0;var n=parseFloat(e.value);return isFinite(n)?n:0;},
  w:function(id){return T.v(id)*10000;},
  c:function(id){var e=document.getElementById(id);return !!(e&&e.checked);},
  s:function(id){var e=document.getElementById(id);return e?e.value:'';},
  money:function(n){n=Math.round(n);var s=Math.abs(n).toLocaleString('zh-TW');var r=(n<0?'−':'')+s+' 元';if(Math.abs(n)>=10000){r+='<span class="sub">約 '+(n<0?'−':'')+(Math.abs(n)/10000).toLocaleString('zh-TW',{maximumFractionDigits:1})+' 萬</span>';}return r;},
  wan:function(n){return (n/10000).toLocaleString('zh-TW',{maximumFractionDigits:1})+' 萬';},
  months:function(a,b){if(!a||!b)return null;var x=a.split('-'),y=b.split('-');return (y[0]-x[0])*12+(y[1]-x[1]);},
  /* 土地增值稅(財政部稅務入口網速算表) a=漲價總數額 b=前次移轉現值×物價指數 */
  lvit:function(a,b,years,self){
    if(a<=0)return {tax:0,tier:'沒有漲價,不用繳'};
    if(self)return {tax:a*0.10,tier:'自用住宅用地 10%'};
    var r=b>0?a/b:99,k=years>40?3:years>30?2:years>20?1:0;
    var t2=[[.30,.10],[.28,.08],[.27,.07],[.26,.06]][k],t3=[[.40,.30],[.36,.24],[.34,.21],[.32,.18]][k];
    if(r<1)return {tax:a*0.20,tier:'一般稅率 第 1 級(20%)'};
    if(r<2)return {tax:a*t2[0]-b*t2[1],tier:'一般稅率 第 2 級'};
    return {tax:a*t3[0]-b*t3[1],tier:'一般稅率 第 3 級'};
  },
  /* 房地合一稅 2.0 個人稅率 */
  hrate:function(years,resident){if(!resident)return years<=2?.45:.35;return years<=2?.45:years<=5?.35:years<=10?.20:.15;},
  /* 遺產稅、贈與稅級距(114 年 1 月 1 日起) */
  estateTax:function(net){if(net<=0)return 0;if(net<=56210000)return net*.10;if(net<=112420000)return net*.15-2810500;return net*.20-8431500;},
  giftTax:function(net){if(net<=0)return 0;if(net<=28110000)return net*.10;if(net<=56210000)return net*.15-1405500;return net*.20-4216000;},
  row:function(label,amt,sub){return '<tr><td>'+label+(sub?'<span class="sub">'+sub+'</span>':'')+'</td><td>'+T.money(amt)+'</td></tr>';},
  bind:function(fn){document.querySelectorAll('input,select').forEach(function(e){e.addEventListener('input',fn);e.addEventListener('change',fn);});fn();}
};
