import { Schema, model } from 'mongoose';
import { ALL_ROLES, ROLES } from '../../shared/permissions/roles.js';

/**
 * 1. User Model
 * Zero NGO complexity - directly links Hospital accounts to hospitalId
 */
const userSchema = new Schema(
  {
    role: {
      type: String,
      enum: ALL_ROLES,
      required: true,
      default: ROLES.PATIENT
    },
    name: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      sparse: true,
      unique: true // Unique index on email
    },
    phone: {
      type: String,
      trim: true,
      sparse: true,
      unique: true // Unique index on phone for patients
    },
    passwordHash: {
      type: String,
      select: false // Never return password in queries by default
    },
    status: {
      type: String,
      enum: ['active', 'blocked', 'pending_approval'],
      default: 'active'
    },
    // Direct hospital linkage for hospital accounts
    hospitalId: {
      type: Schema.Types.ObjectId,
      ref: 'Hospital',
      default: null,
      index: true
    },
    language: {
      type: String,
      default: 'en'
    },
    failedLoginAttempts: {
      type: Number,
      default: 0
    },
    lockUntil: {
      type: Date,
      default: null
    },
    lastLoginAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

/**
 * 2. OTP Verification Model (AUTH-01)
 */
const otpVerificationSchema = new Schema(
  {
    phone: {
      type: String,
      required: true,
      index: true
    },
    code: {
      type: String,
      required: true
    },
    attempts: {
      type: Number,
      default: 0
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 } // TTL index
    }
  },
  {
    timestamps: true
  }
);

/**
 * 3. Two-Factor Authentication Model for Admins (AUTH-03)
 */
const admin2FASchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    code: {
      type: String,
      required: true
    },
    tempToken: {
      type: String,
      required: true,
      index: true
    },
    attempts: {
      type: Number,
      default: 0
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }
    }
  },
  {
    timestamps: true
  }
);

/**
 * 4. Refresh Token Model (AUTH-05)
 */
const refreshTokenSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    token: {
      type: String,
      required: true,
      unique: true
    },
    expiresAt: {
      type: Date,
      required: true
    },
    revokedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

/**
 * 5. Consents Model (AUTH-10)
 */
const consentSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    termsVersion: {
      type: String,
      required: true,
      default: '1.0'
    },
    privacyVersion: {
      type: String,
      required: true,
      default: '1.0'
    },
    healthConsent: {
      type: Boolean,
      required: true,
      default: true
    },
    guardianConfirmed: {
      type: Boolean,
      default: false
    },
    device: {
      type: String,
      default: 'unknown'
    },
    at: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

export const User = model('User', userSchema);
export const OtpVerification = model('OtpVerification', otpVerificationSchema);
export const Admin2FA = model('Admin2FA', admin2FASchema);
export const RefreshToken = model('RefreshToken', refreshTokenSchema);
export const Consent = model('Consent', consentSchema);

/**
 * 6. Password Reset OTP Model
 */
const passwordResetOtpSchema = new Schema(
  {
    email: {
      type: String,
      lowercase: true,
      trim: true,
      required: true,
      index: true
    },
    code: {
      type: String,
      required: true
    },
    attempts: {
      type: Number,
      default: 0
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 } // TTL auto-expiry
    }
  },
  {
    timestamps: true
  }
);

export const PasswordResetOtp = model('PasswordResetOtp', passwordResetOtpSchema);

