import { CampaignsService } from './campaigns.service.js';
import {
  createDraftSchema,
  updateDraftSchema,
  submitCampaignSchema
} from './campaigns.validator.js';

export class CampaignsController {
  /**
   * POST /api/v1/campaigns/draft
   * Initiates or retrieves existing draft
   */
  static async getOrCreateDraft(req, res, next) {
    try {
      const { value, error } = createDraftSchema.validate(req.body);
      if (error) throw error;

      const campaign = await CampaignsService.getOrCreateDraft(req.user._id, value);
      res.status(200).json({
        code: 'DRAFT_READY',
        data: campaign
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PATCH /api/v1/campaigns/:id
   * Autosaves draft fields for Step 1, 2, 3
   */
  static async updateDraft(req, res, next) {
    try {
      const { value, error } = updateDraftSchema.validate(req.body);
      if (error) throw error;

      const campaign = await CampaignsService.updateDraft(req.params.id, req.user._id, value);
      res.status(200).json({
        code: 'DRAFT_UPDATED',
        data: campaign
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/campaigns/:id/submit
   * Submits campaign to hospital review gate
   */
  static async submitCampaign(req, res, next) {
    try {
      const { error } = submitCampaignSchema.validate(req.body);
      if (error) throw error;

      const campaign = await CampaignsService.submitCampaign(req.params.id, req.user._id);
      res.status(200).json({
        code: 'CAMPAIGN_SUBMITTED',
        message: 'Campaign submitted for hospital verification.',
        data: campaign
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/campaigns/me
   * Fetches the patient's current campaign
   */
  static async getMyCampaign(req, res, next) {
    try {
      const campaign = await CampaignsService.getMyCampaign(req.user._id);
      res.status(200).json({
        code: 'SUCCESS',
        data: campaign
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/campaigns/:id/dev-activate
   * Dev testing bridge: marks campaign as live
   */
  static async devActivate(req, res, next) {
    try {
      const campaign = await CampaignsService.devActivate(req.params.id);
      res.status(200).json({
        code: 'CAMPAIGN_ACTIVATED',
        message: 'Campaign is now live for dev testing.',
        data: campaign
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/campaigns
   * Public list of campaigns with search & category filters
   */
  static async getPublicCampaigns(req, res, next) {
    try {
      const { search, category, page, limit } = req.query;
      const result = await CampaignsService.getPublicCampaigns({
        search,
        category,
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 12
      });

      res.status(200).json({
        code: 'SUCCESS',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/campaigns/stats
   * Aggregated platform stats from database
   */
  static async getStats(req, res, next) {
    try {
      const stats = await CampaignsService.getPlatformStats();
      res.status(200).json({
        code: 'SUCCESS',
        data: stats
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/campaigns/public/:slug
   * Single public campaign details
   */
  static async getPublicCampaignBySlug(req, res, next) {
    try {
      const campaign = await CampaignsService.getPublicCampaignBySlug(req.params.slug);
      res.status(200).json({
        code: 'SUCCESS',
        data: campaign
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/campaigns/:id/updates
   * Patient post clinical update
   */
  static async addCampaignUpdate(req, res, next) {
    try {
      const { title, message } = req.body;
      if (!title || !message) {
        return res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Title and message required.' });
      }

      const updates = await CampaignsService.addCampaignUpdate(req.params.id, req.user._id, { title, message });
      res.status(201).json({
        code: 'UPDATE_POSTED',
        data: updates
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/campaigns/:id/milestone-request
   * Patient requests hospital to submit bill for milestone payout
   */
  static async requestHospitalMilestone(req, res, next) {
    try {
      const { milestoneType, requestedAmount, notes } = req.body;
      const result = await CampaignsService.requestHospitalMilestone(req.params.id, req.user._id, {
        milestoneType,
        requestedAmount: parseInt(requestedAmount, 10) || 0,
        notes
      });

      res.status(201).json({
        code: 'MILESTONE_REQUESTED',
        message: 'Notification sent to hospital billing desk to submit treatment invoice.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/campaigns/:id/milestone-requests
   * View milestone requests for this campaign
   */
  static async getMilestoneRequests(req, res, next) {
    try {
      const requests = await CampaignsService.getMilestoneRequests(req.params.id, req.user._id);
      res.status(200).json({
        code: 'SUCCESS',
        data: requests
      });
    } catch (err) {
      next(err);
    }
  }
}
