# MyCNAV Customer & KAM Portal — Automated GNSS Entitlements, Billing & Customer Management — Consolidated & Grounded Requirement Specification

> **Document Revision:** v1 | **Approval Gate:** Human Review Required Before Gherkin BDD Generation

## 1. Plain-English Executive Overview
MyCNAV is an automated online self-service platform designed for Oceaneering C-NAV customers and internal Key Account Managers (KAM). It allows maritime and offshore clients to easily activate, extend, and deactivate satellite positioning (GNSS) services on their receiver hardware (such as C-NAV X1 and X3 units) without waiting for manual human intervention. The system automatically verifies that accounts are in good standing, checks receiver serial numbers against security blacklists, and sends billing line items straight into the financial ERP system (PeopleSoft/Oracle) for daily billing and automated invoice generation. In this initial release (Phase 1), the platform focuses on direct activation/deactivation workflows, basic pricing/discounts, user/customer management, and expiration alerts, while complex quotation generation, support impersonation, and advanced multi-cadence billing options are scheduled for Phase 2.

## 2. Technical Grounding & Architectural Context
The architecture operates as an asynchronous, event-driven digital control plane where MyCNAV functions as the single system of record for commercial intent and device entitlements, decoupling real-time satellite activation from downstream ERP availability. Activations interact with external satellite vendors (DDK monitoring systems and Iridium automated APIs) rather than manual web consoles, enforcing strict idempotency and append-only event logging per IMEI. Business logic incorporates a hard blacklist check via serial number and an Accounts Receivable (AR) validation gateway that uses cached AR status (persisted up to 14 days) during PeopleSoft/ERP outages. Billing artifacts generated on state transitions are dispatched asynchronously to PeopleSoft billing interfaces, ensuring activation execution is never rolled back due to temporary billing or network transmission failures.

## 3. Multi-Source Inputs Analyzed
- **Primary BRD (MyCNAV.docx)** (*BRD / Primary Spec*) — Master functional specifications covering Activation/Deactivation/Billing, Sales & Quotation, and KAM Administration & Reporting across C-NAV X1 and X3 units. (24 signals extracted)
- **Meeting Transcription (OII Mycnav.mp4)** (*meeting_transcript*) — Stakeholder alignment call clarifying Phase 1 MVP boundaries (yellow-highlighted items) versus Phase 2 deferrals, ERP naming evolution (PeopleSoft to Oracle), and self-service validation scope. (8 signals extracted)

## 4. Annotated & Grounded Requirements (Plain English + Technical Detail)

### REQ-01: Self-Service GNSS Receiver Activation and Deactivation Workflow [Must Have]
- **Category:** Core Workflow
- **Source Provenance:** BRD FS1 §2, BRD FS1 §4, Meeting Transcript 4:00-4:15, Meeting Transcript 8:41-8:57
- **In Plain English:** Authorized customer users can request satellite positioning services to be turned on immediately (ASAP) or scheduled for a specific date in the future for their C-NAV X1 and X3 hardware. They can also schedule service cancellations. The system handles standard requests automatically without requiring phone calls or emails to Oceaneering support.
- **Technical Grounding:** MyCNAV provides an authenticated portal interface supporting single and bulk requests via receiver IMEI. The activation engine validates target execution timestamps (immediate vs UTC future-dated timestamp), prevents concurrent overlapping activations for an identical IMEI, and schedules execution against downstream provisioning gateways (DDK/Iridium APIs). State transitions ('Pending', 'Active', 'Scheduled Deactivation', 'Expired', 'Terminated') are persisted to an immutable append-only event log. Bulk operations execute asynchronously with per-unit partial failure tolerance.
- **Cross-Source Clarification / Decision:** Meeting transcription confirmed that self-service activation/deactivation is high-priority Phase 1 core functionality, whereas customer impersonation by support for troubleshooting is deferred to Phase 2.

### REQ-02: Blacklist Enforcement and Receiver Eligibility Validation [Must Have]
- **Category:** Validation & Business Rule
- **Source Provenance:** BRD FS1 §3, BRD FS1 §4, Meeting Transcript 6:12-6:23, Meeting Transcript 7:45-7:49
- **In Plain English:** The system prevents blacklisted or flagged receivers from receiving satellite service. If an equipment serial number is marked on the permanent blacklist, any activation request is immediately stopped with a clear explanation.
- **Technical Grounding:** Activation request ingestion triggers a mandatory, non-bypassable pre-validation rule: checking the hardware IMEI/serial number against the centralized `BlacklistedDevice` repository. If a match is detected, the transaction aborts with HTTP 422/business validation code `ERR_DEVICE_BLACKLISTED`, terminating execution prior to scheduling, external DDK/Iridium API invocation, or billing artifact creation. Support overrides cannot bypass permanent blacklist status.
- **Cross-Source Clarification / Decision:** Reaffirmed in the meeting transcript as an absolute hard stop that must never permit license generation under any circumstance.

