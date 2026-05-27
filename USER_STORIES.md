# User Stories - Pay Together (District Split Bill)

**Feature:** Pay Together
**Format:** Role · Goal · Acceptance Criteria
**Author:** Vihaan Gautam
**Version:** 1.0 | May 2026

---

## How to Read These Stories

Each story follows the format:

> **As a** [role], **I want to** [action], **so that** [outcome].

Acceptance criteria are written as testable conditions using the Given/When/Then format where precision matters. Stories are grouped by user role, then by flow sequence.

Priority labels:
- `P0` - Must have for MVP. Demo breaks without it.
- `P1` - Should have. Significantly degrades experience without it.
- `P2` - Nice to have. Enhances but not required for POC.

---

## Epic 1: Bill Entry

---

### US-001 · Enter total bill amount `P0`

**As an** organiser,
**I want to** enter the total bill amount in INR,
**so that** the app can calculate each person's share accurately.

**Acceptance Criteria:**

- [ ] Given I am on the bill entry screen, when I tap the amount field, a numeric keypad appears
- [ ] Given I enter a valid amount (e.g., 5546), the field displays ₹5,546 with Indian number formatting
- [ ] Given I enter 0, the Continue button remains disabled and no error is shown until I tap Continue
- [ ] Given I tap Continue with amount = 0, an inline error appears below the field: "Please enter a valid bill amount"
- [ ] Given I enter a valid amount > 0, the Continue button becomes active
- [ ] Given the grand total is always visible at the bottom of the screen and updates in real-time as I change the amount or tip

**Definition of Done:**
- Indian locale formatting applied (₹5,546.00 not ₹5546)
- Amount stored in Zustand store on Continue
- Zero/negative/non-numeric inputs blocked

---

### US-002 · Add tip to bill `P0`

**As an** organiser,
**I want to** add a tip to the bill before splitting,
**so that** the tip is included in everyone's share and I don't have to calculate it separately.

**Acceptance Criteria:**

- [ ] Given I am on the bill entry screen, I see tip preset options: 0%, 5%, 10%, 18%, Custom
- [ ] Given I tap 10%, the tip amount is calculated as `floor(subtotal * 0.10 * 100) / 100` and added to the grand total
- [ ] Given I tap Custom, an input appears where I can enter either a percentage or a flat INR amount (toggled by a % / ₹ switch)
- [ ] Given the tip is set, the grand total line shows: "Subtotal ₹X + Tip ₹Y = Total ₹Z"
- [ ] Given the tip is 0 (default), the tip line is hidden from the display
- [ ] Given I change the tip after entering items in itemised mode, all shares recalculate immediately

---

### US-003 · Add itemised bill `P1`

**As an** organiser,
**I want to** enter the bill as individual line items,
**so that** I can assign specific dishes to specific people in the By Item split mode.

**Acceptance Criteria:**

- [ ] Given I toggle on itemised mode, a list appears with an "Add item" button
- [ ] Given I tap Add item, a row appears with two inline fields: item name and item price
- [ ] Given I add an item, it appears in the list and the running total updates
- [ ] Given the sum of items does not equal the total amount entered, an amber banner appears: "₹X unaccounted for - will be split equally. Add an item or adjust?"
- [ ] Given the sum of items exceeds the total, a red banner appears: "Items exceed total by ₹X. Please check."
- [ ] Given I remove an item, the running total and all shares update immediately
- [ ] Given I am in itemised mode, the By Item split mode is pre-selected on the next screen

---

## Epic 2: Adding Participants

---

### US-004 · See myself as organiser `P0`

**As an** organiser,
**I want to** always see myself as the first participant, clearly labelled as organiser,
**so that** it's clear I am the one paying the full bill and collecting from others.

**Acceptance Criteria:**

- [ ] Given I open the Add People screen, my name appears first with an "Organiser" label
- [ ] Given my row, there is no remove (×) button - I cannot remove myself
- [ ] Given my row, my UPI ID is shown (pre-filled in POC with a placeholder; V2: from District account)
- [ ] Given I am the only participant, the Continue button shows "Continue (just you)" and leads to a simplified solo payment flow
- [ ] Given the share preview, my share is always shown first in the list

