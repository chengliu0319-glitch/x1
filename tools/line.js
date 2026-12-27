/* 把整理好的文字交給 LINE。網站不收資料,客人在 LINE 裡按傳送才會送出。
   LINE_OA 空白:用「分享」連結,客人自己選傳給誰(個人 LINE 沒有直接帶文字進聊天室的連結)。
   填上官方帳號 ID(例如 '@abc1234'):直接打開跟官方帳號的聊天室,文字已經填好。 */
var LINE_ID='cheng850319',LINE_OA='';
var LINE_ADD=LINE_OA?'https://line.me/R/ti/p/'+encodeURIComponent(LINE_OA):'https://line.me/ti/p/~'+LINE_ID;
function lineUrl(t){t=encodeURIComponent(t);return LINE_OA?'https://line.me/R/oaMessage/'+encodeURIComponent(LINE_OA)+'/?'+t:'https://line.me/R/share?text='+t;}
/* a:要按的連結;text():要傳的文字;box:按完之後顯示說明的地方;say(k):phone、pc、pcfail、add 四句說明 */
function lineBind(a,text,box,say){
  var phone=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
  a.target='_blank';a.rel='noopener';a.href=LINE_ADD;
  if(phone)a.addEventListener('pointerdown',function(){a.href=lineUrl(text());});
  a.addEventListener('click',function(e){
    var t=text();
    function show(k){box.textContent=say(k)+' ';var l=document.createElement('a');l.href=LINE_ADD;l.target='_blank';l.rel='noopener';l.textContent=say('add');box.appendChild(l);box.hidden=false;}
    var copied;try{copied=navigator.clipboard.writeText(t);}catch(x){copied=Promise.reject(x);}
    if(phone){a.href=lineUrl(t);copied.catch(function(){});show('phone');return;}
    /* 電腦版 LINE 不支援這種連結,改成複製 */
    e.preventDefault();copied.then(function(){show('pc');},function(){show('pcfail');});
  });
}
