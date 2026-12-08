import { Schema, model } from 'mongoose';

const notificationSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: [
        'campaign_live',
        'needs_fix',
        'hospital_verified',
        'new_donation',
        'milestone_requested',
        'milestone_invoiced',
        'system'
      ],
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    channel: {
      type: String,
      enum: ['in_app', 'sms', 'whatsapp', 'email'],
      default: 'in_app'
    },
    data: {
      type: Schema.Types.Mixed,
      default: {}
    },
    read: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true
  }
);

export const Notification = model('Notification', notificationSchema);
