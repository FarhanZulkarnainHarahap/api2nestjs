import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { diskStorage } from 'multer';
import path from 'node:path';

const storage = diskStorage({
  destination: '/tmp',
  filename: (_request, file, callback) => {
    const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    callback(null, `${uniqueName}${path.extname(file.originalname)}`);
  },
});

export const imageUploadOptions: MulterOptions = {
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    const isAllowed = allowedTypes.includes(file.mimetype);
    callback(
      isAllowed
        ? null
        : new Error('Only JPG, PNG, and WebP images are allowed'),
      isAllowed,
    );
  },
};

export const documentUploadOptions: MulterOptions = {
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/octet-stream',
    ];
    const isAllowed =
      allowedTypes.includes(file.mimetype) &&
      ['.pdf', '.doc', '.docx'].includes(extension);

    callback(
      isAllowed
        ? null
        : new Error('Only PDF and Word documents are allowed'),
      isAllowed,
    );
  },
};
