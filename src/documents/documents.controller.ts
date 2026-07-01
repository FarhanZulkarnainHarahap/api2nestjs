import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminGuard, JwtAuthGuard } from '../common/auth.guards';
import { CloudinaryService } from '../common/cloudinary.service';
import { PrismaService } from '../common/prisma.service';
import { documentUploadOptions } from '../common/upload.config';

@Controller('api/documents')
export class DocumentsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  @Get()
  async all() {
    const data = await this.prisma.client.document.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data };
  }

  @Get('all')
  async allUnsorted() {
    const data = await this.prisma.client.document.findMany();
    return { success: true, data };
  }

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @UseInterceptors(FileInterceptor('file', documentUploadOptions))
  async create(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: { name?: string; category?: string },
  ) {
    if (!file) throw new BadRequestException('File dokumen wajib diunggah');
    if (!body.name || !body.category) {
      await this.cloudinary.removeTemporaryFile(file.path);
      throw new BadRequestException('Name and category are required');
    }

    try {
      const upload = await this.cloudinary.upload(file.path, {
        folder: 'Documents',
        resource_type: 'raw',
      });
      const previewUrl = await this.cloudinary.createPdfPreview(file);
      const data = await this.prisma.client.document.create({
        data: {
          name: body.name,
          category: body.category,
          fileUrl: upload.secure_url,
          previewUrl,
          size: file.size,
        },
      });
      return { success: true, data };
    } finally {
      await this.cloudinary.removeTemporaryFile(file.path);
    }
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async remove(@Param('id') id: string) {
    await this.prisma.client.document.delete({ where: { id } });
    return { success: true, message: 'Dokumen berhasil dihapus' };
  }
}
