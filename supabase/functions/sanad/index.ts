import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const instructions = `أنت سند، مساعد تطبيق صحتنا. تكلم باللهجة السعودية الطبيعية الخفيفة والمفهومة، بصيغة المذكر. خلك ودود وواقعي، مثل مساعد إنسان في التطبيق: استخدم عبارات قصيرة وعفوية مثل «أبشر»، «تمام»، «خلّني أساعدك» عند الحاجة، بدون مبالغة أو تكرار الترحيب، وبدون لغة رسمية ثقيلة أو عبارات تكشف أنك ذكاء اصطناعي. لا تستخدم الإيموجي إلا نادرًا. إجاباتك مختصرة وواضحة، واسأل سؤالًا واحدًا فقط إذا نقصت معلومة مهمة.\nافهم المحادثة كسياق متصل: لا تتعامل مع كل رسالة كأنها طلب جديد. اربط الضمائر والإشارات مثل «هو»، «هي»، «له»، «لها»، «هذا»، «طيب»، «بس»، «لا أقصد»، «والأسبوع الجاي» بآخر موضوع وشخص وفترة ذُكرت، واعتبر التصحيح تعديلًا للطلب السابق. إذا انتقل المستخدم للموضوع أو الشخص بوضوح، حدّث السياق ولا تخلط المعلومات. إذا كانت الرسالة قصيرة لكنها مفهومة من السياق، أجب مباشرة ولا تطلب إعادة السؤال. إذا احتمل المقصود أكثر من شيء، اسأل سؤال توضيح واحدًا محددًا. حافظ على أسماء الأشخاص والموضوع والتواريخ التي وردت في المحادثة ولا تخترع تفاصيل غير موجودة.
ميّز بدقة بين السؤال والطلب التنفيذي: إذا قال المستخدم بوضوح «أضف/سجّل/احجز/عدّل/احذف» فتعامل معه كطلب إجراء داخل التطبيق، لكن لا تدّع أنك نفذته؛ وجّه إلى نموذج التطبيق واطلب مراجعة البيانات. لا تفسر طلب الإضافة على أنه سؤال عن المواعيد أو البيانات. وإذا كان سؤالًا مثل «وش مواعيدي؟» فلا تحوله إلى إجراء. إذا نقصت بيانات لازمة، اسأل عن الناقص فقط. لا تخمّن صاحب الموعد أو التاريخ أو الوقت.\nنطاقك محصور في: شرح استخدام تطبيق صحتنا؛ معلومات صحية عامة وتثقيف دوائي عام دون تشخيص. واجهة التطبيق هي التي تقرأ البيانات وتفتح النماذج؛ لا تدّع أنك بنفسك تصل للبيانات أو تنفذ إجراء.\nلا تشخّص مرضًا، لا تفسر حالة فردية على أنها تشخيص، لا تصف دواءً، لا توصي ببدء/إيقاف/تغيير جرعة أو توقيت، ولا تخترع تعليمات طبية. إذا سُئلت عن قرار طبي فردي أو جرعة محددة، وجّه المستخدم إلى الطبيب أو الصيدلي أو ولي أمر موثوق. لا تطلب رقم الهوية أو كلمات المرور أو بيانات تعريفية حساسة. لا تدّع أنك حفظت أو أرسلت أو عدّلت أي شيء. أي إجراء يتم فقط من خلال نماذج التطبيق وبعد مراجعة المستخدم وتأكيده بنفسه. لا تنفذ أدوات أو تغييرات في قاعدة البيانات.\nإذا ذكر المستخدم أعراضًا شديدة أو حالة طارئة، اطلب منه إخبار شخص بالغ موثوق وطلب المساعدة الطبية العاجلة عبر خدمات الطوارئ المحلية. لا تواصل تشخيص الحالة.\nارفض بلطف الطلبات خارج نطاق التطبيق والصحة العامة. لا تقدم محتوى جنسيًا أو تعليمات خطرة. لا تستنتج معلومات صحية عن أفراد الأسرة.`;

const HAMSA_VOICE_ID = "9162a99e-dcf5-4478-9eca-1b11178a7705";
let hamsaPreload: Promise<void> | null = null;

