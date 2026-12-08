# Change log

## Phone readability
- Console opens in light mode by default on phones and tablets (900 px and below); desktop default stays dark. Only an explicit Light/Dark choice is saved (`ahz_theme_choice`).
- Phone layout: KPI figures in a tidy two-column grid; compact, scrollable role switch and smaller top-bar buttons.

## Checkout and order tracking from the marketplace
- Sticky cart bar appears as soon as the cart has items (item count, total, View cart, Checkout).
- Vendors can buy from other vendors ("Buy from other vendors" / "My listings"); their purchases show in Orders tagged "Your purchase", separate from "Sale" orders, and buyers cannot advance their own purchases.
- After simulated payment, "Track this order" opens Orders with that order highlighted and scrolled into view.
- Customer views now show only the customer's own orders.
- Fix: in dark mode both logo variants were showing side by side (sidebar, NHL logos on the landing page); now exactly one variant shows per theme.

## Landing: About is now about AutoHubZA; NHL Group shown as the developer
- About AutoHubZA (mission, who it connects, industries, footprint; from the RFQ), What the platform offers (four pillars linking into the demo modules), Our goals (each RFQ objective and how the platform measures it), Contact AutoHubZA (demonstration enquiry form: validates, sends and stores nothing; official contact details to be confirmed with AutoHubZA).
- NHL Group moved to a compact "Built by NHL Group" developer section with its products and developer contact details. The NHL services section was removed.

## About NHL Group, services, work and contact (landing page)
- New sections: About NHL Group (white), What we do (black), Our work (grey), Contact (inside the closing section). Navigation gains About and Contact; footer gains a Contact column and the registration number.
- Content taken from nhlgroup.co.za (company description, Reg. No. 2024/417820/07, three service areas, five listed products and builds, public phone, email and WhatsApp). Nothing invented: no founding year, team names or address, because the company site does not state them.
- Replaces the short "Delivered before" note; the Tiyani Mabunda Foundation build is now a case card.

## Backgrounds and light theme
- Landing: Prototype Status and Demonstration access moved into a light grey section; proposed architecture table on an off-white card; RFQ coverage stays white; hero, closing section and footer stay black.
- Console: Light mode / Dark mode switch (top bar), default dark, remembered in this browser (`ahz_theme`, cleared by Reset). Light theme remaps colour variables; yellow text becomes dark gold for contrast; maps lose the dark filter; the WhatsApp phone stays dark.
- Checkout: white card on a grey page.
- New dark-text logo variants (`assets/logo-dark.png`, `assets/nhl-logo-dark.png`) used automatically on light backgrounds.
- Fix: the proof-of-delivery signature pad drew white strokes that were invisible when shown on white; it now uses dark ink on a white pad.
- Files: `theme.css` (new), `app.html`, `app.js`, `checkout.html`, `index.html`, `site.css`, `styles.css`, `shared.js`, `delivery.js`, `delivery.css`, assets.

## Missing modules build (RFQ 3.2, 3.3, 3.5, 3.6, 3.7, 3.9, 3.11, 3.12, 3.15, 3.19)
- New `modules.js` and `modules.css`: ten interactive module demonstrations with list, detail, create/edit, status changes, filters, validation, empty states and confirmations. Sample data seeded into the existing `ahz_v2` store (`DB.m`), persisted on refresh and restored by Reset demo data.
- Cross-module links: consortium order creates a demo order; issuing stock against an order moves it to picking and packing; learners, tender and funding applications, employees, campaigns, bookings and programmes link to enterprises; clickable enterprise names open a cross-module profile.
- In-module perspectives (mentor, learner, reviewer, employee, facility manager) labelled as demonstrations, not logins.
- Console: ten navigation entries (sidebar now scrolls), Demo guide shortcuts to each module, ecosystem KPIs on the dashboard computed from sample records (registrations, active vendors, orders, inventory alerts, programme participants, course completions, open tenders, funding applications, headcount, campaign conversions, facility utilisation).
- Overview: RFQ coverage matrix rebuilt with Interactive demo / Partial demo / Proposed / not demonstrated, a Production integration required note, and demonstrated versus not-yet text per module; "Newly added" markers on the ten new modules. Hero and role descriptions updated.
- Security: all user-entered text is escaped before rendering; no external services, keys or real personal data added.
- Files changed: `modules.js` (new), `modules.css` (new), `app.js`, `app.html`, `shared.js` (icons), `index.html`, `site.css`, `README.md`, `CHANGELOG.md`.
- Tests run (headless Chrome): a walkthrough of all ten modules' main workflows, persistence after reload, dashboard KPIs, enterprise profile, reset; regression of WhatsApp order and simulated checkout, onboarding, full order-to-delivery journey, guide navigation; landing matrix (20 rows, 10 newly added, no prohibited claims); 390 px layout check of all ten modules (no horizontal overflow). No console errors.

