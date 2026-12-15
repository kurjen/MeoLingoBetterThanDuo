import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const GEMINI_TTS_MODELS = [
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-flash-preview-tts',
  'gemini-2.5-pro-preview-tts',
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
]

const TTS_CACHE_VERSION = 'v3-clean-text'
const DEFAULT_QUOTA_COOLDOWN_SEC = 60

async function readRetryAfterSec(apiRes) {
  const header = Number(apiRes.headers.get('retry-after'))
  if (Number.isFinite(header) && header > 0) return Math.ceil(header)
  try {
    const body = await apiRes.json()
    const retryInfo = (body?.error?.details || []).find((d) => d?.retryDelay)
    const seconds = parseFloat(retryInfo?.retryDelay)
    if (Number.isFinite(seconds) && seconds > 0) return Math.ceil(seconds)
  } catch {}
  return DEFAULT_QUOTA_COOLDOWN_SEC
}

function geminiTtsMiddleware(env) {
  const cacheDir = path.resolve(process.cwd(), '.tts-cache')
  const inFlight = new Map()
  let quotaBlockedUntil = 0

  const sendQuotaExceeded = (res) => {
    res.statusCode = 429
    res.setHeader('Content-Type', 'application/json')
    res.end(
      JSON.stringify({
        error: 'Gemini TTS quota exceeded',
        quotaExceeded: true,
        retryAfterSec: Math.max(1, Math.ceil((quotaBlockedUntil - Date.now()) / 1000)),
      })
    )
  }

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

          const cacheKey = crypto
            .createHash('sha256')
            .update(`${TTS_CACHE_VERSION}:${voiceName}:${text}`)
            .digest('hex')
          const cacheFile = path.join(cacheDir, `${cacheKey}.json`)

          // 1. Instant disk cache hit (0 API quota, <5ms)
          if (fs.existsSync(cacheFile)) {
            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(fs.readFileSync(cacheFile, 'utf8'))
            return
          }

          // Skip Google entirely while the quota cooldown is active
          if (Date.now() < quotaBlockedUntil) {
            sendQuotaExceeded(res)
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
                            text,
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

                if (apiRes.status === 429) {
                  const retryAfterSec = await readRetryAfterSec(apiRes)
                  quotaBlockedUntil = Date.now() + retryAfterSec * 1000
                  const quotaErr = new Error(`${model}: HTTP 429`)
                  quotaErr.quotaExceeded = true
                  throw quotaErr
                }
                if (!apiRes.ok) {
                  lastError = `${model}: HTTP ${apiRes.status}`
                  if ([404, 500, 503].includes(apiRes.status)) continue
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
          if (err?.quotaExceeded) {
            sendQuotaExceeded(res)
            return
          }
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