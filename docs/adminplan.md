# CareFund Admin Feature: Complete Backend Architectural Blueprint

> **File:** `docs/adminplan.md`  
> **Platform:** CareFund Verified Medical Crowdfunding  
> **Scope:** Backend Admin Architecture, 8 Database Collections, 14 APIs, 3 RBAC Roles, 4 Phases  
> **Status:** Approved Blueprint for Implementation  

---

## 1. Executive Summary: Numbers at a Glance

| Metric | Count | Details |
|---|:---:|---|
| **Database Collections** | **8** | **5 Existing** (`users`, `campaigns`, `donations`, `documents`, `notifications`) + **3 New** (`admin_audit_logs`, `hospital_payouts`, `hospitals`) |
| **Total Admin APIs** | **14** | Distributed across 4 functional phases |
| **RBAC Roles** | **3** | `super_admin`, `campaign_checker` (Medical Verifier), `finance` (Escrow Manager) |
| **Implementation Phases**| **4** | Phase 1 (Core & Audit) ➔ Phase 2 (Campaign Queue) ➔ Phase 3 (Escrow & Payouts) ➔ Phase 4 (User Security) |

---

## 2. RBAC Roles & Permissions Matrix

1. **`super_admin`**:
   - Full platform overseer.
   - User account unlocking (`failedLoginAttempts = 0`, `lockUntil = null`), blocking/activating users.
   - Hospital partner onboarding and audit log oversight.
2. **`campaign_checker` (Medical Verification Officer)**:
   - Verification queue review.
   - Doctor prescription, hospital IPD estimate verification, bed confirmation.
   - FSM state transitions: Approve campaign (`awaiting_platform` ➔ `live`) or request fixes (`needs_fix`).
3. **`finance` (Escrow & Settlement Officer)**:
   - Escrow vault monitoring.
   - Hospital IPD invoice validation.
   - Authorizing and confirming direct NEFT/RTGS bank payouts to verified hospital bank accounts.

---

## 3. Database Collections (8 Total)

### A. New Collections (3 Created for Admin)

#### 1. `admin_audit_logs`
Tracks every administrative action for regulatory, statutory, and internal compliance.
```javascript
const adminAuditLogSchema = new Schema({
  adminUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  adminName: { type: String, required: true },
  adminRole: { type: String, enum: ['super_admin', 'campaign_checker', 'finance'], required: true },
  action: { 
    type: String, 
    enum: [
      'CAMPAIGN_APPROVED', 
      'CAMPAIGN_REJECTED', 
      'CAMPAIGN_FEATURED', 
      'PAYOUT_REQUESTED', 
      'PAYOUT_RELEASED', 
      'USER_UNLOCKED', 
      'USER_BLOCKED'
    ], 
    required: true 
  },
  targetEntity: { type: String, enum: ['campaign', 'payout', 'user', 'hospital'], required: true },
  targetId: { type: Schema.Types.ObjectId, required: true, index: true },
  reasonOrNotes: { type: String, default: '' },
  previousState: { type: Schema.Types.Mixed },
  newState: { type: Schema.Types.Mixed },
  ipAddress: { type: String },
  timestamp: { type: Date, default: Date.now }
});
```

#### 2. `hospital_payouts`
Governs direct-to-hospital disbursements (strict 0% personal bank policy).
```javascript
const hospitalPayoutSchema = new Schema({
  campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },
  hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital', index: true },
  hospitalName: { type: String, required: true },
  hospitalBankAccount: {
    accountNumberMasked: { type: String, required: true },
    ifscCode: { type: String, required: true },
    bankName: { type: String, required: true }
  },
  amount: { type: Number, required: true }, // integer paise
  hospitalInvoiceNumber: { type: String, required: true },
  hospitalInvoiceFileUrl: { type: String, required: true },
  status: { type: String, enum: ['requested', 'approved', 'processed', 'rejected'], default: 'requested' },
  requestedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  authorizedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  bankUtrReference: { type: String, default: null }, // NEFT/RTGS UTR
  disbursedAt: { type: Date, default: null }
}, { timestamps: true });
```

