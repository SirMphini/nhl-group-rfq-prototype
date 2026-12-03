# NHL Group - Interactive prototype for AutoHubZA RFQ AHZ/ICT/2026/001

**PROTOTYPE STATUS.** This interactive prototype demonstrates selected workflows and proposed capabilities of the AutoHubZA Township Enterprise Digital Ecosystem. Certain functions use simulated data and services. Production integrations, backend infrastructure and security controls will be implemented during the contracted development programme.

Static site (HTML, CSS, vanilla JS). No build step, no backend, no API keys. Fictional data and a simulated payment gateway only.

## How to demonstrate (evaluator quick start)
1. Open `index.html` (or the hosted link). Read the Prototype Status box, then use **Demonstration access** or **Start the guided demo**.
2. In the console (`app.html`) press **Demo guide** for the nine-step order-to-delivery journey: place order, request delivery, dispatch review, assign driver, driver accept/reject, collect, in transit, complete with proof of delivery, confirm outcome.
3. Roles (demonstration access, not authentication): Platform administrator, Vendor, Customer, Driver. Switch at the top right, or open `app.html?role=driver#delivery`.
4. **Reset demo data** (console footer or guide) restores the sample data. It clears only this prototype's `ahz_` keys in this browser.

## Pages and modules
- `index.html`: overview, prototype status, demonstration access, RFQ coverage matrix (all 20 modules, honestly classified), proposed production architecture.
- `app.html`: console with dashboard, enterprise onboarding, marketplace, WhatsApp-style assistant, orders, finance, delivery and logistics.
- `checkout.html`: simulated hosted checkout (no real payment).
- Source: `shared.js` (data layer and helpers), `app.js` (console), `delivery.js` (delivery module), `fx.js` (interaction effects), styles in `styles.css`, `lux.css`, `site.css`, `delivery.css`.

## Delivery and logistics (summary)
Customer request (from an order or standalone) with address search, browser geolocation after consent, map pins, route preview, fee; driver management; assign/reassign with recorded reasons; driver app (accept/decline, ordered status updates, consented location sharing, proof of delivery with synthetic data); customer tracking by reference; dispatch dashboard with KPIs calculated from the demo records, filters and CSV export; in-app demonstration notifications structured for later WhatsApp Business / SMS / email.

## What is simulated or proposed (also labelled in the UI)
- Payments, notifications, WhatsApp conversation and driver positions are simulated or browser-only. Device location is used only after explicit permission, only while the page is open, and is stored in this browser only.
- ETA and routes come from a public demonstration routing service and are estimates. Map tiles (OpenStreetMap), address search (Nominatim) and routing (OSRM demo server) are called from the visitor's browser on user action; they are demo-grade and need no keys.
- Role switching is demonstration access, not authentication. Production needs authentication, MFA, server-side authorisation and tenant isolation.
- Not claimed and not implemented: live payment processing, official WhatsApp Business integration, real-time multi-user tracking, tenant isolation, server-side audit logging, backups, secure file storage.
- Production dependencies (database, secure API, identity, object storage, payment gateway, WhatsApp Business Platform, maps/routing provider, SMS/email, Zoho/ERP/WMS) are listed on the overview page with status labels and are not connected here.

## Data and security notes
- Please use fictional data only. Do not enter real names, phone numbers, ID numbers, bank details or identity documents.
- Records live in localStorage on the visitor's device. No secrets or credentials exist in this code. All user-controlled text is escaped before rendering.

## Deploy on GitHub Pages
Push this folder to a repo, then Settings > Pages > Deploy from branch `main`, folder `/ (root)`. Geolocation needs HTTPS (provided by Pages) or localhost.
RFQ clause 19 restricts use of AutoHubZA branding outside the procurement; consider a private or unlisted repo if possible.

## Run locally
`python3 -m http.server 8000` and open http://localhost:8000

## Other notes
- isiZulu strings are placeholders: have a competent native speaker review them before claiming multilingual readiness.
- Imagery: the design skill calls for Higgsfield images; none are used here (type, live UI and motion instead).
- See `CHANGELOG.md` for the amendment change log.
