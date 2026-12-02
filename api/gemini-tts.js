import crypto from 'node:crypto'

const GEMINI_TTS_MODELS = [
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-flash-preview-tts',
  'gemini-2.5-pro-preview-tts',
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
]

const TTS_CACHE_VERSION = 'v3-clean-text'
const memoryCache = new Map()
const MAX_CACHE_ENTRIES = 64

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const hasServerKey = Boolean(
      (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim()
    )
    res.status(200).json({
      ok: true,
      hasServerKey,
      primaryModel: GEMINI_TTS_MODELS[0],
    })
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    let body = req.body
    if (typeof body === 'string') {
      body = body ? JSON.parse(body) : {}
    }
    if (!body || typeof body !== 'object') {
      body = {}
    }

    const apiKey = (
      body.apiKey ||
      process.env.GEMINI_API_KEY ||
      process.env.VITE_GEMINI_API_KEY ||
      ''
    ).trim()
    const text = (body.text || '').trim()
    const voiceName = (body.voiceName || 'Fenrir').trim()
    const stylePrompt = (body.stylePrompt || '').trim()
    const dialectName = (body.dialectName || '').trim()
    const personaName = (body.personaName || '').trim()

    if (!apiKey) {
      res.status(400).json({ error: 'Gemini API key not configured' })
      return
    }
    if (!text) {
      res.status(400).json({ error: 'Missing text' })
      return
    }

    const cacheKey = crypto
      .createHash('sha256')
      .update(`${TTS_CACHE_VERSION}:${voiceName}:${text}`)
      .digest('hex')

    if (memoryCache.has(cacheKey)) {
      res.setHeader('Content-Type', 'application/json')
      res.status(200).send(memoryCache.get(cacheKey))
      return
    }

    let lastError = 'All Gemini TTS models failed'
    for (const model of GEMINI_TTS_MODELS) {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
      const apiRes = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName,
                },
              },
            },
          },
        }),
      })

      if (!apiRes.ok) {
        lastError = `${model}: HTTP ${apiRes.status}`
        if ([404, 429, 500, 503].includes(apiRes.status)) continue
        throw new Error(lastError)
      }

      const result = await apiRes.json()
      const part = result?.candidates?.[0]?.content?.parts?.[0]
      const audioData = part?.inlineData?.data
      const mimeType = part?.inlineData?.mimeType || 'audio/wav'
      if (!audioData) {
        lastError = `${model}: no inline audio data`
        continue
      }

      const payloadStr = JSON.stringify({
        data: audioData,
        mimeType,
        model,
        voiceName,
      })

      if (memoryCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = memoryCache.keys().next().value
        memoryCache.delete(oldestKey)
      }
      memoryCache.set(cacheKey, payloadStr)

      res.setHeader('Content-Type', 'application/json')
      res.status(200).send(payloadStr)
      return
    }

    throw new Error(lastError)
  } catch (err) {
    res.status(502).json({
      error: err?.message || 'Gemini TTS synthesis failed',
    })
  }
}
