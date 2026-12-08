# Authentication & Authorization API Documentation

**Base URL:** `/api/v1/auth`  
**Standard Response Structure:**
```json
{
  "code": "STATUS_OR_ACTION_CODE",
  "message": "Human readable summary",
  "data": {}
}
```
**Standard Error Structure:**
```json
{
  "code": "ERROR_CODE",
  "message": "Human readable error description",
  "details": []
}
```

---

## 1. Patient: Request 4-Digit SMS OTP

### `POST /api/v1/auth/patient/request-code`
- **SOW Requirement:** `AUTH-01`, `AUTH-12`
- **Access:** Public
- **Headers:** `Content-Type: application/json`
- **Purpose:** Generates a 4-digit verification code sent via SMS to the patient/helper's phone number. Code expires in 5 minutes with a maximum of 5 attempts.

#### Request Body
```json
{
  "phone": "+19876543210"
}
```

#### Success Response (`200 OK`)
```json
{
  "code": "OTP_SENT",
  "message": "Verification code sent successfully via SMS.",
  "data": {
    "expiresIn": 300,
    "devCode": "7415"
  }
}
```
*(Note: `devCode` is exposed only in development/test mode for automated testing and ease of use).*

#### Error Responses
- `400 Bad Request` (`VALIDATION_ERROR`): Invalid phone number format (must follow E.164, e.g. `+1234567890`).

---

## 2. Patient: Verify OTP & Sign-in / Register

### `POST /api/v1/auth/patient/verify-code`
- **SOW Requirement:** `AUTH-01`, `AUTH-05`, `AUTH-10`
- **Access:** Public
- **Headers:** `Content-Type: application/json`
- **Purpose:** Verifies the 4-digit code. If the phone is new, creates a new `patient` user; if existing, logs them in. Records consent in the immutable `consents` collection and issues JWT tokens.

#### Request Body
```json
{
  "phone": "+19876543210",
  "code": "7415",
  "guardianConfirmed": false,
  "termsVersion": "1.0",
  "privacyVersion": "1.0",
  "device": "Android Mobile App"
}
```

#### Success Response (`200 OK` or `201 Created`)
```json
{
  "code": "AUTHENTICATED",
  "message": "Login successful.",
  "data": {
    "isNewUser": true,
    "user": {
      "id": "6b056aa2cfb0f359f8cf2534",
      "phone": "+19876543210",
      "role": "patient",
      "status": "active"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "6f2c149a1ca8fa6d234847a960545ebdc51e17a6...",
      "expiresIn": "15m"
    }
  }
}
```

#### Error Responses
- `400 Bad Request` (`INVALID_OTP`): Code does not match (shows remaining attempts).
- `400 Bad Request` (`OTP_EXPIRED`): Code expired past 5 minutes.
- `429 Too Many Requests` (`MAX_ATTEMPTS_EXCEEDED`): Failed 5 times; code is invalidated.

---

## 3. Donor: Self Sign-up

### `POST /api/v1/auth/donor/signup`
- **Access:** Public
- **Headers:** `Content-Type: application/json`
- **Purpose:** Creates an individual donor account with email and password.

#### Request Body
```json
{
  "name": "Jane Donor",
  "email": "jane@example.com",
  "password": "SecurePassword123!",
  "phone": "+15551234567"
}
```

#### Success Response (`201 Created`)
```json
{
  "code": "DONOR_CREATED",
  "message": "Donor account created successfully.",
  "data": {
    "user": {
      "id": "6b056d...",
      "name": "Jane Donor",
      "email": "jane@example.com",
      "role": "donor"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "a7b3d2...",
      "expiresIn": "15m"
    }
  }
}
```

#### Error Responses
- `409 Conflict` (`EMAIL_EXISTS`): An account with this email already exists.
- `400 Bad Request` (`VALIDATION_ERROR`): Password shorter than 10 characters (`AUTH-02`).

---

## 4. Web Users: Login (Hospital, Donor, Admin)

### `POST /api/v1/auth/login`
- **SOW Requirement:** `AUTH-02`, `AUTH-03`
- **Access:** Public
- **Headers:** `Content-Type: application/json`
- **Purpose:** Authenticates web users. Account locks for 15 minutes after 5 consecutive failed password attempts. For platform admins (`super_admin`, `campaign_checker`, `finance`), it triggers a 2-step verification challenge.

#### Request Body
```json
{
  "email": "hospital@cityhospital.org",
  "password": "HospitalPassword123!"
}
```

