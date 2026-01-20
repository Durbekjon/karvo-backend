import { Injectable } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Order } from "@modules/order/entities/order.entity"
import { OrderItem } from "@modules/order-item/entities/order-item.entity"
import { CompetitionService } from "../competition.service"
import { OrderStatus } from "src/types/order-status.enum"

@Injectable()
export class CompetitionIntegrationService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    private readonly competitionService: CompetitionService
  ) {}

  /**
   * Handle order status change and award competition points if applicable
   */
  async handleOrderStatusChange(orderId: string, newStatus: OrderStatus, previousStatus: OrderStatus): Promise<void> {
    // Only process when order is delivered for the first time
    if (newStatus !== OrderStatus.DELIVERED || previousStatus === OrderStatus.DELIVERED) {
      return
    }

    try {
      // Get order with items and referral links
      const order = await this.orderRepo.findOne({
        where: { id: orderId },
        relations: ["items", "items.referralLink", "items.referralLink.seller"],
      })

      if (!order) {
        return
      }

      // Get active competition
      const activeCompetition =
        await this.competitionService.getActiveCompetition()
      if (!activeCompetition) {
        return // No active competition
      }

      // Process each order item that has a referral link
      const sellerIds = new Set<string>()

      for (const item of order.items) {
        if (item.referralLink?.seller?.id) {
          sellerIds.add(item.referralLink.seller.id)
        }
      }

      // Award points to each unique seller
      for (const sellerId of sellerIds) {
        await this.competitionService.addParticipant(
          activeCompetition.id,
          sellerId
        )
      }

      // Points awarded successfully - could add metrics here
    } catch (error) {
      console.error(
        `[CompetitionIntegration] Error processing order ${orderId}:`,
        error
      )
      // Log error but don't throw to avoid breaking order processing
      // Consider implementing retry mechanism or dead letter queue for failed competitions
    }
  }

  /**
   * Update competition statuses based on current date
   * This should be called periodically (e.g., via cron job)
   */
  async updateCompetitionStatuses(): Promise<void> {
    try {
      await this.competitionService.updateCompetitionStatus()
      console.log("[CompetitionIntegration] Competition statuses updated")
    } catch (error) {
      console.error("[CompetitionIntegration] Error updating competition statuses:", error)
    }
  }
}
