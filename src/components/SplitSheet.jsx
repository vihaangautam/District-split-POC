import React, { useState, useEffect } from 'react';
import useSplitStore from '../store/splitStore';
import useFriendsStore from '../store/friendsStore';
import { formatINR, validateCustomShares } from '../utils/splitCalc';
import './SplitSheet.css';

const generateItemsForTotal = (total) => {
  if (total <= 0) return [];
  
  let count = 3;
  if (total < 600) {
    count = 2;
  } else if (total < 1500) {
    count = 3;
  } else if (total < 2500) {
    count = 4;
  } else if (total < 4000) {
    count = 5;
  } else {
    count = 6;
  }

  const allTemplates = [
    { name: 'Spicy Salmon Sushi', baseWeight: 0.35 },
    { name: 'Truffle Pork Bao', baseWeight: 0.22 },
    { name: 'Chicken Dim Sum', baseWeight: 0.18 },
    { name: 'Whiskey Sour', baseWeight: 0.15 },
    { name: 'Chili Oil Noodles', baseWeight: 0.07 },
    { name: 'Jasmine Tea', baseWeight: 0.03 }
  ];

  const activeTemplates = allTemplates.slice(0, count);
  const totalWeight = activeTemplates.reduce((sum, t) => sum + t.baseWeight, 0);
  const normalizedTemplates = activeTemplates.map(t => ({
    name: t.name,
    weight: t.baseWeight / totalWeight
  }));

  let sum = 0;
  const items = normalizedTemplates.map((template, idx) => {
    const price = idx === normalizedTemplates.length - 1
      ? +(total - sum).toFixed(2)
      : +(total * template.weight).toFixed(2);
    
    sum = +(sum + price).toFixed(2);
    return {
      id: `item-${idx + 1}`,
      name: template.name,
      price: price,
      assignees: idx === 0 ? ['self'] : []
    };
  });

  return items;
};

