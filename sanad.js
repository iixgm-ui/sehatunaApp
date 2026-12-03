(function(){
'use strict';
const cfg=window.SEHATUNA_SUPABASE_CONFIG||{};
const panel=document.createElement('section');panel.id='sanad-panel';panel.setAttribute('aria-label','محادثة سند');panel.setAttribute('aria-modal','false');panel.innerHTML=`
 <header class="sanad-head"><div><strong>سند</strong><small>مساعدك الشخصي في صحتنا</small></div><button class="sanad-close" type="button" aria-label="إغلاق المحادثة">×</button></header>
 <div class="sanad-messages" role="log" aria-live="polite"></div>
 <div class="sanad-compose"><div class="sanad-compose-row"><button class="sanad-icon-btn" id="sanad-mic" type="button" aria-label="تحدث لإملاء رسالة">🎙</button><textarea id="sanad-input" rows="1" placeholder="اكتب رسالتك هنا..." aria-label="رسالتك إلى سند"></textarea><button class="sanad-send" id="sanad-send" type="button" aria-label="إرسال">➤</button></div><div class="sanad-status" id="sanad-status"></div></div>`;
const launcher=document.createElement('button');launcher.id='sanad-launcher';launcher.type='button';launcher.textContent='سند';launcher.setAttribute('aria-expanded','false');
document.body.append(launcher,panel);
const messages=panel.querySelector('.sanad-messages'),input=panel.querySelector('#sanad-input'),send=panel.querySelector('#sanad-send'),mic=panel.querySelector('#sanad-mic'),status=panel.querySelector('#sanad-status');
let recognition=null,recording=false,activeUtterance=null,sessionMessages=[],pendingTranscript='';
const welcome='يا هلا! معك سند، مساعدك الشخصي في تطبيق صحتنا. وش حاب أساعدك فيه اليوم؟';
function scrollBottom(){messages.scrollTop=messages.scrollHeight}
function addMessage(role,text,withRead){
 const wrap=document.createElement('div');wrap.className='sanad-message '+role;wrap.textContent=text;messages.append(wrap);
 if(role==='assistant'&&withRead){const tools=document.createElement('div');tools.className='sanad-message-tools';const b=document.createElement('button');b.className='sanad-read';b.type='button';b.textContent='🔊 قراءة الرد';b.addEventListener('click',()=>speak(text,b));tools.append(b);wrap.append(tools)}
 scrollBottom();return wrap;
}
function addWelcome(){const node=addMessage('assistant',welcome,false);node.classList.add('sanad-welcome');const shortcuts=document.createElement('div');shortcuts.className='sanad-shortcuts';['مواعيدي','أدويتي'].forEach(label=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>submitText(label));shortcuts.append(b)});node.append(shortcuts);scrollBottom()}
function speak(text,button){if(!('speechSynthesis'in window)){status.textContent='قراءة الصوت غير مدعومة في هذا المتصفح.';return}
 if(window.speechSynthesis.speaking){window.speechSynthesis.cancel();activeUtterance=null;button.textContent='🔊 قراءة الرد';return}
 const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=.94;const voices=window.speechSynthesis.getVoices();const ar=voices.filter(v=>/^ar(-|_)/i.test(v.lang));const preferred=ar.find(v=>/sa|saudi|male|mans|naif|tarik/i.test(v.name+' '+v.lang))||ar.find(v=>v.lang.toLowerCase().includes('ar-sa'))||ar[0];if(preferred)u.voice=preferred;activeUtterance=u;button.textContent='إيقاف القراءة';u.onend=u.onerror=()=>{button.textContent='🔊 قراءة الرد';activeUtterance=null};window.speechSynthesis.speak(u)}
