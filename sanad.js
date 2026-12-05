/* Sanad — rebuilt for Sehatna; Gemini is called only through authenticated Supabase. */
(() => {
'use strict';
if (window.__SEHATNA_SANAD__) return;
window.__SEHATNA_SANAD__ = true;
const PEOPLE={me:'سارة (أنا)',father:'الوالد (عبدالله)',bro:'أحمد (الأخ)',mother:'نورة (الوالدة)',daughter:'ليلى (الابنة)'};
const css=document.createElement('style');
css.textContent=".sn-launch{position:fixed;z-index:1100;left:16px;bottom:calc(84px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:9px;border:0;border-radius:999px;padding:9px 16px 9px 10px;background:#1ABC89;color:#fff;font:700 14px inherit;box-shadow:0 7px 24px #0c795432;cursor:pointer}.sn-launch img{width:32px;height:32px;border-radius:50%;object-fit:cover;background:#fff;padding:2px}.sn-panel{position:fixed;z-index:1101;left:14px;bottom:calc(142px + env(safe-area-inset-bottom));width:min(410px,calc(100vw - 28px));height:min(620px,calc(100dvh - 175px));display:none;flex-direction:column;overflow:hidden;background:#fff;border:1px solid #d8eee5;border-radius:23px;box-shadow:0 18px 55px #173f3030;color:#24352f;direction:rtl;font-family:inherit}.sn-panel.sn-open{display:flex}.sn-head{display:flex;align-items:center;gap:10px;padding:13px 15px;background:linear-gradient(135deg,#1ABC89,#128765);color:#fff}.sn-head img{width:42px;height:42px;border-radius:50%;background:#fff;padding:3px;object-fit:cover}.sn-head strong{font-size:16px}.sn-head small{display:block;font-size:11px;opacity:.9;margin-top:3px}.sn-close{margin-right:auto;width:34px;height:34px;border:0;border-radius:10px;background:#ffffff22;color:#fff;font-size:23px;cursor:pointer}.sn-note{padding:8px 12px;background:#f1faf6;color:#537165;font-size:10.5px;line-height:1.65;border-bottom:1px solid #e5f2eb}.sn-messages{flex:1;min-height:0;overflow:auto;padding:13px;display:flex;flex-direction:column;gap:9px;background:#fbfdfc}.sn-msg{max-width:89%;padding:10px 12px;border-radius:15px;font-size:13px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere}.sn-data-list{align-self:stretch;display:grid;gap:9px;margin:2px 0 5px}.sn-data-heading{font-size:13px;font-weight:800;color:var(--green,#167653);padding:2px 3px}.sn-data-list .cards-grid{display:grid;grid-template-columns:1fr;gap:10px}.sn-data-list .item-card{width:100%;min-height:unset;height:auto;padding:10px 12px 9px;border-radius:14px;box-shadow:var(--shadow-sm,0 2px 10px #173f3012);border-top-width:3px;cursor:default}.sn-data-list .item-card:hover{transform:none;box-shadow:var(--shadow-sm,0 2px 10px #173f3012)}.sn-data-list .person-tag{top:9px;right:10px;font-size:9.5px;padding:3px 8px}.sn-data-list .card-body{margin:29px 0 0;padding:0;text-align:right}.sn-data-list .card-title{font-size:13px;line-height:1.35;margin-bottom:2px}.sn-data-list .card-sub{font-size:10.5px;line-height:1.45}.sn-data-list .card-meta{gap:5px;padding:7px 0 0;margin:8px 0 0;border-top:1px dashed var(--border,#dce8e1);font-size:10.5px}.sn-data-list .card-meta>div{display:flex;justify-content:space-between;align-items:center;gap:8px}.sn-data-list .card-meta .lbl{font-size:9.5px}.sn-data-list .card-meta strong{font-size:10.5px;color:var(--text,#273b32)}.sn-data-list .time-pill,.sn-data-list .date-pill{font-size:9.5px;padding:3px 7px}.sn-data-list .times{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-start}.sn-data-list .card-actions{display:none}.sn-avatar-frame{width:42px;height:42px;overflow:hidden;border-radius:50%;background:#fff;border:2px solid #ffffffaa;display:grid;place-items:center}.sn-avatar-frame img{width:100%;height:100%;object-fit:cover;object-position:50% 18%;padding:0!important;border-radius:0!important}.sn-launch .sn-avatar-frame{width:32px;height:32px;border:0}.sn-thinking{align-self:flex-end;display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:15px;background:#f0f4f1;color:#547064;font-size:12px}.sn-dots{display:inline-flex;gap:4px}.sn-dots i{width:6px;height:6px;border-radius:50%;background:#1ABC89;animation:snPulse 1s infinite ease-in-out}.sn-dots i:nth-child(2){animation-delay:.15s}.sn-dots i:nth-child(3){animation-delay:.3s}@keyframes snPulse{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-4px);opacity:1}}.sn-user{align-self:flex-start;background:#e5f6ef;color:#235443;border-bottom-right-radius:5px}.sn-bot{align-self:flex-end;background:#f0f4f1;color:#283b32;border-bottom-left-radius:5px}.sn-quick,.sn-tools{display:none}.sn-quick button,.sn-tools button{border:1px solid #cce8dc;border-radius:999px;padding:6px 9px;background:#fff;color:#167653;font:inherit;font-size:10.5px;cursor:pointer}.sn-tools button{border-radius:10px}.sn-tools button:disabled{opacity:.45}.sn-status{padding:0 12px 7px;color:#7c9187;font-size:10.5px;background:#fff}.sn-compose{display:flex;gap:7px;padding:9px;border-top:1px solid #e8f1ec;background:#fff;align-items:flex-end}.sn-compose textarea{flex:1;min-width:0;resize:none;min-height:42px;max-height:100px;border:1px solid #d6e8df;border-radius:13px;padding:10px;background:#fbfdfc;font:inherit;font-size:13px;outline-color:#1ABC89}.sn-send,.sn-mic{border:0;border-radius:12px;background:#1ABC89;color:#fff;width:42px;min-width:42px;height:42px;display:grid;place-items:center;font-weight:700;cursor:pointer}.sn-mic{background:#eaf8f1;color:#167653;border:1px solid #cce8dc}.sn-mic.sn-recording{background:#fff0f0;color:#c43b58;border-color:#f3c5ce}.sn-msg{display:flex;flex-direction:column;gap:5px}.sn-msg-text{white-space:pre-wrap}.sn-audio{align-self:flex-start;border:0;background:transparent;color:#638477;padding:2px 4px;display:flex;align-items:center;gap:4px;font:inherit;font-size:10px;cursor:pointer;border-radius:8px}.sn-audio:hover,.sn-audio.sn-playing{background:#dff4e9;color:#137653}.sn-audio svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.sn-send:disabled{opacity:.5;cursor:wait}.sn-confirm{display:flex;gap:8px;padding:7px 10px;align-self:stretch}.sn-confirm button{flex:1;border:0;border-radius:10px;padding:9px;background:#1ABC89;color:white;cursor:pointer}.sn-confirm button:last-child{background:#eef2ef;color:#44554c}@media(max-width:480px){.sn-launch{left:10px;bottom:calc(80px + env(safe-area-inset-bottom))}.sn-panel{left:7px;width:calc(100vw - 14px);bottom:calc(132px + env(safe-area-inset-bottom));height:min(620px,calc(100dvh - 155px));border-radius:20px}}";
document.head.appendChild(css);
const avatar=new URL('sanad-avatar.webp',document.baseURI).href;
const launch=document.createElement('button');launch.className='sn-launch';launch.type='button';launch.innerHTML='<span class="sn-avatar-frame"><img alt="" src="'+avatar+'"></span><span>سند</span>';launch.setAttribute('aria-label','فتح سند');
const panel=document.createElement('section');panel.className='sn-panel';panel.setAttribute('aria-label','محادثة سند');panel.innerHTML='<header class="sn-head"><span class="sn-avatar-frame"><img src="'+avatar+'" alt=""></span><div><strong>سند</strong><small>مساعد صحتنا · معك بهدوء</small></div><button class="sn-close" type="button" aria-label="إغلاق">×</button></header><div class="sn-note">أقدر أساعدك في استخدام صحتنا وأشرح معلومات صحية عامة. لا أشخّص ولا أصف علاجًا أو أغيّر جرعة. راجعي المعلومات قبل أي إجراء.</div><div class="sn-messages" aria-live="polite"><div class="sn-msg sn-bot">أهلًا، أنا سند 🌿\nكيف أقدر أساعدك اليوم؟</div></div><div class="sn-quick"><button type="button">مواعيدي</button><button type="button">أدويتي</button><button type="button">كيف أضيف موعد؟</button><button type="button">كيف أضيف دواء؟</button></div><div class="sn-status">المحادثة تبدأ من جديد عند إغلاق سند</div><div class="sn-compose"><textarea rows="1" maxlength="1600" placeholder="اكتب لسند..."></textarea><button class="sn-mic" type="button" aria-label="استخدام الميكروفون" title="تحدث"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8"/></svg></button><button class="sn-send" type="button" aria-label="إرسال">إرسال</button></div>';
document.body.append(launch,panel);
const messages=panel.querySelector('.sn-messages'),input=panel.querySelector('textarea'),sendBtn=panel.querySelector('.sn-send'),status=panel.querySelector('.sn-status'),micBtn=panel.querySelector('.sn-mic');
let history=[],recognition=null,activeUtterance=null,activeAudioButton=null;
const setStatus=s=>status.textContent=s;
function stopReading(){if('speechSynthesis'in window)window.speechSynthesis.cancel();if(activeAudioButton){activeAudioButton.classList.remove('sn-playing');activeAudioButton.setAttribute('aria-label','قراءة الرسالة صوتيًا');activeAudioButton.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 10v4h3l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a9 9 0 0 1 0 11"/></svg><span>استمع</span>';activeAudioButton=null;}activeUtterance=null;}
function readMessage(text,button){if(!('speechSynthesis'in window)){setStatus('القراءة الصوتية غير مدعومة في هذا المتصفح.');return;}if(activeAudioButton===button){stopReading();return;}stopReading();const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>/^ar-SA/i.test(v.lang))||voices.find(v=>/^ar/i.test(v.lang));if(voice)u.voice=voice;activeUtterance=u;activeAudioButton=button;button.classList.add('sn-playing');button.setAttribute('aria-label','إيقاف القراءة');button.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 5h3v14H8zM15 5h3v14h-3z"/></svg><span>إيقاف</span>';u.onend=()=>{if(activeUtterance===u)stopReading();};u.onerror=()=>{if(activeUtterance===u)stopReading();};window.speechSynthesis.speak(u);}
function addMessage(text,who){const n=document.createElement('div');n.className='sn-msg '+(who==='user'?'sn-user':'sn-bot');const content=document.createElement('span');content.className='sn-msg-text';content.textContent=text;n.appendChild(content);if(who!=='user'){const audio=document.createElement('button');audio.type='button';audio.className='sn-audio';audio.setAttribute('aria-label','قراءة الرسالة صوتيًا');audio.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 10v4h3l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a9 9 0 0 1 0 11"/></svg><span>استمع</span>';audio.addEventListener('click',()=>readMessage(text,audio));n.appendChild(audio);}messages.appendChild(n);messages.scrollTop=messages.scrollHeight;return n;}
function reset(){history=[];stopReading();if(recognition){try{recognition.stop();}catch(_){}recognition=null;}if('speechSynthesis'in window)window.speechSynthesis.cancel();messages.innerHTML='';addMessage('أهلًا، أنا سند 🌿\nكيف أقدر أساعدك اليوم؟','bot');setStatus('المحادثة تبدأ من جديد عند إغلاق سند');}
function close(){panel.classList.remove('sn-open');reset();}
launch.addEventListener('click',()=>{panel.classList.add('sn-open');input.focus();});
panel.querySelector('.sn-close').addEventListener('click',close);
function normalizeArabic(value){return String(value||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ًٌٍَُِّْ]/g,'').trim();}
function registeredFamily(){
 const found=new Map();
 document.querySelectorAll('.supporter-card[class*="person-"],.item-card[class*="person-"]').forEach(el=>{
  const key=el.dataset.personKey||Object.keys(PEOPLE).find(k=>el.classList.contains('person-'+(k==='me'?'saraa':k))||el.classList.contains('person-'+k));
  if(!key||key==='me'||found.has(key))return;
  const name=(el.querySelector('.sup-name')?.childNodes?.[0]?.textContent||el.querySelector('.person-tag')?.textContent||PEOPLE[key]||'').trim();
  const role=el.querySelector('.sup-name .role')?.textContent?.trim()||'';
  const aliases=[name,role].filter(Boolean);
  const normalized=normalizeArabic(name);
  normalized.replace(/[()]/g,' ').split(/\\s+/).filter(w=>w.length>1).forEach(w=>aliases.push(w));
  found.set(key,{key,name:name||PEOPLE[key]||key,role,aliases:[...new Set(aliases)]});
 });
 return [...found.values()];
}
function appContext(text){
 const t=normalizeArabic(text),ap=/موعد|مواعيد|مستشفى|عيادة|دكتور|طبيب/.test(t),md=/دواء|ادويه|ادوية|ادويتي|علاج|جرعه|جرعات|حبوب|دوائي|دوائيه/.test(t);
 if(!ap&&!md)return null;
 let owner=null;const family=registeredFamily().map(person=>({...person,aliases:[...person.aliases,...(person.key==='father'?['ابوي','بابا','والدي','الوالد']:[]),...(person.key==='bro'?['اخوي','اخي','الاخ']:[]),...(person.key==='mother'?['امي','ماما','والدتي','الوالدة']:[]),...(person.key==='daughter'?['بنتي','ابنتي','الابنة']:[])]})).sort((a,b)=>Math.max(...b.aliases.map(x=>normalizeArabic(x).length))-Math.max(...a.aliases.map(x=>normalizeArabic(x).length)));for(const person of family){if(person.aliases.some(alias=>alias&&t.includes(normalizeArabic(alias)))){owner=person.key;break;}}if(!owner&&/انا|نفسي|ادويتي|مواعيدي|دوائي/.test(t))owner='me';
 const allRequested=/الكل|كلهم|جميع|جميعهم/.test(t);
 const c={availablePeople:[{key:'me',name:PEOPLE.me},...registeredFamily().map(p=>({key:p.key,name:p.name,role:p.role}))],requestedOwner:owner,needsPersonChoice:!owner&&!allRequested,appointments:[],medications:[]};
 const ownerFromCard=el=>{const v=el?.dataset?.personKey||el?.dataset?.owner||'';if(PEOPLE[v])return v;for(const k of Object.keys(PEOPLE))if(el?.classList?.contains('person-'+(k==='daughter'?'daughter':k)))return k;const tag=normalizeArabic(el?.querySelector('.person-tag')?.textContent||'');if(/عبدالله|الوالد|ابوي/.test(tag))return 'father';if(/احمد|الاخ/.test(tag))return 'bro';if(/نورة|الوالدة/.test(tag))return 'mother';if(/ليلى|الابنة/.test(tag))return 'daughter';return 'me';};
 const readJson=(key)=>{try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[];}catch(_){return[];}};
 const byId=new Map();
 if(ap&&!c.needsPersonChoice){
  readJson('sehatna_user_appts_v1').forEach(x=>byId.set(String(x.id||JSON.stringify(x)),{...x,owner:x.owner||'me'}));
  const apptCards=new Set(document.querySelectorAll('.page[data-page="appts"] .item-card'));
  document.querySelectorAll('.page[data-page="home"] .home-appts-section-title').forEach(heading=>{
   const grid=heading.nextElementSibling;
   if(grid?.classList?.contains('cards-grid'))grid.querySelectorAll(':scope > .item-card').forEach(el=>apptCards.add(el));
  });
  apptCards.forEach(el=>{
   const person=ownerFromCard(el),id=el.dataset.apptId||el.dataset.userApptId||'dom-'+[person,el.querySelector('.appointment-hospital,.card-title')?.textContent,el.querySelector('.appt-date-value,.date-pill')?.textContent].join('-');
   const time=el.querySelector('.appt-time-value,.time-pill')?.textContent?.trim()||'';
   const rec={id,hospital:el.querySelector('.appointment-hospital,.card-title')?.textContent?.trim()||'موعد',clinic:el.querySelector('.appointment-clinic,.card-sub')?.textContent?.trim()||'',doctor:el.querySelector('.appointment-doctor')?.textContent?.trim()||'',date:el.querySelector('.appt-date-value,.date-pill')?.textContent?.trim()||'',time,owner:person,isPast:!!el.closest('#apptsPastGrid')||!!el.querySelector('.btn-finished')};
   if(!byId.has(String(id)))byId.set(String(id),rec);
  });
  c.appointments=Array.from(byId.values()).filter(x=>allRequested||((x.owner||'me')===owner)).slice(0,40).map(x=>({hospital:x.hospital,clinic:x.clinic,doctor:x.doctor,date:x.date,time:x.time,owner:PEOPLE[x.owner||'me']||'فرد من الأسرة',isPast:!!x.isPast}));
 }
 if(md&&!c.needsPersonChoice){
  const byId=new Map();
  readJson('sehatna_user_meds_v1').forEach(x=>byId.set(String(x.id||JSON.stringify(x)),{...x,owner:x.owner||'me'}));
  document.querySelectorAll('#medsGrid .item-card').forEach((el,i)=>{
   const person=ownerFromCard(el),id=el.dataset.medicationId||el.dataset.medId||'dom-med-'+i+'-'+person+'-'+(el.querySelector('.card-title')?.textContent||'');
   const meta=Array.from(el.querySelectorAll('.card-meta strong')).map(n=>n.textContent.trim());
   const sub=el.querySelector('.card-sub')?.textContent?.trim()||'';
   const rec={id,name:el.querySelector('.card-title')?.textContent?.trim()||'دواء',dose:sub,type:sub.split('•')[0]?.trim()||'',method:meta[1]||'',frequencyLabel:meta[0]||'',instructions:'',times:Array.from(el.querySelectorAll('.time-pill')).map(n=>n.textContent.trim()),owner:person};
   if(!byId.has(String(id)))byId.set(String(id),rec);
  });
  c.medications=Array.from(byId.values()).filter(x=>allRequested||((x.owner||'me')===owner)).slice(0,50).map(x=>({name:x.name,dose:x.dose,type:x.type,method:x.method,instructions:x.instructions,duration:x.duration,frequencyLabel:x.frequencyLabel,times:x.times,owner:PEOPLE[x.owner||'me']||'فرد من الأسرة'}));
 }
 return c;
}
function renderDataCards(context,question){
 if(!context)return;
 const q=normalizeArabic(question),showAp=/موعد|مواعيد|مستشفى|عيادة|دكتور|طبيب/.test(q),showMed=/دواء|ادويه|ادوية|ادويتي|علاج|جرعه|جرعات|حبوب|دوائي/.test(q);
 const groups=[];
 if(showAp&&context.appointments?.length)groups.push({title:'مواعيدك',items:context.appointments,kind:'appointment'});
 if(showMed&&context.medications?.length)groups.push({title:'أدويتك',items:context.medications,kind:'medication'});
 const personClass={'سارة (أنا)':['person-saraa','saraa'],'الوالد (عبدالله)':['person-father','father'],'أحمد (الأخ)':['person-bro','bro'],'نورة (الوالدة)':['person-mother','mother'],'ليلى (الابنة)':['person-daughter','daughter']};
 for(const group of groups){
  const wrap=document.createElement('section');wrap.className='sn-data-list';
  const heading=document.createElement('div');heading.className='sn-data-heading';heading.textContent=group.title;wrap.appendChild(heading);
  const grid=document.createElement('div');grid.className='cards-grid';
  group.items.forEach(item=>{
   const card=document.createElement('article');card.className='item-card';
   const person=item.owner||'سارة (أنا)',pc=personClass[person]||personClass['سارة (أنا)'];
   card.classList.add(pc[0]);
   const tag=document.createElement('div');tag.className='person-tag '+pc[1];tag.textContent=person;card.appendChild(tag);
   const body=document.createElement('div');body.className='card-body';
   const title=document.createElement('div');title.className='card-title';title.textContent=group.kind==='appointment'?(item.hospital||item.clinic||'موعد'):(item.name||'دواء');
   const sub=document.createElement('div');sub.className='card-sub';sub.textContent=group.kind==='appointment'?(item.doctor||item.clinic||''):(item.dose||item.type||'');
   body.append(title,sub);card.appendChild(body);
   const meta=document.createElement('div');meta.className='card-meta';
   const addRow=(label,value)=>{if(!value)return;const row=document.createElement('div');const l=document.createElement('span');l.className='lbl';l.textContent=label;const v=document.createElement('strong');v.textContent=String(value);row.append(l,v);meta.appendChild(row);};
   if(group.kind==='appointment'){
    addRow('العيادة',item.clinic);addRow('الطبيب',item.doctor);
    if(item.time||item.date){const times=document.createElement('div');times.className='times';if(item.time){const t=document.createElement('span');t.className='time-pill';t.textContent=item.time;times.appendChild(t);}if(item.date){const d=document.createElement('span');d.className='date-pill';d.textContent=item.date;times.appendChild(d);}meta.appendChild(times);}
   }else{
    addRow('التكرار',item.frequencyLabel);addRow('طريقة الاستخدام',item.method);
    if(item.times?.length){const row=document.createElement('div');const l=document.createElement('span');l.className='lbl';l.textContent='الأوقات';const times=document.createElement('div');times.className='times';item.times.forEach(value=>{const pill=document.createElement('span');pill.className='time-pill';pill.textContent=value;times.appendChild(pill);});row.append(l,times);meta.appendChild(row);}
   }
   if(meta.childElementCount)card.appendChild(meta);
   grid.appendChild(card);
  });
  wrap.appendChild(grid);messages.appendChild(wrap);
 }
 if(showAp&&!context.appointments?.length&&!context.needsPersonChoice)addMessage('ما لقيت مواعيد محفوظة لهذا الشخص حاليًا.','bot');
 if(showMed&&!context.medications?.length&&!context.needsPersonChoice)addMessage('ما لقيت أدوية محفوظة لهذا الشخص حاليًا.','bot');
 messages.scrollTop=messages.scrollHeight;
}
function actionFor(t){
 const n=normalizeArabic(t);
 if(/اضف.*(موعد|موعدا)|ضيف.*موعد|موعد جديد|اضافه موعد|سجل موعد/.test(n))return'appointment';
 if(/اضف.*(دواء|دوا)|ضيف.*(دواء|دوا)|دواء جديد|اضافه دواء|سجل دواء/.test(n))return'medication';
 if(/اضف.*(ملف|تقرير|تحليل)|ضيف.*(ملف|تقرير|تحليل)|ملف طبي جديد/.test(n))return'file';
 if(/حضرت|تسجيل الحضور|تاكيد الحضور/.test(n))return'attendance';
 if(/تاكيد الجرعه|سجل الجرعه|تسجيل الجرعه/.test(n))return'dose';
 return null;
}
function extractOwner(text){
 const n=normalizeArabic(text);
 const aliases=[['father',/الوالد|ابوي|بابا|عبدالله|والدي/],['bro',/احمد|اخوي|اخي|الاخ/],['mother',/الوالده|امي|ماما|نوره|والدتي/],['daughter',/ليلى|الابنه|بنتي|ابنتي/],['me',/ساره|انا|نفسي|لي/]];
 for(const [key,re] of aliases)if(re.test(n))return key;
 return null;
}
function setDraftValue(id,value){
 const el=document.getElementById(id);if(!el||value==null||value==='')return false;
 el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return true;
}
function openDraft(kind,text){
 const owner=extractOwner(text);
 const n=normalizeArabic(text);
 if(kind==='medication'){
  const nameMatch=String(text).match(/(?:دواء|دوا|علاج)\\s+(.+?)(?=\\s+(?:لساره|لسارة|للوالد|لابوي|لاحمد|لأحمد|للام|لأمي|لنوره|لنورة|لليلى|ليلى|بجرعه|جرعه|جرعة)|$)/i);
  const name=nameMatch?.[1]?.trim().replace(/[.،؛]+$/,'')||'';
  const doseMatch=String(text).match(/(?:بجرعه|جرعة|جرعه)\\s*([\\w٠-٩.]+(?:\\s*(?:mg|ml|ملغ|مل|مجم))?)/i);
  window.openModal?.('medModal');
  const filled=[];
  if(name&&setDraftValue('medName',name))filled.push('اسم الدواء');
  if(owner&&setDraftValue('medOwner',owner))filled.push('صاحب الدواء');
  if(doseMatch&&setDraftValue('medDose',doseMatch[1]))filled.push('الجرعة المذكورة');
  addMessage('فتحت لك نموذج إضافة الدواء'+(filled.length?' وعبّيت: '+filled.join('، '):'')+'. راجعي البيانات. الجرعة والتكرار والمدة اتركيها حسب الوصفة أو تعليمات الطبيب، ولن أحفظ شيئًا دون ضغطك على «حفظ الدواء».','bot');
  return true;
 }
 if(kind==='appointment'){
  window.openModal?.('apptModal');
  if(owner)setDraftValue('apptOwner',owner);
  const hospital=String(text).match(/(?:في|بمستشفى|مستشفى)\\s+([^،.]+?)(?=\\s+(?:عياده|عيادة|قسم|مع|بتاريخ|يوم|الساعه|الساعة)|$)/i);
  const clinic=String(text).match(/(?:عياده|عيادة|قسم)\\s+([^،.]+?)(?=\\s+(?:في|بمستشفى|مستشفى|مع|بتاريخ|يوم|الساعه|الساعة)|$)/i);
  const doctor=String(text).match(/(?:د\\.?|الدكتور|الدكتوره|الطبيب)\\s*([^،.]+)/i);
  if(hospital)setDraftValue('apptHospital',hospital[1].trim());
  if(clinic)setDraftValue('apptClinic',clinic[1].trim());
  if(doctor)setDraftValue('apptDoctor',doctor[1].trim());
  addMessage('فتحت لك نموذج الموعد'+(owner?' وحددت صاحب الموعد':'')+'. عبّئي المستشفى والعيادة والتاريخ والوقت الناقصة، ثم راجعيها واحفظيها بنفسك.','bot');
  return true;
 }
 if(kind==='file'){
  window.openModal?.('fileModal');
  const title=String(text).replace(/^(?:لو سمحت|من فضلك)?\\s*(?:اضف|ضيف|اضافة|اضافه|سجل)\\s*/,'').trim();
  if(title&&!/^(ملف|ملف طبي|تقرير|تحليل)$/i.test(title))setDraftValue('fileTitle',title);
  addMessage('فتحت لك نموذج إضافة ملف طبي. اختاري الملف من جهازك وراجعي عنوانه قبل الحفظ.','bot');
  return true;
 }
 return false;
}
function offerAction(kind,text){if(openDraft(kind,text))return;const labels={attendance:'فتح صفحة المواعيد',dose:'فتح صفحة الأدوية'};addMessage('أقدر أفتح لك القسم المناسب.','bot');const row=document.createElement('div');row.className='sn-confirm';const yes=document.createElement('button');yes.textContent='نعم، افتح القسم';const no=document.createElement('button');no.textContent='إلغاء';yes.onclick=()=>{if(kind==='attendance')window.navigateToPage?.('appts');else if(kind==='dose')window.navigateToPage?.('meds');row.remove();};no.onclick=()=>row.remove();row.append(yes,no);messages.appendChild(row);messages.scrollTop=messages.scrollHeight;}
function contextualQuestion(text){
 const current=normalizeArabic(text);
 const familyMap=[
  {key:'father',re:/الوالد|ابوي|بابا|عبدالله|والدي/},
  {key:'bro',re:/احمد|اخوي|الاخ|اخي/},
  {key:'mother',re:/الوالدة|امي|ماما|نورة|والدتي/},
  {key:'daughter',re:/ليلى|الابنة|بنتي|ابنتي/},
  {key:'me',re:/انا|نفسي|لي/}
 ];
 const family=familyMap.find(x=>x.re.test(current));
 const hasIntent=/موعد|مواعيد|مستشفى|عيادة|دكتور|طبيب|دواء|ادويه|ادوية|ادويتي|علاج|جرعه|جرعات|حبوب|دوائي/.test(current);
 if(hasIntent)return text;
 if(!family)return text;
 const priorUsers=history.filter(m=>m.role==='user').map(m=>m.content);
 const previous=priorUsers.slice().reverse().find(m=>/موعد|مواعيد|مستشفى|عيادة|دكتور|طبيب|دواء|ادويه|ادوية|ادويتي|علاج|جرعه|جرعات|حبوب|دوائي/.test(normalizeArabic(m)));
 if(!previous)return text;
 const prev=normalizeArabic(previous);
 const kind=/دواء|ادويه|ادوية|ادويتي|علاج|جرعه|جرعات|حبوب|دوائي/.test(prev)?'medication':'appointment';
 const kindWord=kind==='medication'?'أدوية':'مواعيد';
 const personWord={father:'الوالد',bro:'الأخ',mother:'الوالدة',daughter:'الابنة',me:'أنا'}[family.key];
 return kindWord+' '+personWord;
}
async function send(){const text=input.value.trim();if(!text||sendBtn.disabled)return;if(!window.sehatnaSupabase||!window.sehatnaCloud?.isAuthenticated?.()){setStatus('سجّلي الدخول إلى صحتنا أولًا لاستخدام سند.');return;}const questionForContext=contextualQuestion(text);input.value='';addMessage(text,'user');history.push({role:'user',content:text});history=history.slice(-12);const directAction=actionFor(text);if(directAction&&['appointment','medication','file'].includes(directAction)){openDraft(directAction,text);history.push({role:'assistant',content:'فتحت نموذج الإدخال للمراجعة اليدوية.'});history=history.slice(-12);setStatus('راجعي النموذج واحفظيه بنفسك عند اكتماله.');return;}sendBtn.disabled=true;setStatus('سند يفكر في الرد...');const thinking=document.createElement('div');thinking.className='sn-thinking';thinking.setAttribute('role','status');thinking.setAttribute('aria-label','سند يجهز الرد');thinking.innerHTML='<span>سند يجهز لك الرد</span><span class="sn-dots" aria-hidden="true"><i></i><i></i><i></i></span>';messages.appendChild(thinking);messages.scrollTop=messages.scrollHeight;try{const context=appContext(questionForContext);let result=await window.sehatnaSupabase.functions.invoke('sanad',{body:{messages:history,context}});if(result.error){const status=result.error.context?.status||result.error.status;if(status===401||status===403){const refreshed=await window.sehatnaSupabase.auth.refreshSession();if(!refreshed.error)result=await window.sehatnaSupabase.functions.invoke('sanad',{body:{messages:history,context}});}if(result.error)throw result.error;}const data=result.data;const reply=String(data?.reply||'ما قدرت أجهز رد الآن. جربي مرة ثانية.');const hasAppts=!!context?.appointments?.length,hasMeds=!!context?.medications?.length;const displayReply=context&&!context.needsPersonChoice&&(hasAppts||hasMeds)?(hasAppts&&hasMeds?'أكيد، هذه مواعيدك وأدويتك المسجلة.':hasAppts?'أكيد، هذه مواعيدك المسجلة.':'أكيد، هذه أدويتك المسجلة.'):reply;addMessage(displayReply,'bot');renderDataCards(context,questionForContext);history.push({role:'assistant',content:displayReply});history=history.slice(-12);setStatus('أنا هنا إذا احتجتِ توضيح.');const a=actionFor(text);if(a)offerAction(a,text);}catch(e){console.error('Sanad request failed:',e);const status=e?.context?.status||e?.status||0;let msg='تعذّر الاتصال بسند حاليًا.';if(status===401||status===403)msg='انتهت جلسة الاتصال أو رُفضت. أغلقي سند وأعيدي تحميل الصفحة، ثم جرّبي مرة أخرى.';else if(status===404)msg='خدمة سند غير موجودة على الخادم. يلزم التحقق من نشر الوظيفة.';else if(status>=500)msg='خدمة سند على الخادم واجهت خطأ مؤقتًا. جرّبي لاحقًا.';else if(!navigator.onLine)msg='يبدو أن الاتصال بالإنترنت غير متاح على هذا الجهاز.';else msg='تعذّر الاتصال بخدمة سند. قد تكون المشكلة في الجلسة أو الشبكة أو إعدادات الخادم.';addMessage(msg,'bot');setStatus(status?'رمز الخطأ: '+status:'تعذّر الاتصال بالخدمة.');}finally{thinking.remove();sendBtn.disabled=false;input.focus();}}
sendBtn.addEventListener('click',send);input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});
panel.querySelectorAll('.sn-quick button').forEach(b=>b.addEventListener('click',()=>{input.value=b.textContent;send();}));
micBtn.addEventListener('click',()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){setStatus('الإملاء الصوتي غير مدعوم هنا. استخدمي الكتابة.');return;}if(recognition){recognition.stop();recognition=null;micBtn.classList.remove('sn-recording');setStatus('تم إيقاف الميكروفون.');return;}recognition=new SR();recognition.lang='ar-SA';recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onstart=()=>{micBtn.classList.add('sn-recording');setStatus('الميكروفون يعمل بعد إذنك...');};recognition.onresult=e=>{input.value=e.results[0][0].transcript;setStatus('راجعي النص ثم اضغطي إرسال.');};recognition.onerror=()=>setStatus('ما ضبط التعرف على الصوت. تقدرين تكتبين بدلًا منه.');recognition.onend=()=>{recognition=null;micBtn.classList.remove('sn-recording');};try{recognition.start();}catch(_){recognition=null;setStatus('تعذّر تشغيل الميكروفون.');}});
})();