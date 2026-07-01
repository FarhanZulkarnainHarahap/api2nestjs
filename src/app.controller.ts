import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  root() {
    return {
      service: 'Nexxus Portfolio API',
      framework: 'NestJS',
      status: 'ONLINE',
      version: '1.0.0',
      docs: {
        health: '/health',
        auth: '/api/auth',
        users: '/api/users',
        skills: '/api/skills',
        experiences: '/api/experiences',
        projects: '/api/portofolios',
        documents: '/api/documents',
        contact: '/api/contact',
      },
    };
  }

  @Get('health')
  health() {
    return {
      status: 'OK',
      framework: 'NestJS',
      timestamp: new Date().toISOString(),
    };
  }
}
