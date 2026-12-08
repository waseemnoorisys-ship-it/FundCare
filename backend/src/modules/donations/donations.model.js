import { Schema, model } from 'mongoose';

const donationSchema = new Schema(
  {
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
      index: true
    },
    donorUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    donorName: {
      type: String,
      trim: true,
      required: true,
      default: 'Anonymous Supporter'
    },
    donorEmail: {
      type: String,
      trim: true,
      lowercase: true,
      required: true
    },
    donorPhone: {
      type: String,
      trim: true,
      default: ''
    },
    isAnonymous: {
      type: Boolean,
      default: false
    },
    amount: {
      type: Number, // Integer cents / paise per BR-27
      required: true,
      min: 100 // Minimum 1 unit
    },
    tipAmount: {
      type: Number, // Optional platform tip
      default: 0,
      min: 0
    },
    totalCharged: {
      type: Number, // amount + tipAmount
      required: true
    },
    currency: {
      type: String,
      default: 'INR'
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'completed',
      index: true
    },
    paymentMethod: {
      type: String,
      enum: ['upi', 'card', 'netbanking'],
      default: 'upi'
    },
    transactionRef: {
      type: String,
      unique: true,
      required: true,
      index: true
    },
    taxReceiptNumber: {
      type: String,
      unique: true,
      required: true,
      index: true
    },
    comment: {
      type: String,
      maxlength: 300,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

export const Donation = model('Donation', donationSchema);
