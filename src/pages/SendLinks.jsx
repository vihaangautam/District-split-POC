import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useSplitStore from '../store/splitStore';
import { formatINR } from '../utils/splitCalc';
import { buildUPILink, buildTransactionNote } from '../utils/upiLink';
import { shareViaWhatsApp, copyToClipboard } from '../utils/share';
import './SendLinks.css';

export default function SendLinks() {
  const navigate = useNavigate();
  const store = useSplitStore();
  const { participants, restaurantName, date, getGrandTotal } = store;

  const shares = store.getShares();
  const organiser = participants.find(p => p.isOrganiser) || { name: 'You', upiId: 'organiser@upi' };
  const others = participants.filter(p => !p.isOrganiser);
  const grandTotal = getGrandTotal();

  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [showCelebration, setShowCelebration] = useState(true);
  
  // Track nudge statuses per friend
  const [nudgeStatuses, setNudgeStatuses] = useState({});

  useEffect(() => {
    // Hide success burst after 2 seconds
    const timer = setTimeout(() => setShowCelebration(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2500);
  };

  const handleNudge = (participant) => {
    const amount = shares[participant.id] || 0;
    const note = buildTransactionNote(restaurantName, date);
    const link = buildUPILink(organiser.upiId, organiser.name, amount, note);
    
    // Simulate nudge trigger
    setNudgeStatuses(prev => ({
      ...prev,
      [participant.id]: 'Nudged'
    }));

    // Trigger share callback
    shareViaWhatsApp(participant.name, amount, restaurantName, link);
    showToast(`Nudge link sent to ${participant.name}!`);
  };

  const handleCopyLink = async (participant) => {
    const amount = shares[participant.id] || 0;
    const note = buildTransactionNote(restaurantName, date);
    const link = buildUPILink(organiser.upiId, organiser.name, amount, note);
    const success = await copyToClipboard(link);
    if (success) {
      showToast(`UPI link copied for ${participant.name}!`);
    }
  };

  return (
    <div className="sendlinks-container">
      {/* Celebration animation */}
      {showCelebration && (
        <div className="celebration-burst">
          <div className="confetti-dot p1"></div>
          <div className="confetti-dot p2"></div>
          <div className="confetti-dot p3"></div>
          <div className="confetti-dot p4"></div>
          <div className="confetti-dot p5"></div>
        </div>
      )}

      {/* Success banner */}
      <div className="success-banner animate-scale-in">
        <div className="success-check-circle">✓</div>
        <div className="success-banner-info">
          <h2>Payment Successful!</h2>
          <p className="success-total-paid">Paid ₹{formatINR(grandTotal)} to {restaurantName || 'The Fatty Bao'}</p>
          <p className="success-tagline">Collection links auto-dispatched to companions.</p>
        </div>
      </div>

      <div className="collection-overview stagger-children">
        <div className="section-label">COLLECTION REQUESTS DISPATCHED ({others.length})</div>

        {others.length === 0 ? (
          <div className="no-friends-split-card">
            <span className="no-friends-emoji">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </span>
            <p>You paid the bill directly. No friends were selected to split.</p>
          </div>
        ) : (
          <div className="send-cards-list">
            {others.map((p) => {
              const amount = shares[p.id] || 0;
              const isNudged = nudgeStatuses[p.id];
              // Simulate some having District app (Push dispatched) and others getting links
              const hasApp = p.id === 'f1' || p.id === 'f2' || p.id === 'f3'; // Meghna, Kabir, Rohan have app

              return (
                <div key={p.id} className="friend-collect-card animate-slide-up">
                  <div className="collect-card-header" style={{ borderBottom: 'none', paddingBottom: '0' }}>
                    <div className="collect-friend-info">
                      <h3>{p.name}</h3>
                      <p>{p.upiId}</p>
                      <span className="dispatch-badge">
                        {hasApp ? 'Dispatched via District Push' : 'Link ready for WhatsApp'}
                      </span>
                    </div>
                    <div className="collect-amount-col">
                      <span className="owes-label">SHARE</span>
                      <span className="owes-val">₹{formatINR(amount)}</span>
                    </div>
                  </div>

                  {/* Redesigned Nudge Action Loop footer */}
                  <div className="collect-nudge-footer">
                    <button
                      className={`btn-nudge-action ${isNudged ? 'nudged' : ''}`}
                      onClick={() => handleNudge(p)}
                    >
                      {isNudged ? 'Nudged again' : 'Nudge via WhatsApp'}
                    </button>
                    <button
                      className="btn-collect-ghost-small"
                      onClick={() => handleCopyLink(p)}
                    >
                      Copy UPI link
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom collection tracker CTA */}
      <div className="bottom-sticky-actions">
        <button
          className="btn-pay-bill"
          style={{ width: '100%', background: 'white', color: 'var(--district-bg)' }}
          onClick={() => navigate('/tracker')}
        >
          Open Live Tracker →
        </button>
      </div>

      {/* Toast Notification */}
      {toastVisible && (
        <div className="toast toast-success">
          <span>✓</span> {toastMessage}
        </div>
      )}
    </div>
  );
}