---

### US-005 · Add a friend manually `P0`

**As an** organiser,
**I want to** add a friend by entering their name and UPI ID,
**so that** a payment link can be generated for them even if they're not a District user.

**Acceptance Criteria:**

- [ ] Given I tap "Add new", an inline form expands with two fields: Friend's Name and UPI ID
- [ ] Given I enter a name but an invalid UPI ID and tap Save, an inline error appears on the UPI field: "Enter a valid UPI ID (e.g. name@upi)"
- [ ] Given I enter a valid name and valid UPI ID and tap Save, the participant is added to the list and the form collapses
- [ ] Given a valid UPI ID is defined as matching: `^[a-zA-Z0-9.\-_]{3,256}@[a-zA-Z]{3,64}$`
- [ ] Given I enter a UPI ID that is already in the split, an error appears: "This UPI ID is already added"
- [ ] Given I add a participant, the per-person share preview updates immediately: "X people · ₹Y each"

---

### US-006 · Add a friend from the radar `P1`

**As an** organiser,
**I want to** see nearby District users on a radar and tap to add them,
**so that** I don't have to ask my friends for their UPI IDs at the dinner table.

**Acceptance Criteria:**

- [ ] Given I open the Add People screen at a restaurant, a pulsing radar ring is shown with a label: "X District users detected nearby"
- [ ] Given mock contacts are shown on the radar, each has an avatar (initials), name, and UPI handle visible on hover/tap
- [ ] Given I tap a radar contact, they are added to the participants list immediately - no confirmation step required
- [ ] Given a radar contact is added, their avatar shows a purple checkmark indicator
- [ ] Given I tap an already-added radar contact, they are removed from the split
- [ ] Given there are no nearby contacts (or radar is unavailable), the section shows: "No one nearby detected - add friends manually"
- [ ] Given the radar section, it clearly states "Powered by District Nearby" to communicate this is a District feature

---

### US-007 · Remove a participant `P1`

**As an** organiser,
**I want to** remove a participant from the split,
**so that** I can correct mistakes or if someone leaves the dinner.

**Acceptance Criteria:**

- [ ] Given a non-organiser participant row, a × button is visible
- [ ] Given I tap × on a participant, they are immediately removed and all shares recalculate
- [ ] Given I am in By Item mode and the participant had items assigned to them, a confirmation appears: "Remove Meghna? Her assigned items will be redistributed equally."
- [ ] Given the participant count drops to 1 (just me), the split mode reverts to Equal and a note appears: "Add at least one more person to split"

---

## Epic 3: Split Calculation

---

### US-008 · Split bill equally `P0`

**As an** organiser,
**I want to** split the bill equally among all participants,
**so that** I can quickly divide the total without thinking.

**Acceptance Criteria:**

- [ ] Given I select Equal split mode, each participant's share = `floor(grand_total / n * 100) / 100`
- [ ] Given rounding creates a remainder, the remainder is added to the organiser's share
- [ ] Given the remainder is non-zero, the UI shows: "₹0.01 rounding assigned to you"
- [ ] Given there are 3 people and the total is ₹100.00, shares are ₹33.34 (organiser), ₹33.33, ₹33.33
- [ ] Given there are 3 people and the total is ₹100.00, the sum of all shares equals exactly ₹100.00

---

### US-009 · Split bill by item `P1`

**As an** organiser,
**I want to** assign specific items to specific people,
**so that** each person only pays for what they ordered.

**Acceptance Criteria:**

- [ ] Given I select By Item mode, each item from the itemised bill is shown with an assignee picker
- [ ] Given an item, I can assign it to one or more participants (checkboxes or avatar chips)
- [ ] Given an item is assigned to multiple people, the cost is divided equally among them (floor + remainder to first assignee)
- [ ] Given an item is unassigned, it appears with an amber highlight and is distributed equally among all
- [ ] Given all items are assigned, the green success bar appears: "Everything matches! Ready to split."
- [ ] Given I change an assignment, all affected shares update in real-time
- [ ] Given I tap Continue with unassigned items, a confirmation appears: "X items are unassigned and will be split equally. Continue?"

