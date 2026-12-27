/* 「慢慢看」的路線(read/index.html)。路線和步驟直接寫在那一頁的 HTML,這裡只負責打勾、記住看到哪裡。
   點進某一步時,把那條路線存進客人自己的瀏覽器,more.js 會在那一頁最下面接「下一步」。 */
(function(){
var done={},cur=null;
try{done=JSON.parse(localStorage.getItem('rt-done')||'{}');cur=JSON.parse(localStorage.getItem('rt')||'null');}catch(e){}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function draw(){
  document.querySelectorAll('.rt').forEach(function(r){
    var as=[].slice.call(r.querySelectorAll('li a')),n=0;
    as.forEach(function(a){var ok=!!done[a.pathname];a.parentNode.classList.toggle('ok',ok);if(ok)n++;});
    r.querySelector('.rt-n').textContent=n===0?as.length+' 步':n===as.length?'看完了':'看過 '+n+'／'+as.length;
  });
  var r=cur&&document.getElementById(cur.id),next=null;
  if(r){var st=[].slice.call(r.querySelectorAll('li a')),last=-1;st.forEach(function(a,i){if(done[a.pathname])last=i;});
    function left(a){return !done[a.pathname];}next=st.slice(last+1).filter(left)[0]||st.filter(left)[0];}
  var box=document.getElementById('goOn');box.hidden=!next;
  if(next){var l=box.querySelector('a');l.textContent=next.querySelector('b').textContent;l.href=next.href;l.onclick=function(){go(r,next);};}
}
function go(r,a){
  done[a.pathname]=1;save('rt-done',done);
  cur={id:r.id,name:r.querySelector('.rt-t b').textContent,steps:[].map.call(r.querySelectorAll('li a'),function(x){return [x.pathname,x.querySelector('b').textContent,x.querySelector('span').textContent];})};
  save('rt',cur);
}
document.querySelectorAll('.rt li a').forEach(function(a){a.addEventListener('click',function(){go(a.closest('.rt'),a);});});
var want=location.hash.slice(1)||(cur&&cur.id),open=want&&document.getElementById(want);
if(open&&open.classList.contains('rt'))document.querySelectorAll('.rt').forEach(function(r){r.open=r===open;});
draw();
addEventListener('pageshow',function(e){if(e.persisted){try{done=JSON.parse(localStorage.getItem('rt-done')||'{}');cur=JSON.parse(localStorage.getItem('rt')||'null');}catch(x){}draw();}});
})();
