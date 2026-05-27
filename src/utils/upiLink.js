import { v4 as uuidv4 } from 'uuid';

/**
 * Build a UPI deep-link URL per NPCI spec.
 * Supports app-specific prefixes for GPay, PhonePe, Paytm.
 *
 * @param {string} payeeVPA - Payee's UPI VPA (e.g., 'vihaan@okaxis')
 * @param {string} payeeName - Payee's display name
 * @param {number} amount - Amount in INR
 * @param {string} note - Transaction note
 * @param {string} [txnRef] - Transaction reference (UUID generated if not provided)
 * @param {'generic'|'gpay'|'phonepe'|'paytm'} [app='generic'] - Target UPI app
 * @returns {string} UPI deep-link URL
 */
export function buildUPILink(payeeVPA, payeeName, amount, note, txnRef = null, app = 'generic') {
  const ref = txnRef || uuidv4();

  const params = new URLSearchParams({
    pa: payeeVPA,
    pn: payeeName,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: note,
    tr: ref,
  });

  const queryString = params.toString();

  const appPrefixes = {
    gpay: `gpay://upi/pay?${queryString}`,
    phonepe: `phonepe://pay?${queryString}`,
    paytm: `paytmmp://upi/pay?${queryString}`,
    generic: `upi://pay?${queryString}`,
  };

  return appPrefixes[app] || appPrefixes.generic;
}

/**
 * Generate a mock District share URL for the POC.
 * In production, this would be a real backend endpoint.
 *
 * @param {string} sessionId - Split session ID
 * @param {string} participantId - Participant's ID
 * @returns {string} Share URL
 */
export function generateShareURL(sessionId, participantId) {
  return `https://district.in/split/${sessionId}?p=${participantId}`;
}

/**
 * Build a transaction note for UPI payment.
 *
 * @param {string} restaurantName - Restaurant name
 * @param {string} date - Date string
 * @returns {string} Formatted transaction note
 */
export function buildTransactionNote(restaurantName, date) {
  const name = restaurantName || 'Dinner';
  return `District split - ${name} - ${date}`;
}
