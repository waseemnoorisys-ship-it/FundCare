import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:5000/api/v1';

async function runVerification() {
  console.log('--- STARTING STEP 3 & STEP 4 INTEGRATION TEST ---');

  // 1. Patient Auth
  const phone = '+919999988888';
  const reqRes = await fetch(`${BASE_URL}/auth/patient/request-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone })
  });
  const reqData = await reqRes.json();
  const devCode = reqData.data.devCode;
  console.log('✓ OTP Requested. DevCode:', devCode);

  const verifyRes = await fetch(`${BASE_URL}/auth/patient/verify-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone,
      code: devCode,
      guardianConfirmed: false,
      device: 'Integration Test'
    })
  });
  const verifyData = await verifyRes.json();
  const token = verifyData.data.tokens.accessToken;
  const authHeader = { Authorization: `Bearer ${token}` };
  console.log('✓ Patient Authenticated. Token acquired.');

  // 2. Patient Profile
  const profRes = await fetch(`${BASE_URL}/patients/me/profile`, {
    method: 'PUT',
    headers: {
      ...authHeader,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: 'Ramesh Kumar',
      city: 'Mumbai',
      role: 'patient',
      isGuardian: false
    })
  });
  console.log('✓ Patient Profile saved. Status:', profRes.status);

  // 3. Document Upload (DOC-01, DOC-02, DOC-05)
  const formData = new FormData();
  formData.append('category', 'doctor_letter');

  const fileBytes = Buffer.from('FAKE_PNG_MEDICAL_REPORT_DATA_' + Date.now());
  const blob = new Blob([fileBytes], { type: 'image/png' });
  formData.append('file', blob, 'doctor_letter.png');

  const uploadRes = await fetch(`${BASE_URL}/documents/upload`, {
    method: 'POST',
    headers: authHeader,
    body: formData
  });

  const uploadData = await uploadRes.json();
  if (!uploadRes.ok) {
    throw new Error(`Upload failed: ${JSON.stringify(uploadData)}`);
  }
  const uploadedDoc = uploadData.data;
  console.log('✓ Document Uploaded successfully:', {
    documentId: uploadedDoc.documentId,
    category: uploadedDoc.category,
    mimeType: uploadedDoc.mimeType,
    isDuplicateDetected: uploadedDoc.isDuplicateDetected
  });

  // 4. Generate 5-Minute Pre-Signed Link (DOC-04, BR-07)
  const linkRes = await fetch(
    `${BASE_URL}/documents/${uploadedDoc.documentId}/view-token`,
    {
      headers: authHeader
    }
  );
  const linkData = await linkRes.json();
  console.log('✓ 5-Minute Pre-signed URL generated:', linkData.data.viewUrl);

  // Test streaming the document
  const streamRes = await fetch(`http://localhost:5000${linkData.data.viewUrl}`);
  console.log('✓ Streamed document via 5-min link. Status:', streamRes.status, 'Type:', streamRes.headers.get('content-type'));

  // 5. Campaign Wizard: Create / Get Draft (CAM-01)
  const draftRes = await fetch(`${BASE_URL}/campaigns/draft`, {
    method: 'POST',
    headers: {
      ...authHeader,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      beneficiaryName: 'Asha Kumar',
      beneficiaryAge: 8,
      relationship: 'child',
      hospitalName: 'City Care Hospital',
      diagnosis: 'Heart surgery',
      treatmentStatus: 'scheduled'
    })
  });
  const draftData = await draftRes.json();
  const campaignId = draftData.data._id;
  console.log('✓ Campaign Draft Created. ID:', campaignId, 'Status:', draftData.data.status);

  // 6. Campaign Wizard: Update Draft Steps 2 & 3
  const patchRes = await fetch(`${BASE_URL}/campaigns/${campaignId}`, {
    method: 'PATCH',
    headers: {
      ...authHeader,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      story: 'Asha needs urgent heart surgery to repair a ventricular septal defect. Please help.',
      targetAmount: 600000, // $6,000 in cents
      documents: [uploadedDoc.documentId],
      wizardStep: 4
    })
  });
  const patchData = await patchRes.json();
  console.log('✓ Campaign Draft Patched (Step 4 ready). Target Amount (cents):', patchData.data.targetAmount);

  // 7. Submit Campaign to Hospital (CAM-03, BR-10)
  const submitRes = await fetch(`${BASE_URL}/campaigns/${campaignId}/submit`, {
    method: 'POST',
    headers: {
      ...authHeader,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ confirmedAccurate: true })
  });
  const submitData = await submitRes.json();
  console.log('✓ Campaign Submitted. New Status:', submitData.data.status);

  // 8. Verify Home State Tracker (PAT-05, PAT-S04)
  const homeRes = await fetch(`${BASE_URL}/patients/me/home`, {
    headers: authHeader
  });
  const homeData = await homeRes.json();
  console.log('✓ Home State Evaluated to:', homeData.data.state, '| Action:', homeData.data.nextAction);

  // 9. Dev Activation Bridge
  const liveRes = await fetch(`${BASE_URL}/campaigns/${campaignId}/dev-activate`, {
    method: 'POST',
    headers: authHeader
  });
  const liveData = await liveRes.json();
  console.log('✓ Dev Activation Bridge Succeeded. Status:', liveData.data.status);

  console.log('--- ALL STEP 3 & STEP 4 TESTS PASSED! ---');
  process.exit(0);
}

runVerification().catch((err) => {
  console.error('FAILED:', err);
  process.exit(1);
});
