import { Injectable } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Order } from "../entities/order.entity"
import { CACHE_SERVICE, ICacheService } from "@common/cache/cache.module"
import { Inject } from "@nestjs/common"

@Injectable()
export class OrderReadService {
  constructor(
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @Inject(CACHE_SERVICE) private readonly cache: ICacheService
  ) {}

  async getOrderDetails(id: string) {
    const cacheKey = `order:details:${id}`
    const cached = await this.cache.get<any>(cacheKey)
    if (cached) return cached

    const order = await this.orderRepo.findOne({
      where: { id },
      relations: [
        "client",
        "client.user",
        "items",
        "items.product",
        "assignedOperator",
        "assignedDeliveryMan",
        "deliveryAddress",
      ],
    })
    
    if (!order) return null
    await this.cache.set(cacheKey, order, 60)
    return order
  }
}


