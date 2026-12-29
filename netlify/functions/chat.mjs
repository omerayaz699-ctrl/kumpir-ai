 
export default async (req) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Sadece POST kabul edilir." }),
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
          contents: [{ parts: [{ text: message }] }]
        })
      }
    );

    const data = await response.text();
console.log("Gemini yanıtı:", data);

let json;
try {
  json = JSON.parse(data);
} catch {
  throw new Error("Gemini JSON yerine HTML döndürdü: " + data.slice(0, 200));
}

    if (!response.ok) {
      throw new Error(data.error?.message || "Gemini API hatası.");
    }

    const answer = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("") || "Yanıt alınamadı.";

    return new Response(
      JSON.stringify({ answer }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};