---

### US-010 · Split bill with custom amounts `P1`

**As an** organiser,
**I want to** enter a custom amount for each person,
**so that** I can handle situations where someone owes a different amount (e.g., they didn't drink alcohol).

**Acceptance Criteria:**

- [ ] Given I select Custom mode, each participant row shows an editable INR amount field
- [ ] Given I change an amount, the running total updates in real-time: "₹X assigned of ₹Y total"
- [ ] Given the running total is less than the grand total, an amber note shows: "₹Z remaining - tap to assign to yourself"
- [ ] Given I tap "Assign ₹Z to me", the shortfall is added to my amount field
- [ ] Given the running total exactly equals the grand total, the green success bar appears
- [ ] Given the running total exceeds the grand total, a red note shows: "Over by ₹W - please adjust"
- [ ] Given all amounts are zero, Continue is disabled

---

## Epic 4: UPI Link Generation & Sharing

---

### US-011 · Generate UPI deep-links `P0`

**As an** organiser,
**I want to** generate a UPI payment link for each friend,
**so that** they can pay me back directly from their preferred UPI app.

**Acceptance Criteria:**

- [ ] Given the split is confirmed, one UPI link is generated per non-organiser participant
- [ ] Given a UPI link, it follows the format: `upi://pay?pa={my_upi}&pn={my_name}&am={their_share}&cu=INR&tn={note}&tr={uuid}`
- [ ] Given the `tr` parameter, it is a UUID v4 unique per participant per session
- [ ] Given the `tn` parameter, it is URL-encoded and formatted as: `District split - {restaurant_name} - {date}`
- [ ] Given the `am` parameter, it is always formatted to exactly 2 decimal places (e.g., `1386.50` not `1386.5`)
- [ ] Given I am on Android and tap the GPay button, the GPay app opens with all fields pre-filled
- [ ] Given no UPI app is installed, the generic `upi://` link is attempted and the OS shows an error or app store link

---

### US-012 · Share payment request via WhatsApp `P0`

**As an** organiser,
**I want to** send each friend a WhatsApp message with their payment link,
**so that** they receive a convenient, tappable request without me copy-pasting anything.

**Acceptance Criteria:**

- [ ] Given I tap "Share via WhatsApp" for a participant, WhatsApp opens with a pre-written message
- [ ] Given the pre-written message, it contains: friend's name, restaurant name, amount owed, UPI link, and a District branding line
- [ ] Given WhatsApp is not installed, the button falls back to "Copy message" and the same text is copied to clipboard
- [ ] Given I tap "Share All", the flow iterates through each non-organiser participant in order
- [ ] Given Share All, a confirmation dialog appears between each share: "Shared with {name}. Share with {next}?"

---

### US-013 · Copy UPI link to clipboard `P1`

**As an** organiser,
**I want to** copy a participant's UPI link to my clipboard,
**so that** I can paste it into any app or message myself.

**Acceptance Criteria:**

- [ ] Given I tap "Copy link", the generic `upi://` link for that participant is copied to the system clipboard
- [ ] Given the copy succeeds, a transient confirmation appears inline for 2 seconds: "Link copied"
- [ ] Given the clipboard API is unavailable (older browsers), a fallback textarea appears pre-selected with the link text

---

## Epic 5: Collection Tracking

---

### US-014 · View collection status `P0`

**As an** organiser,
**I want to** see who has paid and who hasn't,
**so that** I know exactly how much money I still need to collect.

**Acceptance Criteria:**

- [ ] Given I am on the tracker screen, a progress bar shows: "₹X collected of ₹Y total"
- [ ] Given each participant row, it shows their name, amount, and a status badge (PAID / PENDING)
- [ ] Given all participants are PENDING, my net cost shown = full grand total minus estimated cashback
- [ ] Given a participant is marked PAID, my net cost updates: grand total minus their share minus cashback
- [ ] Given I leave and return to the app, the tracker shows the same state (persisted to localStorage)

---

### US-015 · Manually mark a participant as paid `P1`

**As an** organiser,
**I want to** manually mark a friend as paid,
**so that** I can update the tracker when I receive payment outside the app or when I decide to forgive the debt.

**Acceptance Criteria:**

- [ ] Given a PENDING participant row, a "Mark paid" button is visible
- [ ] Given I tap "Mark paid", the status changes to MANUALLY_MARKED with a distinct visual indicator (different from auto-detected PAID)
- [ ] Given the status changes, the progress bar, collected amount, and net cost all update immediately
- [ ] Given I accidentally mark someone as paid, I can tap "Undo" within 5 seconds to revert
- [ ] Given all participants are marked paid, a completion message appears: "All settled! 🎉 Your net cost: ₹X"

---

### US-016 · Nudge a non-payer `P1`

**As an** organiser,
**I want to** send a reminder to a friend who hasn't paid,
**so that** I don't have to manually compose a follow-up message.

**Acceptance Criteria:**

- [ ] Given a PENDING participant, a "Nudge" button is visible
- [ ] Given I tap "Nudge", WhatsApp opens with a pre-written reminder message
- [ ] Given the reminder message, it contains: friend's name, amount, original UPI link, and a friendly tone ("Hey! Just a reminder…")
- [ ] Given I nudge someone, the button is greyed out for 60 seconds to prevent spam
- [ ] Given WhatsApp is unavailable, the nudge copies the reminder message to clipboard

---

## Epic 6: Experience Quality

---

### US-017 · Restore session after app close `P1`

**As an** organiser,
**I want to** return to where I left off if I close the app mid-flow,
**so that** I don't have to re-enter the entire bill and participant list.

**Acceptance Criteria:**

- [ ] Given I am on any screen in the split flow and I close the browser tab, when I return to the app URL the session is restored
- [ ] Given the session is restored, I land on the same screen I was on when I left
- [ ] Given the session is more than 24 hours old, a prompt appears: "Resume your split at Fatty Bao from yesterday, or start a new one?"
- [ ] Given I choose "Start new", the previous session is cleared from localStorage

---

### US-018 · See live share preview at all times `P0`

**As an** organiser,
**I want to** see an updated bill share preview throughout the flow,
**so that** I always know what each person will owe before I finalise.

**Acceptance Criteria:**

- [ ] Given I am on any screen from Add People onward, a bill share preview is visible (either inline or in a sticky footer on mobile)
- [ ] Given I add or remove a participant, the preview updates within 50ms
- [ ] Given I change the split mode, the preview updates within 50ms
- [ ] Given the preview, it shows each person's name and amount in INR with 2dp formatting

---

### US-019 · Experience the flow on mobile without horizontal scroll `P0`

**As a** user on any device,
**I want to** use the app without any horizontal scrolling or content overflow,
**so that** the experience feels native and professional.

**Acceptance Criteria:**

- [ ] Given I open the app on an iPhone SE (375px width), no content overflows horizontally
- [ ] Given I open the app on a Pixel 7 (412px width), layout adapts correctly
- [ ] Given I open the app on a desktop (1440px), a two-column layout is shown with the form on the left and receipt preview on the right
- [ ] Given any tap target (button, chip, toggle), its touch area is at least 44×44px

---

### US-020 · See all amounts in Indian number format `P0`

**As a** user,
**I want to** see all monetary amounts formatted in Indian currency style,
**so that** the app feels credible and professional in the Indian market.

**Acceptance Criteria:**

- [ ] Given any amount ≥ 1000, it is displayed with a comma separator in Indian format: ₹1,386.50 not ₹1386.50 and not ₹1,386.5
- [ ] Given any amount, it always shows exactly 2 decimal places (₹100.00 not ₹100)
- [ ] Given any amount, it is prefixed with ₹ (the rupee sign, not "Rs" or "INR")
- [ ] The formatting function used: `amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })`
- [ ] This applies to: bill entry display, per-person shares, WhatsApp message amounts, UPI link `am` parameter (2dp, no comma), tracker amounts

---

*User Stories v1.0 - Vihaan Gautam - May 2026 - District / Eternal*
