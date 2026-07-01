import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';

@Injectable()
export class PrismaService implements OnModuleDestroy {
  private readonly pool: Pool;
  readonly client: PrismaClient;

  constructor() {
    const connectionString = process.env.DIRECT_URL?.replace(
      /([?&])sslmode=(prefer|require|verify-ca)(?=&|$)/,
      '$1sslmode=verify-full',
    );

    if (!connectionString) {
      throw new Error('DIRECT_URL is required');
    }

    this.pool = new Pool({ connectionString });
    this.client = new PrismaClient({
      adapter: new PrismaPg(this.pool),
    });
  }

  async onModuleDestroy() {
    await this.client.$disconnect();
    await this.pool.end();
  }
}
