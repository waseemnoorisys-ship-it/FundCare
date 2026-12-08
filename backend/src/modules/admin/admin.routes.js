import { Router } from 'express';
import { AdminController } from './admin.controller.js';
import { authenticate, requireRole } from '../../shared/permissions/checkPermission.js';
import { ROLES, ADMIN_ROLES } from '../../shared/permissions/roles.js';

const router = Router();

// Protect all admin routes with authentication
router.use(authenticate);

/**
 * 1. Overview Statistics
 * Accessible to all administrative roles (super_admin, campaign_checker, finance)
 */
router.get(
  '/overview-stats',
  requireRole(ADMIN_ROLES),
  AdminController.getOverviewStats
);

/**
 * 2. Administrative Audit Logs
 * Restricted to super_admin for legal & governance oversight
 */
router.get(
  '/audit-logs',
  requireRole([ROLES.SUPER_ADMIN]),
  AdminController.getAuditLogs
);

/**
 * Phase 2: Campaign Review & Verification Queue
 * Accessible to super_admin and campaign_checker (Medical Verification Officers)
 */
const CAMPAIGN_REVIEW_ROLES = [ROLES.SUPER_ADMIN, ROLES.CAMPAIGN_CHECKER];

// List campaigns with status, category, search, and pagination
router.get(
  '/campaigns',
  requireRole(CAMPAIGN_REVIEW_ROLES),
  AdminController.getCampaigns
);

// Deep case inspection (documents, patient story, doctor letters)
router.get(
  '/campaigns/:id',
  requireRole(CAMPAIGN_REVIEW_ROLES),
  AdminController.getCampaignById
);

// Approve campaign to go live on public portal
router.post(
  '/campaigns/:id/approve',
  requireRole(CAMPAIGN_REVIEW_ROLES),
  AdminController.approveCampaign
);

// Reject campaign or request changes (needs_fix)
router.post(
  '/campaigns/:id/reject',
  requireRole(CAMPAIGN_REVIEW_ROLES),
  AdminController.rejectCampaign
);

// Toggle featured placement on landing page
router.patch(
  '/campaigns/:id/feature',
  requireRole(CAMPAIGN_REVIEW_ROLES),
  AdminController.featureCampaign
);

// Admin CRUD: Create campaign directly
router.post(
  '/campaigns',
  requireRole(CAMPAIGN_REVIEW_ROLES),
  AdminController.createCampaign
);

// Admin CRUD: Update campaign details
router.put(
  '/campaigns/:id',
  requireRole(CAMPAIGN_REVIEW_ROLES),
  AdminController.updateCampaign
);

// Admin CRUD: Delete / cancel campaign
router.delete(
  '/campaigns/:id',
  requireRole([ROLES.SUPER_ADMIN]),
  AdminController.deleteCampaign
);

/**
 * Phase 3: Direct Hospital Escrow Disbursement & Payout Engine
 * Accessible to super_admin and finance officers
 */
const ESCROW_FINANCE_ROLES = [ROLES.SUPER_ADMIN, ROLES.FINANCE];

// Global platform escrow vault health overview
router.get(
  '/escrow/summary',
  requireRole(ESCROW_FINANCE_ROLES),
  AdminController.getEscrowSummary
);

// List hospital payout requests & cleared disbursements
router.get(
  '/payouts',
  requireRole(ESCROW_FINANCE_ROLES),
  AdminController.getPayouts
);

// Request a payout against verified hospital billing
router.post(
  '/payouts/request',
  requireRole(ESCROW_FINANCE_ROLES),
  AdminController.requestPayout
);

// Release & confirm direct bank wire with UTR
router.post(
  '/payouts/:id/release',
  requireRole(ESCROW_FINANCE_ROLES),
  AdminController.releasePayout
);

/**
 * Phase 4: User & Security Management
 * Restricted to super_admin
 */
const SUPER_ADMIN_ONLY = [ROLES.SUPER_ADMIN];

// List & search platform users with lockout indicators
router.get(
  '/users',
  requireRole(SUPER_ADMIN_ONLY),
  AdminController.getUsers
);

// Clear failed attempts & unlock locked user account
router.post(
  '/users/:id/unlock',
  requireRole(SUPER_ADMIN_ONLY),
  AdminController.unlockUser
);

// Update user account status (block/activate) or change role
router.post(
  '/users/:id/status',
  requireRole(SUPER_ADMIN_ONLY),
  AdminController.updateUserStatus
);

export default router;
