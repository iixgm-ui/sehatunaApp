/* Sanad assistant UI. Requires an authenticated Supabase user and deployed Edge Function. */
(function () {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `
  :root{--sanad-green:#1ABC89;--sanad-deep:#128765;--sanad-soft:#E9F8F2;--sanad-ink:#24352f}
  .sanad-launch{position:fixed;z-index:900;left:18px;bottom:calc(82px + env(safe-area-inset-bottom));border:0;border-radius:999px;padding:10px 16px 10px 11px;background:var(--sanad-green);color:#fff;font:700 14px inherit;box-shadow:0 7px 24px #0c795432;cursor:pointer;display:flex;align-items:center;gap:9px}
  .sanad-launch img{width:30px;height:30px;border-radius:50%;background:#fff;object-fit:cover;padding:2px}
  .sanad-panel{position:fixed;z-index:1000;left:14px;bottom:calc(140px + env(safe-area-inset-bottom));width:min(400px,calc(100vw - 28px));height:min(590px,calc(100dvh - 180px));display:none;flex-direction:column;background:#fff;border:1px solid #d8eee5;border-radius:24px;box-shadow:0 18px 55px #173f3030;overflow:hidden;color:var(--sanad-ink)}
  .sanad-panel.open{display:flex}.sanad-head{display:flex;align-items:center;gap:11px;padding:15px 16px;background:linear-gradient(135deg,var(--sanad-green),var(--sanad-deep));color:#fff}.sanad-avatar{width:43px;height:43px;border-radius:50%;object-fit:cover;background:#fff;padding:3px;flex:none}.sanad-head strong{font-size:16px}.sanad-head small{display:block;opacity:.9;margin-top:3px;font-size:11px}.sanad-head button{margin-right:auto;background:#ffffff20;border:0;border-radius:10px;color:white;font-size:22px;width:34px;height:34px;cursor:pointer}
  .sanad-notice{padding:8px 12px;background:#f1faf6;color:#537165;font-size:10.5px;line-height:1.6;border-bottom:1px solid #e5f2eb}
  .sanad-messages{flex:1;overflow:auto;padding:13px;display:flex;flex-direction:column;gap:10px;background:#fbfdfc}.sanad-msg{max-width:88%;padding:11px 13px;border-radius:16px;font-size:13px;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere}.sanad-msg.user{align-self:flex-start;background:#e5f6ef;color:#235443;border-bottom-right-radius:5px}.sanad-msg.assistant{align-self:flex-end;background:#f2f5f3;color:#283b32;border-bottom-left-radius:5px}
  .sanad-quick{display:flex;gap:7px;padding:0 12px 9px;flex-wrap:wrap}.sanad-quick button,.sanad-actions button{border:1px solid #cce8dc;border-radius:999px;padding:7px 10px;background:#fff;color:#167653;font-size:11px;cursor:pointer}
  .sanad-actions{display:flex;gap:7px;padding:0 12px 9px;flex-wrap:wrap}.sanad-actions button{border-radius:10px}
  .sanad-compose{display:flex;gap:7px;padding:10px;border-top:1px solid #e8f1ec;background:#fff}.sanad-compose textarea{flex:1;resize:none;min-height:42px;max-height:100px;border:1px solid #d6e8df;border-radius:13px;padding:10px;font:inherit;font-size:13px;outline-color:var(--sanad-green);background:#fbfdfc}.sanad-send{border:0;border-radius:12px;background:var(--sanad-green);color:white;padding:0 14px;font-weight:700;min-width:58px}.sanad-send:disabled{opacity:.55}.sanad-status{font-size:10.5px;color:#7c9187;padding:0 13px 7px}.sanad-confirm{display:flex;gap:8px;padding:8px 12px}.sanad-confirm button{flex:1;border:0;border-radius:11px;padding:9px;background:var(--sanad-green);color:#fff}.sanad-confirm button:last-child{background:#eef2ef;color:#44554c}
  @media(max-width:480px){.sanad-panel{left:8px;width:calc(100vw - 16px);bottom:calc(132px + env(safe-area-inset-bottom));height:min(590px,calc(100dvh - 160px));border-radius:21px}.sanad-launch{left:12px}}
  `;
  document.head.appendChild(style);
  const avatarSrc = new URL('sanad-avatar.png', document.baseURI).href;
  const launch = document.createElement('button');
  launch.className = 'sanad-launch'; launch.type = 'button'; launch.innerHTML = `<img src="${avatarSrc}" alt=""><span>سند</span>`; launch.setAttribute('aria-label','فتح مساعد سند');
  const panel = document.createElement('section'); panel.className='sanad-panel'; panel.setAttribute('aria-label','محادثة سند'); panel.setAttribute('dir','rtl');
  panel.innerHTML = `
    <div class="sanad-head"><img class="sanad-avatar" src="${avatarSrc}" alt="شعار صحتنا"><div><strong>سند</strong><small>مساعد صحتنا · موجود لمساعدتك</small></div><button type="button" id="sanadClose" aria-label="إغلاق">×</button></div>
    <div class="sanad-notice">معلومات عامة ومساعدة في التطبيق فقط. لا يشخّص ولا يصف أو يغيّر العلاج. تجنّب مشاركة بيانات حساسة.</div>
    <div class="sanad-messages" id="sanadMessages" aria-live="polite"><div class="sanad-msg assistant">هلا، أنا سند 🌿\nوش تحتاج؟ أقدر أساعدك بمواعيدك وأدويتك أو أي شيء في تطبيق صحتنا.</div></div>
    <div class="sanad-quick" id="sanadQuick"><button type="button">مواعيدي اليوم</button><button type="button">أدويتي</button><button type="button">أضف موعد</button></div>
    <div class="sanad-actions"><button type="button" id="sanadSpeak" disabled>🔊 الصوت</button><button type="button" id="sanadMic">🎙️ إملاء صوتي</button></div>
    <div class="sanad-status" id="sanadStatus">الكتابة متاحة دائمًا · الميكروفون يعمل عند الضغط فقط</div>
    <div class="sanad-compose"><textarea id="sanadInput" rows="1" maxlength="1200" placeholder="اكتب لسند..."></textarea><button class="sanad-send" id="sanadSend" type="button">إرسال</button></div>`;
  document.body.append(launch,panel);
  const messagesEl=panel.querySelector('#sanadMessages'), input=panel.querySelector('#sanadInput'), status=panel.querySelector('#sanadStatus');
  let history=[], lastReply='', recognition=null, pendingAction=null;
  const addMessage=(text,role)=>{const el=document.createElement('div');el.className='sanad-msg '+role;el.textContent=text;messagesEl.appendChild(el);messagesEl.scrollTop=messagesEl.scrollHeight;return el;};
  const setStatus=t=>{status.textContent=t;};
  function resetConversation(){
    history=[];pendingAction=null;lastReply='';
    messagesEl.innerHTML='';
    addMessage('هلا، أنا سند 🌿\\nوش تحتاج؟ أقدر أساعدك بمواعيدك وأدويتك أو أي شيء في تطبيق صحتنا.','assistant');
    panel.querySelector('#sanadSpeak').disabled=true;
    input.value='';
    setStatus('اكتب لي وش تحتاج.');
  }
  function closePanel(){panel.classList.remove('open');resetConversation();}
  launch.addEventListener('click',()=>{if(panel.classList.contains('open'))closePanel();else{panel.classList.add('open');input.focus();}});
  panel.querySelector('#sanadClose').addEventListener('click',closePanel);
  const OWNER_NAMES={me:'سارة (أنا)',father:'الوالد (عبدالله)',bro:'أحمد (الأخ)',mother:'نورة (الوالدة)',daughter:'ليلى (الابنة)'};
  const readStore=(key)=>{try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[]}catch(_){return []}};
  const fmtDate=(value)=>{if(!value)return 'بدون تاريخ';try{return new Date(value+'T00:00:00').toLocaleDateString('ar-SA',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}catch(_){return value}};
  function answerLocalData(text){
    const t=text.trim();
    if(/(?:وش|ما|ايش|أيش|اعرض|عرض|اذكر|قولي).*(?:مواعيد|موعد)|(?:مواعيدي|موعدي)(?: اليوم| بكرة| غدا| هذا الأسبوع)?/i.test(t)){
      const appts=readStore('sehatna_user_appts_v1');
      const now=new Date();const today=now.toISOString().slice(0,10);
      const dayFilter=/اليوم/.test(t)?today:/بكرة|غد/.test(t)?new Date(now.getTime()+86400000).toISOString().slice(0,10):null;
      const list=appts.filter(a=>!dayFilter||a.date===dayFilter).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.time||'').localeCompare(b.time||''));
      if(!list.length){addMessage(dayFilter?'ما لقيت موعد مسجّل بهذا التاريخ في مواعيدك المضافة.':'ما لقيت مواعيد محفوظة في قائمة المواعيد المضافة.','assistant');return true;}
      addMessage(list.slice(0,12).map(a=>'• '+(a.clinic||'عيادة غير محددة')+' — '+(a.hospital||'مستشفى غير محدد')+'\n'+fmtDate(a.date)+'، '+(a.time||'بدون وقت')+'\nلـ '+(a.ownerLabel||OWNER_NAMES[a.owner]||'غير محدد')).join('\n\n'),'assistant');return true;
    }
    if(/(?:وش|ما|ايش|أيش|اعرض|عرض|اذكر|قولي).*(?:أدوية|ادوية|دواء)|(?:أدويتي|ادويتي|الأدوية|الادوية)/i.test(t)){
      const meds=readStore('sehatna_user_meds_v1');
      if(!meds.length){addMessage('ما لقيت أدوية محفوظة في قائمة الأدوية المضافة.','assistant');return true;}
      addMessage(meds.slice(0,15).map(m=>'• '+(m.name||'دواء')+' — '+(m.dose||'الجرعة غير مسجلة')+'\n'+(m.frequencyLabel||m.frequency||'التكرار غير مسجل')+(m.owner?'، لـ '+(OWNER_NAMES[m.owner]||m.owner):'')).join('\n\n'),'assistant');return true;
    }
    return false;
  }
  function openModalByTrigger(id){
    const btn=[...document.querySelectorAll('button[onclick]')].find(b=>b.getAttribute('onclick')===`openModal('${id}')`);
    if(btn){btn.click();return true;}
    const modal=document.getElementById(id);if(modal){modal.classList.add('open');return true;}return false;
  }
  function toEnglishDigits(v){return String(v||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));}
  function parseDate(text){
    const t=toEnglishDigits(text);const now=new Date();
    if(/اليوم/.test(t))return now;
    if(/بكرة|غد(?:ا|اً)?/.test(t)){const d=new Date(now);d.setDate(d.getDate()+1);return d;}
    const weekdays={'الأحد':0,'الاحد':0,'الاثنين':1,'الثلاثاء':2,'الأربعاء':3,'الاربعاء':3,'الخميس':4,'الجمعة':5,'السبت':6};
    for(const [name,w] of Object.entries(weekdays)){if(t.includes(name)){const d=new Date(now);let delta=(w-d.getDay()+7)%7;if(delta===0)delta=7;d.setDate(d.getDate()+delta);return d;}}
    const m=t.match(/(\\d{1,2})[\\/\\-](\\d{1,2})(?:[\\/\\-](\\d{4}))?/);
    if(m){const d=new Date(Number(m[3]||now.getFullYear()),Number(m[2])-1,Number(m[1]));if(!isNaN(d))return d;}
    return null;
  }
  function parseTime(text){
    const t=toEnglishDigits(text);const m=t.match(/(?:الساعة\\s*)?(\\d{1,2})(?::(\\d{2}))?\\s*(صباح(?:اً)?|ص|مساء(?:ً)?|م|ظهر(?:اً)?|عصر|ليل)?/);
    if(!m||!/(الساعة|صباح|ص|مساء|م|ظهر|عصر|ليل|:\\d{2})/.test(t))return '';
    let h=Number(m[1]),min=m[2]||'00',p=m[3]||'';
    if(/مساء|م|عصر|ليل/.test(p)&&h<12)h+=12;if(/صباح|ص/.test(p)&&h===12)h=0;
    if(h>23)return '';return String(h).padStart(2,'0')+':'+min;
  }
  function fillAppointment(text){
    openModalByTrigger('apptModal');
    const t=toEnglishDigits(text);
    const set=(id,v)=>{const e=document.getElementById(id);if(e&&v){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}};
    const clinic=t.match(/(?:عيادة|قسم)\\s*([^،.]+?)(?=\\s*(?:يوم|بكرة|غد|اليوم|الساعة|وقت)|[،.]|$)/);
    const hospital=t.match(/(?:بمستشفى|مستشفى)\\s*([^،.]+?)(?=\\s*(?:يوم|بكرة|غد|اليوم|الساعة|عيادة|قسم)|[،.]|$)/);
    if(clinic)set('apptClinic',clinic[1].trim());if(hospital)set('apptHospital',hospital[1].trim());
    const date=parseDate(t);if(date)set('apptDate',date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0'));
    const time=parseTime(t);if(time)set('apptTime',time);
    addMessage('فتحت نموذج الموعد وعبّيت المعلومات اللي فهمتها من طلبك. راجعها، وعدّل أي شيء ناقص أو غير صحيح، ثم احفظ بنفسك.','assistant');
  }
  function handleLocalAction(text){
    if(answerLocalData(text))return true;
    if(/(?:أضف|اضيف|إضافة|اضافة|احجز|حجز|سجل|تسجيل).{0,24}(?:موعد)|(?:موعد).{0,16}(?:جديد|بكرة|غد|اليوم|الأربعاء|الاربعاء|الخميس|الثلاثاء|الاثنين|السبت|الأحد|الجمعة)|(?:افتح|فتح).{0,12}نموذج.{0,12}موعد/i.test(text)){fillAppointment(text);return true;}
    if(/(?:أضف|اضيف|إضافة|اضافة|سجل|تسجيل).{0,20}دواء|دواء.{0,12}(?:جديد|أضف|اضيف)/i.test(text)){
      openModalByTrigger('medModal');addMessage('فتحت نموذج إضافة الدواء. اكتبي بيانات الدواء كما هي في الوصفة أو تعليمات الطبيب، وراجعيها قبل الحفظ.','assistant');return true;
    }
    return false;
  }
  async function send(){
    const text=input.value.trim();if(!text)return;\n    if(handleLocalAction(text)){input.value='';addMessage(text,'user');return;}
    if(!window.sehatnaSupabase){setStatus('تعذّر تحميل اتصال Supabase. حدّثي الصفحة.');return;}
    const sendBtn=panel.querySelector('#sanadSend');
    if(sendBtn.disabled)return;
    input.value='';addMessage(text,'user');history.push({role:'user',content:text});history=history.slice(-10);
    setStatus('سند يكتب الآن...');panel.querySelector('#sanadSend').disabled=true;
    try{
      const {data,error}=await window.sehatnaSupabase.functions.invoke('sanad',{body:{messages:history}});
      if(error)throw error;
      const reply=String(data?.reply||'ما قدرت أجهز رد الآن. جربي مرة ثانية.');
      lastReply=reply;addMessage(reply,'assistant');history.push({role:'assistant',content:reply});history=history.slice(-10);
      panel.querySelector('#sanadSpeak').disabled=false;setStatus('الرد جاهز.');
      const action=classifyAction(text);if(action)askActionConfirmation(action);
    }catch(e){console.error('Sanad error',e);addMessage('تعذّر الاتصال بسند. تأكدي من تفعيل Anonymous Sign-ins ونشر وظيفة sanad وضبط GEMINI_API_KEY.','assistant');setStatus('تعذّر الاتصال بالخدمة.');}
    finally{panel.querySelector('#sanadSend').disabled=false;}
  }
  panel.querySelector('#sanadSend').addEventListener('click',send);
  panel.querySelectorAll('#sanadQuick button').forEach(btn=>btn.addEventListener('click',()=>{input.value=btn.textContent;send();}));

  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});
  panel.querySelector('#sanadSpeak').addEventListener('click',()=>{
    if(!lastReply||!('speechSynthesis'in window))return;
    window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(lastReply);u.lang='ar-SA';u.rate=0.94;u.pitch=1.02;
    const voices=window.speechSynthesis.getVoices();const v=voices.find(x=>/^ar-SA/i.test(x.lang)&&/female|woman|zira|noura|hoda/i.test(x.name))||voices.find(x=>/^ar-SA/i.test(x.lang))||voices.find(x=>/^ar/i.test(x.lang));if(v)u.voice=v;
    window.speechSynthesis.speak(u);setStatus('يُقرأ الرد بالصوت العربي المتاح على جهازك.');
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
