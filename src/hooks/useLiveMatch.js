import { useEffect, useRef, useState } from 'react'

const DEFAULT_SOCKET_URL = import.meta.env.VITE_WS_URL
  || (import.meta.env.DEV
    ? 'ws://localhost:8080/ws'
    : `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`)
const MAX_COMMENTARY_ITEMS = 60

function getSequence(event) {
  const sequence = Number(event?.seq ?? event?.sequence ?? event?.sequenceNumber)
  return Number.isSafeInteger(sequence) && sequence >= 0 ? sequence : null
}

function getInitialSequence(match) {
  const directSequence = Number(
    match?.lastSequence
      ?? match?.latestSequence
      ?? match?.lastSeq
      ?? match?.sequenceNumber,
  )

  if (Number.isSafeInteger(directSequence) && directSequence >= 0) {
    return directSequence
  }

  return (match?.commentary || []).reduce((lastSequence, ball) => {
    const sequence = getSequence(ball)
    return sequence === null ? lastSequence : Math.max(lastSequence, sequence)
  }, 0)
}

function addOversBall(overs) {
  if (overs == null) {
    return null
  }

  const [wholeOvers, balls] = String(overs).split('.').map(Number)
  if (!Number.isFinite(wholeOvers) || !Number.isFinite(balls)) {
    return null
  }

  const totalBalls = wholeOvers * 6 + balls + 1
  return `${Math.floor(totalBalls / 6)}.${totalBalls % 6}`
}

function appendBall(match, ball, sequence) {
  if (!ball || typeof ball !== 'object') {
    return match
  }

  const commentary = match.commentary || []
  if (commentary.some((item) => (
    getSequence(item) === sequence
    || (ball.id != null && item.id === ball.id)
  ))) {
    return match
  }

  return {
    ...match,
    commentary: [
      { ...ball, id: ball.id || `ball-${sequence}`, seq: sequence },
      ...commentary,
    ].slice(0, MAX_COMMENTARY_ITEMS),
  }
}

