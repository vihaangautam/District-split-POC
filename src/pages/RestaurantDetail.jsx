import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useSplitStore from '../store/splitStore';
import useFriendsStore from '../store/friendsStore';
import './RestaurantDetail.css';

const RestaurantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const setRestaurantName = useSplitStore((state) => state.setRestaurantName);
  const resetSession = useSplitStore((state) => state.resetSession);
  const savedFriends = useFriendsStore((state) => state.friends);

  const [activeTab, setActiveTab] = useState('Offers');
  const [addOnExpanded, setAddOnExpanded] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedFriends, setSelectedFriends] = useState([]);

  // Mock database
  const restaurantsData = {
    'fatty-bao': {
      name: 'The Fatty Bao',
      rating: '4.4',
      reviews: '1.2k',
      cuisines: 'Asian, Sushi, Dim Sum, Chinese',
      priceForTwo: 1800,
      distance: '1.2 km',
      address: 'Sangam Courtyard, Sector 9, Gurugram',
      discountPercent: 20,
      gallery: [
        '/assets/fatty_bao.jpg',
        '/assets/fatty_bao_sushi.jpg',
        '/assets/fatty_bao_dimsum.jpg'
      ]
    },
    'whiskey-samba': {
      name: 'Whiskey Samba',
      rating: '4.6',
      reviews: '2.5k',
      cuisines: 'Continental, Italian, Fusion, Cocktails',
      priceForTwo: 2500,
      distance: '2.8 km',
      address: 'One Horizon Center, Golf Course Road, Gurugram',
      discountPercent: 30,
      gallery: [
        '/assets/whiskey_samba.jpg',
        '/assets/fatty_bao_sushi.jpg',
        '/assets/fatty_bao_dimsum.jpg'
      ]
    },
    'serafina': {
      name: 'Serafina Italian Spot',
      rating: '4.2',
      reviews: '850',
      cuisines: 'Italian, Pizza, Pasta, Tiramisu',
      priceForTwo: 2200,
      distance: '3.4 km',
      address: 'CyberHub, DLF Phase 3, Gurugram',
      discountPercent: 15,
      gallery: [
        '/assets/serafina.jpg',
        '/assets/fatty_bao_sushi.jpg',
        '/assets/fatty_bao_dimsum.jpg'
      ]
    },
    'olly': {
      name: 'Olly - Olive\'s All Day Cafe',
      rating: '4.3',
      reviews: '1.9k',
      cuisines: 'Cafe, Continental, Healthy, Bakery',
      priceForTwo: 1200,
      distance: '0.9 km',
      address: 'CyberHub, DLF Phase 3, Gurugram',
      discountPercent: 25,
      gallery: [
        '/assets/olly.jpg',
        '/assets/fatty_bao_sushi.jpg',
        '/assets/fatty_bao_dimsum.jpg'
      ]
    }
  };

  const res = restaurantsData[id] || restaurantsData['fatty-bao'];

  const handlePayBill = () => {
    // 1. Initialise Zustand store with this restaurant
    resetSession();
    setRestaurantName(res.name);
    // 2. Navigate to Pay Bill
    navigate(`/pay/${id}`);
  };

  const toggleFriend = (friendId) => {
    if (selectedFriends.includes(friendId)) {
      setSelectedFriends(selectedFriends.filter(fid => fid !== friendId));
    } else {
      setSelectedFriends([...selectedFriends, friendId]);
    }
  };

  const handleCreateInvitePlan = () => {
    setShowInviteModal(false);
    alert(`🎉 Awesome! We've sent a simulated WhatsApp & District invitation to ${selectedFriends.length} friends. \n\nWhen you checkout later, we'll auto-prepopulate these friends to split your bill instantly!`);
  };

  return (
    <div className="res-detail-container">
      {/* Top Gallery Layout */}
      <section className="gallery-section">
        <button className="back-btn-overlay" onClick={() => navigate('/')}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>

        <div className="asymmetric-gallery-grid">
          <div className="gallery-main-col">
            <img src={res.gallery[0]} alt="Restaurant interiors" className="gallery-img-main" />
          </div>
          <div className="gallery-side-col">
            <img src={res.gallery[1]} alt="Food item" className="gallery-img-sub" />
            <img src={res.gallery[2]} alt="Table setting" className="gallery-img-sub" />
          </div>
          <div className="gallery-count-badge">View gallery (12)</div>
        </div>
      </section>

      {/* Info Section */}
      <section className="res-meta-section">
        <div className="res-title-badge-row">
          <h2>{res.name}</h2>
          <div className="rating-badge">
            <span>{res.rating}</span>
            <span className="star-icon">★</span>
          </div>
        </div>
        <p className="res-meta-subtext">{res.cuisines}</p>
        <p className="res-meta-price">₹{res.priceForTwo} for two</p>
        <p className="res-meta-address">
          <span>📍 {res.address}</span>
          <span className="bullet-dot">•</span>
          <span className="res-meta-distance">{res.distance} away</span>
        </p>

        {/* Quick Action Buttons */}
        <div className="action-buttons-row">
          <button className="action-pill-btn">✨ What's good?</button>
          <button className="action-pill-btn">🗺️ Directions</button>
          <button className="action-pill-btn">📞 Call</button>
          <button className="action-pill-btn">📤 Share</button>
        </div>
      </section>

      {/* Tab bar */}
      <section className="tabs-section">
        <div className="tabs-container">
          {['Offers', 'Menu', 'Ask anything *New*', 'Reviews'].map((tab) => (
            <button
              key={tab}
              className={`detail-tab ${activeTab === tab ? 'detail-tab--active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.replace('*New*', '')}
              {tab.includes('*New*') && <span className="tab-new-tag">New</span>}
            </button>
          ))}
        </div>
      </section>

      {/* Dynamic Tab Content */}
      <section className="tab-content-section">
        {activeTab === 'Offers' ? (
          <div className="offers-tab-content">
            {/* Primary Promo Card */}
            <div className="main-offer-card">
              <div className="main-offer-header">
                <span className="offer-badge-percent">%</span>
                <div className="offer-main-title">
                  <h3>FLAT {res.discountPercent}% OFF</h3>
                  <p>on paying bill with District dining</p>
                </div>
              </div>
              <div className="offer-main-footer">
                <span className="slots-tag">⚡ Only 4 slots left today!</span>
                <span className="bullet-dot">•</span>
                <span className="slots-tag">Valid all day</span>
              </div>
            </div>

            {/* Add-on benefits drop down */}
            <div className="addon-benefits-container">
              <div className="addon-header" onClick={() => setAddOnExpanded(!addOnExpanded)}>
                <span>➕ View add-on benefits (1)</span>
                <span className="arrow">{addOnExpanded ? '▲' : '▼'}</span>
              </div>
              {addOnExpanded && (
                <div className="addon-body">
                  <p className="cashback-desc">🎁 <strong>Extra 10% Cashback:</strong> Earn up to ₹150 cashback in your District Wallet on checkouts above ₹1,000!</p>
                </div>
              )}
            </div>

            {/* Bank Offers Horizontal Scroller */}
            <div className="bank-offers-section">
              <h4>PARTNER BANK OFFERS</h4>
              <div className="bank-offers-scroll">
                <div className="bank-card">
                  <div className="bank-logo hdfc">HDFC</div>
                  <div className="bank-offer-desc">
                    <h5>HDFC Pixel Card</h5>
                    <p>Extra 10% cashback (up to ₹250)</p>
                  </div>
                </div>
                <div className="bank-card">
                  <div className="bank-logo idfc">IDFC</div>
                  <div className="bank-offer-desc">
                    <h5>IDFC First Select</h5>
                    <p>15% instant discount (up to ₹300)</p>
                  </div>
                </div>
                <div className="bank-card">
                  <div className="bank-logo icici">ICICI</div>
                  <div className="bank-offer-desc">
                    <h5>ICICI Sapphiro</h5>
                    <p>Complimentary dessert + 10% OFF</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sample Bill Calculator Mockup */}
            <div className="bill-sample-calculator">
              <div className="bill-sample-header">
                <h4>ESTIMATED SAVINGS CALCULATOR</h4>
                <span className="calc-badge">Smart Calc</span>
              </div>
              <div className="bill-sample-row">
                <span>Original Bill Amount</span>
                <span>₹2,000</span>
              </div>
              <div className="bill-sample-row discount">
                <span>District {res.discountPercent}% Discount</span>
                <span>- ₹{2000 * (res.discountPercent / 100)}</span>
              </div>
              <div className="bill-sample-row plus">
                <span>10% Extra Wallet Cashback</span>
                <span>+ ₹{ (2000 - 2000 * (res.discountPercent / 100)) * 0.1 }</span>
              </div>
              <div className="bill-sample-divider"></div>
              <div className="bill-sample-row total">
                <span>Effective Net Bill</span>
                <span>₹{2000 - 2000 * (res.discountPercent / 100) - (2000 - 2000 * (res.discountPercent / 100)) * 0.1}</span>
              </div>
              <div className="bill-sample-footer">
                <span className="green-savings-badge">🔥 You save ₹{2000 * (res.discountPercent / 100) + (2000 - 2000 * (res.discountPercent / 100)) * 0.1} in total!</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="empty-tab-content">
            <span className="empty-icon">📖</span>
            <p>{activeTab} contents are simulated. Check the <strong>Offers</strong> tab for real checkout interactions!</p>
          </div>
        )}
      </section>

      {/* Sticky Bottom Actions inside app shell */}
      <div className="bottom-sticky-actions">
        <div className="sticky-buttons-row">
          <button className="btn-book-table" onClick={() => alert('Table Booking is simulated. Tap PAY BILL to experience the payment/split journey.')}>Book a table</button>
          <button className="btn-pay-bill" onClick={handlePayBill}>Pay bill</button>
        </div>

        {/* Elegant Integrated Split Entry hook */}
        <div className="plan-together-text-row" onClick={() => setShowInviteModal(true)}>
          <span className="group-icon">👥</span>
          <span className="plan-text">Dining with friends? <strong>Plan together & split instantly</strong></span>
          <span className="arrow">›</span>
        </div>
      </div>

      {/* Plan Together Invite Modal */}
      {showInviteModal && (
        <div className="invite-modal-overlay">
          <div className="invite-modal-sheet">
            <div className="sheet-drag-handle"></div>
            <div className="sheet-header">
              <h3>Plan Together with Friends</h3>
              <button className="close-sheet-btn" onClick={() => setShowInviteModal(false)}>✕</button>
            </div>
            <p className="sheet-intro">Select dining partners below. We will send invitations and auto-populate them in your bill split on checkout.</p>

            <div className="friends-select-list">
              {savedFriends.map((friend) => (
                <div
                  key={friend.id}
                  className={`friend-select-row ${selectedFriends.includes(friend.id) ? 'selected' : ''}`}
                  onClick={() => toggleFriend(friend.id)}
                >
                  <div className="friend-avatar" style={{ backgroundColor: friend.avatarColor }}>
                    {friend.initials}
                  </div>
                  <div className="friend-details">
                    <h4>{friend.name}</h4>
                    <p>{friend.upiId}</p>
                  </div>
                  <div className="friend-checkbox">
                    {selectedFriends.includes(friend.id) ? (
                      <span className="checked-icon">✓</span>
                    ) : (
                      <span className="unchecked-icon"></span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              className="btn-pay-bill btn-primary--full"
              style={{ width: '100%', marginTop: '20px' }}
              disabled={selectedFriends.length === 0}
              onClick={handleCreateInvitePlan}
            >
              Send Invite ({selectedFriends.length} selected)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantDetail;
