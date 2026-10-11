import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuthService } from './auth.service';
import { portfolioDemo } from '../../common/config/portfolio-demo';
import { PasswordService } from '../../common/security/password.service';
import { randomBytes } from 'node:crypto';

export type DemoRole = 'CUSTOMER' | 'ADMIN';

@Injectable()
export class DemoLoginService {
  constructor(private readonly config: ConfigService, private readonly auth: AuthService, private readonly prisma: PrismaService, private readonly passwords: PasswordService = new PasswordService()) {}

  private enabled() {
    if (this.config.get('DEMO_LOGIN_ENABLED') !== true || this.config.get('PAYMENT_MODE') !== 'mock') return false;
    try {
      const database = new URL(this.config.get<string>('DATABASE_URL', ''));
      if (database.protocol !== 'postgresql:' && database.protocol !== 'postgres:') return false;
      if (this.config.get('DEMO_LOGIN_MODE', 'local') === 'hosted') {
        // Hosted demos must use their dedicated database, never the live store.
        return database.pathname === '/altura_demo';
      }
      return this.config.get('NODE_ENV') !== 'production' && database.hostname === '127.0.0.1' && database.port === '5434' && database.pathname === '/altura_friend';
    } catch { return false; }
  }

  private credentials(role: DemoRole) {
    const email = this.config.get<string>(`${role}_SEED_EMAIL`, '').trim().toLowerCase();
    const password = this.config.get<string>(`${role}_SEED_PASSWORD`, '');
    // Only the named demo identities can be exposed through this shortcut.
    return email === `${role === 'ADMIN' ? 'admin' : 'customer'}@altura.friend.local` && password.length >= 12 ? { email, password } : null;
  }

  availability(): { roles: DemoRole[] } {
    if (portfolioDemo(this.config)) return { roles: ['CUSTOMER', 'ADMIN'] };
    return { roles: this.enabled() ? (['CUSTOMER', 'ADMIN'] as const).filter(role => this.credentials(role)) : [] };
  }

  async login(role: DemoRole, metadata: { ipAddress?: string; userAgent?: string }, visitorKey?: string) {
    if (portfolioDemo(this.config) && role === 'ADMIN') {
      // Public portfolio access is restricted by PortfolioGuard on every request.
      // The seed password stays private and is not needed for this read-only shortcut.
      const user = await this.prisma.user.findUnique({ where: { email: 'admin@altura.friend.local' } });
      if (!user || user.role !== 'ADMIN' || user.status !== 'ACTIVE') throw new ServiceUnavailableException('Demo account is temporarily unavailable');
      return { user: this.auth.toPublicUser(user), ...await this.auth.createSession(user, {}) };
    }
    if (portfolioDemo(this.config) && role === 'CUSTOMER') {
      if (!visitorKey || !/^[a-f0-9]{64}$/.test(visitorKey)) throw new NotFoundException('Demo login is unavailable');
      const passwordHash = await this.passwords.hash(randomBytes(32).toString('hex'));
      const user = await this.prisma.$transaction(async tx => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(11102601)`;
        const existing = await tx.user.findUnique({ where: { demoVisitorKey: visitorKey } });
        if (existing) {
          if (!existing.demoExpiresAt || existing.demoExpiresAt.getTime() <= Date.now()) throw new ServiceUnavailableException('Demo expired. Start a new browser session.');
          return existing;
        }
        if (await tx.user.count({ where: { demoVisitorKey: { not: null } } }) >= 500) throw new ServiceUnavailableException('Demo capacity reached. Please try again later.');
        return tx.user.create({ data: { email: `demo-${visitorKey.slice(0, 32)}@altura.example`, passwordHash, firstName: 'Demo', lastName: 'Runner', demoVisitorKey: visitorKey, demoExpiresAt: new Date(Date.now() + 86400000), wishlist: { create: {} } } });
      });
      return { user: this.auth.toPublicUser(user), ...await this.auth.createSession(user, {}) };
    }
    if (!this.availability().roles.includes(role)) throw new NotFoundException('Demo login is unavailable');
    const credentials = this.credentials(role)!;
    const user = await this.prisma.user.findUnique({ where: { email: credentials.email }, select: { role: true, status: true } });
    if (!user || user.role !== role || user.status !== 'ACTIVE') throw new ServiceUnavailableException('Demo account is temporarily unavailable');
    try { return await this.auth.login(credentials, metadata); }
    catch { throw new ServiceUnavailableException('Demo account is temporarily unavailable'); }
  }
}
