import { AdminAuditLog, HospitalPayout, Hospital } from './admin.model.js';
import { Campaign } from '../campaigns/campaigns.model.js';
import { User } from '../auth/auth.model.js';
import { Donation } from '../donations/donations.model.js';
import { Document } from '../documents/documents.model.js';
import { AppError } from '../../shared/errors/AppError.js';
import { ROLES } from '../../shared/permissions/roles.js';
import crypto from 'crypto';

export class AdminService {
  /**
   * Universal Audit Logger helper
   * Call whenever an administrative state mutation occurs
   */
  static async logAction({
    adminUserId,
    adminName,
    adminRole,
    action,
    targetEntity,
    targetId,
    reasonOrNotes = '',
    previousState = null,
    newState = null,
    ipAddress = null
  }) {
    try {
      const log = await AdminAuditLog.create({
        adminUserId,
        adminName: adminName || 'Admin User',
        adminRole,
        action,
        targetEntity,
        targetId,
        reasonOrNotes,
        previousState,
        newState,
        ipAddress,
        timestamp: new Date()
      });
      return log;
    } catch (err) {
      console.error('Failed to write AdminAuditLog:', err);
      // Non-blocking so main operation completes, but logged
      return null;
    }
  }

  /**
   * GET /api/v1/admin/overview-stats
   * Real-time platform metrics for dashboard display
   */
  static async getOverviewStats() {
    const now = new Date();

    // 1. Campaign state tallies
    const [
      pendingReviewsCount,
      activeLiveCount,
      goalReachedCount,
      closedCount
    ] = await Promise.all([
      Campaign.countDocuments({ status: { $in: ['awaiting_platform', 'awaiting_hospital'] } }),
      Campaign.countDocuments({ status: 'live' }),
      Campaign.countDocuments({ status: 'goal_reached' }),
      Campaign.countDocuments({ status: 'closed' })
    ]);

    // 2. Financial & Escrow pool aggregations across all campaigns
    const financialAggregation = await Campaign.aggregate([
      {
        $group: {
          _id: null,
          totalRaised: { $sum: '$raisedAmount' },
          totalDisbursed: { $sum: { $ifNull: ['$disbursedAmount', 0] } }
        }
      }
    ]);

    const totalRaisedPaise = financialAggregation.length > 0 ? financialAggregation[0].totalRaised : 0;
    const totalDisbursedPaise = financialAggregation.length > 0 ? financialAggregation[0].totalDisbursed : 0;
    const totalEscrowBalancePaise = Math.max(0, totalRaisedPaise - totalDisbursedPaise);

    // 3. User demographics & security lock tallies
    const [
      totalDonorsCount,
      totalPatientsCount,
      lockedAccountsCount
    ] = await Promise.all([
      User.countDocuments({ role: ROLES.DONOR }),
      User.countDocuments({ role: ROLES.PATIENT }),
      User.countDocuments({
        $or: [
          { lockUntil: { $gt: now } },
          { failedLoginAttempts: { $gte: 5 } }
        ]
      })
    ]);

    // 4. Latest 5 audit log activities
    const recentActivity = await AdminAuditLog.find()
      .sort({ timestamp: -1 })
      .limit(5)
      .lean();

    return {
      campaigns: {
        pendingReviews: pendingReviewsCount,
        activeLive: activeLiveCount,
        goalReached: goalReachedCount,
        closed: closedCount,
        totalLivesImpacted: goalReachedCount + activeLiveCount
      },
      escrow: {
        totalRaised: totalRaisedPaise,
        totalDisbursedToHospitals: totalDisbursedPaise,
        currentEscrowBalance: totalEscrowBalancePaise,
        currency: 'INR'
      },
      users: {
        totalDonors: totalDonorsCount,
        totalPatients: totalPatientsCount,
        lockedAccounts: lockedAccountsCount
      },
      recentActivity
    };
  }

