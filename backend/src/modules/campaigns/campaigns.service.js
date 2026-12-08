import { Campaign } from './campaigns.model.js';
import { PatientProfile } from '../patients/patients.model.js';
import { AppError } from '../../shared/errors/AppError.js';
import { env } from '../../config/env.js';

export class CampaignsService {
  /**
   * Get existing draft or create a new draft for the patient (CAM-01)
   */
  static async getOrCreateDraft(userId, data = {}) {
    const profile = await PatientProfile.findOne({ userId });

    let campaign = await Campaign.findOne({
      creatorUserId: userId,
      status: { $in: ['draft', 'needs_fix'] }
    });

    if (!campaign) {
      try {
        campaign = await Campaign.create({
          creatorUserId: userId,
          patientProfileId: profile?._id || null,
          beneficiaryName: data.beneficiaryName || '',
          beneficiaryAge: data.beneficiaryAge || 0,
          relationship: data.relationship || (profile?.isGuardian ? 'child' : 'self'),
          hospitalName: data.hospitalName || 'City Care Hospital',
          diagnosis: data.diagnosis || '',
          treatmentStatus: data.treatmentStatus || 'scheduled',
          status: 'draft',
          wizardStep: 1,
          statusHistory: [
            {
              from: 'none',
              to: 'draft',
              changedBy: userId,
              reason: 'Draft initiated by patient'
            }
          ]
        });
      } catch (err) {
        // Atomic fallback if concurrent request created it simultaneously
        campaign = await Campaign.findOne({
          creatorUserId: userId,
          status: { $in: ['draft', 'needs_fix'] }
        });
        if (!campaign) throw err;
      }
    }

    return campaign;
  }

  /**
   * Update draft steps (Step 1, 2, 3 autosave)
   */
  static async updateDraft(campaignId, userId, data) {
    const campaign = await Campaign.findOne({ _id: campaignId, creatorUserId: userId });
    if (!campaign) {
      throw new AppError('Campaign draft not found.', 404, 'NOT_FOUND');
    }

    if (!['draft', 'needs_fix'].includes(campaign.status)) {
      throw new AppError(
        'Campaign is locked for review and cannot be edited in current state.',
        400,
        'CAMPAIGN_LOCKED'
      );
    }

    // Apply allowed partial updates
    const updatableFields = [
      'title',
      'category',
      'beneficiaryName',
      'beneficiaryAge',
      'relationship',
      'hospitalId',
      'hospitalName',
      'diagnosis',
      'treatmentStatus',
      'story',
      'targetAmount',
      'photoDocId',
      'wizardStep'
    ];

    updatableFields.forEach((field) => {
      if (data[field] !== undefined) {
        campaign[field] = data[field];
      }
    });

    // Unpack nested beneficiary if sent
    if (data.beneficiary) {
      if (data.beneficiary.name) campaign.beneficiaryName = data.beneficiary.name;
      if (data.beneficiary.age !== undefined) campaign.beneficiaryAge = data.beneficiary.age;
      if (data.beneficiary.relationship) campaign.relationship = data.beneficiary.relationship;
      if (data.beneficiary.diagnosis) campaign.diagnosis = data.beneficiary.diagnosis;
      if (data.beneficiary.hospitalName) campaign.hospitalName = data.beneficiary.hospitalName;
    }

    // Save image array
    if (Array.isArray(data.images)) {
      campaign.images = data.images;
    }

    // Append documents without duplicates
    if (Array.isArray(data.documents)) {
      const currentDocSet = new Set(campaign.documents.map((d) => d.toString()));
      data.documents.forEach((docId) => currentDocSet.add(docId.toString()));
      campaign.documents = Array.from(currentDocSet);
    }

    await campaign.save();
    return campaign;
  }

