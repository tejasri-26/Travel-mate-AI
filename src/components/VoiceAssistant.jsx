import { useMemo, useState } from 'react'
import { Mic, MicOff, Volume2 } from 'lucide-react'

const SpeechRecognition = typeof window !== 'undefined'
  ? window.SpeechRecognition || window.webkitSpeechRecognition
  : null

function speak(text) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = 0.92
  utterance.pitch = 1
  window.speechSynthesis.speak(utterance)
}

export default function VoiceAssistant() {
  const [listening, setListening] = useState(false)
  const [lastCommand, setLastCommand] = useState('')
  const supported = Boolean(SpeechRecognition)

  const recognition = useMemo(() => {
    if (!supported) return null
    const instance = new SpeechRecognition()
    instance.continuous = false
    instance.interimResults = false
    instance.lang = 'en-IN'
    instance.onresult = (event) => {
      const command = event.results?.[0]?.[0]?.transcript || ''
      setLastCommand(command)
      const clean = command.toLowerCase()
      if (clean.includes('safety')) window.location.href = '/safety'
      else if (clean.includes('planner') || clean.includes('plan')) window.location.href = '/planner'
      else if (clean.includes('saved')) window.location.href = '/saved'
      else if (clean.includes('admin')) window.location.href = '/admin'
      else if (clean.includes('help')) speak('Say open safety, open planner, open saved plans, or read page.')
      else if (clean.includes('read')) speak(document.body.innerText.slice(0, 900))
      else speak('Command not recognized. Say help for available voice commands.')
    }
    instance.onend = () => setListening(false)
    return instance
  }, [supported])

  function start() {
    if (!supported || !recognition) {
      speak('Voice recognition is not supported in this browser. Screen reader labels are still available.')
      return
    }
    setListening(true)
    recognition.start()
  }

  function readHelp() {
    speak('TravelMate accessibility assistant. You can use keyboard tab navigation, browser screen reader, and voice commands. Say open safety, open planner, open saved plans, or read page.')
  }

  return (
    <div className="fixed bottom-5 left-5 z-[55] flex flex-col items-start gap-2">
      {lastCommand && <p className="rounded-2xl border border-cyan-400/20 bg-slate-950 px-3 py-2 text-xs font-bold text-cyan-100">Heard: {lastCommand}</p>}
      <div className="flex gap-2">
        <button
          className="rounded-full border border-cyan-400/30 bg-slate-950 p-3 text-cyan-100 shadow-glow"
          onClick={start}
          aria-label="Start voice command assistant"
          title="Voice command assistant"
        >
          {listening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        <button
          className="rounded-full border border-cyan-400/30 bg-slate-950 p-3 text-cyan-100 shadow-glow"
          onClick={readHelp}
          aria-label="Read accessibility help"
          title="Read accessibility help"
        >
          <Volume2 size={20} />
        </button>
      </div>
    </div>
  )
}
