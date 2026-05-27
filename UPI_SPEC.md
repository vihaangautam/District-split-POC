# UPI Deep-Link Specification - Pay Together

**Feature:** Pay Together (District Split Bill)
**Author:** Vihaan Gautam
**Version:** 1.0 | May 2026
**Reference:** NPCI UPI Linking Specification v1.6

---

## Overview

This document specifies how Pay Together generates, formats, and delivers UPI payment deep-links for each split participant. All links are generated client-side in the browser. No UPI payment is actually processed in the POC - links open the recipient's UPI app with fields pre-filled, and the recipient initiates the payment themselves.

---

## 1. The UPI Intent URL Scheme

The standard NPCI-defined UPI intent URL format:

```
upi://pay?pa={vpa}&pn={name}&am={amount}&cu={currency}&tn={note}&tr={ref}
```

### Parameters

| Parameter | Key | Required | Format | Description |
|-----------|-----|----------|--------|-------------|
| Payee VPA | `pa` | Yes | `handle@provider` | The organiser's UPI Virtual Payment Address. This is who receives the money. |
| Payee Name | `pn` | Recommended | URL-encoded string, max 50 chars | The organiser's display name. Shown in the UPI app payment confirmation screen. |
| Amount | `am` | Yes | Decimal string, exactly 2dp | The participant's share in INR. No currency symbol. No commas. E.g. `1386.50` |
| Currency | `cu` | Yes | `INR` | Hardcoded. Only INR is supported. |
| Transaction Note | `tn` | Recommended | URL-encoded string, max 50 chars | Description shown to the payer. E.g. `District split - Fatty Bao` |
| Transaction Reference | `tr` | Recommended | Alphanumeric, max 35 chars | UUID v4 per participant per session. Used for deduplication and tracking. |
| Merchant Code | `mc` | No | - | Not used in POC. Required for merchant transactions. |
| Minimum Amount | `mam` | No | - | Not used. |
| URL | `url` | No | - | Not used in POC. |

### Critical formatting rules

**Amount (`am`):**
- Must be a decimal string with exactly 2 decimal places
- Must NOT contain a currency symbol
- Must NOT contain commas
- Must be > 0
- Max value: 99999.99 (NPCI limit for single UPI transaction)
- ✅ Correct: `1386.50`
- ❌ Wrong: `₹1,386.50`, `1386.5`, `1386`, `1386.500`

**VPA (`pa`):**
- Must be a valid UPI ID in the format `handle@provider`
- URL-encode the value if it contains special characters (rare but possible)
- ✅ Correct: `vihaan@okaxis`, `meghna@ybl`, `someone@okhdfc`
- ❌ Wrong: `vihaan`, `@okaxis`, `vihaan@`

**Payee Name (`pn`):**
- Must be URL-encoded (use `encodeURIComponent`)
- Max 50 characters after decoding
- ✅ Correct: `Vihaan%20Gautam`
- ❌ Wrong: `Vihaan Gautam` (raw space breaks the URL)

**Transaction Note (`tn`):**
- Must be URL-encoded
- Keep under 50 characters - some UPI apps truncate longer notes
- ✅ Correct: `District%20split%20-%20Fatty%20Bao`
- ❌ Wrong: `District split - Fatty Bao` (raw spaces/special chars)

**Transaction Reference (`tr`):**
- Must be unique per payment request
- Generate as UUID v4 using `crypto.randomUUID()` (available in all modern browsers)
- Store the `tr` per participant in the session - if the organiser re-sends a link, use the same `tr` to avoid duplicate payment risk
- ✅ Correct: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`
- ❌ Wrong: `split-1`, `participant-0`, reusing the same `tr` for multiple participants

---

## 2. App-Specific Prefixes

Different UPI apps register different URL scheme prefixes. Using the app-specific prefix bypasses the OS app picker and opens the intended app directly.

| App | URL Prefix | Notes |
|-----|-----------|-------|
| Generic (OS picker) | `upi://pay?` | Works on all Android devices with any UPI app installed. Triggers the OS disambiguation dialog if multiple apps are installed. |
| Google Pay | `gpay://upi/pay?` | Opens GPay directly. High market share in urban India. |
| PhonePe | `phonepe://pay?` | Opens PhonePe directly. Second highest market share. |
| Paytm | `paytmmp://upi/pay?` | Opens Paytm. Note: different path structure from others. |
| BHIM | `bhim://pay?` | Government app. Lower market share but useful as fallback. |

