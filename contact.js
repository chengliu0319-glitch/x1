/* 按 LINE、電話、Instagram 時,先到 need.html 問大概的需求;那一頁也能直接聯絡。需求頁只有中文,其他語言照舊直接聯絡。 */
(function(){
  var me=document.currentScript.src,P=location.pathname,page=P.split('/').pop().replace('.html','');
  var TOPIC={sell:'sell',value:'sell',rebuy:'sell',buy:'buy',compare:'buy',transfer:'fam',inherit:'fam',gift:'fam',selfinherit:'fam',estate:'fam',land:'land',reserve:'land',factory:'land',farmhouse:'land'};
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||a.closest('.lnmsg')||!/^zh/.test(document.documentElement.lang))return;
    var h=a.getAttribute('href'),via=/^tel:/.test(h)?'tel':/line\.me\/ti\/p/.test(h)?'line':/instagram\.com\/estate16888/.test(h)?'ig':'';
    if(!via)return;
    e.preventDefault();
    var q='?via='+via;if(/\/(global|news)\//.test(P)&&!/^(index|compare|tax|faq|guide|)$/.test(page))q+='&c='+page;else if(TOPIC[page])q+='&t='+TOPIC[page];
    try{sessionStorage.setItem('need:from',document.title.split(/[|｜]/)[0].trim());}catch(x){}
    location.href=new URL('need.html'+q,me).href;
  });
})();
/* 每頁最下面的「有空再慢慢看」。從這裡載入,因為要放的頁面都有這支程式 */
(function(){var s=document.createElement('script');s.src=new URL('read/more.js?v=1',document.currentScript.src).href;document.body.appendChild(s);})();
