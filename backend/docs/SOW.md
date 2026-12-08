# Statement of Work (Final Build Version): Medical Crowdfunding Platform (CrowdFundCare)

**Version:** 1.0  
**Purpose:** Single source of truth for an AI-assisted, step-by-step build.

---

## 0. How to Use This Document

- Every requirement has an ID (for example PAT-03, CAM-07, BR-04).
- MUST = required in the MVP. SHOULD = recommended. LATER = not in the MVP.
- `[Decision]` = fixed. `[Default]` = a value assumed so building can start, kept in configuration. `[Open]` = needs a real-world answer.

---

## 1. Project Overview

- **Name:** CrowdFundCare (working name: CareFund).
- **Core Concept:** A medical crowdfunding platform in which every campaign is confirmed by the treating hospital and approved by the platform team before going live.
- **Funds Flow:** Donations are processed by a regulated payment provider, held, and released **only** to the hospital against approved invoices or treatment steps. **Money is never paid to a personal account.**
- **Post-treatment Support:** Supports both planned treatments and treatments already performed where the hospital agrees to wait for crowd-funded payment (`BR-16`).

---

## 2. Core Business Rules (Section 5)

- **BR-01:** A campaign goes live only after the treating hospital confirms it AND the platform approves it.
- **BR-02:** A donation counts as confirmed only after a verified webhook event from the payment provider.
- **BR-03:** Money is released only to a hospital's verified payment account. Never to a patient, family member, or NGO.
- **BR-04:** A payout needs an approved invoice. Payout amount cannot exceed invoice amount or campaign available balance.
- **BR-05 (Two-person rule):** The person who approved a campaign cannot approve payouts for it. Payouts above 5,000 platform currency require a second Finance approval.
- **BR-06:** Hospital users see only their hospital's data. Patients see only their own data. Donors/NGOs see only their own donations.
- **BR-07:** Medical papers are private. Viewing requires authorized roles; Admin staff must log a mandatory reason.
- **BR-08:** The campaign goal equals the amount confirmed by the hospital. The patient cannot change it after submission.
- **BR-10:** Entity statuses change ONLY through authorized state-machine transitions.
- **BR-14:** When confirmed plus in-progress donations reach goal, new donations are blocked.
- **BR-20:** Financial and audit records are never deleted.
- **BR-22:** Every payment, payout, and refund action is idempotent.
- **BR-27:** All money values are whole numbers in the smallest currency unit (e.g., cents).

---

## 3. Users, Roles & Permissions (Section 4)

1. **Patient / Helper:** Own profile, own campaigns, own papers.
2. **Hospital Staff:** Admin, Checker, Billing.
3. **Platform Team:** Super Admin, Campaign Checker, Finance.
4. **Donors & NGOs:** Individual Donor, NGO Admin, NGO Member.

---

## 4. State Machines (Section 6)

- **Campaign:** `draft` -> `awaiting_hospital` -> `awaiting_platform` (or `needs_fix`, `hospital_rejected`) -> `live` (or `needs_fix`, `rejected`) -> `paused` / `goal_reached` / `expired` -> `closed`.
- **Invoice:** `submitted` -> `under_review` -> `approved` / `query` / `rejected` -> `payout_queued` -> `paid` / `payout_failed`.
- **Donation:** `created` -> `pending` -> `succeeded` / `failed` -> `partially_refunded` / `refunded`.
- **Refund:** `requested` -> `approved` / `rejected` -> `processing` -> `completed` / `failed`.
- **Hospital Onboarding:** `registered` -> `pending_review` -> `approved` -> `payment_setup_pending` -> `active` / `rejected` / `suspended`.

---

## 5. Build Steps (Section 15)

- **Step 0:** Foundation, config, MongoDB replica connection, Winston logging, error shape, health route, audit & state-machine helpers.
- **Step 1:** Authentication (Patient phone OTP, Web email/password + 2FA for Admin, JWT access & refresh, central permissions).
- **Step 2:** Hospital and NGO onboarding & admin approval.
- **Step 3:** Medical papers & private file access control.
- **Step 4:** Campaign wizard, draft, submission, state engine.
- **Step 5:** Hospital review & confirmation.
- **Step 6:** Platform review & risk scoring.
- **Step 7:** Public campaign pages & sharing.
- **Step 8:** Payment provider & double-entry ledger.
- **Step 9:** Donations, receipts, donor dashboard.
- **Step 10:** Invoices, finance review, hospital payouts.
- **Step 11:** Refunds, closure & surplus handling.
- **Step 12:** Updates, notifications, push alerts.
- **Step 13:** Daily reconciliation, audit logs, support threads.
- **Step 14:** Account deletion, language polish.
- **Step 15:** Security audits, load tests & hardening.
