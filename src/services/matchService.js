import api from './api.js'

function getCollection(data, key) {
  if (Array.isArray(data)) {
    return data
  }
  return data?.[key] ?? []
}

export async function getMatches(signal) {
  const { data } = await api.get('/matches', { signal })
  return getCollection(data, 'matches')
}

export async function getMatch(matchId, signal) {
  const { data } = await api.get(`/matches/${encodeURIComponent(matchId)}`, { signal })
  return data
}

export async function getMatchBalls(matchId, signal) {
  const { data } = await api.get(`/matches/${encodeURIComponent(matchId)}/balls`, { signal })
  return getCollection(data, 'balls')
}

export async function getMatchLeaderboard(matchId, signal) {
  const { data } = await api.get(`/matches/${encodeURIComponent(matchId)}/leaderboard`, { signal })
  return getCollection(data, 'entries')
}
