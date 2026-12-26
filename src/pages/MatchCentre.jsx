import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import AskMatch from '../components/AskMatch.jsx'
import BallCommentary from '../components/BallCommentary.jsx'
import CurrentBatsmen from '../components/CurrentBatsmen.jsx'
import CurrentBowler from '../components/CurrentBowler.jsx'
import FanChat from '../components/FanChat.jsx'
import Leaderboard from '../components/Leaderboard.jsx'
import MatchScoreboard from '../components/MatchScoreboard.jsx'
import PredictionPanel from '../components/PredictionPanel.jsx'
import { EmptyState, ErrorState, LoadingSkeleton } from '../components/StatusView.jsx'
import useApiResource from '../hooks/useApiResource.js'
import useLiveMatch from '../hooks/useLiveMatch.js'
import { getMatch, getMatchBalls, getMatches } from '../services/matchService.js'

async function loadMatchDetails(matchId, signal) {
  const [matchResponse, balls] = await Promise.all([
    getMatch(matchId, signal),
    getMatchBalls(matchId, signal),
  ])
  const match = matchResponse?.match || matchResponse || {}
  return {
    ...match,
    commentary: balls.map((ball) => ({
      ...ball,
      id: `ball-${ball.seq}`,
      summary: ball.commentary,
      over: `${ball.over}.${ball.ball}`,
    })),
  }
}

function LiveMatchCentre({ initialMatch }) {
  const matchId = initialMatch.id || 'demo'
  const { match, lastSeq, connectionStatus, error: liveError, chatMessages } = useLiveMatch(
    matchId,
    initialMatch,
  )

  return (
    <div className="page-container">
      <div className="match-page-heading">
        <div>
          <p className="eyebrow"><span className="live-dot" /> Match centre</p>
          <h1 className="page-title">{match.competition?.name || match.competition || 'Live match'}</h1>
          <p className="page-subtitle">Live score, player stats, commentary and the fan conversation.</p>
        </div>
        <div className="match-heading-actions">
          <div className={`connection-indicator status-${connectionStatus}`} role="status">
            <i aria-hidden="true" />
            <span>{connectionStatus.replaceAll('_', ' ')}</span>
            <small>SEQ {lastSeq}</small>
          </div>
          <Link className="button button-quiet button-small back-link" to="/dashboard">My dashboard</Link>
        </div>
      </div>
      {liveError && <p className="websocket-error" role="alert">{liveError}</p>}
      <MatchScoreboard match={match} />
      <div className="match-content-grid">
        <div className="match-main-column">
          <CurrentBatsmen batsmen={match.batsmen || []} />
          <CurrentBowler bowler={match.bowler} />
          <BallCommentary commentary={match.commentary || []} />
        </div>
        <aside className="match-side-column">
          <PredictionPanel match={match} />
          <AskMatch matchId={match.id || matchId} />
          <FanChat matchId={match.id || matchId} liveMessages={chatMessages} />
          <Leaderboard matchId={match.id || matchId} />
        </aside>
      </div>
    </div>
  )
}

function MatchCentre() {
  const { matchId } = useParams()
  const fetchMatchData = useCallback(async (signal) => {
    if (matchId) {
      return loadMatchDetails(matchId, signal)
    }

    const matches = await getMatches(signal)
    if (!matches[0]?.id) {
      return matches
    }

    return [await loadMatchDetails(matches[0].id, signal)]
  }, [matchId])
  const { data, loading, error, reload } = useApiResource(fetchMatchData)
  const match = matchId ? data : data?.[0]

  if (loading) {
    return <div className="page-container"><LoadingSkeleton rows={5} /></div>
  }

  if (error) {
    return <div className="page-container"><ErrorState message={error} onRetry={reload} /></div>
  }

  if (!match) {
    return (
      <div className="page-container">
        <div className="page-heading">
          <p className="eyebrow"><span className="live-dot" /> Match centre</p>
          <h1 className="page-title">The live game, in full view.</h1>
          <p className="page-subtitle">Scores and match details are provided by the Krikbuzz backend.</p>
        </div>
        <EmptyState title="No live match data" message="There are no matches in the backend feed right now." />
        <button className="button button-quiet refresh-button" onClick={reload} type="button">Refresh match feed</button>
      </div>
    )
  }

  return <LiveMatchCentre initialMatch={match} key={match.id || matchId || 'demo'} />
}

export default MatchCentre
