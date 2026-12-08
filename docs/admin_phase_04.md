# CareFund Admin Integration Guide: Phase 4 (User & Security Controls)

> **Document:** `/docs/admin_phase_04.md`  
> **Target Audience:** Backend, Frontend (React/Web), Mobile (React Native / Flutter)  
> **Module:** CareFund User Security, Account Unlocking & Staff Access Controls  
> **Status:** Live & Implemented (100% Tested)  

---

# 1. Overview & Security Rules

Phase 4 implements **User Management, Account Unlocking & Staff Security Controls**. It gives administrators (`super_admin`) complete control over platform users (donors, patients, hospital admins, verifiers) and security incidents.

### Core Security Rules Enforced:
1. **Account Lockout Resolution:** When a user enters the wrong password 5 consecutive times, their account is locked for 15 minutes (`lockUntil > Date.now()`). The `unlockUser` API clears this lock instantly without forcing the user to wait.
2. **Self-Block Prevention Guard:** An administrator cannot block their own account (`400 SELF_BLOCK_PROHIBITED`).
3. **Immutable Security Audit Trail:** Every unlock, block, and role promotion is permanently recorded in `admin_audit_logs`.

---

# 2. Phase 4 APIs (3 Live Endpoints)

| API # | Method | Endpoint | Allowed Roles | Description |
|:---:|:---:|---|---|---|
| **API 12** | `GET` | `/api/v1/admin/users` | `super_admin` only | Search, filter, and paginate platform users with lockout status |
| **API 13** | `POST` | `/api/v1/admin/users/:id/unlock` | `super_admin` only | Clear account lockouts & reset failed login attempts to 0 |
| **API 14** | `POST` | `/api/v1/admin/users/:id/status` | `super_admin` only | Block or activate user accounts, promote/demote staff roles |

---

## Detailed Endpoint Specifications

### API 12: List & Search Platform Users
- **Route:** `GET /api/v1/admin/users`
- **Query Parameters:**
  - `page` (default: 1)
  - `limit` (default: 15)
  - `role` (`patient`, `donor`, `hospital`, `campaign_checker`, `finance`, `super_admin`)
  - `status` (`active`, `blocked`, `pending_approval`)
  - `search` (searches across user name, email, or phone)
  - `isLocked` (boolean `true` or `false`)
- **Response (`200 OK`):**
  ```json
  {
    "code": "SUCCESS",
    "data": {
      "users": [
        {
          "_id": "6b095968584d5b76735f8d1b",
          "name": "Aarav Patient",
          "email": "arav@yopmail.com",
          "phone": "9876543210",
          "role": "patient",
          "status": "active",
          "failedLoginAttempts": 0,
          "lockUntil": null,
          "isLocked": false,
          "createdAt": "2026-11-27T10:00:00.000Z"
        }
      ],
      "total": 8,
      "page": 1,
      "totalPages": 1
    }
  }
  ```

---

### API 13: Unlock Account (Clear Lockout)
- **Route:** `POST /api/v1/admin/users/:id/unlock`
- **Headers:** `Authorization: Bearer <super_admin_token>`, `Content-Type: application/json`
- **Request Body:** None
- **Business Logic:**
  1. Finds target user.
  2. Sets `failedLoginAttempts = 0` and `lockUntil = null`.
  3. Writes `USER_UNLOCKED` entry to `admin_audit_logs`.
- **Response (`200 OK`):**
  ```json
  {
    "code": "USER_UNLOCKED",
    "message": "User account lockout cleared successfully.",
    "data": {
      "_id": "6b095968584d5b76735f8d1b",
      "email": "arav@yopmail.com",
      "failedLoginAttempts": 0,
      "lockUntil": null,
      "isLocked": false
    }
  }
  ```

---

### API 14: Update User Status or Role
- **Route:** `POST /api/v1/admin/users/:id/status`
- **Headers:** `Authorization: Bearer <super_admin_token>`, `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "status": "blocked",
    "reason": "Suspected fraudulent medical documents submitted"
  }
  ```
  *(Or to change role: `{ "role": "campaign_checker", "reason": "Promoted to medical verification officer" }`)*
- **Response (`200 OK`):**
  ```json
  {
    "code": "USER_UPDATED",
    "message": "User status or role updated successfully.",
    "data": {
      "_id": "6b095968584d5b76735f8d1b",
      "status": "blocked",
      "role": "patient"
    }
  }
  ```

---

# 3. Frontend (Web) Integration Guide

### User Management Screen Example
```jsx
import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';

export function UserManagementScreen() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  const loadUsers = async () => {
    const res = await adminApi.getUsers({ search });
    setUsers(res.data?.data?.users || []);
  };

  useEffect(() => { loadUsers(); }, [search]);

  const handleUnlock = async (userId) => {
    await adminApi.unlockUser(userId);
    alert('User account unlocked!');
    loadUsers();
  };

  const handleToggleBlock = async (userId, currentStatus) => {
    const nextStatus = currentStatus === 'blocked' ? 'active' : 'blocked';
    await adminApi.updateUserStatus(userId, { status: nextStatus, reason: 'Admin toggle' });
    loadUsers();
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <h1 className="text-xl font-black text-slate-900 mb-6">User & Access Management</h1>
      {/* Table listing users with 'Unlock' button if user.isLocked is true */}
    </div>
  );
}
```

---

# 4. Mobile Team (Flutter / React Native) Guide

```dart
Future<void> unlockUser(String userId) async {
  final token = await secureStorage.read(key: 'admin_token');
  final response = await http.post(
    Uri.parse('$baseUrl/admin/users/$userId/unlock'),
    headers: {
      'Authorization': 'Bearer $token',
      'Content-Type': 'application/json',
    },
  );

  if (response.statusCode == 200) {
    // Show green notification: 'Account lockout cleared'
  }
}
```
