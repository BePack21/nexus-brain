import { useState, useRef, useEffect, useCallback } from 'react'
import type { NodeObject, ChatMessage } from '../types'

const TYPE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'University Hub': { bg: 'rgba(255,255,255,0.08)', text: '#ffffff',  border: 'rgba(255,255,255,0.25)' },
  'Department':     { bg: 'rgba(79,142,247,0.14)',  text: '#7EB3FF',  border: 'rgba(79,142,247,0.3)'   },
  'Research Lab':   { bg: 'rgba(52,211,153,0.12)',  text: '#34D399',  border: 'rgba(52,211,153,0.3)'   },
  'SOP':            { bg: 'rgba(245,158,11,0.12)',  text: '#FBBF24',  border: 'rgba(245,158,11,0.3)'   },
  'AI Agent':       { bg: 'rgba(192,132,252,0.12)', text: '#C084FC',  border: 'rgba(192,132,252,0.3)'  },
  'Project':        { bg: 'rgba(251,113,133,0.10)', text: '#FB7185',  border: 'rgba(251,113,133,0.3)'  },
}

const SUGGESTIONS: Record<string, string[]> = {
  'Research Lab':   ['What are the compliance rules?', 'Who leads this lab?', 'What grants are active?'],
  'SOP':            ['Summarize this SOP', 'What are the key steps?', 'Who does this apply to?'],
  'AI Agent':       ['What can this agent do?', 'How is it integrated?', 'What data does it access?'],
  'Department':     ['What labs are in this dept?', 'What is the research focus?', 'Key achievements?'],
  'Project':        ['What is the current status?', 'Who are the collaborators?', 'What is the timeline?'],
  'University Hub': ['What departments exist?', 'How many active projects?', 'What is the research focus?'],
}

// Calls our secure Vercel serverless function — API key never touches the browser
async function askBrainContext(node: NodeObject, query: string): Promise<string> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ node, query }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(err.error ?? `HTTP ${response.status}`)
  }

  const data = await response.json()
  return data.answer ?? 'No response received.'
}

interface Props {
  node: NodeObject
  onClose: () => void
}

