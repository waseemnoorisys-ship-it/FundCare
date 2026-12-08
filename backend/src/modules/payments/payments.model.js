import { Schema, model } from 'mongoose';

const paymentSchema = new Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    paymentId: {
      type: String,
      sparse: true,
      index: true
    },
    paymentIntentId: {
      type: String,
      sparse: true,
      index: true
    },
    clientSecret: {
      type: String,
      default: ''
    },
    upiString: {
      type: String,
      default: ''
    },
    qrCodeDataUrl: {
      type: String,
      default: ''
    },
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
      index: true
    },
    amount: {
      type: Number, // In integer cents / paise
      required: true
    },
    currency: {
      type: String,
      default: 'INR'
    },
    provider: {
      type: String,
      enum: ['stripe', 'razorpay', 'upi_qr', 'escrow_simulated'],
      default: 'stripe'
    },
    status: {
      type: String,
      enum: ['created', 'pending', 'authorized', 'captured', 'succeeded', 'failed', 'refunded'],
      default: 'created',
      index: true
    },
    signature: {
      type: String,
      default: ''
    },
    donorDetails: {
      donorName: String,
      donorEmail: String,
      donorPhone: String,
      isAnonymous: Boolean
    }
  },
  {
    timestamps: true
  }
);

export const Payment = model('Payment', paymentSchema);
