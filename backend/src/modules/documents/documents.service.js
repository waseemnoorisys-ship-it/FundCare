import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Document } from './documents.model.js';
import { AppError } from '../../shared/errors/AppError.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { ROLES } from '../../shared/permissions/roles.js';

export class DocumentsService {
  /**
   * Process uploaded file, compute SHA-256 hash, and check for duplicates (DOC-01, DOC-05, BR-13)
   */
  static async processUpload({ file, uploaderId, category, campaignId = null }) {
    if (!file) {
      throw new AppError('No file uploaded.', 400, 'FILE_MISSING');
    }

    // 1. Calculate SHA-256 Hash of the file on disk
    const fileBuffer = fs.readFileSync(file.path);
    const sha256Hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    // 2. Check for duplicate hash uploaded by ANY other user (BR-13 Anti-Fraud)
    const existingDoc = await Document.findOne({
      sha256Hash,
      uploaderId: { $ne: uploaderId },
      isArchived: false
    });

    const isDuplicate = !!existingDoc;
    if (isDuplicate) {
      logger.warn(
        `[FRAUD ALERT - BR-13] Duplicate document hash detected! Hash: ${sha256Hash}, uploader: ${uploaderId}, matching doc: ${existingDoc._id}`
      );
    }

    // 3. Save Document record in MongoDB
    const doc = await Document.create({
      uploaderId,
      campaignId,
      category,
      originalName: file.originalname,
      mimeType: file.mimetype,
      fileSize: file.size,
      storagePath: file.path,
      sha256Hash,
      isDuplicateDetected: isDuplicate
    });

    const filename = path.basename(file.path);
    const fileUrl = `/uploads/${filename}`;

    return {
      documentId: doc._id,
      category: doc.category,
      originalName: doc.originalName,
      fileSize: doc.fileSize,
      mimeType: doc.mimeType,
      fileUrl,
      isDuplicateDetected: doc.isDuplicateDetected,
      createdAt: doc.createdAt
    };
  }

  /**
   * Generate 5-Minute Pre-Signed URL Token (DOC-04, BR-07)
   */
  static async generateViewToken(documentId, requestingUser) {
    const doc = await Document.findById(documentId);
    if (!doc || doc.isArchived) {
      throw new AppError('Document not found.', 404, 'DOCUMENT_NOT_FOUND');
    }

    // Permission check: uploader, hospital staff, or admin/checker
    const isOwner = doc.uploaderId.toString() === requestingUser._id.toString();
    const isStaffOrAdmin = [
      ROLES.HOSPITAL,
      ROLES.SUPER_ADMIN,
      ROLES.CAMPAIGN_CHECKER,
      ROLES.FINANCE
    ].includes(requestingUser.role);

    if (!isOwner && !isStaffOrAdmin) {
      throw new AppError('You are not authorized to view this medical document.', 403, 'FORBIDDEN');
    }

    // Token expires in 300 seconds (5 minutes per SOW DOC-04)
    const expiresAt = Date.now() + 5 * 60 * 1000;
    const payload = `${doc._id}:${expiresAt}`;
    const signature = crypto
      .createHmac('sha256', env.JWT_SECRET)
      .update(payload)
      .digest('hex');

    const signedToken = Buffer.from(`${payload}:${signature}`).toString('base64url');

    return {
      documentId: doc._id,
      originalName: doc.originalName,
      mimeType: doc.mimeType,
      viewUrl: `/api/v1/documents/stream/${signedToken}`,
      expiresAt: new Date(expiresAt),
      expiresInSeconds: 300
    };
  }

  /**
   * Stream file to client using validated 5-minute token
   */
  static async streamByToken(signedToken, res) {
    let decoded;
    try {
      decoded = Buffer.from(signedToken, 'base64url').toString('utf8');
    } catch {
      throw new AppError('Invalid document view token.', 400, 'INVALID_TOKEN');
    }

    const [docId, expiresAtStr, signature] = decoded.split(':');
    const expiresAt = parseInt(expiresAtStr, 10);

    // Verify signature
    const expectedSig = crypto
      .createHmac('sha256', env.JWT_SECRET)
      .update(`${docId}:${expiresAt}`)
      .digest('hex');

    if (signature !== expectedSig) {
      throw new AppError('Tampered or invalid document link.', 403, 'INVALID_SIGNATURE');
    }

    // Verify expiry (5 minutes)
    if (Date.now() > expiresAt) {
      throw new AppError('This secure document link has expired. Please request a new 5-minute link.', 410, 'LINK_EXPIRED');
    }

    const doc = await Document.findById(docId);
    if (!doc || !fs.existsSync(doc.storagePath)) {
      throw new AppError('Document file not found on server.', 404, 'FILE_NOT_FOUND');
    }

    res.setHeader('Content-Type', doc.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${doc.originalName}"`);
    res.setHeader('Cache-Control', 'private, no-cache, no-store, must-revalidate');

    const stream = fs.createReadStream(doc.storagePath);
    stream.pipe(res);
  }
}
