import { useCallback } from 'react'
import useApiResource from '../hooks/useApiResource.js'
import { EmptyState, ErrorState, LoadingSkeleton } from './StatusView.jsx'
import { getMatchLeaderboard } from '../services/matchService.js'

function Leaderboard({ matchId }) {
  const fetchLeaderboard = useCallback(
    (signal) => matchId ? getMatchLeaderboard(matchId, signal) : Promise.resolve([]),
    [matchId],
  )
  const { data, loading, error, reload } = useApiResource(fetchLeaderboard)
  const entries = data || []

  return (
    <section aria-labelledby="leaderboard-heading" className="panel data-panel">
      <div className="panel-heading">
        <div>
          <p className="panel-kicker">Fan community</p>
          <h2 id="leaderboard-heading">Leaderboard</h2>
        </div>
      </div>
      {loading ? <LoadingSkeleton rows={3} /> : error ? <ErrorState message={error} onRetry={reload} /> : entries.length ? (
        <ol className="leaderboard-list">
          {entries.map((entry, index) => (
            <li className="leaderboard-entry" key={entry.userId || entry.id || entry.name}>
              <span className={`leaderboard-rank${index < 3 ? ' top-rank' : ''}`}>{entry.rank ?? index + 1}</span>
              <span className="leaderboard-avatar">{entry.name?.slice(0, 1) || '?'}</span>
              <span className="leaderboard-name">{entry.name || 'Fan'}</span>
              <span className="leaderboard-points">{entry.points ?? '—'} <small>pts</small></span>
            </li>
          ))}
        </ol>
      ) : <EmptyState
        title={matchId ? 'Leaderboard is empty' : 'Open a match first'}
        message={matchId ? 'Fan points will show here when available.' : 'The leaderboard is available from a match centre.'}
      />}
    </section>
  )
}

export default Leaderboard
