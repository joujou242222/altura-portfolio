import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable, Optional } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { portfolioDemo } from '../config/portfolio-demo';
import { DemoQuotaService } from './demo-quota.service';
import { RATE_LIMIT_METADATA } from './rate-limit.decorator';
import { RateLimitPolicyName, RateLimitService } from './rate-limit.service';

interface RateLimitedRequest {
  headers?: Record<string, string | string[] | undefined>;
  ip?: string;
  user?: { id?: string };
}

interface RateLimitResponse {
  setHeader(name: string, value: string | number): void;
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly limiter: RateLimitService, private readonly config: ConfigService = new ConfigService(), @Optional() private readonly quota?: DemoQuotaService) {}

  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const policyName = this.reflector.getAllAndOverride<RateLimitPolicyName>(RATE_LIMIT_METADATA, [context.getHandler(), context.getClass()]);
    if (!policyName) return true;

    const http = context.switchToHttp();
    const request = http.getRequest<RateLimitedRequest>();
    const response = http.getResponse<RateLimitResponse>();
    if (portfolioDemo(this.config)) {
      const policy = this.limiter.policy(policyName);
      if (!this.quota) throw new Error("Persistent limiter unavailable");
      return this.quota.consume(policyName, String(request.headers?.["x-altura-client"]), policy.limit, policy.windowMs).then(() => true);
    }
    const decision = this.limiter.consume(this.limiter.policy(policyName), this.identity(request, policyName));
    response.setHeader('X-RateLimit-Limit', decision.limit);
    response.setHeader('X-RateLimit-Remaining', decision.remaining);
    response.setHeader('X-RateLimit-Reset', Math.ceil(decision.resetAt / 1000));
    if (!decision.allowed) {
      const retryAfter = Math.max(1, Math.ceil(decision.retryAfterMs / 1000));
      response.setHeader('Retry-After', retryAfter);
      throw new HttpException('Too many requests; retry later', HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }

  private identity(request: RateLimitedRequest, policyName: RateLimitPolicyName): string {
    const clientIp = request.ip?.trim() || 'unknown';
    if ((policyName === 'payment-initialize' || policyName === 'mock-payment-complete') && request.user?.id) {
      return `${clientIp}:user:${request.user.id}`;
    }
    return clientIp;
  }
}
