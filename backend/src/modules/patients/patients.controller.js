import { PatientsService } from './patients.service.js';
import { updateProfileSchema } from './patients.validator.js';

export class PatientsController {
  /**
   * GET /api/v1/patients/me/profile (PAT-01)
   */
  static async getProfile(req, res, next) {
    try {
      const profile = await PatientsService.getProfile(req.user._id);
      res.status(200).json({
        code: 'SUCCESS',
        data: profile || null
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PUT /api/v1/patients/me/profile (PAT-01, PAT-03)
   */
  static async updateProfile(req, res, next) {
    try {
      const { value, error } = updateProfileSchema.validate(req.body);
      if (error) throw error;

      const profile = await PatientsService.updateProfile(req.user._id, value);
      res.status(200).json({
        code: 'PROFILE_UPDATED',
        message: 'Patient profile updated successfully.',
        data: profile
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/patients/me/home (PAT-05, PAT-S04)
   */
  static async getHome(req, res, next) {
    try {
      const homeState = await PatientsService.getHomeState(req.user._id);
      res.status(200).json({
        code: 'SUCCESS',
        data: homeState
      });
    } catch (err) {
      next(err);
    }
  }
}
