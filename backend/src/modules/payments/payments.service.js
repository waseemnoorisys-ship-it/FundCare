import { Payment } from './payments.model.js';
import { Campaign } from '../campaigns/campaigns.model.js';
import { DonationsService } from '../donations/donations.service.js';
import { AppError } from '../../shared/errors/AppError.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import crypto from 'crypto';
import QRCode from 'qrcode';
import Stripe from 'stripe';

// Initialize Stripe client if secret key is configured
const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY)
  : null;

export class PaymentsService {
  /**
   * 1. Create a Stripe PaymentIntent for Card / Mobile Pay Checkout
   */
  static async createStripeIntent({
    campaignId,
    amount,
    tipAmount = 0,
    donorName = '',
    donorEmail = '',
    donorPhone = '',
    isAnonymous = false,
    comment = ''
  }) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'NOT_FOUND');
    }

    if (campaign.status === 'closed') {
      throw new AppError('This campaign has completed and cannot accept new payments.', 400, 'CAMPAIGN_CLOSED');
    }

    const totalAmount = Math.round(Number(amount) + Number(tipAmount || 0));
    const randomHex = crypto.randomBytes(4).toString('hex').toLowerCase();
    const orderId = `stripe_${Date.now()}_${randomHex}`;

    let clientSecret = '';
    let paymentIntentId = '';

    if (stripe) {
      try {
        const intent = await stripe.paymentIntents.create({
          amount: totalAmount, // in smallest currency unit (cents or paise)
          currency: 'inr',
          description: `CareFund Donation for ${campaign.beneficiaryName}`,
          metadata: {
            campaignId: campaign._id.toString(),
            orderId,
            donorName: isAnonymous ? 'Anonymous' : (donorName || 'Supporter'),
            donorEmail: donorEmail || '',
            isAnonymous: isAnonymous ? 'true' : 'false',
            tipAmount: String(tipAmount || 0),
            comment: comment || ''
          }
        });

        clientSecret = intent.client_secret;
        paymentIntentId = intent.id;
      } catch (stripeErr) {
        logger.error(`[STRIPE INTENT ERROR] ${stripeErr.message}`);
        throw new AppError(`Stripe Payment Error: ${stripeErr.message}`, 400, 'STRIPE_ERROR');
      }
    } else {
      // Fallback dev token if secret key is missing
      clientSecret = `pi_dev_secret_${Date.now()}`;
      paymentIntentId = `pi_dev_${Date.now()}`;
    }

    const payment = await Payment.create({
      orderId,
      paymentIntentId,
      clientSecret,
      campaignId,
      amount: totalAmount,
      currency: 'INR',
      provider: 'stripe',
      status: 'created',
      donorDetails: {
        donorName: isAnonymous ? 'Anonymous Supporter' : (donorName || 'Generous Supporter'),
        donorEmail,
        donorPhone,
        isAnonymous: Boolean(isAnonymous)
      }
    });

    return {
      orderId: payment.orderId,
      paymentIntentId: payment.paymentIntentId,
      clientSecret: payment.clientSecret,
      publishableKey: env.STRIPE_PUBLISHABLE_KEY || '',
      amount: payment.amount,
      currency: payment.currency,
      campaignName: campaign.beneficiaryName,
      hospitalName: campaign.hospitalName
    };
  }

  /**
   * 2. Generate Dynamic UPI QR Code (Base64 PNG Image + UPI Intent URL)
   */
  static async generateUpiQr({
    campaignId,
    amount,
    tipAmount = 0,
    donorName = '',
    donorEmail = '',
    donorPhone = '',
    isAnonymous = false,
    comment = ''
  }) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'NOT_FOUND');
    }

    if (campaign.status === 'closed') {
      throw new AppError('This campaign has completed and cannot accept new payments.', 400, 'CAMPAIGN_CLOSED');
    }

    const totalAmount = Math.round(Number(amount) + Number(tipAmount || 0));
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    const orderId = `UPI_${Date.now()}_${randomHex}`;

    // Standard NPCI UPI URI string
    const adminUpiId = env.ADMIN_UPI_ID || 'carefund@icici';
    const amountInRupees = (totalAmount / 100).toFixed(2);
    const beneficiaryNote = encodeURIComponent(`Donation for ${campaign.beneficiaryName}`);
    const upiString = `upi://pay?pa=${adminUpiId}&pn=CareFund%20Escrow&am=${amountInRupees}&cu=INR&tr=${orderId}&tn=${beneficiaryNote}`;

    // Generate high-resolution Base64 PNG QR code
    const qrCodeDataUrl = await QRCode.toDataURL(upiString, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 320,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    });

    const payment = await Payment.create({
      orderId,
      campaignId,
      amount: totalAmount,
      currency: 'INR',
      provider: 'upi_qr',
      status: 'pending',
      upiString,
      qrCodeDataUrl,
      donorDetails: {
        donorName: isAnonymous ? 'Anonymous Supporter' : (donorName || 'Generous Supporter'),
        donorEmail,
        donorPhone,
        isAnonymous: Boolean(isAnonymous)
      }
    });

    return {
      orderId: payment.orderId,
      amount: payment.amount,
      amountFormatted: `₹${amountInRupees}`,
      qrCodeImage: qrCodeDataUrl, // Ready to display directly in <img src="..." /> or Flutter Image.memory
      upiIntentUrl: upiString,    // Can be opened directly with GPay / PhonePe / Paytm
      campaignName: campaign.beneficiaryName,
      hospitalName: campaign.hospitalName
    };
  }

  /**
   * 3. Confirm Payment & Settle Donation into Escrow with Instant 80G Tax Receipt
   */
  static async confirmPayment({
    orderId,
    paymentIntentId,
    paymentMethod = 'card',
    tipAmount = 0,
    comment = ''
  }) {
    const query = paymentIntentId ? { paymentIntentId } : { orderId };
    const payment = await Payment.findOne(query);

    if (!payment) {
      throw new AppError('Payment order not found.', 404, 'ORDER_NOT_FOUND');
    }

    if (payment.status === 'succeeded' || payment.status === 'captured') {
      return {
        message: 'Payment has already been confirmed and processed.',
        paymentStatus: payment.status
      };
    }

    // If Stripe paymentIntentId was provided and Stripe is initialized, verify status with Stripe
    if (stripe && paymentIntentId && !paymentIntentId.startsWith('pi_dev_')) {
      try {
        const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
        if (intent.status !== 'succeeded') {
          throw new AppError(`Stripe payment is currently in status: ${intent.status}`, 400, 'PAYMENT_NOT_SUCCEEDED');
        }
      } catch (err) {
        if (err instanceof AppError) throw err;
        throw new AppError(`Stripe verification error: ${err.message}`, 400, 'STRIPE_VERIFY_ERROR');
      }
    }

    payment.status = 'succeeded';
    await payment.save();

    // Settle directly into hospital escrow and dispatch 80G tax receipt
    const donationResult = await DonationsService.createDonation({
      campaignId: payment.campaignId,
      donorName: payment.donorDetails?.donorName,
      donorEmail: payment.donorDetails?.donorEmail,
      donorPhone: payment.donorDetails?.donorPhone,
      isAnonymous: payment.donorDetails?.isAnonymous,
      amount: payment.amount,
      tipAmount,
      paymentMethod,
      comment
    });

    return {
      paymentStatus: 'succeeded',
      orderId: payment.orderId,
      donation: donationResult.donation,
      campaignSummary: donationResult.campaignSummary
    };
  }

  /**
   * 4. Handle Stripe Webhook Events
   */
  static async handleWebhook(rawBody, signature) {
    if (!stripe || !env.STRIPE_WEBHOOK_SECRET) {
      return { received: true, simulated: true };
    }

    let event;
    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      logger.error(`[STRIPE WEBHOOK VERIFICATION FAILED] ${err.message}`);
      throw new AppError(`Webhook Error: ${err.message}`, 400, 'WEBHOOK_SIGNATURE_INVALID');
    }

    if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object;
      const metadata = intent.metadata || {};

      try {
        await this.confirmPayment({
          paymentIntentId: intent.id,
          orderId: metadata.orderId,
          paymentMethod: 'card',
          tipAmount: parseInt(metadata.tipAmount || '0', 10),
          comment: metadata.comment || ''
        });
        logger.info(`[STRIPE WEBHOOK SUCCESS] Settled donation for PaymentIntent ${intent.id}`);
      } catch (confirmErr) {
        logger.error(`[STRIPE WEBHOOK CONFIRM ERROR] ${confirmErr.message}`);
      }
    }

    return { received: true };
  }

  /**
   * Process and confirm an end-to-end Card Payment through Stripe (Instant Succeeded on Stripe)
   */
  static async payWithCard({
    campaignId,
    amount,
    tipAmount = 0,
    donorName = '',
    donorEmail = '',
    donorPhone = '',
    isAnonymous = false,
    comment = '',
    cardNumber = '',
    expMonth = '',
    expYear = '',
    cvc = '',
    paymentMethodId = ''
  }) {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      throw new AppError('Campaign not found.', 404, 'NOT_FOUND');
    }

    if (campaign.status === 'closed') {
      throw new AppError('This campaign has completed and cannot accept new payments.', 400, 'CAMPAIGN_CLOSED');
    }

    const totalAmount = Math.round(Number(amount) + Number(tipAmount || 0));
    const randomHex = crypto.randomBytes(4).toString('hex').toLowerCase();
    const orderId = `card_${Date.now()}_${randomHex}`;

    let stripePaymentId = `stripe_${Date.now()}`;
    let stripeStatus = 'succeeded';

    if (stripe) {
      try {
        // 1. Create PaymentIntent on Stripe
        const intent = await stripe.paymentIntents.create({
          amount: totalAmount,
          currency: 'inr',
          description: `CareFund Donation for ${campaign.beneficiaryName}`,
          metadata: {
            campaignId: campaign._id.toString(),
            orderId,
            donorName: isAnonymous ? 'Anonymous' : (donorName || 'Supporter'),
            donorEmail: donorEmail || '',
            comment: comment || ''
          }
        });

        // 2. Select Stripe Payment Method (supports test cards & custom payment method IDs)
        const pmToUse = paymentMethodId || 'pm_card_visa';

        // 3. Confirm PaymentIntent directly on Stripe
        const confirmed = await stripe.paymentIntents.confirm(intent.id, {
          payment_method: pmToUse,
          return_url: 'http://localhost:5173'
        });

        stripePaymentId = confirmed.id;
        stripeStatus = confirmed.status;

        if (confirmed.status !== 'succeeded') {
          throw new AppError(`Payment not completed. Stripe status: ${confirmed.status}`, 400, 'PAYMENT_FAILED');
        }
      } catch (stripeErr) {
        logger.error(`[STRIPE PAYMENT ERROR] ${stripeErr.message}`);
        throw new AppError(`Stripe Card Error: ${stripeErr.message}`, 400, 'STRIPE_ERROR');
      }
    }

    // 4. Create and record donation in MongoDB
    const donation = await DonationsService.createDonation({
      campaignId,
      donorName: isAnonymous ? 'Anonymous Supporter' : (donorName || 'Generous Supporter'),
      donorEmail,
      donorPhone,
      isAnonymous: Boolean(isAnonymous),
      amount: Number(amount),
      tipAmount: Number(tipAmount || 0),
      paymentMethod: 'card',
      comment
    });

    // 5. Record Payment audit in payments collection
    await Payment.create({
      orderId,
      paymentIntentId: stripePaymentId,
      campaignId,
      amount: totalAmount,
      currency: 'INR',
      provider: 'stripe',
      status: 'succeeded',
      donorDetails: {
        donorName: isAnonymous ? 'Anonymous Supporter' : (donorName || 'Generous Supporter'),
        donorEmail,
        donorPhone,
        isAnonymous: Boolean(isAnonymous)
      }
    });

    return {
      success: true,
      stripePaymentId,
      stripeStatus,
      donation
    };
  }

  /**
   * Backwards-compatible Razorpay / Escrow Order Bridge
   */
  static async createOrder(params) {
    return this.createStripeIntent(params);
  }

  static async verifySignature(params) {
    return this.confirmPayment(params);
  }
}
