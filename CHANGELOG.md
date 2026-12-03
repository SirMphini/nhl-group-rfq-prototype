# Change log: prototype amendment (evaluator clarity and technical credibility)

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
