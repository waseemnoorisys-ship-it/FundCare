import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { AppError } from '../../shared/errors/AppError.js';
import { ROLES, ADMIN_ROLES } from '../../shared/permissions/roles.js';
import { emailService } from '../../shared/email/email.service.js';
import {
  User,
  OtpVerification,
  Admin2FA,
  RefreshToken,
  Consent,
  PasswordResetOtp
} from './auth.model.js';

export class AuthService {
  /**
   * Generates Access and Refresh JWT Tokens (AUTH-05)
   */
  static generateTokens(user, isPatient = false) {
    const payload = {
      id: user._id,
      role: user.role,
      hospitalId: user.hospitalId || null
    };

    const accessToken = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN // 15 minutes
    });

    const refreshTokenRaw = crypto.randomBytes(40).toString('hex');
    const expiresAt = new Date(
      Date.now() + (isPatient ? 30 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000)
    );

    return {
      accessToken,
      refreshToken: refreshTokenRaw,
      expiresAt
    };
  }

  /**
   * Patient: Request 4-Digit SMS OTP (AUTH-01)
   */
  static async requestPatientCode(phone) {
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await OtpVerification.deleteMany({ phone });
    await OtpVerification.create({
      phone,
      code,
      attempts: 0,
      expiresAt
    });

    logger.info(`[SMS SIMULATOR] OTP for patient ${phone}: ${code} (Valid for 5 mins)`);

    return {
      message: 'Verification code sent successfully via SMS.',
      expiresIn: 300,
      devCode: env.NODE_ENV !== 'production' ? code : undefined
    };
  }

  /**
   * Patient: Verify OTP and Sign-in / Register (AUTH-01, AUTH-10)
   */
  static async verifyPatientCode(phone, code, consentData = {}) {
    const record = await OtpVerification.findOne({ phone });

    if (!record) {
      throw new AppError('OTP expired or not found. Please request a new code.', 400, 'OTP_EXPIRED');
    }

    if (new Date() > record.expiresAt) {
      await OtpVerification.deleteOne({ _id: record._id });
      throw new AppError('OTP expired. Please request a new code.', 400, 'OTP_EXPIRED');
    }

    if (record.attempts >= 5) {
      await OtpVerification.deleteOne({ _id: record._id });
      throw new AppError('Too many invalid attempts. Please request a new OTP.', 429, 'MAX_ATTEMPTS_EXCEEDED');
    }

    if (record.code !== code) {
      record.attempts += 1;
      await record.save();
      throw new AppError(`Invalid verification code. ${5 - record.attempts} attempts remaining.`, 400, 'INVALID_OTP');
    }

    await OtpVerification.deleteOne({ _id: record._id });

    let user = await User.findOne({ phone, role: ROLES.PATIENT });
    const isNewUser = !user;

    if (!user) {
      user = await User.create({
        phone,
        role: ROLES.PATIENT,
        status: 'active'
      });
    }

    await Consent.create({
      userId: user._id,
      termsVersion: consentData.termsVersion || '1.0',
      privacyVersion: consentData.privacyVersion || '1.0',
      healthConsent: true,
      guardianConfirmed: !!consentData.guardianConfirmed,
      device: consentData.device || 'mobile-or-web'
    });

    user.lastLoginAt = new Date();
    await user.save();

    const { accessToken, refreshToken, expiresAt } = this.generateTokens(user, true);

    await RefreshToken.create({
      userId: user._id,
      token: refreshToken,
      expiresAt
    });

    return {
      isNewUser,
      user: {
        id: user._id,
        phone: user.phone,
        role: user.role,
        status: user.status
      },
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: '15m'
      }
    };
  }

  /**
   * Web Login for Hospital, Donor, and Admin (AUTH-02, AUTH-03)
   */
  static async loginWeb(email, password) {
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      const waitMinutes = Math.ceil((user.lockUntil - new Date()) / (60 * 1000));
      throw new AppError(
        `Account locked due to multiple failed logins. Try again in ${waitMinutes} minutes.`,
        423,
        'ACCOUNT_LOCKED'
      );
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash || '');
    if (!isMatch) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        user.failedLoginAttempts = 0;
      }
      await user.save();
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    if (user.status === 'blocked') {
      throw new AppError('Account is suspended. Please contact platform support.', 403, 'ACCOUNT_BLOCKED');
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lastLoginAt = new Date();
    await user.save();

    // Check if role requires Admin 2FA (AUTH-03)
    if (ADMIN_ROLES.includes(user.role)) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const tempToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await Admin2FA.deleteMany({ userId: user._id });
      await Admin2FA.create({
        userId: user._id,
        code,
        tempToken,
        expiresAt
      });

      // Dispatch real email via Nodemailer
      await emailService.sendAdmin2FAEmail(user.email, code);

      return {
        requires2FA: true,
        tempToken,
        message: 'A 6-digit verification code has been dispatched to your email.',
        devCode: env.NODE_ENV !== 'production' ? code : undefined
      };
    }

    // Standard web user (Hospital, Donor)
    const { accessToken, refreshToken, expiresAt } = this.generateTokens(user, false);

    await RefreshToken.create({
      userId: user._id,
      token: refreshToken,
      expiresAt
    });

    return {
      requires2FA: false,
      user: {
        id: user._id,
        name: user.name || undefined,
        email: user.email,
        role: user.role,
        hospitalId: user.hospitalId || undefined
      },
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: '15m'
      }
    };
  }

  /**
   * Admin: Complete 2FA 6-digit code verification (AUTH-03)
   */
  static async verifyAdmin2FA(tempToken, code) {
    const record = await Admin2FA.findOne({ tempToken }).populate('userId');
    if (!record) {
      throw new AppError('2FA session expired. Please log in again.', 400, 'SESSION_EXPIRED');
    }

    if (new Date() > record.expiresAt) {
      await Admin2FA.deleteOne({ _id: record._id });
      throw new AppError('2FA code expired. Please log in again.', 400, 'CODE_EXPIRED');
    }

    if (record.code !== code) {
      record.attempts += 1;
      if (record.attempts >= 5) {
        await Admin2FA.deleteOne({ _id: record._id });
        throw new AppError('Too many failed 2FA attempts.', 429, 'MAX_ATTEMPTS_EXCEEDED');
      }
      await record.save();
      throw new AppError('Invalid 2FA code.', 400, 'INVALID_2FA_CODE');
    }

    const user = record.userId;
    await Admin2FA.deleteOne({ _id: record._id });

    const { accessToken, refreshToken, expiresAt } = this.generateTokens(user, false);

    await RefreshToken.create({
      userId: user._id,
      token: refreshToken,
      expiresAt
    });

    return {
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      },
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: '15m'
      }
    };
  }

  /**
   * Rotate Refresh Token (AUTH-05)
   */
  static async refreshSession(oldRefreshToken) {
    const record = await RefreshToken.findOne({ token: oldRefreshToken }).populate('userId');

    if (!record || record.revokedAt || new Date() > record.expiresAt) {
      throw new AppError('Invalid or expired refresh token. Please log in again.', 401, 'INVALID_REFRESH_TOKEN');
    }

    const user = record.userId;
    if (user.status === 'blocked') {
      throw new AppError('Account is blocked.', 403, 'ACCOUNT_BLOCKED');
    }

    record.revokedAt = new Date();
    await record.save();

    const isPatient = user.role === ROLES.PATIENT;
    const { accessToken, refreshToken, expiresAt } = this.generateTokens(user, isPatient);

    await RefreshToken.create({
      userId: user._id,
      token: refreshToken,
      expiresAt
    });

    return {
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: '15m'
      }
    };
  }

  /**
   * Revoke Refresh Token on Logout (AUTH-05)
   */
  static async logout(refreshToken) {
    if (refreshToken) {
      await RefreshToken.updateOne({ token: refreshToken }, { revokedAt: new Date() });
    }
    return { message: 'Logged out successfully.' };
  }

  /**
   * Patient Self-Registration (Email + Password)
   */
  static async registerPatient({ name, email, password, phone = '' }) {
    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim() || undefined,
      passwordHash,
      role: ROLES.PATIENT,
      status: 'active'
    });

    // Auto-initialize patient profile
    const { PatientProfile } = await import('../patients/patients.model.js');
    await PatientProfile.findOneAndUpdate(
      { userId: user._id },
      {
        $setOnInsert: {
          userId: user._id,
          name: name.trim(),
          city: 'India',
          role: 'patient',
          isGuardian: false
        }
      },
      { upsert: true, new: true }
    );

    const { accessToken, refreshToken, expiresAt } = this.generateTokens(user, true);
    await RefreshToken.create({
      userId: user._id,
      token: refreshToken,
      expiresAt
    });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: '15m'
      }
    };
  }

  /**
   * Donor Self-Registration
   */
  static async registerDonor({ name, email, password, phone }) {
    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      phone,
      passwordHash,
      role: ROLES.DONOR,
      status: 'active'
    });

    const { accessToken, refreshToken, expiresAt } = this.generateTokens(user, false);
    await RefreshToken.create({
      userId: user._id,
      token: refreshToken,
      expiresAt
    });

    return {
      user: {
        id: user._id,
        name,
        email: user.email,
        role: user.role
      },
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: '15m'
      }
    };
  }

  /**
   * Request Password Reset OTP
   */
  static async requestPasswordReset(email) {
    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      // Return generic message to prevent account enumeration
      return {
        message: 'If an account exists with this email, a 6-digit verification code has been dispatched.',
        devCode: undefined
      };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await PasswordResetOtp.deleteMany({ email: normalizedEmail });
    await PasswordResetOtp.create({
      email: normalizedEmail,
      code,
      attempts: 0,
      expiresAt
    });

    // Dispatch real email via Nodemailer
    await emailService.sendPasswordResetOtp(normalizedEmail, code);

    logger.info(`[PASSWORD RESET OTP] Email: ${normalizedEmail}, Code: ${code} (Valid for 10 mins)`);

    return {
      message: 'If an account exists with this email, a 6-digit verification code has been dispatched.',
      devCode: env.NODE_ENV !== 'production' ? code : undefined
    };
  }

  /**
   * Verify Password Reset OTP (Step 2 of industry standard flow)
   */
  static async verifyResetOtp(email, code) {
    const normalizedEmail = email.toLowerCase().trim();
    const resetRecord = await PasswordResetOtp.findOne({ email: normalizedEmail });

    if (!resetRecord) {
      throw new AppError(
        'Verification code has expired or was not requested. Please request a new code.',
        400,
        'RESET_EXPIRED'
      );
    }

    if (new Date() > resetRecord.expiresAt) {
      await PasswordResetOtp.deleteOne({ _id: resetRecord._id });
      throw new AppError(
        'Verification code has expired. Please request a new code.',
        400,
        'CODE_EXPIRED'
      );
    }

    if (resetRecord.code !== code) {
      resetRecord.attempts += 1;
      if (resetRecord.attempts >= 5) {
        await PasswordResetOtp.deleteOne({ _id: resetRecord._id });
        throw new AppError(
          'Too many incorrect code attempts. Please request a new code.',
          429,
          'MAX_ATTEMPTS_EXCEEDED'
        );
      }
      await resetRecord.save();
      throw new AppError('Invalid verification code.', 400, 'INVALID_CODE');
    }

    return {
      valid: true,
      message: 'Verification code verified successfully.'
    };
  }

  /**
   * Reset Password with OTP Verification
   */
  static async resetPassword(email, code, newPassword) {
    const normalizedEmail = email.toLowerCase().trim();
    const resetRecord = await PasswordResetOtp.findOne({ email: normalizedEmail });

    if (!resetRecord) {
      throw new AppError(
        'Password reset request not found or has expired. Please request a new code.',
        400,
        'RESET_EXPIRED'
      );
    }

    if (new Date() > resetRecord.expiresAt) {
      await PasswordResetOtp.deleteOne({ _id: resetRecord._id });
      throw new AppError(
        'Verification code has expired. Please request a new code.',
        400,
        'CODE_EXPIRED'
      );
    }

    if (resetRecord.code !== code) {
      resetRecord.attempts += 1;
      if (resetRecord.attempts >= 5) {
        await PasswordResetOtp.deleteOne({ _id: resetRecord._id });
        throw new AppError(
          'Too many incorrect code attempts. Please request a new code.',
          429,
          'MAX_ATTEMPTS_EXCEEDED'
        );
      }
      await resetRecord.save();
      throw new AppError('Invalid verification code.', 400, 'INVALID_CODE');
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      throw new AppError('User account not found.', 404, 'USER_NOT_FOUND');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    user.passwordHash = passwordHash;
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    // Revoke all existing sessions across devices for security
    await RefreshToken.updateMany({ userId: user._id }, { revokedAt: new Date() });
    await PasswordResetOtp.deleteOne({ _id: resetRecord._id });

    return {
      message: 'Password has been reset successfully. Please log in with your new password.'
    };
  }
}
