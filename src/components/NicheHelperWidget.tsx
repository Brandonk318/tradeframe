import { ArrowUpRight, Send, X } from 'lucide-react'
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { resolveHelperProfile } from '../services/helperAvatars'
import { answerHelperQuestion, type HelperReply } from '../services/helperBrain'
import type { ClientSite } from '../types/site'
import { HelperAvatar } from './HelperAvatar'

interface ChatItem {
  id: string
  from: 'helper' | 'user'
  text: string
  action?: HelperReply['action']
  suggestions?: string[]
}

interface NicheHelperWidgetProps {
  site: ClientSite
  standalone?: boolean
}

export function NicheHelperWidget({ site, standalone = false }: NicheHelperWidgetProps) {
  const profile = useMemo(
    () =>
      resolveHelperProfile(
        site.microNicheSlug,
        site.parentNiche,
        site.microNicheName,
        site.businessName,
      ),
    [site.microNicheSlug, site.parentNiche, site.microNicheName, site.businessName],
  )

  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatItem[]>(() => [
    {
      id: 'init',
      from: 'helper',
      text: profile.greeting,
      suggestions: profile.quickPrompts,
    },
  ])

  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, open])

  const ask = (question: string) => {
    const clean = question.trim()
    if (!clean) return
    const reply = answerHelperQuestion(site, clean)
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, from: 'user', text: clean },
      {
        id: `h-${Date.now() + 1}`,
        from: 'helper',
        text: reply.text,
        action: reply.action,
        suggestions: reply.suggestions,
      },
    ])
    setInput('')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    ask(input)
  }

  const latestSuggestions = messages[messages.length - 1]?.suggestions ?? profile.quickPrompts

  return (
    <div className={standalone ? 'tf-helper-root tf-helper-fixed' : 'tf-helper-root'}>
      {open ? (
        <section
          className="tf-helper-drawer"
          aria-label={`${profile.mascotName} AI Helper`}
          role="dialog"
        >
          <header className="tf-helper-head">
            <div className="tf-helper-id">
              <div className="tf-helper-av-badge">
                <HelperAvatar kind={profile.kind} size={42} />
              </div>
              <div>
                <strong>
                  {profile.mascotName} · {profile.objectLabel}
                </strong>
                <span>{site.businessName} · Instant Answers</span>
              </div>
            </div>
            <button
              type="button"
              className="tf-helper-close"
              onClick={() => setOpen(false)}
              aria-label="Close helper"
            >
              <X size={16} />
            </button>
          </header>

          <div className="tf-helper-log" ref={logRef}>
            {messages.map((m) => (
              <div key={m.id} className={`tf-msg tf-msg-${m.from}`}>
                <p>{m.text}</p>
                {m.action ? (
                  <a
                    className="tf-msg-link"
                    href={m.action.href}
                    onClick={() => {
                      if (m.action?.href.startsWith('#')) setOpen(false)
                    }}
                  >
                    {m.action.label}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            ))}
          </div>

          <div className="tf-helper-chips">
            {latestSuggestions.map((chip) => (
              <button
                key={chip}
                type="button"
                className="tf-helper-chip"
                onClick={() => ask(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          <form className="tf-helper-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder={`Ask ${profile.mascotName} about ${site.microNicheName.toLowerCase()}...`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" aria-label="Send message">
              <Send size={14} />
            </button>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        className="tf-helper-fab"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="tf-helper-fab-av">
          <HelperAvatar kind={profile.kind} size={44} />
        </span>
        <span className="tf-helper-fab-txt">
          <strong>Ask {profile.mascotName}</strong>
          <span>{profile.objectLabel}</span>
        </span>
      </button>
    </div>
  )
}
