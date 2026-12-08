import { PatientProfile } from './patients.model.js';
import { Campaign } from '../campaigns/campaigns.model.js';
import mongoose from 'mongoose';

export class PatientsService {
  /**
   * Get patient profile for the current user (PAT-01)
   */
  static async getProfile(userId) {
    const profile = await PatientProfile.findOne({ userId });
    return profile;
  }

  /**
   * Upsert patient profile details (PAT-01, PAT-03)
   */
  static async updateProfile(userId, { name, city, role, isGuardian }) {
    const profile = await PatientProfile.findOneAndUpdate(
      { userId },
      {
        $set: {
          name,
          city,
          role,
          isGuardian
        }
      },
      { new: true, upsert: true, runValidators: true }
    );

    return profile;
  }

  /**
   * Evaluate Home Tracker State for Patient (PAT-05, PAT-S04)
   * Deterministic status and single next action
   */
  static async getHomeState(userId) {
    const profile = await PatientProfile.findOne({ userId });

    // 1. If profile is not yet completed
    if (!profile) {
      return {
        profileCompleted: false,
        state: 'no_profile',
        prompt: 'Please complete your personal profile to start.',
        nextAction: 'complete_profile',
        campaign: null
      };
    }

    // 2. Check for active/draft campaigns in database
    const activeCampaign = await Campaign.findOne({
      creatorUserId: userId,
      status: { $ne: 'closed' }
    }).sort({ createdAt: -1 });

    // 3. No campaign created yet
    if (!activeCampaign) {
      return {
        profileCompleted: true,
        state: 'no_campaign',
        prompt: 'Start a campaign to fund your medical treatment.',
        nextAction: 'create_campaign',
        campaign: null
      };
    }

    // 4. Evaluate dynamic state based on Campaign status (Section 6 State Machines)
    switch (activeCampaign.status) {
      case 'draft':
        return {
          profileCompleted: true,
          state: 'draft',
          prompt: 'You have an unfinished campaign draft.',
          nextAction: 'resume_draft',
          campaign: {
            id: activeCampaign._id,
            status: activeCampaign.status,
            patientName: activeCampaign.patientName,
            goalAmount: activeCampaign.goalAmount
          }
        };

      case 'awaiting_hospital':
        return {
          profileCompleted: true,
          state: 'awaiting_hospital',
          prompt: 'Your treating hospital is currently verifying your admission and cost estimate.',
          nextAction: 'wait',
          campaign: {
            id: activeCampaign._id,
            status: activeCampaign.status,
            patientName: activeCampaign.patientName,
            goalAmount: activeCampaign.goalAmount
          }
        };

      case 'needs_fix':
        return {
          profileCompleted: true,
          state: 'needs_fix',
          prompt: activeCampaign.sentBackBy
            ? `Update requested by ${activeCampaign.sentBackBy}. Please review and update details.`
            : 'Update required on your medical campaign.',
          nextAction: 'edit_campaign',
          campaign: {
            id: activeCampaign._id,
            status: activeCampaign.status,
            patientName: activeCampaign.patientName,
            goalAmount: activeCampaign.goalAmount
          }
        };

      case 'awaiting_platform':
        return {
          profileCompleted: true,
          state: 'awaiting_platform',
          prompt: 'Hospital confirmed! The platform team is reviewing your campaign for final approval.',
          nextAction: 'wait',
          campaign: {
            id: activeCampaign._id,
            status: activeCampaign.status,
            patientName: activeCampaign.patientName,
            goalAmount: activeCampaign.goalAmount
          }
        };

      case 'live':
        return {
          profileCompleted: true,
          state: 'live',
          prompt: 'Your campaign is LIVE and accepting donations!',
          nextAction: 'share_campaign',
          campaign: {
            id: activeCampaign._id,
            status: activeCampaign.status,
            patientName: activeCampaign.patientName,
            goalAmount: activeCampaign.goalAmount,
            slug: activeCampaign.slug
          }
        };

      case 'paused':
        return {
          profileCompleted: true,
          state: 'paused',
          prompt: 'Campaign donations are currently paused.',
          nextAction: 'contact_support',
          campaign: {
            id: activeCampaign._id,
            status: activeCampaign.status
          }
        };

      case 'goal_reached':
        return {
          profileCompleted: true,
          state: 'goal_reached',
          prompt: 'Fundraising goal reached! Payouts to the hospital are underway.',
          nextAction: 'view_updates',
          campaign: {
            id: activeCampaign._id,
            status: activeCampaign.status
          }
        };

      default:
        return {
          profileCompleted: true,
          state: activeCampaign.status,
          prompt: `Campaign status: ${activeCampaign.status}`,
          nextAction: 'view_campaign',
          campaign: {
            id: activeCampaign._id,
            status: activeCampaign.status
          }
        };
    }
  }
}
