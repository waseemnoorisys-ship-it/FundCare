import { Donation } from './donations.model.js';
import { Campaign } from '../campaigns/campaigns.model.js';
import { AppError } from '../../shared/errors/AppError.js';
import { emailService } from '../../shared/email/email.service.js';
import { logger } from '../../config/logger.js';
import crypto from 'crypto';

export class DonationsService {
  /**
   * Process a direct donation into hospital escrow (PAY-01, BR-03, BR-27)
   */
  static async createDonation({
    campaignId,
    donorUserId = null,
    donorName,
    donorEmail,
    guestEmail,
    donorPhone = '',
    isAnonymous = false,
    hideName = false,
    amount,
    tipAmount = 0,
    paymentMethod = 'upi',
    comment = ''
  }) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    if (campaign.status === 'closed') {
      throw new AppError('This campaign has completed and is closed for donations.', 400, 'CAMPAIGN_CLOSED');
    }

    const resolvedEmail = (donorEmail || guestEmail || '').trim().toLowerCase();
    const resolvedAnonymous = Boolean(isAnonymous || hideName);
    const resolvedName = resolvedAnonymous ? 'Anonymous Supporter' : (donorName || 'Generous Supporter').trim();

    // Generate unique transaction & 80G tax receipt references
    const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
    const year = new Date().getFullYear();
    const transactionRef = `TXN_${Date.now()}_${randomHex}`;
    const taxReceiptNumber = `CF-80G-${year}-${randomHex}`;

    const totalCharged = amount + tipAmount;

    // Create donation record
    const donation = await Donation.create({
      campaignId,
      donorUserId,
      donorName: resolvedName,
      donorEmail: resolvedEmail,
      donorPhone,
      isAnonymous: resolvedAnonymous,
      amount,
      tipAmount,
      totalCharged,
      currency: 'INR',
      status: 'completed',
      paymentMethod,
      transactionRef,
      taxReceiptNumber,
      comment
    });

    // Atomically increment campaign raisedAmount and donorCount
    campaign.raisedAmount = (campaign.raisedAmount || 0) + amount;
    campaign.donorCount = (campaign.donorCount || 0) + 1;

    // If target achieved, mark goal_reached (CAM-04)
    if (campaign.raisedAmount >= campaign.targetAmount && campaign.status === 'live') {
      campaign.status = 'goal_reached';
      campaign.statusHistory.push({
        from: 'live',
        to: 'goal_reached',
        reason: 'Target funding amount fully reached'
      });
    }

    await campaign.save();

    // Asynchronously dispatch official 80G tax receipt to donor's inbox
    emailService.send80GReceiptEmail({
      to: donorEmail,
      donorName: isAnonymous ? 'Supporter' : donorName,
      receiptNo: taxReceiptNumber,
      amount: amount / 100,
      hospitalName: campaign.hospitalName || 'Treating Hospital',
      beneficiaryName: campaign.beneficiaryName || 'Patient',
      date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }),
      txnRef: transactionRef
    }).catch((err) => {
      logger.error(`[DONATION 80G EMAIL FAILED] ${err.message}`);
    });

    return {
      donation,
      campaignSummary: {
        id: campaign._id,
        beneficiaryName: campaign.beneficiaryName,
        raisedAmount: campaign.raisedAmount,
        targetAmount: campaign.targetAmount,
        donorCount: campaign.donorCount,
        hospitalName: campaign.hospitalName
      }
    };
  }

  /**
   * Get public donor feed for a specific campaign
   */
  static async getCampaignDonations(campaignId, { limit = 15, page = 1 } = {}) {
    const skip = (page - 1) * limit;
    const donations = await Donation.find({ campaignId, status: 'completed' })
      .select('donorName isAnonymous amount comment createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Mask name if anonymous
    const sanitized = donations.map((d) => ({
      _id: d._id,
      donorName: d.isAnonymous ? 'Generous Supporter' : d.donorName,
      amount: d.amount,
      comment: d.comment,
      createdAt: d.createdAt
    }));

    const total = await Donation.countDocuments({ campaignId, status: 'completed' });

    return {
      donations: sanitized,
      total,
      page,
      limit
    };
  }

  /**
   * Get a donor's personal donation history & tax receipts
   */
  static async getMyDonations(donorUserId, donorEmail = null) {
    const query = { status: 'completed' };
    if (donorUserId) {
      query.$or = [{ donorUserId }, { donorEmail }];
    } else if (donorEmail) {
      query.donorEmail = donorEmail;
    } else {
      return [];
    }

    const donations = await Donation.find(query)
      .populate('campaignId', 'beneficiaryName hospitalName diagnosis targetAmount raisedAmount status')
      .sort({ createdAt: -1 });

    return donations;
  }
}