const SplitSheet = ({ onClose, onProceed }) => {
  const {
    getGrandTotal,
    participants,
    addParticipant,
    removeParticipant,
    splitMode,
    setSplitMode,
    getShares,
    customShares,
    setCustomShare,
    setIsItemised,
    setItems,
    totalAmount
  } = useSplitStore();

  const savedFriends = useFriendsStore((state) => state.friends);
  const addSavedFriend = useFriendsStore((state) => state.addFriend);

  // Local UI state
  const [showAddNewForm, setShowAddNewForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUpi, setNewUpi] = useState('');
  const [formError, setFormError] = useState('');
  const [showItemBanner, setShowItemBanner] = useState(false);

  // GPay Style Auto-Rebalancing State
  const [manuallyEdited, setManuallyEdited] = useState({});

  // District AI OCR Scanner State
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerStep, setScannerStep] = useState(0); // 0 = idle, 1 = connecting, 2 = scanning, 3 = parsing, 4 = complete
  const [ocrActiveBoxes, setOcrActiveBoxes] = useState({});
  const [scannerLogs, setScannerLogs] = useState([]);
  const [expandedItemId, setExpandedItemId] = useState(null);

  // Mock items list for By Itemised Split
  const [mockItems, setMockItems] = useState([]);

  // Initialize items from user entered amount when totalAmount changes
  useEffect(() => {
    const amount = totalAmount || 2240; // Fallback to 2240 if empty
    const generated = generateItemsForTotal(amount);
    setMockItems(generated);
  }, [totalAmount]);

  // Synchronize By Item mode state back to global Zustand store
  useEffect(() => {
    setIsItemised(splitMode === 'byItem');
    if (splitMode === 'byItem') {
      setItems(mockItems);
    }
  }, [splitMode, mockItems, setIsItemised, setItems]);

  const grandTotal = getGrandTotal();
  const baseShares = getShares();

  const getSharesOverride = () => {
    if (splitMode === 'byItem') {
      const itemShares = {};
      participants.forEach(p => { itemShares[p.id] = 0; });
      
      let assignedItemsTotal = 0;
      mockItems.forEach(item => {
        const itemAssignees = item.assignees.length > 0 
          ? item.assignees 
          : participants.map(p => p.id); // default to all if unassigned
        
        const perPerson = +(item.price / itemAssignees.length).toFixed(2);
        const remainder = +(item.price - perPerson * itemAssignees.length).toFixed(2);
        
        itemAssignees.forEach((aid, idx) => {
          const extra = idx === 0 ? remainder : 0;
          itemShares[aid] = +(itemShares[aid] + perPerson + extra).toFixed(2);
        });
        assignedItemsTotal += item.price;
      });
      
      // Distribute remaining taxes, tips and cashbacks (grandTotal - assignedItemsTotal) equally
      const remainderTaxTip = +(grandTotal - assignedItemsTotal).toFixed(2);
      if (remainderTaxTip !== 0) {
        const taxPerPerson = +(remainderTaxTip / participants.length).toFixed(2);
        const taxRemainder = +(remainderTaxTip - taxPerPerson * participants.length).toFixed(2);
        participants.forEach((p, idx) => {
          const extra = idx === 0 ? taxRemainder : 0;
          itemShares[p.id] = +(itemShares[p.id] + taxPerPerson + extra).toFixed(2);
        });
      }
      return itemShares;
    }
    return baseShares;
  };

  const shares = getSharesOverride();

  const handleCustomShareChange = (targetId, inputVal) => {
    const numericVal = parseFloat(inputVal) || 0;
    
    // 1. Update target's custom share in store
    setCustomShare(targetId, numericVal);
    
    // 2. Mark as manually edited
    const updatedEdited = { ...manuallyEdited, [targetId]: true };
    setManuallyEdited(updatedEdited);
    
    // 3. Get the absolute latest shares from Zustand store state to prevent stale closures
    const latestShares = useSplitStore.getState().customShares;
    
    // 4. Auto-distribute the remaining unassigned balance to others
    const editedIds = Object.keys(updatedEdited).filter(id => updatedEdited[id]);
    
    let allocatedTotal = 0;
    editedIds.forEach(id => {
      allocatedTotal += id === targetId ? numericVal : (latestShares[id] || 0);
    });
    
    const unallocated = +(grandTotal - allocatedTotal).toFixed(2);
    
    // Find non-edited participants
    const nonEditedParticipants = participants.filter(p => !updatedEdited[p.id]);
    
    if (nonEditedParticipants.length > 0) {
      const perPersonShare = +(unallocated / nonEditedParticipants.length).toFixed(2);
      const remainder = +(unallocated - perPersonShare * nonEditedParticipants.length).toFixed(2);
      
      nonEditedParticipants.forEach((p, idx) => {
        const extra = idx === 0 ? remainder : 0;
        const finalShare = +(perPersonShare + extra).toFixed(2);
        setCustomShare(p.id, finalShare >= 0 ? finalShare : 0);
      });
    }
  };

  // Scanner simulation controller
  useEffect(() => {
    if (!isScannerOpen) {
      setScannerStep(0);
      setOcrActiveBoxes({});
      setScannerLogs([]);
      return;
    }

    setScannerStep(1);
    setScannerLogs(['Establishing secure link with District AI...']);

    const t1 = setTimeout(() => {
      setScannerStep(2);
      setScannerLogs(prev => [
        ...prev,
        'Viewfinder calibrated. Analysing image dimensions...',
        'Sweeping laser... Performing character segmentation...'
      ]);
    }, 1200);

    const tBox1 = setTimeout(() => setOcrActiveBoxes(prev => ({ ...prev, box1: true })), 1800);
    const tBox2 = setTimeout(() => setOcrActiveBoxes(prev => ({ ...prev, box2: true })), 2400);
    const tBox3 = setTimeout(() => setOcrActiveBoxes(prev => ({ ...prev, box3: true })), 3000);
    const tBox4 = setTimeout(() => setOcrActiveBoxes(prev => ({ ...prev, box4: true })), 3600);
    const tBox5 = setTimeout(() => setOcrActiveBoxes(prev => ({ ...prev, box5: true })), 4200);

    const t2 = setTimeout(() => {
      setScannerStep(3);
      setScannerLogs(prev => [
        ...prev,
        'OCR matrix extraction complete. Aligning grid layout...',
        'Menu taxonomy mapped: 5 premium items matched. Taxes/Tips subtotal queued.'
      ]);
    }, 4600);

    const t3 = setTimeout(() => {
      setScannerStep(4);
      setScannerLogs(prev => [
        ...prev,
        'Success! Extracted 5 items totaling ₹2,240.00. Ready to import!'
      ]);
    }, 5800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(tBox1);
      clearTimeout(tBox2);
      clearTimeout(tBox3);
      clearTimeout(tBox4);
      clearTimeout(tBox5);
    };
  }, [isScannerOpen]);

  const handleApplyExtractedItems = () => {
    setMockItems([
      { id: 'scanned1', name: 'Truffle Pork Bao', price: 450, assignees: [] },
      { id: 'scanned2', name: 'Spicy Salmon Sushi', price: 650, assignees: [] },
      { id: 'scanned3', name: 'Chicken Dim Sum', price: 380, assignees: [] },
      { id: 'scanned4', name: 'Whiskey Sour', price: 580, assignees: [] },
      { id: 'scanned5', name: 'Jasmine Tea', price: 180, assignees: [] }
    ]);
    setIsScannerOpen(false);
  };

  const toggleItemAssignee = (itemId, participantId) => {
    setMockItems(prevItems =>
      prevItems.map(item => {
        if (item.id !== itemId) return item;
        const exists = item.assignees.includes(participantId);
        const newAssignees = exists
          ? item.assignees.filter(id => id !== participantId)
          : [...item.assignees, participantId];
        return { ...item, assignees: newAssignees };
      })
    );
  };

  // Sync saved friends selection to store participants
  // The store already has 'self' by default. We check which participants exist.
  const selectedFriendIds = participants
    .filter(p => !p.isOrganiser)
    .map(p => {
      // Find matching saved friend by name or UPI to link them
      const match = savedFriends.find(f => f.upiId === p.upiId);
      return match ? match.id : null;
    })
    .filter(Boolean);

  const handleFriendToggle = (friend) => {
    const isSelected = selectedFriendIds.includes(friend.id);
    if (isSelected) {
      // Remove from store participants
      const participant = participants.find(p => p.upiId === friend.upiId);
      if (participant) removeParticipant(participant.id);
      
      // Auto remove from mockItems assignees too to keep synced
      setMockItems(prev => prev.map(item => ({
        ...item,
        assignees: item.assignees.filter(aid => aid !== (participant ? participant.id : ''))
      })));
    } else {
      // Add to store participants
      addParticipant(friend.name, friend.upiId);
    }
  };

  const handleAddNewFriendSubmit = (e) => {
    e.preventDefault();
    if (!newName || !newUpi) {
      setFormError('Please fill in both fields.');
      return;
    }
    if (!newUpi.includes('@')) {
      setFormError('Invalid UPI ID.');
      return;
    }

    // 1. Add to saved friends store
    const newFriend = addSavedFriend(newName, newUpi);
    // 2. Auto-select / Add to split participants
    addParticipant(newFriend.name, newFriend.upiId);

    // Reset form
    setNewName('');
    setNewUpi('');
    setShowAddNewForm(false);
    setFormError('');
  };

  // Setup default custom shares if custom mode selected
  useEffect(() => {
    if (splitMode === 'custom') {
      setManuallyEdited({});
      // Pre-fill equal shares in custom mode
      const equalShare = +(grandTotal / participants.length).toFixed(2);
      const remainder = +(grandTotal - equalShare * participants.length).toFixed(2);
      participants.forEach((p, idx) => {
        const extra = idx === 0 ? remainder : 0;
        setCustomShare(p.id, +(equalShare + extra).toFixed(2));
      });
    }
  }, [splitMode, participants.length, grandTotal]);

  const customDiff = splitMode === 'custom' ? validateCustomShares(customShares, grandTotal) : 0;

  return (
    <div className="splitsheet-overlay">
      <div className="splitsheet-container animate-slide-up">
        {/* Top bar drag handle */}
        <div className="splitsheet-handle" onClick={onClose}></div>

        <div className="splitsheet-header">
          <div className="splitsheet-title-area">
            <h3>Pay & Split Bill</h3>
            <p className="total-split-badge">Total Bill: <span>₹{formatINR(grandTotal)}</span></p>
          </div>
          <button className="splitsheet-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="splitsheet-body">
          {/* Proximity Radar section */}
          <div className="splitsheet-section">
            <h4 className="splitsheet-section-title">Who's at the table? <span className="badge-new">Nearby</span></h4>
            <div className="radar-concept-wrap">
              <div className="radar-rings-container">
                <div className="radar-pulse-ring sp3"></div>
                <div className="radar-pulse-ring sp2"></div>
                <div className="radar-pulse-ring sp1">
                  <div className="radar-user-center">
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="white">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                  </div>
                  {/* Floating Nearby Friends */}
                  <div 
                    className={`radar-avatar-floating meghna ${selectedFriendIds.includes('f2') ? 'active' : ''}`}
                    onClick={() => handleFriendToggle(savedFriends.find(f => f.id === 'f2'))}
                  >
                    <div className="avatar-circle" style={{ backgroundColor: '#4D96FF' }}>M</div>
                    <span className="avatar-label">Meghna {selectedFriendIds.includes('f2') ? '✓' : ''}</span>
                  </div>
                  <div 
                    className={`radar-avatar-floating kabir ${selectedFriendIds.includes('f1') ? 'active' : ''}`}
                    onClick={() => handleFriendToggle(savedFriends.find(f => f.id === 'f1'))}
                  >
                    <div className="avatar-circle" style={{ backgroundColor: '#FF6B6B' }}>K</div>
                    <span className="avatar-label">Kabir {selectedFriendIds.includes('f1') ? '✓' : ''}</span>
                  </div>
                  <div 
                    className={`radar-avatar-floating rohan ${selectedFriendIds.includes('f3') ? 'active' : ''}`}
                    onClick={() => handleFriendToggle(savedFriends.find(f => f.id === 'f3'))}
                  >
                    <div className="avatar-circle" style={{ backgroundColor: '#6BCB77' }}>R</div>
                    <span className="avatar-label">Rohan {selectedFriendIds.includes('f3') ? '✓' : ''}</span>
                  </div>
                </div>
              </div>
              <p className="radar-feedback-text">3 District users detected nearby · tap to split instantly</p>
            </div>
          </div>

          {/* Section 1: Friend selector pills */}
          <div className="splitsheet-section">
            <h4 className="splitsheet-section-title">ALL ADDED DINING PARTNERS</h4>
            <div className="friend-chips-container">
              {savedFriends.map((friend) => {
                const isSelected = selectedFriendIds.includes(friend.id);
                return (
                  <button
                    key={friend.id}
                    className={`friend-chip ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleFriendToggle(friend)}
                  >
                    <span className="friend-chip-avatar" style={{ backgroundColor: friend.avatarColor }}>
                      {friend.initials}
                    </span>
                    <span className="friend-chip-name">{friend.name}</span>
                    {isSelected && <span className="friend-chip-check">✓</span>}
                  </button>
                );
              })}

              <button
                className="friend-chip add-new-chip"
                onClick={() => setShowAddNewForm(!showAddNewForm)}
              >
                <span className="friend-chip-avatar add">+</span>
                <span className="friend-chip-name">Add new</span>
              </button>
            </div>

            {/* Inline Quick Add Friend Form */}
            {showAddNewForm && (
              <form onSubmit={handleAddNewFriendSubmit} className="quick-add-form animate-fade-in">
                <h5>Add New Dining Partner</h5>
                {/* Contact suggestion picker helper */}
                <div className="suggested-contacts-picker">
                  <span className="picker-label">Suggested Contacts:</span>
                  <div className="picker-chips">
                    {savedFriends.filter(f => !selectedFriendIds.includes(f.id)).slice(0,2).map(f => (
                      <span key={f.id} className="picker-pill" onClick={() => { handleFriendToggle(f); setShowAddNewForm(false); }}>
                        {f.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="quick-add-inputs" style={{ marginTop: '8px' }}>
                  <input
                    type="text"
                    placeholder="Friend's Name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="quick-input"
                  />
                  <input
                    type="text"
                    placeholder="UPI ID (e.g. name@upi)"
                    value={newUpi}
                    onChange={(e) => setNewUpi(e.target.value)}
                    className="quick-input"
                  />
                </div>
                {formError && <p className="quick-form-error">{formError}</p>}
                <div className="quick-form-actions">
                  <button type="button" className="btn-secondary btn-sm" onClick={() => setShowAddNewForm(false)}>Cancel</button>
                  <button type="submit" className="btn-pay-bill btn-sm" style={{ background: 'var(--district-purple)', color: 'white' }}>Save & Add</button>
                </div>
              </form>
            )}
          </div>

          {/* Section 2: Split Mode segmented control */}
          <div className="splitsheet-section">
            <h4 className="splitsheet-section-title">SPLIT METHOD</h4>
            <div className="split-mode-segments">
              <button
                className={`segment-btn ${splitMode === 'equal' ? 'active' : ''}`}
                onClick={() => { setSplitMode('equal'); setShowItemBanner(false); }}
              >
                Equal
              </button>
              <button
                className={`segment-btn ${splitMode === 'custom' ? 'active' : ''}`}
                onClick={() => { setSplitMode('custom'); setShowItemBanner(false); }}
              >
                Custom
              </button>
              <button
                className={`segment-btn ${splitMode === 'byItem' ? 'active' : ''}`}
                onClick={() => {
                  setSplitMode('byItem');
                  setShowItemBanner(true);
                }}
              >
                By Item
              </button>
            </div>

            {/* Custom Inline Dismissible Banner replacing browser alert() */}
            {showItemBanner && (
              <div className="inline-dismissible-banner animate-scale-in">
                <div className="banner-left-border"></div>
                <div className="banner-content-body">
                  <span className="banner-info-tag">INFO</span>
                  <p>Itemised splitting is active! Tap companionship avatars next to dishes to split them, leftovers split as tax & tips.</p>
                </div>
                <button className="banner-close-cross" onClick={() => setShowItemBanner(false)}>✕</button>
              </div>
            )}
          </div>

          {/* Section 2.5: Interactive Item Assignment List (Only in By Item mode) */}
          {splitMode === 'byItem' && (
            <div className="splitsheet-section animate-scale-in animate-fade-in">
              {/* AI Receipt Scanner Card Callout */}
              <div className="ai-scanner-callout-card">
                <div className="scanner-callout-left">
                  <span className="scanner-sparkle-icon">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </span>
                  <div className="scanner-callout-text">
                    <h5>District AI Receipt Scanner</h5>
                    <p>Skip manual entry. Snap/upload a bill to parse items instantly.</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-scan-receipt"
                  onClick={() => setIsScannerOpen(true)}
                >
                  Scan Bill
                </button>
              </div>

              <h4 className="splitsheet-section-title" style={{ marginTop: '16px' }}>ASSIGN DISHES TO DINERS</h4>
              <div className="item-assignment-list">
                {mockItems.map((item) => {
                  const isExpanded = expandedItemId === item.id;
                  
                  // Generate list of assigned participants to render stacked avatars
                  const assignedParticipants = (participants || []).filter(p => item.assignees.includes(p.id));
                  // If unassigned, it splits equally among all, so let's show all stacked to represent "everyone"
                  const displayStack = assignedParticipants.length > 0 ? assignedParticipants : (participants || []);

                  return (
                    <div 
                      key={item.id} 
                      className={`item-assignment-row ${isExpanded ? 'expanded' : ''}`}
                    >
                      {/* Accordion Row Header */}
                      <div 
                        className="item-row-header"
                        onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                      >
                        <div className="item-details-left">
                          <span className="item-dish-name">{item.name}</span>
                          <span className="item-dish-price">₹{formatINR(item.price)}</span>
                        </div>
                        
                        <div className="item-row-right-area">
                          {/* Collab Avatar overlapping stack */}
                          <div className="avatar-collab-stack">
                            {displayStack.slice(0, 3).map((person, index) => (
                              <div 
                                key={person.id} 
                                className="avatar-stack-bubble"
                                style={{ 
                                  backgroundColor: person.isOrganiser ? 'var(--district-purple)' : '#534AB7',
                                  zIndex: 10 - index
                                }}
                              >
                                {person.isOrganiser ? 'You' : person.name.charAt(0).toUpperCase()}
                              </div>
                            ))}
                            {displayStack.length > 3 && (
                              <div className="avatar-stack-bubble overflow-bubble" style={{ backgroundColor: '#2D2D2D' }}>
                                +{displayStack.length - 3}
                              </div>
                            )}
                          </div>
                          
                          {/* Chevron dropdown */}
                          <span className="item-chevron">▼</span>
                        </div>
                      </div>

                      {/* Dropdown Checklist Drawer */}
                      {isExpanded && (
                        <div className="item-assignees-drawer animate-slide-up">
                          <p className="drawer-title-sub">Select who split this dish:</p>
                          <div className="drawer-grid">
                            {(participants || []).map((person) => {
                              const isAssigned = item.assignees.includes(person.id);
                              return (
                                <button
                                  key={person.id}
                                  type="button"
                                  className={`drawer-diner-pill ${isAssigned ? 'active' : ''}`}
                                  onClick={() => toggleItemAssignee(item.id, person.id)}
                                >
                                  <span className="drawer-diner-checkbox">
                                    <span className={`custom-checkbox-dot ${isAssigned ? 'checked' : ''}`}></span>
                                  </span>
                                  <span className="drawer-diner-name">
                                    {person.isOrganiser ? 'You' : person.name}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 3: Live Split Breakdown */}
          <div className="splitsheet-section">
            <h4 className="splitsheet-section-title">BILL SHARE PREVIEW</h4>
            
            <div className="split-shares-list">
              {participants.map((person) => {
                const shareAmount = shares[person.id] || 0;
                
                return (
                  <div key={person.id} className="share-row-item">
                    <div className="share-row-left">
                      <div
                        className="share-row-avatar"
                        style={{
                          background: person.isOrganiser ? 'var(--district-purple)' : '#333'
                        }}
                      >
                        {person.isOrganiser ? 'Org' : person.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="share-row-names">
                        <span className="share-person-name">
                          {person.isOrganiser ? 'You (Organiser)' : person.name}
                        </span>
                        <span className="share-person-upi">{person.upiId || 'No UPI added'}</span>
                      </div>
                    </div>

                    <div className="share-row-right">
                      {splitMode === 'custom' ? (
                        <div className="custom-input-wrapper">
                          <span className="rs-symbol">₹</span>
                          <input
                            type="number"
                            className="custom-share-input"
                            value={customShares[person.id] || ''}
                            onChange={(e) => handleCustomShareChange(person.id, e.target.value)}
                          />
                        </div>
                      ) : (
                        <span className="share-amount-display">₹{formatINR(shareAmount)}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Custom Mode Live Validation Banner */}
            {splitMode === 'custom' && (
              <div className={`custom-validation-banner ${customDiff === 0 ? 'valid' : 'invalid'}`}>
                {customDiff === 0 ? (
                  <span>Everything matches perfectly! Ready to split.</span>
                ) : customDiff > 0 ? (
                  <span>Distributed ₹{formatINR(Math.abs(customDiff))} too much (Reduce amounts).</span>
                ) : (
                  <span>₹{formatINR(Math.abs(customDiff))} remaining to distribute (Add more).</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action split footer inside sheet */}
        <div className="splitsheet-footer">
          <button
            className="btn-pay-bill"
            style={{
              width: '100%',
              background: splitMode === 'custom' && customDiff !== 0 ? '#444' : 'var(--district-purple-gradient)',
              color: 'white',
              boxShadow: '0 4px 20px rgba(108, 92, 231, 0.4)'
            }}
            disabled={splitMode === 'custom' && customDiff !== 0}
            onClick={onProceed}
          >
            Split & Pay ₹{formatINR(grandTotal)}
          </button>
        </div>

        {/* District AI Receipt Scanner Viewfinder Overlay */}
        {isScannerOpen && (
          <div className="splitsheet-scanner-overlay animate-fade-in">
            <div className="scanner-modal-container animate-scale-in">
              <div className="scanner-modal-header">
                <div className="scanner-header-title">
                  <span className="scanner-live-badge">LIVE SCANNER</span>
                  <h4>District AI Bill Scanner</h4>
                </div>
                <button
                  type="button"
                  className="scanner-close-btn"
                  onClick={() => setIsScannerOpen(false)}
                >
                  ✕
                </button>
              </div>

              <div className="scanner-modal-body">
                {/* Viewfinder Frame */}
                <div className="scanner-viewfinder-frame">
                  {/* Glowing Laser Sweep Line */}
                  {scannerStep === 2 && <div className="scanner-laser-line"></div>}

                  {/* Receipt backdrop */}
                  <img
                    src="/assets/fatty_bao_receipt.png"
                    alt="Fatty Bao Receipt"
                    className="scanner-receipt-image"
                  />

                  {/* Augmented Reality (AR) OCR Bounding Boxes */}
                  {ocrActiveBoxes.box1 && (
                    <div className="ocr-bounding-box box1 neon-green-pulse">
                      Truffle Pork Bao ₹450.00
                    </div>
                  )}
                  {ocrActiveBoxes.box2 && (
                    <div className="ocr-bounding-box box2 neon-green-pulse">
                      Spicy Salmon Sushi ₹650.00
                    </div>
                  )}
                  {ocrActiveBoxes.box3 && (
                    <div className="ocr-bounding-box box3 neon-green-pulse">
                      Chicken Dim Sum ₹380.00
                    </div>
                  )}
                  {ocrActiveBoxes.box4 && (
                    <div className="ocr-bounding-box box4 neon-green-pulse">
                      Whiskey Sour ₹580.00
                    </div>
                  )}
                  {ocrActiveBoxes.box5 && (
                    <div className="ocr-bounding-box box5 neon-green-pulse">
                      Jasmine Tea ₹180.00
                    </div>
                  )}
                </div>

                {/* AI Log Console Console (Sleek dark glassmorphic box) */}
                <div className="scanner-logs-terminal">
                  <div className="terminal-header">
                    <span className="terminal-dot red"></span>
                    <span className="terminal-dot yellow"></span>
                    <span className="terminal-dot green"></span>
                    <span className="terminal-title">district_ai_logs.sh</span>
                  </div>
                  <div className="terminal-body">
                    {scannerLogs.map((log, index) => (
                      <p key={index} className="terminal-log-line">
                        {log}
                      </p>
                    ))}
                    {scannerStep === 1 && <span className="terminal-typing-cursor">█</span>}
                    {scannerStep === 2 && <span className="terminal-typing-cursor">█</span>}
                    {scannerStep === 3 && <span className="terminal-typing-cursor">█</span>}
                  </div>
                </div>
              </div>

              {/* Action Buttons at the bottom of the scanner */}
              <div className="scanner-modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsScannerOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={`btn-pay-bill ${scannerStep < 4 ? 'disabled' : ''}`}
                  disabled={scannerStep < 4}
                  style={{
                    background: scannerStep < 4 ? '#333' : 'var(--district-purple-gradient)',
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--font-weight-bold)'
                  }}
                  onClick={handleApplyExtractedItems}
                >
                  {scannerStep < 4 ? 'Analyzing Receipt...' : 'Apply Extracted Items'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SplitSheet;
