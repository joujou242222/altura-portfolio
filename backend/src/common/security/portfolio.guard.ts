import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';
import { portfolioDemo } from '../config/portfolio-demo';
import { DemoQuotaService } from './demo-quota.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

export function equalSecret(value: unknown, expected: string | undefined): boolean {
  if (typeof value !== 'string' || !expected) return false;
  const a = Buffer.from(value), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

@Injectable()
export class PortfolioGuard implements CanActivate {
  constructor(private readonly config: ConfigService, private readonly quota: DemoQuotaService, private readonly auth: JwtAuthGuard, private readonly prisma: PrismaService) {}
  async canActivate(context: ExecutionContext) {
    if (!portfolioDemo(this.config)) return true;
    const req = context.switchToHttp().getRequest();
    // Express matches routes without regard to case. Apply policy to its matched
    // route, including trailing slash variants, rather than trusting URL spelling.
    const path = String(req.route?.path ?? req.path).toLowerCase().replace(/^\/api\/v1/, '').replace(/\/+$/, '');
    if (path === '/portfolio/maintenance') {
      if (!equalSecret(req.headers.authorization, `Bearer ${this.config.get<string>('CRON_SECRET')}`)) throw new UnauthorizedException();
      return true;
    }
    if (!equalSecret(req.headers['x-altura-proxy-secret'], this.config.get<string>('COMMERCE_PROXY_SECRET'))) throw new UnauthorizedException('Use the portfolio storefront');
    const identity = req.headers['x-altura-visitor'];
    const client = req.headers['x-altura-client'];
    if (typeof client !== 'string' || !/^[a-f0-9]{64}$/.test(client)) throw new UnauthorizedException();
    if (typeof identity !== 'string' || !/^[a-f0-9]{64}$/.test(identity)) throw new UnauthorizedException();
    await this.quota.consume('global-requests', 'all', 20000, 86400000);
    await this.quota.consume('client-requests', client, 3000, 86400000);
    await this.quota.consume('visitor-requests', identity, 1200, 86400000);
    const write = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
    const capacities: Array<[boolean, () => Promise<number>, number]> = [
      [path === '/cart', () => this.prisma.cart.count(), 2000],
      [path === '/auth/demo-login' || path === '/auth/refresh', () => this.prisma.refreshToken.count(), 10000],
      [path === '/checkout/place-order', () => this.prisma.order.count(), 1000],
      [path === '/support', () => this.prisma.supportTicket.count(), 1000],
      [path === '/users/me/addresses' && write, () => this.prisma.address.count(), 2000],
    ];
    for (const [applies, count, limit] of capacities) if (applies && await count() >= limit) throw new ServiceUnavailableException('Demo capacity reached. Please try again after cleanup.');
    if (path === '/users/me/password' || path === '/auth/logout-all') throw new ForbiddenException('Demo identity changes are disabled');
    if (write && ['quantity'].some(key => Number(req.body?.[key]) > 3)) throw new ForbiddenException('Demo limit: three units per line');
    if (path.startsWith('/admin') && write) throw new ForbiddenException('Portfolio admin demo is read-only');
    if (['/orders/guest/lookup', '/returns/guest'].includes(path)) throw new ForbiddenException('Use your isolated customer demo account to view orders and returns');
    if (['/auth/login', '/auth/register', '/auth/reset-password'].includes(path)) throw new ForbiddenException('Use the isolated demo login. Password reset is simulated.');
    if (path === '/support') await this.auth.canActivate(context);
    if (path.startsWith('/payments/webhooks/') || path.startsWith('/orders/maintenance/')) throw new ForbiddenException('External integrations are disabled in the portfolio demo');
    if (write) {
      await this.quota.consume('global-writes', 'all', 1500, 86400000);
      await this.quota.consume('visitor-writes', identity, 120, 86400000);
      if (req.headers.authorization && !path.startsWith('/auth/')) {
        await this.auth.canActivate(context);
        if (req.user.role === 'ADMIN') throw new ForbiddenException('Portfolio admin demo is read-only');
      }
      if (path === '/checkout/place-order') {
        await this.auth.canActivate(context);
        await this.quota.consume('visitor-orders', identity, 5, 86400000);
      }
      const sanitize = (value: any): void => {
        if (!value || typeof value !== 'object') return;
        if (Array.isArray(value)) { value.forEach(sanitize); return; }
        const fixtures: Record<string, string> = { email: 'visitor@altura.example', name: 'Demo Runner', firstName: 'Demo', lastName: 'Runner', recipientName: 'Demo Runner', phone: '01000000000', line1: '1 Demo Street', line2: '', city: 'Cairo', region: 'Cairo', postalCode: '11511', label: 'Demo address', customerNote: 'Portfolio demonstration', orderReference: 'ALT-DEMO', countryCode: 'EG', notes: 'Portfolio demonstration', reason: 'Demo return', message: 'This is a synthetic portfolio support message.', subject: 'Portfolio demonstration' };
        for (const key of Object.keys(value)) {
          if (key in fixtures) value[key] = fixtures[key];
          else if (typeof value[key] === 'object') sanitize(value[key]);
        }
      };
      if (!path.includes('/lookup') && !path.includes('/mock/') && path !== '/payments/initialize') sanitize(req.body);
      if (path === '/checkout/quote' || path === '/checkout/place-order') delete req.body?.email;
    }
    return true;
  }
}
