# Patient Profile & Home Tracker API Documentation

**Base URL:** `/api/v1/patients`  
**Access:** Authenticated (`Bearer <accessToken>`), Role: `patient`

---

## 1. Get Current Patient Profile

### `GET /api/v1/patients/me/profile`
- **SOW Requirement:** `PAT-01`, `PAT-S03`
- **Access:** Authenticated (Patient)
- **Headers:** `Authorization: Bearer <accessToken>`
- **Purpose:** Retrieves the current user's profile details. Returns `null` if the profile has not yet been filled out.

#### Success Response (`200 OK`)
```json
{
  "code": "SUCCESS",
  "data": {
    "_id": "6b068326b332b1a2edc2dfb2",
    "userId": "6b056aa2cfb0f359f8cf2534",
    "name": "Ahmed Khan",
    "city": "Mumbai",
    "role": "helper",
    "isGuardian": true,
    "photoDocId": null,
    "idDocId": null,
    "idStatus": "not_submitted",
    "createdAt": "2026-11-25T06:41:42.426Z",
    "updatedAt": "2026-11-25T06:41:42.426Z"
  }
}
```

---

## 2. Create or Update Patient Profile

### `PUT /api/v1/patients/me/profile`
- **SOW Requirement:** `PAT-01`, `PAT-03`, `BR-09`, `PAT-S03`
- **Access:** Authenticated (Patient)
- **Headers:** 
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
- **Purpose:** Upserts the patient or helper's personal details.

#### Request Body
```json
{
  "name": "Ahmed Khan",
  "city": "Mumbai",
  "role": "helper",
  "isGuardian": true
}
```

#### Field Rules
- `name`: String, required, minimum 2 characters, maximum 100 characters.
- `city`: String, required, minimum 2 characters, maximum 100 characters.
- `role`: String, enum: `["patient", "helper"]`, default: `"patient"`.
- `isGuardian`: Boolean, default: `false`. Required per `BR-09` if the patient is a minor under 18 years of age.

#### Success Response (`200 OK`)
```json
{
  "code": "PROFILE_UPDATED",
  "message": "Patient profile updated successfully.",
  "data": {
    "_id": "6b068326b332b1a2edc2dfb2",
    "userId": "6b056aa2cfb0f359f8cf2534",
    "name": "Ahmed Khan",
    "city": "Mumbai",
    "role": "helper",
    "isGuardian": true,
    "idStatus": "not_submitted"
  }
}
```

#### Error Responses
- `400 Bad Request` (`VALIDATION_ERROR`): Name or city missing, or name shorter than 2 characters.
- `401 Unauthorized` (`UNAUTHORIZED`): Missing or invalid Bearer token.
- `403 Forbidden` (`FORBIDDEN`): Caller role is not `patient`.

---

## 3. Patient Home State Tracker

### `GET /api/v1/patients/me/home`
- **SOW Requirement:** `PAT-05`, `PAT-S04`
- **Access:** Authenticated (Patient)
- **Headers:** `Authorization: Bearer <accessToken>`
- **Purpose:** Returns the central dynamic tracker card for the mobile/web home screen. Evaluates profile completeness and active campaign lifecycle status, delivering **exactly one next action** and a user-friendly prompt.

#### Possible States & Next Actions

| State | Prompt | `nextAction` | Condition |
|---|---|---|---|
| `no_profile` | Please complete your personal profile to start. | `complete_profile` | Profile not yet created. |
| `no_campaign` | Start a campaign to fund your medical treatment. | `create_campaign` | Profile done, no campaign started. |
| `draft` | You have an unfinished campaign draft. | `resume_draft` | Campaign draft autosaved. |
| `awaiting_hospital` | Your treating hospital is verifying your admission. | `wait` | Submitted to hospital. |
| `needs_fix` | Update requested by hospital or platform. | `edit_campaign` | Sent back with revision note. |
| `awaiting_platform` | Hospital confirmed! Platform team is reviewing. | `wait` | Hospital approved; platform check pending. |
| `live` | Your campaign is LIVE and accepting donations! | `share_campaign` | Approved and publicly fundable. |
| `paused` | Campaign donations are currently paused. | `contact_support` | Admin paused campaign. |
| `goal_reached` | Fundraising goal reached! Payouts underway. | `view_updates` | Goal met. |

#### Success Response (`200 OK`)
```json
{
  "code": "SUCCESS",
  "data": {
    "profileCompleted": true,
    "state": "no_campaign",
    "prompt": "Start a campaign to fund your medical treatment.",
    "nextAction": "create_campaign",
    "campaign": null
  }
}
```