  /**
   * GET /api/v1/admin/audit-logs
   * Searchable and paginated audit history
   */
  static async getAuditLogs(filters = {}) {
    const {
      page = 1,
      limit = 20,
      action,
      adminUserId,
      targetEntity,
      startDate,
      endDate
    } = filters;

    const query = {};

    if (action) {
      query.action = action;
    }
    if (adminUserId) {
      query.adminUserId = adminUserId;
    }
    if (targetEntity) {
      query.targetEntity = targetEntity;
    }

    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AdminAuditLog.find(query)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .populate('adminUserId', 'name email role')
        .lean(),
      AdminAuditLog.countDocuments(query)
    ]);

    return {
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    };
  }

  /**
   * Phase 2: GET /api/v1/admin/campaigns
   * List campaigns for review queue with filters and pagination
   */
  static async getAdminCampaigns(filters = {}) {
    const {
      page = 1,
      limit = 15,
      status,
      category,
      search
    } = filters;

    const query = {};

    if (status) {
      if (status === 'pending') {
        query.status = { $in: ['awaiting_platform', 'awaiting_hospital'] };
      } else {
        query.status = status;
      }
    }

    if (category) {
      query.category = new RegExp(category, 'i');
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { title: searchRegex },
        { beneficiaryName: searchRegex },
        { hospitalName: searchRegex },
        { diagnosis: searchRegex }
      ];
    }

    const skip = (page - 1) * limit;

    const [campaigns, total] = await Promise.all([
      Campaign.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('creatorUserId', 'name phone email role')
        .lean(),
      Campaign.countDocuments(query)
    ]);

    return {
      campaigns,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    };
  }

  /**
   * Phase 2: GET /api/v1/admin/campaigns/:id
   * Deep inspection of patient case and uploaded hospital documents
   */
  static async getAdminCampaignById(campaignId) {
    const campaign = await Campaign.findById(campaignId)
      .populate('creatorUserId', 'name phone email role')
      .populate('documents')
      .populate('statusHistory.changedBy', 'name email role');

    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    return campaign;
  }

  

  /**
   * Admin: Create a new campaign directly (CRUD - Create)
   */
  static async createAdminCampaign(data, adminUser, ipAddress = null) {
    const slug = (data.beneficiaryName || 'campaign').toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4);

    const campaign = await Campaign.create({
      creatorUserId: adminUser._id,
      title: data.title || `Support ${data.beneficiaryName}'s Medical Treatment`,
      beneficiaryName: data.beneficiaryName,
      beneficiaryAge: data.beneficiaryAge || 0,
      relationship: data.relationship || 'other',
      hospitalName: data.hospitalName || 'CareFund Empanelled Hospital',
      diagnosis: data.diagnosis || '',
      category: data.category || 'Emergency ICU & Trauma',
      targetAmount: data.targetAmount || 10000000,
      story: data.story || 'Patient undergoing critical medical intervention requiring immediate crowdfunding support.',
      images: data.images || ['https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800'],
      status: data.status || 'awaiting_platform',
      slug,
      statusHistory: [
        {
          from: 'none',
          to: data.status || 'awaiting_platform',
          changedBy: adminUser._id,
          reason: 'Created directly by Admin staff'
        }
      ]
    });

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_create_campaign',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: `Campaign created by admin for ${data.beneficiaryName}`,
      previousState: null,
      newState: { status: campaign.status, targetAmount: campaign.targetAmount },
      ipAddress
    });

    return campaign;
  }

  /**
   * Admin: Update any campaign details (CRUD - Update)
   */
  static async updateAdminCampaign(campaignId, data, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    const previousState = {
      title: campaign.title,
      beneficiaryName: campaign.beneficiaryName,
      targetAmount: campaign.targetAmount,
      hospitalName: campaign.hospitalName,
      status: campaign.status
    };

    if (data.title !== undefined) campaign.title = data.title;
    if (data.beneficiaryName !== undefined) campaign.beneficiaryName = data.beneficiaryName;
    if (data.beneficiaryAge !== undefined) campaign.beneficiaryAge = data.beneficiaryAge;
    if (data.hospitalName !== undefined) campaign.hospitalName = data.hospitalName;
    if (data.diagnosis !== undefined) campaign.diagnosis = data.diagnosis;
    if (data.category !== undefined) campaign.category = data.category;
    if (data.targetAmount !== undefined) campaign.targetAmount = data.targetAmount;
    if (data.story !== undefined) campaign.story = data.story;
    if (data.status !== undefined && data.status !== campaign.status) {
      campaign.statusHistory.push({
        from: campaign.status,
        to: data.status,
        changedBy: adminUser._id,
        reason: data.reason || 'Status updated by Admin'
      });
      campaign.status = data.status;
    }

    await campaign.save();

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_update_campaign',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: data.reason || 'Admin updated campaign details',
      previousState,
      newState: {
        title: campaign.title,
        beneficiaryName: campaign.beneficiaryName,
        targetAmount: campaign.targetAmount,
        hospitalName: campaign.hospitalName,
        status: campaign.status
      },
      ipAddress
    });

    return campaign;
  }

  /**
   * Admin: Delete or archive a campaign (CRUD - Delete)
   */
  static async deleteAdminCampaign(campaignId, reason, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    if (campaign.raisedAmount > 0) {
      const previousStatus = campaign.status;
      campaign.status = 'cancelled';
      campaign.statusHistory.push({
        from: previousStatus,
        to: 'cancelled',
        changedBy: adminUser._id,
        reason: reason || 'Campaign cancelled by admin (funds protected in escrow)'
      });
      await campaign.save();
    } else {
      await Campaign.deleteOne({ _id: campaign._id });
    }

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_delete_campaign',
      targetEntity: 'campaign',
      targetId: campaignId,
      reasonOrNotes: reason || 'Campaign deleted/cancelled by admin',
      previousState: { status: campaign.status, raisedAmount: campaign.raisedAmount },
      newState: { status: 'deleted_or_cancelled' },
      ipAddress
    });

    return { message: 'Campaign successfully removed/cancelled.' };
  }

  /**
   * Phase 2: POST /api/v1/admin/campaigns/:id/approve
   * Transition campaign to 'live' and log immutable audit record
   */
  static async approveCampaign(campaignId, { verificationNotes = '', category }, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    const previousStatus = campaign.status;

    // Generate unique slug if not present
    if (!campaign.slug) {
      const baseName = (campaign.beneficiaryName || 'patient').toLowerCase().replace(/[^a-z0-9]/g, '-');
      const baseDiagnosis = (campaign.diagnosis || 'medical').toLowerCase().replace(/[^a-z0-9]/g, '-');
      const randomHex = crypto.randomBytes(3).toString('hex');
      campaign.slug = `${baseName}-${baseDiagnosis}-${randomHex}`;
    }

    campaign.status = 'live';
    if (category) {
      campaign.category = category;
    }

    // Append to status history
    campaign.statusHistory.push({
      from: previousStatus,
      to: 'live',
      changedBy: adminUser._id,
      reason: verificationNotes || 'Verified and approved for public portal',
      timestamp: new Date()
    });

    campaign.issueNotes = ''; // Clear prior rejection notes
    await campaign.save();

    // Write audit log
    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'CAMPAIGN_APPROVED',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: verificationNotes || 'Campaign published live',
      previousState: { status: previousStatus },
      newState: { status: 'live', slug: campaign.slug },
      ipAddress
    });

    return campaign;
  }

  

  /**
   * Admin: Create a new campaign directly (CRUD - Create)
   */
  static async createAdminCampaign(data, adminUser, ipAddress = null) {
    const slug = (data.beneficiaryName || 'campaign').toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4);

    const campaign = await Campaign.create({
      creatorUserId: adminUser._id,
      title: data.title || `Support ${data.beneficiaryName}'s Medical Treatment`,
      beneficiaryName: data.beneficiaryName,
      beneficiaryAge: data.beneficiaryAge || 0,
      relationship: data.relationship || 'other',
      hospitalName: data.hospitalName || 'CareFund Empanelled Hospital',
      diagnosis: data.diagnosis || '',
      category: data.category || 'Emergency ICU & Trauma',
      targetAmount: data.targetAmount || 10000000,
      story: data.story || 'Patient undergoing critical medical intervention requiring immediate crowdfunding support.',
      images: data.images || ['https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800'],
      status: data.status || 'awaiting_platform',
      slug,
      statusHistory: [
        {
          from: 'none',
          to: data.status || 'awaiting_platform',
          changedBy: adminUser._id,
          reason: 'Created directly by Admin staff'
        }
      ]
    });

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_create_campaign',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: `Campaign created by admin for ${data.beneficiaryName}`,
      previousState: null,
      newState: { status: campaign.status, targetAmount: campaign.targetAmount },
      ipAddress
    });

    return campaign;
  }

  /**
   * Admin: Update any campaign details (CRUD - Update)
   */
  static async updateAdminCampaign(campaignId, data, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    const previousState = {
      title: campaign.title,
      beneficiaryName: campaign.beneficiaryName,
      targetAmount: campaign.targetAmount,
      hospitalName: campaign.hospitalName,
      status: campaign.status
    };

    if (data.title !== undefined) campaign.title = data.title;
    if (data.beneficiaryName !== undefined) campaign.beneficiaryName = data.beneficiaryName;
    if (data.beneficiaryAge !== undefined) campaign.beneficiaryAge = data.beneficiaryAge;
    if (data.hospitalName !== undefined) campaign.hospitalName = data.hospitalName;
    if (data.diagnosis !== undefined) campaign.diagnosis = data.diagnosis;
    if (data.category !== undefined) campaign.category = data.category;
    if (data.targetAmount !== undefined) campaign.targetAmount = data.targetAmount;
    if (data.story !== undefined) campaign.story = data.story;
    if (data.status !== undefined && data.status !== campaign.status) {
      campaign.statusHistory.push({
        from: campaign.status,
        to: data.status,
        changedBy: adminUser._id,
        reason: data.reason || 'Status updated by Admin'
      });
      campaign.status = data.status;
    }

    await campaign.save();

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_update_campaign',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: data.reason || 'Admin updated campaign details',
      previousState,
      newState: {
        title: campaign.title,
        beneficiaryName: campaign.beneficiaryName,
        targetAmount: campaign.targetAmount,
        hospitalName: campaign.hospitalName,
        status: campaign.status
      },
      ipAddress
    });

    return campaign;
  }

  /**
   * Admin: Delete or archive a campaign (CRUD - Delete)
   */
  static async deleteAdminCampaign(campaignId, reason, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    if (campaign.raisedAmount > 0) {
      const previousStatus = campaign.status;
      campaign.status = 'cancelled';
      campaign.statusHistory.push({
        from: previousStatus,
        to: 'cancelled',
        changedBy: adminUser._id,
        reason: reason || 'Campaign cancelled by admin (funds protected in escrow)'
      });
      await campaign.save();
    } else {
      await Campaign.deleteOne({ _id: campaign._id });
    }

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_delete_campaign',
      targetEntity: 'campaign',
      targetId: campaignId,
      reasonOrNotes: reason || 'Campaign deleted/cancelled by admin',
      previousState: { status: campaign.status, raisedAmount: campaign.raisedAmount },
      newState: { status: 'deleted_or_cancelled' },
      ipAddress
    });

    return { message: 'Campaign successfully removed/cancelled.' };
  }

  /**
   * Phase 2: POST /api/v1/admin/campaigns/:id/reject
   * Reject or request fixes from patient
   */
  static async rejectCampaign(campaignId, { action, reason }, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    const previousStatus = campaign.status;
    campaign.status = action; // 'needs_fix' or 'hospital_rejected'
    campaign.issueNotes = reason;

    campaign.statusHistory.push({
      from: previousStatus,
      to: action,
      changedBy: adminUser._id,
      reason,
      timestamp: new Date()
    });

    await campaign.save();

    // Write audit log
    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'CAMPAIGN_REJECTED',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: reason,
      previousState: { status: previousStatus },
      newState: { status: action, issueNotes: reason },
      ipAddress
    });

    return campaign;
  }

  

  /**
   * Admin: Create a new campaign directly (CRUD - Create)
   */
  static async createAdminCampaign(data, adminUser, ipAddress = null) {
    const slug = (data.beneficiaryName || 'campaign').toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4);

    const campaign = await Campaign.create({
      creatorUserId: adminUser._id,
      title: data.title || `Support ${data.beneficiaryName}'s Medical Treatment`,
      beneficiaryName: data.beneficiaryName,
      beneficiaryAge: data.beneficiaryAge || 0,
      relationship: data.relationship || 'other',
      hospitalName: data.hospitalName || 'CareFund Empanelled Hospital',
      diagnosis: data.diagnosis || '',
      category: data.category || 'Emergency ICU & Trauma',
      targetAmount: data.targetAmount || 10000000,
      story: data.story || 'Patient undergoing critical medical intervention requiring immediate crowdfunding support.',
      images: data.images || ['https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800'],
      status: data.status || 'awaiting_platform',
      slug,
      statusHistory: [
        {
          from: 'none',
          to: data.status || 'awaiting_platform',
          changedBy: adminUser._id,
          reason: 'Created directly by Admin staff'
        }
      ]
    });

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_create_campaign',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: `Campaign created by admin for ${data.beneficiaryName}`,
      previousState: null,
      newState: { status: campaign.status, targetAmount: campaign.targetAmount },
      ipAddress
    });

    return campaign;
  }

  /**
   * Admin: Update any campaign details (CRUD - Update)
   */
  static async updateAdminCampaign(campaignId, data, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    const previousState = {
      title: campaign.title,
      beneficiaryName: campaign.beneficiaryName,
      targetAmount: campaign.targetAmount,
      hospitalName: campaign.hospitalName,
      status: campaign.status
    };

    if (data.title !== undefined) campaign.title = data.title;
    if (data.beneficiaryName !== undefined) campaign.beneficiaryName = data.beneficiaryName;
    if (data.beneficiaryAge !== undefined) campaign.beneficiaryAge = data.beneficiaryAge;
    if (data.hospitalName !== undefined) campaign.hospitalName = data.hospitalName;
    if (data.diagnosis !== undefined) campaign.diagnosis = data.diagnosis;
    if (data.category !== undefined) campaign.category = data.category;
    if (data.targetAmount !== undefined) campaign.targetAmount = data.targetAmount;
    if (data.story !== undefined) campaign.story = data.story;
    if (data.status !== undefined && data.status !== campaign.status) {
      campaign.statusHistory.push({
        from: campaign.status,
        to: data.status,
        changedBy: adminUser._id,
        reason: data.reason || 'Status updated by Admin'
      });
      campaign.status = data.status;
    }

    await campaign.save();

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_update_campaign',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: data.reason || 'Admin updated campaign details',
      previousState,
      newState: {
        title: campaign.title,
        beneficiaryName: campaign.beneficiaryName,
        targetAmount: campaign.targetAmount,
        hospitalName: campaign.hospitalName,
        status: campaign.status
      },
      ipAddress
    });

    return campaign;
  }

  /**
   * Admin: Delete or archive a campaign (CRUD - Delete)
   */
  static async deleteAdminCampaign(campaignId, reason, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    if (campaign.raisedAmount > 0) {
      const previousStatus = campaign.status;
      campaign.status = 'cancelled';
      campaign.statusHistory.push({
        from: previousStatus,
        to: 'cancelled',
        changedBy: adminUser._id,
        reason: reason || 'Campaign cancelled by admin (funds protected in escrow)'
      });
      await campaign.save();
    } else {
      await Campaign.deleteOne({ _id: campaign._id });
    }

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_delete_campaign',
      targetEntity: 'campaign',
      targetId: campaignId,
      reasonOrNotes: reason || 'Campaign deleted/cancelled by admin',
      previousState: { status: campaign.status, raisedAmount: campaign.raisedAmount },
      newState: { status: 'deleted_or_cancelled' },
      ipAddress
    });

    return { message: 'Campaign successfully removed/cancelled.' };
  }

  /**
   * Phase 2: PATCH /api/v1/admin/campaigns/:id/feature
   * Toggle featured placement on landing page
   */
  static async featureCampaign(campaignId, isFeatured, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    const previousFeatured = campaign.isFeatured || false;
    campaign.isFeatured = Boolean(isFeatured);
    await campaign.save();

    // Write audit log
    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'CAMPAIGN_FEATURED',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: `isFeatured updated to ${isFeatured}`,
      previousState: { isFeatured: previousFeatured },
      newState: { isFeatured: campaign.isFeatured },
      ipAddress
    });

    return campaign;
  }

  /**
   * Admin: Create a new campaign directly (CRUD - Create)
   */
  static async createAdminCampaign(data, adminUser, ipAddress = null) {
    const slug = (data.beneficiaryName || 'campaign').toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4);

    const campaign = await Campaign.create({
      creatorUserId: adminUser._id,
      title: data.title || ('Support ' + data.beneficiaryName + "'s Medical Treatment"),
      beneficiaryName: data.beneficiaryName,
      beneficiaryAge: data.beneficiaryAge || 0,
      relationship: data.relationship || 'other',
      hospitalName: data.hospitalName || 'CareFund Empanelled Hospital',
      diagnosis: data.diagnosis || '',
      category: data.category || 'Emergency ICU & Trauma',
      targetAmount: data.targetAmount || 10000000,
      story: data.story || 'Patient undergoing critical medical intervention requiring immediate crowdfunding support.',
      images: data.images || ['https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800'],
      status: data.status || 'awaiting_platform',
      slug,
      statusHistory: [
        {
          from: 'none',
          to: data.status || 'awaiting_platform',
          changedBy: adminUser._id,
          reason: 'Created directly by Admin staff'
        }
      ]
    });

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_create_campaign',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: 'Campaign created by admin for ' + data.beneficiaryName,
      previousState: null,
      newState: { status: campaign.status, targetAmount: campaign.targetAmount },
      ipAddress
    });

    return campaign;
  }

  /**
   * Admin: Update any campaign details (CRUD - Update)
   */
  static async updateAdminCampaign(campaignId, data, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    const previousState = {
      title: campaign.title,
      beneficiaryName: campaign.beneficiaryName,
      targetAmount: campaign.targetAmount,
      hospitalName: campaign.hospitalName,
      status: campaign.status
    };

    if (data.title !== undefined) campaign.title = data.title;
    if (data.beneficiaryName !== undefined) campaign.beneficiaryName = data.beneficiaryName;
    if (data.beneficiaryAge !== undefined) campaign.beneficiaryAge = data.beneficiaryAge;
    if (data.hospitalName !== undefined) campaign.hospitalName = data.hospitalName;
    if (data.diagnosis !== undefined) campaign.diagnosis = data.diagnosis;
    if (data.category !== undefined) campaign.category = data.category;
    if (data.targetAmount !== undefined) campaign.targetAmount = data.targetAmount;
    if (data.story !== undefined) campaign.story = data.story;
    if (data.status !== undefined && data.status !== campaign.status) {
      campaign.statusHistory.push({
        from: campaign.status,
        to: data.status,
        changedBy: adminUser._id,
        reason: data.reason || 'Status updated by Admin'
      });
      campaign.status = data.status;
    }

    await campaign.save();

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_update_campaign',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: data.reason || 'Admin updated campaign details',
      previousState,
      newState: {
        title: campaign.title,
        beneficiaryName: campaign.beneficiaryName,
        targetAmount: campaign.targetAmount,
        hospitalName: campaign.hospitalName,
        status: campaign.status
      },
      ipAddress
    });

    return campaign;
  }

  /**
   * Admin: Delete or archive a campaign (CRUD - Delete)
   */
  static async deleteAdminCampaign(campaignId, reason, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    if (campaign.raisedAmount > 0) {
      const previousStatus = campaign.status;
      campaign.status = 'cancelled';
      campaign.statusHistory.push({
        from: previousStatus,
        to: 'cancelled',
        changedBy: adminUser._id,
        reason: reason || 'Campaign cancelled by admin (funds protected in escrow)'
      });
      await campaign.save();
    } else {
      await Campaign.deleteOne({ _id: campaign._id });
    }

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_delete_campaign',
      targetEntity: 'campaign',
      targetId: campaignId,
      reasonOrNotes: reason || 'Campaign deleted/cancelled by admin',
      previousState: { status: campaign.status, raisedAmount: campaign.raisedAmount },
      newState: { status: 'deleted_or_cancelled' },
      ipAddress
    });

    return { message: 'Campaign successfully removed/cancelled.' };
  }

  

  /**
   * Admin: Create a new campaign directly (CRUD - Create)
   */
  static async createAdminCampaign(data, adminUser, ipAddress = null) {
    const slug = (data.beneficiaryName || 'campaign').toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4);

    const campaign = await Campaign.create({
      creatorUserId: adminUser._id,
      title: data.title || `Support ${data.beneficiaryName}'s Medical Treatment`,
      beneficiaryName: data.beneficiaryName,
      beneficiaryAge: data.beneficiaryAge || 0,
      relationship: data.relationship || 'other',
      hospitalName: data.hospitalName || 'CareFund Empanelled Hospital',
      diagnosis: data.diagnosis || '',
      category: data.category || 'Emergency ICU & Trauma',
      targetAmount: data.targetAmount || 10000000,
      story: data.story || 'Patient undergoing critical medical intervention requiring immediate crowdfunding support.',
      images: data.images || ['https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800'],
      status: data.status || 'awaiting_platform',
      slug,
      statusHistory: [
        {
          from: 'none',
          to: data.status || 'awaiting_platform',
          changedBy: adminUser._id,
          reason: 'Created directly by Admin staff'
        }
      ]
    });

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_create_campaign',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: `Campaign created by admin for ${data.beneficiaryName}`,
      previousState: null,
      newState: { status: campaign.status, targetAmount: campaign.targetAmount },
      ipAddress
    });

    return campaign;
  }

  /**
   * Admin: Update any campaign details (CRUD - Update)
   */
  static async updateAdminCampaign(campaignId, data, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    const previousState = {
      title: campaign.title,
      beneficiaryName: campaign.beneficiaryName,
      targetAmount: campaign.targetAmount,
      hospitalName: campaign.hospitalName,
      status: campaign.status
    };

    if (data.title !== undefined) campaign.title = data.title;
    if (data.beneficiaryName !== undefined) campaign.beneficiaryName = data.beneficiaryName;
    if (data.beneficiaryAge !== undefined) campaign.beneficiaryAge = data.beneficiaryAge;
    if (data.hospitalName !== undefined) campaign.hospitalName = data.hospitalName;
    if (data.diagnosis !== undefined) campaign.diagnosis = data.diagnosis;
    if (data.category !== undefined) campaign.category = data.category;
    if (data.targetAmount !== undefined) campaign.targetAmount = data.targetAmount;
    if (data.story !== undefined) campaign.story = data.story;
    if (data.status !== undefined && data.status !== campaign.status) {
      campaign.statusHistory.push({
        from: campaign.status,
        to: data.status,
        changedBy: adminUser._id,
        reason: data.reason || 'Status updated by Admin'
      });
      campaign.status = data.status;
    }

    await campaign.save();

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_update_campaign',
      targetEntity: 'campaign',
      targetId: campaign._id,
      reasonOrNotes: data.reason || 'Admin updated campaign details',
      previousState,
      newState: {
        title: campaign.title,
        beneficiaryName: campaign.beneficiaryName,
        targetAmount: campaign.targetAmount,
        hospitalName: campaign.hospitalName,
        status: campaign.status
      },
      ipAddress
    });

    return campaign;
  }

  /**
   * Admin: Delete or archive a campaign (CRUD - Delete)
   */
  static async deleteAdminCampaign(campaignId, reason, adminUser, ipAddress = null) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    if (campaign.raisedAmount > 0) {
      const previousStatus = campaign.status;
      campaign.status = 'cancelled';
      campaign.statusHistory.push({
        from: previousStatus,
        to: 'cancelled',
        changedBy: adminUser._id,
        reason: reason || 'Campaign cancelled by admin (funds protected in escrow)'
      });
      await campaign.save();
    } else {
      await Campaign.deleteOne({ _id: campaign._id });
    }

    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'admin_delete_campaign',
      targetEntity: 'campaign',
      targetId: campaignId,
      reasonOrNotes: reason || 'Campaign deleted/cancelled by admin',
      previousState: { status: campaign.status, raisedAmount: campaign.raisedAmount },
      newState: { status: 'deleted_or_cancelled' },
      ipAddress
    });

    return { message: 'Campaign successfully removed/cancelled.' };
  }

  /**
   * Phase 3: GET /api/v1/admin/escrow/summary
   * Overall platform escrow pool health metrics
   */
  static async getEscrowSummary() {
    const [campaignAgg, requestedPayoutsAgg, processedPayoutsAgg] = await Promise.all([
      Campaign.aggregate([
        {
          $group: {
            _id: null,
            totalRaised: { $sum: '$raisedAmount' },
            totalDisbursed: { $sum: { $ifNull: ['$disbursedAmount', 0] } }
          }
        }
      ]),
      HospitalPayout.aggregate([
        { $match: { status: 'requested' } },
        {
          $group: {
            _id: null,
            totalPendingAmount: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        }
      ]),
      HospitalPayout.aggregate([
        { $match: { status: 'processed' } },
        {
          $group: {
            _id: null,
            totalProcessedAmount: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const totalRaised = campaignAgg[0]?.totalRaised || 0;
    const totalDisbursed = campaignAgg[0]?.totalDisbursed || 0;
    const currentVaultBalance = Math.max(0, totalRaised - totalDisbursed);

    const pendingRequestsCount = requestedPayoutsAgg[0]?.count || 0;
    const pendingRequestsAmount = requestedPayoutsAgg[0]?.totalPendingAmount || 0;

    const completedWiresCount = processedPayoutsAgg[0]?.count || 0;
    const completedWiresAmount = processedPayoutsAgg[0]?.totalProcessedAmount || 0;

    return {
      vault: {
        totalRaisedPaise: totalRaised,
        totalDisbursedPaise: totalDisbursed,
        currentBalancePaise: currentVaultBalance,
        currency: 'INR'
      },
      pendingDisbursements: {
        count: pendingRequestsCount,
        totalAmountPaise: pendingRequestsAmount
      },
      completedDisbursements: {
        count: completedWiresCount,
        totalAmountPaise: completedWiresAmount
      }
    };
  }

  /**
   * Phase 3: GET /api/v1/admin/payouts
   * List hospital payout requests with filters and pagination
   */
  static async getHospitalPayouts(filters = {}) {
    const {
      page = 1,
      limit = 15,
      status,
      campaignId
    } = filters;

    const query = {};
    if (status) query.status = status;
    if (campaignId) query.campaignId = campaignId;

    const skip = (page - 1) * limit;

    const [payouts, total] = await Promise.all([
      HospitalPayout.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('campaignId', 'beneficiaryName hospitalName diagnosis targetAmount raisedAmount disbursedAmount status')
        .populate('requestedBy', 'name email role')
        .populate('authorizedBy', 'name email role')
        .lean(),
      HospitalPayout.countDocuments(query)
    ]);

    return {
      payouts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    };
  }

  /**
   * Phase 3: POST /api/v1/admin/payouts/request
   * Create a disbursement request against verified hospital billing
   */
  static async requestHospitalPayout(payload, adminUser, ipAddress = null) {
    const {
      campaignId,
      amount,
      hospitalName,
      hospitalBankAccount,
      hospitalInvoiceNumber,
      hospitalInvoiceFileUrl
    } = payload;

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    // Check available escrow balance per BR-27
    const currentDisbursed = campaign.disbursedAmount || campaign.hospitalPaidAmount || 0;
    const availableEscrow = Math.max(0, (campaign.raisedAmount || 0) - currentDisbursed);

    if (amount > availableEscrow) {
      throw new AppError(
        `Requested disbursement amount (₹${amount / 100}) exceeds available campaign escrow balance (₹${availableEscrow / 100}).`,
        400,
        'INSUFFICIENT_ESCROW_BALANCE'
      );
    }

    const bankDetails = hospitalBankAccount || {
      accountNumberMasked: 'XXXX-9842',
      ifscCode: 'HDFC0001234',
      bankName: 'HDFC Bank Corporate'
    };

    const payout = await HospitalPayout.create({
      campaignId: campaign._id,
      hospitalName: hospitalName || campaign.hospitalName,
      hospitalBankAccount: bankDetails,
      amount,
      hospitalInvoiceNumber,
      hospitalInvoiceFileUrl,
      status: 'requested',
      requestedBy: adminUser._id
    });

    // Write audit log
    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'PAYOUT_REQUESTED',
      targetEntity: 'payout',
      targetId: payout._id,
      reasonOrNotes: `Hospital payout requested for ₹${amount / 100} against invoice ${hospitalInvoiceNumber}`,
      previousState: null,
      newState: { status: 'requested', amount },
      ipAddress
    });

    return payout;
  }

  /**
   * Phase 3: POST /api/v1/admin/payouts/:id/release
   * Confirm direct wire transfer with NEFT/RTGS UTR
   */
  static async releaseHospitalPayout(payoutId, { bankUtrReference, disbursementDate }, adminUser, ipAddress = null) {
    const payout = await HospitalPayout.findById(payoutId);
    if (!payout) {
      throw new AppError('Hospital payout record not found.', 404, 'PAYOUT_NOT_FOUND');
    }

    if (payout.status === 'processed') {
      throw new AppError('This payout has already been processed and disbursed.', 400, 'PAYOUT_ALREADY_PROCESSED');
    }

    const campaign = await Campaign.findById(payout.campaignId);
    if (!campaign) {
      throw new AppError('Associated campaign not found.', 404, 'CAMPAIGN_NOT_FOUND');
    }

    const previousStatus = payout.status;

    // Update payout state
    payout.status = 'processed';
    payout.bankUtrReference = bankUtrReference;
    payout.authorizedBy = adminUser._id;
    payout.disbursedAt = disbursementDate ? new Date(disbursementDate) : new Date();
    await payout.save();

    // Update campaign ledger atomically
    campaign.disbursedAmount = (campaign.disbursedAmount || 0) + payout.amount;
    campaign.hospitalPaidAmount = (campaign.hospitalPaidAmount || 0) + payout.amount;
    await campaign.save();

    // Write audit log
    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'PAYOUT_RELEASED',
      targetEntity: 'payout',
      targetId: payout._id,
      reasonOrNotes: `Direct hospital wire confirmed via UTR ${bankUtrReference}`,
      previousState: { status: previousStatus },
      newState: { status: 'processed', bankUtrReference, disbursedAt: payout.disbursedAt },
      ipAddress
    });

    return { payout, campaign };
  }

  /**
   * Phase 4: GET /api/v1/admin/users
   * Search, filter, and paginate platform users
   */
  static async getUsers(filters = {}) {
    const {
      page = 1,
      limit = 15,
      role,
      status,
      search,
      isLocked
    } = filters;

    const query = {};
    const now = new Date();

    if (role) query.role = role;
    if (status) query.status = status;

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex }
      ];
    }

    if (typeof isLocked === 'boolean') {
      if (isLocked) {
        query.$or = [
          { lockUntil: { $gt: now } },
          { failedLoginAttempts: { $gte: 5 } }
        ];
      } else {
        query.$and = [
          { $or: [{ lockUntil: null }, { lockUntil: { $lte: now } }] },
          { failedLoginAttempts: { $lt: 5 } }
        ];
      }
    }

    const skip = (page - 1) * limit;

    const [rawUsers, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query)
    ]);

    const users = rawUsers.map((u) => ({
      ...u,
      isLocked: Boolean((u.lockUntil && new Date(u.lockUntil) > now) || (u.failedLoginAttempts >= 5))
    }));

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    };
  }

  /**
   * Phase 4: POST /api/v1/admin/users/:id/unlock
   * Clear failed login count and lockout timer
   */
  static async unlockUser(userId, adminUser, ipAddress = null) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
    }

    const previousState = {
      failedLoginAttempts: user.failedLoginAttempts || 0,
      lockUntil: user.lockUntil || null
    };

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    // Write audit log
    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: 'USER_UNLOCKED',
      targetEntity: 'user',
      targetId: user._id,
      reasonOrNotes: `Account lockout cleared for ${user.email || user.phone || user.name}`,
      previousState,
      newState: { failedLoginAttempts: 0, lockUntil: null },
      ipAddress
    });

    const userObj = user.toObject();
    delete userObj.passwordHash;
    return { ...userObj, isLocked: false };
  }

  /**
   * Phase 4: POST /api/v1/admin/users/:id/status
   * Modify user status or promote/demote roles
   */
  static async updateUserStatus(userId, { status, role, reason = '' }, adminUser, ipAddress = null) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
    }

    if (adminUser._id.toString() === userId.toString() && status === 'blocked') {
      throw new AppError('You cannot block your own admin account.', 400, 'SELF_BLOCK_PROHIBITED');
    }

    const previousState = {
      status: user.status,
      role: user.role
    };

    if (status) user.status = status;
    if (role) user.role = role;
    await user.save();

    const auditAction = status === 'blocked' ? 'USER_BLOCKED' : role ? 'USER_ROLE_CHANGED' : 'USER_ROLE_CHANGED';

    // Write audit log
    await AdminService.logAction({
      adminUserId: adminUser._id,
      adminName: adminUser.name,
      adminRole: adminUser.role,
      action: auditAction,
      targetEntity: 'user',
      targetId: user._id,
      reasonOrNotes: reason || `User status set to ${user.status}, role set to ${user.role}`,
      previousState,
      newState: { status: user.status, role: user.role },
      ipAddress
    });

    const userObj = user.toObject();
    delete userObj.passwordHash;
    return userObj;
  }
}
