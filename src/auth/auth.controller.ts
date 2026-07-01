import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcryptjs';
import type { CookieOptions, Response } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaService } from '../common/prisma.service';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  path: '/',
  ...(process.env.NODE_ENV === 'production'
    ? { domain: '.farhanzulkarnainhrp.com' }
    : {}),
};

@Controller('api/auth')
export class AuthController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('register')
  async register(
    @Body() body: { email?: string; password?: string; name?: string },
  ) {
    const { email, password, name } = body;

    if (!email || !password || !name) {
      throw new BadRequestException('Name, email, and password are required');
    }

    const existing = await this.prisma.client.user.findUnique({
      where: { email },
    });
    if (existing) throw new BadRequestException('Email already exists');

    const user = await this.prisma.client.user.create({
      data: {
        email,
        password: await bcrypt.hash(password, 10),
        name,
        role: 'USER',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
      },
    });

    return { message: 'Registrasi berhasil', data: user };
  }

  @Post('login')
  async login(
    @Body() body: { email?: string; password?: string },
    @Res({ passthrough: true }) response: Response,
  ) {
    const { email, password } = body;
    const secret = process.env.JWT_SECRET;

    if (!email || !password) {
      throw new BadRequestException('Email dan password wajib diisi');
    }
    if (!secret) throw new Error('JWT_SECRET is required');

    const user = await this.prisma.client.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const accessToken = jwt.sign(
      {
        id: user.id,
        username: user.name,
        email: user.email,
        role: user.role,
      },
      secret,
      { expiresIn: '24h' },
    );

    response.cookie('accessToken', accessToken, {
      ...cookieOptions,
      maxAge: 24 * 60 * 60 * 1000,
    });

    return {
      success: true,
      message: 'Login Berhasil',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('accessToken', cookieOptions);
    return { success: true, message: 'Logged out successfully' };
  }
}
