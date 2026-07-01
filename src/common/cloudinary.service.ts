import { Injectable } from '@nestjs/common';
import { v2 as cloudinary, type UploadApiOptions } from 'cloudinary';
import { unlink } from 'node:fs/promises';

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name:
        process.env.CLOUDINARY_CLOUD_NAME ?? process.env.CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY ?? process.env.API_KEY,
      api_secret:
        process.env.CLOUDINARY_API_SECRET ?? process.env.API_SECRET,
    });
  }

  upload(path: string, options: UploadApiOptions) {
    return cloudinary.uploader.upload(path, options);
  }

  async createPdfPreview(file: Express.Multer.File) {
    const isPdf =
      file.mimetype === 'application/pdf' ||
      file.originalname.toLowerCase().endsWith('.pdf');

    if (!isPdf) return null;

    try {
      const preview = await Promise.race([
        this.upload(file.path, {
          folder: 'DocumentPreviews',
          resource_type: 'image',
        }),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000)),
      ]);

      if (!preview) return null;

      return cloudinary.url(preview.public_id, {
        secure: true,
        resource_type: 'image',
        format: 'jpg',
        page: 1,
        transformation: [
          {
            width: 900,
            crop: 'fit',
            quality: 'auto',
            fetch_format: 'auto',
          },
        ],
      });
    } catch {
      return null;
    }
  }

  async removeTemporaryFile(path?: string) {
    if (path) await unlink(path).catch(() => undefined);
  }
}
