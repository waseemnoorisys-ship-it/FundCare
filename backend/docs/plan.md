# CrowdFundCare: Master Engineering Build Plan

---

## 1. Architectural Philosophy & Core Constraints

1. **Zero Cash to Personal Accounts (`BR-03`):** Money raised flows strictly to verified hospital merchant accounts against approved invoices or treatment steps.
2. **Dual Verification Gate (`BR-01`):** A campaign is never publicly listed or funded until verified by the treating hospital and approved by platform checkers.
3. **Double-Entry Append-Only Financial Ledger (`FIN-01`, `FIN-02`):** No balance is ever stored as a bare editable integer; all balances are calculated sums of immutable credit/debit entries.
4. **Finite State Machines (`BR-10`):** No direct database updates to `status`. All transitions are validated by a central State Machine helper and logged with timestamp, actor, and reason.
5. **Least Privilege & Private Medical Records (`BR-07`, `DOC-04`):** Medical documents are never public; they are viewed only through 5-minute pre-signed URLs, with admin accesses mandatorily logged with a reason.

---

## 2. Step-by-Step Execution Plan (Step 0 to Step 15)

- **Step 0: Core Foundation & System Engines**
  - State Machine Engine (`BR-10`), Audit Logger Helper (`AUD-01`), Platform Settings Store (`ADM-01`), and In-Process Event Bus.
- **Step 1: Authentication & Central Permissions**
  - Dual-track auth: Phone OTP for Patients/Helpers, Email + Password + 2FA for Web/Admin. JWT access and rotating refresh tokens.
- **Step 2: User Profiles & Hospital/NGO Onboarding**
  - Patient profiles, guardian verification (`BR-09`), hospital signup and staff roles (`HOS-01` to `HOS-07`), NGO verification.
- **Step 3: Medical Papers & Private Document Security**
  - Encrypted object storage, SHA-256 duplicate detection (`DOC-05`), 5-min signed links (`DOC-04`), malware scan trigger.
- **Step 4: Campaign Creation & Lifecycle Wizard**
  - 4-step wizard autosave, validation (`CAM-01`, `CAM-02`), duplicate detection (`BR-13`), submission to `awaiting_hospital`.
- **Step 5: Hospital Verification Gate**
  - Hospital checkers review medical facts, 4 Yes/No questions (`VER-01`, `BR-16`), cost correction (`BR-08`).
- **Step 6: Platform Checker Review & Risk Engine**
  - Risk scoring (`ALR-01`), admin review, move to `live`, reject, or request fix (`VER-03`).
- **Step 7: Public Campaign Showcase & Discovery**
  - Public campaign endpoints, slug routing (`CAM-05`), social sharing links (`CAM-06`), privacy redaction for minors (`BR-09`).
- **Step 8: Payment Gateway Integration & Double-Entry Ledger**
  - Provider checkout sessions, verified webhooks (`PAY-01`), append-only ledger (`FIN-01`, `FIN-02`), idempotency keys (`BR-22`).
- **Step 9: Donor Checkout, Receipts & Donor Management**
  - Donation flow, guest checkout, anonymous giving (`hideName`), PDF receipt generator (`DON-06`), overfunding block (`BR-14`).
- **Step 10: Hospital Invoices, Treatment Steps & Payouts**
  - Treatment step tracking (`UPD-01`), invoice submissions, two-person payout rule (`BR-05`), provider transfers.
- **Step 11: Refunds, Campaign Closure & Surplus Handling**
  - 7-day refund window (`BR-21`), emergency cancellation pause (`BR-12`), pro-rata surplus refunds (`BR-11`).
- **Step 12: Hospital Updates, Family Messages & Notifications**
  - Medical updates, family notes, admin moderation (`UPD-04`), in-app bell list (`NOT-01`).
- **Step 13: Daily Financial Reconciliation, Audit Reports & Support**
  - Provider report comparison (`FIN-03`), discrepancy alerts, CSV exports, support ticketing threads (`SUP-01`).
- **Step 14: Platform Polish, Localization & Data Retention**
  - Localization translations (`PAT-04`), right-to-be-forgotten PII anonymization (`AUTH-11`, `BR-20`).
- **Step 15: Security Hardening & Acceptance Verification**
  - All 13 Acceptance Scenarios, load testing, penetration checks, store policy compliance review.
