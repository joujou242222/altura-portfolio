import { ConfigService } from '@nestjs/config';
import { portfolioDemo } from '../config/portfolio-demo';
import { envValidationSchema } from '../config/env.validation';
import { PortfolioGuard } from './portfolio.guard';
import { PasswordResetMailService } from '../../modules/auth/password-reset-mail.service';
import { PaymentsService } from '../../modules/payments/payments.service';

const profile = { NODE_ENV: 'production', PORTFOLIO_DEMO_ENABLED: true, DEMO_LOGIN_ENABLED: true,
  DEMO_LOGIN_MODE: 'hosted', PAYMENT_MODE: 'mock', DATABASE_URL: 'postgresql://test:test@localhost/altura_demo',
  COMMERCE_PROXY_SECRET: 'synthetic-proxy-secret-that-is-long-enough', CRON_SECRET: 'synthetic-cron-secret-that-is-long-enough',
  JWT_ACCESS_SECRET: 'synthetic-access-secret-that-is-long-enough', JWT_REFRESH_SECRET: 'synthetic-refresh-secret-that-is-long-enough' };
describe('production portfolio boundary', () => {
  it('fails closed for a different database, a missing flag, or a real provider', () => {
    expect(portfolioDemo(new ConfigService(profile))).toBe(true);
    for (const patch of [{ PORTFOLIO_DEMO_ENABLED: false }, { DATABASE_URL: 'postgresql://test:test@localhost/live' }, { PAYMENT_MODE: 'stripe' }]) {
      expect(portfolioDemo(new ConfigService({ ...profile, ...patch }))).toBe(false);
    }
    for (const patch of [{ DATABASE_URL: 'postgresql://test:test@localhost/live' }, { SMTP_PASSWORD: 'private-test-value' }, { DEMO_LOGIN_ENABLED: false }]) {
      expect(envValidationSchema.validate({ ...profile, ...patch }).error).toBeDefined();
    }
    const validated = envValidationSchema.validate(profile);
    expect(validated.error).toBeUndefined();
    expect(validated.value.SUPPORT_EMAIL_WORKER_ENABLED).toBe(false);
  });
  it('blocks admin writes and direct backend access before any controller runs', async () => {
    const quota = { consume: jest.fn().mockResolvedValue(1) };
    const guard = new PortfolioGuard(new ConfigService(profile), quota as never, {} as never, {} as never);
    const context = (method: string, path: string, headers: object) => ({ switchToHttp: () => ({ getRequest: () => ({ method, path, headers }) }) }) as any;
    await expect(guard.canActivate(context('GET', '/api/v1/catalog/products', {}))).rejects.toMatchObject({ status: 401 });
    const headers = { 'x-altura-proxy-secret': profile.COMMERCE_PROXY_SECRET, 'x-altura-visitor': 'a'.repeat(64), 'x-altura-client': 'b'.repeat(64) };
    for (const method of ['POST', 'PATCH', 'DELETE', 'PUT']) {
      await expect(guard.canActivate(context(method, '/api/v1/admin/catalog/products', headers))).rejects.toMatchObject({ status: 403 });
      await expect(guard.canActivate(context(method, '/API/V1/ADMIN/catalog/products/', headers))).rejects.toMatchObject({ status: 403 });
    }
    await expect(guard.canActivate(context('GET', '/api/v1/portfolio/maintenance', {}))).rejects.toMatchObject({ status: 401 });
  });
  it('does not contact mail providers even if called with a reset link', async () => {
    const fetcher = jest.spyOn(global, 'fetch');
    try {
      const mail = new PasswordResetMailService(new ConfigService(profile));
      await mail.send('synthetic@altura.example', 'https://example.invalid/#token=private-test-token');
      expect(fetcher).not.toHaveBeenCalled();
    } finally { fetcher.mockRestore(); }
  });
  it('keeps ordinary production mock completion blocked', async () => {
    const service = new PaymentsService({} as never, new ConfigService({ ...profile, PORTFOLIO_DEMO_ENABLED: false }), {} as never, {} as never, {} as never);
    await expect(service.completeMock('synthetic-payment', { outcome: 'paid' }, 'synthetic-user')).rejects.toMatchObject({ status: 403 });
  });
});
