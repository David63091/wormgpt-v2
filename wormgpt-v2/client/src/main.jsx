import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Bot, Send, Mic, Volume2, Shield, Menu, Plus, X } from 'lucide-react'
import './style.css'

const welcomeMessage = {
  role: 'assistant',
  content: 'WORMGPT V2 online. I can help with coding, research, learning, and problem solving. What are we working on?'
}

function App() {
  const [messages, setMessages] = useState([welcomeMessage])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [voiceOn, setVoiceOn] = useState(false)
  const [serverReady, setServerReady] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})
  }, [])

  useEffect(() => {
    let active = true
    const checkServer = async () => {
      try {
        const response = await fetch(apiURL('/health'))
        const health = await response.json()
        if (active) setServerReady(response.ok && health.configured)
      } catch {
        if (active) setServerReady(false)
      }
    }
    checkServer()
    const interval = window.setInterval(checkServer, 30000)
    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [])

  function apiURL(path) {
    const base = import.meta.env.VITE_API_URL
    return base ? new URL(path, base).toString() : path
  }

  async function send(text = input) {
    const prompt = text.trim()
    if (!prompt || busy) return
    const nextMessages = [...messages, { role: 'user', content: prompt }]
    setInput('')
    if (inputRef.current) inputRef.current.style.height = 'auto'
    setMessages(nextMessages)
    setBusy(true)
    try {
      const response = await fetch(apiURL('/api/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Request failed')
      setMessages(prev => [...prev, { role: 'assistant', content: data.output || 'No response received.' }])
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Connection error: ${error.message}. Check that the API server is running and configured.`
      }])
    } finally {
      setBusy(false)
      inputRef.current?.focus()
    }
  }

  function listen() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      window.alert('Speech recognition is not supported in this browser.')
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.onresult = event => setInput(event.results[0][0].transcript)
    recognition.onerror = () => setVoiceOn(false)
    recognition.onend = () => setVoiceOn(false)
    setVoiceOn(true)
    recognition.start()
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text))
  }

  function startNewChat() {
    setMessages([welcomeMessage])
    setInput('')
    setMenuOpen(false)
    window.speechSynthesis?.cancel()
    inputRef.current?.focus()
  }

  const connectionLabel = serverReady === null
    ? 'CHECKING SERVER'
    : serverReady
      ? 'SERVER CONNECTED'
      : 'SERVER OFFLINE'

  return <div className="app">
    {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark"><Bot size={22} /></div>
        <div><b>WORMGPT</b><small>V2 // PERSONAL AI</small></div>
        <button className="close-menu" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={18} /></button>
      </div>
      <button className="new-chat" onClick={startNewChat}><Plus size={17} /> New session</button>
      <div className="side-label">WORKSPACE</div>
      <div className="side-item active"><span aria-hidden="true">◈</span><span>Assistant</span></div>
      <div className="side-bottom"><Shield size={15} /> <span>API key stays on server</span></div>
    </aside>
    <main className="main">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu /></button>
        <div className={`connection ${serverReady === false ? 'offline' : ''}`}><span className="status-dot" /> {connectionLabel}</div>
        <span className="model">OPENAI API</span>
      </header>
      <section className="hero">
        <div className="eyebrow">PERSONAL INTELLIGENCE SYSTEM</div>
        <h1>Think beyond<span>.</span></h1>
        <p>Your workspace for ideas, code, research, and problem-solving.</p>
      </section>
      <section className="conversation" aria-live="polite" aria-label="Conversation">
        {messages.map((message, index) => <div className={`message ${message.role}`} key={index}>
          <div className="avatar">{message.role === 'assistant' ? <Bot size={17} /> : 'YOU'}</div>
          <div className="bubble">
            <div className="role-name">{message.role === 'assistant' ? 'WORMGPT' : 'YOU'}</div>
            <div className="message-text">{message.content}</div>
            {message.role === 'assistant' && <button className="speak" onClick={() => speak(message.content)}><Volume2 size={14} /> Listen</button>}
          </div>
        </div>)}
        {busy && <div className="typing" role="status"><span /> <span /> <span /> Processing request…</div>}
        <div ref={endRef} />
      </section>
      <div className="composer-wrap">
        <div className="composer">
          <textarea
            ref={inputRef}
            value={input}
            onChange={event => {
              setInput(event.target.value)
              event.target.style.height = 'auto'
              event.target.style.height = `${Math.min(event.target.scrollHeight, 160)}px`
            }}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                send()
              }
            }}
            placeholder="Message WORMGPT V2…"
            rows="1"
            aria-label="Message WORMGPT"
          />
          <div className="composer-actions">
            <span className="hint"><Shield size={12} /> Avoid sharing secrets or passwords</span>
            <div>
              <button className={`icon-btn ${voiceOn ? 'recording' : ''}`} onClick={listen} aria-label="Voice input"><Mic size={18} /></button>
              <button className="send" onClick={() => send()} disabled={busy || !input.trim()} aria-label="Send"><Send size={17} /></button>
            </div>
          </div>
        </div>
        <div className="disclaimer">AI can make mistakes. Verify important information.</div>
      </div>
    </main>
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
