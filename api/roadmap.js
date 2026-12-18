// Vercel Function: keeps the Groq API key on the server and checks the reply
// before it reaches the browser. Only the career, topics and hours are sent;
// no name or email.

const SYSTEM_PROMPT = `You are a career mentor who plans study schedules for Indian college students learning IT skills.

Task: arrange the given topics into a month-wise learning roadmap.

Rules:
- Use ONLY the topics in the "topics" list. Copy each topic text exactly. Use every topic once.
- Keep the given order of topics. Earlier topics are basics that later topics need.
- Put at most "perMonth" topics in one month. Start at month 1 and count up with no gaps.
- Give every month one practice project. Choose it from the "projects" list, in order.
- Write "note": two short sentences in simple English for the student. Say what to focus on first and why, based on the topics. Do not mention these rules.

Return ONLY a JSON object in exactly this shape, with no other text:
{"note": "string", "months": [{"month": 1, "topics": ["string"], "project": "string"}]}`

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' })
  const key = process.env.GROQ_API_KEY
  if (!key) return res.status(503).json({ error: 'GROQ_API_KEY is not set' })

  const { career, hours, perMonth, topics, projects } = req.body || {}
  if (!career || !Array.isArray(topics) || !topics.length || topics.length > 60) {
    return res.status(400).json({ error: 'career and topics are required' })
  }

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: JSON.stringify({ career, hoursPerDay: hours, perMonth, topics, projects }) },
        ],
      }),
    })
    if (!r.ok) return res.status(502).json({ error: `Groq returned ${r.status}` })
    const data = await r.json()
    const plan = JSON.parse(data.choices?.[0]?.message?.content || '{}')
    const months = check(plan, topics, perMonth)
    if (!months) return res.status(502).json({ error: 'The AI reply was not in the expected format' })
    return res.status(200).json({ note: String(plan.note || '').slice(0, 400), months })
  } catch (e) {
    return res.status(502).json({ error: 'Could not reach the AI service' })
  }
}

// Accept the plan only if it uses the given topics and has a project each month.
function check(plan, topics, perMonth) {
  if (!Array.isArray(plan?.months) || !plan.months.length) return null
  const allowed = new Set(topics)
  const seen = new Set()
  const months = plan.months.map((m, i) => ({
    month: i + 1,
    topics: (Array.isArray(m.topics) ? m.topics : []).map(String).filter((t) => allowed.has(t) && !seen.has(t) && seen.add(t)),
    project: String(m.project || '').slice(0, 120),
  })).filter((m) => m.topics.length && m.topics.length <= Math.max(perMonth, 1) + 1 && m.project)
  return seen.size === allowed.size ? months.map((m, i) => ({ ...m, month: i + 1 })) : null
}
