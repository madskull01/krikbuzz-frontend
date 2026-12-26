import { useCallback, useEffect, useMemo, useState } from 'react'
import { login as loginService, signup as signupService } from '../services/authService.js'
import AuthContext from './authContext.js'

const TOKEN_KEY = 'krikbuzz.auth.token'
const USER_KEY = 'krikbuzz.auth.user'

function normalizeRole(value) {
  const role = String(value || '').replace(/^ROLE_/i, '').toUpperCase()
  return role === 'ADMIN' ? 'ADMIN' : role === 'FAN' ? 'FAN' : null
}

function normalizeUser(user, fallbackRole) {
  if (!user || typeof user !== 'object') {
    return null
  }

  const roles = [
    user.role,
    ...(Array.isArray(user.roles) ? user.roles : []),
    ...(Array.isArray(user.authorities)
      ? user.authorities.map((authority) => authority?.authority || authority)
      : []),
  ].map(normalizeRole).filter(Boolean)

  return {
    ...user,
    role: roles.includes('ADMIN') ? 'ADMIN' : roles[0] || fallbackRole,
  }
}

function readStoredSession() {
  try {
    const token = window.localStorage.getItem(TOKEN_KEY)
    const storedUser = window.localStorage.getItem(USER_KEY)
    const user = storedUser ? normalizeUser(JSON.parse(storedUser)) : null

    if (token && user) {
      return { token, user }
    }
  } catch {
    // Discard malformed local session data and require a fresh sign-in.
  }

  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(USER_KEY)
  return { token: null, user: null }
}

function getSessionFromResponse(response, fallbackRole) {
  const result = response?.data && typeof response.data === 'object'
    ? response.data
    : response
  const token = result?.token || result?.accessToken || result?.jwt
  const userData = result?.user
    || result?.account
    || (result?.email ? result : null)
  const user = normalizeUser(userData, fallbackRole)

  if (typeof token !== 'string' || !token || !user) {
    throw new Error('The authentication response did not include both a JWT and user information.')
  }

  return { token, user }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)
  const user = session.user

  useEffect(() => {
    function handleUnauthorized() {
      window.localStorage.removeItem(TOKEN_KEY)
      window.localStorage.removeItem(USER_KEY)
      setSession({ token: null, user: null })
    }

    window.addEventListener('krikbuzz:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('krikbuzz:unauthorized', handleUnauthorized)
  }, [])

  const authenticate = useCallback(async (request, payload, fallbackRole) => {
    const response = await request(payload)
    const nextSession = getSessionFromResponse(response, fallbackRole)
    window.localStorage.setItem(TOKEN_KEY, nextSession.token)
    window.localStorage.setItem(USER_KEY, JSON.stringify(nextSession.user))
    setSession(nextSession)
    return nextSession.user
  }, [])

  const login = useCallback(
    (credentials) => authenticate(loginService, credentials, 'FAN'),
    [authenticate],
  )

  const signup = useCallback(
    (details) => authenticate(signupService, details, 'FAN'),
    [authenticate],
  )

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(USER_KEY)
    setSession({ token: null, user: null })
  }, [])

  const value = useMemo(
    () => ({
      user,
      token: session.token,
      loading: false,
      isAuthenticated: Boolean(session.token && user),
      isAdmin: user?.role === 'ADMIN',
      isFan: user?.role === 'FAN',
      login,
      signup,
      logout,
    }),
    [session, user, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
