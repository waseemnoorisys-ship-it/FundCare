import { Schema, model } from 'mongoose';

/**
 * Patient Profile Model (SOW Section 9)
 * Key fields: userId, name, city, photoDocId, idDocId, idStatus, isGuardian
 */
const patientProfileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    role: {
      type: String,
      enum: ['patient', 'helper'],
      default: 'patient'
    },
    // BR-09: Flags whether the account holder is a guardian for a minor patient
    isGuardian: {
      type: Boolean,
      default: false
    },
    photoDocId: {
      type: Schema.Types.ObjectId,
      ref: 'Document',
      default: null
    },
    idDocId: {
      type: Schema.Types.ObjectId,
      ref: 'Document',
      default: null
    },
    // Patient ID check status (SOW Section 6)
    idStatus: {
      type: String,
      enum: ['not_submitted', 'pending', 'verified', 'failed'],
      default: 'not_submitted'
    }
  },
  {
    timestamps: true
  }
);

export const PatientProfile = model('PatientProfile', patientProfileSchema);
