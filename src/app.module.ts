import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AuthController } from './auth/auth.controller';
import { CloudinaryService } from './common/cloudinary.service';
import { AdminGuard, JwtAuthGuard } from './common/auth.guards';
import { PrismaService } from './common/prisma.service';
import {
  ExperiencesController,
  SkillsController,
} from './content/content.controllers';
import { ContactController } from './contact/contact.controller';
import { DocumentsController } from './documents/documents.controller';
import { ProjectsController } from './projects/projects.controller';
import { UsersController } from './users/users.controller';

@Module({
  controllers: [
    AppController,
    AuthController,
    UsersController,
    SkillsController,
    ExperiencesController,
    ProjectsController,
    DocumentsController,
    ContactController,
  ],
  providers: [PrismaService, CloudinaryService, JwtAuthGuard, AdminGuard],
})
export class AppModule {}
