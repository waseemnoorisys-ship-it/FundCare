import { Router } from 'express';
import { AuthController } from './auth.controller.js';
import { authenticate } from '../../shared/permissions/checkPermission.js';

const router = Router();

// Patient Email + Password Sign-up
router.post('/patient/signup', AuthController.registerPatient);

// Patient SMS OTP Routes (AUTH-01 - Optional/Legacy)
router.post('/patient/request-code', AuthController.requestPatientCode);
router.post('/patient/verify-code', AuthController.verifyPatientCode);

// Donor Sign-up (NGO-01)
router.post('/donor/signup', AuthController.registerDonor);

// Web Dashboard Login & 2FA (AUTH-02, AUTH-03)
router.post('/login', AuthController.login);
router.post('/admin/verify-code', AuthController.verifyAdminCode);

// Password Recovery with OTP (Industry-Standard 3-Step Flow)
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/verify-reset-otp', AuthController.verifyResetOtp);
router.post('/reset-password', AuthController.resetPassword);

// Session Rotation & Logout (AUTH-05)
router.post('/refresh', AuthController.refresh);
router.post('/logout', AuthController.logout);

// Profile check (Requires Bearer token)
router.get('/me', authenticate, AuthController.getMe);

export default router;
