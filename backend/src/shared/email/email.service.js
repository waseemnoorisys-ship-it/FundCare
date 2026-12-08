import nodemailer from 'nodemailer';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';

class EmailService {
  constructor() {
    this.transporter = null;
    this.initTransporter();
  }

  initTransporter() {
    if (env.EMAIL_USER && env.EMAIL_PASS) {
      this.transporter = nodemailer.createTransport({
        host: env.EMAIL_HOST || 'smtp.gmail.com',
        port: Number(env.EMAIL_PORT) || 587,
        secure: Number(env.EMAIL_PORT) === 465, // true for 465, false for 587
        auth: {
          user: env.EMAIL_USER,
          pass: env.EMAIL_PASS
        },
        tls: {
          rejectUnauthorized: false
        }
      });

      logger.info(`[EMAIL SERVICE] Initialized SMTP transporter for: ${env.EMAIL_USER}`);
    } else {
      logger.warn('[EMAIL SERVICE] Missing EMAIL_USER or EMAIL_PASS. Outgoing emails will be simulated.');
    }
  }

  /**
   * Verify SMTP transporter connection
   */
  async verifyConnection() {
    if (!this.transporter) return false;
    try {
      await this.transporter.verify();
      logger.info('[EMAIL SERVICE] SMTP connection verified successfully.');
      return true;
    } catch (err) {
      logger.error(`[EMAIL SERVICE] SMTP connection failed: ${err.message}`);
      return false;
    }
  }

  /**
   * Send Password Reset 6-Digit OTP Email
   */
  async sendPasswordResetOtp(to, code) {
    const subject = `${code} is your CareFund password reset code`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 32px 24px; background-color: #ffffff; border: 1px solid #e2e8f0; rounded-radius: 16px;">
        <div style="display: flex; align-items: center; margin-bottom: 24px;">
          <div style="background-color: #0d6e64; width: 36px; height: 36px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; text-align: center; line-height: 36px; color: #ffffff; font-size: 20px;">
            ❤️
          </div>
          <span style="font-size: 20px; font-weight: 700; color: #0f172a; margin-left: 10px;">CareFund</span>
        </div>
        
        <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-bottom: 8px;">Reset your password</h2>
        <p style="font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 24px;">
          We received a request to reset the password for your CareFund account. Use the 6-digit verification code below to proceed:
        </p>

        <div style="background-color: #f0fdfa; border: 2px dashed #0d6e64; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
          <span style="font-family: monospace; font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #0d6e64;">
            ${code}
          </span>
          <p style="font-size: 12px; color: #0d6e64; margin-top: 8px; margin-bottom: 0;">
            This code expires in 10 minutes.
          </p>
        </div>

        <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin-bottom: 24px;">
          If you did not request this password reset, please ignore this email or change your password if you suspect unauthorized access. Never share this code with anyone.
        </p>

        <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
        <p style="font-size: 11px; color: #94a3b8; text-align: center; margin: 0;">
          © ${new Date().getFullYear()} CareFund Healthcare Crowdfunding. All rights reserved.
        </p>
      </div>
    `;

    return this.sendMail({
      to,
      subject,
      text: `Your CareFund password reset code is: ${code}. This code expires in 10 minutes.`,
      html
    });
  }

  /**
   * Send Admin / Hospital 2FA Login OTP Email
   */
  async sendAdmin2FAEmail(to, code) {
    const subject = `${code} is your CareFund Admin verification code`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 32px 24px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-bottom: 8px;">CareFund Admin Two-Factor Authentication</h2>
        <p style="font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 24px;">
          A login attempt requires 2FA verification. Enter the 6-digit code below to access the administrative portal:
        </p>

        <div style="background-color: #f8fafc; border: 2px solid #cbd5e1; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
          <span style="font-family: monospace; font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #1e293b;">
            ${code}
          </span>
          <p style="font-size: 12px; color: #64748b; margin-top: 8px; margin-bottom: 0;">
            Valid for 10 minutes · Single-use code
          </p>
        </div>
      </div>
    `;

    return this.sendMail({
      to,
      subject,
      text: `Your CareFund Admin 2FA code is: ${code}. Valid for 10 minutes.`,
      html
    });
  }

