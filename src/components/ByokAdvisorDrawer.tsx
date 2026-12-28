import { useVisibleArea } from '../utils/useVisibleArea.ts'
import { useEffect, useRef, useState } from 'react'
import { Copy, Send, Sparkles, X } from 'lucide-react'
import { t, type Key } from '../../lib/i18n'
import { pastSchool } from '../engine/pathways.ts'
import type { OfflineAdvisorTopic } from '../engine/aiEngine.ts'
import { CoachCards } from './CoachCards'
import { contextToSend, offlineAnswer } from '../engine/coach.ts'
import { callByokAdvisor } from '../engine/byokClient.ts'
import { askPortalCoach } from '../engine/portalCoach.ts'
import { replyParts } from '../engine/replyParts.ts'
import type { AIAnalysisResult, CareerCard, ChatMessage, ByokConfig, Lang, QuizInput } from '../types/career.ts'

/**
 * Under the portal the online coach is the portal's AI: no key, and the portal counts each question. A copy that runs on its own
 * asks with the visitor's own key. The build knows which one it is, and leaves the other way out.
 */
const UNDER_PORTAL = import.meta.env.BUILT_FOR_PORTAL
const ONLINE: Record<'name' | 'hint' | 'send', Key> = UNDER_PORTAL
  ? { name: 'portalCoach', hint: 'portalHint', send: 'sendPortal' }
  : { name: 'ownKeyCoach', hint: 'onlineHint', send: 'sendOnline' }

interface AdvisorProps {
  open: boolean
  lang: Lang
  quiz: QuizInput
  aiResult: AIAnalysisResult | null
  cards: CareerCard[]
  initialCards: CareerCard[]
  compareCards: CareerCard[]
  byok: ByokConfig
  onChangeByok: (next: ByokConfig) => void
  messages: ChatMessage[]
  onAppendMessage: (msg: ChatMessage) => void
  onClearMessages: () => void
  onClose: () => void
}

// Closing the panel also discards the opt-in to online coaching and the attachment.
export function ByokAdvisorDrawer(props: AdvisorProps) {
  return props.open ? <Conversation {...props} /> : null
}

