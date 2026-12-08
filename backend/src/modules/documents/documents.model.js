import { Schema, model } from 'mongoose';

/**
 * Document Categories per SOW Section 11 & DOC-02
 */
export const DOCUMENT_CATEGORIES = [
  'doctor_letter',
  'cost_estimate',
  'patient_id',
  'patient_photo',
  'invoice'
];

/**
 * Medical Document Schema (DOC-01 to DOC-05)
 * Private, encrypted-at-rest storage with SHA-256 duplicate fraud detection (BR-13)
 */
const documentSchema = new Schema(
  {
    uploaderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: 'Campaign',
      default: null,
      index: true
    },
    category: {
      type: String,
      enum: DOCUMENT_CATEGORIES,
      required: true
    },
    originalName: {
      type: String,
      required: true,
      trim: true
    },
    mimeType: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true,
      max: 15 * 1024 * 1024 // 15 MB per DOC-01
    },
    storagePath: {
      type: String,
      required: true
    },
    // SHA-256 hash for duplicate/fraud detection across campaigns (BR-13)
    sha256Hash: {
      type: String,
      required: true,
      index: true
    },
    isDuplicateDetected: {
      type: Boolean,
      default: false
    },
    isArchived: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

export const Document = model('Document', documentSchema);
