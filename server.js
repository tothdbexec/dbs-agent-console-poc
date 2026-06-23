import express from 'express'
import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { join, resolve } from 'node:path'

const app = express()
app.use(express.json())

const PORT = Number(process.env.PORT || 8787)
const HOST = process.env.HOST || '127.0.0.1'
const HERMES_BASE_URL = process.env.HERMES_BASE_URL
const HERMES_API_KEY = process.env.HERMES_API_KEY
const HERMES_MODEL = process.env.HERMES_MODEL || 'nod-agent-poc'
const USE_MOCK = process.env.USE_MOCK_HERMES !== 'false' || !HERMES_BASE_URL || !HERMES_API_KEY
const DIST_DIR = resolve('dist')

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, name: 'NOD', mode: USE_MOCK ? 'mock' : 'hermes', model: HERMES_MODEL, host: HOST, port: PORT })
})

app.post('/api/chat', async (req, res) => {
  if (!USE_MOCK) {
    const upstream = await fetch(`${HERMES_BASE_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${HERMES_API_KEY}`,
      },
      body: JSON.stringify({
        model: HERMES_MODEL,
        messages: req.body.messages,
        stream: true,
      }),
    })

    if (!upstream.ok || !upstream.body) {
      res.status(upstream.status).json({ error: 'Hermes upstream unavailable' })
      return
    }

    res.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
    })
    for await (const chunk of upstream.body) res.write(chunk)
    res.end()
    return
  }

  const lastMessage = [...(req.body.messages || [])].reverse().find((message) => message.role === 'user')?.content || ''
  const text = buildMockAnswer(lastMessage)

  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache, no-transform',
    connection: 'keep-alive',
  })

  for (const token of text.split(' ')) {
    res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: `${token} ` } }] })}\n\n`)
    await wait(45)
  }
  res.write('data: [DONE]\n\n')
  res.end()
})

if (existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR))
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) return next()
    res.sendFile(join(DIST_DIR, 'index.html'))
  })
}

function buildMockAnswer(input) {
  const normalized = input.toLowerCase()
  if (normalized.includes('stock') || normalized.includes('cuvée') || normalized.includes('prestige')) {
    return 'NOD // analyse mock : Cuvée Prestige 2021 est sous seuil avec 420 bouteilles pour un seuil de 500. Recommandation créée en attente superviseur ; aucune action automatique.'
  }
  if (normalized.includes('document') || normalized.includes('inventaire')) {
    return 'NOD // documents : 4 éléments factices indexés, dont 2 à relire. Je peux préparer une synthèse interne et la placer dans la file de validation.'
  }
  return 'NOD // stream mock actif. Le proxy parle OpenAI-compatible ; le basculement vers Hermes se fait via HERMES_BASE_URL, HERMES_API_KEY et HERMES_MODEL sans exposer la clé au front.'
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

createServer(app).listen(PORT, HOST, () => {
  console.log(`NOD API/UI listening on http://${HOST}:${PORT} (${USE_MOCK ? 'mock' : 'hermes'})`)
})
