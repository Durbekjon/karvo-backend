import { Injectable, Logger } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { OrderRequest } from "./entities/order-request.entity"
import { Order } from "src/modules/order/entities/order.entity"
import { OrderItem } from "src/modules/order-item/entities/order-item.entity"
import { Seller } from "src/modules/seller/entities/seller.entity"

@Injectable()
export class OrderRequestMigrationService {
  private readonly logger = new Logger(OrderRequestMigrationService.name)

  constructor(
    @InjectRepository(OrderRequest)
    private orderRequestRepository: Repository<OrderRequest>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Seller)
    private sellerRepository: Repository<Seller>
  ) {}

  async migrateExistingOrders(): Promise<void> {
    this.logger.log("Starting OrderRequest migration for existing orders...")

    try {
      // Check if migration has already been run
      const existingOrderRequests = await this.orderRequestRepository.count()
      if (existingOrderRequests > 0) {
        this.logger.log(
          `OrderRequest migration already completed. Found ${existingOrderRequests} existing records.`
        )
        return
      }

      // First, get order items with referral links (without joining orders to avoid column issues)
      // Select orderId explicitly to avoid loading the full order relation
      const orderItemsResult = await this.orderItemRepository
        .createQueryBuilder("orderItem")
        .select([
          "orderItem.id",
          "orderItem.orderId",
          "orderItem.quantity",
          "orderItem.price",
          "orderItem.subtotal",
          "orderItem.commissionAmount",
          "orderItem.referralLinkId",
        ])
        .leftJoinAndSelect("orderItem.referralLink", "referralLink")
        .leftJoinAndSelect("referralLink.seller", "seller")
        .where("orderItem.referralLinkId IS NOT NULL")
        .getRawAndEntities()

      // Get unique order IDs from the items
      const orderIds = new Set<string>()
      const itemsByOrderId = new Map<string, OrderItem[]>()

      for (let i = 0; i < orderItemsResult.entities.length; i++) {
        const item = orderItemsResult.entities[i]
        const raw = orderItemsResult.raw[i]
        const orderId = raw.orderItem_orderId

        if (orderId) {
          orderIds.add(orderId)
          if (!itemsByOrderId.has(orderId)) {
            itemsByOrderId.set(orderId, [])
          }
          itemsByOrderId.get(orderId)!.push(item)
        }
      }

      if (orderIds.size === 0) {
        this.logger.log("No orders with referral items found")
        return
      }

      // Fetch orders by ID using a safe query that only selects existing columns
      // Use raw query to avoid TypeORM trying to load relation columns
      const orderResults = await this.orderRepository
        .createQueryBuilder("order")
        .select([
          "order.id",
          "order.orderNumber",
          "order.status",
          "order.totalPrice",
          "order.deliveryPrice",
          "order.discountAmount",
          "order.notes",
          "order.comment",
          "order.deliveryTime",
          "order.paymentMethod",
          "order.isPaid",
          "order.createdAt",
          "order.updatedAt",
          "order.settlementApplied",
          "order.returnSettlementApplied",
          "order.clientId",
          "order.assignedOperatorId",
          "order.deliveryAddressId",
        ])
        .where("order.id IN (:...orderIds)", { orderIds: Array.from(orderIds) })
        .getRawMany()

      // Convert raw results to Order-like objects and attach items
      const ordersWithReferralItems = orderResults.map((raw: any) => {
        const order = {
          id: raw.order_id,
          orderNumber: raw.order_orderNumber,
          status: raw.order_status,
          totalPrice: raw.order_totalPrice,
          deliveryPrice: raw.order_deliveryPrice,
          discountAmount: raw.order_discountAmount,
          notes: raw.order_notes,
          comment: raw.order_comment,
          deliveryTime: raw.order_deliveryTime,
          paymentMethod: raw.order_paymentMethod,
          isPaid: raw.order_isPaid,
          createdAt: raw.order_createdAt,
          updatedAt: raw.order_updatedAt,
          settlementApplied: raw.order_settlementApplied,
          returnSettlementApplied: raw.order_returnSettlementApplied,
          clientId: raw.order_clientId,
          assignedOperatorId: raw.order_assignedOperatorId,
          deliveryAddressId: raw.order_deliveryAddressId,
          items: itemsByOrderId.get(raw.order_id) || [],
        } as unknown as Order & { items: OrderItem[] }
        return order
      })

      this.logger.log(
        `Found ${ordersWithReferralItems.length} orders with referral items`
      )

      const orderRequestsToCreate: OrderRequest[] = []
      const processedOrders = new Set<string>()

      // Process each order
      for (const order of ordersWithReferralItems) {
        // Skip if we've already processed this order
        if (processedOrders.has(order.id)) {
          continue
        }

        // Get all referral items for this order
        const referralItems = order.items.filter(
          (item) => item.referralLink?.seller
        )

        // Create order requests for each unique seller
        const sellerIds = new Set<string>()
        for (const item of referralItems) {
          if (
            item.referralLink?.seller &&
            !sellerIds.has(item.referralLink.seller.id)
          ) {
            sellerIds.add(item.referralLink.seller.id)

            const orderRequest = this.orderRequestRepository.create({
              order: order,
              seller: item.referralLink.seller,
            })

            orderRequestsToCreate.push(orderRequest)
          }
        }

        processedOrders.add(order.id)
      }

      this.logger.log(
        `Creating ${orderRequestsToCreate.length} OrderRequest records...`
      )

      // Batch insert all order requests
      if (orderRequestsToCreate.length > 0) {
        await this.orderRequestRepository.save(orderRequestsToCreate)
        this.logger.log(
          `Successfully created ${orderRequestsToCreate.length} OrderRequest records`
        )
      } else {
        this.logger.log("No OrderRequest records to create")
      }

      this.logger.log("OrderRequest migration completed successfully!")
    } catch (error) {
      this.logger.error("Error during OrderRequest migration:", error)
      throw error
    }
  }

  async getMigrationStats(): Promise<{
    totalOrders: number
    ordersWithReferralItems: number
    existingOrderRequests: number
  }> {
    const totalOrders = await this.orderRepository.count()
    
    const ordersWithReferralItems = await this.orderRepository
      .createQueryBuilder("order")
      .leftJoin("order.items", "orderItem")
      .where("orderItem.referralLinkId IS NOT NULL")
      .getCount()

    const existingOrderRequests = await this.orderRequestRepository.count()

    return {
      totalOrders,
      ordersWithReferralItems,
      existingOrderRequests,
    }
  }
}
