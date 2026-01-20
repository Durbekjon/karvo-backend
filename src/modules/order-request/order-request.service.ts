import { Injectable } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { OrderRequest } from "./entities/order-request.entity"
import { Order } from "src/modules/order/entities/order.entity"
import { Seller } from "src/modules/seller/entities/seller.entity"
import { OrderStatus } from "@/types/order-status.enum"

@Injectable()
export class OrderRequestService {
  constructor(
    @InjectRepository(OrderRequest)
    private orderRequestRepository: Repository<OrderRequest>
  ) {}

  async createOrderRequest(order: Order, seller: Seller): Promise<OrderRequest> {


    if (!order || !seller) {
      throw new Error("Order and Seller are required to create OrderRequest")
    }

    const orderRequest = this.orderRequestRepository.create({
      order,
      seller,
    })
  
    const savedOrderRequest = await this.orderRequestRepository.save(orderRequest)
    

    return savedOrderRequest
  }

  async getOrderRequestsBySeller(
    sellerId: string,
    page: number = 1,
    limit: number = 10,
    status?: OrderStatus
  ) {
    const whereClause: any = { 
      seller: { id: sellerId },
    };
    
    if (status) {
      whereClause.order = { status };
    }

    const [data, total] = await this.orderRequestRepository.findAndCount({
      where: whereClause,
      skip: (page - 1) * limit,
      take: limit,
      order: {
        order: {
          createdAt: "DESC",
        },
      },
      relations: [
        "order",
        "order.items",
        "order.items.product",
        "order.items.referralLink",
        "order.client",
        "order.client.user",
        "order.client.addresses",
        "order.assignedOperator",
        "order.assignedOperator.operator",
        "order.assignedDeliveryMan",
        "order.deliveryAddress",
      ],
    })
    return {
      data,
      total,
      page,
      limit,
    }
  }
}
