# CareFund Admin Integration Guide: Phase 3 (Direct Hospital Escrow & Payout Engine)

> **Document:** `/docs/admin_phase_03.md`  
> **Target Audience:** Backend, Frontend (React/Web), Mobile (React Native / Flutter)  
> **Module:** CareFund Escrow Settlement & Hospital Disbursements  
> **Status:** Live & Implemented (100% Tested)  

---

# 1. Overview & Architectural Principles

Phase 3 implements the **Direct Hospital Escrow Disbursement Engine**—the core pillar of CareFund's integrity and anti-fraud guarantee.

### Core Business Rules Enforced:
1. **The 100% Direct Hospital Escrow Doctrine (PAY-01, BR-03):** Under no circumstances can funds be wired to personal bank accounts. Payouts can only be released to verified corporate bank accounts of hospitals.
2. **Escrow Over-Limit Guard (BR-27):**
   $$\text{Disbursement Amount} \le \text{Campaign Raised Amount} - \text{Already Disbursed Amount}$$
   Attempting to request more than the net raised funds in escrow immediately returns `400 INSUFFICIENT_ESCROW_BALANCE`.
3. **Atomic Ledger Reconciliation:** When a bank wire is confirmed via NEFT/RTGS UTR reference, the campaign's `disbursedAmount` and `hospitalPaidAmount` are atomically incremented.

---

# 2. Phase 3 APIs (4 Live Endpoints)

| API # | Method | Endpoint | Allowed Roles | Description |
|:---:|:---:|---|---|---|
| **API 8** | `GET` | `/api/v1/admin/escrow/summary` | `super_admin`, `finance` | Overall escrow vault health, total raised, pending & processed payouts |
| **API 9** | `GET` | `/api/v1/admin/payouts` | `super_admin`, `finance` | Paginated list of hospital payout requests with status filters |
| **API 10** | `POST` | `/api/v1/admin/payouts/request` | `super_admin`, `finance` | Create disbursement request against verified hospital billing |
| **API 11** | `POST` | `/api/v1/admin/payouts/:id/release` | `super_admin`, `finance` | Confirm bank wire transfer with NEFT/RTGS UTR reference |

---

## Detailed Endpoint Specifications

### API 8: Platform Escrow Pool Summary
- **Route:** `GET /api/v1/admin/escrow/summary`
- **Headers:** `Authorization: Bearer <admin_token>`
- **Response (`200 OK`):**
  ```json
  {
    "code": "SUCCESS",
    "message": "Escrow summary retrieved successfully",
    "data": {
      "vault": {
        "totalRaisedPaise": 5420000,
        "totalDisbursedPaise": 25000,
        "currentBalancePaise": 5395000,
        "currency": "INR"
      },
      "pendingDisbursements": {
        "count": 0,
        "totalAmountPaise": 0
      },
      "completedDisbursements": {
        "count": 1,
        "totalAmountPaise": 25000
      }
    }
  }
  ```

---

### API 9: List Hospital Payout Requests
- **Route:** `GET /api/v1/admin/payouts`
- **Query Parameters:**
  - `status` (optional: `requested`, `approved`, `processed`, `rejected`)
  - `campaignId` (optional: 24-character hex ID)
  - `page` (default: 1)
  - `limit` (default: 15)
- **Response (`200 OK`):**
  ```json
  {
    "code": "SUCCESS",
    "data": {
      "payouts": [
        {
          "_id": "6b0aa7bd792f261d3ff763d3",
          "campaignId": {
            "_id": "6b09927b3c66046d1212d7a9",
            "beneficiaryName": "Baby Aarav",
            "hospitalName": "Atlas Hospital",
            "targetAmount": 1000000,
            "raisedAmount": 520000,
            "disbursedAmount": 25000
          },
          "hospitalName": "Atlas Hospital",
          "hospitalBankAccount": {
            "accountNumberMasked": "XXXX-9842",
            "ifscCode": "HDFC0001234",
            "bankName": "HDFC Bank Corporate"
          },
          "amount": 25000,
          "hospitalInvoiceNumber": "INV-2026-TEST-001",
          "status": "processed",
          "bankUtrReference": "HDFC0001234N261128888888",
          "disbursedAt": "2026-11-28T10:06:53.000Z"
        }
      ],
      "total": 1,
      "page": 1,
      "totalPages": 1
    }
  }
  ```

