import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DemoQuotaService {
  constructor(private readonly prisma: PrismaService) {}
  /** Atomic quota shared across concurrent serverless instances. */
  async consume(scope: string, identity: string, limit: number, windowMs: number) {
    const now = Date.now(), start = Math.floor(now / windowMs) * windowMs;
    const key = createHash('sha256').update(`${scope}:${identity}:${start}`).digest('hex');
    const resetAt = new Date(start + windowMs);
    const rows = await this.prisma.$queryRaw<Array<{ count: number }>>`
      INSERT INTO "DemoBucket" ("key", "count", "resetAt") VALUES (${key}, 1, ${resetAt})
      ON CONFLICT ("key") DO UPDATE SET "count" = "DemoBucket"."count" + 1
      WHERE "DemoBucket"."count" < ${limit} RETURNING "count"`;
    if (!rows.length) throw new HttpException('Demo allowance reached. Please try again later.', HttpStatus.TOO_MANY_REQUESTS);
    return rows[0].count;
  }
}
