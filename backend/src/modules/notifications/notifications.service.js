import { Notification } from './notifications.model.js';
import { logger } from '../../config/logger.js';
import { emailService } from '../../shared/email/email.service.js';

export class NotificationsService {
  /**
   * Dispatch a notification across In-App, SMS/WhatsApp (Simulated/Provider) and Email
   */
  static async dispatch({ userId, type, title, message, channel = 'in_app', data = {}, recipientEmail = null, recipientPhone = null }) {
    try {
      // 1. Persist In-App Notification
      const notification = await Notification.create({
        userId,
        type,
        title,
        message,
        channel,
        data,
        read: false
      });

      // 2. Dispatch / Simulate SMS or WhatsApp Alert
      if (recipientPhone || channel === 'sms' || channel === 'whatsapp') {
        logger.info(`[SMS/WHATSAPP DISPATCH] (${channel.toUpperCase()}) To: ${recipientPhone || 'User'} | Title: ${title} | Message: ${message}`);
      }

      // 3. Dispatch Email Alert if critical
      if (recipientEmail && ['needs_fix', 'campaign_live', 'milestone_requested'].includes(type)) {
        emailService.sendMail({
          to: recipientEmail,
          subject: `CareFund Alert: ${title}`,
          text: message,
          html: `
            <div style="font-family: sans-serif; padding: 24px; max-width: 500px; border: 1px solid #e2e8f0; border-radius: 12px;">
              <h3 style="color: #0d6e64; margin-top: 0;">CareFund Medical Notification</h3>
              <p style="font-size: 14px; color: #1e293b; font-weight: 600;">${title}</p>
              <p style="font-size: 13px; color: #475569; line-height: 1.5;">${message}</p>
              <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 20px 0;" />
              <p style="font-size: 11px; color: #94a3b8;">100% Hospital Escrow · CareFund Healthcare</p>
            </div>
          `
        }).catch((err) => logger.warn(`[NOTIFICATION EMAIL FAILED] ${err.message}`));
      }

      return notification;
    } catch (err) {
      logger.error(`[NOTIFICATION DISPATCH ERROR] ${err.message}`);
      return null;
    }
  }

  /**
   * Fetch current user's notifications
   */
  static async getNotifications(userId, { page = 1, limit = 20, unreadOnly = false } = {}) {
    const query = { userId };
    if (unreadOnly) {
      query.read = false;
    }

    const skip = (page - 1) * limit;
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({ userId, read: false });

    return {
      notifications,
      total,
      unreadCount,
      page,
      limit
    };
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId, userId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { $set: { read: true } },
      { new: true }
    );
    return notification;
  }
}
