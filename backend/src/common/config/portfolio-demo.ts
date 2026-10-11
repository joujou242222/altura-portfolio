import { ConfigService } from '@nestjs/config';

/** A flag alone must never unlock simulated production payments. */
export function portfolioDemo(config: ConfigService): boolean {
  if (config.get('PORTFOLIO_DEMO_ENABLED') !== true) return false;
  try {
    const db = new URL(config.get<string>('DATABASE_URL', ''));
    return ['postgres:', 'postgresql:'].includes(db.protocol) && db.pathname === '/altura_demo'
      && config.get('PAYMENT_MODE') === 'mock' && config.get('DEMO_LOGIN_MODE') === 'hosted'
      && config.get('DEMO_LOGIN_ENABLED') === true;
  } catch { return false; }
}
