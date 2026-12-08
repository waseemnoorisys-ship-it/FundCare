# CareFund Admin Integration Guide: Phase 2 (Medical Campaign Verification Engine)

> **Document:** `/docs/admin_phase_02.md`  
> **Target Audience:** Backend, Frontend (React/Web), Mobile (React Native / Flutter)  
> **Module:** CareFund Medical Verification Queue & Campaign Management  
> **Status:** Live & Implemented (100% Tested)  

---

# 1. Overview & Architecture

Phase 2 introduces the **Medical Campaign Review & Verification Engine**. It gives medical verification officers (`campaign_checker`) and administrators (`super_admin`) complete control over the patient intake pipeline.

### Core Database Collections Involved:
- **`campaigns`**: Updated with status transitions (`awaiting_platform` ➔ `live` / `needs_fix`), `isFeatured`, unique slug generation, and audit trail in `statusHistory`.
- **`documents`**: Populated to inspect doctor prescriptions and hospital estimate invoices.
- **`users`**: Populated to display the patient/creator's contact details (name, phone, email).
- **`admin_audit_logs`**: Automatically records who approved/rejected which campaign with timestamp and IP address.

---

# 2. Phase 2 APIs (5 Live Endpoints)

| API # | Method | Endpoint | Allowed Roles | Description |
|:---:|:---:|---|---|---|
| **API 3** | `GET` | `/api/v1/admin/campaigns` | `super_admin`, `campaign_checker` | Paginated review queue with status/category/search filters |
| **API 4** | `GET` | `/api/v1/admin/campaigns/:id` | `super_admin`, `campaign_checker` | Deep case inspection (patient story, hospital estimate, docs) |
| **API 5** | `POST` | `/api/v1/admin/campaigns/:id/approve` | `super_admin`, `campaign_checker` | Approve campaign, transition to `live`, generate slug |
| **API 6** | `POST` | `/api/v1/admin/campaigns/:id/reject` | `super_admin`, `campaign_checker` | Reject or request missing papers (`needs_fix`) |
| **API 7** | `PATCH` | `/api/v1/admin/campaigns/:id/feature` | `super_admin`, `campaign_checker` | Toggle featured placement on landing page |

---

## Detailed Endpoint Specifications

### API 3: List Campaigns for Admin Queue
- **Route:** `GET /api/v1/admin/campaigns`
- **Query Parameters:**
  - `page` (default: 1)
  - `limit` (default: 15)
  - `status` (e.g. `awaiting_platform`, `awaiting_hospital`, `live`, `needs_fix`, or `pending` for all reviewables)
  - `category` (e.g. `Cancer Care`, `Heart Surgery`)
  - `search` (searches across beneficiary name, hospital name, disease, title)
- **Response (`200 OK`):**
  ```json
  {
    "code": "SUCCESS",
    "data": {
      "campaigns": [
        {
          "_id": "6b09927b3c66046d1212d7a9",
          "beneficiaryName": "sajid",
          "hospitalName": "atlas Hospital",
          "diagnosis": "kidney stone",
          "targetAmount": 300000,
          "raisedAmount": 100000,
          "status": "awaiting_platform",
          "isFeatured": false,
          "creatorUserId": {
            "_id": "...",
            "name": "Sardar",
            "phone": "9788698643",
            "email": "sardar@yopmail.com"
          },
          "createdAt": "2026-11-27T14:00:00.000Z"
        }
      ],
      "total": 6,
      "page": 1,
      "totalPages": 1
    }
  }
  ```

---

### API 4: Get Detailed Campaign for Medical Review
- **Route:** `GET /api/v1/admin/campaigns/:id`
- **Response (`200 OK`):**
  Returns full patient case, populated `creatorUserId`, populated `documents` array (with original file URLs, document types, and upload timestamps), and full `statusHistory` array.

---

### API 5: Approve Campaign (Go Live)
- **Route:** `POST /api/v1/admin/campaigns/:id/approve`
- **Headers:** `Authorization: Bearer <admin_token>`, `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "verificationNotes": "Hospital estimate confirmed via Atlas Hospital billing desk. Bed #402 validated.",
    "category": "Emergency ICU & Trauma"
  }
  ```
- **Business Logic:**
  1. Sets `status = 'live'`.
  2. Generates a clean URL slug if missing (e.g. `sajid-kidney-stone-12d7a9`).
  3. Appends transition to `statusHistory` with verifier's user ID and timestamp.
  4. Writes an immutable record to `admin_audit_logs`.
- **Response (`200 OK`):**
  ```json
  {
    "code": "CAMPAIGN_APPROVED",
    "message": "Campaign verified and published live successfully.",
    "data": {
      "_id": "6b09927b3c66046d1212d7a9",
      "status": "live",
      "slug": "sajid-kidney-stone-12d7a9"
    }
  }
  ```

---

### API 6: Reject / Request Fixes
- **Route:** `POST /api/v1/admin/campaigns/:id/reject`
- **Request Body:**
  ```json
  {
    "action": "needs_fix",
    "reason": "Doctor registration number missing on letterhead. Please re-upload verified copy."
  }
  ```
  *(Allowed `action` values: `needs_fix` or `hospital_rejected`)*
- **Response (`200 OK`):**
  ```json
  {
    "code": "CAMPAIGN_REJECTED",
    "message": "Campaign status updated to needs_fix.",
    "data": {
      "_id": "6b09927b3c66046d1212d7a9",
      "status": "needs_fix",
      "issueNotes": "Doctor registration number missing on letterhead. Please re-upload verified copy."
    }
  }
  ```

---

### API 7: Toggle Featured Placement
- **Route:** `PATCH /api/v1/admin/campaigns/:id/feature`
- **Request Body:**
  ```json
  {
    "isFeatured": true
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "code": "SUCCESS",
    "message": "Campaign featured status updated to true.",
    "data": {
      "_id": "6b09927b3c66046d1212d7a9",
      "isFeatured": true
    }
  }
  ```

---

# 3. Frontend (Web) Integration Guide

### 3.1 Verification Queue Table
```jsx
import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';

export function CampaignReviewQueue() {
  const [campaigns, setCampaigns] = useState([]);
  const [filter, setFilter] = useState('awaiting_platform');

  const loadQueue = async () => {
    const res = await adminApi.getCampaigns({ status: filter });
    setCampaigns(res.data?.data?.campaigns || []);
  };

  useEffect(() => { loadQueue(); }, [filter]);

  const handleApprove = async (id) => {
    await adminApi.approveCampaign(id, {
      verificationNotes: 'Verified with hospital records'
    });
    loadQueue();
  };

  const handleReject = async (id, reason) => {
    await adminApi.rejectCampaign(id, { action: 'needs_fix', reason });
    loadQueue();
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <h1 className="text-xl font-black text-slate-900 mb-4">Medical Verification Queue</h1>
      {/* Table rendering campaigns with Approve / Reject buttons */}
    </div>
  );
}
```

---

# 4. Mobile Team (Flutter / React Native) Guide

### Quick Doctor Verifier Actions in App
```dart
Future<void> approveCampaign(String id, String notes) async {
  final token = await secureStorage.read(key: 'admin_token');
  final response = await http.post(
    Uri.parse('$baseUrl/admin/campaigns/$id/approve'),
    headers: {
      'Authorization': 'Bearer $token',
      'Content-Type': 'application/json',
    },
    body: jsonEncode({
      'verificationNotes': notes,
    }),
  );
  if (response.statusCode == 200) {
    // Update local state, show success toast
  }
}
```
