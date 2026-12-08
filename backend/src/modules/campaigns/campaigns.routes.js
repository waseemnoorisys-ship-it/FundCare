import { Router } from 'express';
import { CampaignsController } from './campaigns.controller.js';
import { authenticate } from '../../shared/permissions/checkPermission.js';

const router = Router();

// Public discovery routes (No auth required)
router.get('/', CampaignsController.getPublicCampaigns);
router.get('/stats', CampaignsController.getStats);
router.get('/public/:slug', CampaignsController.getPublicCampaignBySlug);

// Draft management & retrieval (Authenticated)
router.post('/draft', authenticate, CampaignsController.getOrCreateDraft);
router.patch('/:id', authenticate, CampaignsController.updateDraft);
router.post('/:id/submit', authenticate, CampaignsController.submitCampaign);
router.get('/me', authenticate, CampaignsController.getMyCampaign);
router.post('/:id/updates', authenticate, CampaignsController.addCampaignUpdate);

// Milestone & Invoice Requests (BR-03)
router.post('/:id/milestone-request', authenticate, CampaignsController.requestHospitalMilestone);
router.get('/:id/milestone-requests', authenticate, CampaignsController.getMilestoneRequests);

// Dev bridge for testing donor flows
router.post('/:id/dev-activate', authenticate, CampaignsController.devActivate);

export default router;