function applyBallEvent(match, originalEvent, sequence, updateScore = true) {
  const details = originalEvent.data && typeof originalEvent.data === 'object'
    ? { ...originalEvent, ...originalEvent.data }
    : originalEvent
  const ball = details.ball && typeof details.ball === 'object'
    ? details.ball
    : {
        ...details,
        summary: details.summary
          ?? (typeof details.commentary === 'string' ? details.commentary : undefined),
      }
  if (!updateScore) {
    return appendBall(match || {}, ball, sequence)
  }

  const snapshot = details.match || details.matchState || details.snapshot || {}
  let nextMatch = { ...(match || {}), ...snapshot }
  const scoreSnapshot = details.scoreboard || details.score
  const inningsSnapshot = details.innings || scoreSnapshot?.innings

  if (Array.isArray(inningsSnapshot)) {
    nextMatch.innings = inningsSnapshot
  } else if (details.inning && typeof details.inning === 'object') {
    const innings = [...(nextMatch.innings || [])]
    const currentInningsIndex = Number.isInteger(details.inningsNumber)
      ? details.inningsNumber - 1
      : Math.max(innings.length - 1, 0)
    innings[currentInningsIndex] = {
      ...(innings[currentInningsIndex] || {}),
      ...details.inning,
    }
    nextMatch.innings = innings
  } else if (
    scoreSnapshot
    && typeof scoreSnapshot === 'object'
    && !Array.isArray(scoreSnapshot)
  ) {
    const innings = [...(nextMatch.innings || [])]
    const currentInningsIndex = Number.isInteger(details.inningsNumber)
      ? details.inningsNumber - 1
      : Math.max(innings.length - 1, 0)

    if (
      scoreSnapshot.runs != null
      || scoreSnapshot.wickets != null
      || scoreSnapshot.overs != null
      || scoreSnapshot.runRate != null
    ) {
      innings[currentInningsIndex] = {
        ...(innings[currentInningsIndex] || {}),
        ...scoreSnapshot,
      }
      nextMatch.innings = innings
    } else {
      nextMatch = { ...nextMatch, ...scoreSnapshot }
    }
  }

  if (details.currentInnings && typeof details.currentInnings === 'object') {
    nextMatch.currentInnings = {
      ...(nextMatch.currentInnings || {}),
      ...details.currentInnings,
    }
    if (
      details.currentInnings.runs != null
      || details.currentInnings.wickets != null
      || details.currentInnings.overs != null
      || details.currentInnings.runRate != null
    ) {
      const innings = [...(nextMatch.innings || [])]
      const currentInningsIndex = Number.isInteger(details.currentInnings.number)
        ? details.currentInnings.number - 1
        : Math.max(innings.length - 1, 0)
      innings[currentInningsIndex] = {
        ...(innings[currentInningsIndex] || {}),
        ...details.currentInnings,
      }
      nextMatch.innings = innings
    }
  }

  if (Array.isArray(details.batsmen)) {
    nextMatch.batsmen = details.batsmen
  } else if (Array.isArray(details.currentBatsmen)) {
    nextMatch.batsmen = details.currentBatsmen
  }

  if (Object.prototype.hasOwnProperty.call(details, 'bowler')) {
    nextMatch.bowler = details.bowler
  } else if (Object.prototype.hasOwnProperty.call(details, 'currentBowler')) {
    nextMatch.bowler = details.currentBowler
  }

  const currentInningsIndex = Math.max((nextMatch.innings || []).length - 1, 0)
  const currentInnings = nextMatch.innings?.[currentInningsIndex]
  const rawRuns = details.runsScored ?? ball.runs
  const eventRuns = rawRuns == null ? 0 : Number(rawRuns)
  const ballType = String(details.ballType || ball.ballType || details.type || '').toUpperCase()
  const isWicket = details.wicket === true
    || ball.wicket === true
    || details.isWicket === true
    || ball.isWicket === true
    || ballType === 'WICKET'
  const hasScoreDelta = rawRuns != null || isWicket
  const hasScoreSnapshot = Array.isArray(inningsSnapshot)
    || Boolean(details.inning)
    || Boolean(details.currentInnings && (
      details.currentInnings.runs != null
      || details.currentInnings.wickets != null
      || details.currentInnings.overs != null
      || details.currentInnings.runRate != null
    ))
    || Boolean(scoreSnapshot && typeof scoreSnapshot === 'object' && (
      scoreSnapshot.runs != null
      || scoreSnapshot.wickets != null
      || scoreSnapshot.overs != null
      || scoreSnapshot.runRate != null
    ))

  if (
    currentInnings
    && !hasScoreSnapshot
    && hasScoreDelta
    && Number.isFinite(eventRuns)
    && eventRuns >= 0
  ) {
    const isLegalBall = details.legalBall !== false
      && ball.legalBall !== false
      && ballType !== 'WIDE'
      && ballType !== 'NO_BALL'
    const nextInnings = {
      ...currentInnings,
      runs: Number(currentInnings.runs || 0) + eventRuns,
      wickets: Number(currentInnings.wickets || 0) + Number(isWicket),
    }

    if (details.overs != null || ball.overs != null) {
      nextInnings.overs = details.overs ?? ball.overs
    } else if (isLegalBall) {
      nextInnings.overs = addOversBall(currentInnings.overs) ?? currentInnings.overs
    }

    const oversParts = String(nextInnings.overs ?? '').split('.').map(Number)
    const completedOvers = Number.isFinite(oversParts[0]) && Number.isFinite(oversParts[1])
      ? oversParts[0] + oversParts[1] / 6
      : 0
    if (completedOvers > 0) {
      nextInnings.runRate = (nextInnings.runs / completedOvers).toFixed(2)
    }

    const innings = [...nextMatch.innings]
    innings[currentInningsIndex] = nextInnings
    nextMatch.innings = innings
  }

  const ballHasContent = details.ball
    || details.summary
    || details.commentary
    || details.over != null
    || details.runs != null
    || details.wicket === true
    || details.isWicket === true
    || ballType === 'WICKET'

  if (ballHasContent) {
    nextMatch = appendBall(nextMatch, ball, sequence)
  }

  return nextMatch
}