### REQ-03: Accounts Receivable (AR) Check and 14-Day Offline Fallback Cache [Must Have]
- **Category:** Security & Integration
- **Source Provenance:** BRD FS1 §3, BRD FS1 §4, BRD FS1 §6, BRD FS1 §7, Meeting Transcript 5:17-5:34
- **In Plain English:** Before turning on service, the system checks whether the customer has unpaid overdue bills in the accounting software (PeopleSoft/Oracle). If the accounting software is temporarily offline or unreachable, the system relies on saved financial status records up to 14 days old so customer operations at sea are not disrupted.
- **Technical Grounding:** Integrates an asynchronous AR gateway querying PeopleSoft/Oracle AR status. Each response (customer credit balance, aging bucket, lock status) is snapshotted in `ARStatusCache` with timestamp and query payload. If PeopleSoft/ERP times out or returns HTTP 5xx, the validation engine references cached snapshots where `timestamp >= NOW() - INTERVAL '14 DAYS'`. If no cache exists or cache age exceeds 14 days, requests are queued for manual administrative review. Internal Sales & Project (S&P) accounts bypass AR scrutiny upon provision of valid project number and activity code.
- **Cross-Source Clarification / Decision:** Meeting clarified that although PeopleSoft is currently referenced in specifications, the company is preparing for Oracle ERP integration, requiring field structures to remain modular.

### REQ-04: Automated Free-of-Cost (FOC) and Trial Activations [Must Have]
- **Category:** Validation & Business Rule
- **Source Provenance:** BRD FS1 §3, BRD FS1 §4, Meeting Transcript 6:28-6:43, Meeting Transcript 8:06-8:12
- **In Plain English:** Customers can request temporary trial or Free-of-Cost (FOC) satellite service. These trials last for a maximum of 24 hours, automatically switch off when the time expires, and are clearly highlighted with distinct visual tags on the user dashboard.
- **Technical Grounding:** Provides an FOC entitlement workflow restricted to max 24 hours (86,400 seconds) duration per IMEI. System sets auto-expiry cron/worker triggers upon activation. The UI applies distinctive status pills/styling (`badge-warning` / distinct color coding) to differentiate trial instances in customer and KAM grids. FOC activations record a zero-dollar commercial snapshot but emit audit logs to prevent repeat trial exploits on the same hardware unit.
- **Cross-Source Clarification / Decision:** The transcript specifically mandated visual color coding/highlighting for FOC activations on the monitoring dashboard so operators can instantly identify free trials.

### REQ-05: Automated Billing Line Item and PeopleSoft ERP Integration [Must Have]
- **Category:** Security & Integration
- **Source Provenance:** BRD FS1 §3, BRD FS1 §4, BRD FS1 §6, Meeting Transcript 5:17-5:34, Meeting Transcript 8:57-9:22
- **In Plain English:** When an activation happens, the system calculates the pricing based on the active dates and sends the billing details directly into the PeopleSoft finance system to produce customer invoices on a daily basis. If the finance system is temporarily down, service stays on, and the system automatically retries sending the billing details later.
- **Technical Grounding:** Generates immutable `BillingArtifact` records at activation state transitions, capturing customer ID, IMEI, effective start/end timestamps, agreed daily rate, and commercial contract metadata. Ingestion to PeopleSoft billing interfaces occurs via an idempotent background worker queue. Under transient ERP transport failure, the scheduler applies exponential backoff retries without blocking or rolling back active satellite provisioning. Invoices are scheduled on daily cycles as base default.
- **Cross-Source Clarification / Decision:** Meeting reaffirmed that Phase 1 only supports standard automated daily billing to ERP; alternate billing options (annual, prepaid, monthly custom schedules) are explicitly deferred to Phase 2.

### REQ-06: Direct Iridium Satellite API Automation (Eliminating AirTime Manual Entry) [Must Have]
- **Category:** Core Workflow
- **Source Provenance:** BRD FS1 §7, BRD FS1 §8
- **In Plain English:** The system communicates directly with satellite network providers (such as Iridium) using secure, automated computer connections. Staff no longer need to log into external websites to re-type activation data by hand.
- **Technical Grounding:** Replaces legacy manual data entry into the third-party AirTime web portal with direct REST/SOAP integration to the Iridium service provider API. Outbound provisioning payloads serialize device IMEI, activation service class, beam configuration, and authorization tokens with idempotency keys. Transaction outcomes (success, timeout, reject code) are written directly into MyCNAV event logs.
- **Cross-Source Clarification / Decision:** Identified as a critical efficiency win in BRD §8 sequence diagram notes to remove non-value-adding manual double-entry.

