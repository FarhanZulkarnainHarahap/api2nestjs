import {
  Body,
  Controller,
  Get,
  Put,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard, JwtAuthGuard } from '../common/auth.guards';
import { PrismaService } from '../common/prisma.service';
import type { AuthenticatedRequest } from '../common/request.types';

@Controller('api/users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async profile(@Req() request: AuthenticatedRequest) {
    if (!request.user?.id) throw new UnauthorizedException();

    const data = await this.prisma.client.user.findUnique({
      where: { id: request.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        isActive: true,
        lastLogin: true,
      },
    });
    return { success: true, data };
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @Req() request: AuthenticatedRequest,
    @Body() body: { name?: string; avatar?: string },
  ) {
    if (!request.user?.id) throw new UnauthorizedException();

    const data = await this.prisma.client.user.update({
      where: { id: request.user.id },
      data: { name: body.name, avatar: body.avatar },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
      },
    });
    return { success: true, data };
  }

  @Get('users')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async allUsers() {
    const data = await this.prisma.client.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data };
  }
}
