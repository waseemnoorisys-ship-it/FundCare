import { Router } from 'express';
import { PatientsController } from './patients.controller.js';
import { authenticate, requireRole } from '../../shared/permissions/checkPermission.js';
import { ROLES } from '../../shared/permissions/roles.js';

const router = Router();

// All patient endpoints require authentication and patient role (Section 4)
router.use(authenticate, requireRole([ROLES.PATIENT]));

// Profile Routes (PAT-01, PAT-03)
router.get('/me/profile', PatientsController.getProfile);
router.put('/me/profile', PatientsController.updateProfile);

// Home Tracker Route (PAT-05, PAT-S04)
router.get('/me/home', PatientsController.getHome);

export default router;
