import { AuthService } from './auth.service.js';
import {
  requestOtpSchema,
  verifyOtpSchema,
  webLoginSchema,
  admin2FASchema,
  refreshTokenSchema,
  patientSignupSchema,
  donorSignupSchema,
  forgotPasswordSchema,
  verifyResetOtpSchema,
  resetPasswordSchema
} from './auth.validator.js';

export class AuthController {
  /**
   * POST /api/v1/auth/patient/request-code (AUTH-01)
   */
  static async requestPatientCode(req, res, next) {
    try {
      const { value, error } = requestOtpSchema.validate(req.body);
      if (error) throw error;

      const result = await AuthService.requestPatientCode(value.phone);
      res.status(200).json({
        code: 'OTP_SENT',
        message: result.message,
        data: {
          expiresIn: result.expiresIn,
          devCode: result.devCode
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/auth/patient/verify-code (AUTH-01, AUTH-10)
   */
  static async verifyPatientCode(req, res, next) {
    try {
      const { value, error } = verifyOtpSchema.validate(req.body);
      if (error) throw error;

      const result = await AuthService.verifyPatientCode(value.phone, value.code, {
        guardianConfirmed: value.guardianConfirmed,
        termsVersion: value.termsVersion,
        privacyVersion: value.privacyVersion,
        device: value.device
      });

      res.status(result.isNewUser ? 201 : 200).json({
        code: 'AUTHENTICATED',
        message: 'Login successful.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/auth/patient/signup
   */
  static async registerPatient(req, res, next) {
    try {
      const { value, error } = patientSignupSchema.validate(req.body);
      if (error) throw error;

      const result = await AuthService.registerPatient(value);
      res.status(201).json({
        code: 'PATIENT_CREATED',
        message: 'Patient account created successfully.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/auth/donor/signup
   */
  static async registerDonor(req, res, next) {
    try {
      const { value, error } = donorSignupSchema.validate(req.body);
      if (error) throw error;

      const result = await AuthService.registerDonor(value);
      res.status(201).json({
        code: 'DONOR_CREATED',
        message: 'Donor account created successfully.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/auth/login (AUTH-02)
   */
  static async login(req, res, next) {
    try {
      const { value, error } = webLoginSchema.validate(req.body);
      if (error) throw error;

      const result = await AuthService.loginWeb(value.email, value.password);
      res.status(200).json({
        code: result.requires2FA ? '2FA_REQUIRED' : 'AUTHENTICATED',
        message: result.message || 'Login successful.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/auth/admin/verify-code (AUTH-03)
   */
  static async verifyAdminCode(req, res, next) {
    try {
      const { value, error } = admin2FASchema.validate(req.body);
      if (error) throw error;

      const result = await AuthService.verifyAdmin2FA(value.tempToken, value.code);
      res.status(200).json({
        code: 'AUTHENTICATED',
        message: 'Admin 2FA verification successful.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/auth/refresh (AUTH-05)
   */
  static async refresh(req, res, next) {
    try {
      const { value, error } = refreshTokenSchema.validate(req.body);
      if (error) throw error;

      const result = await AuthService.refreshSession(value.refreshToken);
      res.status(200).json({
        code: 'TOKEN_REFRESHED',
        message: 'Session refreshed successfully.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/auth/logout (AUTH-05)
   */
  static async logout(req, res, next) {
    try {
      const refreshToken = req.body.refreshToken;
      const result = await AuthService.logout(refreshToken);
      res.status(200).json({
        code: 'LOGGED_OUT',
        message: result.message
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/auth/me (Current profile)
   */
  static async getMe(req, res) {
    res.status(200).json({
      code: 'SUCCESS',
      data: {
        id: req.user._id,
        name: req.user.name || undefined,
        role: req.user.role,
        email: req.user.email,
        phone: req.user.phone,
        status: req.user.status,
        hospitalId: req.user.hospitalId,
        language: req.user.language
      }
    });
  }

  /**
   * POST /api/v1/auth/forgot-password
   * Request 6-digit password reset OTP
   */
  static async forgotPassword(req, res, next) {
    try {
      const { value, error } = forgotPasswordSchema.validate(req.body);
      if (error) throw error;

      const result = await AuthService.requestPasswordReset(value.email);
      res.status(200).json({
        code: 'OTP_SENT',
        message: result.message,
        data: {
          devCode: result.devCode
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/auth/verify-reset-otp
   * Step 2: Validate 6-digit OTP before allowing password change
   */
  static async verifyResetOtp(req, res, next) {
    try {
      const { value, error } = verifyResetOtpSchema.validate(req.body);
      if (error) throw error;

      const result = await AuthService.verifyResetOtp(value.email, value.code);
      res.status(200).json({
        code: 'OTP_VERIFIED',
        message: result.message,
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/auth/reset-password
   * Verify 6-digit OTP and set new password
   */
  static async resetPassword(req, res, next) {
    try {
      const { value, error } = resetPasswordSchema.validate(req.body);
      if (error) throw error;

      const result = await AuthService.resetPassword(
        value.email,
        value.code,
        value.newPassword
      );

      res.status(200).json({
        code: 'PASSWORD_RESET_SUCCESS',
        message: result.message
      });
    } catch (err) {
      next(err);
    }
  }
}
