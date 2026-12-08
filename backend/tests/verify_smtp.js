import { emailService } from '../src/shared/email/email.service.js';
import { env } from '../src/config/env.js';

async function testSmtp() {
  console.log('--- TESTING SMTP CONNECTION ---');
  console.log('Host:', env.EMAIL_HOST);
  console.log('Port:', env.EMAIL_PORT);
  console.log('User:', env.EMAIL_USER);

  const isConnected = await emailService.verifyConnection();
  if (!isConnected) {
    console.error('❌ SMTP Connection failed. Check Gmail credentials or App Password.');
    process.exit(1);
  }

  console.log('✓ SMTP Connection Verified successfully with smtp.gmail.com!');

  // Test sending real email to the configured email itself
  console.log('Sending test reset OTP email to:', env.EMAIL_USER);
  const result = await emailService.sendPasswordResetOtp(env.EMAIL_USER, '889922');
  console.log('✓ Email dispatch result:', result);

  console.log('--- ALL SMTP TESTS PASSED SUCCESSFULLY! ---');
  process.exit(0);
}

testSmtp().catch((err) => {
  console.error('FAILED:', err);
  process.exit(1);
});
