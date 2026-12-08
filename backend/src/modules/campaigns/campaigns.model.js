import { Schema, model } from 'mongoose';

/**
 * Finite State Machine Statuses per SOW Section 10 & BR-10
 */
export const CAMPAIGN_STATUSES = [
  'draft',
  'awaiting_hospital',
  'needs_fix',
  'hospital_rejected',
  'awaiting_platform',
  'live',
  'goal_reached',
  'closed'
];

export const RELATIONSHIPS = ['self', 'child', 'parent', 'spouse', 'sibling', 'other'];
export const TREATMENT_STATUSES = ['scheduled', 'ongoing', 'completed'];

const statusHistorySchema = new Schema(
  {
    from: { type: String, required: true },
    to: { type: String, required: true },
    changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reason: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
);

const campaignSchema = new Schema(
  {
    title: {
      type: String,
      trim: true,
      maxlength: 150,
      default: ''
    },
    category: {
      type: String,
      trim: true,
      default: 'General'
    },
    creatorUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    patientProfileId: {
      type: Schema.Types.ObjectId,
      ref: 'PatientProfile',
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
      trim: true,
      default: 'City Care Hospital'
    },
    // Step 1: Who needs help
    beneficiaryName: {
      type: String,
      trim: true,
      default: ''
    },
    beneficiaryAge: {
      type: Number,
      min: 0,
      max: 120,
      default: 0
    },
    relationship: {
      type: String,
      enum: RELATIONSHIPS,
      default: 'self'
    },
    diagnosis: {
      type: String,
      trim: true,
      default: ''
    },
    treatmentStatus: {
      type: String,
      enum: TREATMENT_STATUSES,
      default: 'scheduled'
    },

    // Step 2 & 3: Story, Photo & Financial Goal
    story: {
      type: String,
      maxlength: 500,
      default: ''
    },
    targetAmount: {
      type: Number, // Integer cents / paise per BR-27
      default: 0,
      min: 0
    },
    raisedAmount: {
      type: Number, // Integer cents / paise
      default: 0,
      min: 0
    },
    hospitalPaidAmount: {
      type: Number, // Direct payments to hospital merchant account per BR-03
      default: 0,
      min: 0
    },
    disbursedAmount: {
      type: Number, // Total released to hospital accounts via escrow
      default: 0,
      min: 0
    },
    donorCount: {
      type: Number,
      default: 0
    },

    // Uploaded Images & Carousel Media
    images: [
      {
        url: { type: String, required: true },
        caption: { type: String, default: '' },
        type: {
          type: String,
          enum: ['patient_photo', 'hospital_estimate', 'doctor_letter', 'other'],
          default: 'patient_photo'
        }
      }
    ],

    // Uploaded Documents
    photoDocId: {
      type: Schema.Types.ObjectId,
      ref: 'Document',
      default: null
    },
    documents: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Document'
      }
    ],

    // FSM State Tracking
    status: {
      type: String,
      enum: CAMPAIGN_STATUSES,
      default: 'draft',
      index: true
    },
    wizardStep: {
      type: Number,
      default: 1,
      min: 1,
      max: 4
    },
    issueNotes: {
      type: String,
      default: ''
    },
    updates: [
      {
        title: { type: String, required: true, trim: true },
        message: { type: String, required: true, trim: true },
        postedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now }
      }
    ],
    milestoneRequests: [
      {
        milestoneType: {
          type: String,
          enum: ['admission_deposit', 'surgery_milestone', 'discharge_clearance', 'general_treatment'],
          default: 'surgery_milestone'
        },
        requestedAmount: {
          type: Number,
          default: 0
        },
        notes: {
          type: String,
          default: ''
        },
        status: {
          type: String,
          enum: ['pending', 'invoiced', 'rejected'],
          default: 'pending'
        },
        createdAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    statusHistory: [statusHistorySchema],

    // Sharing & Discovery
    isFeatured: {
      type: Boolean,
      default: false,
      index: true
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

export const Campaign = model('Campaign', campaignSchema);
