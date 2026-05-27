/**
 * Split Calculation Engine
 * Pure functions — no React dependencies
 */

/**
 * Calculate equal split among participants.
 * Remainder (from rounding) is assigned to the organiser (index 0).
 */
export function calcEqualSplit(total, participants) {
  const n = participants.length;
  if (n === 0) return {};
  if (n === 1) return { [participants[0].id]: total };

  const baseShare = Math.floor((total / n) * 100) / 100; // floor to 2 decimal places
  const remainder = +(total - baseShare * n).toFixed(2);

  const shares = {};
  participants.forEach((p, i) => {
    shares[p.id] = i === 0 ? +(baseShare + remainder).toFixed(2) : baseShare;
  });

  return shares;
}

/**
 * Calculate split by item assignment.
 * Items assigned to specific people are split among those assignees.
 * Unassigned items are split equally among all participants.
 */
export function calcItemSplit(items, participants) {
  const shares = {};
  participants.forEach(p => { shares[p.id] = 0; });

  items.forEach(item => {
    const assignees = item.assignees && item.assignees.length > 0
      ? item.assignees
      : participants.map(p => p.id); // unassigned → split among all

    const perPerson = +(item.price / assignees.length).toFixed(2);
    const itemRemainder = +(item.price - perPerson * assignees.length).toFixed(2);

    assignees.forEach((id, i) => {
      const extra = i === 0 ? itemRemainder : 0;
      shares[id] = +(shares[id] + perPerson + extra).toFixed(2);
    });
  });

  return shares;
}

/**
 * Calculate tip amount from subtotal.
 */
export function calcTip(subtotal, tipType, tipValue) {
  if (!tipValue || tipValue <= 0) return 0;

  if (tipType === 'percent') {
    return +(subtotal * (tipValue / 100)).toFixed(2);
  }

  // flat amount
  return +Number(tipValue).toFixed(2);
}

/**
 * Calculate cashback (10% of total by default).
 */
export function calcCashback(total, rate = 0.10) {
  return +(total * rate).toFixed(2);
}

export function formatINR(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return '0.00';
  const num = Number(amount);
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/**
 * Parse a formatted INR string back to a number.
 */
export function parseINR(str) {
  if (!str) return 0;
  const cleaned = str.replace(/[₹,\s]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

/**
 * Validate that custom shares sum to the total.
 * Returns the difference (positive = over, negative = under).
 */
export function validateCustomShares(shares, total) {
  const sum = Object.values(shares).reduce((acc, val) => acc + Number(val || 0), 0);
  return +(sum - total).toFixed(2);
}