  /**
   * Send Official 80G Tax Exemption Receipt Email (PAY-01, TAX-01)
   */
  async send80GReceiptEmail({ to, donorName, receiptNo, amount, hospitalName, beneficiaryName, date, txnRef }) {
    const subject = `Official 80G Tax Exemption Receipt [${receiptNo}] - CareFund`;
    const formattedAmount = `₹${Number(amount).toLocaleString('en-IN')}`;

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; border-bottom: 2px solid #0d6e64; padding-bottom: 16px;">
          <div>
            <h1 style="font-size: 22px; font-weight: 800; color: #0d6e64; margin: 0;">CareFund</h1>
            <p style="font-size: 11px; color: #64748b; margin: 4px 0 0 0; text-transform: uppercase; letter-spacing: 1px;">Healthcare Escrow & Foundation</p>
          </div>
          <div style="text-align: right;">
            <span style="background-color: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 20px;">
              Section 80G Compliant
            </span>
          </div>
        </div>

        <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 6px;">Donation & Tax Exemption Certificate</h2>
        <p style="font-size: 13px; color: #475569; line-height: 1.5; margin-bottom: 20px;">
          Dear <strong>${donorName}</strong>, thank you for your generous medical contribution. Per healthcare regulation <strong>BR-03</strong>, 100% of your funds have been deposited directly into the treating hospital's verified escrow account.
        </p>

        <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 8px 0; color: #64748b; width: 45%;">80G Receipt Number:</td>
              <td style="padding: 8px 0; color: #0f172a; font-weight: 700; font-family: monospace;">${receiptNo}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Transaction Reference:</td>
              <td style="padding: 8px 0; color: #0f172a; font-weight: 600; font-family: monospace;">${txnRef}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Beneficiary Patient:</td>
              <td style="padding: 8px 0; color: #0f172a; font-weight: 600;">${beneficiaryName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Treating Hospital:</td>
              <td style="padding: 8px 0; color: #0f172a; font-weight: 600;">${hospitalName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Date of Contribution:</td>
              <td style="padding: 8px 0; color: #0f172a; font-weight: 600;">${date}</td>
            </tr>
            <tr style="border-top: 2px solid #e2e8f0;">
              <td style="padding: 12px 0 0 0; color: #0f172a; font-weight: 700; font-size: 14px;">Total Donated Amount:</td>
              <td style="padding: 12px 0 0 0; color: #0d6e64; font-weight: 800; font-size: 18px;">${formattedAmount}</td>
            </tr>
          </table>
        </div>

        <div style="background-color: #f0fdfa; border-left: 4px solid #0d6e64; padding: 12px 16px; border-radius: 6px; margin-bottom: 24px;">
          <p style="font-size: 12px; color: #0f766e; margin: 0; line-height: 1.5;">
            <strong>Tax Exemption Note:</strong> Donations made to CareFund qualify for deduction under Section 80G of the Income Tax Act. Please retain this email or print this receipt for your annual tax filing.
          </p>
        </div>

        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="font-size: 11px; color: #94a3b8; text-align: center; margin: 0; line-height: 1.5;">
          CareFund Healthcare Crowdfunding Platform · 100% Direct Hospital Payouts · Zero NGO Diversion<br />
          Regd Office: DLF Cyber City, Tower B, Sector 24, Gurugram, India
        </p>
      </div>
    `;

    return this.sendMail({
      to,
      subject,
      text: `CareFund Official 80G Tax Receipt: ${receiptNo}. Donated ${formattedAmount} for ${beneficiaryName} at ${hospitalName}. Txn Ref: ${txnRef}. Eligible for Section 80G deduction.`,
      html
    });
  }

  /**
   * Internal Mail Dispatcher
   */
  async sendMail({ to, subject, text, html }) {
    if (!this.transporter) {
      logger.warn(`[EMAIL SIMULATOR] (No SMTP configured) To: ${to} | Subject: ${subject}`);
      return { simulated: true, to, subject };
    }

    try {
      const info = await this.transporter.sendMail({
        from: `"CareFund" <${env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html
      });
      logger.info(`[EMAIL SENT] MessageId: ${info.messageId} to ${to}`);
      return { success: true, messageId: info.messageId };
    } catch (err) {
      logger.error(`[EMAIL ERROR] Failed to send email to ${to}: ${err.message}`);
      // Don't throw fatal error to preserve API response, but log error
      return { success: false, error: err.message };
    }
  }
}

export const emailService = new EmailService();
