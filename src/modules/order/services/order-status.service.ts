import { Injectable } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Order } from "../entities/order.entity"
import { OrderStatus } from "@/types/order-status.enum"
import { Role } from "@/types/Role"
import { OrderPolicy } from "../policy/order.policy"
import { TransactionHelper } from "@common/transaction/transaction.helper"
import { LoggerService } from "@common/logger/logger.service"
import { TranslatableException } from "@/utils/exception"

export interface UserContext {
  id: string
  role: Role
}

@Injectable()
export class OrderStatusService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    private readonly tx: TransactionHelper,
    private readonly logger: LoggerService
  ) {}

  async changeStatus(orderId: string, to: OrderStatus, actor: UserContext) {
    const order = await this.orderRepo.findOne({ where: { id: orderId } })
    if (!order) throw new TranslatableException("errors.notFound", null, 404)

    if (!OrderPolicy.canChangeStatus(actor.role, order.status, to)) {
      throw new TranslatableException("errors.order.invalid_status_transition", null, 403)
    }

    return this.tx.withTransaction(async (qr) => {
      const repo = qr.manager.getRepository(Order)
      const current = await repo.findOne({ where: { id: orderId } })
      if (!current) throw new TranslatableException("errors.notFound", null, 404)
      const previous = current.status
      current.status = to
      await repo.save(current)

      this.logger.log("OrderStatusChanged", {
        orderId: current.id,
        from: previous,
        to,
        actorId: actor.id,
        actorRole: actor.role,
      })
      return current
    })
  }
}


