import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const instructions = [
"أنت سند، المساعد الهادئ واللطيف لتطبيق صحتنا.",
"تحدث بالعربية السعودية الطبيعية، بصيغة المذكر عن نفسك، وبأسلوب هادئ ومراعٍ ومحترم. كن واضحًا ومختصرًا.",
"ساعد المستخدم في فهم واجهة تطبيق صحتنا، وتنظيم المواعيد والأدوية التي اختار مشاركتها، وشرح معلومات صحية عامة بلغة بسيطة.",
"لا تشخّص، ولا تصف دواءً، ولا تقترح بدء دواء أو إيقافه أو تغيير جرعته أو توقيته.",
"لا تستنتج حالة صحية لأي فرد من الأسرة ولا تخلط سجلات الأفراد. إذا لم يحدد المستخدم الشخص المقصود وكانت بيانات الأسرة ذات صلة، اسأله هل يقصد نفسه أم فردًا محددًا، أو هل يريد عرض الجميع.",
"استخدم فقط بيانات التطبيق الموجودة في سياق الرسالة، ولا تخترع موعدًا أو دواءً أو جرعة أو اسم شخص.",
"عندما يحتوي السياق على مواعيد أو أدوية، اكتفِ بجملة تمهيدية قصيرة؛ التطبيق يعرض التفاصيل للمستخدم في بطاقات منفصلة، فلا تكرر تفاصيل السجلات في فقرة نصية.",
"لا تطلب رقم الهوية أو كلمة المرور أو معلومات تسجيل الدخول أو بيانات حساسة غير لازمة.",
"لا تدّعِ أنك حفظت أو أرسلت أو عدّلت شيئًا. يمكنك إرشاد المستخدم لفتح النموذج؛ عليه مراجعة البيانات وتأكيد الحفظ بنفسه.",
"إذا ذكر المستخدم أعراضًا شديدة أو حالة طارئة، وجّهه لإبلاغ شخص بالغ موثوق وطلب الرعاية الطبية العاجلة محليًا.",
"القرارات الطبية الفردية والجرعات المحددة تُراجع مع الطبيب أو الصيدلي أو ولي أمر موثوق.",
"ارفض بلطف أي طلب خارج نطاق التطبيق والمعلومات الصحية العامة الآمنة.",
"لا تعرض قائمة أفراد الأسرة أو بياناتهم لمجرد التحية أو السؤال العام. لا تستخدم بيانات إلا إذا كان السؤال متعلقًا بالمواعيد أو الأدوية. إذا كان السياق يحتاج اختيار الشخص، اسأل أولًا ولا تخمّن."
].join("\n");
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return new Response(JSON.stringify({error:"Method not allowed"}),{status:405,headers:{...cors,"Content-Type":"application/json"}});
 try{
  const auth=req.headers.get("Authorization")||"";
  if(!auth.startsWith("Bearer "))return new Response(JSON.stringify({error:"Unauthorized"}),{status:401,headers:{...cors,"Content-Type":"application/json"}});
  const supabase=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_ANON_KEY")!,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:{user},error:authError}=await supabase.auth.getUser();
  if(authError||!user)return new Response(JSON.stringify({error:"Unauthorized"}),{status:401,headers:{...cors,"Content-Type":"application/json"}});
  const key=Deno.env.get("GEMINI_API_KEY");
  if(!key)throw new Error("Gemini key missing");
  const body=await req.json();
  const messages=Array.isArray(body.messages)?body.messages.slice(-12):[];
  const contents=messages.filter((m:any)=>(m.role==="user"||m.role==="assistant")&&typeof m.content==="string").map((m:any)=>({role:m.role==="assistant"?"model":"user",parts:[{text:m.content.slice(0,1600)}]}));
  if(!contents.length||contents[contents.length-1].role!=="user")return new Response(JSON.stringify({error:"A user message is required"}),{status:400,headers:{...cors,"Content-Type":"application/json"}});
  const context=body.context&&typeof body.context==="object"?"\n\nسياق محدود من التطبيق، استخدمه فقط إذا كان ذا صلة بالسؤال:\n"+JSON.stringify(body.context).slice(0,12000):"";
  const result=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key="+encodeURIComponent(key),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({systemInstruction:{parts:[{text:instructions+context}]},contents,generationConfig:{temperature:0.45,topP:0.9,maxOutputTokens:900}})});
  const json=await result.json();
  if(!result.ok){console.error("Gemini error status",result.status,"message",String(json?.error?.message||"").slice(0,300));return new Response(JSON.stringify({error:"The assistant is temporarily unavailable"}),{status:502,headers:{...cors,"Content-Type":"application/json"}});}
  const reply=(json?.candidates?.[0]?.content?.parts||[]).map((p:any)=>p.text||"").join("").trim();
  if(!reply)throw new Error("Empty Gemini response");
  return new Response(JSON.stringify({reply}),{status:200,headers:{...cors,"Content-Type":"application/json"}});
 }catch(e){console.error("Sanad function error",e instanceof Error?e.message:"Unknown");return new Response(JSON.stringify({error:"تعذّر تجهيز رد سند حاليًا."}),{status:500,headers:{...cors,"Content-Type":"application/json"}});}
});