function useLiveMatch(matchId, initialMatch, { url = DEFAULT_SOCKET_URL } = {}) {
  const [match, setMatch] = useState(initialMatch)
  const [lastSeq, setLastSeq] = useState(0)
  const [connectionStatus, setConnectionStatus] = useState('connecting')
  const [error, setError] = useState('')
  const [chatMessages, setChatMessages] = useState([])
  const lastSeqRef = useRef(0)
  const scoreBaselineSequence = useRef(getInitialSequence(initialMatch))

  useEffect(() => {
    let stopped = false
    let socket = null
    let reconnectTimer = null
    let initialConnectTimer = null
    let retryCount = 0
    let resyncRequested = false
    const pendingEvents = new Map()
    const activeMatchId = matchId || 'demo'

    function updateMatch(events) {
      setMatch((currentMatch) => {
        const nextMatch = events.reduce(
          (current, item) => applyBallEvent(
            current,
            item.event,
            item.sequence,
            item.sequence > scoreBaselineSequence.current,
          ),
          currentMatch,
        )
        return nextMatch
      })
    }

    function scheduleReconnect() {
      if (stopped || reconnectTimer !== null) {
        return
      }

      const delay = resyncRequested
        ? 100
        : Math.min(500 * (2 ** retryCount), 10000)
      resyncRequested = false
      retryCount += 1
      setConnectionStatus('reconnecting')
      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null
        connect()
      }, delay)
    }

    function requestResync() {
      if (resyncRequested || !socket || socket.readyState !== WebSocket.OPEN) {
        return
      }

      resyncRequested = true
      setConnectionStatus('resynchronizing')
      socket.close(4001, 'Sequence gap detected')
    }

    function receiveEvent(event) {
      const eventType = String(event?.type || '').toLowerCase()
      if (eventType === 'chat') {
        setChatMessages((currentMessages) => {
          if (currentMessages.some((item) => item.id === event.id)) {
            return currentMessages
          }
          return [...currentMessages, {
            id: event.id || `chat-${Date.now()}`,
            userName: event.userName || 'Fan',
            message: event.text || '',
            createdAt: event.createdAt || new Date().toISOString(),
          }].slice(-100)
        })
        return
      }

      if (eventType === 'commentary') {
        const sequence = getSequence(event)
        if (sequence !== null && typeof event.commentary === 'string') {
          setMatch((currentMatch) => ({
            ...currentMatch,
            commentary: (currentMatch?.commentary || []).map((item) => (
              getSequence(item) === sequence
                ? { ...item, summary: event.commentary, commentary: event.commentary }
                : item
            )),
          }))
        }
        return
      }

      const sequence = getSequence(event)
      if (sequence === null) {
        if (!['replay_complete', 'heartbeat', 'pong'].includes(String(event?.type || '').toLowerCase())) {
          setError('The live feed sent an event without a valid sequence number.')
        }
        return
      }

      if (sequence <= lastSeqRef.current || pendingEvents.has(sequence)) {
        return
      }

      pendingEvents.set(sequence, event)
      const readyEvents = []
      while (pendingEvents.has(lastSeqRef.current + 1)) {
        const nextSequence = lastSeqRef.current + 1
        const nextEvent = pendingEvents.get(nextSequence)
        pendingEvents.delete(nextSequence)
        lastSeqRef.current = nextSequence
        readyEvents.push({ event: nextEvent, sequence: nextSequence })
      }

      if (readyEvents.length) {
        setLastSeq(lastSeqRef.current)
        setError('')
        updateMatch(readyEvents)
      }

      if (pendingEvents.size > 0) {
        setConnectionStatus('resynchronizing')
        requestResync()
      } else if (socket?.readyState === WebSocket.OPEN) {
        setConnectionStatus('connected')
      }
    }

    function handleMessage(message) {
      let payload
      try {
        payload = JSON.parse(message.data)
      } catch {
        setError('The live feed sent invalid JSON.')
        return
      }

      const events = Array.isArray(payload?.events)
        ? payload.events
        : Array.isArray(payload?.balls)
          ? payload.balls
          : [payload?.event || payload]
      events.forEach(receiveEvent)
    }

    function connect() {
      if (stopped) {
        return
      }

      setConnectionStatus(retryCount === 0 ? 'connecting' : 'reconnecting')
      try {
        const socketUrl = new URL(url)
        socketUrl.searchParams.set('matchId', activeMatchId)
        socketUrl.searchParams.set('since', String(lastSeqRef.current))
        socket = new WebSocket(socketUrl.toString())
      } catch {
        setError('Could not create the live WebSocket connection.')
        scheduleReconnect()
        return
      }

      socket.onopen = () => {
        retryCount = 0
        setError('')
        setConnectionStatus(pendingEvents.size ? 'resynchronizing' : 'connected')
      }
      socket.onmessage = handleMessage
      socket.onerror = () => {
        setError('The live WebSocket connection encountered an error.')
        setConnectionStatus('reconnecting')
      }
      socket.onclose = () => {
        scheduleReconnect()
      }
    }

    initialConnectTimer = window.setTimeout(() => {
      initialConnectTimer = null
      connect()
    }, 0)

    return () => {
      stopped = true
      if (initialConnectTimer !== null) {
        window.clearTimeout(initialConnectTimer)
      }
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer)
      }
      if (socket) {
        socket.onopen = null
        socket.onmessage = null
        socket.onerror = null
        socket.onclose = null
        socket.close()
      }
    }
  }, [matchId, url])

  return { match, lastSeq, connectionStatus, error, chatMessages }
}

export default useLiveMatch
