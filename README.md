# NHL Group - Working prototype for AutoHubZA RFQ AHZ/ICT/2026/001

Static site (HTML, CSS, vanilla JS). No build step, no backend. Sample data and a simulated payment gateway only.

Pages: `index.html` (overview, RFQ coverage matrix, architecture), `app.html` (console), `checkout.html` (simulated hosted checkout).
Console modules: dashboard, enterprise onboarding, marketplace, WhatsApp assistant, orders, finance. Roles: admin, vendor, customer.

## Deploy on GitHub Pages
Push this folder to a repo, then Settings > Pages > Deploy from branch `main`, folder `/ (root)`.
Keep the repo private or unlisted if possible: RFQ clause 19 restricts use of AutoHubZA branding outside the procurement.

## Run locally
`python3 -m http.server 8000` and open http://localhost:8000

## Notes
- Data lives in the visitor's browser (localStorage). "Reset" by clearing site data.
- isiZulu strings are placeholders: have a native speaker review them before submission.
- Imagery: the design skill calls for Higgsfield images; none are used here (generated gradients instead).