**Implementation note:** All app-specific variants use the same query parameters. Only the prefix changes. Generate the parameter string once and compose with each prefix:

```js
const params = buildUPIParams(vpa, name, amount, note, txnRef);
const links = {
  generic:  `upi://pay?${params}`,
  gpay:     `gpay://upi/pay?${params}`,
  phonepe:  `phonepe://pay?${params}`,
  paytm:    `paytmmp://upi/pay?${params}`,
};
```

---

## 3. Implementation

### 3.1 Core Link Builder

```js
// src/utils/upiLink.js

/**
 * Builds a UPI payment deep-link string.
 *
 * @param {string} payeeVPA     - Organiser's UPI ID (e.g. "vihaan@okaxis")
 * @param {string} payeeName    - Organiser's display name (e.g. "Vihaan Gautam")
 * @param {number} amount       - Participant's share in INR (e.g. 1386.50)
 * @param {string} note         - Transaction description (e.g. "Fatty Bao dinner")
 * @param {string} txnRef       - UUID v4, unique per participant per session
 * @param {string} [app]        - 'generic' | 'gpay' | 'phonepe' | 'paytm' (default: 'generic')
 * @returns {string}            - Full UPI deep-link URL
 */
export function buildUPILink(payeeVPA, payeeName, amount, note, txnRef, app = 'generic') {
  if (!payeeVPA || !amount || amount <= 0) {
    throw new Error('buildUPILink: payeeVPA and a positive amount are required');
  }

  // Amount must be exactly 2 decimal places, no currency symbol, no commas
  const formattedAmount = Number(amount).toFixed(2);

  // Validate amount does not exceed NPCI single-transaction limit
  if (parseFloat(formattedAmount) > 99999.99) {
    throw new Error('buildUPILink: amount exceeds NPCI single-transaction limit of ₹99,999.99');
  }

  // Build transaction note - keep under 50 chars
  const truncatedNote = (note || 'District split')
    .replace(/[^a-zA-Z0-9 \-_]/g, '') // strip special chars
    .slice(0, 50);

  const params = new URLSearchParams({
    pa: payeeVPA,
    pn: payeeName.slice(0, 50),
    am: formattedAmount,
    cu: 'INR',
    tn: truncatedNote,
    tr: txnRef,
  });

  const prefixes = {
    generic:  'upi://pay',
    gpay:     'gpay://upi/pay',
    phonepe:  'phonepe://pay',
    paytm:    'paytmmp://upi/pay',
  };

  const prefix = prefixes[app] || prefixes.generic;
  return `${prefix}?${params.toString()}`;
}


/**
 * Generates all four app-variant links for a participant.
 *
 * @param {string} payeeVPA
 * @param {string} payeeName
 * @param {number} amount
 * @param {string} restaurantName
 * @param {string} txnRef       - Must be unique per participant, consistent per re-send
 * @returns {{ generic, gpay, phonepe, paytm }}
 */
export function buildAllUPILinks(payeeVPA, payeeName, amount, restaurantName, txnRef) {
  const note = `District split - ${restaurantName}`;
  const apps = ['generic', 'gpay', 'phonepe', 'paytm'];

  return apps.reduce((acc, app) => {
    acc[app] = buildUPILink(payeeVPA, payeeName, amount, note, txnRef, app);
    return acc;
  }, {});
}


/**
 * Generates a UPI transaction reference (tr parameter).
 * Uses crypto.randomUUID() where available, falls back to manual UUID v4.
 *
 * IMPORTANT: Store this per participant in session state.
 * Re-use the same tr if the organiser re-sends the link - do NOT generate a new one.
 * Re-generating creates a new txnRef which could confuse UPI duplicate-detection.
 *
 * @returns {string} UUID v4
 */
