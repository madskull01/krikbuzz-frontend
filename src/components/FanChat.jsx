import { useState } from 'react'
import { sendChatMessage } from '../services/chatService.js'
import { getErrorMessage } from '../utils/errors.js'
import { EmptyState } from './StatusView.jsx'

function FanChat({ matchId, liveMessages = [] }) {
  const [localMessages, setLocalMessages] = useState([])
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const text = message.trim()
    if (!text || sending) return

    setSending(true)
    setSendError('')
    try {
      const result = await sendChatMessage(matchId, { text })
      const postedMessage = result?.chatMessage
        || result?.chat
        || (result?.message && typeof result.message === 'object' ? result.message : result)
      setLocalMessages((currentMessages) => [
        ...currentMessages,
        {
          ...postedMessage,
          id: postedMessage?.id || `${Date.now()}`,
          userName: postedMessage?.userName || 'You',
          message: postedMessage?.message === text ? postedMessage.message : text,
          createdAt: postedMessage?.createdAt || new Date().toISOString(),
        },
      ])
      setMessage('')
    } catch (requestError) {
      setSendError(getErrorMessage(requestError))
    } finally {
      setSending(false)
    }
  }

  const messages = [
    ...liveMessages,
    ...localMessages.filter((local) => !liveMessages.some((live) => live.id === local.id)),
  ]

  return (
    <section aria-labelledby="fan-chat-heading" className="panel data-panel">
      <div className="panel-heading">
        <div>
          <p className="panel-kicker">Matchday conversation</p>
          <h2 id="fan-chat-heading">Fan chat</h2>
        </div>
        <span className="chat-live-label"><i className="live-dot" /> LIVE</span>
      </div>
      <div aria-live="polite" className="chat-messages">
        {messages.length ? (
          messages.map((item) => (
            <article className="chat-message" key={item.id}>
              <span className="chat-avatar">{item.userName?.slice(0, 1) || '?'}</span>
              <div>
                <div className="chat-meta"><strong>{item.userName || 'Fan'}</strong><time>{item.createdAt ? new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</time></div>
                <p>{item.message}</p>
              </div>
            </article>
          ))
        ) : <EmptyState title="Be the first to join in" message="Start the conversation with other fans." />}
      </div>
      <form className="chat-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="fan-message">Message</label>
        <input id="fan-message" maxLength={500} onChange={(event) => setMessage(event.target.value)} placeholder="Share your match take…" value={message} />
        <button aria-label="Send message" className="button button-green button-small" disabled={sending || !message.trim()} type="submit">
          {sending ? 'Sending…' : 'Send'}
        </button>
      </form>
      {sendError && <p className="form-error chat-error" role="alert">{sendError}</p>}
    </section>
  )
}

export default FanChat
