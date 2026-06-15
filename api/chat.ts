import type { VercelRequest, VercelResponse } from '@vercel/node'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers — required for local `vercel dev` (different ports)
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  // Handle preflight
  if (req.method === 'OPTIONS') return res.status(200).end()

  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // Validate API key is configured
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured on the server.' })
  }

  // Safely parse body — guards against malformed JSON
  let node: any, query: string
  try {
    ;({ node, query } = req.body ?? {})
  } catch {
    return res.status(400).json({ error: 'Invalid JSON body.' })
  }

  if (!node || !query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Missing required fields: node (object) and query (string).' })
  }

  // Sanitise query length
  const safeQuery = query.slice(0, 500)

  const systemPrompt = `You are the Nexus AI Co-pilot, an expert research assistant embedded in the Project Nexus university knowledge graph. You have deep knowledge of academic research operations, lab management, compliance, and grant processes. Be concise, precise, and helpful. Speak in present tense about the entity.`

  const userPrompt = `Here is the knowledge graph node the user is viewing:\n\n${JSON.stringify(node, null, 2)}\n\nUser question: "${safeQuery}"\n\nAnswer in 2–4 sentences. Be specific to the node's context. If asking about compliance, reference the relevant SOP type. If about collaboration, suggest related departments.`

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      return res.status(response.status).json({ error: `Anthropic API error: ${errText}` })
    }

    const data = await response.json()
    const text = data.content?.[0]?.text ?? 'No response received.'
    return res.status(200).json({ answer: text })

  } catch (err: any) {
    return res.status(500).json({ error: `Server error: ${err?.message ?? 'Unknown error'}` })
  }
}
