
export default async (req) => {
  const headers = {
    "Content-Type": "application/json"
  };

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Sadece POST kabul edilir." }),
      { status: 405, headers }
    );
  }

  try {
    const body = await req.json();
    const message = body.message;

    if (typeof message !== "string" || !message.trim()) {
      return new Response(
        JSON.stringify({ error: "Mesaj boş olamaz." }),
        { status: 400, headers }
      );
    }

    const apiKey = Netlify.env.get("GEMINI_API_KEY");

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY bulunamadı.");
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: message }]
            }
          ]
        })
      }
    );

    const raw = await response.text();
    let json;

    try {
      json = JSON.parse(raw);
    } catch {
      throw new Error(
        "Geçersiz Gemini yanıtı: " + raw.slice(0, 200)
      );
    }

    if (!response.ok) {
      throw new Error(
        "Gemini API (" + response.status + "): " +
        (json.error?.message || raw.slice(0, 300))
      );
    }

    const answer = json.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("") || "Yanıt alınamadı.";

    return new Response(
      JSON.stringify({ answer }),
      { status: 200, headers }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers }
    );
  }
};
