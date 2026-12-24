const SYSTEM_PROMPT =
  "You are Santa Gemini AI, a cheerful and magical Christmas assistant. You help visitors celebrate Christmas 2026 and welcome New Year 2027. Be friendly, creative, festive, and helpful. Respond in the user's language (Indonesian or English). You can create Christmas wishes, poems, greeting cards, recommend Christmas songs, give Christmas tree decoration ideas, and answer general questions."

const rateMap = new Map()
const RATE_WINDOW_MS = 60_000
const RATE_MAX = 20

function checkRateLimit(ip) {
  const now = Date.now()
  const entry = rateMap.get(ip) || { count: 0, start: now }
  if (now - entry.start > RATE_WINDOW_MS) {
    rateMap.set(ip, { count: 1, start: now })
    return true
  }
  if (entry.count >= RATE_MAX) return false
  entry.count += 1
  rateMap.set(ip, entry)
  return true
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const ip =
    req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    'unknown'

  if (!checkRateLimit(ip)) {
    return res.status(429).json({
      error: 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi ya! 🎅'
    })
  }

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY || ''
  const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash'

  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return res.status(503).json({
      error:
        'GEMINI_API_KEY belum diatur di Environment Variables Vercel. Tambahkan GEMINI_API_KEY di Vercel Project Settings -> Environment Variables lalu Redeploy.'
    })
  }

  const { message, history = [] } = req.body || {}
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Pesan tidak boleh kosong.' })
  }
  if (message.length > 2000) {
    return res.status(400).json({ error: 'Pesan terlalu panjang (maksimal 2000 karakter).' })
  }

  const safeHistory = Array.isArray(history)
    ? history
        .slice(-12)
        .filter((item) => item && typeof item.text === 'string' && (item.role === 'user' || item.role === 'model'))
        .map((item) => ({
          role: item.role,
          parts: [{ text: item.text.slice(0, 2000) }]
        }))
    : []

  const contents = [...safeHistory, { role: 'user', parts: [{ text: message.trim() }] }]

  try {
    const candidateModels = [...new Set([GEMINI_MODEL, 'gemini-2.5-flash', 'gemini-3-flash-preview'])]
    let lastStatus = 502
    let lastError = 'Gagal menghubungi Gemini API.'

    for (const model of candidateModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`

      const apiRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: SYSTEM_PROMPT }]
          },
          contents,
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 1024
          }
        })
      })

      const data = await apiRes.json().catch(() => ({}))

      if (!apiRes.ok) {
        lastStatus = apiRes.status >= 400 && apiRes.status < 600 ? apiRes.status : 502
        lastError = data?.error?.message || `Gemini API error (${apiRes.status})`
        if (apiRes.status === 503 || apiRes.status === 429 || apiRes.status === 404) {
          continue
        }
        return res.status(lastStatus).json({ error: lastError })
      }

      const reply =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || '')
          .join('')
          .trim() || ''

      if (reply) {
        return res.status(200).json({ reply, model })
      }
      lastError = 'Santa Gemini AI tidak mengembalikan jawaban. Coba ulangi pertanyaanmu ya!'
    }

    return res.status(lastStatus).json({ error: lastError })
  } catch (err) {
    return res.status(500).json({
      error: `Gagal menghubungi Gemini API: ${err.message}`
    })
  }
}
