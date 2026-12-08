# Campaigns API Specification (`CAM-01` to `CAM-04`)

## Base URL
`/api/v1/campaigns`

---

### 1. Create or Resume Campaign Draft
- **Endpoint:** `POST /api/v1/campaigns/draft`
- **Authentication:** Bearer JWT required (`patient`)
- **Body:**
```json
{
  "beneficiaryName": "Asha Kumar",
  "beneficiaryAge": 8,
  "relationship": "child",
  "hospitalName": "City Care Hospital",
  "diagnosis": "Heart surgery",
  "treatmentStatus": "scheduled"
}
```

#### Success Response (`200 OK`):
```json
{
  "code": "DRAFT_READY",
  "data": {
    "_id": "6b06d1cfd9f04d68271a9d6d",
    "creatorUserId": "6b06d1cdd9f04d68271a9d6b",
    "beneficiaryName": "Asha Kumar",
    "beneficiaryAge": 8,
    "relationship": "child",
    "hospitalName": "City Care Hospital",
    "diagnosis": "Heart surgery",
    "status": "draft",
    "wizardStep": 1,
    "targetAmount": 0,
    "raisedAmount": 0
  }
}
```

---

### 2. Update Draft (Autosave Steps 1-4)
- **Endpoint:** `PATCH /api/v1/campaigns/:id`
- **Authentication:** Bearer JWT required (Creator only)
- **Body:**
```json
{
  "story": "Asha needs urgent heart surgery to repair a ventricular septal defect. Please help.",
  "targetAmount": 600000,
  "documents": ["6b06d1ced9f04d68271a9d6c"],
  "wizardStep": 4
}
```

---

### 3. Submit Campaign to Hospital Gate
- **Endpoint:** `POST /api/v1/campaigns/:id/submit`
- **Authentication:** Bearer JWT required
- **Body:**
```json
{
  "confirmedAccurate": true
}
```

#### Success Response (`200 OK`):
```json
{
  "code": "CAMPAIGN_SUBMITTED",
  "message": "Campaign submitted for hospital verification.",
  "data": {
    "_id": "6b06d1cfd9f04d68271a9d6d",
    "status": "awaiting_hospital",
    "slug": "asha-kumar-1a9d6d"
  }
}
```

---

### 4. Dev Activation Bridge
- **Endpoint:** `POST /api/v1/campaigns/:id/dev-activate`
- **Authentication:** Bearer JWT required
- **Action:** Moves status directly to `live` for testing donor checkouts.
