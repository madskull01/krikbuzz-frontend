import api from './api.js'

export async function submitPrediction(matchId, payload) {
  const { data } = await api.post(
    `/matches/${encodeURIComponent(matchId)}/predictions`,
    payload,
  )
  return data
}
