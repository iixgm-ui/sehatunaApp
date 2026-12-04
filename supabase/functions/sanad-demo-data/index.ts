import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:any,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
const cleanText=(v:any,max=160)=>String(v??"").replace(/[<>]/g,"").slice(0,max);
function cleanList(value:any,kind:string){
 if(!Array.isArray(value))return [];
 return value.slice(0,100).map((x:any,i:number)=>{
  if(!x||typeof x!=="object")return null;
  if(kind==="family")return {id:cleanText(x.id||"family-"+i,80),name:cleanText(x.name||x.displayName,80),relation:cleanText(x.relation,50),owner_key:cleanText(x.owner_key||x.key||"other",30)};
  if(kind==="appointments")return {id:cleanText(x.id||"appt-"+i,80),hospital:cleanText(x.hospital,120),clinic:cleanText(x.clinic,100),doctor:cleanText(x.doctor,100),date:cleanText(x.date||x.appointment_date,30),time:cleanText(x.time||x.appointment_time,20),owner:cleanText(x.owner||x.owner_key||"me",30),ownerLabel:cleanText(x.ownerLabel||x.owner_label,80),isPast:!!x.isPast};
  return {id:cleanText(x.id||"med-"+i,80),name:cleanText(x.name,100),dose:cleanText(x.dose,100),type:cleanText(x.type||x.medication_type,80),method:cleanText(x.method,100),frequencyLabel:cleanText(x.frequencyLabel||x.frequency_label,80),times:Array.isArray(x.times)?x.times.slice(0,8).map((t:any)=>cleanText(t,20)):[],owner:cleanText(x.owner||x.owner_key||"me",30)};
 }).filter((x:any)=>x&&x.id);
}
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 try{
  const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!key)throw new Error("Server configuration missing");
  const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const body=await req.json();
  const action=body?.action;
  if(action==="read"){
   const {data,error}=await db.from("sehatuna_demo_state").select("payload,updated_at").eq("state_key","shared-demo-v1").maybeSingle();
   if(error)throw error;
   return json({data:data?.payload||{family:[],appointments:[],medications:[]},updatedAt:data?.updated_at||null});
  }
  if(action==="write"){
   const payload={family:cleanList(body.data?.family,"family"),appointments:cleanList(body.data?.appointments,"appointments"),medications:cleanList(body.data?.medications,"medications")};
   const {error}=await db.from("sehatuna_demo_state").upsert({state_key:"shared-demo-v1",payload,updated_at:new Date().toISOString()},{onConflict:"state_key"});
   if(error)throw error;
   return json({ok:true,updatedAt:new Date().toISOString()});
  }
  return json({error:"Unsupported action"},400);
 }catch(e){console.error("Shared demo data error",e instanceof Error?e.message:"Unknown");return json({error:"تعذّر مزامنة بيانات الديمو."},500);}
});