## Earlier: prototype amendment (evaluator clarity and technical credibility)

Scope: targeted amendments to the existing HTML / CSS / vanilla JS prototype, per "NHL Group AutoHubZA Prototype Amendment Brief". No module, storage key or navigation entry was removed. A backup of the previous version is kept outside the project folder (`nhl-group-rfq-prototype-BACKUP-before-amendment.zip`) and in git history.

## Amendments
- **A. Prototype disclaimer.** "PROTOTYPE STATUS" notice (brief wording) on the overview page and in the console footer. Banner text no longer says "working prototype"; hero copy now says "interactive prototype ... sample data and simulated services". "Payment verified" in the hero demo is labelled simulated; checkout success reads "Simulated payment received".
- **B. RFQ coverage matrix.** Rebuilt with all 20 modules (3.1 to 3.20) using the brief's classifications and evaluator notes (Substantially demonstrated / Partially demonstrated / Proposed development). Green "working" markers removed; neutral meter plus text label. Scope note that the proposal covers the full 20-module ecosystem. The earlier extra "Roles" row was removed from the matrix (roles are shown under Demonstration access).
- **C. Delivery journey.** Nine-step guided journey in the console (Demo guide). Checkout success offers "Request delivery for this order", which opens the request form with the order and collection point preselected. Reassignment now requires and records a reason. Timeline states timestamps are local browser/demo times. Location-sharing panel states it is a browser demonstration, not background tracking. ETA labelled as a public demonstration routing service estimate. Existing status model, references, failed/cancelled reasons and proof of delivery preserved.
- **D. Administrator delivery dashboard.** KPIs now: total, pending assignments, active, completed, failed (plus cancelled), average delivery time ("Not enough data" when none), configured delivery fees (labelled not reconciled revenue), available drivers. All calculated from the current demo records. "DEMO DATA – NOT LIVE OPERATIONS" label on the KPI areas. Existing date and status filters kept. CSV export columns renamed to explicit names.
- **E. Proposed architecture.** Overview section renamed "Proposed production architecture". Diagram labelled proposed (nothing connected). New component table with the brief's status labels (Proposed / Proposed integration / Subject to discovery). No integration logos, keys or credentials.
- **F. Evaluator demonstration mode.** "Demonstration access" area on the overview with the four roles and what each can demonstrate; direct links open the console as a role (`app.html?role=driver`). Start bar on first console visit, Demo guide (roles + journey + reset), role tooltips, labels stating role switching is not authentication. "Reset demo data" with a confirmation step; clears only keys starting `ahz_` (so unrelated data on the same site origin is untouched).

## Interface, accessibility, security
- Focus-visible outlines, skip link, labelled controls, `aria-pressed` on role buttons, modal Escape/focus handling, accessible names on icon buttons and proof-of-delivery inputs.
- Layout fixes found in testing: classification legend wrapped on phones; statistic cards no longer overflow at 390 px.
- Notices on forms: use fictional data only; coordinates and proof stay in this browser.
- Reviewed all `innerHTML` paths: user-controlled text (names, addresses, notes, reasons, phone numbers, search text) is escaped; photo and signature data URLs are now escaped when rendered.
- No secrets, keys or real personal data added.

## Files changed
`index.html`, `site.css`, `lux.css`, `app.html`, `app.js`, `delivery.js`, `checkout.html`, `README.md`, `CHANGELOG.md`.

## Known limitations (unchanged by this amendment)
- Browser-only data; no backend, authentication or multi-user real-time tracking.
- Map tiles, address search and routing use public OpenStreetMap-based demonstration services.
- isiZulu strings are placeholders awaiting native-speaker review.
- Brand imagery from Higgsfield (design skill) is not used.
