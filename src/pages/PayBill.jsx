import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import useSplitStore from '../store/splitStore';
import Numpad from '../components/Numpad';
import SplitSheet from '../components/SplitSheet';
import { formatINR } from '../utils/splitCalc';
import './PayBill.css';

const PayBill = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    restaurantName,
    setTotalAmount,
    initSession,
    setOrganiserInfo,
    participants
  } = useSplitStore();

  const [rawAmount, setRawAmount] = useState('');
  const [splitToggled, setSplitToggled] = useState(false);
  const [showSplitSheet, setShowSplitSheet] = useState(false);
  const [promoCode, setPromoCode] = useState('');

  // Mock restaurant data
  const restaurantDetails = {
    'fatty-bao': { name: 'The Fatty Bao', distance: '1.2 km' },
    'whiskey-samba': { name: 'Whiskey Samba', distance: '2.8 km' },
    'serafina': { name: 'Serafina Italian Spot', distance: '3.4 km' },
    'olly': { name: 'Olly - Olive\'s Cafe', distance: '0.9 km' }
  };

  const res = restaurantDetails[id] || { name: restaurantName || 'Restaurant Outlet', distance: '1.0 km' };

  useEffect(() => {
    // Initialise a new split session
    initSession();

    // Self-healing mechanism for corrupt localStorage state
    if (!participants || !Array.isArray(participants) || participants.length === 0) {
      localStorage.removeItem('district-split-storage');
      window.location.reload();
      return;
    }

    // Default organiser profile if empty
    const organiser = participants.find(p => p && p.isOrganiser);
    if (organiser && !organiser.name) {
      setOrganiserInfo('Pranav (You)', 'pranav@okaxis');
    }

    // Auto-enable split if query param exists
    const params = new URLSearchParams(location.search);
    if (params.get('split') === 'true') {
      setSplitToggled(true);
    }
  }, []);

  // Sync entered amount to Zustand store
  const handleAmountChange = (val) => {
    setRawAmount(val);
    const numericAmount = parseFloat(val) || 0;
    setTotalAmount(numericAmount);
  };

  const handleToggleSplit = () => {
    setSplitToggled(!splitToggled);
  };

  const handleProceedToPay = () => {
    const amount = parseFloat(rawAmount) || 0;
    if (amount <= 0) return;

    if (splitToggled) {
      setShowSplitSheet(true);
    } else {
      // Direct payment flow
      navigate('/success');
    }
  };

  const handleApplyPromo = (code) => {
    setPromoCode(code);
    alert(`🎉 Coupon "${code}" applied successfully!`);
  };

  return (
    <div className="paybill-container">
      {/* Header bar */}
      <header className="paybill-header">
        <button className="back-btn" onClick={() => {
          useSplitStore.getState().resetSession();
          navigate(`/restaurant/${id}`);
        }}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
        <div className="paybill-header-title">
          <h3>{res.name}</h3>
          <p>{res.distance} away</p>
        </div>
      </header>

      {/* Proximity warning banner (Orange) */}
      <div className="proximity-banner">
        <span className="proximity-icon">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </span>
        <p>You are {res.distance} away! Please verify that you are paying at the correct outlet.</p>
      </div>

      <div className="paybill-body-content">
        {/* Large Centered Amount Display */}
        <div className="amount-input-section">
          <p className="enter-bill-label">ENTER BILL AMOUNT</p>
          <div className="amount-display-row">
            <span className="amount-currency-symbol">₹</span>
            <span className="amount-val">{rawAmount ? formatINR(parseFloat(rawAmount)) : '0'}</span>
            <span className="amount-cursor">|</span>
          </div>
          <p className="gst-hint-subtext">inclusive of all taxes & service charges</p>
        </div>

        {/* Dynamic Split with Friends Toggle */}
        <div
          className={`split-squad-card ${splitToggled ? 'active' : ''}`}
          onClick={handleToggleSplit}
        >
          <div className="squad-card-content">
            <div className="squad-card-header">
              <span className="squad-purple-title">Split with squad</span>
              <div className={`squad-toggle-switch ${splitToggled ? 'active' : ''}`}>
                <span className="squad-switch-dot"></span>
              </div>
            </div>
            <p className="squad-purple-desc">Send UPI links instantly</p>
            <p className="squad-sub-desc">Your group pays their share directly to you</p>
          </div>
        </div>

        {/* Wallet Extra Cashback Banner */}
        <div className="cashback-wallet-banner">
          <span className="gift-emoji">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="3" y="8" width="18" height="4" rx="1" />
              <path d="M12 8V22M19 12v10H5V12" />
              <path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
            </svg>
          </span>
          <div className="banner-wallet-desc">
            <h4>Extra 10% Wallet Cashback</h4>
            <p>Save up to ₹150 instantly when you pay via District dining.</p>
          </div>
        </div>

        {/* Available Promo Coupons */}
        <div className="coupons-scroller-section">
          <h4>AVAILABLE OFFERS & COUPONS</h4>
          <div className="coupons-scroll">
            <div className={`coupon-card-pill ${promoCode === 'SAVEMORE' ? 'applied' : ''}`} onClick={() => handleApplyPromo('SAVEMORE')}>
              <span className="coupon-tag-emoji">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              </span>
              <div className="coupon-code-details">
                <h5>SAVEMORE</h5>
                <p>Flat 10% OFF on dining bills</p>
              </div>
            </div>
            <div className={`coupon-card-pill ${promoCode === 'DISTRICTDINE' ? 'applied' : ''}`} onClick={() => handleApplyPromo('DISTRICTDINE')}>
              <span className="coupon-tag-emoji">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              </span>
              <div className="coupon-code-details">
                <h5>DISTRICTDINE</h5>
                <p>Flat ₹150 OFF for new users</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Proceed Button inside the page container */}
      <div className="paybill-action-bar">
        <button
          className="btn-pay-bill btn-primary--full"
          style={{
            width: '100%',
            background: (parseFloat(rawAmount) || 0) > 0 ? 'var(--district-purple-gradient)' : '#23232A',
            color: (parseFloat(rawAmount) || 0) > 0 ? 'white' : 'var(--district-text-dim)',
            borderColor: 'transparent',
            boxShadow: (parseFloat(rawAmount) || 0) > 0 ? '0 4px 20px rgba(108, 92, 231, 0.3)' : 'none'
          }}
          disabled={(parseFloat(rawAmount) || 0) === 0}
          onClick={handleProceedToPay}
        >
          {splitToggled ? 'Configure Split & Pay' : `Proceed to Pay ₹${rawAmount ? formatINR(parseFloat(rawAmount)) : '0'}`}
        </button>
      </div>

      {/* Custom Numpad */}
      <Numpad value={rawAmount} onChange={handleAmountChange} maxLength={6} />

      {/* Sliding Split Sheet Bottom Sheet */}
      {showSplitSheet && (
        <SplitSheet
          onClose={() => {
            setShowSplitSheet(false);
            setSplitToggled((participants || []).filter(p => p && !p.isOrganiser).length > 0);
          }}
          onProceed={() => {
            setShowSplitSheet(false);
            navigate('/success');
          }}
        />
      )}
    </div>
  );
};

export default PayBill;
