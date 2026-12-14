# MyCNAV Customer & KAM Portal — Requirements & UX Research

**Domain:** Maritime & Offshore GNSS Telematics / SaaS

## Executive Summary
MyCNAV is an automated online self-service platform enabling maritime and offshore customers and Key Account Managers to activate, extend, and deactivate GNSS satellite positioning services on C-NAV X1 and X3 receivers. The platform automates receiver blacklist checks, enforces Accounts Receivable debt validation with a 14-day offline cache, and dispatches automated daily billing line items into PeopleSoft ERP without manual intervention.

## Functional Requirements
- **FR-01 (Must Have) — Self-Service GNSS Activation and Deactivation Workflow**: Allow authenticated users to submit immediate (ASAP) or future-scheduled satellite positioning activation and deactivation requests for C-NAV X1 and X3 receivers by IMEI or bulk upload, creating immutable audit logs and invoking automated provisioning APIs.
- **FR-02 (Must Have) — Hardware Blacklist and Receiver Validation**: Enforce mandatory, non-bypassable hardware validation against a centralized BlacklistedDevice registry before processing any activation or license generation.
- **FR-03 (Must Have) — Accounts Receivable (AR) Check with 14-Day Offline Cache**: Validate customer financial credit standing against PeopleSoft/Oracle AR records before service provisioning, utilizing an asynchronous 14-day cached AR snapshot during ERP network outages.
- **FR-04 (Must Have) — Automated 24-Hour Free-of-Cost (FOC) Trials**: Enable temporary 24-hour trial or Free-of-Cost (FOC) activations on receivers with automated timer expiry, zero-dollar commercial logging, and prominent dashboard visual indicators.
- **FR-05 (Must Have) — Automated ERP Billing Integration and Line-Item Dispatch**: Generate immutable billing line items based on active service dates and daily rates, asynchronously transmitting records to PeopleSoft ERP with resilient retry queues.
- **FR-06 (Must Have) — Role-Based Access Control and Customer Lifecycle Management**: Provide RBAC administration across Customer Admin, Customer User, Customer Finance, and KAM roles, enforcing strict multi-tenant data isolation and company account boundaries.
- **FR-07 (Must Have) — Automated Expiration Alerting and Event Notifications**: Dispatch automated email and webhook notifications for approaching service expirations (T-7 days, T-5 days, T-24 hours) and instant alerts upon activation or deactivation events.

## UX Heuristics & Guidelines Applied
- **Visibility of System Status** (*Nielsen Heuristic #1*): Display prominent status pills showing 'ERP Synced' or 'Cached (3d ago)' with amber badges in the header and activation validation summary, ensuring users understand that a 14-day offline cache is active without hindering workflow.
- **Error Prevention** (*Nielsen Heuristic #5*): Perform instantaneous client-side and asynchronous lookup on IMEI input; disable 'Submit & Provision Activation' immediately if a device is blacklisted (ERR_DEVICE_BLACKLISTED) or has an overlapping active service interval, preventing accidental provisioning lockouts.
- **Recognition over Recall** (*Nielsen Heuristic #6*): In the activation wizard, surface vessel name, IMO number, receiver model (X1/X3), daily rate calculation, and estimated expiration in a sticky summary panel adjacent to the input controls.
- **Fitts's Law & Touch Target Accessibility** (*Laws of UX & WCAG 2.2*): All table action buttons, segmented controls, and wizard toggles enforce a minimum bounding box of 44x44px with a minimum 8px gap between adjacent targets.
- **Doherty Threshold** (*Laws of UX*): IMEI lookup displays instant validation badges (<200ms) with animated skeleton loaders while querying downstream satellite availability and credit cache.
