import Groq from 'groq-sdk'

const PROMPTS = {
  coach: `You check a manager's draft performance review before it is sent. Scores are 1-5.
Look for: comment contradicting scores, vague claims without examples, remarks about personality or personal life, unexplained jumps from history, no next step.
Never invent facts; use [add example] where one is needed.
Return JSON: {"verdict":"Ready" or "Needs work","issues":[string, max 3],"rewrite":string under 80 words}`,
  plan: `You help an employee act on their review history (scores 1-5). Use only the data given.
Return JSON: {"summary":string under 40 words,"actions":[exactly 3 specific actions for next month]}`,
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' })
  try {
    const { task, data } = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const input = JSON.stringify(data)
    if (!PROMPTS[task] || !input || input.length > 8000) return res.status(400).json({ error: 'Invalid request' })
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
    const out = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      messages: [{ role: 'system', content: PROMPTS[task] }, { role: 'user', content: input }],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    })
    res.status(200).json(JSON.parse(out.choices[0].message.content))
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'AI is unavailable. Check GROQ_API_KEY and try again.' })
  }
}
