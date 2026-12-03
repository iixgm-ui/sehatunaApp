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
  .sanad-msg.sanad-card-list{width:100%;max-width:100%;padding:10px;background:transparent;display:flex;flex-direction:column;gap:9px}
  .sanad-list-heading{font-weight:800;color:#176b4d;font-size:13px;padding:2px 3px 5px}
  .sanad-appt-card{background:#fff;border:1px solid #d9eee4;border-right:4px solid #17ad80;border-radius:13px;padding:10px 11px;box-shadow:0 2px 5px rgba(15,95,65,.05)}
  .sanad-appt-date{display:inline-block;background:#e8f7f0;color:#16805b;border-radius:7px;padding:3px 7px;font-size:10.5px;font-weight:700;margin-bottom:5px}
  .sanad-appt-name{font-size:13px;font-weight:800;color:#263b32;margin-bottom:4px}
  .sanad-appt-details{font-size:11.5px;color:#63776d;line-height:1.65}
  .sanad-quick{display:flex;gap:7px;padding:0 12px 9px;flex-wrap:wrap}.sanad-quick button,.sanad-actions button{border:1px solid #cce8dc;border-radius:999px;padding:7px 10px;background:#fff;color:#167653;font-size:11px;cursor:pointer}
  .sanad-actions{display:none}.sanad-voice{border:1px solid #cce8dc;border-radius:14px;background:#f3fbf7;color:#167653;width:48px;min-width:48px;height:44px;display:grid;place-items:center;cursor:pointer;transition:background .2s,border-color .2s,transform .2s}.sanad-voice svg{width:23px;height:23px;display:block}.sanad-voice.active{background:#16a879;border-color:#128765;color:#fff;box-shadow:0 0 0 3px #18a87922;animation:sanadPulse 1.6s infinite}.sanad-voice:disabled{opacity:.5}@keyframes sanadPulse{0%,100%{box-shadow:0 0 0 0 #18a87944}50%{box-shadow:0 0 0 6px #18a87900}}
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
    <div class="sanad-quick" id="sanadQuick"><button type="button">مواعيدي</button><button type="button">أدويتي</button><button type="button">إضافة موعد</button></div>
    <div class="sanad-status" id="sanadStatus">الكتابة متاحة دائمًا · الميكروفون يعمل عند الضغط فقط</div>
    <div class="sanad-compose"><textarea id="sanadInput" rows="1" maxlength="1200" placeholder="اكتب لسند..."></textarea><button class="sanad-voice" id="sanadVoice" type="button" aria-label="تشغيل المحادثة الصوتية" title="تشغيل المحادثة الصوتية"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2.8" width="6" height="12" rx="3"></rect><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6"></path><path d="M2 9v6M22 9v6" opacity=".65"></path></svg></button><button class="sanad-send" id="sanadSend" type="button">إرسال</button></div>`;
  document.body.append(launch,panel);
  const messagesEl=panel.querySelector('#sanadMessages'), input=panel.querySelector('#sanadInput'), status=panel.querySelector('#sanadStatus');
  let history=[], lastReply='', recognition=null, voiceMode=false, isSpeaking=false, isProcessing=false, currentAudio=null, currentSpeech=null, pendingAction=null, pendingActionText='', lastLocalIntent=null, lastApptPeriod='all', lastApptOwner=null, lastMedOwner='me';
  const addMessage=(text,role)=>{
    const el=document.createElement('div');el.className='sanad-msg '+role;
    if(typeof text==='string'&&(text.startsWith('[[SANAD_APPT_CARDS]]')||text.startsWith('[[SANAD_MED_CARDS]]'))){
      try{
        const isMed=text.startsWith('[[SANAD_MED_CARDS]]');
        const marker=isMed?'[[SANAD_MED_CARDS]]':'[[SANAD_APPT_CARDS]]';
        const items=JSON.parse(text.slice(marker.length));
        el.classList.add('sanad-card-list');
        const heading=document.createElement('div');heading.className='sanad-list-heading';heading.textContent=items.heading||(isMed?'أدويتك':'مواعيدك');el.appendChild(heading);
        (items.items||[]).forEach(a=>{
          const card=document.createElement('article');card.className='sanad-appt-card';
          if(isMed){
            const name=document.createElement('div');name.className='sanad-appt-name';name.textContent=a.name||'دواء';card.appendChild(name);
            const details=document.createElement('div');details.className='sanad-appt-details';
            const bits=[a.dose,a.type,a.frequencyLabel,...(a.times||[])].filter(Boolean);
            details.textContent=bits.join(' • ')||'لا توجد تفاصيل إضافية';card.appendChild(details);
          }else{
            const date=document.createElement('div');date.className='sanad-appt-date';date.textContent=a.dateLabel||'موعد';card.appendChild(date);
            const name=document.createElement('div');name.className='sanad-appt-name';name.textContent=a.clinic||'موعد طبي';card.appendChild(name);
            const details=document.createElement('div');details.className='sanad-appt-details';
            const bits=[a.time,a.hospital,a.doctor,a.ownerLabel].filter(Boolean);details.textContent=bits.join(' • ')||'التفاصيل غير مكتملة';card.appendChild(details);
          }
          el.appendChild(card);
        });
      }catch{el.textContent=String(text);}
    }else el.textContent=text;
    messagesEl.appendChild(el);messagesEl.scrollTop=messagesEl.scrollHeight;
    if(role==='assistant'&&voiceMode&&!String(text).startsWith('[[SANAD_')) speakText(String(text));
    return el;
  };
  const setStatus=t=>{status.textContent=t;};
  function resetConversation(){
    history=[];pendingAction=null;lastReply='';lastLocalIntent=null;lastApptPeriod='all';lastApptOwner=null;lastMedOwner='me';
    messagesEl.innerHTML='';
    addMessage('هلا، أنا سند 🌿\\nوش تحتاج؟ أقدر أساعدك بمواعيدك وأدويتك أو أي شيء في تطبيق صحتنا.','assistant');
    input.value='';
    setStatus('اكتب لي وش تحتاج.');
  }
  function closePanel(){stopVoiceMode();panel.classList.remove('open');resetConversation();}
  launch.addEventListener('click',()=>{if(panel.classList.contains('open'))closePanel();else{panel.classList.add('open');input.focus();voiceMode=true;panel.querySelector('#sanadVoice').classList.add('active');setStatus('جاري تجهيز الميكروفون والصوت...');const mic=navigator.mediaDevices?.getUserMedia?navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{stream.getTracks().forEach(track=>track.stop());return true;}).catch(()=>false):Promise.resolve(false);speakText('مرحبًا، هنا صحتنا. أنا سند، وش تحتاج؟');mic.then(ok=>{if(!ok&&voiceMode)setStatus('اسمحي باستخدام الميكروفون من المتصفح، أو استخدمي الكتابة.');});}});
  panel.querySelector('#sanadClose').addEventListener('click',closePanel);
  function classifyAction(text){
    const t=text.toLowerCase();
    if(/(?:احذف|حذف|الغاء|إلغاء|شيل|امسح).*(?:موعد|الحجز)|(?:موعد|الحجز).*(?:احذف|حذف|الغاء|إلغاء|شيل|امسح)/.test(t))return 'deleteAppointment';
    if(/(?:احذف|حذف|شيل|امسح).*(?:دواء|علاج)|(?:دواء|علاج).*(?:احذف|حذف|شيل|امسح)/.test(t))return 'deleteMedication';
    if(/موعد جديد|أضف موعد|أضيف موعد|اضيف موعد|احجز موعد|إنشاء موعد|اضافة موعد|إضافة موعد/.test(t))return 'appointment';
    if(/أضف دواء|أضيف دواء|اضيف دواء|إضافة دواء|اضافة دواء|دواء جديد|سجل دواء|أسجل دواء|ضيف دواء|سجل لي علاج/.test(t))return 'medication';
    if(/(?:أضف|إضافة|رفع|سجل).*(?:ملف|تقرير|تحليل|أشعة|وصفة)|(?:ملف|تقرير|تحليل|أشعة|وصفة).*(?:جديد|أضف|إضافة)/.test(t))return 'file';
    if(/أضف مريض|إضافة مريض|مريض جديد|أضيف فرد|إضافة فرد|أضف شخص/.test(t))return 'patient';
    if(/الإعدادات|تعديل بياناتي|تغيير بيانات الحساب/.test(t))return 'settings';
    if(/دعوة مساند|إضافة مساند|أضيف مساند|مساند جديد/.test(t))return 'supporter';
        if(/حضرت|تسجيل الحضور|تأكيد الحضور/.test(t))return 'attendance';
    if(/تأكيد الجرعة|أخذت الجرعة|اخذت الجرعة|تأجيل الجرعة/.test(t))return 'dose';
    return null;
  }
  function fillAppointmentFromText(text){
    const t=text||'';
    const clinicMatch=t.match(/(?:عيادة|قسم)\s+([^،.]+?)(?=\s+(?:يوم|بتاريخ|الساعة|في مستشفى|بمستشفى|على الساعة)|[،.]|$)/);
    const hospitalMatch=t.match(/(?:في\s+|ب\s+|بمستشفى\s*)?(المستشفى|مستشفى|مجمع|مركز)\s*([^،.]+?)(?=\s+(?:يوم|بتاريخ|الساعة|عيادة|قسم|على الساعة)|[،.]|$)/);
    const clinic=document.getElementById('apptClinic'),hospital=document.getElementById('apptHospital'),date=document.getElementById('apptDate'),time=document.getElementById('apptTime'),owner=document.getElementById('apptOwner');
    if(clinicMatch&&clinic)clinic.value=clinicMatch[1].trim();
    if(hospitalMatch&&hospital)hospital.value=((hospitalMatch[1]||'')+' '+hospitalMatch[2]).trim();
    const who=t.match(/(?:ل|حق|موعد\s+)?\s*(عبدالله|ابوي|أبوي|الوالد|والدي|بابا|أمي|امي|الوالدة|والدتي|نورة|أخوي|اخوي|أحمد|احمد|الأخ|أختي|اختي|أخت|بنتي|ليلى|الابنة|سارة|أنا)/);
    if(who&&owner){const map={'عبدالله':'father','ابوي':'father','أبوي':'father','الوالد':'father','والدي':'father','بابا':'father','أمي':'mother','امي':'mother','الوالدة':'mother','والدتي':'mother','نورة':'mother','أخوي':'bro','اخوي':'bro','أحمد':'bro','احمد':'bro','الأخ':'bro','أختي':'sister','اختي':'sister','أخت':'sister','بنتي':'daughter','ليلى':'daughter','الابنة':'daughter','سارة':'me','أنا':'me'};if(map[who[1]])owner.value=map[who[1]];}
    const weekdays={'الأحد':0,'الاحد':0,'الاثنين':1,'الثلاثاء':2,'الأربعاء':3,'الاربعاء':3,'الخميس':4,'الجمعة':5,'السبت':6};
    const wm=t.match(/(?:يوم\s+)?(الأحد|الاحد|الاثنين|الثلاثاء|الأربعاء|الاربعاء|الخميس|الجمعة|السبت)/);
    const base=new Date();let d=new Date(base.getFullYear(),base.getMonth(),base.getDate());
    if(/بعد بكرة|بعد غد/.test(t))d.setDate(d.getDate()+2);
    else if(/بكرة|غدا|غداً/.test(t))d.setDate(d.getDate()+1);
    else if(wm){let n=(weekdays[wm[1]]-d.getDay()+7)%7;if(n===0)n=7;d.setDate(d.getDate()+n);}
    const explicit=t.match(/(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/);
    if(explicit){let yy=explicit[3]?Number(explicit[3]):d.getFullYear();if(yy<100)yy+=2000;d=new Date(yy,Number(explicit[2])-1,Number(explicit[1]));}
    if((wm||/بكرة|غدا|غداً|بعد بكرة|بعد غد/.test(t)||explicit)&&date)date.value=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const tm=t.match(/(?:الساعة|على الساعة|وقت)\s*(\d{1,2})(?::(\d{2}))?\s*(صباح(?:اً|ا)?|الصباح|مساء(?:اً|ا)?|المساء|ظهر|الظهر)?|(\d{1,2})\s*(صباح(?:اً|ا)?|الصباح|مساء(?:اً|ا)?|المساء|ظهر|الظهر)|(\d{1,2}):(\d{2})/);
    if(tm&&time){let hh=Number(tm[1]||tm[4]||tm[6]),mm=tm[2]||tm[7]||'00',period=tm[3]||tm[5]||'';if(/مساء|المساء|ظهر|الظهر/.test(period)&&hh<12)hh+=12;if(/صباح|الصباح/.test(period)&&hh===12)hh=0;time.value=String(hh).padStart(2,'0')+':'+mm;}
    return {clinic:clinic?.value||'',hospital:hospital?.value||'',date:date?.value||'',time:time?.value||''};
  }
  function fillMedicationFromText(text){
    const t=text||'', name=document.getElementById('medName'), dose=document.getElementById('medDose'), owner=document.getElementById('medOwner');
    const nm=t.match(/(?:دواء|علاج)\s+([^،.]+?)(?=\s+(?:جرعة|بتركيز|ل|حق)|[،.]|$)/);
    const ds=t.match(/(?:جرعة|بتركيز)\s*([^،.]+?)(?=،|$)/);
    if(nm&&name)name.value=nm[1].trim();if(ds&&dose)dose.value=ds[1].trim();
    const who=t.match(/(?:ل|حق)?\s*(عبدالله|ابوي|أبوي|الوالد|والدي|بابا|أمي|امي|الوالدة|والدتي|نورة|أخوي|اخوي|أحمد|احمد|الأخ|أختي|اختي|بنتي|ليلى|الابنة|سارة|أنا)/);
    if(who&&owner){const map={'عبدالله':'father','ابوي':'father','أبوي':'father','الوالد':'father','والدي':'father','بابا':'father','أمي':'mother','امي':'mother','الوالدة':'mother','والدتي':'mother','نورة':'mother','أخوي':'bro','اخوي':'bro','أحمد':'bro','احمد':'bro','الأخ':'bro','أختي':'sister','اختي':'sister','بنتي':'daughter','ليلى':'daughter','الابنة':'daughter','سارة':'me','أنا':'me'};if(map[who[1]])owner.value=map[who[1]];}
  }
  function fillFileFromText(text){
    const t=text||'',title=document.getElementById('fileTitle'),type=document.getElementById('fileType'),date=document.getElementById('fileDate');
    const tm=t.match(/(?:عنوان|اسم الملف|ملف بعنوان)\s+([^،.]+?)(?=،| بتاريخ| نوع|$)/);
    if(tm&&title)title.value=tm[1].trim();
    const kind=t.match(/(تقرير طبي|وصفة طبية|تحليل دم|أشعة|أخرى)/);if(kind&&type)type.value=kind[1];
    const d=t.match(/(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/);
    if(d&&date){let y=d[3]?Number(d[3]):new Date().getFullYear();if(y<100)y+=2000;date.value=y+'-'+String(d[2]).padStart(2,'0')+'-'+String(d[1]).padStart(2,'0');}
  }
  function fillPatientFromText(text){
    const t=text||'',name=document.getElementById('newPatientName'),relation=document.getElementById('newPatientRelation');
    const nm=t.match(/(?:اسمه|اسمها|اسمه\/ا|باسم)\s+([^،.]+?)(?=،|$)/);
    if(nm&&name)name.value=nm[1].trim();
    const rel=t.match(/(?:أضف|إضافة|سجل)\s*(?:مريض|فرد|شخص)\s*(?:جديد\s*)?(?:من عائلتي\s*)?(?:وهو|وهي|صلة القرابة)?\s*(الأب|الوالد|الأم|الوالدة|أخ|أخت|ابن|ابنة|جد|جدة)/);
    if(rel&&relation){const map={'الأب':'father','الوالد':'father','الأم':'mother','الوالدة':'mother','أخ':'bro','أخت':'sister','ابن':'son','ابنة':'daughter','جد':'grandfather','جدة':'grandmother'};relation.value=map[rel[1]]||'';}
  }
  function askActionConfirmation(kind, sourceText){
    pendingAction=kind;pendingActionText=sourceText||'';
    const labels={appointment:'فتح نموذج إضافة موعد',medication:'فتح نموذج إضافة دواء',deleteAppointment:'حذف الموعد المحدد',deleteMedication:'الانتقال إلى الأدوية لاختيار الدواء وحذفه',file:'فتح نموذج إضافة ملف طبي',patient:'فتح نموذج إضافة مريض',settings:'فتح الإعدادات',supporter:'فتح نموذج دعوة مساند',attendance:'الانتقال إلى صفحة المواعيد',dose:'الانتقال إلى صفحة الأدوية'};
    const wrap=document.createElement('div');wrap.className='sanad-confirm';
    const yes=document.createElement('button');yes.textContent='تأكيد';
    const no=document.createElement('button');no.textContent='إلغاء';
    yes.addEventListener('click',()=>{
      let opened=false;
      if(kind==='appointment' && typeof window.openModal==='function'){['apptHospital','apptClinic','apptDoctor','apptDate','apptTime','apptEscortName'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});const own=document.getElementById('apptOwner');if(own)own.value='me';const escort=document.getElementById('apptEscortNeeded');if(escort)escort.value='no';window.openModal('apptModal');const parsed=fillAppointmentFromText(pendingActionText);opened=true;addMessage('عبّيت الحقول اللي ذكرتيها فقط'+(parsed.clinic?' (العيادة: '+parsed.clinic+')':'')+(parsed.date?' (التاريخ: '+fmtDate(parsed.date)+')':'')+(parsed.time?' (الوقت: '+parsed.time+')':'')+'. راجعي كل التفاصيل، ولا تحفظين إلا بعد ما تتأكدين إنها صحيحة.','assistant');}
      else if(kind==='medication' && typeof window.openModal==='function'){['medName','medDose','medInstructions','medDuration'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});[['medType','حبوب'],['medMethod','عن طريق الفم'],['medFrequency','1'],['medFirstDoseTime','08:00'],['medOwner','me']].forEach(([id,val])=>{const el=document.getElementById(id);if(el)el.value=val;});window.openModal('medModal');fillMedicationFromText(pendingActionText);opened=true;addMessage('عبّيت فقط المعلومات اللي ذكرتيها. راجعي الاسم والجرعة وباقي التفاصيل قبل الحفظ، ولا أستنتج تعليمات دوائية من عندي.','assistant');}
      else if(kind==='deleteAppointment'){
        const result=typeof window.sanadDeleteAppointment==='function'?window.sanadDeleteAppointment(pendingActionText):{ok:false,reason:'تعذّر الوصول إلى قائمة المواعيد'};
        if(result.ok){opened=true;addMessage('حددت الموعد المطابق. راجعي نافذة التأكيد؛ لن يُحذف إلا بعد موافقتك.','assistant');}
        else {if(typeof window.navigateToPage==='function')window.navigateToPage('appts');opened=true;addMessage(result.reason||'افتحي المواعيد واختاري الموعد المطلوب حذفه من خياراته.','assistant');}
      }
      else if(kind==='deleteMedication'){
        if(typeof window.navigateToPage==='function')window.navigateToPage('meds');
        opened=true;addMessage('افتحي قائمة الأدوية واختاري الدواء المطلوب، ثم «حذف» وأكدي العملية. ما حذفت أي دواء لأن الاسم يحتاج تحديدًا.','assistant');
      }
      else if(kind==='file' && typeof window.openModal==='function'){['fileTitle'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});const dt=document.getElementById('fileDate');if(dt)dt.value='';window.openModal('fileModal');fillFileFromText(pendingActionText);opened=true;addMessage('عبّيت تفاصيل الملف اللي ذكرتيها. لازم تختارين الملف بنفسك قبل الحفظ.','assistant');}
      else if(kind==='settings' && typeof window.openModal==='function'){window.openModal('settingsModal');opened=true;}
      else if(kind==='supporter' && typeof window.openModal==='function'){window.openModal('inviteModal');opened=true;}
      else if(kind==='patient' && typeof window.openModal==='function'){['newPatientName','newPatientDob','newPatientId','newPatientPhone','newPatientConditions'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});const rel=document.getElementById('newPatientRelation');if(rel)rel.value='';window.openModal('addPatientModal');fillPatientFromText(pendingActionText);opened=true;addMessage('عبّيت البيانات اللي ذكرتيها فقط. راجعيها وأكملي الناقص قبل الحفظ.','assistant');}
      else if(kind==='attendance' && typeof window.navigateToPage==='function'){window.navigateToPage('appts');opened=true;}
      else if(kind==='dose' && typeof window.navigateToPage==='function'){window.navigateToPage('meds');opened=true;}
      wrap.remove();pendingAction=null;
      if(!opened)addMessage('ما قدرت أفتح القسم بسبب مشكلة بالواجهة. جربي من أزرار التطبيق مباشرة.','assistant');
    });
    no.addEventListener('click',()=>{wrap.remove();pendingAction=null;addMessage('تمام، لم أنفّذ أي تغيير.','assistant');});
    wrap.append(yes,no);messagesEl.appendChild(wrap);messagesEl.scrollTop=messagesEl.scrollHeight;
    addMessage(`هل تريدين مني ${labels[kind]}؟ لن يتم حفظ أي شيء قبل مراجعتك وتأكيدك داخل التطبيق.`,'assistant');
  }
  function readLocal(key){try{return JSON.parse(localStorage.getItem(key)||'[]')}catch(_){return []}}
  function fmtDate(d){return d?new Date(d+'T00:00:00').toLocaleDateString('ar-SA',{weekday:'long',year:'numeric',month:'long',day:'numeric'}):'غير محدد'}
  function localAnswer(text){
    const raw=String(text||'');
    const norm=s=>String(s||'').toLowerCase().replace(/[ًٌٍَُِّْـ]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/[؟?!.،,:;]/g,' ').replace(/\s+/g,' ').trim();
    const t=norm(raw).replace(/\u0640/g,'');
    // Convert common Arabic-Indic digits before matching stored ISO dates.
    const westernDigits=t.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
    const appts=readLocal('sehatna_user_appts_v1')||[], meds=readLocal('sehatna_user_meds_v1')||[], reports=readLocal('sehatna_user_reports_v1')||[], prefs=readLocal('sehatna_user_prefs_v1')||{};
    const now=new Date(), today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
    const months={'يناير':1,'فبراير':2,'مارس':3,'ابريل':4,'أبريل':4,'مايو':5,'يونيو':6,'يونيه':6,'يوليو':7,'يوليه':7,'اغسطس':8,'أغسطس':8,'سبتمبر':9,'اكتوبر':10,'أكتوبر':10,'نوفمبر':11,'ديسمبر':12};
    function dateISO(v){if(!v)return '';let s=norm(v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)),m=s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');m=s.match(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');m=s.match(/(\d{1,2})\s+([\u0600-\u06FF]+)\s+(\d{4})/);if(m&&months[m[2]])return m[3]+'-'+String(months[m[2]]).padStart(2,'0')+'-'+m[1].padStart(2,'0');if(s.includes('اليوم'))return today;if(/غدا/.test(s)){let d=new Date(now);d.setDate(d.getDate()+1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}return '';}
    function dateLabel(iso){if(!iso)return '';const [y,m,d]=iso.split('-').map(Number);return new Intl.DateTimeFormat('ar-SA',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(y,m-1,d));}
    const dom=[...document.querySelectorAll('.item-card[data-appt-id]')].map(c=>({id:c.dataset.apptId,clinic:c.querySelector('.card-title')?.textContent.trim()||'',doctor:c.querySelector('.card-sub')?.textContent.trim()||'',time:c.querySelector('.time-pill')?.textContent.trim()||'',date:dateISO(c.querySelector('.date-pill')?.textContent||''),ownerLabel:c.querySelector('.person-tag')?.textContent.trim()||''}));
    const seen=new Set(), combined=[...appts,...dom];
    const list=combined.map(x=>({...x,date:dateISO(x.date||x.dateText),clinic:String(x.clinic||x.title||'').trim(),time:String(x.time||'').trim(),ownerLabel:String(x.ownerLabel||x.ownerName||'').trim()})).filter(x=>{const key=[x.date,x.clinic,norm(x.time),norm(x.ownerLabel)].join('|');if(seen.has(key))return false;seen.add(key);return x.date&&x.clinic&&x.time&&!/^(موعد|عيادة|غير محدد)$/i.test(x.clinic);});
    const people={father:['عبدالله','الوالد','ابوي','ابي','والدي','بابا'],bro:['احمد','الأخ','اخوي','اخي'],mother:['نورة','الوالدة','امي','والدتي','ماما'],daughter:['ليلى','الابنة','بنتي','ابنتي'],me:['سارة','انا','نفسي','لي انا']};
    // Learn displayed family names from the user's own saved appointment records.
    for(const record of appts){
      const label=String(record.ownerLabel||record.ownerName||record.patientName||'').trim();
      const owner=String(record.owner||record.patientId||'').trim();
      if(label){
        const normalized=norm(label);
        if(!Object.values(people).some(aliases=>aliases.some(a=>norm(a)===normalized)))people[owner||('person_'+normalized)]=[label];
      }
    }
    let ownerFilter=null;for(const [key,terms] of Object.entries(people)){if(terms.some(term=>t.includes(norm(term)))){ownerFilter=key;break;}}
    // Check medication intent before appointments: "متى آخذ الدواء؟" is not an appointment query.
    // Medication cards are part of the page's initial HTML as well as local/cloud storage.
    // Read the visible medication grid so Sanad sees demo/legacy cards that have no storage ID.
    const medOwnerKeys={ 'person-saraa':'me','person-father':'father','person-bro':'bro','person-mother':'mother','person-daughter':'daughter' };
    const domMeds=[...document.querySelectorAll('#medsGrid > .item-card')].map(card=>{
      const ownerClass=[...card.classList].find(cls=>medOwnerKeys[cls]);
      const sub=card.querySelector('.card-sub')?.textContent.trim()||'';
      const parts=sub.split(/\\s*[•·]\\s*/);
      return {
        id:card.dataset.medId||'',
        name:card.querySelector('.card-title')?.textContent.trim()||'',
        type:parts[0]||'',
        dose:parts.slice(1).join(' • ')||'',
        frequencyLabel:card.querySelector('.card-meta strong')?.textContent.trim()||'',
        times:[...card.querySelectorAll('.time-pill')].map(el=>el.textContent.trim()).filter(Boolean),
        owner:medOwnerKeys[ownerClass]||'',
        ownerLabel:card.querySelector('.person-tag')?.textContent.trim()||'',
        instructions:''
      };
    }).filter(m=>m.name);
    const medMap=new Map();
    [...meds,...domMeds].forEach(m=>{
      const key=m.id?'id:'+m.id:'name:'+norm(m.name)+'|'+(m.owner||norm(m.ownerLabel));
      medMap.set(key,{...(medMap.get(key)||{}),...m});
    });
    const allMeds=[...medMap.values()];
    const medQuery=/(ادويه|ادويتي|دواءاتي|الدواء|الادويه|دواء|حبوب|علاجي|علاجاتي|جرعه|جرعات|متى اخذ)/.test(t)||(lastLocalIntent==='medications'&&t.length<45);
    if(medQuery){
      const explicitSelf=/(ادويتي|دواءاتي|علاجي|علاجاتي|لي انا|انا)/.test(t);
      if(ownerFilter)lastMedOwner=ownerFilter;
      else if(explicitSelf||/^(وش|ايش|ابي|ابغى|اعرض|ورني)?\\s*(ادويتي|ادويه|الادويه|الدواء)/.test(t))lastMedOwner='me';
      else if(lastLocalIntent!=='medications')lastMedOwner='me';
      const effectiveMedOwner=ownerFilter||lastMedOwner||'me';
      lastLocalIntent='medications';
      const valid=allMeds.filter(m=>m&&m.name&&(m.owner===effectiveMedOwner||norm(m.ownerLabel).includes(norm(people[effectiveMedOwner]?.[0]||''))));
      if(!valid.length)return 'ما لقيت أدوية مسجلة لـ '+(people[effectiveMedOwner]?.[0]||'الشخص المحدد')+'.';
      return '[[SANAD_MED_CARDS]]'+JSON.stringify({heading:effectiveMedOwner==='me'?'أدويتك المسجلة': 'أدوية '+(people[effectiveMedOwner]?.[0]||'الشخص المحدد'),items:valid.map(m=>({name:m.name,dose:m.dose||'',type:m.type||'',frequencyLabel:m.frequencyLabel||m.frequency||'',times:m.times||[]}))});
    }
    const isApptQuery=/(موعد|مواعيد|جدول|حجز|عياده|appointment)/.test(t);
    // Treat only clearly referential wording as a continuation; do not inherit context for every short message.
    const followup=lastLocalIntent==='appointments'&&(
      /^(طيب|تمام|بس|لا اقصد|اقصد|يعني|له|لها|حقه|حقها|عندها|عنده|وال|و|هذي|هذا|هال|الاسبوع|اليوم|بكره|غدا|بعد بكرة|بعد غد|الخميس|الاربعاء|الاثنين|الثلاثاء|السبت|الاحد|الجمعة)/.test(t) ||
      /(لا اقصد|قصدي|بدل|غير|تصحيح|نفس|كمان|ايضا|بعدها|التالي|القادم|الماضي|الماضية)/.test(t)
    );
    const todayQ=(isApptQuery||followup)&&/اليوم/.test(t);
    const weekQ=(isApptQuery||followup)&&/(هذا الاسبوع|هالاسبوع|الاسبوع|اسبوع)/.test(t);
    const pastQ=(isApptQuery||followup)&&/(الماضي|الماضية|السابق|السابقة|قبل|القديمة)/.test(t);
    const allQ=isApptQuery||followup;
    if(allQ){
      lastLocalIntent='appointments';
      if(todayQ)lastApptPeriod='today';else if(weekQ)lastApptPeriod='week';else if(pastQ)lastApptPeriod='past';else if(isApptQuery&&!ownerFilter)lastApptPeriod='all';
      if(ownerFilter)lastApptOwner=ownerFilter;else if(/^(كلهم|الجميع|كل افراد|العائلة|الاسرة)/.test(t))lastApptOwner=null;
      const effectivePeriod=todayQ?'today':weekQ?'week':pastQ?'past':lastApptPeriod;
      const effectiveOwner=ownerFilter||lastApptOwner;
      let arr=list.filter(x=>effectivePeriod==='past'?x.date<today:x.date>=today);
      if(effectiveOwner)arr=arr.filter(x=>{const owner=norm(x.owner||'');const label=norm(x.ownerLabel||'');const aliases=people[effectiveOwner].map(norm);return owner===effectiveOwner||aliases.some(a=>label.includes(a))||({'father':['father'],'bro':['bro'],'mother':['mother'],'daughter':['daughter'],'me':['me']}[effectiveOwner]||[]).some(a=>owner.includes(a));});
      if(effectivePeriod==='today')arr=arr.filter(x=>x.date===today);
      if(effectivePeriod==='week'){const end=new Date(now);end.setDate(end.getDate()+7);arr=arr.filter(x=>{const d=new Date(x.date+'T00:00:00');return d>=new Date(today+'T00:00:00')&&d<=end;});}
      if(effectivePeriod==='past')arr=arr.filter(x=>x.date<today);
      const weekdayNames=['الاحد','الاثنين','الثلاثاء','الاربعاء','الخميس','الجمعة','السبت'];
      const requestedWeekday=weekdayNames.find(day=>t.includes(day));
      if(followup&&requestedWeekday){const dayIndex=weekdayNames.indexOf(requestedWeekday);arr=arr.filter(x=>new Date(x.date+'T00:00:00').getDay()===dayIndex);}
      arr.sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));
      if(!arr.length){const who=effectiveOwner?people[effectiveOwner][0]:'';const period=todayQ?'اليوم':weekQ?'هذا الأسبوع':pastQ||effectivePeriod==='past'?'الماضية':'القادمة';return who?'ما لقيت مواعيد مكتملة البيانات لـ '+who+' '+period+'.':'ما لقيت مواعيد مكتملة البيانات '+period+'.';}
      return '[[SANAD_APPT_CARDS]]'+JSON.stringify({heading:effectivePeriod==='today'?'مواعيد اليوم':effectivePeriod==='week'?'مواعيد هذا الأسبوع':effectivePeriod==='past'?'مواعيدك السابقة':effectiveOwner?'مواعيد '+people[effectiveOwner][0]:'مواعيدك القادمة',items:arr.map(x=>({...x,dateLabel:dateLabel(x.date)}))});
    }
    if(/(ملف|تقارير|تحاليل|اشعه|وصفات|الملفات الطبيه)/.test(t)){const valid=reports.filter(r=>r&&(r.title||r.type||r.date));return valid.length?'الملفات الطبية المسجلة:\n'+valid.map(r=>'• '+(r.title||'ملف')+' — '+(r.type||r.sub||'نوع غير محدد')+'، '+fmtDate(r.date)).join('\n'):'ما لقيت ملفات طبية مسجلة.';}
    if(/(بياناتي|معلومات حسابي|اسمي)/.test(t))return prefs.name?'اسمك المسجل: '+prefs.name:'ما لقيت بيانات اسم محفوظة.';
    return null;
  }
  async function invokeSanad(body){
    const client=window.sehatnaSupabase;
    const cfg=window.SEHATUNA_SUPABASE_CONFIG||{};
    if(!client||!cfg.url||!cfg.publishableKey)throw new Error('تعذّر تحميل إعدادات الاتصال الآمن. حدّثي الصفحة.');
    const {data:sessionData,error:sessionError}=await client.auth.getSession();
    if(sessionError)throw new Error('تعذّر قراءة جلسة الدخول. سجّلي الدخول مجددًا.');
    const accessToken=sessionData?.session?.access_token;
    if(!accessToken)throw new Error('لا توجد جلسة دخول فعّالة في صحتنا. سجّلي الدخول من شاشة الحساب.');
    const response=await fetch(cfg.url.replace(/\/$/,'')+'/functions/v1/sanad',{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'apikey':cfg.publishableKey,
        'Authorization':'Bearer '+accessToken
      },
      body:JSON.stringify(body)
    });
    const data=await response.json().catch(()=>({error:'استجابة غير مفهومة من خدمة سند.'}));
    if(!response.ok)throw new Error(data.error||data.message||('تعذّر الاتصال بسند (HTTP '+response.status+').'));
    return {data,error:null};
  }

  async function send(){
    const text=input.value.trim();if(!text)return;
    const sendBtn=panel.querySelector('#sanadSend');if(sendBtn.disabled)return;
    input.value='';addMessage(text,'user');
    // Explicit action intents must win over local read-only queries.
    const action=classifyAction(text);
    if(action){askActionConfirmation(action,text);setStatus('بانتظار تأكيدك.');return;}
    const local=localAnswer(text);
    if(local){history.push({role:'user',content:text},{role:'assistant',content:local});history=history.slice(-10);addMessage(local,'assistant');setStatus('تمت قراءة بيانات التطبيق.');return;}
    if(!window.sehatnaSupabase){setStatus('تعذّر تحميل اتصال Supabase. حدّثي الصفحة.');return;}
    history.push({role:'user',content:text});history=history.slice(-10);setStatus('سند يكتب الآن...');sendBtn.disabled=true;isProcessing=true;
    try{
      const {data,error}=await invokeSanad({messages:history});
      if(error)throw error;
      const reply=String(data?.reply||'ما قدرت أجهز رد الآن. جربي مرة ثانية.');
      lastReply=reply;addMessage(reply,'assistant');history.push({role:'assistant',content:reply});history=history.slice(-10);
      setStatus('الرد جاهز.');
    }catch(e){console.error('Sanad error',e);const message=e?.message||'تعذّر الاتصال بالخدمة.';addMessage(message,'assistant');setStatus(message);}
    finally{sendBtn.disabled=false;isProcessing=false;if(voiceMode&&!isSpeaking&&!recognition)startRecognition();}
  }
  panel.querySelector('#sanadSend').addEventListener('click',send);
  panel.querySelectorAll('#sanadQuick button').forEach(btn=>btn.addEventListener('click',()=>{input.value=btn.textContent;send();}));

  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});

  function speakWithBrowserFallback(text){
    return new Promise((resolve)=>{
      if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){resolve(false);return;}
      try{
        window.speechSynthesis.cancel();
        const utterance=new SpeechSynthesisUtterance(text);
        utterance.lang='ar-SA';utterance.rate=0.96;utterance.pitch=1;
        currentSpeech=utterance;
        utterance.onend=()=>{currentSpeech=null;isSpeaking=false;setStatus(voiceMode?'أنا أسمعك... تكلّم الآن.':'انتهى الرد الصوتي.');if(voiceMode)startRecognition();resolve(true);};
        utterance.onerror=()=>{currentSpeech=null;isSpeaking=false;if(voiceMode)startRecognition();resolve(false);};
        window.speechSynthesis.speak(utterance);
      }catch(_){isSpeaking=false;resolve(false);}
    });
  }
  async function speakText(text){
    const spoken=String(text||'').replace(/\[\[SANAD_[A-Z_]+\]\][\s\S]*/,'').trim().slice(0,1900);
    if(!spoken)return;
    if(recognition){try{recognition.onend=null;recognition.stop();}catch(_){}recognition=null;}
    isSpeaking=true;setStatus('سند يتحدث...');
    try{
      const {data}=await invokeSanad({action:'speak',text:spoken});
      if(!data?.audioBase64)throw new Error('No audio returned');
      const binary=atob(data.audioBase64),bytes=new Uint8Array(binary.length);
      for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
      const url=URL.createObjectURL(new Blob([bytes],{type:data.mimeType||'audio/wav'}));
      currentAudio=new Audio(url);
      currentAudio.onended=()=>{URL.revokeObjectURL(url);currentAudio=null;isSpeaking=false;if(voiceMode)startRecognition();else setStatus('انتهى الرد الصوتي.');};
      currentAudio.onerror=()=>{URL.revokeObjectURL(url);currentAudio=null;isSpeaking=false;setStatus('تعذّر تشغيل صوت همسة؛ أجرب الصوت المتاح في المتصفح.');speakWithBrowserFallback(spoken);};
      await currentAudio.play();
    }catch(err){
      console.error('Sanad voice error',err);
      setStatus('صوت همسة غير متاح الآن؛ أجرب الصوت المتاح في المتصفح.');
      isSpeaking=true;
      const ok=await speakWithBrowserFallback(spoken);
      if(!ok){isSpeaking=false;setStatus('تعذّر تشغيل الصوت. استخدمي زر الميكروفون للمحاولة مجددًا.');if(voiceMode)startRecognition();}
    }
  }
  function startRecognition(){
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!voiceMode||isSpeaking||recognition||!panel.classList.contains('open'))return;
    if(!SR){voiceMode=false;panel.querySelector('#sanadVoice').classList.remove('active');setStatus('التعرف الصوتي غير مدعوم في هذا المتصفح.');return;}
    const rec=new SR();recognition=rec;rec.lang='ar-SA';rec.interimResults=false;rec.maxAlternatives=1;rec.continuous=false;
    rec.onstart=()=>setStatus('أنا أسمعك... تكلّم الآن.');
    rec.onresult=ev=>{
      const transcript=ev.results?.[0]?.[0]?.transcript?.trim();
      if(transcript){input.value=transcript;setStatus('وصل كلامك لسند...');send();}
    };
    rec.onerror=ev=>{if(ev.error!=='no-speech'&&ev.error!=='aborted')setStatus('ما التقطت كلامك بوضوح. حاول مرة ثانية.');};
    rec.onend=()=>{if(recognition===rec)recognition=null;if(voiceMode&&!isSpeaking&&!isProcessing)setTimeout(startRecognition,350);};
    try{rec.start();}catch(_){recognition=null;setStatus('تعذّر تشغيل الميكروفون.');}
  }
  function stopVoiceMode(){
    voiceMode=false;isSpeaking=false;
    if(recognition){try{recognition.onend=null;recognition.stop();}catch(_){}recognition=null;}
    if(currentAudio){currentAudio.pause();currentAudio=null;}if(currentSpeech&&'speechSynthesis' in window){window.speechSynthesis.cancel();currentSpeech=null;}
    const btn=panel.querySelector('#sanadVoice');if(btn)btn.classList.remove('active');
  }
  panel.querySelector('#sanadVoice').addEventListener('click',()=>{
    if(voiceMode){stopVoiceMode();setStatus('تم إيقاف المحادثة الصوتية.');return;}
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){setStatus('التعرف الصوتي غير مدعوم في هذا المتصفح. استخدمي الكتابة.');return;}
    voiceMode=true;panel.querySelector('#sanadVoice').classList.add('active');setStatus('تم تشغيل المحادثة الصوتية.');startRecognition();
  });
})();
