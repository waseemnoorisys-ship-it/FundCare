import { NotificationsService } from './notifications.service.js';

export class NotificationsController {
  /**
   * GET /api/v1/notifications
   * Get user notifications
   */
  static async getNotifications(req, res, next) {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 20;
      const unreadOnly = req.query.unread === 'true';

      const result = await NotificationsService.getNotifications(req.user._id, { page, limit, unreadOnly });

      res.status(200).json({
        code: 'SUCCESS',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PATCH /api/v1/notifications/:id/read
   * Mark as read
   */
  static async markAsRead(req, res, next) {
    try {
      const notification = await NotificationsService.markAsRead(req.params.id, req.user._id);
      res.status(200).json({
        code: 'NOTIFICATION_READ',
        data: notification
      });
    } catch (err) {
      next(err);
    }
  }
}
