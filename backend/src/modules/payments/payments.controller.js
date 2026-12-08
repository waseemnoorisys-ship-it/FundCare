import { PaymentsService } from './payments.service.js';
import { env } from '../../config/env.js';

export class PaymentsController {
  /**
   * GET /api/v1/payments/config
   * Returns gateway config (publishable key, admin UPI ID)
   */
  static async getConfig(req, res) {
    res.status(200).json({
      code: 'SUCCESS',
      data: {
        publishableKey: env.STRIPE_PUBLISHABLE_KEY || '',
        adminUpiId: env.ADMIN_UPI_ID || 'carefund@icici',
        supportedCurrencies: ['INR', 'USD']
      }
    });
  }

  /**
   * POST /api/v1/payments/create-intent
   * Create Stripe PaymentIntent for Card / Mobile Pay
   */
  static async createIntent(req, res, next) {
    try {
      const {
        campaignId,
        amount,
        tipAmount = 0,
        donorName,
        donorEmail,
        guestEmail,
        donorPhone,
        isAnonymous,
        hideName,
        comment
      } = req.body;

      if (!campaignId || !amount) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'campaignId and amount are required.'
        });
      }

      const intent = await PaymentsService.createStripeIntent({
        campaignId,
        amount: parseInt(amount, 10),
        tipAmount: parseInt(tipAmount, 10) || 0,
        donorName,
        donorEmail: donorEmail || guestEmail,
        donorPhone,
        isAnonymous: Boolean(isAnonymous || hideName),
        comment
      });

      res.status(201).json({
        code: 'INTENT_CREATED',
        message: 'Stripe PaymentIntent created successfully.',
        data: intent
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/payments/pay-with-card
   * Direct Stripe Card Payment with Instant Stripe Confirmation
   */
  static async payWithCard(req, res, next) {
    try {
      const {
        campaignId,
        amount,
        tipAmount = 0,
        donorName,
        donorEmail,
        donorPhone,
        isAnonymous,
        comment,
        cardNumber,
        expMonth,
        expYear,
        cvc,
        paymentMethodId
      } = req.body;

      if (!campaignId || !amount) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'campaignId and amount are required.'
        });
      }

      const result = await PaymentsService.payWithCard({
        campaignId,
        amount: parseInt(amount, 10),
        tipAmount: parseInt(tipAmount, 10) || 0,
        donorName,
        donorEmail,
        donorPhone,
        isAnonymous,
        comment,
        cardNumber,
        expMonth,
        expYear,
        cvc,
        paymentMethodId
      });

      return res.status(200).json({
        code: 'SUCCESS',
        message: 'Stripe card payment completed successfully',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/payments/generate-qr
   * Generate Dynamic UPI QR Code on Backend
   */
  static async generateQr(req, res, next) {
    try {
      const {
        campaignId,
        amount,
        tipAmount = 0,
        donorName,
        donorEmail,
        guestEmail,
        donorPhone,
        isAnonymous,
        hideName,
        comment
      } = req.body;

      if (!campaignId || !amount) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'campaignId and amount are required.'
        });
      }

      const qrResult = await PaymentsService.generateUpiQr({
        campaignId,
        amount: parseInt(amount, 10),
        tipAmount: parseInt(tipAmount, 10) || 0,
        donorName,
        donorEmail: donorEmail || guestEmail,
        donorPhone,
        isAnonymous: Boolean(isAnonymous || hideName),
        comment
      });

      res.status(201).json({
        code: 'QR_GENERATED',
        message: 'UPI QR Code successfully generated on backend.',
        data: qrResult
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/payments/confirm
   * Confirm Stripe or UPI QR payment and settle into escrow
   */
  static async confirmPayment(req, res, next) {
    try {
      const {
        orderId,
        paymentIntentId,
        paymentMethod = 'card',
        tipAmount = 0,
        comment = ''
      } = req.body;

      if (!orderId && !paymentIntentId) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Either orderId or paymentIntentId is required.'
        });
      }

      const result = await PaymentsService.confirmPayment({
        orderId,
        paymentIntentId,
        paymentMethod,
        tipAmount: parseInt(tipAmount, 10) || 0,
        comment
      });

      res.status(200).json({
        code: 'PAYMENT_CONFIRMED',
        message: 'Donation successfully verified and deposited into hospital escrow account.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/payments/webhook
   * Stripe Webhook Handler
   */
  static async webhook(req, res, next) {
    try {
      const signature = req.headers['stripe-signature'];
      await PaymentsService.handleWebhook(req.body, signature);
      res.status(200).json({ received: true });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Legacy bridge routes
   */
  static async createOrder(req, res, next) {
    return PaymentsController.createIntent(req, res, next);
  }

  static async verifySignature(req, res, next) {
    return PaymentsController.confirmPayment(req, res, next);
  }
}
