// Supabase Edge Function: Sanad assistant
// Configure secrets in Supabase: OPENAI_API_KEY. Never commit API keys.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL") || "";
  const anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
  const supabase = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return json({ error: "Unauthorized" }, 401);
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) return json({ error: "Sanad AI service is not configured" }, 503);
  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const message = String(body?.message || "").trim().slice(0, 4000);
  if (!message) return json({ error: "Empty message" }, 400);
  const appData = body?.appData && typeof body.appData === "object" ? body.appData : {};
  const conversation = Array.isArray(body?.conversation) ? body.conversation.slice(-12) : [];
  const system = `أنت سند، المساعد الشخصي داخل تطبيق صحتنا. شخصيتك لطيفة وهادئة ومراعية، وتتكلم بالعربية السعودية الطبيعية فقط. رسالة الترحيب تظهر من الواجهة ولا تكررها. نطاقك إدارة بيانات تطبيق صحتنا والتثقيف الصحي العام فقط. ارفض بلطف ما خرج عن النطاق. لا تشخّص ولا تصف علاجًا ولا تغيّر جرعات. لا تخترع أي معلومة ولا تدّع تنفيذ عملية لم تحدث.
البيانات التالية لقطة من بيانات التطبيق الخاصة بالمستخدم المصادق عليه. استخدمها فقط للإجابة عن الاستفسارات، وميّز صاحب كل سجل. إذا طلب المستخدم إضافة أو تعديل أو حذف، لا تدّع تنفيذها؛ اطلب التفاصيل أو وضّح أن إجراء التغيير من واجهة التطبيق غير متاح بعد. لا تكشف بيانات شخص غير موجود في اللقطة. إذا لم تحدد صاحب السجل أو كانت هويته ملتبسة، اسأل المستخدم. لا تقدم بيانات دواء بوصفها توصية طبية.
عند عدم وجود نتائج قل ذلك بوضوح. أجب باختصار وهدوء. أعد JSON صالحًا فقط بالشكل { "reply": "النص", "cards": [] }. إذا كانت الإجابة سجلات مواعيد/أدوية/ملفات فضع بطاقات موجزة في cards، وكل بطاقة { "title": "نوع السجل", "lines": ["أهم معلومة", "صاحب السجل"] }. في غير ذلك اجعل cards مصفوفة فارغة.`;
  const input = [
    { role: "system", content: system },
    { role: "system", content: "بيانات التطبيق: " + JSON.stringify(appData).slice(0, 18000) },
    ...conversation.filter((m: any) => ["user","assistant"].includes(m?.role)).map((m: any) => ({ role: m.role, content: String(m.content || "").slice(0, 3000) })),
    { role: "user", content: message }
  ];
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gpt-4.1-mini", temperature: 0.2, response_format: { type: "json_object" }, messages: input })
    });
    if (!response.ok) return json({ error: "AI provider request failed" }, 502);
    const result = await response.json();
    const raw = result?.choices?.[0]?.message?.content || "{}";
    let parsed: any;
    try { parsed = JSON.parse(raw); } catch { parsed = { reply: "أعتذر، ما قدرت أجهز الإجابة بشكل صحيح.", cards: [] }; }
    return json({ reply: String(parsed.reply || "").slice(0, 5000), cards: Array.isArray(parsed.cards) ? parsed.cards.slice(0, 12) : [] });
  } catch {
    return json({ error: "Temporary assistant failure" }, 502);
  }
});
