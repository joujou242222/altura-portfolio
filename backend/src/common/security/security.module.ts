import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PortfolioGuard } from './portfolio.guard';
import { DemoQuotaService } from './demo-quota.service';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import { JwtTokenService } from './jwt-token.service';
import { PasswordService } from './password.service';
import { RefreshCookieService } from './refresh-cookie.service';
import { GuestSessionService } from './guest-session.service';
import { RateLimitGuard } from './rate-limit.guard';
import { RateLimitService } from './rate-limit.service';

@Global()
@Module({
  imports: [JwtModule.register({})],
  providers: [
    DemoQuotaService,
    { provide: APP_GUARD, useClass: PortfolioGuard },
    PasswordService,
    JwtTokenService,
    RefreshCookieService,
    JwtAuthGuard,
    RolesGuard,
    OptionalJwtAuthGuard,
    RateLimitGuard,
    RateLimitService,
    GuestSessionService,
  ],
  exports: [
    DemoQuotaService,
    PasswordService,
    JwtTokenService,
    RefreshCookieService,
    JwtAuthGuard,
    RolesGuard,
    OptionalJwtAuthGuard,
    GuestSessionService,
    RateLimitGuard,
    RateLimitService,
  ],
})
export class SecurityModule {}