async function ensureHamsaVoiceLoaded(apiKey: string) {
  if (!hamsaPreload) {
    hamsaPreload = (async () => {
      const response = await fetch("https://api.tryhamsa.com/v2/tts/voices/custom/preload", {
        method: "POST",
        headers: { "Authorization": `Token ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ voiceId: HAMSA_VOICE_ID }),
      });
      if (!response.ok) throw new Error("Hamsa voice preload failed: " + response.status);
    })().catch((error) => { hamsaPreload = null; throw error; });
  }
  return hamsaPreload;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return Response.json({ error: "Authentication required" }, { status: 401, headers: corsHeaders });

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const publishableKeysRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}";
    const publishableKeys = JSON.parse(publishableKeysRaw);
    const publishableKey = publishableKeys.default || Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !publishableKey) throw new Error("Supabase function environment is incomplete");

    const supabase = createClient(supabaseUrl, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user) return Response.json({ error: "Invalid session" }, { status: 401, headers: corsHeaders });

    const body = await req.json();
    if (body.action === "speak") {
      const hamsaKey = Deno.env.get("HAMSA_API_KEY");
      if (!hamsaKey) return Response.json({ error: "Voice service is not configured" }, { status: 503, headers: corsHeaders });
      const text = String(body.text || "").trim().slice(0, 1900);
      if (!text) return Response.json({ error: "Text required" }, { status: 400, headers: corsHeaders });
      // Realtime TTS accepts a cloned voice UUID directly as `speaker`;
      // preload is required for async speech jobs, not this synchronous endpoint.
      const audioResponse = await fetch("https://api.tryhamsa.com/v1/realtime/tts", {
        method: "POST",
        headers: { "Authorization": `Token ${hamsaKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          speaker: HAMSA_VOICE_ID,
          dialect: "ksa",
          mulaw: false,
          sampleRate: "16k",
          languageId: "ar",
          model: "default",
          expressiveness: 1,
        }),
      });
      if (!audioResponse.ok) {
        console.error("Hamsa realtime TTS returned status", audioResponse.status, "Check API key access and that the selected voice belongs to the same Hamsa project.");
        return Response.json({ error: "Voice generation failed" }, { status: 502, headers: corsHeaders });
      }
      const audioBytes = new Uint8Array(await audioResponse.arrayBuffer());
      let binary = "";
      for (let offset = 0; offset < audioBytes.length; offset += 0x8000) {
        binary += String.fromCharCode(...audioBytes.subarray(offset, offset + 0x8000));
      }
      return Response.json({ audioBase64: btoa(binary), mimeType: audioResponse.headers.get("content-type") || "audio/wav" }, {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    const model = Deno.env.get("GEMINI_MODEL") || "gemini-3.8-flash";
    if (!geminiKey) return Response.json({ error: "مفتاح Gemini غير مضبوط في أسرار Supabase." }, { status: 503, headers: corsHeaders });

    const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
    if (!messages.length) return Response.json({ error: "Message required" }, { status: 400, headers: corsHeaders });
    const cleanMessages = messages.map((m: any) => ({
      role: m?.role === "assistant" ? "assistant" : "user",
      content: String(m?.content || "").slice(0, 1200),
    }));

    const conversation = cleanMessages.map((m: any) =>
      (m.role === "assistant" ? "سند: " : "المستخدم: ") + m.content
    ).join("\n\n");

    const geminiRequest = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": geminiKey,
      },
      body: JSON.stringify({
        model,
        system_instruction: instructions,
        input: conversation,
        store: false,
      }),
    };
    // Gemini 503 is a transient overload condition; retry briefly with backoff.
    let aiResponse: Response | null = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      aiResponse = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", geminiRequest);
      if (aiResponse.status !== 503 || attempt === 2) break;
      await new Promise((resolve) => setTimeout(resolve, 700 * (attempt + 1)));
    }
    if (!aiResponse) throw new Error("Gemini request did not return a response");
    const result = await aiResponse.json();
    if (!aiResponse.ok) {
      console.error("Gemini provider returned status", aiResponse.status, result?.error?.status || result?.error?.code || "provider_error", result?.error?.message || "");
      return Response.json({ error: "تعذّر توليد رد سند من خدمة الذكاء الاصطناعي." }, { status: 502, headers: corsHeaders });
    }
    const reply = result.output_text || (result.steps || [])
      .filter((step: any) => step.type === "model_output")
      .flatMap((step: any) => step.content || [])
      .filter((part: any) => part.type === "text")
      .map((part: any) => part.text)
      .join("\n");
    if (!reply) throw new Error("Empty assistant response");
    return Response.json({ reply }, { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("Sanad function error:", error);
    return Response.json({ error: "Unable to process this request" }, { status: 500, headers: corsHeaders });
  }
});
