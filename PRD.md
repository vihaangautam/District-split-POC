# Pay Together - Product Requirements Document

**Feature:** Split Bill for District Dining
**Author:** Vihaan Gautam
**Status:** Proposal / POC
**Version:** 2.0
**Last Updated:** May 2026
**Contact:** vihaangautam04@gmail.com

---

## Table of Contents

1. [Strategic Context](#1-strategic-context)
2. [Problem Definition](#2-problem-definition)
3. [User Research & Personas](#3-user-research--personas)
4. [Goals, Metrics & Counter-metrics](#4-goals-metrics--counter-metrics)
5. [Scope](#5-scope)
6. [Feature Requirements](#6-feature-requirements)
7. [UX Flows & Screen Specifications](#7-ux-flows--screen-specifications)
8. [Radar Feature - Nearby Detection](#8-radar-feature--nearby-detection)
9. [Information Architecture](#9-information-architecture)
10. [Non-Functional Requirements](#10-non-functional-requirements)
11. [Dependencies & Risks](#11-dependencies--risks)
12. [Launch Strategy](#12-launch-strategy)
13. [Open Questions](#13-open-questions)

---

## 1. Strategic Context

### Where District sits inside Eternal

Eternal Limited operates four distinct consumer surfaces: Zomato (food delivery), Blinkit (instant commerce), Hyperpure (B2B supply), and District (going-out). District is the only one of these that operates in the *pre-consumption* social space - it captures intent before the meal, not during or after delivery. This makes District uniquely positioned to own the full going-out job-to-be-done, which is inherently social and group-driven.

### The group dining gap

District's current dining funnel:

```
Discover restaurant → Book table → Dine → Open District → Pay bill → Done
```

This funnel is designed for a single payer. The social reality of dining in urban India is that 70%+ of restaurant visits involve groups of 3 or more people. The moment the bill arrives, the District experience ends and WhatsApp begins. This is a product failure at the exact moment District has the most leverage - the payment moment.

### Why this is strategically important now

Three converging factors make this the right feature to build in 2026:

1. **UPI infrastructure maturity.** The NPCI UPI ecosystem now processes 14+ billion transactions per month in India. UPI deep-links (the `upi://` intent scheme) are universally supported across GPay, PhonePe, Paytm, and all bank apps. The plumbing exists - nobody has built the UX on top of it for group dining.

2. **District's cashback flywheel is stalling at groups.** The 10% cashback offer is compelling for an individual, but a group of 5 paying individually each gets 10% of their own share. If one organiser pays the full bill via District, they get 10% of the *entire* bill - ₹500 cashback on a ₹5,000 bill vs ₹100 each individually. Pay Together makes the financial case for having one organiser pay via District, directly growing payment volume.

3. **Viral acquisition is underpenetrated.** District's current growth relies on paid acquisition and organic discovery. Pay Together creates a free, high-intent viral loop: every UPI collection link sent to a non-District user is a mini-District experience. The friend opens a link, sees District branding, pays their ₹800 share, and sees a prompt to download District for 10% cashback on their next dinner.

---

## 2. Problem Definition

### The Primary Problem

**A group of friends dining out at a District-partnered restaurant cannot settle the bill in a way that gives everyone the benefits of paying via District.**

The organiser faces a three-way lose-lose:
- Pay individually (each person pays their own share) → nobody pays via District → zero cashback, District loses payment volume
- Organiser pays full bill via District → gets cashback but now has an informal debt from 4 people to chase
- Split payment attempt via UPI at the table → manual math, typos, wrong amounts, awkward silences

### The Secondary Problem

**Adding a new dining companion to a split requires knowing their UPI ID**, which most people don't have memorised. Asking "what's your UPI ID?" at a restaurant table after dinner is a friction point that will cause users to abandon the split flow and revert to WhatsApp.

### What users currently do (the workaround)

1. Screenshot the bill
2. Post it in the WhatsApp group
3. Do the math manually or use a calculator
4. Request payment via UPI to whoever paid
5. Chase non-payers over 3–7 days
6. Relationship friction, forgotten debts, resentment

This workaround has 7 steps and takes days. Pay Together collapses it to 3 steps and takes 60 seconds.

### Problem scope: what this is NOT

- This is not a general expense-splitting product (not competing with Splitwise or Settle Up)
- This is not a peer-to-peer lending product
- This is not a shared wallet or pooled money product
- This is specifically the **dining bill settlement layer** inside District's payment flow

---

## 3. User Research & Personas

### Persona A - The Organiser (Primary, ~60% of use)

| Attribute | Detail |
|-----------|--------|
| Name | Meghna, 26 |
| City | Bengaluru |
| Occupation | Marketing manager |
| Dining frequency | 2-3 group dinners per month |
| District usage | Books tables, pays occasionally |
| Core pain | Pays full bill via District for cashback, then spends a week collecting from 4 friends |
| What she wants | Send everyone a payment link the moment she pays. Done. |
| Key insight | She will tolerate a slightly longer payment flow *if* it guarantees she gets her money back within 24 hours |

### Persona B - The Friend (Secondary, ~35% of use)

| Attribute | Detail |
|-----------|--------|
| Name | Arjun, 24 |
| City | Delhi NCR |
| District usage | Minimal or none |
| Core pain | Gets a WhatsApp message asking for ₹743. Has to manually open GPay, find the contact, type the amount. Often forgets. |
| What he wants | Tap a link → amount pre-filled → one PIN → done |
| Key insight | Arjun will not download District to pay a friend back. The payment experience must work in a browser, with zero friction. The download prompt comes *after* he's already paid. |

### Persona C - The Reluctant Payer (Edge, ~5% of use)

| Attribute | Detail |
|-----------|--------|
| Name | Ishaan, 22 |
| City | Mumbai |
| Behaviour | Always "forgets" to pay back. Will ignore UPI requests for days. |
| What he does | Opens the split link, sees ₹800, closes it. |
| Key insight | The product cannot force Ishaan to pay. It can make the organiser's life easier by showing exactly who has and hasn't paid, and providing a one-tap reminder. This is all we can do. |

### Persona D - The Solo Diner (Out of scope but don't break)

Rahul dining alone with his partner. No split needed. The feature must not add friction to the solo payment flow. The split toggle must be off by default and visually secondary to the primary "Proceed to Pay" CTA.

---

## 4. Goals, Metrics & Counter-metrics

### North Star Metric

**% of District dining transactions that use Pay Together within 90 days of launch**

Target: 12% of all dining payments use Pay Together by day 90.

Rationale: This captures both adoption (are people using it?) and impact (are group transactions increasing?). If this number is 3% or lower, the feature has a discovery or friction problem. If it's above 20%, consider making it the default for bill amounts above ₹2,000.

### Primary Metrics

| Metric | Baseline | Target (Day 90) | Notes |
|--------|----------|-----------------|-------|
| In-app dining payment conversion | ~X% | +15% relative | Measure % of table reservations that end in District payment |
| Pay Together session completion rate | - | >70% | Users who open the sheet and complete the full flow |
| Average group size in Pay Together sessions | - | 3.8 | If <2.5, users are using it as a tip calculator, not a group tool |
| UPI link tap rate | - | >80% | % of sent links that are tapped by recipients |
| UPI link payment completion rate | - | >60% | Of tapped links, % that result in a completed UPI payment |
| New installs attributed to split links | - | 3-5% of monthly installs | Viral acquisition loop |

### Secondary Metrics

- Time from bill entry to first link sent (target: <60 seconds)
- % of splits where organiser marks all friends as paid within 24 hours
- Return usage: % of Pay Together users who use it again within 30 days

### Counter-metrics (must not regress)

| Metric | Why it matters |
|--------|---------------|
| Solo dining payment completion rate | Split toggle must not add confusion or steps for solo payers |
| App store rating | Feature must not introduce crashes or confusing UI |
| Table booking completion rate | Any split-related UI on the restaurant page must not create hesitation pre-booking |
| Overall District DAU | Feature must not create a negative session experience |

### What success is NOT

- High Pay Together open rate but low completion rate = discovery working but UX failing
- High completion rate but low UPI link payment rate = app working but recipients not paying = friend problem, not product problem
- Feature usage concentrated in a single city = product-market fit is city-specific, needs expansion strategy

---

## 5. Scope

### MVP (This POC)

The MVP demonstrates the core loop: enter bill → add people → choose split mode → generate UPI links → track collection. Everything is client-side. No real payments. No auth.

**In scope:**
- Bill entry (total amount, optional tip)
- Itemised bill entry (add line items by name + price)
- Add participants (name + UPI ID, manual entry)
- Nearby radar UI (demonstrated with mock data - backend is V2)
- Split mode: Equal
- Split mode: By Item (assign items to participants)
- Split mode: Custom (free-form per-person amounts)
- UPI deep-link generation (spec-compliant, works on real Android devices)
- WhatsApp share (wa.me deep-link with pre-written message)
- Copy link to clipboard
- Collection tracker (localStorage, manual mark-as-paid)
- Indian number formatting (₹1,386.50 not ₹1386.5)
- Mobile-first responsive layout (375px to 1440px)
- District visual language (dark background, purple accent, Outfit font)

**Out of scope for MVP:**
- Real payment processing
- District account authentication
- Backend / database
- Camera OCR bill scanning
- Real BLE/GPS nearby detection
- Push notifications / SMS reminders
- Actual Zomato/District API integration

### V2 (Post-hiring, within District)

| Feature | Complexity | Business Value |
|---------|-----------|----------------|
| Dining radar (real BLE + GPS) | High | Very High - kills the UPI ID friction problem |
| District auth integration | Medium | High - pre-fill user's name and VPA |
| OCR receipt scanning | High | High - eliminates manual item entry |
| WhatsApp Business API share | Medium | Medium - richer link previews |
| Push reminders for non-payers | Low | High - increases collection rate |
| Split history & IOUs | Medium | Medium - repeat users, trust |
| Auto-settle from District wallet | High | Very High - zero-friction for District wallet users |

### V3 (Long-term)

- **Cross-app splits:** Pay Together for a Blinkit group order (flatmates, office pantry)
- **Recurring splits:** Monthly flatmate expense sharing
- **Dining group memory:** "You usually dine with Meghna and Kabir - add them?"

---

## 6. Feature Requirements

### FR-1: Bill Entry

**FR-1.1** System shall accept a bill amount as a positive float, formatted in INR (max ₹99,999.99).

**FR-1.2** System shall provide an optional itemised mode where users can add named line items with individual prices.

**FR-1.3** When in itemised mode, the sum of all items shall be displayed against the total. If there is a discrepancy, an inline warning shall appear: *"₹X unaccounted for - distribute equally among all, or add a new item?"*

**FR-1.4** Tip input shall support three modes:
- Percentage presets: 0%, 5%, 10%, 18%
- Custom percentage
- Flat rupee amount

**FR-1.5** Grand total (subtotal + tip) shall be visible at all times during bill entry and shall update in real-time as values change.

**FR-1.6** Proceeding with a zero or negative bill amount shall be blocked. An inline error message shall appear: *"Please enter a valid bill amount."*

**FR-1.7** The restaurant name field shall be optional but displayed in the receipt card and in the WhatsApp message template.

---

### FR-2: Participant Management

**FR-2.1** The organiser (current user) shall always be the first participant and shall not be removable.

**FR-2.2** Participants shall be added by entering a display name (required) and UPI ID (required for link generation).

**FR-2.3** UPI ID validation shall use the regex: `^[a-zA-Z0-9.\-_]{3,256}@[a-zA-Z]{3,64}$`. Invalid IDs shall show an inline error with a border change (no toast, no modal).

**FR-2.4** Duplicate UPI IDs shall be rejected with the message: *"This UPI ID is already in the split."*

**FR-2.5** Minimum participants: 2 (organiser + 1 friend). Maximum participants: 10.

**FR-2.6** The nearby radar section shall display mock participants in the POC. Each mock participant card shall include: avatar (initials), name, and a simulated UPI handle. Tapping a mock participant shall add them to the split and update the preview immediately.

**FR-2.7** Participants may be removed at any time before the split is finalised. Removing a participant shall recalculate all shares immediately.

---

### FR-3: Split Calculation Engine

**FR-3.1 Equal split:**

```
base_share = floor((grand_total / n) * 100) / 100
remainder  = grand_total - (base_share * n)
organiser_share = base_share + remainder
```

Remainder is always assigned to the organiser. This must be shown transparently in the UI: *"₹0.01 rounding added to your share."*

**FR-3.2 By-item split:**

Each item may be assigned to one or more participants. For items assigned to multiple participants, the item cost is divided equally among the assignees (floored to 2dp, remainder to first assignee of that item). Unassigned items are split equally among all participants using the same floor-remainder logic.

**FR-3.3 Custom split:**

Each participant's amount is entered manually. A running total is displayed: *"₹X of ₹Y assigned."* If the running total exceeds the grand total, the excess is highlighted in red. If the running total is less than the grand total, the shortfall is highlighted in amber. A one-tap action *"Assign ₹X to me"* adds the shortfall to the organiser's amount.

**FR-3.4** All share amounts shall be formatted as Indian currency strings using `toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })`.

**FR-3.5** The bill share preview shall update in real-time whenever: (a) a participant is added or removed, (b) the split mode changes, (c) any item is added, removed, or reassigned, (d) any custom amount changes.

---

### FR-4: UPI Deep-Link Generation

See `UPI_SPEC.md` for full technical specification.

**FR-4.1** One UPI deep-link shall be generated per non-organiser participant.

**FR-4.2** The payee VPA in each link shall be the organiser's UPI ID.

**FR-4.3** The amount in each link shall be the participant's calculated share, formatted to exactly 2 decimal places.

**FR-4.4** Each link shall include a transaction reference (`tr`) that is a UUID v4, unique per participant per session. This enables organiser to track which payment is from whom if they check their UPI app.

**FR-4.5** Three app-specific link variants shall be generated per participant: GPay (`gpay://`), PhonePe (`phonepe://`), and generic UPI (`upi://`).

**FR-4.6** On desktop browsers where UPI deep-links do not function, the copy-to-clipboard option shall be the primary action, and a note shall appear: *"UPI links open payment apps on Android/iOS."*

---

### FR-5: Share & Collection

**FR-5.1** Each participant shall have a WhatsApp share action that opens `https://wa.me/?text={encoded_message}`.

**FR-5.2** The WhatsApp message template shall be:
```
Hey {name}! 👋

Your share for dinner at {restaurant} is ₹{amount}.

Pay {organiser_name} here:
{upi_link}

Powered by District 🍽️ - get 10% cashback on your next dining out.
```

**FR-5.3** A "Share All" action shall iterate through all non-organiser participants sequentially. Between each share, a confirmation dialog shall ask: *"Shared with {name}. Share with {next_name}?"* to prevent accidental skipping.

**FR-5.4** Copy to clipboard shall copy the UPI deep-link (generic `upi://` variant). A transient inline confirmation shall appear for 2 seconds: *"Link copied."*

**FR-5.5** Collection status for each participant shall be stored in `localStorage` under the session key. Statuses: `PENDING | PAID | MANUALLY_MARKED`.

**FR-5.6** The organiser may manually mark any participant as paid. This shall update the collection progress bar and net cost calculation immediately.

**FR-5.7** Net cost displayed to organiser = `grand_total - sum(shares of paid/manually_marked participants) - cashback_estimate`. Cashback estimate = `grand_total * 0.10` (clearly labelled as estimate).

---

## 7. UX Flows & Screen Specifications

### Screen 1 - Bill Entry

**Purpose:** Establish the bill amount, tip, and restaurant name.

**Components:**
- Restaurant name input (optional, placeholder: "Restaurant name")
- Large numeric input for bill amount, prefixed with ₹
- Tip selector: pill buttons for 0%, 5%, 10%, 18%, and a "Custom" option
- Custom tip input (appears when Custom is selected): toggle between % and ₹
- Itemised toggle: off by default
- Itemised list (when toggled on): scrollable list of items with inline add/remove
- Grand total line: always visible, sticky if content scrolls
- Primary CTA: "Continue" (disabled until amount > 0)

**Validation states:**
- Empty amount: CTA disabled, no error shown until user taps CTA
- Zero amount: inline error below input field
- Items don't sum to total: amber warning banner above CTA

**Layout (mobile):** Single column. Grand total pinned above CTA.
**Layout (desktop):** Left column = form. Right column = live receipt preview card.

---

### Screen 2 - Add People

**Purpose:** Define who is in the split.

**Components:**
- Organiser row (non-removable, grayed to indicate special status)
- Radar section: shows N mock contacts with pulsing animation (see Section 8)
- "Add new" expand button: reveals Name + UPI ID form inline
- Added participants list: avatar, name, UPI ID, current share amount
- Remove button (×) per participant except organiser
- Participant count + per-person share preview: *"3 people · ₹1,386.50 each"*
- Primary CTA: "Continue ({n} people)"

**State transitions:**
- Adding a radar contact: immediate addition to list, share recalculates
- Adding manually: form validates on blur (not on keystroke), adds on "Save"
- Removing a contact: confirmation if split mode is By Item and items are already assigned

---

### Screen 3 - Split Mode

**Purpose:** Let the organiser choose how to divide the bill.

**Three modes:**

**Equal:** Default. Shows each person's share. No interaction needed - just confirm and continue.

**By Item:** Scrollable list of items. Each item has an avatar picker to assign it to one or more people. Unassigned items shown in amber. An "assign to all" shortcut per item.

**Custom:** Each participant has an editable amount field. Running total shown prominently. Shortfall/overage shown in real time. "Fill my amount" one-tap assigns the remainder to organiser.

**Primary CTA:** "Continue" (disabled only in By Item mode if any item remains unassigned - a warning is shown: *"X items unassigned - they will be split equally. Continue anyway?"*)

---

### Screen 4 - Review Split

**Purpose:** Final confirmation before paying. The trust screen.

**Components:**
- Receipt card: restaurant name, date, line items (if itemised), subtotal, tip, grand total
- Cashback callout: *"Pay ₹{total} via District → earn ₹{cashback} (10% estimate)"*
- Per-person breakdown: organiser share + each friend's share
- Net cost calculation: *"Your actual cost: ₹{total} - ₹{collected_from_others} - ₹{cashback} = ₹{net}"*
- Primary CTA: *"Pay ₹{total} via District"* (simulated - 2s spinner then success)
- Secondary CTA: *"Mark as paid (demo)"*

**Design principle:** This screen must make the user feel in control and confident. Every number shown must be explainable. No surprises.

---

### Screen 5 - Send UPI Links

**Purpose:** Deliver individual payment requests to each friend.

**Entry:** Triggered after "Pay via District" simulation completes.

**Components (per participant):**
- Avatar, name, UPI handle, amount owed
- Three app buttons: GPay (green), PhonePe (purple), UPI (generic gray)
- WhatsApp share button (full width, secondary)
- "Copy link" option (text link, not a button)

**"Share All" button:** Bottom of screen, above fold. Prominent but not primary - organiser may want to share selectively.

---

### Screen 6 - Collection Tracker

**Purpose:** Ongoing visibility into who has paid and who hasn't.

**Components:**
- Progress bar: `₹{collected} / ₹{total_to_collect}`
- Per-person row: avatar, name, amount, status badge (PAID green / PENDING amber)
- Nudge button (only on PENDING rows): opens WhatsApp pre-filled with reminder
- Mark as received toggle (manual)
- Net cost summary: updates as participants are marked paid
- "Split a new bill" CTA at bottom

**Persistence:** Entire tracker state saved to `localStorage`. User can leave the app and return to the same session.

---

## 8. Radar Feature - Nearby Detection

### Concept

When the user opens the Pay & Split sheet inside a District-partnered restaurant, the app activates a short-range scan to detect other District users who are physically present at the same venue. Detected contacts appear as avatars on a pulsing radar ring. The user taps avatars to add them to the split - no UPI ID entry required.

### POC Implementation (mock)

For the POC, the radar is populated with hardcoded mock contacts. The radar animation runs on CSS. The "detected nearby" label is static. This demonstrates the UX intent without requiring real BLE/GPS infrastructure.

**Mock contacts to display:**
```js
const MOCK_NEARBY = [
  { id: 'radar-1', name: 'Meghna', initials: 'M', upiId: 'meghna@okhdfc', color: '#7C3AED' },
  { id: 'radar-2', name: 'Kabir',  initials: 'K', upiId: 'kabir@okaxis',  color: '#059669' },
  { id: 'radar-3', name: 'Rohan',  initials: 'R', upiId: 'rohan@ybl',     color: '#D97706' },
];
```

### V2 Real Implementation (post-hiring)

**Technical approach:**

1. **Venue confirmation:** App checks if the user's GPS coordinates match a District-partnered restaurant polygon (within 50 metres). This cross-references the restaurant's known coordinates stored in District's venue database.

2. **BLE advertisement:** When a user opens Pay & Split, their device begins advertising a short BLE beacon with their District user token (encrypted, not their actual UPI ID or name - privacy-first).

3. **Scan + match:** Other devices at the same venue scan for BLE advertisements. When a match is found (same venue polygon, BLE signal within ~10 metres), a mutually-visible presence is established.

4. **Server-side consent:** Before showing a user on another user's radar, the server verifies both users have opted into "Nearby Discovery" (a one-time setting under Privacy). Non-opted-in users are never shown.

5. **Display:** Matched users appear on the radar ring with their District display name and avatar. Tapping them sends a server-side invitation. The invited user sees a push notification: *"Vihaan wants to split the bill with you at Fatty Bao. Join?"* One tap to accept - their UPI ID is shared with the organiser via the server.

**Privacy constraints:**
- BLE advertisement only active while Pay & Split sheet is open
- No persistent location tracking
- User can opt out of Nearby Discovery at any time
- Discovered contacts see "X wants to include you in a split at Y restaurant" - the organiser cannot see contacts who haven't accepted

---

## 9. Information Architecture

```
District App
└── Dining Tab
    └── Restaurant Page
        ├── Book a Table
        ├── Pay Bill
        │   ├── [default solo flow]
        │   └── Split with Squad [TOGGLE]
        │       └── Pay & Split Sheet
        │           ├── Radar / Add People
        │           ├── Split Mode Selector
        │           ├── Bill Share Preview
        │           └── Split & Pay CTA
        └── Pay Together [new entry point - V2]
            └── [same Pay & Split Sheet]

Post-Payment
└── Send UPI Links Screen
    ├── Per-person UPI app buttons
    └── WhatsApp share

Tracker
└── Collection Status Screen
    ├── Progress bar
    ├── Per-person status
    └── Nudge / Mark Paid actions
```

---

## 10. Non-Functional Requirements

| Category | Requirement | Rationale |
|----------|-------------|-----------|
| Performance | First contentful paint < 1.5s on 4G | Users are at a restaurant, impatient, bill is waiting |
| Performance | Split recalculation < 50ms | Live preview must feel instant |
| Accessibility | WCAG 2.1 AA | Contrast ≥ 4.5:1 for all text on dark backgrounds |
| Accessibility | All interactive elements keyboard-navigable | |
| Accessibility | ARIA labels on all icon-only buttons | |
| Offline | Full functionality without network connection | Restaurant Wi-Fi is unreliable |
| Security | UPI IDs stored only in localStorage, never transmitted | POC has no backend |
| Responsive | No horizontal scroll at any viewport width ≥ 320px | |
| Browser | Chrome 100+, Safari 15+, Firefox 110+, Samsung Internet 16+ | Samsung Internet is high-share in India |
| Number format | All INR amounts formatted with `en-IN` locale, 2dp minimum | Non-negotiable for fintech credibility |
| Animation | No animation > 300ms duration | Feels snappy, not flashy |
| Error states | Every error shown inline, never as a modal or alert() | See Edge Cases doc |

---

## 11. Dependencies & Risks

### Technical Dependencies

| Dependency | POC | Production |
|-----------|-----|-----------|
| UPI intent scheme support | ✅ Works on Android natively | Requires testing on all UPI apps |
| WhatsApp deep-link | ✅ wa.me works universally | WA Business API for link previews |
| localStorage | ✅ Available in all browsers | Needs proper encryption in production |
| BLE hardware | ❌ Not in POC | Requires location + BLE permissions from user |

### Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| UPI deep-links don't open on iOS | Medium | High | iOS requires the UPI app to register the URL scheme. Test on real iOS device before demo. |
| Users abandon split flow mid-way | Medium | Medium | Auto-save to localStorage at every step. Resume prompt on re-open. |
| Rounding causes trust issues | Low | High | Always show the rounding explainer. Never silently add to anyone's share without explaining. |
| Organiser can't collect from friends | High | Low | This is a social problem, not a product problem. The tracker and nudge feature are the best we can do. |
| Feature discovered too late in payment flow | Medium | High | Add "Pay & Split" as a third CTA on the restaurant page (V1.1). |

---

## 12. Launch Strategy (for District product team)

### Phase 1 - Soft launch (Week 1–4)

- Enable Pay Together for 5% of District users in Bengaluru and Delhi NCR (highest group dining density)
- A/B test: split toggle placement (current: inside bill entry) vs. new CTA on restaurant page
- Metric focus: completion rate and time-to-first-link-sent

### Phase 2 - Expansion (Week 5–12)

- Enable for all users in top 10 District cities
- Launch radar feature (if BLE infrastructure is ready)
- Introduce "Dining group memory" - suggest previous dining companions
- Add push reminders for non-payers (requires notification permission)

### Phase 3 - Flywheel (Month 4+)

- "Split link" landing page with District download prompt for non-users
- Cross-surface expansion: group checkout on Blinkit (flatmates, offices)
- Referral attribution: track installs from split links and reward organisers with bonus cashback

---

## 13. Open Questions

| Question | Owner | Priority |
|----------|-------|----------|
| Should the organiser be required to have a District account to create a split? | Product | High |
| Should the app request location permission proactively, or only when the user opens Pay Together? | Engineering | High |
| What happens if the bill total entered doesn't match the actual restaurant bill? (User error) | Product | Medium |
| Should we show an estimated cashback amount before payment, or only after? | Product | Medium |
| Is there a minimum bill amount threshold below which Pay Together should not appear? | Product | Low |
| How should we handle restaurants that are not District-partnered but where users try to use Pay Together? | Product | Medium |
| What is the retention hook to bring Persona B (the friend) back to District after paying their first split? | Growth | High |

---

*PRD v2.0 - Vihaan Gautam - May 2026 - District / Eternal*
