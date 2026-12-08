import Joi from 'joi';

/**
 * Validates Patient Profile Update (PAT-01, PAT-03)
 */
export const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    'string.empty': 'Full name is required.',
    'string.min': 'Full name must be at least 2 characters.'
  }),
  city: Joi.string().trim().min(2).max(100).required().messages({
    'string.empty': 'City is required.'
  }),
  role: Joi.string().valid('patient', 'helper').default('patient'),
  isGuardian: Joi.boolean().default(false)
});
