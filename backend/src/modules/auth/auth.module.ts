import { PasswordRecoveryService } from './password-recovery.service';
import { PasswordResetMailService } from './password-reset-mail.service';
import { Module } from '@nestjs/common';
import { PortfolioController } from './portfolio.controller';
import { PortfolioMaintenanceService } from './portfolio-maintenance.service';
import { OrdersModule } from '../orders/orders.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { DemoLoginService } from './demo-login.service';

@Module({
  imports: [OrdersModule],
  controllers: [AuthController, PortfolioController],
  providers: [PortfolioMaintenanceService, AuthService, DemoLoginService, PasswordRecoveryService, PasswordResetMailService],
  exports: [AuthService, PasswordResetMailService],
})
export class AuthModule {}
