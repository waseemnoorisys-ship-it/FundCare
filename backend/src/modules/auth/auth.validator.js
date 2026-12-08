import Joi from 'joi';

/**
 * Validates Phone OTP Request (AUTH-01)
 */
export const requestOtpSchema = Joi.object({
  phone: Joi.string()
    .pattern(/^\+?[1-9]\d{7,14}$/)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid E.164 phone number (e.g. +1234567890).'
    })
});

/**
 * Validates Phone OTP Verification (AUTH-01, AUTH-10)
 */
export const verifyOtpSchema = Joi.object({
  phone: Joi.string().required(),
  code: Joi.string().length(4).required(),
  guardianConfirmed: Joi.boolean().default(false),
  termsVersion: Joi.string().default('1.0'),
  privacyVersion: Joi.string().default('1.0'),
  device: Joi.string().max(100).default('web/mobile')
});

/**
 * Validates Web User Login (AUTH-02)
 */
export const webLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters long.'
  })
});

/**
 * Validates Admin 2FA Code (AUTH-03)
 */
export const admin2FASchema = Joi.object({
  tempToken: Joi.string().required(),
  code: Joi.string().length(6).required()
});

/**
 * Validates Token Refresh (AUTH-05)
 */
export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required()
});

/**
 * Validates Patient Self Sign-up (Email + Password)
 */
export const patientSignupSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().optional().allow('')
});

/**
 * Validates Donor Self Sign-up (NGO-01)
 */
export const donorSignupSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().optional().allow('')
});

/**
 * Validates Password Reset OTP Request
 */
export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address.'
  })
});

/**
 * Validates Password Reset OTP Verification (Step 2)
 */
export const verifyResetOtpSchema = Joi.object({
  email: Joi.string().email().required(),
  code: Joi.string().length(6).required().messages({
    'string.length': 'Verification code must be 6 digits.'
  })
});

/**
 * Validates Password Reset Execution (Step 3)
 */
export const resetPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
  code: Joi.string().length(6).required().messages({
    'string.length': 'Verification code must be 6 digits.'
  }),
  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'New password must be at least 6 characters long.'
  })
});
