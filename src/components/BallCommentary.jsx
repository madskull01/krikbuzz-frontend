import { EmptyState } from './StatusView.jsx'

function BallCommentary({ commentary = [] }) {
  return (
    <section aria-labelledby="commentary-heading" className="panel data-panel">
      <div className="panel-heading">
        <div>
          <p className="panel-kicker">Ball by ball</p>
          <h2 id="commentary-heading">Commentary</h2>
        </div>
        <span className="panel-live-mark"><i className="live-dot" /> LIVE</span>
      </div>
      {commentary.length ? (
        <ol className="commentary-list">
          {commentary.map((ball, index) => (
            <li className="commentary-item" key={ball.id || `${ball.over}-${index}`}>
              <span className={`ball-chip${ball.ballType === 'WICKET' ? ' wicket' : ''}`}>
                {ball.label ?? ball.runs ?? '•'}
              </span>
              <span className="commentary-over">{ball.over ?? '—'}</span>
              <span className="commentary-text">{ball.summary || 'Ball update unavailable.'}</span>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState title="No ball updates yet" message="Commentary will appear as the match feed updates." />
      )}
    </section>
  )
}

export default BallCommentary
