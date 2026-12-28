
export default async (req) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Sadece POST isteği kabul edilir." }),
      { status: 405, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const body = await req.json();
    const message = body.message;

    if (typeof message !== "string" || !message.trim()) {
      return new Response(
        JSON.stringify({ error: "Mesaj boş olamaz." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKey =
      globalThis.Netlify?.env?.get("GEMINI_API_KEY") ||
      process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("API anahtarı bulunamadı.");
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: message }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: "Gemini API hatası.", details: data.error?.message }),
        { status: 502, headers: { "Content-Type": "application/json" } }
      );
    }

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "Yanıt alınamadı.";

    return new Response(
      JSON.stringify({ answer }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message || "Sunucu hatası." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
