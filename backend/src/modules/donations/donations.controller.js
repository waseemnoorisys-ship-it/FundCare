import { DonationsService } from './donations.service.js';
import { createDonationSchema } from './donations.validator.js';

export class DonationsController {
  /**
   * POST /api/v1/donations/checkout
   * Public or authenticated direct donation checkout
   */
  static async checkout(req, res, next) {
    try {
      const { value, error } = createDonationSchema.validate(req.body);
      if (error) throw error;

      const donorUserId = req.user ? req.user._id : null;

      const result = await DonationsService.createDonation({
        ...value,
        donorUserId
      });

      res.status(201).json({
        code: 'DONATION_SUCCESS',
        message: 'Donation successfully deposited into hospital escrow account.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/donations/campaign/:campaignId
   * Public feed of donors for a specific campaign
   */
  static async getCampaignFeed(req, res, next) {
    try {
      const { campaignId } = req.params;
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 15;

      const result = await DonationsService.getCampaignDonations(campaignId, { page, limit });

      res.status(200).json({
        code: 'SUCCESS',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/donations/me
   * Authenticated donor's personal donation receipts and history
   */
  static async getMyDonations(req, res, next) {
    try {
      const donorUserId = req.user._id;
      const donorEmail = req.user.email;

      const donations = await DonationsService.getMyDonations(donorUserId, donorEmail);

      res.status(200).json({
        code: 'SUCCESS',
        data: donations
      });
    } catch (err) {
      next(err);
    }
  }
}
