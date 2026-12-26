import { useState } from 'react'
import { submitPrediction } from '../services/predictionService.js'
import { getErrorMessage } from '../utils/errors.js'
import { EmptyState } from './StatusView.jsx'

function PredictionPanel({ match }) {
  const [submitting, setSubmitting] = useState(false)
  const [bucket, setBucket] = useState('0-5')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const innings = match.innings?.find((item) => item.number === match.currentInnings?.number)
    || match.innings?.at(-1)
  const inningsNumber = innings?.number || 1
  const over = Number.parseInt(innings?.overs || '0', 10) || 0

  async function handleVote(event) {
    event.preventDefault()
    if (submitting) return

    setSubmitting(true)
    setMessage('')
    setError('')
    try {
      const result = await submitPrediction(match.id, { innings: inningsNumber, over, bucket })
      setMessage(result.message || 'Your prediction has been recorded.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section aria-labelledby="prediction-heading" className="panel data-panel">
      <div className="panel-heading">
        <div>
          <p className="panel-kicker">Have your say</p>
          <h2 id="prediction-heading">Match prediction</h2>
        </div>
        <span className="panel-icon" aria-hidden="true">↗</span>
      </div>
      {innings ? (
        <form className="prediction-options" onSubmit={handleVote}>
          <p className="prediction-question">How many runs will be scored in over {over + 1}?</p>
          <label htmlFor="prediction-bucket">Runs in the over</label>
          <select
            id="prediction-bucket"
            onChange={(event) => setBucket(event.target.value)}
            value={bucket}
          >
            <option value="0-5">0–5 runs</option>
            <option value="6-10">6–10 runs</option>
            <option value="11+">11 or more runs</option>
          </select>
          <button className="button button-green" disabled={submitting} type="submit">
            {submitting ? 'Submitting…' : 'Predict over'}
          </button>
          {message && <p className="form-success" role="status">{message}</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <p className="prediction-footnote">Predictions lock when the over begins.</p>
        </form>
      ) : <EmptyState title="Predictions aren’t open" message="This match has no active innings." />}
    </section>
  )
}

export default PredictionPanel