export function generateTxnRef() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Manual UUID v4 fallback
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
```

---

### 3.2 WhatsApp Share Builder

```js
// src/utils/share.js

/**
 * Opens WhatsApp with a pre-written split request message.
 *
 * @param {string} friendName       - Recipient's display name
 * @param {number} amount           - Their share in INR
 * @param {string} restaurantName   - Restaurant name (for context)
 * @param {string} organiserName    - Who they're paying back
 * @param {string} upiLink          - The generic upi:// link (not app-specific)
 */
export function shareViaWhatsApp(friendName, amount, restaurantName, organiserName, upiLink) {
  const formattedAmount = amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const message = [
    `Hey ${friendName}! 👋`,
    ``,
    `Your share for dinner at *${restaurantName}* is *₹${formattedAmount}*.`,
    ``,
    `Pay ${organiserName} here 👇`,
    upiLink,
    ``,
    `_Powered by District 🍽️ - get 10% cashback on your next dining out_`,
  ].join('\n');

  const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}


/**
 * Builds a nudge/reminder message for a non-payer.
 */
export function buildNudgeMessage(friendName, amount, restaurantName, organiserName, upiLink) {
  const formattedAmount = amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const message = [
    `Hey ${friendName}! Just a reminder 😊`,
    ``,
    `You still owe *₹${formattedAmount}* for dinner at *${restaurantName}*.`,
    ``,
    `Pay ${organiserName} here when you get a chance 👇`,
    upiLink,
  ].join('\n');

  const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}


