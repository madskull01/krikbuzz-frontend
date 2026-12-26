import api from './api.js'

export async function sendChatMessage(matchId, payload) {
  const { data } = await api.post(
    `/matches/${encodeURIComponent(matchId)}/chat`,
    payload,
  )
  return data
}

export async function askMatch(matchId, payload) {
  const { data } = await api.post(
    `/matches/${encodeURIComponent(matchId)}/ask`,
    payload,
  )
  return data
}
