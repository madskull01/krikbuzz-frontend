import { Link } from 'react-router-dom'
import Leaderboard from '../components/Leaderboard.jsx'
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/StatusView.jsx'
import useApiResource from '../hooks/useApiResource.js'
import { useAuth } from '../hooks/useAuth.js'
import { getMatches } from '../services/matchService.js'

function Dashboard() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useApiResource(getMatches, { refreshInterval: 20000 })
  const matches = data || []

  return (
    <div className="page-container">
      <div className="page-heading">
        <p className="eyebrow">Your matchday</p>
        <h1 className="page-title">Welcome back{user?.name ? `, ${user.name}` : ''}.</h1>
        <p className="page-subtitle">Live cricket and your fan community, in one place.</p>
      </div>
      <div className="dashboard-layout">
        <section aria-labelledby="dashboard-live-heading" className="dashboard-main">
          <div className="section-title-row">
            <div><p className="panel-kicker">Live from the grounds</p><h2 id="dashboard-live-heading">Live matches</h2></div>
            <Link className="button button-quiet button-small" to="/">Open match centre</Link>
          </div>
          {loading ? <LoadingSkeleton rows={3} /> : error ? <ErrorState message={error} onRetry={reload} /> : matches.length ? (
            <div className="dashboard-match-list">
              {matches.map((match) => (
                <Link className="dashboard-match-card" key={match.id} to={`/match/${encodeURIComponent(match.id)}`}>
                  <div className="dashboard-match-top">
                    <span className={`match-status${match.status === 'LIVE' ? ' is-live' : ''}`}>
                      {match.status === 'LIVE' && <i className="live-dot" />}
                      {match.status || 'Status unavailable'}
                    </span>
                    <span>{match.competition?.name || match.competition || 'Live fixture'}</span>
                  </div>
                  <div className="dashboard-match-teams">
                    {(match.innings || []).map((inning, index) => (
                      <span key={`${inning.team?.id || inning.team?.shortName || 'team'}-${index}`}>
                        <b>{inning.team?.shortName || inning.team?.name || 'Team'}</b>
                        <strong>{inning.runs ?? '—'}/{inning.wickets ?? '—'}</strong>
                        <small>{inning.overs ?? '—'} ov</small>
                      </span>
                    ))}
                    {!match.innings?.length && <span><b>Score details pending</b></span>}
                  </div>
                  <div className="dashboard-match-bottom"><span>{match.venue || 'Venue unavailable'}</span><span className="text-arrow">Match centre →</span></div>
                </Link>
              ))}
            </div>
          ) : <EmptyState title="No live matches right now" message="Fixtures will appear here when the backend match feed is active." />}
        </section>
        <aside className="dashboard-aside">
          <Leaderboard matchId={matches[0]?.id} />
          <div className="panel quick-tip">
            <span className="panel-kicker">Stay in the game</span>
            <h2>Follow every ball.</h2>
            <p>Open any live match for commentary, player stats, fan predictions and chat.</p>
            <Link className="button button-green" to="/">Explore live scores</Link>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default Dashboard
