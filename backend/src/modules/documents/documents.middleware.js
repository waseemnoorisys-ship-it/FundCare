import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { AppError } from '../../shared/errors/AppError.js';

// Private storage directory outside public root
const UPLOAD_DIR = path.resolve('storage', 'documents');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${Date.now()}-${crypto.randomBytes(12).toString('hex')}${ext}`;
    cb(null, uniqueName);
  }
});

const allowedMimeTypes = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic'
];

const fileFilter = (req, file, cb) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        'Invalid file type. Allowed formats: PDF, JPEG, PNG, WEBP, HEIC.',
        400,
        'INVALID_FILE_TYPE'
      ),
      false
    );
  }
};

export const documentUpload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024 // 15MB limit per DOC-01
  },
  fileFilter
});
