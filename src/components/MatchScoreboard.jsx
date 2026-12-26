import TeamScore from './TeamScore.jsx'

function MatchScoreboard({ match }) {
  const innings = match.innings || []
  const currentInningsNumber = match.currentInnings?.number
  const currentIndex = Number.isInteger(currentInningsNumber)
    ? currentInningsNumber - 1
    : Math.max(innings.length - 1, 0)
  const status = match.status || 'Match status unavailable'
  const isLive = status.toUpperCase() === 'LIVE' || status.toUpperCase() === 'IN_PROGRESS'

  return (
    <section aria-label="Match score" className="scoreboard panel">
      <div className="scoreboard-topline">
        <div>
          <p className="match-competition">{match.competition?.name || match.competition || 'Match centre'}</p>
          <p className="match-venue">{match.venue || 'Venue unavailable'}</p>
        </div>
        <span className={`match-status${isLive ? ' is-live' : ''}`}>
          {isLive && <i aria-hidden="true" className="live-dot" />}
          {status.replaceAll('_', ' ')}
        </span>
      </div>

      <div className="scoreboard-teams">
        {innings.length > 0 ? innings.map((inning, index) => (
          <TeamScore current={index === currentIndex} innings={inning} key={`${inning.team?.id || inning.team?.shortName || 'team'}-${index}`} />
        )) : (
          <div className="no-innings">Live innings scores have not been published.</div>
        )}
      </div>

      <div className="scoreboard-bottom">
        <span>{match.currentInnings?.oversRemaining != null ? `${match.currentInnings.oversRemaining} overs remaining` : 'Ball-by-ball updates'}</span>
        {match.currentInnings?.target != null && <span>Target <b>{match.currentInnings.target}</b></span>}
        {match.currentInnings?.requiredRunRate != null && <span>Required RR <b>{match.currentInnings.requiredRunRate}</b></span>}
      </div>
    </section>
  )
}

export default MatchScoreboard
