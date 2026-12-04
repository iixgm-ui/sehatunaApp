/* Shared demo sync: public sample data only. */
(() => {
 'use strict';
 if(window.__SEHATUNA_SHARED_DEMO__)return;
 window.__SEHATUNA_SHARED_DEMO__=true;
 const KEYS={family:'sehatna_custom_holders_v1',appointments:'sehatna_user_appts_v1',medications:'sehatna_user_meds_v1'};
 let ready=false,applying=false,timer=0,lastPayload=null;
 const parse=(key)=>{try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[];}catch(_){return[];}};
 const snapshot=()=>({family:parse(KEYS.family),appointments:parse(KEYS.appointments),medications:parse(KEYS.medications)});
 const apply=(data)=>{
  applying=true;
  try{
   localStorage.setItem(KEYS.family,JSON.stringify(Array.isArray(data?.family)?data.family:[]));
   localStorage.setItem(KEYS.appointments,JSON.stringify(Array.isArray(data?.appointments)?data.appointments:[]));
   localStorage.setItem(KEYS.medications,JSON.stringify(Array.isArray(data?.medications)?data.medications:[]));
  }finally{applying=false;}
  lastPayload=JSON.stringify(snapshot());
  window.dispatchEvent(new CustomEvent('sehatuna:shared-demo-updated'));
 };
 const client=()=>window.sehatnaSupabase;
 async function call(action,data){
  const sb=client();if(!sb)throw new Error('Supabase غير جاهز');
  const {data:result,error}=await sb.functions.invoke('sanad-demo-data',{body:{action,data}});
  if(error)throw error;return result;
 }
 async function syncNow(){
  if(!ready||applying)return;
  const payload=snapshot(),serialized=JSON.stringify(payload);
  if(serialized===lastPayload)return;
  await call('write',payload);lastPayload=serialized;
 }
 function schedule(){if(!ready||applying)return;clearTimeout(timer);timer=setTimeout(()=>syncNow().catch(e=>console.warn('Demo sync:',e)),500);}
 async function start(){
  if(!client()){setTimeout(start,250);return;}
  try{
   const result=await call('read');
   const remote=result?.data||{};
   const remoteHas=(remote.family?.length||remote.appointments?.length||remote.medications?.length);
   const local=snapshot(),localHas=(local.family.length||local.appointments.length||local.medications.length);
   if(remoteHas)apply(remote);
   else if(localHas){lastPayload=null;ready=true;await syncNow();}
   else{apply({family:[],appointments:[],medications:[]});ready=true;}
   ready=true;
   const original=Storage.prototype.setItem;
   if(!Storage.prototype.__sehatunaSharedPatched){
    Storage.prototype.setItem=function(key,value){
     const result=original.call(this,key,value);
     if(this===localStorage&&Object.values(KEYS).includes(String(key)))schedule();
     return result;
    };
    Storage.prototype.__sehatunaSharedPatched=true;
   }
   window.addEventListener('storage',e=>{if(Object.values(KEYS).includes(e.key)){call('read').then(r=>apply(r?.data||{})).catch(()=>{});}});
   window.addEventListener('sehatuna:shared-demo-updated',()=>{});
   window.sehatunaSharedDemo={refresh:async()=>apply((await call('read'))?.data||{}),sync:syncNow,read:()=>snapshot()};
   document.documentElement.dataset.sharedDemo='ready';
  }catch(e){console.error('Shared demo initialization failed:',e);document.documentElement.dataset.sharedDemo='error';}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();