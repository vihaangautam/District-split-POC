import { useNavigate } from 'react-router-dom';
import useSplitStore from '../store/splitStore';
import { formatINR } from '../utils/splitCalc';
import { buildUPILink, buildTransactionNote } from '../utils/upiLink';
import { shareViaWhatsApp } from '../utils/share';
import ProgressBar from '../components/ProgressBar';
import './Tracker.css';

export default function Tracker() {
  const navigate = useNavigate();
  const store = useSplitStore();
  const {
    participants, restaurantName, date,
    collectionStatus, markParticipantPaid,
    resetSession,
  } = store;

  const shares = store.getShares();
  const grandTotal = store.getGrandTotal();
  const cashback = store.getCashback();
  const progress = store.getCollectionProgress();
  const organiser = participants.find(p => p.isOrganiser) || { name: 'You', upiId: 'organiser@upi' };
  const others = participants.filter(p => !p.isOrganiser);

  const actualSpend = +(grandTotal - progress.collected - cashback).toFixed(2);

  const handleRemind = (participant) => {
    const amount = shares[participant.id] || 0;
    const note = buildTransactionNote(restaurantName, date);
    const link = buildUPILink(organiser.upiId, organiser.name, amount, note);
    shareViaWhatsApp(participant.name, amount, restaurantName, link);
  };

  const handleTogglePaid = (participant) => {
    const currentStatus = collectionStatus[participant.id];
    if (currentStatus === 'paid' || currentStatus === 'manual') {
      markParticipantPaid(participant.id, 'pending');
    } else {
      markParticipantPaid(participant.id, 'manual');
    }
  };

  const handleNewSplit = () => {
    resetSession();
    navigate('/');
  };

  const isPaid = (id) => {
    const s = collectionStatus[id];
    return s === 'paid' || s === 'manual';
  };

  return (
    <div className="tracker-page-container">
      {/* Header bar */}
      <header className="tracker-header">
        <button className="back-btn" onClick={() => {
          resetSession();
          navigate('/');
        }}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
        <div className="tracker-header-title">
          <h3>Collection Tracker</h3>
          <p>{restaurantName || 'Active Dining Split'}</p>
        </div>
      </header>

      {/* Progress Bar Container */}
      <div className="tracker-progress-card animate-scale-in">
        <ProgressBar collected={progress.collected} total={progress.total} />
      </div>

      {/* Participant List */}
      <div className="tracker-friends-list stagger-children">
        <div className="section-label">PAYMENT STATUS ({others.length})</div>

        {others.length === 0 ? (
          <div className="empty-tracker-card">
            <span className="empty-tracker-emoji">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
            </span>
            <p>No active split collection found. Start a bill split on checkout to track friend payments.</p>
          </div>
        ) : (
          others.map((p) => {
            const paid = isPaid(p.id);
            const amount = shares[p.id] || 0;

            return (
              <div key={p.id} className={`tracker-friend-row ${paid ? 'paid' : ''}`}>
                <div className="tracker-friend-left">
                  <div
                    className="tracker-friend-avatar"
                    style={{
                      background: paid ? 'var(--district-success-bg)' : 'var(--district-warning-bg)',
                      color: paid ? 'var(--district-success)' : 'var(--district-orange)'
                    }}
                  >
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="tracker-friend-details">
                    <h4>{p.name}</h4>
                    <p>₹{formatINR(amount)} • {p.upiId}</p>
                  </div>
                </div>

                <div className="tracker-friend-actions">
                  <span className={`tracker-status-tag ${paid ? 'paid' : 'pending'}`}>
                    {paid ? 'Paid' : 'Pending'}
                  </span>
                  
                  {!paid && (
                    <button
                      className="tracker-action-btn remind"
                      onClick={() => handleRemind(p)}
                      title="Send Remind Invitation"
                    >
                      Remind
                    </button>
                  )}
                  
                  <button
                    className="tracker-action-btn toggle"
                    onClick={() => handleTogglePaid(p)}
                    title={paid ? 'Mark unpaid' : 'Mark paid'}
                  >
                    {paid ? '↩' : '✓'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Spend Summary */}
      <div className="tracker-summary-card animate-slide-up">
        <h3>Actual Net Spend Summary</h3>
        
        <div className="summary-rows">
          <div className="summary-row">
            <span>Total Bill paid</span>
            <span>₹{formatINR(grandTotal)}</span>
          </div>
          <div className="summary-row green">
            <span>Collected from Friends</span>
            <span>− ₹{formatINR(progress.collected)}</span>
          </div>
          <div className="summary-row green">
            <span>District Cashback (10%)</span>
            <span>− ₹{formatINR(cashback)}</span>
          </div>
          <div className="summary-divider"></div>
          <div className="summary-row net">
            <span>Your Effective Net Cost</span>
            <span>₹{formatINR(actualSpend)}</span>
          </div>
        </div>
      </div>

      {/* New Split CTA */}
      <div className="bottom-sticky-actions">
        <button
          className="btn-pay-bill"
          style={{ width: '100%', background: 'var(--district-purple-gradient)', color: 'white' }}
          onClick={handleNewSplit}
        >
          Start a New Dining Split
        </button>
      </div>
    </div>
  );
}
