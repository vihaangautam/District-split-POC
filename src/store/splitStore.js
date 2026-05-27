import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { calcEqualSplit, calcItemSplit, calcTip, calcCashback } from '../utils/splitCalc';

const initialState = {
  // Session
  sessionId: '',

  // Bill
  totalAmount: 0,
  items: [],           // [{ id, name, price, assignees: [] }]
  tipType: 'percent',  // 'percent' | 'flat'
  tipValue: 0,
  restaurantName: '',
  date: new Date().toISOString().split('T')[0],
  isItemised: false,

  // People
  participants: [
    { id: 'self', name: '', upiId: '', isOrganiser: true }
  ],

  // Split
  splitMode: 'equal',    // 'equal' | 'byItem' | 'custom'
  customShares: {},      // { participantId: amount } — only used in custom mode

  // Payment state
  organiserPaid: false,
  collectionStatus: {},  // { participantId: 'pending' | 'paid' | 'manual' }
};

const useSplitStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      // --- Session ---
      initSession: () => {
        const state = get();
        if (!state.sessionId) {
          set({ sessionId: uuidv4() });
        }
      },

      // --- Bill Actions ---
      setTotalAmount: (amount) => set({ totalAmount: amount }),

      setRestaurantName: (name) => set({ restaurantName: name }),

      setDate: (date) => set({ date }),

      setIsItemised: (val) => set({ isItemised: val }),

      setItems: (items) => set({ items }),

      addItem: (name, price) => set((state) => ({
        items: [...state.items, { id: uuidv4(), name, price: Number(price), assignees: [] }]
      })),

      removeItem: (id) => set((state) => ({
        items: state.items.filter(item => item.id !== id)
      })),

      updateItem: (id, updates) => set((state) => ({
        items: state.items.map(item =>
          item.id === id ? { ...item, ...updates } : item
        )
      })),

      setTipType: (type) => set({ tipType: type }),
      setTipValue: (value) => set({ tipValue: value }),

      // --- People Actions ---
      setOrganiserInfo: (name, upiId) => set((state) => ({
        participants: state.participants.map(p =>
          p.isOrganiser ? { ...p, name, upiId } : p
        )
      })),

      addParticipant: (name, upiId) => set((state) => {
        const newParticipant = {
          id: uuidv4(),
          name,
          upiId,
          isOrganiser: false
        };
        const updatedStatus = { ...state.collectionStatus, [newParticipant.id]: 'pending' };
        return {
          participants: [...state.participants, newParticipant],
          collectionStatus: updatedStatus
        };
      }),

      removeParticipant: (id) => set((state) => {
        const updated = { ...state.collectionStatus };
        delete updated[id];
        const updatedCustom = { ...state.customShares };
        delete updatedCustom[id];
        return {
          participants: state.participants.filter(p => p.id !== id),
          collectionStatus: updated,
          customShares: updatedCustom
        };
      }),

      // --- Split Actions ---
      setSplitMode: (mode) => set({ splitMode: mode }),

      setCustomShare: (participantId, amount) => set((state) => ({
        customShares: { ...state.customShares, [participantId]: Number(amount) }
      })),

      setItemAssignees: (itemId, assignees) => set((state) => ({
        items: state.items.map(item =>
          item.id === itemId ? { ...item, assignees } : item
        )
      })),

      // --- Payment Actions ---
      markOrganiserPaid: () => set({ organiserPaid: true }),

      markParticipantPaid: (id, status = 'manual') => set((state) => ({
        collectionStatus: { ...state.collectionStatus, [id]: status }
      })),

      // --- Computed Getters (called as functions) ---
      getTipAmount: () => {
        const { totalAmount, tipType, tipValue, isItemised, items } = get();
        const base = isItemised
          ? items.reduce((sum, item) => sum + item.price, 0)
          : totalAmount;
        return calcTip(base, tipType, tipValue);
      },

      getGrandTotal: () => {
        const { totalAmount, isItemised, items } = get();
        const base = isItemised
          ? items.reduce((sum, item) => sum + item.price, 0)
          : totalAmount;
        const tipAmount = get().getTipAmount();
        return +(base + tipAmount).toFixed(2);
      },

      getSubtotal: () => {
        const { totalAmount, isItemised, items } = get();
        return isItemised
          ? items.reduce((sum, item) => sum + item.price, 0)
          : totalAmount;
      },

      getCashback: () => {
        return calcCashback(get().getGrandTotal());
      },

      getShares: () => {
        const { splitMode, participants, customShares, items } = get();
        const grandTotal = get().getGrandTotal();

        switch (splitMode) {
          case 'equal':
            return calcEqualSplit(grandTotal, participants);

          case 'byItem': {
            const tipAmount = get().getTipAmount();
            const itemShares = calcItemSplit(items, participants);
            // Distribute tip equally
            if (tipAmount > 0) {
              const tipPerPerson = +(tipAmount / participants.length).toFixed(2);
              const tipRemainder = +(tipAmount - tipPerPerson * participants.length).toFixed(2);
              participants.forEach((p, i) => {
                itemShares[p.id] = +(itemShares[p.id] + tipPerPerson + (i === 0 ? tipRemainder : 0)).toFixed(2);
              });
            }
            return itemShares;
          }

          case 'custom':
            return { ...customShares };

          default:
            return calcEqualSplit(grandTotal, participants);
        }
      },

      getAmountToCollect: () => {
        const shares = get().getShares();
        const { participants } = get();
        return (participants || [])
          .filter(p => p && !p.isOrganiser)
          .reduce((sum, p) => sum + (shares[p.id] || 0), 0);
      },

      getNetCost: () => {
        const grandTotal = get().getGrandTotal();
        const cashback = get().getCashback();
        const toCollect = get().getAmountToCollect();
        return +(grandTotal - cashback - toCollect).toFixed(2);
      },

      getCollectionProgress: () => {
        const { participants, collectionStatus } = get();
        const shares = get().getShares();
        const nonSelf = (participants || []).filter(p => p && !p.isOrganiser);
        const totalToCollect = nonSelf.reduce((sum, p) => sum + (shares[p.id] || 0), 0);
        const collected = nonSelf
          .filter(p => p && collectionStatus && (collectionStatus[p.id] === 'paid' || collectionStatus[p.id] === 'manual'))
          .reduce((sum, p) => sum + (shares[p.id] || 0), 0);
        return {
          collected,
          total: totalToCollect,
          percentage: totalToCollect > 0 ? (collected / totalToCollect) * 100 : 0
        };
      },

      // --- Reset ---
      resetSession: () => set({
        ...initialState,
        sessionId: uuidv4(),
        participants: [{ id: 'self', name: get().participants?.[0]?.name || '', upiId: get().participants?.[0]?.upiId || '', isOrganiser: true }]
      }),
    }),
    {
      name: 'district-split-storage',
      version: 1,
    }
  )
);

export default useSplitStore;
