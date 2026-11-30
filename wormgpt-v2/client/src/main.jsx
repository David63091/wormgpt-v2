import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Bot, Send, Mic, Volume2, Shield, Menu, Plus, Paperclip } from 'lucide-react'
import './style.css'

function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'WORMGPT V2 online. I can help with coding, research, learning, and file analysis. What are we working on?' }
  ])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [voiceOn, setVoiceOn] = useState(false)
  const endRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, busy])
  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})
  }, [])

  async function send(text = input) {
    const prompt = text.trim()
    if (!prompt || busy) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: prompt }])
    setBusy(true)
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8787'}/api/chat`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, { role: 'user', content: prompt }] })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Request failed')
      setMessages(prev => [...prev, { role: 'assistant', content: data.output || 'No response received.' }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Connection error: ${err.message}. Check that the API server is running and configured.` }])
    } finally { setBusy(false) }
  }

  function listen() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) { alert('Speech recognition is not supported in this browser. Try a supported browser.'); return }
    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.onresult = e => setInput(e.results[0][0].transcript)
    recognition.onerror = () => setVoiceOn(false)
    recognition.onend = () => setVoiceOn(false)
    setVoiceOn(true)
    recognition.start()
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 1
    window.speechSynthesis.speak(utterance)
  }

  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Bot size={22}/></div><div><b>WORMGPT</b><small>V2 // PERSONAL AI</small></div></div>
      <button className="new-chat" onClick={() => setMessages([{role:'assistant',content:'New session initialized. What can I help you build?'}])}><Plus size={17}/> New session</button>
      <div className="side-label">WORKSPACE</div>
      <div className="side-item active">◈ <span>Assistant</span></div>
      <div className="side-item">⌘ <span>Code lab</span></div>
      <div className="side-item">▤ <span>File analysis</span></div>
      <div className="side-bottom"><Shield size={15}/> <span>API key stays on server</span></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="mobile-menu"><Menu/></button><div><span className="status-dot"/> SYSTEM READY</div><span className="model">OPENAI API · SERVER CONNECTED</span></header>
      <section className="hero">
        <div className="eyebrow">PERSONAL INTELLIGENCE SYSTEM</div>
        <h1>Think beyond<span>.</span></h1>
        <p>Your workspace for ideas, code, research, and problem-solving.</p>
      </section>
      <section className="conversation">
        {messages.map((m,i) => <div className={`message ${m.role}`} key={i}>
          <div className="avatar">{m.role === 'assistant' ? <Bot size={17}/> : 'YOU'}</div>
          <div className="bubble"><div className="role-name">{m.role === 'assistant' ? 'WORMGPT' : 'YOU'}</div><div className="message-text">{m.content}</div>
            {m.role === 'assistant' && <button className="speak" onClick={() => speak(m.content)}><Volume2 size={14}/> Listen</button>}
          </div>
        </div>)}
        {busy && <div className="typing"><span/> <span/> <span/> Processing request…</div>}
        <div ref={endRef}/>
      </section>
      <div className="composer-wrap">
        <div className="composer">
          <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}} placeholder="Message WORMGPT V2…" rows="1"/>
          <div className="composer-actions"><span className="hint"><Shield size={12}/> Avoid sharing secrets or passwords</span><div><button className={`icon-btn ${voiceOn?'recording':''}`} onClick={listen} aria-label="Voice input"><Mic size={18}/></button><button className="send" onClick={()=>send()} disabled={busy || !input.trim()} aria-label="Send"><Send size={17}/></button></div></div>
        </div>
        <div className="disclaimer">AI can make mistakes. Verify important information.</div>
      </div>
    </main>
  </div>
}
createRoot(document.getElementById('root')).render(<App />)
