/* 聯絡何文正的資料,和「複製好再打開聊天」的做法。網站不收資料,客人自己按傳送才會送出。
   WHATSAPP:填國碼加號碼(例如 '886912345678'),全站就會出現 WhatsApp,按下去文字已經填好。空白就不顯示。
   LINE_OA:填官方帳號 ID(例如 '@abc1234'),按下去會直接打開聊天室,文字已經填好。空白時用個人 LINE:LINE 不讓網站幫忙貼上,所以先複製,再打開加好友的頁面。 */
var LINE_ID='cheng850319',LINE_OA='',WHATSAPP='886970850319',IG_URL='https://www.instagram.com/estate16888';
var LINE_ADD=LINE_OA?'https://line.me/R/ti/p/'+encodeURIComponent(LINE_OA):'https://line.me/ti/p/~'+LINE_ID;
function waUrl(t){return 'https://wa.me/'+WHATSAPP+(t?'?text='+encodeURIComponent(t):'');}
var SAY={
 'zh-TW':{tip:'按下去會先幫你複製好，再打開我的 LINE。進到跟我的聊天室，在打字的地方長按，選「貼上」，再傳送。',done:'複製好了。到我的 LINE，第一次先按「加入」，再進聊天室長按打字的地方，選「貼上」，傳送。',oa:'按下去會打開我的 LINE，文字已經幫你填好，按傳送就可以。',fail:'這個瀏覽器不能自動複製。請先長按上面的內容自己複製，再打開 LINE 貼給我。',open:'再開一次我的 LINE',ig:'複製好了。在 Instagram 按「發送訊息」，長按貼上，再傳送。'},
 'zh-CN':{tip:'按下去会先帮你复制好，再打开我的 LINE。进到跟我的聊天室，在打字的地方长按，选“粘贴”，再发送。',done:'复制好了。到我的 LINE，第一次先按“加入”，再进聊天室长按打字的地方，选“粘贴”，发送。',oa:'按下去会打开我的 LINE，文字已经帮你填好，按发送就可以。',fail:'这个浏览器不能自动复制。请先长按上面的内容自己复制，再打开 LINE 贴给我。',open:'再开一次我的 LINE',ig:'复制好了。在 Instagram 按“发消息”，长按粘贴，再发送。'},
 en:{tip:'This copies everything first, then opens my LINE. In our chat, press and hold the message box, choose Paste, and send.',done:'Copied. On my LINE page, tap Add if we are not connected yet. Then open the chat, press and hold the message box, choose Paste, and send.',oa:'This opens my LINE with the text already filled in. Just tap Send.',fail:'This browser cannot copy automatically. Please select and copy the text above, then paste it to me on LINE.',open:'Open my LINE again',ig:'Copied. On Instagram, tap Message, press and hold to paste, and send.'},
 ja:{tip:'押すと内容をコピーしてから、私の LINE を開きます。トーク画面の入力欄を長押しして「ペースト」を選び、送信してください。',done:'コピーしました。初めての方は「追加」を押し、トーク画面の入力欄を長押しして「ペースト」を選び、送信してください。',oa:'押すと、文章が入った状態で私の LINE が開きます。送信を押すだけです。',fail:'このブラウザでは自動でコピーできません。上の内容を選択してコピーし、LINE に貼り付けてください。',open:'もう一度 LINE を開く',ig:'コピーしました。Instagram で「メッセージ」を押し、長押しで貼り付けて送信してください。'},
 ko:{tip:'누르면 내용을 먼저 복사한 뒤 제 LINE을 엽니다. 대화방 입력창을 길게 눌러 붙여넣기를 고르고 전송해 주세요.',done:'복사했습니다. 처음이라면 추가를 누른 뒤, 대화방 입력창을 길게 눌러 붙여넣고 전송해 주세요.',oa:'누르면 글이 채워진 상태로 제 LINE이 열립니다. 전송만 누르세요.',fail:'이 브라우저에서는 자동 복사가 되지 않습니다. 위 내용을 선택해 복사한 뒤 LINE에 붙여 넣어 주세요.',open:'제 LINE 다시 열기',ig:'복사했습니다. Instagram에서 메시지를 누르고, 길게 눌러 붙여넣은 뒤 전송해 주세요.'},
 vi:{tip:'Bấm vào đây, nội dung được sao chép sẵn rồi LINE của tôi sẽ mở ra. Vào khung chat với tôi, nhấn giữ chỗ gõ chữ, chọn "Dán" rồi gửi.',done:'Đã sao chép. Trên trang LINE của tôi, lần đầu thì bấm "Thêm" trước, rồi vào khung chat, nhấn giữ chỗ gõ chữ, chọn "Dán" và gửi.',oa:'LINE của tôi sẽ mở ra với nội dung điền sẵn, bạn chỉ cần bấm gửi.',fail:'Trình duyệt này không tự sao chép được. Bạn nhấn giữ nội dung ở trên để tự sao chép, rồi mở LINE dán cho tôi.',open:'Mở lại LINE của tôi',ig:'Đã sao chép. Trên Instagram, bấm "Nhắn tin", nhấn giữ để dán rồi gửi.'},
 fil:{tip:'Kokopyahin muna nito ang laman, saka bubuksan ang LINE ko. Sa chat natin, pindutin nang matagal ang message box, piliin ang Paste, at i-send.',done:'Nakopya na. Sa LINE page ko, pindutin muna ang Add kung unang beses pa lang. Pagkatapos, buksan ang chat, pindutin nang matagal ang message box, piliin ang Paste, at i-send.',oa:'Bubuksan nito ang LINE ko na may nakasulat nang message. I-send na lang.',fail:'Hindi makakopya nang kusa ang browser na ito. Piliin at kopyahin ang text sa itaas, tapos i-paste sa LINE ko.',open:'Buksan ulit ang LINE ko',ig:'Nakopya na. Sa Instagram, pindutin ang Message, pindutin nang matagal para mag-paste, at i-send.'},
 'zh-HK':{tip:'撳落去會先幫你複製好，再打開我嘅 LINE。入到同我嘅聊天室，喺打字嘅位長按，揀「貼上」，再傳送。',done:'複製好喇。去到我嘅 LINE，第一次先撳「加入」，再入聊天室長按打字嘅位，揀「貼上」，傳送。',oa:'撳落去會打開我嘅 LINE，文字已經幫你填好，撳傳送就得。',fail:'呢個瀏覽器唔可以自動複製。請先長按上面嘅內容自己複製，再打開 LINE 貼畀我。',open:'再開一次我嘅 LINE',ig:'複製好喇。喺 Instagram 撳「發送訊息」，長按貼上，再傳送。'}
};
function say(k){return (SAY[document.documentElement.lang]||SAY['zh-TW'])[k];}
/* 先用舊的複製方式,LINE、IG 裡面的瀏覽器比較可靠;再用新的補一次。回傳有沒有複製成功 */
function copyNow(t){
  var ok=false,f=document.createElement('textarea'),back=document.activeElement;f.value=t;f.readOnly=true;f.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';
  (document.querySelector('dialog[open]')||document.body).appendChild(f);f.focus({preventScroll:true});f.setSelectionRange(0,t.length);
  try{ok=document.execCommand('copy');}catch(e){}
  f.remove();if(back&&back.focus)back.focus({preventScroll:true});
  try{if(navigator.clipboard)navigator.clipboard.writeText(t).catch(function(){});}catch(e){}
  return ok;
}
/* a:要按的連結;text():要傳的文字;box:放說明的地方,按之前寫怎麼傳,按之後寫接下來要做什麼 */
function lineBind(a,text,box){
  function tip(){if(!box.dataset.done)box.textContent=say(LINE_OA?'oa':'tip');}
  a.target='_blank';a.rel='noopener';a.href=LINE_ADD;box.hidden=false;tip();
  if(LINE_OA)a.addEventListener('pointerdown',function(){a.href='https://line.me/R/oaMessage/'+encodeURIComponent(LINE_OA)+'/?'+encodeURIComponent(text());});
  a.addEventListener('click',function(e){
    var ok=copyNow(text());box.dataset.done=1;
    if(!ok&&!LINE_OA)e.preventDefault();
    box.textContent=say(LINE_OA?'oa':ok?'done':'fail')+' ';
    var l=document.createElement('a');l.href=LINE_ADD;l.target='_blank';l.rel='noopener';l.textContent=say('open');box.appendChild(l);
  });
  new MutationObserver(tip).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
/* 簡訊:號碼和內容都先填好,客人按傳送就好,不用加好友。電腦多半不能傳,只在手機、平板出現 */
var SMS='+886970850319',SMS_T={'zh-TW':'傳簡訊給我','zh-CN':'发短信给我',en:'Text me',ja:'SMSで送る',ko:'문자 보내기',vi:'Gửi SMS',fil:'I-text ako','zh-HK':'傳短訊畀我'};
/* 簡訊照字數算錢:結果有好幾段時只留第一段,細項在最後那個連結裡,我打開就看得到 */
function smsUrl(t){
  var l=t.trim().split('\n'),end=l[l.length-1],h=l.reduce(function(o,x,i){return x.charAt(0)==='【'?o.concat(i):o;},[]);
  if(h.length>1&&/#.+=/.test(end))t=l.slice(0,h[1]).join('\n').trim()+'\n\n'+end;
  return 'sms:'+SMS+'?&body='+encodeURIComponent(t);
}
function smsBtn(box,text,cls){
  if(!matchMedia('(pointer:coarse)').matches)return;
  var a=document.createElement('a');a.className=cls||'btn';a.href='sms:'+SMS;
  function name(){a.textContent=SMS_T[document.documentElement.lang]||SMS_T['zh-TW'];}
  name();new MutationObserver(name).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  ['pointerdown','click'].forEach(function(v){a.addEventListener(v,function(){a.href=smsUrl(text());});});
  box.appendChild(a);
}
/* 簡訊和 WhatsApp 按鈕:按下去的那一刻才把文字帶進去 */
function waBtn(box,text){
  smsBtn(box,text);
  if(!WHATSAPP)return;
  var a=document.createElement('a');a.className='btn';a.textContent='WhatsApp';a.target='_blank';a.rel='noopener';a.href=waUrl('');
  ['pointerdown','click'].forEach(function(v){a.addEventListener(v,function(){a.href=waUrl(text());});});
  box.appendChild(a);
}