function Conversation({ lang, quiz, aiResult, cards, initialCards, compareCards, byok, onChangeByok, messages,
  onAppendMessage, onClearMessages, onClose }: AdvisorProps) {
  const modal = useVisibleArea<HTMLDialogElement>(true)
  const log = useRef<HTMLDivElement>(null)
  const request = useRef<AbortController | null>(null)
  const [online, setOnline] = useState(false)
  const [selected, setSelected] = useState(initialCards)
  const [includeCards, setIncludeCards] = useState(false)
  const [includeProfile, setIncludeProfile] = useState(false)
  const [draft, setDraft] = useState('')
  const [partial, setPartial] = useState<string | null>(null)
  const [copyMessage, setCopyMessage] = useState<Key>('copySummary')
  const [refusal, setRefusal] = useState<Key | null>(null)
  const locale = lang === 'tc' ? 'zh-HK' : 'en'
  const label = (key: Key) => t(locale, key)
  const busy = partial !== null
  const onlineName = label(ONLINE.name)
  const snapshot = { lang, selected, quiz, aiResult }
  const summary = online ? contextToSend(snapshot, includeCards, includeProfile) : ''
  const preview = online ? summary : contextToSend(snapshot, true, true)
  const afterSchool = pastSchool(quiz.form)
  const university = quiz.form === 'university'
  const topics: [OfflineAdvisorTopic, Key][] = [
    selected.length >= 2 ? ['compare', 'askCompare'] : ['custom', selected.length ? 'askDay' : 'askOpen'],
    ['portfolio', university ? 'askCampus' : afterSchool ? 'askAdult' : 'askProject'],
    ['backup', university ? 'askAlumni' : afterSchool ? 'askSkills' : 'askTraining'],
    ['aiproof', 'askFuture'],
  ]

  useEffect(() => {
    const dialog = modal.current!
    dialog.showModal()
    return () => {
      request.current?.abort()
      request.current = null
      dialog.close()
    }
  }, [modal])
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages.length, partial, refusal])

  const answer = (content: string) => onAppendMessage({
    id: String(Date.now()) + "-assistant", role: 'assistant', content,
    sourceLabel: online ? onlineName : label('localCoach'),
  })
  const submit = async (topic: OfflineAdvisorTopic, question: string) => {
    const prompt = question.trim()
    if (request.current || !prompt) return
    onAppendMessage({ id: String(Date.now()) + "-user", role: 'user', content: prompt })
    setDraft('')
    setRefusal(null)
    if (!online) {
      answer(offlineAnswer(snapshot, cards, topic, prompt))
      return
    }
    const controller = new AbortController()
    request.current = controller
    setPartial('')
    try {
      if (UNDER_PORTAL) {
        const result = await askPortalCoach(summary, prompt, lang, controller.signal)
        if (controller.signal.aborted) return
        if (result.ok) answer(result.reply)
        else {
          setRefusal(result.error)
          setDraft(prompt)
        }
        return
      }
      const result = await callByokAdvisor(byok,summary,[{id:String(Date.now()), role:"user",content:prompt}],lang,controller.signal)
      if (!controller.signal.aborted) answer(result.ok ? result.reply : result.error)
    } catch {
      if (!controller.signal.aborted) answer(label('coachError'))
    } finally {
      if (request.current === controller) {
        request.current = null
        setPartial(null)
      }
    }
  }

  return <dialog ref={modal} id="advisor-drawer" className="drawer-panel quest-advisor"
    aria-labelledby="drawer-title" onCancel={onClose}
    onClick={event => {
      const box = event.currentTarget.getBoundingClientRect()
      if (event.target === event.currentTarget && event.clientX < box.left) onClose()
    }}>
    <header className="drawer-head">
      <div><h2 id="drawer-title"><Sparkles size={18} />{label('advisor')}</h2>
        <small>{label('referencesOptional')}</small>
      </div>
      <button type="button" id="drawer-close-btn" className="icon-pill-btn" onClick={onClose} aria-label={label('closeCoach')}><X size={20} /></button>
    </header>
    <div className="drawer-config">
      <div className="chip-row">
        <button type="button" className={'filter-chip' + (!online ? ' active' : '')} disabled={busy} aria-pressed={!online}
          id="advisor-mode-offline" onClick={() => {setOnline(false); setIncludeProfile(false); setIncludeCards(false)}}>{label('localCoach')}</button>
        <button type="button" className={'filter-chip' + (online ? ' active' : '')} disabled={busy} aria-pressed={online}
          id="advisor-mode-online" onClick={() => setOnline(true)}>{onlineName}</button>
      </div>
      <span>{label(online ? ONLINE.hint : 'localHint')}</span>
      {!UNDER_PORTAL && online && <div className="provider-options">
        <select id="byok-provider-select" disabled={busy} aria-label={lang==="tc"?"供應商":"Provider"} className="select-box" value={byok.provider}
          onChange={e => {
            const provider = e.target.value === "gemini" ? "gemini" : "openai";
            onChangeByok({...byok,provider,apiKey:"",model:provider === "gemini" ? "gemini-2.5-flash" : "gpt-4o-mini"});
          }}>
          <option value="gemini">Gemini</option><option value="openai">OpenAI</option>
        </select>
        <input type="text" className="input-box" disabled={busy} aria-label={lang==="tc"?"模型":"Model"}
          value={byok.model} onChange={e=>onChangeByok({...byok,model:e.target.value})}/>
        {byok.provider==="openai" && <input className="input-box" type="url" style={{gridColumn:"1/-1"}}
          disabled={busy} aria-label="API URL" value={byok.openaiBaseUrl}
          onChange={e=>onChangeByok({...byok,apiKey:"",openaiBaseUrl:e.target.value})}/>}
        <div className="provider-key">
          <input type="password" className="input-box" disabled={busy} autoComplete="off" id="byok-key-input"
            aria-label="API key" placeholder={lang==="tc"?"API 金鑰（只存於本頁記憶體）":"API key (in memory only)"}
            value={byok.apiKey} onChange={e=>onChangeByok({...byok,apiKey:e.target.value})}/>
          {byok.apiKey && <button type="button" className="pill-btn" disabled={busy}
            onClick={()=>onChangeByok({...byok,apiKey:""})}>{lang==="tc"?"清除":"Clear"}</button>}
        </div>
      </div>}
      <CoachCards lang={lang} cards={cards} compareCards={compareCards} selected={selected} disabled={busy}
        onChange={next => {setSelected(next);setIncludeCards(false)}} />
      {online && selected.length > 0 && <label><input type="checkbox" id="advisor-share-cards" checked={includeCards} disabled={busy}
        onChange={event => setIncludeCards(event.currentTarget.checked)} /> {label('attachCards')}</label>}
      {online && aiResult && <label><input type="checkbox" id="advisor-share-profile" checked={includeProfile} disabled={busy}
        onChange={event => setIncludeProfile(event.currentTarget.checked)} /> {label('attachProfile')}</label>}
      {preview &&       <details><summary>{label('summary')}</summary>
        <pre>{preview}</pre>
        <button type="button" className="pill-btn" onClick={async () => {
          try { await navigator.clipboard.writeText(preview); setCopyMessage('copied') }
          catch { setCopyMessage('copyFailure') }
        }}><Copy size={14} />{label(copyMessage)}</button>
      </details>}
    </div>
    <div className="drawer-messages" ref={log} role="log" aria-live="polite">
      {!messages.length && <span>{label(online && selected.length && !includeCards ? 'needContext' : 'ideas')}</span>}
      {messages.map(msg => <div key={msg.id} className={'chat-msg ' + msg.role}>
        {msg.sourceLabel && <span className="chat-meta">{msg.sourceLabel}</span>}
        {msg.role === 'user' ? msg.content : replyParts(msg.content).map((part, at) => at % 2 ? <strong key={at}>{part}</strong> : part)}
      </div>)}
      {busy && <div className="chat-msg assistant">{partial || label('answering')}</div>}
      {refusal && <div className="chat-msg assistant" role="alert">
        {label(refusal)}
        {/* The portal's own page, in a new tab: leaving this one would lose the answers and the conversation. */}
        {refusal === 'noCredit' && <><br /><a href="/credit" target="_blank" rel="noopener noreferrer">
          {label('creditPage')}<span className="reader-only">{label('newTab')}</span></a></>}
      </div>}
    </div>
    <div className="drawer-compose">
      <div className="chip-row">
        {messages.length > 0 && <button type="button" className="pill-btn" disabled={busy} onClick={() => { onClearMessages(); setRefusal(null) }}>{label('clearChat')}</button>}
        {selected.length > 0 && <button type="button" className="filter-chip" id="advisor-quick-pay" disabled={busy}
          onClick={() => online ? setDraft(label('askMoney')) : submit('custom',label('askMoney'))}>{label('askMoney')}</button>}
        {topics.map(([topic, key]) => <button type="button" key={topic} id={'advisor-quick-' + topic}
          className="filter-chip" disabled={busy} onClick={() => online ? setDraft(label(key)) : submit(topic, label(key))}>{label(key)}</button>)}
      </div>
      <form onSubmit={e => { e.preventDefault(); void submit('custom', draft) }}>
        <input id="advisor-chat-input" className="input-box" autoComplete="off" maxLength={4000} value={draft}
          aria-label={label('ask')} placeholder={label('ask')} onChange={e => setDraft(e.currentTarget.value)} />
        {busy ? <button type="button" className="btn-primary" onClick={() => {
          request.current?.abort()
          answer(label('cancelled'))
        }}>{label('stop')}</button> :
          <button id="advisor-send-btn" type="submit" className="btn-primary" disabled={!draft.trim()}
            aria-label={label(online ? ONLINE.send : 'send')}><Send size={17} /></button>}
      </form>
    </div>
  </dialog>
}
