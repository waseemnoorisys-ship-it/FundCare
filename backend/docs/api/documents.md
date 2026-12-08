# Documents API Specification (`DOC-01` to `DOC-05`)

## Base URL
`/api/v1/documents`

---

### 1. Upload Document
- **Endpoint:** `POST /api/v1/documents/upload`
- **Authentication:** Bearer JWT required (`patient`, `guardian`, `hospital`)
- **Content-Type:** `multipart/form-data`
- **Form Fields:**
  - `file`: Binary file (PDF, PNG, JPEG, WEBP, HEIC - max 15MB)
  - `category`: String enum (`doctor_letter`, `cost_estimate`, `patient_id`, `patient_photo`, `invoice`)
  - `campaignId`: (Optional) ObjectId of associated campaign

#### Success Response (`201 Created`):
```json
{
  "code": "DOCUMENT_UPLOADED",
  "message": "Document uploaded and hashed securely.",
  "data": {
    "documentId": "6b06d1ced9f04d68271a9d6c",
    "category": "doctor_letter",
    "originalName": "doctor_letter.png",
    "fileSize": 38,
    "mimeType": "image/png",
    "isDuplicateDetected": false,
    "createdAt": "2026-11-25T12:17:18.000Z"
  }
}
```

---

### 2. Generate 5-Minute Pre-Signed View Token
- **Endpoint:** `GET /api/v1/documents/:id/view-token`
- **Authentication:** Bearer JWT required (Owner, treating hospital, or admin/checker)
- **Rules (`DOC-04`, `BR-07`):** URLs expire strictly in 300 seconds (5 minutes).

#### Success Response (`200 OK`):
```json
{
  "code": "VIEW_TOKEN_GENERATED",
  "data": {
    "documentId": "6b06d1ced9f04d68271a9d6c",
    "originalName": "doctor_letter.png",
    "mimeType": "image/png",
    "viewUrl": "/api/v1/documents/stream/NmIwNmQxY2VkOWYwNGQ2ODI3MWE5ZDZjOjE3OTU2MDkzMzkwNDc6...",
    "expiresAt": "2026-11-25T12:22:18.000Z",
    "expiresInSeconds": 300
  }
}
```

---

### 3. Stream Document File
- **Endpoint:** `GET /api/v1/documents/stream/:token`
- **Authentication:** Public (Validated via HMAC SHA-256 signature in token)
- **Response:** Raw binary file stream with `Content-Type` and `Cache-Control: private, no-store`.
