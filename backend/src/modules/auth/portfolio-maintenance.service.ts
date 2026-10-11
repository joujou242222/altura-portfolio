import { Injectable, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { portfolioDemo } from '../../common/config/portfolio-demo';
import { OrdersService } from '../orders/orders.service';

@Injectable()
export class PortfolioMaintenanceService {
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService, private readonly orders: OrdersService) {}
  async cleanup() {
    if (!portfolioDemo(this.config)) throw new ForbiddenException();
    // Release pending stock using the ordinary commerce transition first.
    await this.orders.releaseExpiredReservations();
    return this.prisma.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(11102601)`;
      const now = new Date(), cutoff = new Date(Date.now() - 86400000);
      const expired = await tx.user.findMany({ where: { demoExpiresAt: { lt: now } }, select: { id: true } });
      const users = expired.map(u => u.id);
      const expiredOrders = await tx.order.findMany({ where: { OR: [{ userId: { in: users } }, { createdAt: { lt: cutoff } }] }, include: { items: true } });
      const orders = expiredOrders.map(o => o.id);
      const returns = await tx.returnRequest.findMany({ where: { orderId: { in: orders } }, select: { id: true } });
      const references = [...orders, ...returns.map(r => r.id)];
      // Reverse recorded inventory movements, including refunds, before deleting demo orders.
      const movements = await tx.inventoryMovement.groupBy({ by: ['variantId'], where: { referenceId: { in: references } }, _sum: { quantity: true } });
      for (const m of movements) await tx.inventory.update({ where: { variantId: m.variantId }, data: { quantity: { decrement: m._sum.quantity ?? 0 } } });
      for (const o of expiredOrders) {
        if (!o.inventoryCommittedAt && !o.inventoryReleasedAt) for (const item of o.items) {
          if (item.variantId) await tx.inventory.update({ where: { variantId: item.variantId }, data: { reservedQuantity: { decrement: item.quantity } } });
        }
      }
      await tx.returnItem.deleteMany({ where: { returnRequest: { orderId: { in: orders } } } });
      await tx.returnRequest.deleteMany({ where: { orderId: { in: orders } } });
      await tx.discountUsage.deleteMany({ where: { orderId: { in: orders } } });
      await tx.paymentWebhookEvent.deleteMany({ where: { OR: [{ orderId: { in: orders } }, { createdAt: { lt: cutoff } }] } });
      await tx.payment.deleteMany({ where: { orderId: { in: orders } } });
      await tx.shipment.deleteMany({ where: { orderId: { in: orders } } });
      await tx.orderAddress.deleteMany({ where: { orderId: { in: orders } } });
      await tx.orderItem.deleteMany({ where: { orderId: { in: orders } } });
      await tx.inventoryMovement.deleteMany({ where: { referenceId: { in: references } } });
      await tx.order.deleteMany({ where: { id: { in: orders } } });
      await tx.supportTicket.deleteMany({ where: { OR: [{ ownerUserId: { in: users } }, { createdAt: { lt: cutoff } }] } });
      await tx.cart.deleteMany({ where: { OR: [{ userId: { in: users } }, { createdAt: { lt: cutoff } }] } });
      await tx.wishlist.deleteMany({ where: { OR: [{ userId: { in: users } }, { createdAt: { lt: cutoff } }] } });
      await tx.refreshToken.deleteMany({ where: { OR: [{ expiresAt: { lt: now } }, { revokedAt: { lt: cutoff } }] } });
      await tx.auditLog.deleteMany({ where: { createdAt: { lt: cutoff } } });
      await tx.user.deleteMany({ where: { id: { in: users } } });
      await tx.demoBucket.deleteMany({ where: { resetAt: { lt: now } } });
      return { cleaned: true, expiredCustomers: users.length, expiredOrders: orders.length };
    }, { timeout: 30000 });
  }
}
