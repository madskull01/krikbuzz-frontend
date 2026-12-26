import { EmptyState } from './StatusView.jsx'

function CurrentBatsmen({ batsmen = [] }) {
  return (
    <section aria-labelledby="batsmen-heading" className="panel data-panel">
      <div className="panel-heading">
        <div>
          <p className="panel-kicker">At the crease</p>
          <h2 id="batsmen-heading">Current batsmen</h2>
        </div>
      </div>
      {batsmen.length ? (
        <div className="table-scroll">
          <table className="stats-table">
            <thead>
              <tr><th>BATTER</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr>
            </thead>
            <tbody>
              {batsmen.map((batter) => (
                <tr key={batter.playerId || batter.id || batter.name}>
                  <td className="player-name">{batter.name || 'Player'}{batter.onStrike && <span className="strike-marker">*</span>}</td>
                  <td>{batter.runs ?? '—'}</td>
                  <td>{batter.balls ?? '—'}</td>
                  <td>{batter.fours ?? '—'}</td>
                  <td>{batter.sixes ?? '—'}</td>
                  <td>{batter.strikeRate ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="Batter data unavailable" message="Current batter stats will appear when supplied by the match feed." />}
    </section>
  )
}

export default CurrentBatsmen
