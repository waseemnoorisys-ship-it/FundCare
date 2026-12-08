import { AdminService } from './admin.service.js';
import { 
  getAuditLogsQuerySchema,
  getAdminCampaignsQuerySchema,
  approveCampaignSchema,
  rejectCampaignSchema,
  featureCampaignSchema,
  getPayoutsQuerySchema,
  requestPayoutSchema,
  releasePayoutSchema,
  getUsersQuerySchema,
  updateUserStatusSchema
} from './admin.validator.js';

export class AdminController {
  /**
   * GET /api/v1/admin/overview-stats
   * Real-time metrics overview
   */
  static async getOverviewStats(req, res, next) {
    try {
      const stats = await AdminService.getOverviewStats();
      res.status(200).json({
        code: 'SUCCESS',
        message: 'Admin overview stats retrieved successfully',
        data: stats
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/admin/audit-logs
   * Searchable and paginated audit records
   */
  static async getAuditLogs(req, res, next) {
    try {
      const { value, error } = getAuditLogsQuerySchema.validate(req.query);
      if (error) throw error;

      const result = await AdminService.getAuditLogs(value);
      res.status(200).json({
        code: 'SUCCESS',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 2: GET /api/v1/admin/campaigns
   * List campaigns for review queue
   */
  static async getCampaigns(req, res, next) {
    try {
      const { value, error } = getAdminCampaignsQuerySchema.validate(req.query);
      if (error) throw error;

      const result = await AdminService.getAdminCampaigns(value);
      res.status(200).json({
        code: 'SUCCESS',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 2: GET /api/v1/admin/campaigns/:id
   * Deep inspection of patient case and uploaded files
   */
  static async getCampaignById(req, res, next) {
    try {
      const { id } = req.params;
      const campaign = await AdminService.getAdminCampaignById(id);
      res.status(200).json({
        code: 'SUCCESS',
        data: campaign
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 2: POST /api/v1/admin/campaigns/:id/approve
   * Approve campaign to go live
   */
  static async approveCampaign(req, res, next) {
    try {
      const { id } = req.params;
      const { value, error } = approveCampaignSchema.validate(req.body);
      if (error) throw error;

      const updated = await AdminService.approveCampaign(
        id,
        value,
        req.user,
        req.ip
      );

      res.status(200).json({
        code: 'CAMPAIGN_APPROVED',
        message: 'Campaign verified and published live successfully.',
        data: updated
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 2: POST /api/v1/admin/campaigns/:id/reject
   * Reject campaign or request revisions
   */
  static async rejectCampaign(req, res, next) {
    try {
      const { id } = req.params;
      const { value, error } = rejectCampaignSchema.validate(req.body);
      if (error) throw error;

      const updated = await AdminService.rejectCampaign(
        id,
        value,
        req.user,
        req.ip
      );

      res.status(200).json({
        code: 'CAMPAIGN_REJECTED',
        message: `Campaign status updated to ${value.action}.`,
        data: updated
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 2: PATCH /api/v1/admin/campaigns/:id/feature
   * Toggle featured placement on homepage
   */
  static async featureCampaign(req, res, next) {
    try {
      const { id } = req.params;
      const { value, error } = featureCampaignSchema.validate(req.body);
      if (error) throw error;

      const updated = await AdminService.featureCampaign(
        id,
        value.isFeatured,
        req.user,
        req.ip
      );

      res.status(200).json({
        code: 'SUCCESS',
        message: `Campaign featured status updated to ${value.isFeatured}.`,
        data: updated
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Admin: POST /api/v1/admin/campaigns
   * Create campaign directly as admin
   */
  static async createCampaign(req, res, next) {
    try {
      const campaign = await AdminService.createAdminCampaign(req.body, req.user, req.ip);
      res.status(201).json({
        code: 'CAMPAIGN_CREATED',
        message: 'Campaign created successfully by admin.',
        data: campaign
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Admin: PUT /api/v1/admin/campaigns/:id
   * Update campaign details directly as admin
   */
  static async updateCampaign(req, res, next) {
    try {
      const { id } = req.params;
      const campaign = await AdminService.updateAdminCampaign(id, req.body, req.user, req.ip);
      res.status(200).json({
        code: 'CAMPAIGN_UPDATED',
        message: 'Campaign updated successfully by admin.',
        data: campaign
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Admin: DELETE /api/v1/admin/campaigns/:id
   * Delete or archive campaign as admin
   */
  static async deleteCampaign(req, res, next) {
    try {
      const { id } = req.params;
      const { reason } = req.body || {};
      const result = await AdminService.deleteAdminCampaign(id, reason, req.user, req.ip);
      res.status(200).json({
        code: 'CAMPAIGN_DELETED',
        message: result.message,
        data: null
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 3: GET /api/v1/admin/escrow/summary
   * Platform escrow pool health overview
   */
  static async getEscrowSummary(req, res, next) {
    try {
      const summary = await AdminService.getEscrowSummary();
      res.status(200).json({
        code: 'SUCCESS',
        message: 'Escrow summary retrieved successfully',
        data: summary
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 3: GET /api/v1/admin/payouts
   * List hospital payout requests
   */
  static async getPayouts(req, res, next) {
    try {
      const { value, error } = getPayoutsQuerySchema.validate(req.query);
      if (error) throw error;

      const result = await AdminService.getHospitalPayouts(value);
      res.status(200).json({
        code: 'SUCCESS',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 3: POST /api/v1/admin/payouts/request
   * Submit disbursement request for hospital billing
   */
  static async requestPayout(req, res, next) {
    try {
      const { value, error } = requestPayoutSchema.validate(req.body);
      if (error) throw error;

      const payout = await AdminService.requestHospitalPayout(
        value,
        req.user,
        req.ip
      );

      res.status(201).json({
        code: 'PAYOUT_REQUESTED',
        message: 'Hospital payout requested successfully.',
        data: payout
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 3: POST /api/v1/admin/payouts/:id/release
   * Confirm direct bank wire settlement with UTR
   */
  static async releasePayout(req, res, next) {
    try {
      const { id } = req.params;
      const { value, error } = releasePayoutSchema.validate(req.body);
      if (error) throw error;

      const result = await AdminService.releaseHospitalPayout(
        id,
        value,
        req.user,
        req.ip
      );

      res.status(200).json({
        code: 'PAYOUT_PROCESSED',
        message: 'Direct hospital wire transfer confirmed and settled.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 4: GET /api/v1/admin/users
   * List and search users with lockout filters
   */
  static async getUsers(req, res, next) {
    try {
      const { value, error } = getUsersQuerySchema.validate(req.query);
      if (error) throw error;

      const result = await AdminService.getUsers(value);
      res.status(200).json({
        code: 'SUCCESS',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 4: POST /api/v1/admin/users/:id/unlock
   * Clear account lockout and failed attempts
   */
  static async unlockUser(req, res, next) {
    try {
      const { id } = req.params;
      const updatedUser = await AdminService.unlockUser(
        id,
        req.user,
        req.ip
      );

      res.status(200).json({
        code: 'USER_UNLOCKED',
        message: 'User account lockout cleared successfully.',
        data: updatedUser
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Phase 4: POST /api/v1/admin/users/:id/status
   * Modify user status (block/activate) or role
   */
  static async updateUserStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { value, error } = updateUserStatusSchema.validate(req.body);
      if (error) throw error;

      const updatedUser = await AdminService.updateUserStatus(
        id,
        value,
        req.user,
        req.ip
      );

      res.status(200).json({
        code: 'USER_UPDATED',
        message: 'User status or role updated successfully.',
        data: updatedUser
      });
    } catch (err) {
      next(err);
    }
  }
}
