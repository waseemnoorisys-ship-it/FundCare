/**
 * Simplified User Roles across CrowdFundCare
 * Zero NGO overhead - direct focus on Patient, Hospital, and Donors
 */
export const ROLES = {
  // Direct Users
  PATIENT: 'patient',
  DONOR: 'donor',

  // Organization
  HOSPITAL: 'hospital',

  // Platform Team
  SUPER_ADMIN: 'super_admin',
  CAMPAIGN_CHECKER: 'campaign_checker',
  FINANCE: 'finance'
};

export const ALL_ROLES = Object.values(ROLES);

export const ADMIN_ROLES = [
  ROLES.SUPER_ADMIN,
  ROLES.CAMPAIGN_CHECKER,
  ROLES.FINANCE
];
