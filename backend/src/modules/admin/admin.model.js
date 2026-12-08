import { Schema, model } from 'mongoose';
import { ROLES, ADMIN_ROLES } from '../../shared/permissions/roles.js';

/**
 * 1. Admin Audit Log Schema
 * Records all critical administrative actions (approvals, rejections, payouts, user unlocks)
 */
const adminAuditLogSchema = new Schema(
  {
    adminUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    adminName: {
      type: String,
      required: true,
      trim: true
    },
    adminRole: {
      type: String,
      enum: ADMIN_ROLES,
      required: true,
      index: true
    },
    action: {
      type: String,
      required: true,
      index: true,
      enum: [
        'CAMPAIGN_APPROVED',
        'CAMPAIGN_REJECTED',
        'CAMPAIGN_FEATURED',
        'PAYOUT_REQUESTED',
        'PAYOUT_RELEASED',
        'USER_UNLOCKED',
        'USER_BLOCKED',
        'USER_ROLE_CHANGED',
        'HOSPITAL_ONBOARDED'
      ]
    },
    targetEntity: {
      type: String,
      enum: ['campaign', 'payout', 'user', 'hospital', 'system'],
      required: true,
      index: true
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true
    },
    reasonOrNotes: {
      type: String,
      default: ''
    },
    previousState: {
      type: Schema.Types.Mixed,
      default: null
    },
    newState: {
      type: Schema.Types.Mixed,
      default: null
    },
    ipAddress: {
      type: String,
      default: null
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: false
  }
);

/**
 * 2. Hospital Payout Schema (Escrow Disbursements)
 */
const hospitalPayoutSchema = new Schema(
  {
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
      index: true
    },
    hospitalId: {
      type: Schema.Types.ObjectId,
      ref: 'Hospital',
      default: null,
      index: true
    },
    hospitalName: {
      type: String,
      required: true
    },
    hospitalBankAccount: {
      accountNumberMasked: { type: String, required: true },
      ifscCode: { type: String, required: true },
      bankName: { type: String, required: true }
    },
    amount: {
      type: Number,
      required: true,
      min: 100 // minimum 100 paise (₹1)
    },
    hospitalInvoiceNumber: {
      type: String,
      required: true
    },
    hospitalInvoiceFileUrl: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['requested', 'approved', 'processed', 'rejected'],
      default: 'requested',
      index: true
    },
    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    authorizedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    bankUtrReference: {
      type: String,
      default: null
    },
    disbursedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

/**
 * 3. Hospital Partner Directory Schema
 */
const hospitalSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      index: true
    },
    registrationNumber: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    authorizedBillingAccount: {
      accountHolderName: { type: String, required: true },
      accountNumber: { type: String, required: true },
      ifscCode: { type: String, required: true },
      bankName: { type: String, required: true },
      isVerified: { type: Boolean, default: true }
    },
    contactPerson: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      designation: { type: String, default: 'Billing Desk Manager' }
    },
    status: {
      type: String,
      enum: ['active', 'pending_verification', 'suspended'],
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

export const AdminAuditLog = model('AdminAuditLog', adminAuditLogSchema, 'admin_audit_logs');
export const HospitalPayout = model('HospitalPayout', hospitalPayoutSchema, 'hospital_payouts');
export const Hospital = model('Hospital', hospitalSchema, 'hospitals');
