import { Injectable } from "@nestjs/common"
import { TransactionHelper } from "@common/transaction/transaction.helper"
import { LoggerService } from "@common/logger/logger.service"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Order } from "../entities/order.entity"
import { OrderItem } from "@modules/order-item/entities/order-item.entity"
import { Seller } from "@modules/seller/entities/seller.entity"
import { CACHE_SERVICE, ICacheService } from "@common/cache/cache.module"
import { Inject } from "@nestjs/common"

@Injectable()
export class OrderSettlementService {
  constructor(
    private readonly tx: TransactionHelper,
    private readonly logger: LoggerService,
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Seller) private readonly sellerRepo: Repository<Seller>,
    @Inject(CACHE_SERVICE) private readonly cache: ICacheService
  ) {}

  async settleIfNeeded(orderId: string) {
    // Idempotency cache (short TTL)
    const idemKey = `order:settle:${orderId}`
    const done = await this.cache.get<boolean>(idemKey)
    if (done) return false

    const result = await this.tx.withTransaction(async (qr) => {
      const order = await qr.manager.getRepository(Order).findOne({ where: { id: orderId } })
      if (!order || order.status !== ("delivered" as any)) return false
      // settlement logic would go here (omitted for brevity, use existing logic in OrderService during migration)
      return true
    })

    if (result) {
      await this.cache.set(idemKey, true, 300)
      this.logger.log("OrderSettled", { orderId })
    }
    return result
  }
}


