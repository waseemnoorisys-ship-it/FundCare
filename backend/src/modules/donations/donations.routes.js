import { Router } from 'express';
import { DonationsController } from './donations.controller.js';
import { authenticate } from '../../shared/permissions/checkPermission.js';

const router = Router();

// Public Donation Checkout (can be guest or logged-in)
// Optional token decoder middleware
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authenticate(req, res, next);
  }
  next();
};

// Checkout & Live Feed (Public - supports both /checkout and root /)
router.post('/checkout', optionalAuth, DonationsController.checkout);
router.post('/', optionalAuth, DonationsController.checkout);
router.get('/campaign/:campaignId', DonationsController.getCampaignFeed);

// Donor Personal Dashboard (Authenticated - supports both /me and /my)
router.get('/me', authenticate, DonationsController.getMyDonations);
router.get('/my', authenticate, DonationsController.getMyDonations);

export default router;