### REQ-07: Role-Based Access Control (RBAC) and User Lifecycle Management [Must Have]
- **Category:** UI & Screen Flow
- **Source Provenance:** BRD FS1 §5, BRD FS3 §4, BRD FS3 §7, Meeting Transcript 3:42-4:00, Meeting Transcript 8:28-8:41, Meeting Transcript 12:15-12:35
- **In Plain English:** Access to the portal is controlled by user roles. Customer Admin accounts manage company details and users, Customer Users submit activations, Customer Finance accounts view invoices and billing records, and Oceaneering Key Account Managers oversee assigned customer accounts.
- **Technical Grounding:** Enforces RBAC with granular permission scopes across 5 core roles: `Customer Admin`, `Customer User`, `Customer Finance`, `Key Account Manager (KAM)`, and `Internal Support`. Auth subsystem supports user creation, credential resets, account deactivation, and strict multi-tenant boundary checks (customers can only read/mutate records matching their authenticated `OrganizationID`). KAMs are restricted to their assigned customer portfolios.
- **Cross-Source Clarification / Decision:** The meeting transcript confirmed Customer & User Management is required in Phase 1 as an essential dependency for launching customer self-service, overriding earlier ambiguity about whether KAM features belonged entirely to Phase 2.

### REQ-08: Activation Expiration Alerts and Notification Engine [Must Have]
- **Category:** Accessibility & SLA
- **Source Provenance:** BRD FS1 §4, BRD FS3 §7, Meeting Transcript 5:03-5:17, Meeting Transcript 9:42-10:11
- **In Plain English:** The platform automatically sends email alerts to customer contacts when a satellite positioning service is approaching its expiration date (for instance, 7 days and 5 days prior), as well as immediate notices whenever an activation or deactivation is executed.
- **Technical Grounding:** An automated cron scheduler evaluates active entitlements daily, generating notification events for units reaching configurable expiration thresholds (e.g., T-7 days, T-5 days, T-24 hours). An asynchronous notification worker consumes events to dispatch templated email/webhook messages to designated customer contacts. Immediate transactional notifications are emitted on successful activation or deactivation state changes.
- **Cross-Source Clarification / Decision:** Basic expiration notifications and state notifications are scoped into Phase 1 MVP, whereas multi-stage scheduled maintenance and broad customer announcement systems are shifted to Phase 2.

## 5. Technical Team Queries & Authoritative Answers Applied

- **QA-01 — Query (Technical Team / Engineering Lead):** Should Key Account Manager (KAM) customer/user management and pricing configuration be delivered in Phase 1 or deferred to Phase 2?
  - **Answer (Product Owner / Business Lead (Gaurav)):** Customer management, user management, and core pricing/discount rules must be built in Phase 1 because customer self-service activation cannot function without valid customers, authorized accounts, and pricing data.
  - **Requirement Impact:** Cemented REQ-07 (User/Customer Lifecycle) and baseline pricing plan management into Phase 1 Must-Have scope.
- **QA-02 — Query (Solutions Architect):** How should the platform handle financial ERP integration given planned transitions between PeopleSoft and Oracle Fusion?
  - **Answer (Lead Technical Architect):** Design the billing integration layer to decouple MyCNAV metadata from ERP schemas. Implement an asynchronous queue outputting standardized billing events that currently map to PeopleSoft but can seamlessly retarget Oracle Fusion in the future.
  - **Requirement Impact:** Directly informed REQ-03 and REQ-05 technical grounding regarding decoupled persistence, billing artifact generation, and retry resiliency.
- **QA-03 — Query (Development Team):** Is anonymous web form login permitted for quick customer activations?
  - **Answer (Security & Architecture Review):** No. All activation, deactivation, and commercial transactions must be authenticated and authorized via RBAC to enforce auditability, blacklist protection, and AR debt validation.
  - **Requirement Impact:** Eliminated anonymous form concept from BRD §8 sequence diagram notes in favor of strict authenticated RBAC in REQ-07.

## 6. Noise, Chatter & Out-of-Scope Items Filtered Out

