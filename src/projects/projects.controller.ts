import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminGuard, JwtAuthGuard } from '../common/auth.guards';
import { CloudinaryService } from '../common/cloudinary.service';
import { PrismaService } from '../common/prisma.service';
import { imageUploadOptions } from '../common/upload.config';
import {
  optionalText,
  splitListValue,
  stringValue,
} from '../common/value.helpers';

@Controller('api/portofolios')
export class ProjectsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  @Get()
  async all() {
    const data = await this.prisma.client.portfolio.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data };
  }

  @Get(':id')
  async one(@Param('id') id: string) {
    const data = await this.prisma.client.portfolio.findUnique({
      where: { id },
    });
    if (!data) throw new NotFoundException('Not Found');
    return { success: true, data };
  }

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  async create(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: Record<string, unknown>,
  ) {
    if (!file) throw new BadRequestException('Image is required');
    if (!body.title || !body.description) {
      await this.cloudinary.removeTemporaryFile(file.path);
      throw new BadRequestException('Title and description are required');
    }

    try {
      const upload = await this.cloudinary.upload(file.path, {
        folder: 'Porto',
      });
      const data = await this.prisma.client.portfolio.create({
        data: {
          title: stringValue(body.title),
          description: stringValue(body.description),
          imageUrl: upload.secure_url,
          demoUrl: optionalText(body.demoUrl),
          repoUrl: optionalText(body.repoUrl),
          caseType: optionalText(body.caseType),
          caseProblem: optionalText(body.caseProblem),
          caseSolution: optionalText(body.caseSolution),
          caseResult: optionalText(body.caseResult),
          tags: splitListValue(body.tags),
          features: splitListValue(body.features),
        },
      });
      return { success: true, data };
    } finally {
      await this.cloudinary.removeTemporaryFile(file.path);
    }
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  async update(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: Record<string, unknown>,
  ) {
    try {
      const imageUrl = file
        ? (
            await this.cloudinary.upload(file.path, {
              folder: 'Porto',
            })
          ).secure_url
        : undefined;

      const data = await this.prisma.client.portfolio.update({
        where: { id },
        data: {
          title: body.title ? stringValue(body.title) : undefined,
          description: body.description
            ? stringValue(body.description)
            : undefined,
          imageUrl,
          demoUrl:
            body.demoUrl === undefined ? undefined : optionalText(body.demoUrl),
          repoUrl:
            body.repoUrl === undefined ? undefined : optionalText(body.repoUrl),
          caseType:
            body.caseType === undefined
              ? undefined
              : optionalText(body.caseType),
          caseProblem:
            body.caseProblem === undefined
              ? undefined
              : optionalText(body.caseProblem),
          caseSolution:
            body.caseSolution === undefined
              ? undefined
              : optionalText(body.caseSolution),
          caseResult:
            body.caseResult === undefined
              ? undefined
              : optionalText(body.caseResult),
          tags:
            body.tags === undefined ? undefined : splitListValue(body.tags),
          features:
            body.features === undefined
              ? undefined
              : splitListValue(body.features),
        },
      });
      return { success: true, data };
    } finally {
      await this.cloudinary.removeTemporaryFile(file?.path);
    }
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async remove(@Param('id') id: string) {
    await this.prisma.client.portfolio.delete({ where: { id } });
    return { success: true, message: 'Deleted' };
  }
}
