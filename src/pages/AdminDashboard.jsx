import { EmptyState, ErrorState, LoadingSkeleton } from '../components/StatusView.jsx'
import useApiResource from '../hooks/useApiResource.js'
import { getMatches } from '../services/matchService.js'

function AdminDashboard() {
  const { data, loading, error, reload } = useApiResource(getMatches)
  const matches = data || []

  return (
    <div className="page-container">
      <div className="page-heading admin-heading">
        <div><p className="eyebrow">Operations</p><h1 className="page-title">Admin dashboard</h1><p className="page-subtitle">Monitor matches currently available in the backend feed.</p></div>
        <button className="button button-quiet button-small" onClick={reload} type="button">Refresh data</button>
      </div>
      {loading ? <LoadingSkeleton rows={4} /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <>
          <section aria-labelledby="admin-matches-heading" className="panel admin-table-panel">
            <div className="panel-heading"><div><p className="panel-kicker">Feed management</p><h2 id="admin-matches-heading">Matches</h2></div></div>
            {matches.length ? (
              <div className="table-scroll">
                <table className="stats-table admin-table">
                  <thead><tr><th>FIXTURE</th><th>STATUS</th><th>VENUE</th></tr></thead>
                  <tbody>
                    {matches.map((match) => (
                      <tr key={match.id}>
                        <td className="player-name">{match.name || match.competition?.name || match.competition || match.id}</td>
                        <td>{match.status || '—'}</td>
                        <td>{match.venue || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <EmptyState title="No fixtures to manage" message="Fixtures appear here when the backend has match records." />}
          </section>
        </>
      )}
    </div>
  )
}

export default AdminDashboard