- **[Meeting Transcript 1:02-2:17, 13:07-16:00]** *Discussions on self-service sales quotation generation for activations, spares, and hardware PDF downloads.* → **Excluded:** Explicitly deferred to Phase 2 by project leadership during scope segregation alignment.
- **[Meeting Transcript 13:19-13:30]** *Support for multiple flexible billing cadence options (yearly billing, monthly billing, advance prepayments).* → **Excluded:** Deferred to Phase 2; Phase 1 is restricted to automated daily billing and standard PeopleSoft line-item generation.
- **[Meeting Transcript 13:53-14:16]** *Key Account Manager delegation features and internal customer support user impersonation.* → **Excluded:** Categorized as Phase 2 advanced administrative tooling to maintain focus on the core self-service MVP.
- **[Meeting Transcript 0:01-0:43, 18:38-20:02]** *Audio checks, recording permissions, scheduling logistics, and participant check-outs.* → **Excluded:** Non-functional administrative meeting noise.
- **[BRD FS1 §2]** *Physical GNSS signal generation and receiver firmware over-the-air broadcasting algorithms.* → **Excluded:** Explicitly defined as out-of-scope in the primary functional specifications.

## 7. Glossary of Technical Words, Domain Terms & Abbreviations

- **GNSS** (*Global Navigation Satellite System*) [Abbreviation / Acronym]: A worldwide network of satellites that broadcasts radio signals to receivers on Earth to determine their exact geographic location.
  - *Project Grounding:* The core positioning and correction data service delivered to C-NAV X1 and X3 receivers installed on vessels and offshore rigs.
- **IMEI** (*International Mobile Equipment Identity*) [Abbreviation / Acronym]: A unique 15-digit serial number that permanently identifies a specific satellite or cellular receiver device.
  - *Project Grounding:* Used as the primary database key and hardware identifier across MyCNAV, Iridium networks, and DDK monitoring systems for all activation events.
- **AR** (*Accounts Receivable*) [Abbreviation / Acronym]: The accounting record of money owed to a business by its customers for delivered goods or services.
  - *Project Grounding:* Evaluated during activation requests to prevent clients with delinquent unpaid invoices from activating new satellite corrections.
- **FOC** (*Free of Cost*) [Abbreviation / Acronym]: A complimentary product or service trial provided without financial charge.
  - *Project Grounding:* Denotes 24-hour temporary trial activations permitted on receivers, auto-expiring without billing generation, highlighted visually on user screens.
- **KAM** (*Key Account Manager*) [Abbreviation / Acronym]: An internal company representative dedicated to managing commercial relationships and operational setup for strategic clients.
  - *Project Grounding:* A privileged internal portal role with administrative jurisdiction over assigned client accounts, pricing tiers, and entitlement histories.
- **RBAC** (*Role-Based Access Control*) [Abbreviation / Acronym]: A security setup that restricts system actions based on an individual's assigned job position.
  - *Project Grounding:* Separates permissions between Customer Admins, standard Users, Finance auditors, and internal Oceaneering Key Account Managers.
- **Idempotent** (*N/A*) [Software Architecture Term]: An operation that produces the exact same outcome whether executed once or repeated multiple times.
  - *Project Grounding:* Guarantees that network retries between MyCNAV, Iridium APIs, and PeopleSoft billing queues do not trigger duplicate satellite activations or duplicate invoices.
- **IMO Number** (*International Maritime Organization Number*) [Domain Jargon]: A unique, permanent seven-digit vessel identifier assigned to marine ships and offshore installations.
  - *Project Grounding:* Serves as the master relational reference link between physical ships/rigs and the C-NAV hardware receiver IMEIs installed on them.
- **DDK** (*DDK Positioning Ltd*) [Abbreviation / Acronym]: A specialized partner technology vendor providing high-accuracy satellite positioning correction data and hardware monitoring services.
  - *Project Grounding:* External monitoring and licensing system with which MyCNAV coordinates activation requests, billing metadata, and operational accuracy metrics.
- **PeopleSoft** (*Oracle PeopleSoft ERP*) [Commercial Software Product]: Enterprise enterprise resource planning software utilized for financial records, accounting, billing, and invoice dispatching.
  - *Project Grounding:* The corporate financial system of record receiving automated billing line items from MyCNAV upon service entitlement activation.

## 8. Grounded Assumptions for Human Sign-Off

1. DDK monitoring API specifications and authentication mechanisms will be delivered to the development team prior to sprint integration kickoff.
2. PeopleSoft REST/SOAP billing ingestion web services are operational and expose sufficient contract/project code fields to accept direct automated payloads.
3. The 14-day maximum Accounts Receivable cache window satisfies Oceaneering corporate financial risk and credit exposure policies.
4. Customer self-service activation requests do not mandate signed physical purchase orders if automated billing terms are accepted on-screen during submission.
