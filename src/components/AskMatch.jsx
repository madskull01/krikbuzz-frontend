import { useState } from 'react'
import { askMatch } from '../services/chatService.js'
import { getErrorMessage } from '../utils/errors.js'

function AskMatch({ matchId }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const text = question.trim()
    if (!text || loading) return

    setLoading(true)
    setError('')
    setAnswer('')
    try {
      const result = await askMatch(matchId, { question: text })
      setAnswer(result.answer || 'The match service returned no answer.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section aria-labelledby="ask-match-heading" className="panel data-panel ask-match">
      <div className="panel-heading">
        <div>
          <p className="panel-kicker">Get the context</p>
          <h2 id="ask-match-heading">Ask the match</h2>
        </div>
        <span aria-hidden="true" className="panel-icon">✳</span>
      </div>
      <p className="ask-copy">Ask about the score, players or match situation.</p>
      <form className="ask-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="match-question">Your question</label>
        <textarea id="match-question" maxLength={300} onChange={(event) => setQuestion(event.target.value)} placeholder="Why is the required run rate rising?" rows="2" value={question} />
        <button className="button button-green" disabled={loading || !question.trim()} type="submit">{loading ? 'Thinking…' : 'Ask question'}</button>
      </form>
      {error && <p className="form-error" role="alert">{error}</p>}
      {answer && <div className="answer-card" role="status"><strong>Match insight</strong><p>{answer}</p></div>}
    </section>
  )
}

export default AskMatch
