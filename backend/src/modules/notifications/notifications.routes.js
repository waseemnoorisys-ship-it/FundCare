import { Router } from 'express';
import { NotificationsController } from './notifications.controller.js';
import { authenticate } from '../../shared/permissions/checkPermission.js';

const router = Router();

router.use(authenticate);

router.get('/', NotificationsController.getNotifications);
router.patch('/:id/read', NotificationsController.markAsRead);

export default router;
