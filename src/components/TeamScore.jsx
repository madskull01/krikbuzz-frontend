function TeamScore({ innings, current }) {
  const team = innings.team || {}

  return (
    <div className={`team-score-panel${current ? ' is-current' : ''}`}>
      <div className="team-score-heading">
        <span className="team-avatar">{team.shortName || team.name?.slice(0, 3) || '—'}</span>
        <span className="team-full-name">{team.name || 'Team'}</span>
        {current && <span className="batting-tag">BATTING</span>}
      </div>
      <div className="score-main">
        <span>{innings.runs ?? '—'}</span>
        <span className="score-separator">/</span>
        <span>{innings.wickets ?? '—'}</span>
      </div>
      <div className="score-meta">
        <span>{innings.overs ?? '—'} overs</span>
        <span>RR <b>{innings.runRate ?? '—'}</b></span>
      </div>
    </div>
  )
}

export default TeamScore
