import { DocumentsService } from './documents.service.js';
import { DOCUMENT_CATEGORIES } from './documents.model.js';
import { AppError } from '../../shared/errors/AppError.js';

export class DocumentsController {
  /**
   * POST /api/v1/documents/upload
   * Multipart upload with Multer and SHA-256 deduplication
   */
  static async upload(req, res, next) {
    try {
      const category = req.body.category;
      if (!category || !DOCUMENT_CATEGORIES.includes(category)) {
        throw new AppError(
          `Invalid category. Must be one of: ${DOCUMENT_CATEGORIES.join(', ')}`,
          400,
          'INVALID_CATEGORY'
        );
      }

      const result = await DocumentsService.processUpload({
        file: req.file,
        uploaderId: req.user._id,
        category,
        campaignId: req.body.campaignId || null
      });

      res.status(201).json({
        code: 'DOCUMENT_UPLOADED',
        message: 'Document uploaded and hashed securely.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/documents/:id/view-token
   * Generates a 5-minute pre-signed link (DOC-04, BR-07)
   */
  static async getViewToken(req, res, next) {
    try {
      const { id } = req.params;
      const result = await DocumentsService.generateViewToken(id, req.user);
      res.status(200).json({
        code: 'VIEW_TOKEN_GENERATED',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/documents/stream/:token
   * Public secure streaming endpoint validating 5-min signed token
   */
  static async stream(req, res, next) {
    try {
      const { token } = req.params;
      await DocumentsService.streamByToken(token, res);
    } catch (err) {
      next(err);
    }
  }
}
