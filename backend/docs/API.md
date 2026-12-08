# CrowdFundCare - API Documentation Index

All endpoints are served over JSON with prefix `/api/v1`.

---

## Module Documentation

- **[Authentication & Authorization (auth.md)](file:///c:/Users/shoae/Desktop/CrowdFundCare/backend/docs/api/auth.md):**
  - Patient SMS OTP request and verification
  - Donor registration
  - Web login (Hospital, Donor, Admin) with 2FA email challenge
  - Token refresh, rotation, and logout
  - Profile retrieval (`/me`)
- **[Patient Profile & Home Tracker (patients.md)](file:///c:/Users/shoae/Desktop/CrowdFundCare/backend/docs/api/patients.md):**
  - Get and Update Patient Profile (`PAT-S03`, `PAT-01`, `PAT-03`, `BR-09`)
  - Dynamic Home State Tracker (`PAT-S04`, `PAT-05`)
- **[Medical Documents Pipeline (documents.md)](file:///c:/Users/shoae/Desktop/CrowdFundCare/backend/docs/api/documents.md):**
  - Multipart document upload with Multer (`DOC-01`, `DOC-02`)
  - SHA-256 duplicate fraud detection (`DOC-05`, `BR-13`)
  - 5-minute pre-signed expiring view tokens (`DOC-04`, `BR-07`)
  - Secure private streaming
- **[Campaigns & Wizard API (campaigns.md)](file:///c:/Users/shoae/Desktop/CrowdFundCare/backend/docs/api/campaigns.md):**
  - Create and resume campaign drafts (`CAM-01`)
  - Partial updates for wizard steps 1-4 (`CAM-02`)
  - Final submission to hospital gate (`CAM-03`, `BR-10`)
  - Dev activation bridge for testing
- **[System Health (health.md)](file:///c:/Users/shoae/Desktop/CrowdFundCare/backend/docs/api/health.md):**
  - Server status, database replica set verification, and service diagnostics

*(Upcoming documentation modules: `verification.md`, `donations.md`, `ledger.md`).*
