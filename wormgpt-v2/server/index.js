import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import OpenAI from 'openai'

const app = express()
const port = Number(process.env.PORT || 8787)
const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json({ limit: '1mb' }))

app.get('/health', (_req, res) => res.json({ ok: true, configured: Boolean(client) }))

app.post('/api/chat', async (req, res) => {
  try {
    if (!client) return res.status(503).json({ error: 'Server API key is not configured.' })
    const messages = req.body?.messages
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
      return res.status(400).json({ error: 'Provide between 1 and 40 messages.' })
    }
    const normalized = messages.map(m => {
      if (!['user', 'assistant'].includes(m?.role) || typeof m?.content !== 'string') {
        throw new Error('Invalid message format.')
      }
      return { role: m.role, content: m.content.slice(0, 12000) }
    })
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-4.1',
      instructions: 'You are WORMGPT V2, a capable, direct, safety-conscious personal AI assistant. Help with programming, cybersecurity education, research, and problem solving. Do not claim to have performed actions you have not performed. Ask before consequential external actions. Never request passwords, API keys, or verification codes.',
      input: normalized
    })
    res.json({ output: response.output_text || '' })
  } catch (error) {
    console.error('chat_error', error?.message || 'unknown')
    res.status(500).json({ error: 'The assistant request failed. Check server logs and model access.' })
  }
})

app.listen(port, () => console.log(`WORMGPT API listening on ${port}`))
