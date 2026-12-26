import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <div className="page-container not-found-page">
      <div className="panel not-found-card">
        <p className="eyebrow">Off the pitch</p>
        <h1 className="page-title">That page isn’t on the scorecard.</h1>
        <p className="page-subtitle">Let’s get you back to the cricket.</p>
        <Link className="button button-green" to="/">Back to live scores</Link>
      </div>
    </div>
  )
}

export default NotFoundPage
