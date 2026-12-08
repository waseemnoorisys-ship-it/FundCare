import { Router } from 'express';
import { PaymentsController } from './payments.controller.js';

const router = Router();

// Public gateway configuration
router.get('/config', PaymentsController.getConfig);

// Stripe PaymentIntent creation (Cards / Mobile Pay)
router.post('/create-intent', PaymentsController.createIntent);

// Direct End-to-End Stripe Card Payment (Charges Stripe & captures status: succeeded)
router.post('/pay-with-card', PaymentsController.payWithCard);

// Dynamic UPI QR Code Generation (GPay, PhonePe, Paytm)
router.post('/generate-qr', PaymentsController.generateQr);

// Payment confirmation & escrow deposit
router.post('/confirm', PaymentsController.confirmPayment);

// Stripe webhook endpoint
router.post('/webhook', PaymentsController.webhook);

// Legacy routes for backwards compatibility
router.post('/create-order', PaymentsController.createOrder);
router.post('/verify-signature', PaymentsController.verifySignature);

export default router;
