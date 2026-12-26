import { EmptyState } from './StatusView.jsx'

function CurrentBowler({ bowler }) {
  return (
    <section aria-labelledby="bowler-heading" className="panel data-panel">
      <div className="panel-heading">
        <div>
          <p className="panel-kicker">With the ball</p>
          <h2 id="bowler-heading">Current bowler</h2>
        </div>
      </div>
      {bowler ? (
        <div className="bowler-summary">
          <div className="bowler-identity">
            <span className="bowler-avatar">{bowler.name?.slice(0, 1) || '—'}</span>
            <div>
              <strong>{bowler.name || 'Bowler'}</strong>
              <span>Current spell</span>
            </div>
          </div>
          <div className="bowler-figures">
            <span><b>{bowler.overs ?? '—'}</b><small>OVERS</small></span>
            <span><b>{bowler.maidens ?? '—'}</b><small>MAIDENS</small></span>
            <span><b>{bowler.runs ?? '—'}–{bowler.wickets ?? '—'}</b><small>W–R</small></span>
            <span><b>{bowler.economy ?? '—'}</b><small>ECON</small></span>
          </div>
        </div>
      ) : <EmptyState title="Bowler data unavailable" message="Bowling figures will appear when supplied by the match feed." />}
    </section>
  )
}

export default CurrentBowler
