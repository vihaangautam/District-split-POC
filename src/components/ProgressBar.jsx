import { formatINR } from '../utils/splitCalc';
import './ProgressBar.css';

export default function ProgressBar({ collected, total }) {
  const percentage = total > 0 ? Math.min((collected / total) * 100, 100) : 0;

  // Color transitions: red → orange → green
  const getColor = (pct) => {
    if (pct >= 100) return 'var(--district-success)';
    if (pct >= 50) return 'var(--district-warning)';
    return 'var(--district-red)';
  };

  return (
    <div className="progress" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress__header">
        <span className="progress__label">
          💰 Collection Status
        </span>
        <span className="progress__amount">
          ₹{formatINR(collected)} / ₹{formatINR(total)}
        </span>
      </div>
      <div className="progress__track">
        <div
          className="progress__fill"
          style={{
            width: `${percentage}%`,
            background: getColor(percentage),
          }}
        />
      </div>
      <span className="progress__percent">{Math.round(percentage)}% collected</span>
    </div>
  );
}
