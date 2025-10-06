// POST /api/faith-chat
export default async function handler(req, res) {
  // CORS, damit Handy/Expo zugreifen darf
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*")
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization")
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS")
    return res.status(200).end()
  }
  if (req.method !== "POST") return res.status(405).json({ error: "METHOD_NOT_ALLOWED" })

  try {
    res.setHeader("Access-Control-Allow-Origin", "*")
    const { system, messages } = req.body || {}
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages[] required" })
    }

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.7,
        messages: [
          { role: "system", content: system || "Du bist hilfreich und empathisch." },
          ...messages
        ]
      })
    })

    if (!r.ok) {
      const t = await r.text().catch(() => "")
      return res.status(500).json({ error: `LLM_HTTP_${r.status}`, details: t.slice(0,400) })
    }

    const data = await r.json()
    const answer = data?.choices?.[0]?.message?.content || ""
    if (!answer) return res.status(502).json({ error: "EMPTY_RESPONSE" })

    return res.status(200).json({ answer })
  } catch (e) {
    return res.status(500).json({ error: "SERVER_ERROR", details: String(e?.message || e) })
  }
}
