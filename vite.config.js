import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const GEMINI_TTS_MODELS = [
  'gemini-3.8-flash-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-pro-preview-tts',
  'gemini-2.5-flash-preview-tts',
  'gemini-3.8-flash-lite-tts',
]

const TTS_CACHE_VERSION = 'v2-38flash'

function buildNaturalNorwegianPrompt({ text, stylePrompt, dialectName, personaName }) {
  if (stylePrompt && stylePrompt.trim()) {
    return `${stylePrompt.trim()}\n\nSpeak ONLY the following Norwegian line verbatim:\n${text}`
  }
  const dialectHint = dialectName ? ` in authentic ${dialectName} Norwegian dialect` : ' in authentic Norwegian'
  const who = personaName ? ` as ${personaName}` : ''
  return `Speak warmly, fluently, and conversationally${who}${dialectHint}, like chatting naturally with a friend over coffee. Use natural Norwegian intonation, phrasing, and relaxed connected speech—never robotic, stiff, or reading-aloud. Say ONLY the following line verbatim:\n${text}`
}

function geminiTtsMiddleware(env) {
  const cacheDir = path.resolve(process.cwd(), '.tts-cache')
  const inFlight = new Map()

  return {
    name: 'gemini-tts-api',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/privacy' || req.url === '/privacy/') {
          req.url = '/privacy.html'
        }
        next()
      })

      server.middlewares.use('/api/gemini-tts', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        try {
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const rawBody = Buffer.concat(chunks).toString('utf8')
          const body = rawBody ? JSON.parse(rawBody) : {}

          const apiKey = (body.apiKey || env.VITE_GEMINI_API_KEY || '').trim()
          const text = (body.text || '').trim()
          const voiceName = (body.voiceName || 'Fenrir').trim()
          const stylePrompt = (body.stylePrompt || '').trim()
          const dialectName = (body.dialectName || '').trim()
          const personaName = (body.personaName || '').trim()

          if (!apiKey) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'Gemini API key not configured' }))
            return
          }
          if (!text) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'Missing text' }))
            return
          }

          const promptText = buildNaturalNorwegianPrompt({
            text,
            stylePrompt,
            dialectName,
            personaName,
          })

          const cacheKey = crypto
            .createHash('sha256')
            .update(`${TTS_CACHE_VERSION}:${voiceName}:${dialectName}:${stylePrompt}:${text}`)
            .digest('hex')
          const cacheFile = path.join(cacheDir, `${cacheKey}.json`)

          // 1. Instant disk cache hit (0 API quota, <5ms)
          if (fs.existsSync(cacheFile)) {
            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(fs.readFileSync(cacheFile, 'utf8'))
            return
          }

          // 2. Deduplicate concurrent requests for the same line
          let job = inFlight.get(cacheKey)
          if (!job) {
            job = (async () => {
              let lastError = 'All Gemini TTS models failed'
              for (const model of GEMINI_TTS_MODELS) {
                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
                const apiRes = await fetch(apiUrl, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    contents: [
                      {
                        parts: [
                          {
                            text: promptText,
                          },
                        ],
                      },
                    ],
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
                  // Fail over immediately on 429 quota/rate-limit or 404/503
                  if ([404, 429, 500, 503].includes(apiRes.status)) continue
                  throw new Error(lastError)
                }

                const result = await apiRes.json()
                const part = result?.candidates?.[0]?.content?.parts?.[0]
                const audioData = part?.inlineData?.data
                const mimeType =
                  part?.inlineData?.mimeType || 'audio/L16;rate=24000'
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
                fs.mkdirSync(cacheDir, { recursive: true })
                fs.writeFileSync(cacheFile, payloadStr, 'utf8')
                return payloadStr
              }
              throw new Error(lastError)
            })().finally(() => {
              inFlight.delete(cacheKey)
            })
            inFlight.set(cacheKey, job)
          }

          const payloadStr = await job
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          res.end(payloadStr)
        } catch (err) {
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              error: err?.message || 'Gemini TTS synthesis failed',
            })
          )
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), geminiTtsMiddleware(env)],
    optimizeDeps: {
      exclude: ['@met4citizen/talkinghead'],
    },
    server: {
      host: true,
      allowedHosts: true,
    },
  }
})