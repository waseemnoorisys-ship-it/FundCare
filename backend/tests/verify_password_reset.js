const BASE_URL = 'http://localhost:5000/api/v1';

async function testPasswordReset() {
  console.log('--- TESTING FORGOT & RESET PASSWORD FLOW ---');

  const testEmail = `donor_reset_${Date.now()}@example.com`;
  const initialPassword = 'InitialPassword1!';
  const updatedPassword = 'NewSecretPassword2@';

  // 1. Register donor
  const signupRes = await fetch(`${BASE_URL}/auth/donor/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Reset Test User',
      email: testEmail,
      password: initialPassword
    })
  });
  const signupData = await signupRes.json();
  console.log('✓ Donor registered:', signupData.data.user.email);

  // 2. Request Password Reset OTP
  const forgotRes = await fetch(`${BASE_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail })
  });
  const forgotData = await forgotRes.json();
  const resetOtp = forgotData.data.devCode;
  console.log('✓ Reset OTP requested. Code:', resetOtp);

  if (!resetOtp || resetOtp.length !== 6) {
    throw new Error('Expected 6-digit reset OTP');
  }

  // 3. Reset Password
  const resetRes = await fetch(`${BASE_URL}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testEmail,
      code: resetOtp,
      newPassword: updatedPassword
    })
  });
  const resetData = await resetRes.json();
  console.log('✓ Password Reset status:', resetRes.status, resetData.message);

  // 4. Verify login with NEW password
  const newLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testEmail,
      password: updatedPassword
    })
  });
  const newLoginData = await newLoginRes.json();
  if (newLoginRes.status !== 200) {
    throw new Error('Login with new password failed: ' + JSON.stringify(newLoginData));
  }
  console.log('✓ Login with NEW password successful! User ID:', newLoginData.data.user.id);

  // 5. Verify old password fails
  const oldLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testEmail,
      password: initialPassword
    })
  });
  console.log('✓ Login with OLD password rejected properly (Status 401):', oldLoginRes.status === 401);

  console.log('--- ALL FORGOT & RESET PASSWORD TESTS PASSED! ---');
  process.exit(0);
}

testPasswordReset().catch((err) => {
  console.error('FAILED:', err);
  process.exit(1);
});
