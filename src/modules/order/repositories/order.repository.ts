import { Injectable } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Order } from "../entities/order.entity"

export interface PaginationOptions {
  page: number
  limit: number
}

@Injectable()
export class OrderRepository {
  constructor(
    @InjectRepository(Order)
    private readonly repo: Repository<Order>
  ) {}

  findByIdWithRelations(id: string) {
    return this.repo.findOne({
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
  }

  async findBySeller(sellerId: string, { page, limit }: PaginationOptions) {
    return this.repo
      .createQueryBuilder("o")
      .leftJoin("o.items", "it")
      .leftJoin("it.product", "p")
      .select([
        "o.id",
        "o.orderNumber",
        "o.status",
        "o.totalPrice",
        "o.createdAt",
      ])
      .where("p.sellerId = :sellerId", { sellerId })
      .orderBy("o.createdAt", "DESC")
      .skip((page - 1) * limit)
      .take(limit)
      .getMany()
  }

  async findPendingForSettlement() {
    return this.repo.find({ where: { status: "delivered" as any } })
  }
}


