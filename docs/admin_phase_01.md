# CareFund Admin Integration Guide: Phase 1 & Complete Multi-Phase Blueprint

> **Document:** `/docs/admin_phase_01.md`  
> **Target Audience:** Backend, Frontend (React/Web), Mobile (React Native / Flutter / Android / iOS)  
> **Module:** CareFund Administration & Verification Portal  
> **Status:** Live & Implemented (Phase 1) + Ready-to-Integrate Specs for Phases 2, 3, and 4  

---

# Table of Contents
1. [Core Architectural Principles for All Client Teams](#1-core-architectural-principles-for-all-client-teams)
2. [Phase 1: Foundation & Audit Trail (Live APIs)](#2-phase-1-foundation--audit-trail-live-apis)
   - [API 1: Platform Overview Stats](#api-1-platform-overview-stats)
   - [API 2: Administrative Audit Logs Explorer](#api-2-administrative-audit-logs-explorer)
3. [Frontend (Web) Integration Guide](#3-frontend-web-integration-guide)
4. [Mobile Team (Flutter / React Native) Integration Guide](#4-mobile-team-flutter--react-native-integration-guide)
5. [Future Admin Phases Guide (Ready-to-Build Client Specs)](#5-future-admin-phases-guide-ready-to-build-client-specs)
   - [Phase 2: Medical Campaign Review & Verification Queue](#phase-2-medical-campaign-review--verification-queue)
   - [Phase 3: Direct Hospital Escrow Disbursement Engine](#phase-3-direct-hospital-escrow-disbursement-engine)
   - [Phase 4: User & Security Controls (Lockout Resolution)](#phase-4-user--security-controls-lockout-resolution)

---

# 1. Core Architectural Principles for All Client Teams

### 1.1 The Golden Rule of Currency (Integer Paise)
All financial fields across all admin endpoints (`totalRaised`, `totalDisbursedToHospitals`, `currentEscrowBalance`, `amount`) are represented in **integer paise** (1 Rupee = 100 paise).
- **Client Storage:** Store raw numbers as integers. Never perform decimal rounding before calculation.
- **Client Display:** Always divide by 100 for display:
  ```javascript
  const formattedINR = "₹" + (amountInPaise / 100).toLocaleString('en-IN');
  // Example: 5420000 paise -> "₹54,200"
  ```

### 1.2 Authentication & Authorization Headers
All administrative endpoints require a Bearer token issued during `/api/v1/auth/login`.
```http
Authorization: Bearer <jwt_access_token>
Content-Type: application/json
```

### 1.3 Role-Based Permissions (RBAC)
The backend enforces role guards via `requireRole()`.
- **`super_admin`**: Full platform authority (Stats, Audits, Campaigns, Payouts, User Locks).
- **`campaign_checker`**: Medical verifier (Stats, Verification Queue, Approve/Reject).
- **`finance`**: Escrow controller (Stats, Escrow Balances, Hospital Wire Confirmations).

---

# 2. Phase 1: Foundation & Audit Trail (Live APIs)

---

### API 1: Platform Overview Stats

- **Route:** `GET /api/v1/admin/overview-stats`
- **Method:** `GET`
- **Access:** `super_admin`, `campaign_checker`, `finance`
- **Purpose:** Powers the main Admin Dashboard HUD, showing pending hospital workloads, live patient cases, and the real-time RBI escrow vault balance.

#### Request Headers
```http
GET /api/v1/admin/overview-stats HTTP/1.1
Host: api.carefund.org
Authorization: Bearer <admin_token>
```
*(No request body required)*

#### Response (`200 OK`)
```json
{
  "code": "SUCCESS",
  "message": "Admin overview stats retrieved successfully",
  "data": {
    "campaigns": {
      "pendingReviews": 0,
      "activeLive": 3,
      "goalReached": 0,
      "closed": 0,
      "totalLivesImpacted": 3
    },
    "escrow": {
      "totalRaised": 5420000,
      "totalDisbursedToHospitals": 0,
      "currentEscrowBalance": 5420000,
      "currency": "INR"
    },
    "users": {
      "totalDonors": 2,
      "totalPatients": 5,
      "lockedAccounts": 0
    },
    "recentActivity": [
      {
        "_id": "6b0a90f695afff1b3ca6f663",
        "adminUserId": "6b0a90f695afff1b3ca6f662",
        "adminName": "Platform Super Admin",
        "adminRole": "super_admin",
        "action": "HOSPITAL_ONBOARDED",
        "targetEntity": "hospital",
        "targetId": "6b0a90f695afff1b3ca6f662",
        "reasonOrNotes": "Atlas Healthcare network initialized",
        "ipAddress": "127.0.0.1",
        "timestamp": "2026-11-28T08:29:42.620Z"
      }
    ]
  }
}
```

#### Client Error Scenarios
- `401 UNAUTHORIZED`: Missing or expired token. Redirect user to `/admin/login`.
- `403 FORBIDDEN`: Logged in user is not an admin (e.g. role is `donor` or `patient`).

---

### API 2: Administrative Audit Logs Explorer

- **Route:** `GET /api/v1/admin/audit-logs`
- **Method:** `GET`
- **Access:** `super_admin` only
- **Purpose:** Provides a searchable, tamper-proof history of every approval, rejection, hospital disbursement, and account unlock.

#### Query Parameters
| Parameter | Type | Required? | Default | Description |
|---|---|---|---|---|
| `page` | Integer | No | `1` | Pagination page number |
| `limit` | Integer | No | `20` | Max logs per page (max: 100) |
| `action` | String | No | - | Filter by action (e.g., `CAMPAIGN_APPROVED`, `USER_UNLOCKED`) |
| `targetEntity` | String | No | - | Filter by entity (`campaign`, `payout`, `user`, `hospital`) |
| `startDate` | ISO Date | No | - | Filter logs created on or after this timestamp |
| `endDate` | ISO Date | No | - | Filter logs created on or before this timestamp |

#### Example Request
```http
GET /api/v1/admin/audit-logs?page=1&limit=10&action=CAMPAIGN_APPROVED HTTP/1.1
Host: api.carefund.org
Authorization: Bearer <super_admin_token>
```

#### Response (`200 OK`)
```json
{
  "code": "SUCCESS",
  "data": {
    "logs": [
      {
        "_id": "6b0a90f695afff1b3ca6f663",
        "adminUserId": {
          "_id": "6b0a90f695afff1b3ca6f662",
          "name": "Dr. Sarah Admin",
          "email": "sarah.admin@carefund.org",
          "role": "super_admin"
        },
        "adminName": "Dr. Sarah Admin",
        "adminRole": "super_admin",
        "action": "CAMPAIGN_APPROVED",
        "targetEntity": "campaign",
        "targetId": "6745e8a10c9e7829a1b2c3d4",
        "reasonOrNotes": "Verified with Atlas Hospital billing desk. Bed #402 confirmed.",
        "previousState": { "status": "awaiting_platform" },
        "newState": { "status": "live" },
        "ipAddress": "192.168.1.45",
        "timestamp": "2026-11-28T09:15:30.120Z"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

# 3. Frontend (Web) Integration Guide

### 3.1 Recommended Component Architecture
```
frontend/src/
├── api/
│   └── adminApi.js         ← Centralized Axios instance with auth interceptor
├── hooks/
│   ├── useAdminStats.js    ← Custom hook for dashboard stats with polling
│   └── useAuditLogs.js     ← Custom hook for paginated logs
└── pages/
    └── admin/
        ├── AdminDashboard.jsx ← Displays Overview Stats & Action Shortcuts
        └── AuditLogsPage.jsx  ← Searchable Audit Log Table with action badges
```

### 3.2 Code Implementation: `adminApi.js`
```javascript
import { api } from './client';

export const adminApi = {
  // Phase 1: Stats & Audits
  getOverviewStats: () => api.get('/admin/overview-stats'),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),

  // Phase 2: Campaign Review (Future)
  getCampaigns: (params) => api.get('/admin/campaigns', { params }),
  getCampaignById: (id) => api.get(`/admin/campaigns/${id}`),
  approveCampaign: (id, payload) => api.post(`/admin/campaigns/${id}/approve`, payload),
  rejectCampaign: (id, payload) => api.post(`/admin/campaigns/${id}/reject`, payload),

  // Phase 3: Payouts (Future)
  getEscrowSummary: () => api.get('/admin/escrow/summary'),
  getPayouts: (params) => api.get('/admin/payouts', { params }),
  releasePayout: (id, payload) => api.post(`/admin/payouts/${id}/release`, payload),

  // Phase 4: User Controls (Future)
  getUsers: (params) => api.get('/admin/users', { params }),
  unlockUser: (id) => api.post(`/admin/users/${id}/unlock`),
  updateUserStatus: (id, payload) => api.post(`/admin/users/${id}/status`, payload)
};
```

### 3.3 Dashboard KPI Card Rendering Example
```jsx
export function EscrowKpiCard({ escrowData }) {
  const currentBalance = (escrowData?.currentEscrowBalance || 0) / 100;
  const totalRaised = (escrowData?.totalRaised || 0) / 100;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Active Escrow Vault
        </span>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800">
          RBI Compliant
        </span>
      </div>
      <p className="text-2xl font-black text-slate-900">
        ₹{currentBalance.toLocaleString('en-IN')}
      </p>
      <p className="text-xs text-slate-500 mt-1">
        Total Inflow: ₹{totalRaised.toLocaleString('en-IN')}
      </p>
    </div>
  );
}
```

---

# 4. Mobile Team (Flutter / React Native) Integration Guide

### 4.1 Token Storage & Security
- **Flutter:** Use `flutter_secure_storage`.
- **React Native:** Use `react-native-keychain` or `expo-secure-store`.
- Never store admin bearer tokens in plain `AsyncStorage` or `SharedPreferences`.

### 4.2 Flutter Data Model & API Service
```dart
class AdminOverviewStats {
  final int pendingReviews;
  final int activeLive;
  final double currentEscrowRupees;
  final int totalDonors;

  AdminOverviewStats({
    required this.pendingReviews,
    required this.activeLive,
    required this.currentEscrowRupees,
    required this.totalDonors,
  });

  factory AdminOverviewStats.fromJson(Map<String, dynamic> json) {
    final campaigns = json['campaigns'] ?? {};
    final escrow = json['escrow'] ?? {};
    final users = json['users'] ?? {};

    return AdminOverviewStats(
      pendingReviews: campaigns['pendingReviews'] ?? 0,
      activeLive: campaigns['activeLive'] ?? 0,
      // Convert integer paise to Rupees
      currentEscrowRupees: ((escrow['currentEscrowBalance'] ?? 0) as num) / 100.0,
      totalDonors: users['totalDonors'] ?? 0,
    );
  }
}
```

---

# 5. Future Admin Phases Guide (Ready-to-Build Client Specs)

Frontend and mobile teams can prepare their views, screens, and state managers immediately using the specifications below.

---

### Phase 2: Medical Campaign Review & Verification Queue

#### 1. List Pending Submissions
- **Endpoint:** `GET /api/v1/admin/campaigns?status=awaiting_platform&page=1&limit=15`
- **UI Screen:** Campaign Review Queue Table.
- **Client Rendering:** Patient name, disease diagnosis, hospital, amount requested, submission age (`X hours ago`), and quick **"Inspect Case"** button.

#### 2. Deep Inspection & Document Verification
- **Endpoint:** `GET /api/v1/admin/campaigns/:id`
- **UI Screen:** Dual-pane review screen:
  - Left pane: Patient medical summary, IPD estimate amount, treating physician registration.
  - Right pane: In-browser PDF/Image viewer for uploaded diagnostic sheets and doctor prescriptions.
  - Anti-Fraud Badge: Shows green check if SHA-256 document hash is unique.

#### 3. Approve Campaign (Go Live)
- **Endpoint:** `POST /api/v1/admin/campaigns/:id/approve`
- **Request Body:**
  ```json
  {
    "verificationNotes": "Hospital IPD estimate confirmed with desk. Bed #12 validated.",
    "category": "Emergency ICU & Trauma"
  }
  ```
- **Result:** Campaign status becomes `live`. Appears on the public website within seconds.

#### 4. Reject / Request Missing Papers
- **Endpoint:** `POST /api/v1/admin/campaigns/:id/reject`
- **Request Body:**
  ```json
  {
    "action": "needs_fix",
    "reason": "Doctor registration number missing on letterhead. Please re-upload verified page."
  }
  ```
- **Result:** Sets campaign status to `needs_fix`. Unlocks patient mobile wizard to upload corrected pages.

---

### Phase 3: Direct Hospital Escrow Disbursement Engine

#### 1. Global Escrow Summary
- **Endpoint:** `GET /api/v1/admin/escrow/summary`
- **UI Screen:** Escrow Pool Health Bar (Total Escrow Vault Balance vs Committed Surgeries vs Disbursed).

#### 2. Request Payout against Hospital Invoice
- **Endpoint:** `POST /api/v1/admin/payouts/request`
- **Request Body:**
  ```json
  {
    "campaignId": "6745e8a10c9e7829a1b2c3d4",
    "disbursementAmount": 100000,
    "hospitalInvoiceNumber": "INV-2026-8921",
    "hospitalInvoiceFileUrl": "/uploads/inv_8921.pdf"
  }
  ```

#### 3. Release & Confirm Bank Wire
- **Endpoint:** `POST /api/v1/admin/payouts/:id/release`
- **Request Body:**
  ```json
  {
    "bankUtrReference": "HDFC0001234N261128123456",
    "disbursementDate": "2026-11-28"
  }
  ```
- **Result:** Payout status becomes `processed`. Campaign ledger reflects disbursed amount.

---

### Phase 4: User & Security Controls (Lockout Resolution)

#### 1. Search Users
- **Endpoint:** `GET /api/v1/admin/users?query=sardar&role=donor&page=1`
- **UI Screen:** User table showing Name, Email, Role, Status (`active` / `blocked`), and Lock Status.

#### 2. Unlock Account
- **Endpoint:** `POST /api/v1/admin/users/:id/unlock`
- **Request Body:** None
- **Result:** Clears `lockUntil: null` and resets `failedLoginAttempts: 0`. Donor/patient can sign in immediately without waiting for the 15-minute lock timer.

---

### Summary Checklist for Mobile & Frontend Teams
- [x] Configure Base URL: `http://localhost:5000/api/v1` (or production API domain).
- [x] Implement Bearer token injection in HTTP request interceptor.
- [x] Convert all financial values from integer paise to Rupees (`/ 100`).
- [x] Connect `useAdminStats` to `/admin/overview-stats` for live dashboard metrics.
- [x] Prepare UI components for Phase 2 Verification Queue & Phase 3 Payouts.
