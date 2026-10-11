import { Controller, Get } from '@nestjs/common';
import { PortfolioMaintenanceService } from './portfolio-maintenance.service';

@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly maintenance: PortfolioMaintenanceService) {}
  // Protected by PortfolioGuard + CRON_SECRET. Contains synthetic demo data only.
  @Get('maintenance')
  cleanup() { return this.maintenance.cleanup(); }
}