/**
 * Copies text to clipboard with fallback for older browsers.
 *
 * @param {string} text
 * @returns {Promise<boolean>} true if successful
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback: create a temporary textarea
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.top = '-9999px';
    document.body.appendChild(el);
    el.focus();
    el.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(el);
    }
  }
}
```

---

## 4. Platform Behaviour

### Android

UPI deep-links work natively on Android. The OS inspects the URL scheme and routes to the appropriate app.

- `upi://` → OS shows an app picker if multiple UPI apps are installed
- `gpay://` → Opens GPay directly if installed; OS error if not installed
- `phonepe://` → Opens PhonePe directly if installed; OS error if not installed

**Testing on Android:** Open the Vercel link in Chrome Mobile. Tap any UPI button. The intent should open the expected app.

### iOS

iOS support for `upi://` is inconsistent. GPay, PhonePe, and Paytm each need to register the URL scheme in their iOS app manifest. Current status as of 2026:

| App | iOS UPI deep-link support |
|-----|--------------------------|
| GPay | ✅ Supported via `gpay://` |
| PhonePe | ✅ Supported via `phonepe://` |
| Paytm | ✅ Supported via `paytmmp://` |
| Generic `upi://` | ❌ Not supported on iOS natively |

**Recommendation for POC:** On iOS devices, hide the generic UPI button and show only the app-specific buttons (GPay, PhonePe, Paytm). Detect iOS with:

```js
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
```

### Desktop Browsers

UPI deep-links do not function in desktop Chrome, Firefox, or Safari. On desktop:

- All UPI buttons should be replaced with a "Copy link" button
- Add an informational note: "UPI links open payment apps on Android and iOS"
- The WhatsApp share option still works on desktop (opens WhatsApp Web or prompts to open the app)

Detection:

```js
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
```

---

## 5. Security & Privacy

### What data is stored

In the POC, all data is stored in `localStorage` in the user's browser. Nothing is transmitted to any server.

| Data | Stored | Transmitted |
|------|--------|-------------|
| Bill amount | localStorage | Never |
| Participant names | localStorage | Never |
| Participant UPI IDs | localStorage | Never (included in client-generated UPI links only) |
| Transaction references (tr) | localStorage | Never |

### UPI ID exposure

UPI IDs are included in the links that the organiser sends to participants. This is by design - the recipient's UPI app reads the `pa` parameter to know who to send money to. The UPI ID is considered semi-public information in the UPI ecosystem (similar to an email address for payments).

The organiser should be aware that when they share a UPI link, their UPI ID is visible in the link. In a production implementation, a proxy VPA (District's own payment VPA) would be used, and District would route the collected funds to the organiser's linked account. This protects the organiser's personal UPI ID.

### Transaction reference reuse

The `tr` (transaction reference) parameter is stored per participant per session and reused if the organiser re-sends the same link. This is intentional:

- A consistent `tr` allows UPI apps to detect duplicate payments (paying the same reference twice)
- Generating a new `tr` on every link re-send would bypass duplicate detection and could cause a participant to accidentally pay twice
- In production, the `tr` would be server-generated and registered with the payment processor

---

## 6. Validation Test Cases

Run these manually against the generated links before demo:

```
Test 1: Basic equal split
Input:  total=5546.00, participants=4, organiser_vpa=vihaan@okaxis
Expected am values: 1386.50, 1386.50, 1386.50, 1386.50
Sum check: 1386.50 * 4 = 5546.00 ✓

Test 2: Rounding edge case
Input:  total=100.00, participants=3
Expected: 33.34 (organiser), 33.33, 33.33
Sum check: 33.34 + 33.33 + 33.33 = 100.00 ✓

Test 3: Tip inclusion
Input:  subtotal=3000.00, tip=10%, participants=2
Grand total: 3300.00
Expected am values: 1650.00, 1650.00
Sum check: 1650.00 * 2 = 3300.00 ✓

Test 4: URL encoding
Input:  payeeName="Vihaan Gautam", restaurant="Fatty Bao & Co."
Expected pn: Vihaan%20Gautam (no raw spaces)
Expected tn: District%20split%20-%20Fatty%20Bao (special chars stripped)

Test 5: Amount formatting
Input:  amount=1386.5 (float from calculation)
Expected am: "1386.50" (always 2dp)

Test 6: Large amount
Input:  total=99999.99, participants=1 (edge, organiser only)
Expected: No error thrown, am="99999.99"

Test 7: Over-limit amount
Input:  total=200000.00, participants=2, each=100000.00
Expected: Error thrown - "exceeds NPCI limit"
Note: In POC, show a warning to user instead of blocking

Test 8: GPay link format
Input:  vpa=test@okaxis, amount=500.00
Expected: "gpay://upi/pay?pa=test%40okaxis&pn=...&am=500.00&cu=INR..."
```

---

## 7. Example Output

For a session with:
- Organiser: Vihaan Gautam (`vihaan@okaxis`)
- Participant: Meghna (`meghna@okhdfc`)
- Her share: ₹1,386.50
- Restaurant: Fatty Bao
- Transaction ref: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`

Generated links:

```
Generic UPI:
upi://pay?pa=vihaan%40okaxis&pn=Vihaan%20Gautam&am=1386.50&cu=INR&tn=District%20split%20-%20Fatty%20Bao&tr=a1b2c3d4-e5f6-7890-abcd-ef1234567890

GPay:
gpay://upi/pay?pa=vihaan%40okaxis&pn=Vihaan%20Gautam&am=1386.50&cu=INR&tn=District%20split%20-%20Fatty%20Bao&tr=a1b2c3d4-e5f6-7890-abcd-ef1234567890

PhonePe:
phonepe://pay?pa=vihaan%40okaxis&pn=Vihaan%20Gautam&am=1386.50&cu=INR&tn=District%20split%20-%20Fatty%20Bao&tr=a1b2c3d4-e5f6-7890-abcd-ef1234567890

WhatsApp message:
Hey Meghna! 👋

Your share for dinner at *Fatty Bao* is *₹1,386.50*.

Pay Vihaan Gautam here 👇
upi://pay?pa=vihaan%40okaxis...

_Powered by District 🍽️ - get 10% cashback on your next dining out_
```

---

*UPI Spec v1.0 - Vihaan Gautam - May 2026 - District / Eternal*
