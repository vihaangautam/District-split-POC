import { formatINR } from '../utils/splitCalc';
import { formatDate } from '../utils/share';
import './ReceiptCard.css';

export default function ReceiptCard({
  restaurantName,
  date,
  items = [],
  subtotal,
  tipAmount,
  grandTotal,
  cashback,
  shares = {},
  participants = [],
  showBreakdown = true,
  compact = false,
}) {
  const organiser = participants.find(p => p.isOrganiser);
  const others = participants.filter(p => !p.isOrganiser);

  return (
    <div className={`receipt ${compact ? 'receipt--compact' : ''}`}>
      {/* Header — torn paper edge */}
      <div className="receipt__header">
        <div className="receipt__zigzag" />
        <div className="receipt__header-content">
          <h3 className="receipt__restaurant">
            {restaurantName || 'Your Dinner'}
          </h3>
          <p className="receipt__date">{formatDate(date)}</p>
        </div>
      </div>

      {/* Items */}
      {items.length > 0 && (
        <div className="receipt__section">
          {items.map(item => (
            <div key={item.id} className="receipt__line">
              <span className="receipt__line-name">{item.name}</span>
              <span className="receipt__line-amount">₹{formatINR(item.price)}</span>
            </div>
          ))}
          <div className="receipt__divider" />
        </div>
      )}

      {/* Totals */}
      <div className="receipt__section">
        <div className="receipt__line">
          <span className="receipt__line-name">Subtotal</span>
          <span className="receipt__line-amount">₹{formatINR(subtotal)}</span>
        </div>
        {tipAmount > 0 && (
          <div className="receipt__line">
            <span className="receipt__line-name">Tip</span>
            <span className="receipt__line-amount">₹{formatINR(tipAmount)}</span>
          </div>
        )}
        <div className="receipt__divider" />
        <div className="receipt__line receipt__line--total">
          <span>Total</span>
          <span>₹{formatINR(grandTotal)}</span>
        </div>
      </div>

      {/* Cashback callout */}
      {cashback > 0 && (
        <div className="receipt__cashback">
          <span className="receipt__cashback-icon">✨</span>
          <span>You earn <strong>₹{formatINR(cashback)}</strong> cashback (10%)</span>
        </div>
      )}

      {/* Per-person breakdown */}
      {showBreakdown && others.length > 0 && (
        <div className="receipt__section">
          <div className="receipt__divider receipt__divider--dashed" />
          <p className="receipt__section-label">Split Breakdown</p>

          {organiser && shares[organiser.id] !== undefined && (
            <div className="receipt__line receipt__line--highlight">
              <span className="receipt__line-name">
                {organiser.name || 'You'} <span className="receipt__badge">You</span>
              </span>
              <span className="receipt__line-amount">₹{formatINR(shares[organiser.id])}</span>
            </div>
          )}

          {others.map(p => (
            <div key={p.id} className="receipt__line">
              <span className="receipt__line-name">{p.name}</span>
              <span className="receipt__line-amount">₹{formatINR(shares[p.id] || 0)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Footer — torn paper edge */}
      <div className="receipt__footer">
        <div className="receipt__zigzag receipt__zigzag--bottom" />
        <p className="receipt__powered">Powered by District 🍽️</p>
      </div>
    </div>
  );
}
