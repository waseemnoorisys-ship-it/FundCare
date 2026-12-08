import Joi from 'joi';
import { ALL_ROLES } from '../../shared/permissions/roles.js';

/**
 * Validation schema for querying admin audit logs
 */
export const getAuditLogsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  action: Joi.string().trim().optional(),
  adminUserId: Joi.string().hex().length(24).optional(),
  targetEntity: Joi.string().valid('campaign', 'payout', 'user', 'hospital', 'system').optional(),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().optional()
});

/**
 * Validation schema for querying campaigns in Admin Queue
 */
export const getAdminCampaignsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(15),
  status: Joi.string().trim().optional(),
  category: Joi.string().trim().optional(),
  search: Joi.string().trim().allow('').optional()
});

/**
 * Validation schema for approving a campaign
 */
export const approveCampaignSchema = Joi.object({
  verificationNotes: Joi.string().trim().max(1000).allow('').optional(),
  category: Joi.string().trim().max(100).optional()
});

/**
 * Validation schema for rejecting or requesting fixes on a campaign
 */
export const rejectCampaignSchema = Joi.object({
  action: Joi.string().valid('needs_fix', 'hospital_rejected').required(),
  reason: Joi.string().trim().min(5).max(1000).required()
});

/**
 * Validation schema for toggling featured status
 */
export const featureCampaignSchema = Joi.object({
  isFeatured: Joi.boolean().required()
});

/**
 * Phase 3: Validation schema for querying hospital payouts
 */
export const getPayoutsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(15),
  status: Joi.string().valid('requested', 'approved', 'processed', 'rejected').optional(),
  campaignId: Joi.string().hex().length(24).optional()
});

/**
 * Phase 3: Validation schema for requesting a hospital payout
 */
export const requestPayoutSchema = Joi.object({
  campaignId: Joi.string().hex().length(24).required(),
  amount: Joi.number().integer().min(100).required(), // in paise
  hospitalName: Joi.string().trim().required(),
  hospitalBankAccount: Joi.object({
    accountNumberMasked: Joi.string().trim().required(),
    ifscCode: Joi.string().trim().required(),
    bankName: Joi.string().trim().required()
  }).optional(),
  hospitalInvoiceNumber: Joi.string().trim().required(),
  hospitalInvoiceFileUrl: Joi.string().trim().required()
});

/**
 * Phase 3: Validation schema for releasing/confirming a hospital payout with UTR
 */
export const releasePayoutSchema = Joi.object({
  bankUtrReference: Joi.string().trim().min(6).max(50).required(),
  disbursementDate: Joi.date().iso().optional()
});

/**
 * Phase 4: Validation schema for querying users
 */
export const getUsersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(15),
  role: Joi.string().valid(...ALL_ROLES).optional(),
  status: Joi.string().valid('active', 'blocked', 'pending_approval').optional(),
  search: Joi.string().trim().allow('').optional(),
  isLocked: Joi.boolean().optional()
});

/**
 * Phase 4: Validation schema for updating user status / role
 */
export const updateUserStatusSchema = Joi.object({
  status: Joi.string().valid('active', 'blocked', 'pending_approval').optional(),
  role: Joi.string().valid(...ALL_ROLES).optional(),
  reason: Joi.string().trim().max(500).allow('').optional()
}).min(1);