#### 3. `hospitals`
Directory of verified healthcare partners and their authorized corporate billing bank accounts.
```javascript
const hospitalSchema = new Schema({
  name: { type: String, required: true, index: true },
  registrationNumber: { type: String, required: true }, // State Health / NABH / MCI
  city: { type: String, required: true },
  state: { type: String, required: true },
  authorizedBillingAccount: {
    accountHolderName: { type: String, required: true },
    accountNumber: { type: String, required: true },
    ifscCode: { type: String, required: true },
    bankName: { type: String, required: true },
    isVerified: { type: Boolean, default: true }
  },
  contactPerson: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    designation: { type: String, default: 'Billing Desk Manager' }
  },
  status: { type: String, enum: ['active', 'pending_verification', 'suspended'], default: 'active' }
}, { timestamps: true });
```

### B. Existing Collections Leveraged (5 Collections)
1. **`campaigns`**: Status lifecycle FSM (`draft` ➔ `awaiting_platform` ➔ `live` / `needs_fix` ➔ `goal_reached` ➔ `closed`).
2. **`users`**: Account status management, failed attempt resets, and staff role assignments.
3. **`donations`**: Aggregations for total funds raised, escrow pool balance, and donor tax receipt validation.
4. **`documents`**: Medical document inspection & SHA-256 digital fingerprint validation (BR-13 anti-fraud).
5. **`notifications`**: Automatic notifications dispatched upon campaign approval/rejection or payout settlement.

---

## 4. Complete 14 Admin APIs Directory

```
/api/v1/admin
├── Overview & Audits (Phase 1)
│   ├── GET    /overview-stats                 (API 1)
│   └── GET    /audit-logs                     (API 2)
│
├── Campaign Verification Queue (Phase 2)
│   ├── GET    /campaigns                      (API 3)
│   ├── GET    /campaigns/:id                  (API 4)
│   ├── POST   /campaigns/:id/approve          (API 5)
│   ├── POST   /campaigns/:id/reject           (API 6)
│   └── PATCH  /campaigns/:id/feature          (API 7)
│
├── Escrow Vault & Hospital Payouts (Phase 3)
│   ├── GET    /escrow/summary                 (API 8)
│   ├── GET    /payouts                        (API 9)
│   ├── POST   /payouts/request                (API 10)
│   └── POST   /payouts/:id/release            (API 11)
│
└── User & Security Management (Phase 4)
    ├── GET    /users                          (API 12)
    ├── POST   /users/:id/unlock               (API 13)
    └── POST   /users/:id/status               (API 14)
```

---

## 5. Detailed Phase-by-Phase Plan

### Phase 1: Foundation, Platform Overview & Compliance Audit Trail
- **Goal:** Real-time platform pulse, overview statistics, and tamper-proof administrative logging.
- **APIs:**
  1. `GET /api/v1/admin/overview-stats`
     - **Roles:** `super_admin`, `campaign_checker`, `finance`
     - **Returns:** Pending campaign count, active live campaigns, total escrow pool balance, total disbursed to hospitals, active donor count, locked accounts count.
  2. `GET /api/v1/admin/audit-logs?page=1&limit=20&action=CAMPAIGN_APPROVED`
     - **Roles:** `super_admin`
     - **Returns:** Paginated list of admin operations with adminName, action, target entity/ID, previous/new state, and timestamp.

---

