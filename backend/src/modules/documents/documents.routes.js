import { Router } from 'express';
import { DocumentsController } from './documents.controller.js';
import { authenticate } from '../../shared/permissions/checkPermission.js';
import { documentUpload } from './documents.middleware.js';

const router = Router();

// Upload document (requires auth, multipart/form-data)
router.post('/upload', authenticate, documentUpload.single('file'), DocumentsController.upload);

// Get 5-minute pre-signed view link (requires auth)
router.get('/:id/view-token', authenticate, DocumentsController.getViewToken);

// Stream document via 5-minute pre-signed token (public, protected by HMAC signature)
router.get('/stream/:token', DocumentsController.stream);

export default router;