export default function Sidebar({ node, onClose }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const typeStyle = TYPE_COLORS[node.type] ?? TYPE_COLORS['Department']
  const suggestions = SUGGESTIONS[node.type] ?? []

  // Reset chat when a different node is selected
  useEffect(() => {
    setMessages([])
    setInput('')
    setError(null)
    setTimeout(() => inputRef.current?.focus(), 300)
  }, [node.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = useCallback(async (text?: string) => {
    const query = (text ?? input).trim()
    if (!query || loading) return

    setInput('')
    setError(null)
    setMessages(prev => [...prev, { role: 'user', content: query }])
    setLoading(true)

    try {
      const answer = await askBrainContext(node, query)
      setMessages(prev => [...prev, { role: 'assistant', content: answer }])
    } catch (err: any) {
      setError(err.message ?? 'Failed to reach the AI co-pilot.')
    } finally {
      setLoading(false)
    }
  }, [input, loading, node])

  return (
    <div
      className="sidebar-enter"
      style={{
        position: 'absolute', top: 0, right: 0, bottom: 0,
        width: 340, zIndex: 20,
        display: 'flex', flexDirection: 'column',
        background: 'rgba(9, 12, 20, 0.94)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderLeft: '1px solid rgba(78, 142, 247, 0.14)',
      }}
    >
      {/* ── Header ────────────────────────────────────── */}
      <div style={{
        padding: '18px 18px 14px',
        borderBottom: '1px solid rgba(78,142,247,0.1)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{
            fontSize: 10, fontWeight: 500, letterSpacing: '0.09em',
            padding: '3px 9px', borderRadius: 99,
            background: typeStyle.bg,
            color: typeStyle.text,
            border: `1px solid ${typeStyle.border}`,
            fontFamily: 'JetBrains Mono, monospace',
          }}>
            {node.type.toUpperCase()}
          </span>
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            style={{
              background: 'none',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 6, width: 26, height: 26,
              cursor: 'pointer', color: '#5B7AB0',
              fontSize: 14, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = '#fff' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#5B7AB0' }}
          >✕</button>
        </div>

        <h2 style={{ fontSize: 19, fontWeight: 600, color: '#E8EDF7', margin: '0 0 8px', lineHeight: 1.25 }}>
          {node.name}
        </h2>
        <p style={{ fontSize: 13, color: '#6B85A8', lineHeight: 1.65, margin: 0 }}>
          {node.description}
        </p>

        {/* Meta pills */}
        <div style={{ marginTop: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { label: 'ID', val: node.id },
            { label: 'Group', val: `G${node.group}` },
            { label: 'Weight', val: String(node.val) },
          ].map(({ label, val }) => (
            <div key={label} style={{
              padding: '2px 8px', borderRadius: 5,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
            }}>
              <span style={{ fontSize: 10, color: '#4A6080', fontFamily: 'JetBrains Mono, monospace' }}>{label}: </span>
              <span style={{ fontSize: 10, color: '#8BA3C7', fontFamily: 'JetBrains Mono, monospace' }}>{val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Chat area ─────────────────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>

        {/* Suggested prompts (only when no messages yet) */}
        {messages.length === 0 && (
          <div>
            <p style={{
              fontSize: 10, color: '#3D567A',
              fontFamily: 'JetBrains Mono, monospace',
              letterSpacing: '0.08em', marginBottom: 10,
            }}>ASK THE CO-PILOT</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {suggestions.map(s => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  style={{
                    background: 'rgba(79,142,247,0.06)',
                    border: '1px solid rgba(79,142,247,0.14)',
                    borderRadius: 8, padding: '8px 12px',
                    color: '#5B8FCC', fontSize: 12, cursor: 'pointer',
                    textAlign: 'left', fontFamily: 'Space Grotesk, sans-serif',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(79,142,247,0.13)'; e.currentTarget.style.color = '#90BEFF' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(79,142,247,0.06)'; e.currentTarget.style.color = '#5B8FCC' }}
                >{s}</button>
              ))}
            </div>
          </div>
        )}

        {/* Message history */}
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '90%', padding: '9px 12px', borderRadius: 10,
              fontSize: 13, lineHeight: 1.65,
              background: msg.role === 'user' ? 'rgba(79,142,247,0.17)' : 'rgba(255,255,255,0.05)',
              color: msg.role === 'user' ? '#A8C8FF' : '#C8D8EC',
              border: msg.role === 'user' ? '1px solid rgba(79,142,247,0.24)' : '1px solid rgba(255,255,255,0.07)',
              borderBottomRightRadius: msg.role === 'user' ? 2 : 10,
              borderBottomLeftRadius: msg.role === 'assistant' ? 2 : 10,
            }}>
              {msg.content}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div style={{ display: 'flex', gap: 5, paddingLeft: 4, paddingTop: 2, alignItems: 'center' }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: 6, height: 6, borderRadius: '50%', background: '#4F8EF7',
                animation: `pulseDot 1.2s ease-in-out ${i * 0.18}s infinite`,
              }} />
            ))}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div style={{
            fontSize: 12, color: '#FB7185', lineHeight: 1.5,
            padding: '8px 12px', borderRadius: 8,
            background: 'rgba(251,113,133,0.08)',
            border: '1px solid rgba(251,113,133,0.2)',
          }}>
            ⚠ {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Input bar ─────────────────────────────────── */}
      <div style={{
        padding: '12px 14px',
        borderTop: '1px solid rgba(78,142,247,0.1)',
        flexShrink: 0, display: 'flex', gap: 8,
      }}>
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
          placeholder="Ask about this node…"
          style={{
            flex: 1, background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(78,142,247,0.15)',
            borderRadius: 8, padding: '8px 12px',
            color: '#C8D8EC', fontSize: 13,
            fontFamily: 'Space Grotesk, sans-serif', outline: 'none',
            transition: 'border-color 0.15s',
          }}
          onFocus={e => { e.currentTarget.style.borderColor = 'rgba(79,142,247,0.4)' }}
          onBlur={e => { e.currentTarget.style.borderColor = 'rgba(78,142,247,0.15)' }}
        />
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
          style={{
            background: input.trim() && !loading ? 'rgba(79,142,247,0.18)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${input.trim() && !loading ? 'rgba(79,142,247,0.35)' : 'rgba(255,255,255,0.07)'}`,
            borderRadius: 8, width: 36, height: 36,
            cursor: input.trim() && !loading ? 'pointer' : 'default',
            color: input.trim() && !loading ? '#4F8EF7' : '#3D567A',
            fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s', flexShrink: 0,
          }}
          aria-label="Send message"
        >↑</button>
      </div>
    </div>
  )
}
