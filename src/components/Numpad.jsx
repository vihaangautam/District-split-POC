import React from 'react';
import './Numpad.css';

const Numpad = ({ value, onChange, maxLength = 6 }) => {
  const keys = [
    { key: '1', sub: ' ' },
    { key: '2', sub: 'ABC' },
    { key: '3', sub: 'DEF' },
    { key: '4', sub: 'GHI' },
    { key: '5', sub: 'JKL' },
    { key: '6', sub: 'MNO' },
    { key: '7', sub: 'PQRS' },
    { key: '8', sub: 'TUV' },
    { key: '9', sub: 'WXYZ' },
    { key: '.', sub: ' ' },
    { key: '0', sub: ' ' },
    { key: 'delete', sub: '⌫' }
  ];

  const handlePress = (key) => {
    let newValue = value;
    if (key === 'delete') {
      newValue = value.slice(0, -1);
    } else {
      if (value.length >= maxLength) return;
      if (key === '.' && value.includes('.')) return;
      if (key === '.' && value === '') {
        newValue = '0.';
      } else {
        newValue = value + key;
      }
    }
    onChange(newValue);
  };

  return (
    <div className="custom-numpad-container">
      <div className="numpad-grid">
        {keys.map((k, idx) => (
          <button
            key={idx}
            className={`numpad-key ${k.key === 'delete' ? 'delete-key' : ''}`}
            onClick={() => handlePress(k.key)}
          >
            {k.key === 'delete' ? (
              <span className="backspace-icon">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
                  <line x1="18" y1="9" x2="12" y2="15" />
                  <line x1="12" y1="9" x2="18" y2="15" />
                </svg>
              </span>
            ) : (
              <div className="key-content">
                <span className="key-num">{k.key}</span>
                <span className="key-sub">{k.sub}</span>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Numpad;
