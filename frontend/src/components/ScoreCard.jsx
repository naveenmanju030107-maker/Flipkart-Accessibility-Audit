export default function ScoreCard({ baselineScore }) {
  const { score, maxScore, rating, resultType, tool, category, notes } = baselineScore;
  const clampedScore = Math.max(0, Math.min(maxScore, score));
  const percentage = (clampedScore / maxScore) * 100;

  // SVG circular gauge geometry
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getBand = (value) => {
    if (value >= 90) return { key: 'good', label: 'Good (90–100)' };
    if (value >= 50) return { key: 'average', label: 'Needs Improvement (50–89)' };
    return { key: 'poor', label: 'Poor (0–49)' };
  };

  const activeBand = getBand(clampedScore);

  return (
    <figure className="card score-card" aria-labelledby="score-heading">
      <div className="score-card-header">
        <div>
          <h3 id="score-heading" className="card-title">
            {tool} {category}
          </h3>
          <p className="card-subtitle">Baseline automated score</p>
        </div>
        <span className="status-badge badge-initial">{resultType}</span>
      </div>

      <div className="score-body">
        <div
          className={`score-ring-wrapper band-${activeBand.key}`}
          role="img"
          aria-label={`Lighthouse Accessibility score: ${clampedScore} out of ${maxScore}. Rating: ${rating}. Recorded as an initial observed result.`}
        >
          <svg
            viewBox="0 0 144 144"
            width="144"
            height="144"
            className="score-ring-svg"
            aria-hidden="true"
            focusable="false"
          >
            <circle
              cx="72"
              cy="72"
              r={radius}
              className="score-ring-track"
            />
            <circle
              cx="72"
              cy="72"
              r={radius}
              className="score-ring-progress"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <div className="score-ring-value" aria-hidden="true">
            <span className="score-number">{clampedScore}</span>
            <span className="score-denom">/ {maxScore}</span>
          </div>
        </div>

        <div className="score-details">
          <p className={`score-rating band-text-${activeBand.key}`}>{rating}</p>
          <p className="score-note">{notes}</p>

          <ul className="score-legend" aria-label="Lighthouse score scale">
            <li className={activeBand.key === 'poor' ? 'legend-active' : undefined}>
              <span className="legend-swatch swatch-poor" aria-hidden="true" />
              0–49 Poor
            </li>
            <li className={activeBand.key === 'average' ? 'legend-active' : undefined}>
              <span className="legend-swatch swatch-average" aria-hidden="true" />
              50–89 Needs Improvement
              {activeBand.key === 'average' && <span className="sr-only"> (current band)</span>}
            </li>
            <li className={activeBand.key === 'good' ? 'legend-active' : undefined}>
              <span className="legend-swatch swatch-good" aria-hidden="true" />
              90–100 Good
            </li>
          </ul>
        </div>
      </div>

      <figcaption className="score-caption">
        Initial observed Lighthouse result prior to detailed manual and automated evidence verification.
      </figcaption>
    </figure>
  );
}