---

### API 10: Request Hospital Payout
- **Route:** `POST /api/v1/admin/payouts/request`
- **Headers:** `Authorization: Bearer <admin_token>`, `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "campaignId": "6b09927b3c66046d1212d7a9",
    "amount": 25000,
    "hospitalName": "Atlas Hospital",
    "hospitalInvoiceNumber": "INV-2026-TEST-001",
    "hospitalInvoiceFileUrl": "/uploads/invoices/test_invoice.pdf",
    "hospitalBankAccount": {
      "accountNumberMasked": "XXXX-9842",
      "ifscCode": "HDFC0001234",
      "bankName": "HDFC Bank Corporate"
    }
  }
  ```
- **Response (`201 Created`):**
  ```json
  {
    "code": "PAYOUT_REQUESTED",
    "message": "Hospital payout requested successfully.",
    "data": {
      "_id": "6b0aa7bd792f261d3ff763d3",
      "status": "requested",
      "amount": 25000
    }
  }
  ```

---

### API 11: Release Bank Wire Settlement (With UTR)
- **Route:** `POST /api/v1/admin/payouts/:id/release`
- **Headers:** `Authorization: Bearer <admin_token>`, `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "bankUtrReference": "HDFC0001234N261128888888",
    "disbursementDate": "2026-11-28"
  }
  ```
- **Business Logic:**
  1. Validates payout is not already `processed`.
  2. Sets `payout.status = 'processed'`.
  3. Attaches `bankUtrReference` and timestamp.
  4. Atomically increments `campaign.disbursedAmount`.
  5. Writes immutable audit record to `admin_audit_logs`.
- **Response (`200 OK`):**
  ```json
  {
    "code": "PAYOUT_PROCESSED",
    "message": "Direct hospital wire transfer confirmed and settled.",
    "data": {
      "payout": {
        "_id": "6b0aa7bd792f261d3ff763d3",
        "status": "processed",
        "bankUtrReference": "HDFC0001234N261128888888"
      },
      "campaign": {
        "_id": "6b09927b3c66046d1212d7a9",
        "disbursedAmount": 25000
      }
    }
  }
  ```

---

# 3. Frontend (Web) Integration Guide

### Payout Management Screen Example
```jsx
import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';

export function HospitalPayoutsScreen() {
  const [payouts, setPayouts] = useState([]);
  const [utrInput, setUtrInput] = useState('');
  const [selectedPayout, setSelectedPayout] = useState(null);

  const loadPayouts = async () => {
    const res = await adminApi.getPayouts();
    setPayouts(res.data?.data?.payouts || []);
  };

  useEffect(() => { loadPayouts(); }, []);

  const handleConfirmWire = async (payoutId) => {
    await adminApi.releasePayout(payoutId, {
      bankUtrReference: utrInput,
      disbursementDate: new Date().toISOString()
    });
    setSelectedPayout(null);
    setUtrInput('');
    loadPayouts();
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <h1 className="text-xl font-black text-slate-900 mb-6">Direct Hospital Disbursements</h1>
      {/* Table listing requested payouts with 'Confirm Bank Wire (UTR)' modal */}
    </div>
  );
}
```

---

# 4. Mobile Team (Flutter / React Native) Guide

```dart
Future<void> releaseHospitalPayout(String payoutId, String utr) async {
  final token = await secureStorage.read(key: 'admin_token');
  final response = await http.post(
    Uri.parse('$baseUrl/admin/payouts/$payoutId/release'),
    headers: {
      'Authorization': 'Bearer $token',
      'Content-Type': 'application/json',
    },
    body: jsonEncode({
      'bankUtrReference': utr,
      'disbursementDate': DateTime.now().toIso8601String(),
    }),
  );

  if (response.statusCode == 200) {
    // Show green toast: 'Wire transfer confirmed to hospital'
  }
}
```