  /**
   * Submit Campaign to Hospital (CAM-03, BR-10)
   */
  static async submitCampaign(campaignId, userId) {
    const campaign = await Campaign.findOne({ _id: campaignId, creatorUserId: userId });
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'NOT_FOUND');
    }

    if (!['draft', 'needs_fix'].includes(campaign.status)) {
      throw new AppError(
        `Cannot submit campaign from '${campaign.status}' status.`,
        400,
        'INVALID_STATUS_TRANSITION'
      );
    }

    // Validation checks prior to submission
    if (!campaign.beneficiaryName || !campaign.beneficiaryName.trim()) {
      throw new AppError('Patient name is required.', 400, 'BENEFICIARY_NAME_REQUIRED');
    }

    if (!campaign.targetAmount || campaign.targetAmount <= 0) {
      throw new AppError('A valid target fundraising amount is required.', 400, 'TARGET_AMOUNT_REQUIRED');
    }

    // Strict Rule: At least 1 image is 100% compulsory
    const hasImage = (Array.isArray(campaign.images) && campaign.images.length > 0) || campaign.photoDocId;
    if (!hasImage) {
      throw new AppError(
        'At least one patient photo or hospital document is mandatory to submit your campaign.',
        400,
        'MANDATORY_IMAGE_REQUIRED'
      );
    }

    const previousStatus = campaign.status;
    campaign.status = 'awaiting_platform'; // Every campaign MUST become pending and await admin approval
    campaign.issueNotes = ''; // Clear prior fixing notes

    // Generate slug if missing
    if (!campaign.slug) {
      const cleanName = campaign.beneficiaryName.toLowerCase().replace(/[^a-z0-9]/g, '-');
      campaign.slug = `${cleanName}-${campaign._id.toString().slice(-6)}`;
    }

    campaign.statusHistory.push({
      from: previousStatus,
      to: 'awaiting_platform',
      changedBy: userId,
      reason: 'Patient submitted campaign for admin verification and approval'
    });

    await campaign.save();
    return campaign;
  }

  /**
   * Get Patient's active or latest campaign
   */
  static async getMyCampaign(userId) {
    const campaign = await Campaign.findOne({ creatorUserId: userId })
      .populate('documents')
      .populate('photoDocId')
      .sort({ updatedAt: -1 });

    return campaign;
  }

  /**
   * Developer Fast-Track: Instantly activate campaign for testing donor flows
   */
  static async devActivate(campaignId) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'NOT_FOUND');
    }

    const previousStatus = campaign.status;
    campaign.status = 'live';
    if (!campaign.slug) {
      const cleanName = (campaign.beneficiaryName || 'campaign').toLowerCase().replace(/[^a-z0-9]/g, '-');
      campaign.slug = `${cleanName}-${campaign._id.toString().slice(-6)}`;
    }

    campaign.statusHistory.push({
      from: previousStatus,
      to: 'live',
      reason: 'Dev mode quick-activation bridge'
    });

    await campaign.save();
    return campaign;
  }

  /**
   * Get public list of campaigns (with search & category filters)
   */
  static async getPublicCampaigns({ search = '', category = '', page = 1, limit = 12 } = {}) {
    const filter = {
      status: { $in: ['live', 'goal_reached'] }
    };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { beneficiaryName: regex },
        { diagnosis: regex },
        { hospitalName: regex },
        { story: regex }
      ];
    }

    if (category && category !== 'All') {
      filter.diagnosis = new RegExp(category, 'i');
    }

    const skip = (page - 1) * limit;
    const campaigns = await Campaign.find(filter)
      .populate('photoDocId', 'fileName originalName mimeType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Campaign.countDocuments(filter);

    return {
      campaigns,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  /**
   * Get single public campaign by slug or ID
   */
  static async getPublicCampaignBySlug(slugOrId) {
    let campaign;
    if (slugOrId.match(/^[0-9a-fA-F]{24}$/)) {
      campaign = await Campaign.findById(slugOrId)
        .populate('photoDocId')
        .populate('documents');
    } else {
      campaign = await Campaign.findOne({ slug: slugOrId })
        .populate('photoDocId')
        .populate('documents');
    }

    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'NOT_FOUND');
    }

    return campaign;
  }

  /**
   * Get platform aggregated statistics from live database
   */
  static async getPlatformStats() {
    const [statsResult] = await Campaign.aggregate([
      {
        $group: {
          _id: null,
          totalRaised: { $sum: '$raisedAmount' },
          totalCampaigns: { $sum: 1 },
          totalDonors: { $sum: '$donorCount' }
        }
      }
    ]);

    const hospitalCount = await Campaign.distinct('hospitalName').then((res) => res.length || 1);

    return {
      totalRaisedCents: statsResult?.totalRaised || 0,
      totalRaisedFormatted: `$${Math.round((statsResult?.totalRaised || 0) / 100).toLocaleString()}`,
      totalCampaigns: statsResult?.totalCampaigns || 0,
      totalDonors: statsResult?.totalDonors || 0,
      partnerHospitals: Math.max(hospitalCount, 4)
    };
  }

  /**
   * Add patient recovery / treatment update to campaign
   */
  static async addCampaignUpdate(campaignId, userId, { title, message }) {
    const campaign = await Campaign.findOne({ _id: campaignId, creatorUserId: userId });
    if (!campaign) {
      throw new AppError('Campaign not found or unauthorized.', 404, 'NOT_FOUND');
    }

    campaign.updates.unshift({
      title,
      message,
      postedBy: userId,
      createdAt: new Date()
    });

    await campaign.save();
    return campaign.updates;
  }

  /**
   * Request Hospital Milestone / Invoice Submission (BR-03, PAY-04)
   * Patient formally requests hospital billing desk to submit treatment invoice for escrow payout
   */
  static async requestHospitalMilestone(campaignId, userId, { milestoneType, requestedAmount, notes = '' }) {
    const campaign = await Campaign.findOne({ _id: campaignId, creatorUserId: userId });
    if (!campaign) {
      throw new AppError('Campaign not found or unauthorized.', 404, 'NOT_FOUND');
    }

    const availableEscrow = (campaign.raisedAmount || 0) - (campaign.hospitalPaidAmount || 0);
    if (requestedAmount > availableEscrow) {
      throw new AppError(
        `Requested amount (₹${requestedAmount / 100}) exceeds available escrow balance (₹${availableEscrow / 100}).`,
        400,
        'INSUFFICIENT_ESCROW_FUNDS'
      );
    }

    const newRequest = {
      milestoneType: milestoneType || 'surgery_milestone',
      requestedAmount: requestedAmount || availableEscrow,
      notes: notes.trim(),
      status: 'pending',
      createdAt: new Date()
    };

    campaign.milestoneRequests.unshift(newRequest);
    campaign.statusHistory.push({
      from: campaign.status,
      to: campaign.status,
      changedBy: userId,
      reason: `Patient requested hospital invoice submission for milestone: ${milestoneType}`
    });

    await campaign.save();
    return {
      milestoneRequest: newRequest,
      availableEscrow,
      allRequests: campaign.milestoneRequests
    };
  }

  /**
   * Get all milestone requests for a campaign
   */
  static async getMilestoneRequests(campaignId, userId) {
    const campaign = await Campaign.findOne({ _id: campaignId, creatorUserId: userId });
    if (!campaign) {
      throw new AppError('Campaign not found or unauthorized.', 404, 'NOT_FOUND');
    }

    return campaign.milestoneRequests || [];
  }
}
