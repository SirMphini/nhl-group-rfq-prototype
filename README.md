# NHL Group - Working prototype for AutoHubZA RFQ AHZ/ICT/2026/001

Static site (HTML, CSS, vanilla JS). No build step, no backend, no API keys. Sample data and a simulated payment gateway only.

Pages: `index.html` (overview, RFQ coverage matrix, architecture), `app.html` (console), `checkout.html` (simulated hosted checkout).
Console modules: dashboard, enterprise onboarding, marketplace, WhatsApp assistant, orders, finance, **delivery and logistics**.
Roles: platform admin, vendor, customer, driver.

## Delivery and logistics (amendment)
- Customer request from a marketplace order or standalone: collection and delivery addresses, "Use my current location" (browser geolocation, only after permission), click or drag pins on an interactive map, recipient, contact, instructions, standard / express / scheduled, unique reference and confirmation summary. Denied or unavailable GPS falls back to address search or map pins.
- Driver management (add, edit, availability: Available / Assigned / Unavailable), assign and reassign, demo driver app (accept or decline, status updates in order, location sharing with explicit consent and Start/Stop, proof of delivery with recipient, photo or signature).
- Status lifecycle: Delivery requested, Driver assigned, Accepted, Collected, In transit, Arrived, Delivered, Cancelled or Failed (reason required). Every change is time-stamped with an activity timeline. Invalid jumps are blocked.
- Dispatch dashboard: summary cards, searchable and filterable table, map of active deliveries, detail view. Reports: completion rate, average duration, failed deliveries, driver activity, CSV download, per-delivery summary download.
- Customer tracking by reference, with driver last-reported position and source.
- In-app demo notifications with structured payloads (event, template, channels) ready for WhatsApp Business, SMS and email. Nothing is sent.
- Delivery fees (distance bands or fixed fee, express uplift, scheduled discount) are configurable; fee payment is simulated and labelled.

### Honest limits (also shown in the UI)
- Records are stored in the visitor's browser (localStorage) and are not shared between devices or persistent across cleared data.
- Driver positions are device-reported only when the driver shares location. Otherwise they are sample or simulated and labelled. Nothing is presented as live multi-user tracking.
- ETA is shown only when calculated by a routing service, otherwise "unavailable".
- Third-party services are called from the visitor's browser on user action: OpenStreetMap tiles (map), Nominatim (address search and reverse geocoding), OSRM public demo server (routes and ETA). These are public demo-grade services without keys. Production should use a provider account with domain-restricted keys (Google Maps Platform or Mapbox), a backend such as Supabase, and secure file storage.
- No secrets, keys or credentials exist in this code.

## Deploy on GitHub Pages
Push this folder to a repo, then Settings > Pages > Deploy from branch `main`, folder `/ (root)`.
Geolocation requires HTTPS (GitHub Pages provides it) or localhost.
RFQ clause 19 restricts use of AutoHubZA branding outside the procurement; consider keeping the repo private or unlisted if possible.

## Run locally
`python3 -m http.server 8000` and open http://localhost:8000

## Notes
- Data lives in the visitor's browser (localStorage). Clear site data to reset.
- isiZulu strings are placeholders: have a native speaker review them before submission.
- Imagery: the design skill calls for Higgsfield images; none are used here (type, live UI and motion instead).