### Phase 2: Medical Campaign Review & Verification Engine
- **Goal:** Manage the pending queue, inspect clinical documents, verify anti-fraud hashes (BR-13), and transition campaigns into `live` status.
- **APIs:**
  3. `GET /api/v1/admin/campaigns?status=awaiting_platform&page=1&limit=15`
     - **Roles:** `super_admin`, `campaign_checker`
     - **Returns:** List of submitted campaigns pending review.
  4. `GET /api/v1/admin/campaigns/:id`
     - **Roles:** `super_admin`, `campaign_checker`
     - **Returns:** Deep campaign inspection: uploaded doctor prescriptions, hospital estimate sheets, patient diagnosis, treating hospital details.
  5. `POST /api/v1/admin/campaigns/:id/approve`
     - **Roles:** `super_admin`, `campaign_checker`
     - **Req Body:** `{ "verificationNotes": "...", "category": "Emergency ICU & Trauma" }`
     - **Logic:** Transitions status to `live`, sets `isVerified: true`, records statusHistory, logs audit trail, sends notification to patient.
  6. `POST /api/v1/admin/campaigns/:id/reject`
     - **Roles:** `super_admin`, `campaign_checker`
     - **Req Body:** `{ "action": "needs_fix", "reason": "Prescription signature missing" }`
     - **Logic:** Transitions status to `needs_fix`, unlocks wizard for patient with edit instructions.
  7. `PATCH /api/v1/admin/campaigns/:id/feature`
     - **Roles:** `super_admin`, `campaign_checker`
     - **Req Body:** `{ "isFeatured": true }`

---

### Phase 3: Direct Hospital Escrow Disbursement & Payout Engine
- **Goal:** Manage the platform escrow pool and release verified wire transfers strictly to hospital bank accounts (zero personal bank disbursement rule).
- **APIs:**
  8. `GET /api/v1/admin/escrow/summary`
     - **Roles:** `super_admin`, `finance`
     - **Returns:** Global escrow balance, total funds raised, total disbursed, and pending disbursement obligations.
  9. `GET /api/v1/admin/payouts?status=requested`
     - **Roles:** `super_admin`, `finance`
     - **Returns:** List of hospital payout requests with status and invoice details.
  10. `POST /api/v1/admin/payouts/request`
      - **Roles:** `super_admin`, `finance`
      - **Req Body:** `{ "campaignId": "...", "disbursementAmount": 100000, "hospitalInvoiceNumber": "...", "hospitalInvoiceFileUrl": "..." }`
      - **Logic:** Validates `disbursementAmount <= (campaign.raisedAmount - campaign.disbursedAmount)`.
  11. `POST /api/v1/admin/payouts/:id/release`
      - **Roles:** `super_admin`, `finance`
      - **Req Body:** `{ "bankUtrReference": "HDFC0001234N261128123456", "disbursementDate": "2026-11-28" }`
      - **Logic:** Sets status to `processed`, updates `campaign.disbursedAmount`, creates audit log entry.

---

### Phase 4: User & Security Management
- **Goal:** Resolve locked user accounts, enforce security policies, and manage platform staff.
- **APIs:**
  12. `GET /api/v1/admin/users?query=sardar&role=donor&page=1`
      - **Roles:** `super_admin`
      - **Returns:** Paginated search results across all platform users.
  13. `POST /api/v1/admin/users/:id/unlock`
      - **Roles:** `super_admin`
      - **Req Body:** None
      - **Logic:** Clears `lockUntil = null`, resets `failedLoginAttempts = 0`, logs audit record.
  14. `POST /api/v1/admin/users/:id/status`
      - **Roles:** `super_admin`
      - **Req Body:** `{ "status": "blocked", "reason": "Suspicious activity" }`

---

## 6. Code Structure & File Paths

```
backend/
├── app.js                              ← Mounts: app.use('/api/v1/admin', adminRoutes);
└── src/
    ├── modules/
    │   └── admin/
    │       ├── admin.model.js          ← AdminAuditLog, HospitalPayout, Hospital schemas
    │       ├── admin.validator.js      ← Joi validation schemas for all 14 endpoints
    │       ├── admin.service.js        ← FSM state transitions, ledger checks, audit writes
    │       ├── admin.controller.js     ← HTTP request/response handlers
    │       └── admin.routes.js         ← Express router protected by authenticate + requireRole()
    └── shared/
        └── permissions/
            ├── roles.js                ← SUPER_ADMIN, CAMPAIGN_CHECKER, FINANCE
            └── checkPermission.js      ← authenticate, requireRole()
```
