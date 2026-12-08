import Joi from 'joi';

export const createDonationSchema = Joi.object({
  campaignId: Joi.string().hex().length(24).required(),
  donorName: Joi.string().trim().min(2).max(80).optional().default('Anonymous Supporter'),
  donorEmail: Joi.string().email().optional(),
  guestEmail: Joi.string().email().optional(),
  donorPhone: Joi.string().pattern(/^\+?[0-9]{10,14}$/).optional().allow(''),
  isAnonymous: Joi.boolean().default(false),
  hideName: Joi.boolean().optional(),
  amount: Joi.number().integer().min(100).required(), // In integer cents/paise (e.g. ₹500 = 50000)
  tipAmount: Joi.number().integer().min(0).default(0),
  paymentMethod: Joi.string().valid('upi', 'card', 'netbanking').default('upi'),
  paymentToken: Joi.string().optional().allow(''),
  comment: Joi.string().max(300).optional().allow('')
}).or('donorEmail', 'guestEmail');
