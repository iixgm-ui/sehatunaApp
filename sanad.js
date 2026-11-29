/* Sanad assistant UI. Requires an authenticated Supabase user and deployed Edge Function. */
(function () {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `
  .sanad-launch{position:fixed;z-index:900;left:18px;bottom:calc(82px + env(safe-area-inset-bottom));border:0;border-radius:999px;padding:12px 17px;background:#70518F;color:#fff;font:700 14px inherit;box-shadow:0 6px 22px #39224a35;cursor:pointer}
  .sanad-panel{position:fixed;z-index:1000;left:14px;bottom:calc(140px + env(safe-area-inset-bottom));width:min(390px,calc(100vw - 28px));height:min(570px,calc(100dvh - 180px));display:none;flex-direction:column;background:#fff;border:1px solid #e7deed;border-radius:20px;box-shadow:0 16px 55px #24132d30;overflow:hidden;color:#29232f}
  .sanad-panel.open{display:flex}.sanad-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:#70518F;color:#fff}.sanad-head strong{font-size:16px}.sanad-head small{display:block;opacity:.85;margin-top:3px}.sanad-head button{background:transparent;border:0;color:white;font-size:22px;cursor:pointer}
  .sanad-notice{padding:9px 13px;background:#f7f3fa;color:#62566b;font-size:11px;line-height:1.6}
  .sanad-messages{flex:1;overflow:auto;padding:13px;display:flex;flex-direction:column;gap:10px;background:#fcfbfd}.sanad-msg{max-width:88%;padding:10px 12px;border-radius:14px;font-size:13px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}.sanad-msg.user{align-self:flex-start;background:#eee7f4}.sanad-msg.assistant{align-self:flex-end;background:#f2f5f2}.sanad-actions{display:flex;gap:8px;padding:0 12px 10px;flex-wrap:wrap}.sanad-actions button{border:1px solid #ded3e8;border-radius:12px;padding:8px 10px;background:#fff;color:#60457b;font-size:12px;cursor:pointer}.sanad-compose{display:flex;gap:7px;padding:10px;border-top:1px solid #eee7f2}.sanad-compose textarea{flex:1;resize:none;min-height:42px;max-height:100px;border:1px solid #ddd3e7;border-radius:12px;padding:10px;font:inherit;font-size:13px;outline-color:#8b6bae}.sanad-send{border:0;border-radius:12px;background:#70518F;color:white;padding:0 14px;font-weight:700}.sanad-status{font-size:11px;color:#7c7184;padding:0 13px 7px}.sanad-confirm{display:flex;gap:8px;padding:8px 12px}.sanad-confirm button{flex:1;border:0;border-radius:10px;padding:9px;background:#70518F;color:#fff}.sanad-confirm button:last-child{background:#eee;color:#44394d}
  @media(max-width:480px){.sanad-panel{left:8px;width:calc(100vw - 16px);bottom:calc(132px + env(safe-area-inset-bottom));height:min(570px,calc(100dvh - 160px))}.sanad-launch{left:12px}}
  `;
  document.head.appendChild(style);
  const launch = document.createElement('button');
  launch.className = 'sanad-launch'; launch.type = 'button'; launch.textContent = 'سند ✦'; launch.setAttribute('aria-label','فتح مساعد سند');
  const panel = document.createElement('section'); panel.className='sanad-panel'; panel.setAttribute('aria-label','محادثة سند'); panel.setAttribute('dir','rtl');
  panel.innerHTML = `
    <div class="sanad-head"><div><strong>سند</strong><small>مساعد صحتنا</small></div><button type="button" id="sanadClose" aria-label="إغلاق">×</button></div>
    <div class="sanad-notice">للتثقيف العام ومساعدة استخدام التطبيق فقط. لا يشخّص الحالات ولا يصف الأدوية أو يغيّر الجرعات. لا تكتبي بيانات حساسة غير لازمة.</div>
    <div class="sanad-messages" id="sanadMessages" aria-live="polite"><div class="sanad-msg assistant">هلا، أنا سند. أقدر أساعدك في فهم التطبيق ومعلومات صحية عامة، أو أفتح لك نموذج الموعد أو الدواء بعد تأكيدك.</div></div>
    <div class="sanad-actions"><button type="button" id="sanadClear">مسح المحادثة</button><button type="button" id="sanadSpeak" disabled>استمع للرد</button><button type="button" id="sanadMic">تحدث</button></div>
    <div class="sanad-status" id="sanadStatus">الكتابة متاحة دائمًا. الميكروفون يعمل فقط عند الضغط عليه.</div>
    <div class="sanad-compose"><textarea id="sanadInput" rows="1" maxlength="1200" placeholder="اكتب رسالتك إلى سند..."></textarea><button class="sanad-send" id="sanadSend" type="button">إرسال</button></div>`;
  document.body.append(launch,panel);
  const messagesEl=panel.querySelector('#sanadMessages'), input=panel.querySelector('#sanadInput'), status=panel.querySelector('#sanadStatus');
  let history=[], lastReply='', recognition=null, pendingAction=null;
  const addMessage=(text,role)=>{const el=document.createElement('div');el.className='sanad-msg '+role;el.textContent=text;messagesEl.appendChild(el);messagesEl.scrollTop=messagesEl.scrollHeight;return el;};
  const setStatus=t=>{status.textContent=t;};
  launch.addEventListener('click',()=>{panel.classList.toggle('open');if(panel.classList.contains('open'))input.focus();});
  panel.querySelector('#sanadClose').addEventListener('click',()=>panel.classList.remove('open'));
  panel.querySelector('#sanadClear').addEventListener('click',()=>{history=[];pendingAction=null;messagesEl.innerHTML='';addMessage('بدأنا محادثة جديدة. كيف أساعدك؟','assistant');lastReply='';panel.querySelector('#sanadSpeak').disabled=true;setStatus('تم مسح المحادثة من هذه الصفحة. لا تُحفظ المحادثات على الخادم.');});
  function classifyAction(text){
    const t=text.toLowerCase();
    if(/موعد جديد|أضيف موعد|اضيف موعد|احجز موعد|إنشاء موعد|اضافة موعد|إضافة موعد/.test(t))return 'appointment';
    if(/أضيف دواء|اضيف دواء|إضافة دواء|اضافة دواء|دواء جديد|سجل دواء|أسجل دواء/.test(t))return 'medication';
    if(/حضرت|تسجيل الحضور|تأكيد الحضور/.test(t))return 'attendance';
    if(/تأكيد الجرعة|أخذت الجرعة|اخذت الجرعة|تأجيل الجرعة/.test(t))return 'dose';
    return null;
  }
  function askActionConfirmation(kind){
    pendingAction=kind;
    const labels={appointment:'فتح نموذج إضافة موعد',medication:'فتح نموذج إضافة دواء',attendance:'الانتقال إلى صفحة المواعيد',dose:'الانتقال إلى صفحة الأدوية'};
    const wrap=document.createElement('div');wrap.className='sanad-confirm';
    const yes=document.createElement('button');yes.textContent='تأكيد';
    const no=document.createElement('button');no.textContent='إلغاء';
    yes.addEventListener('click',()=>{
      if(kind==='appointment' && typeof window.openModal==='function')window.openModal('apptModal');
      else if(kind==='medication' && typeof window.openModal==='function')window.openModal('medModal');
      else if(kind==='attendance' && typeof window.navigateToPage==='function')window.navigateToPage('appts');
      else if(kind==='dose' && typeof window.navigateToPage==='function')window.navigateToPage('meds');
      wrap.remove();pendingAction=null;addMessage('تم فتح القسم المطلوب. راجعي البيانات بنفسك وأكّدي الحفظ من النموذج.','assistant');
    });
    no.addEventListener('click',()=>{wrap.remove();pendingAction=null;addMessage('تمام، لم أنفّذ أي تغيير.','assistant');});
    wrap.append(yes,no);messagesEl.appendChild(wrap);messagesEl.scrollTop=messagesEl.scrollHeight;
    addMessage(`هل تريدين مني ${labels[kind]}؟ لن يتم حفظ أي شيء قبل مراجعتك وتأكيدك داخل التطبيق.`,'assistant');
  }
  async function send(){
    const text=input.value.trim();if(!text)return;
    if(!window.sehatnaSupabase || !window.sehatnaCloud?.isAuthenticated()){setStatus('سجّلي الدخول أولًا لاستخدام سند.');return;}
    input.value='';addMessage(text,'user');history.push({role:'user',content:text});history=history.slice(-10);
    setStatus('سند يكتب الآن...');panel.querySelector('#sanadSend').disabled=true;
    try{
      const {data,error}=await window.sehatnaSupabase.functions.invoke('sanad',{body:{messages:history}});
      if(error)throw error;
      const reply=String(data?.reply||'ما قدرت أجهز رد الآن. جربي مرة ثانية.');
      lastReply=reply;addMessage(reply,'assistant');history.push({role:'assistant',content:reply});history=history.slice(-10);
      panel.querySelector('#sanadSpeak').disabled=false;setStatus('الرد جاهز.');
      const action=classifyAction(text);if(action)askActionConfirmation(action);
    }catch(e){console.error('Sanad error',e);addMessage('تعذّر الاتصال بسند. تأكدي من نشر وظيفة sanad وإضافة مفتاح الخدمة في أسرار Supabase.','assistant');setStatus('تعذّر الاتصال بالخدمة.');}
    finally{panel.querySelector('#sanadSend').disabled=false;}
  }
  panel.querySelector('#sanadSend').addEventListener('click',send);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});
  panel.querySelector('#sanadSpeak').addEventListener('click',()=>{
    if(!lastReply||!('speechSynthesis'in window))return;
    window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(lastReply);u.lang='ar-SA';
    const voices=window.speechSynthesis.getVoices();const v=voices.find(x=>/^ar-SA/i.test(x.lang))||voices.find(x=>/^ar/i.test(x.lang));if(v)u.voice=v;
    window.speechSynthesis.speak(u);setStatus('يُقرأ الرد بالصوت العربي المتاح على جهازك. نوع الصوت يختلف حسب الجهاز.');
  });
  panel.querySelector('#sanadMic').addEventListener('click',()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){setStatus('الإملاء الصوتي غير مدعوم في هذا المتصفح. استخدمي الكتابة.');return;}
    if(recognition){recognition.stop();recognition=null;setStatus('تم إيقاف الميكروفون.');return;}
    recognition=new SR();recognition.lang='ar-SA';recognition.interimResults=false;recognition.maxAlternatives=1;
    recognition.onstart=()=>setStatus('الميكروفون يعمل الآن...');
    recognition.onresult=e=>{input.value=e.results[0][0].transcript;setStatus('تم تحويل الصوت إلى نص. راجعيه ثم اضغطي إرسال.');};
    recognition.onerror=()=>setStatus('لم ينجح التعرف على الصوت. يمكنك الكتابة بدلًا منه.');
    recognition.onend=()=>{recognition=null;};
    try{recognition.start();}catch(_){recognition=null;setStatus('تعذّر تشغيل الميكروفون.');}
  });
})();
