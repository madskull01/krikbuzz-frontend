import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { getErrorMessage } from '../utils/errors.js'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await login({ email: email.trim(), password })
      const defaultPath = user.role === 'ADMIN' ? '/admin' : '/dashboard'
      navigate(location.state?.from?.pathname || defaultPath, { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Welcome back</p>
        <h1 className="page-title">Sign in to Krikbuzz.</h1>
        <p className="page-subtitle">Your matchday dashboard is one sign-in away.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>
          <input autoComplete="email" id="login-email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
          <label htmlFor="login-password">Password</label>
          <input autoComplete="current-password" id="login-password" onChange={(event) => setPassword(event.target.value)} required type="password" value={password} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-green auth-submit" disabled={submitting} type="submit">{submitting ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="auth-switch">New to Krikbuzz? <Link to="/signup">Create an account</Link></p>
      </div>
    </div>
  )
}

export default Login