function snapshot(){const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(_){return[]}};
return {appointments:get('sehatna_user_appts_v1'),medications:get('sehatna_user_meds_v1'),medicalFiles:get('sehatna_user_reports_v1')}}
function setStatus(t){status.textContent=t||''}
function renderReply(data){if(data&&Array.isArray(data.cards)&&data.cards.length){const wrap=addMessage('assistant',data.reply||'هذه النتائج المسجلة:',true);data.cards.forEach(card=>{const el=document.createElement('div');el.className='sanad-card';const title=document.createElement('strong');title.textContent=card.title||'سجل صحي';el.append(title);(card.lines||[]).forEach(line=>{const s=document.createElement('span');s.textContent=line;el.append(s)});wrap.append(el)});scrollBottom()}else addMessage('assistant',typeof data==='string'?data:(data?.reply||'ما قدرت أفهم الطلب بشكل كافٍ. ممكن توضحه لي؟'),true)}
async function callSanad(text){
 if(!window.sehatunaSupabase?.functions){throw new Error('خدمة سند غير مهيأة على الخادم بعد.')}
 const {data:{session}}=await window.sehatunaSupabase.auth.getSession();if(!session)throw new Error('سجّل الدخول أولًا لاستخدام سند.');
 const {data,error}=await window.sehatunaSupabase.functions.invoke('sanad',{body:{message:text,conversation:sessionMessages.slice(-12),appData:snapshot(),locale:'ar-SA'}});
 if(error)throw error;return data;
}
async function submitText(value){const text=String(value??input.value).trim();if(!text||send.disabled)return;input.value='';sessionMessages.push({role:'user',content:text});addMessage('user',text,false);send.disabled=true;mic.disabled=true;setStatus('جاري التفكير...');
 try{const result=await callSanad(text);const reply=result?.reply||'ما قدرت أجهز إجابة الآن.';sessionMessages.push({role:'assistant',content:reply});renderReply(result)}
 catch(err){console.error('Sanad request failed',err);addMessage('assistant','أعتذر، واجهت مشكلة مؤقتة وما قدرت أوصل لخدمة سند. جرّب مرة ثانية بعد قليل.',true)}
 finally{send.disabled=false;mic.disabled=false;setStatus('');input.focus()}}
send.addEventListener('click',()=>submitText());input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();submitText()}});
function initRecognition(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){setStatus('الإملاء الصوتي غير مدعوم في هذا المتصفح. يمكنك الكتابة بدلًا منه.');return null}const r=new SR();r.lang='ar-SA';r.interimResults=true;r.continuous=false;r.onstart=()=>{recording=true;mic.classList.add('is-recording');mic.textContent='■';setStatus('استمع لك... اضغط لإيقاف التسجيل.');pendingTranscript=''};r.onresult=e=>{let final='';let interim='';for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)final+=e.results[i][0].transcript;else interim+=e.results[i][0].transcript}pendingTranscript=(pendingTranscript+' '+final).trim();input.value=(pendingTranscript+' '+interim).trim()};r.onerror=()=>setStatus('ما قدرت أتعرف على الكلام. جرّب مرة ثانية أو اكتب رسالتك.');r.onend=()=>{recording=false;mic.classList.remove('is-recording');mic.textContent='🎙';setStatus(input.value.trim()?'راجع النص ثم اضغط إرسال.':'')};return r}
mic.addEventListener('click',()=>{if(!recognition)recognition=initRecognition();if(!recognition)return;if(recording){recognition.stop();return}try{recognition.start()}catch(e){setStatus('تعذر بدء المايك. تحقق من إذن الميكروفون.')}});
function open(){sessionMessages=[];messages.innerHTML='';if(window.speechSynthesis)window.speechSynthesis.cancel();panel.classList.add('is-open');launcher.setAttribute('aria-expanded','true');addWelcome();input.focus()}
function close(){if(recognition&&recording)recognition.stop();if(window.speechSynthesis)window.speechSynthesis.cancel();sessionMessages=[];messages.innerHTML='';input.value='';panel.classList.remove('is-open');launcher.setAttribute('aria-expanded','false');setStatus('')}
launcher.addEventListener('click',()=>panel.classList.contains('is-open')?close():open());panel.querySelector('.sanad-close').addEventListener('click',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('is-open'))close()});
})();
