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
  UseGuards,
} from '@nestjs/common';
import { SkillCategory } from '@prisma/client';
import { AdminGuard, JwtAuthGuard } from '../common/auth.guards';
import { PrismaService } from '../common/prisma.service';
import { splitListValue, stringValue } from '../common/value.helpers';

@Controller('api/skills')
export class SkillsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async all() {
    const data = await this.prisma.client.skill.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data };
  }

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  async create(
    @Body()
    body: { name?: string; iconName?: string; category?: SkillCategory },
  ) {
    if (!body.name || !body.iconName) {
      throw new BadRequestException('Name and iconName are required');
    }
    if (
      body.category &&
      !Object.values(SkillCategory).includes(body.category)
    ) {
      throw new BadRequestException('Kategori tidak valid');
    }

    const data = await this.prisma.client.skill.create({
      data: {
        name: body.name,
        iconName: body.iconName,
        category: body.category ?? SkillCategory.FRONTEND,
      },
    });
    return { success: true, data };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async remove(@Param('id') id: string) {
    await this.prisma.client.skill.delete({ where: { id } });
    return { success: true, message: 'Skill berhasil dihapus' };
  }
}

@Controller('api/experiences')
export class ExperiencesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async all() {
    const data = await this.prisma.client.experience.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    return { success: true, data };
  }

  @Get(':id')
  async one(@Param('id') id: string) {
    const data = await this.prisma.client.experience.findUnique({
      where: { id },
    });
    if (!data) throw new NotFoundException('Experience not found');
    return { success: true, data };
  }

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  async create(@Body() body: Record<string, unknown>) {
    if (!body.title || !body.company || !body.startDate) {
      throw new BadRequestException(
        'Title, company, and startDate are required',
      );
    }

    const data = await this.prisma.client.experience.create({
      data: {
        title: stringValue(body.title),
        company: stringValue(body.company),
        location: body.location ? stringValue(body.location) : null,
        startDate: new Date(stringValue(body.startDate)),
        endDate: body.endDate ? new Date(stringValue(body.endDate)) : null,
        current: Boolean(body.current),
        description: body.description ? stringValue(body.description) : null,
        technologies: splitListValue(body.technologies),
        sortOrder: Number(body.sortOrder) || 0,
      },
    });
    return { success: true, data };
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async update(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    const data = await this.prisma.client.experience.update({
      where: { id },
      data: {
        title: body.title ? stringValue(body.title) : undefined,
        company: body.company ? stringValue(body.company) : undefined,
        location:
          body.location === undefined
            ? undefined
            : body.location
              ? stringValue(body.location)
              : null,
        startDate: body.startDate
          ? new Date(stringValue(body.startDate))
          : undefined,
        endDate:
          body.endDate === undefined
            ? undefined
            : body.endDate
              ? new Date(stringValue(body.endDate))
              : null,
        current:
          body.current === undefined ? undefined : Boolean(body.current),
        description:
          body.description === undefined
            ? undefined
            : stringValue(body.description),
        technologies:
          body.technologies === undefined
            ? undefined
            : splitListValue(body.technologies),
        sortOrder:
          body.sortOrder === undefined ? undefined : Number(body.sortOrder),
      },
    });
    return { success: true, data };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async remove(@Param('id') id: string) {
    await this.prisma.client.experience.delete({ where: { id } });
    return { success: true, message: 'Experience deleted successfully' };
  }
}