#### Success Response - Standard User (`200 OK`)
```json
{
  "code": "AUTHENTICATED",
  "message": "Login successful.",
  "data": {
    "requires2FA": false,
    "user": {
      "id": "6b056d...",
      "email": "hospital@cityhospital.org",
      "role": "hospital",
      "hospitalId": "6b056c..."
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "a7b3d2...",
      "expiresIn": "15m"
    }
  }
}
```

#### Success Response - Admin requiring 2FA (`200 OK`)
```json
{
  "code": "2FA_REQUIRED",
  "message": "A 6-digit verification code has been dispatched to your email.",
  "data": {
    "requires2FA": true,
    "tempToken": "e7b0fa31b2...",
    "devCode": "123456"
  }
}
```

#### Error Responses
- `401 Unauthorized` (`INVALID_CREDENTIALS`): Wrong email or password.
- `423 Locked` (`ACCOUNT_LOCKED`): Account locked after 5 failed tries.
- `403 Forbidden` (`ACCOUNT_BLOCKED`): Account is suspended (`BR-24`).

---

## 5. Admin: Verify 2FA Code

### `POST /api/v1/auth/admin/verify-code`
- **SOW Requirement:** `AUTH-03`
- **Access:** Public
- **Headers:** `Content-Type: application/json`

#### Request Body
```json
{
  "tempToken": "e7b0fa31b2...",
  "code": "123456"
}
```

#### Success Response (`200 OK`)
```json
{
  "code": "AUTHENTICATED",
  "message": "Admin 2FA verification successful.",
  "data": {
    "user": {
      "id": "6b056e...",
      "email": "admin@crowdfundcare.org",
      "role": "super_admin"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "b9c4f1...",
      "expiresIn": "15m"
    }
  }
}
```

---

## 6. Refresh Session (Token Rotation)

### `POST /api/v1/auth/refresh`
- **SOW Requirement:** `AUTH-05`
- **Access:** Public
- **Headers:** `Content-Type: application/json`
- **Purpose:** Rotates the refresh token (revokes the old one, issues a new access token and new refresh token).

#### Request Body
```json
{
  "refreshToken": "6f2c149a1ca8fa6d234847a960545ebdc51e17a6..."
}
```

#### Success Response (`200 OK`)
```json
{
  "code": "TOKEN_REFRESHED",
  "message": "Session refreshed successfully.",
  "data": {
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "7c3d28b1...",
      "expiresIn": "15m"
    }
  }
}
```

---

## 7. Logout (Revocation)

### `POST /api/v1/auth/logout`
- **SOW Requirement:** `AUTH-05`
- **Access:** Authenticated (Optional Bearer token, body `refreshToken`)
- **Headers:** `Content-Type: application/json`

#### Request Body
```json
{
  "refreshToken": "7c3d28b1..."
}
```

#### Success Response (`200 OK`)
```json
{
  "code": "LOGGED_OUT",
  "message": "Logged out successfully."
}
```

---

## 8. Get Current Authenticated Profile

### `GET /api/v1/auth/me`
- **Access:** Authenticated (`Bearer <accessToken>`)
- **Headers:** `Authorization: Bearer <accessToken>`

#### Success Response (`200 OK`)
```json
{
  "code": "SUCCESS",
  "data": {
    "id": "6b056aa2cfb0f359f8cf2534",
    "name": "Priya Sharma",
    "role": "patient",
    "phone": "+19876543210",
    "status": "active",
    "hospitalId": null,
    "language": "en"
  }
}
```

---

## 9. Forgot Password (OTP Request)

### `POST /api/v1/auth/forgot-password`
- **Access:** Public
- **Headers:** `Content-Type: application/json`
- **Purpose:** Dispatches a 6-digit OTP code to the user's email address with a 10-minute validity.

#### Request Body
```json
{
  "email": "donor@example.com"
}
```

#### Success Response (`200 OK`)
```json
{
  "code": "OTP_SENT",
  "message": "If an account exists with this email, a 6-digit verification code has been dispatched.",
  "data": {
    "devCode": "808871"
  }
}
```

---

## 10. Reset Password (OTP Verification)

### `POST /api/v1/auth/reset-password`
- **Access:** Public
- **Headers:** `Content-Type: application/json`
- **Purpose:** Verifies the 6-digit code, updates the password hash, and revokes all active refresh tokens for security.

#### Request Body
```json
{
  "email": "donor@example.com",
  "code": "808871",
  "newPassword": "NewSecretPassword2@"
}
```

#### Success Response (`200 OK`)
```json
{
  "code": "PASSWORD_RESET_SUCCESS",
  "message": "Password has been reset successfully. Please log in with your new password."
}
```

