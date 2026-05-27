import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useSplitStore from '../store/splitStore';
import './BottomNav.css';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    {
      id: 'foryou',
      label: 'For you',
      path: '/foryou',
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
        </svg>
      )
    },
    {
      id: 'movies',
      label: 'Movies',
      path: '/movies',
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
          <line x1="7" y1="2" x2="7" y2="22" />
          <line x1="17" y1="2" x2="17" y2="22" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <line x1="2" y1="7" x2="7" y2="7" />
          <line x1="2" y1="17" x2="7" y2="17" />
          <line x1="17" y1="17" x2="22" y2="17" />
          <line x1="17" y1="7" x2="22" y2="7" />
        </svg>
      )
    },
    {
      id: 'events',
      label: 'Events',
      path: '/events',
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      )
    },
    {
      id: 'dining',
      label: 'Dining',
      path: '/',
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v20" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      )
    }
  ];

  // Tracker is accessible separately, or we map location to active tab.
  // Dining is active at / (DiningHome) and subpaths of dining.
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.startsWith('/restaurant') || path.startsWith('/pay') || path === '/') {
      return 'dining';
    }
    if (path === '/tracker') {
      return 'tracker';
    }
    const matchingTab = tabs.find(tab => tab.path === path);
    return matchingTab ? matchingTab.id : 'dining';
  };

  const activeTab = getActiveTab();

  const handleTabClick = (path) => {
    const currentPath = location.pathname;
    const isCheckoutFlow = currentPath.startsWith('/pay') || currentPath === '/success' || currentPath === '/tracker';
    const isGoingAway = path === '/' || path === '/foryou' || path === '/movies' || path === '/events';

    if (isCheckoutFlow && isGoingAway) {
      useSplitStore.getState().resetSession();
    }
    navigate(path);
  };

  return (
    <div className="bottom-nav">
      <div className="bottom-nav-inner">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`bottom-nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => handleTabClick(tab.path)}
          >
            <div className="bottom-nav-icon">{tab.icon}</div>
            <span className="bottom-nav-label">{tab.label}</span>
          </button>
        ))}
        {/* We also add a Tracker tab here as a secret/extra luxury tab for easy access, 
            or we can make it a secondary CTA. Let's make it a floating link or a 5th tab! */}
        <button
          className={`bottom-nav-item ${activeTab === 'tracker' ? 'active' : ''}`}
          onClick={() => handleTabClick('/tracker')}
        >
          <div className="bottom-nav-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <span className="bottom-nav-label">Tracker</span>
        </button>
      </div>
    </div>
  );
};

export default BottomNav;
