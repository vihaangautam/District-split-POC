import { formatINR } from './splitCalc';

/**
 * Build the WhatsApp share message for a split.
 *
 * @param {string} name - Friend's name
 * @param {number} amount - Their share amount
 * @param {string} restaurant - Restaurant name
 * @param {string} upiLink - UPI deep-link
 * @returns {string} Formatted message
 */
export function buildShareMessage(name, amount, restaurant, upiLink) {
  const place = restaurant || 'dinner';
  return `Hey ${name}! 👋\n\nYour share for ${place} is *₹${formatINR(amount)}*.\n\nPay here 👇\n${upiLink}\n\n_Powered by District 🍽️_`;
}

/**
 * Open WhatsApp with a pre-filled message.
 *
 * @param {string} name - Friend's name
 * @param {number} amount - Their share amount
 * @param {string} restaurant - Restaurant name
 * @param {string} upiLink - UPI deep-link
 */
export function shareViaWhatsApp(name, amount, restaurant, upiLink) {
  const msg = buildShareMessage(name, amount, restaurant, upiLink);
  const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}

/**
 * Copy text to clipboard with fallback.
 *
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} True if copy succeeded
 */
export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    // Fallback for older browsers / insecure contexts
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const result = document.execCommand('copy');
    document.body.removeChild(textarea);
    return result;
  } catch (err) {
    console.error('Copy to clipboard failed:', err);
    return false;
  }
}

/**
 * Validate UPI ID format.
 * Pattern: 3+ alphanumeric/dot/hyphen/underscore @ 3+ alpha
 *
 * @param {string} upiId - UPI ID to validate
 * @returns {boolean} True if valid
 */
export function isValidUPIId(upiId) {
  if (!upiId) return false;
  const pattern = /^[a-zA-Z0-9.\-_]{3,}@[a-zA-Z]{3,}$/;
  return pattern.test(upiId);
}

/**
 * Format a date string for display.
 *
 * @param {string} dateStr - ISO date string (YYYY-MM-DD)
 * @returns {string} Formatted date (e.g., "27 May 2026")
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
