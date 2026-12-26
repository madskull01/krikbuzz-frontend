import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { getErrorMessage } from '../utils/errors.js'

function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Enter your name.')
      return
    }

    if (password.length < 8) {
      setError('Your password must be at least 8 characters.')
      return
    }

    setSubmitting(true)
    try {
      await signup({ name: name.trim(), email: email.trim(), password })
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Join the stands</p>
        <h1 className="page-title">Make every match yours.</h1>
        <p className="page-subtitle">Create your account to join the Krikbuzz fan community.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="signup-name">Your name</label>
          <input autoComplete="name" id="signup-name" onChange={(event) => setName(event.target.value)} required value={name} />
          <label htmlFor="signup-email">Email address</label>
          <input autoComplete="email" id="signup-email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
          <label htmlFor="signup-password">Password</label>
          <input autoComplete="new-password" id="signup-password" minLength={8} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-green auth-submit" disabled={submitting} type="submit">{submitting ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  )
}

export default Signup
