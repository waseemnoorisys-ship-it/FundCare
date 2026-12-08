import Joi from 'joi';
import { RELATIONSHIPS, TREATMENT_STATUSES } from './campaigns.model.js';

export const createDraftSchema = Joi.object({
  beneficiaryName: Joi.string().trim().max(100).allow('').optional(),
  beneficiaryAge: Joi.number().integer().min(0).max(120).optional(),
  relationship: Joi.string().valid(...RELATIONSHIPS).optional(),
  hospitalId: Joi.string().hex().length(24).optional().allow(null, ''),
  hospitalName: Joi.string().trim().max(150).optional(),
  diagnosis: Joi.string().trim().max(200).allow('').optional(),
  treatmentStatus: Joi.string().valid(...TREATMENT_STATUSES).optional()
});

export const updateDraftSchema = Joi.object({
  title: Joi.string().trim().max(150).optional(),
  category: Joi.string().trim().max(50).optional(),
  beneficiaryName: Joi.string().trim().max(100).optional(),
  beneficiaryAge: Joi.number().integer().min(0).max(120).optional(),
  relationship: Joi.string().valid(...RELATIONSHIPS).optional(),
  hospitalId: Joi.string().hex().length(24).optional().allow(null, ''),
  hospitalName: Joi.string().trim().max(150).optional(),
  diagnosis: Joi.string().trim().max(200).optional(),
  treatmentStatus: Joi.string().valid(...TREATMENT_STATUSES).optional(),
  story: Joi.string().max(1000).allow('').optional(),
  targetAmount: Joi.number().integer().min(0).optional(),
  photoDocId: Joi.string().hex().length(24).optional().allow(null, ''),
  documents: Joi.array().items(Joi.string().hex().length(24)).optional(),
  images: Joi.array().items(
    Joi.object({
      url: Joi.string().required(),
      caption: Joi.string().allow('').optional(),
      type: Joi.string().valid('patient_photo', 'hospital_estimate', 'doctor_letter', 'other').optional()
    })
  ).max(5).optional(),
  wizardStep: Joi.number().integer().min(1).max(4).optional(),
  beneficiary: Joi.object({
    name: Joi.string().trim().max(100).optional(),
    age: Joi.number().integer().min(0).max(120).optional(),
    gender: Joi.string().optional(),
    relationship: Joi.string().valid(...RELATIONSHIPS).optional(),
    diagnosis: Joi.string().trim().max(200).optional(),
    hospitalName: Joi.string().trim().max(150).optional(),
    treatingDoctor: Joi.string().optional()
  }).optional()
});

export const submitCampaignSchema = Joi.object({
  confirmedAccurate: Joi.boolean().valid(true).optional(),
  termsAccepted: Joi.boolean().valid(true).optional()
}).or('confirmedAccurate', 'termsAccepted').messages({
  'object.missing': 'You must confirm that all details and papers are accurate.'
});
