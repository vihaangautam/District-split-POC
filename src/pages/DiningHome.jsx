import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './DiningHome.css';

const DiningHome = () => {
  const navigate = useNavigate();
  const [selectedLocation, setSelectedLocation] = useState('Sector 29, Gurugram');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const restaurants = [
    {
      id: 'fatty-bao',
      name: 'The Fatty Bao',
      image: '/assets/fatty_bao.jpg', // We will generate this asset later
      rating: '4.4',
      cuisine: 'Asian, Sushi, Dim Sum',
      priceForTwo: 1800,
      distance: '1.2 km',
      discount: 'FLAT 20% OFF on paying bill',
      popular: true
    },
    {
      id: 'whiskey-samba',
      name: 'Whiskey Samba',
      image: '/assets/whiskey_samba.jpg',
      rating: '4.6',
      cuisine: 'Continental, Italian, Fusion',
      priceForTwo: 2500,
      distance: '2.8 km',
      discount: 'FLAT 30% OFF on booking & paying',
      popular: true
    },
    {
      id: 'serafina',
      name: 'Serafina Italian Spot',
      image: '/assets/serafina.jpg',
      rating: '4.2',
      cuisine: 'Italian, Pizza, Wine Bar',
      priceForTwo: 2200,
      distance: '3.4 km',
      discount: 'FLAT 15% OFF on paying bill',
      popular: false
    },
    {
      id: 'olly',
      name: 'Olly - Olive\'s All Day Cafe',
      image: '/assets/olly.jpg',
      rating: '4.3',
      cuisine: 'Cafe, Healthy Food, Desserts',
      priceForTwo: 1200,
      distance: '0.9 km',
      discount: 'FLAT 25% OFF on paying via District',
      popular: false
    }
  ];

  const filters = [
    'Filters ↓',
    'Saved by you',
    '30% OFF & above',
    'Outdoor Dining',
    'Book Table',
    'Trending Spot'
  ];

  const categories = [
    { name: 'Drink & Dine', emoji: '🥂' },
    { name: 'Family', emoji: '👨‍👩‍👧' },
    { name: 'Fresh Air', emoji: '🌿' },
    { name: 'Buffet Feast', emoji: '🍕' }
  ];

  const filteredRestaurants = restaurants.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.cuisine.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeFilter === '30% OFF & above') {
      return matchesSearch && r.discount.includes('30%');
    }
    if (activeFilter === 'Saved by you') {
      return matchesSearch && r.id === 'fatty-bao'; // simulate saved
    }
    return matchesSearch;
  });

  return (
    <div className="dining-home-container">
      {/* Location / Profile Header */}
      <header className="dining-header">
        <div className="location-selector" onClick={() => alert('Location changes are disabled for POC.')}>
          <div className="location-indicator">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
            <span className="location-name">{selectedLocation}</span>
            <span className="dropdown-arrow">▼</span>
          </div>
        </div>
        <div className="header-actions">
          <button className="header-btn" title="Bookmarks">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          <div className="avatar-icon">P</div>
        </div>
      </header>

      {/* Dynamic Tagline Title */}
      <div className="brand-hero-title">
        <h1>Dining</h1>
        <p className="brand-hero-subtitle">Pay via District to save up to 40% instantly</p>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <div className="search-input-wrapper">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" className="search-icon">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="search-field"
            placeholder="Search for 'Asian Fusion Spots'..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Promotional Banner */}
      <div className="promo-banner" onClick={() => navigate('/restaurant/fatty-bao')}>
        <div className="promo-banner-content">
          <span className="banner-tag">OFFER ZONE</span>
          <h2>CRICKET FESTIVAL DINE</h2>
          <p>Get up to 40% OFF + Extra 10% Cashback on checkout</p>
          <button className="promo-action-btn">Explore restaurants →</button>
        </div>
      </div>

      {/* Category Horizontal Scroll */}
      <div className="categories-section">
        <h3>DISCOVER MORE</h3>
        <div className="categories-scroll">
          {categories.map((cat, idx) => (
            <div key={idx} className="category-pill-card">
              <span className="cat-emoji">{cat.emoji}</span>
              <span className="cat-name">{cat.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Horizontal Scroll */}
      <div className="filters-section">
        <div className="filters-scroll">
          {filters.map((filter, index) => (
            <button
              key={index}
              className={`filter-pill ${activeFilter === filter ? 'filter-pill--active' : ''}`}
              onClick={() => setActiveFilter(activeFilter === filter ? 'All' : filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Restaurant List Section */}
      <div className="restaurants-section">
        <div className="section-header-flourish">
          <h3>TOP PICKS FOR YOU</h3>
          <span className="flourish-line"></span>
        </div>

        <div className="restaurant-cards-list">
          {filteredRestaurants.map((res) => (
            <div
              key={res.id}
              className="restaurant-card"
              onClick={() => navigate(`/restaurant/${res.id}`)}
            >
              <div className="res-image-wrapper">
                <img
                  src={res.image}
                  alt={res.name}
                  onError={(e) => {
                    // Fallback visual aesthetic gradient in case image isn't loaded yet
                    e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="url(%23g)"/><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%236C5CE7"/><stop offset="100%" stop-color="%238B5CF6"/></linearGradient></defs></svg>';
                  }}
                  className="res-card-image"
                />
                <div className="res-badge-overlay">
                  <div className="rating-badge">
                    <span>{res.rating}</span>
                    <span className="star-icon">★</span>
                  </div>
                </div>
                {res.popular && <span className="res-popular-tag">TRENDING</span>}
              </div>
              <div className="res-info-container">
                <div className="res-name-row">
                  <h4>{res.name}</h4>
                  <span className="res-distance">{res.distance}</span>
                </div>
                <p className="res-cuisines">{res.cuisine}</p>
                <div className="res-meta-row">
                  <span className="res-price-for-two">₹{res.priceForTwo} for two</span>
                  <span className="bullet-dot">•</span>
                  <span className="res-location-tag">DLF Phase 3</span>
                </div>
                <div className="res-offer-footer">
                  <div className="discount-tag">
                    <span className="percent-icon">🏷️</span> {res.discount}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filteredRestaurants.length === 0 && (
            <div className="empty-search-state">
              <span className="empty-icon">🍽️</span>
              <p>No restaurants match your search or filter.</p>
              <button className="btn-secondary btn-sm" onClick={() => { setSearchQuery(''); setActiveFilter('All'); }}>Reset Filters</button>
            </div>
          )}
        </div>
      </div>

      {/* Floating Interactive Hook: Group planning */}
      <div className="group-invite-fab" onClick={() => alert('Group Plan: You can invite your saved friends to book Fatty Bao together. They will get notified and you can split instantly on checkout!')}>
        <div className="group-invite-content">
          <div className="invite-avatars">
            <span className="avatar-chip" style={{ backgroundColor: '#FF6B6B' }}>K</span>
            <span className="avatar-chip" style={{ backgroundColor: '#4D96FF' }}>M</span>
            <span className="avatar-chip" style={{ backgroundColor: '#6BCB77' }}>+3</span>
          </div>
          <div className="invite-desc">
            <h4>Dining with friends?</h4>
            <p>Plan, invite & pay together seamlessly</p>
          </div>
          <div className="invite-arrow">→</div>
        </div>
      </div>
    </div>
  );
};

export default DiningHome;
