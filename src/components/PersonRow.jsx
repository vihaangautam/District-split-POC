import { formatINR } from '../utils/splitCalc';
import './PersonRow.css';

const AVATAR_COLORS = [
  '#E8472A', '#3B82F6', '#22C55E', '#F59E0B',
  '#8B5CF6', '#EC4899', '#06B6D4', '#F97316',
  '#14B8A6', '#6366F1',
];

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
}

function getAvatarColor(name) {
  if (!name) return AVATAR_COLORS[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function PersonRow({
  participant,
  share,
  showAmount = true,
  showRemove = true,
  showStatus = false,
  status,
  onRemove,
  onStatusChange,
  compact = false,
}) {
  const { name, upiId, isOrganiser } = participant;
  const initials = getInitials(name);
  const color = isOrganiser ? '#E8472A' : getAvatarColor(name);

  return (
    <div className={`person-row ${compact ? 'person-row--compact' : ''} animate-slide-up`}>
      {/* Avatar */}
      <div
        className="person-row__avatar"
        style={{ background: `${color}22`, color: color, borderColor: `${color}44` }}
      >
        {initials}
      </div>

      {/* Info */}
      <div className="person-row__info">
        <div className="person-row__name">
          {name || 'Unnamed'}
          {isOrganiser && <span className="badge badge--organiser">You</span>}
        </div>
        {upiId && <div className="person-row__upi">{upiId}</div>}
      </div>

      {/* Amount / Status */}
      <div className="person-row__right">
        {showAmount && share !== undefined && (
          <span className="person-row__amount">₹{formatINR(share)}</span>
        )}

        {showStatus && status && (
          <span className={`badge badge--${status === 'pending' ? 'pending' : 'paid'}`}>
            {status === 'pending' ? '⏳ Pending' : '✅ Paid'}
          </span>
        )}

        {/* Remove button */}
        {showRemove && !isOrganiser && onRemove && (
          <button
            className="person-row__remove"
            onClick={() => onRemove(participant.id)}
            aria-label={`Remove ${name}`}
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}
