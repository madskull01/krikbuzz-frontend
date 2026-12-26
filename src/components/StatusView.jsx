function LoadingSkeleton({ rows = 3 }) {
  return (
    <div aria-label="Loading match data" className="loading-stack" role="status">
      {Array.from({ length: rows }, (_, index) => (
        <div aria-hidden="true" className="skeleton-row" key={index}>
          <span className="skeleton-block skeleton-badge" />
          <span className="skeleton-copy">
            <i className="skeleton-block skeleton-line" />
            <i className="skeleton-block skeleton-line short" />
          </span>
          <span className="skeleton-block skeleton-score" />
        </div>
      ))}
    </div>
  )
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="state-card error-state" role="alert">
      <span aria-hidden="true" className="state-icon">!</span>
      <div>
        <strong>Couldn’t load this data</strong>
        <p>{message}</p>
        {onRetry && <button className="button button-quiet button-small" onClick={onRetry} type="button">Try again</button>}
      </div>
    </div>
  )
}

function EmptyState({ title = 'Nothing to show yet', message = 'There is no data available right now.' }) {
  return (
    <div className="state-card empty-state">
      <span aria-hidden="true" className="state-icon">·</span>
      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
    </div>
  )
}

export { EmptyState, ErrorState, LoadingSkeleton }
