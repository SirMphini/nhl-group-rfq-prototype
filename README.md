# NHL Group - Interactive prototype for AutoHubZA RFQ AHZ/ICT/2026/001

**PROTOTYPE STATUS.** This interactive prototype demonstrates selected workflows and proposed capabilities of the AutoHubZA Township Enterprise Digital Ecosystem. Certain functions use simulated data and services. Production integrations, backend infrastructure and security controls will be implemented during the contracted development programme.

Static site: plain HTML, CSS and vanilla JavaScript. No build step, no framework, no backend, no API keys. Fictional sample data only.

## Launch
- Hosted: GitHub Pages link for this repository.
- Locally: `python3 -m http.server 8000` in this folder, then open http://localhost:8000 (geolocation needs HTTPS or localhost).

## Evaluator walkthrough
1. `index.html`: read **Prototype Status**, choose a role under **Demonstration access**, or press **Start the guided demo**.
2. `app.html`: press **Demo guide**. It holds the nine-step order-to-delivery journey and shortcuts to the ten additional modules.
3. Order to delivery: Marketplace (customer) > checkout (simulated) > Request delivery > Dispatch (admin) assigns a driver > Driver app accepts, collects, travels, completes with proof of delivery > customer tracks by reference.
4. Ten additional modules (admin or vendor role), each with a list, detail, create/edit form, status changes, filters and validation:
   - **3.2 Incubation**: enrol, assign mentor, goals and milestones, session log, programme and mentor dashboards (perspectives: Programme manager, Mentor).
   - **3.3 Buying consortium**: create consortium, approve members, pool demand, compare supplier quotes, place a consolidated order (appears in Orders) with member allocation.
   - **3.5 Website builder**: four-step wizard, template, colours, pages, contact details, live preview, publish/unpublish (simulated domain).
   - **3.6 Learning**: catalogue, enrol, lessons, quiz, sample certificate (perspectives: Learner, Administrator).
   - **3.7 Tenders**: sample opportunities, filters, eligibility checklist, saved list, application workspace, document checklist, deadline reminders, simulated submission.
   - **3.9 Inventory**: warehouses, SKUs, receipts, issues (optionally against an order, which moves it to picking), transfers, adjustments with reasons, reorder alerts, valuation, movement log.
   - **3.11 Funding**: directory, readiness checklist and matching, application wizard, applications, reviewer notes and sample statuses (perspectives: Applicant, Reviewer).
   - **3.12 HR**: directory, add/edit/delete employees, leave request and approval, attendance grid, timesheet summary, illustrative payroll summary (perspectives: HR administrator, Employee).
   - **3.15 Marketing**: campaign builder, segment, channels, content with SMS length counter, schedule, simulated run and metrics.
   - **3.19 Facilities**: catalogue, 7-day availability calendar, booking with clash and hours checks, approval or rejection, usage log, maintenance status, utilisation and illustrative charges (perspectives: Requester, Facility manager).
5. Enterprise names are clickable: the enterprise profile links that enterprise's records across modules.
6. **Reset demo data** (console footer or guide) restores all sample data. It clears only this prototype's `ahz_` keys in this browser.

## Appearance
The console has a Light mode / Dark mode switch in the top bar (default dark). The checkout is light; the landing page alternates black, grey and white sections.

## Roles and perspectives
Platform administrator, Vendor, Customer and Driver are demonstration roles (top right). Inside some modules a "View as" switch shows another perspective (mentor, learner, reviewer, employee, facility manager). None of these are logins or authentication.

## Sample data and persistence
All businesses, people, prices, tenders, funders and records are fictional. Data is stored in the visitor's browser (localStorage key `ahz_v2`) and survives refresh until reset or cleared. Please do not enter real names, phone numbers, ID numbers, bank details or documents.

## RFQ coverage (overview page)
All 20 modules are listed with one of: **Interactive demo**, **Partial demo**, **Proposed / not demonstrated**, plus a **Production integration required** note where relevant, and what is demonstrated versus not yet. Overview KPIs (console dashboard) are calculated from the sample records.

## Known limitations and production work still required
- No backend, authentication, MFA, tenant isolation, audit logging, encryption, backups or secure file storage.
- Simulated only: payments, WhatsApp/SMS/email, notifications, tender submission, funding decisions, payroll (no PAYE/UIF, no SARS submission), ad spend and publishing, website hosting and domains, driver positions unless the driver shares location.
- Maps, address search and routing use public OpenStreetMap-based demonstration services (OSM tiles, Nominatim, OSRM demo server); not suitable for production scale.
- Production integrations still required: payment gateway, official WhatsApp Business Platform, SMS/email, identity and CIPC/SARS verification, authorised tender feeds, funder systems, payroll, ERP/WMS, Zoho, maps/routing provider, hosting and domains, calendar/video meetings.
- isiZulu strings are placeholders awaiting native-speaker review. Brand imagery from Higgsfield (design skill) is not used.

## Files
`index.html`, `app.html`, `checkout.html`; scripts `shared.js` (data layer), `fx.js` (effects), `delivery.js` (delivery), `modules.js` (ten additional modules), `app.js` (console); styles `styles.css`, `lux.css`, `site.css`, `delivery.css`, `modules.css`; `assets/`. See `CHANGELOG.md`.
