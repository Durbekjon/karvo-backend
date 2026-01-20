import { Injectable, Logger } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { InjectRepository } from "@nestjs/typeorm"
import { Between, In, Repository, MoreThanOrEqual } from "typeorm"
import { SendMessageDto } from "./dto/send-message.dto"
import { WebhookDto } from "./dto/webhook.dto"
import { BalanceResponseDto } from "./dto/balance-response.dto"
import {
  PaymentHistoryResponseDto,
  PaymentHistoryItemDto,
} from "./dto/payment-history.dto"
import { StatisticsResponseDto } from "./dto/statistics-response.dto"
import { EnhancedStatisticsResponseDto } from "./dto/enhanced-statistics-response.dto"
import { Seller } from "@modules/seller/entities/seller.entity"
import { User } from "@modules/user/entities/user.entity"
import { Transaction } from "@modules/transaction/entities/transaction.entity"
import { WithdrawRequest } from "@modules/transaction/entities/withdraw-request.entity"
import { OrderItem } from "@modules/order-item/entities/order-item.entity"
import { Order } from "@modules/order/entities/order.entity"
import { TelegramBotConnection } from "@modules/account-link/entities/telegram-bot-connection.entity"
import { ReferralLink } from "@modules/referral-link/entities/referral-link.entity"
import { ReferralLinkClick } from "@modules/referral-link/entities/referral-link-click.entity"
import { OrderStatus } from "@/types/order-status.enum"

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name)
  private readonly botToken: string
  private readonly apiUrl: string

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Seller) private readonly sellerRepo: Repository<Seller>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Transaction)
    private readonly transactionRepo: Repository<Transaction>,
    @InjectRepository(WithdrawRequest)
    private readonly withdrawRequestRepo: Repository<WithdrawRequest>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @InjectRepository(TelegramBotConnection)
    private readonly telegramBotConnectionRepo: Repository<TelegramBotConnection>,
    @InjectRepository(ReferralLink)
    private readonly referralLinkRepo: Repository<ReferralLink>,
    @InjectRepository(ReferralLinkClick)
    private readonly referralLinkClickRepo: Repository<ReferralLinkClick>
  ) {
    this.botToken = this.configService.get<string>("TELEGRAM_BOT_TOKEN") || ""
    this.apiUrl = `https://api.telegram.org/bot${this.botToken}`
  }

  async getStatus() {
    try {
      if (!this.botToken) {
        return {
          status: "error",
          message: "Telegram bot token not configured",
        }
      }

      // Make a simple API call to check bot status
      const response = await fetch(`${this.apiUrl}/getMe`)
      const data = await response.json()

      if (data.ok) {
        return {
          status: "active",
          bot: data.result,
          message: "Telegram bot is active",
        }
      } else {
        return {
          status: "error",
          message: data.description || "Failed to get bot status",
        }
      }
    } catch (error) {
      this.logger.error("Error getting telegram bot status:", error)
      return {
        status: "error",
        message: "Failed to connect to Telegram API",
      }
    }
  }

  async handleWebhook(payload: WebhookDto) {
    try {
      this.logger.log(
        "Received telegram webhook:",
        JSON.stringify(payload, null, 2)
      )

      // Process the webhook payload here
      // This is where you would handle incoming messages, commands, etc.

      return {
        success: true,
        message: "Webhook processed successfully",
      }
    } catch (error) {
      this.logger.error("Error handling telegram webhook:", error)
      return {
        success: false,
        message: "Failed to process webhook",
      }
    }
  }

  async sendMessage(messageData: SendMessageDto) {
    try {
      if (!this.botToken) {
        throw new Error("Telegram bot token not configured")
      }

      const { chatId, text, parseMode = "HTML" } = messageData

      if (!chatId || !text) {
        throw new Error("chatId and text are required")
      }

      const response = await fetch(`${this.apiUrl}/sendMessage`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: text,
          parse_mode: parseMode,
        }),
      })

      const data = await response.json()

      if (data.ok) {
        return {
          success: true,
          message: "Message sent successfully",
          messageId: data.result.message_id,
        }
      } else {
        throw new Error(data.description || "Failed to send message")
      }
    } catch (error) {
      this.logger.error("Error sending telegram message:", error)
      return {
        success: false,
        message: error.message || "Failed to send message",
      }
    }
  }

  async getUpdates(offset?: number, limit?: number) {
    try {
      if (!this.botToken) {
        throw new Error("Telegram bot token not configured")
      }

      const params = new URLSearchParams()
      if (offset !== undefined) params.append("offset", offset.toString())
      if (limit !== undefined) params.append("limit", limit.toString())

      const response = await fetch(`${this.apiUrl}/getUpdates?${params}`)
      const data = await response.json()

      if (data.ok) {
        return {
          success: true,
          updates: data.result,
        }
      } else {
        throw new Error(data.description || "Failed to get updates")
      }
    } catch (error) {
      this.logger.error("Error getting telegram updates:", error)
      return {
        success: false,
        message: error.message || "Failed to get updates",
      }
    }
  }

  /**
   * Validate seller by telegram ID using TelegramBotConnection model
   */
  private async validateSellerByTelegramId(
    telegramId: string
  ): Promise<Seller> {
    const connection = await this.telegramBotConnectionRepo.findOne({
      where: {
        telegramId,
        isActive: true,
      },
      relations: ["seller"],
    })

    if (!connection || !connection.seller) {
      throw new Error("Seller not found")
    }

    return connection.seller
  }

  /**
   * Get seller balance by telegram ID
   */
  async getBalanceByTelegram(telegramId: string): Promise<BalanceResponseDto> {
    const seller = await this.validateSellerByTelegramId(telegramId)

    return {
      balance: Number(seller.balance) || 0,
    }
  }

  /**
   * Get seller payment history by telegram ID
   */
  async getPaymentsByTelegram(
    telegramId: string
  ): Promise<PaymentHistoryResponseDto> {
    const seller = await this.validateSellerByTelegramId(telegramId)

    // Get withdrawal requests (expense payments)
    const withdrawals = await this.withdrawRequestRepo.find({
      where: { seller: { id: seller.id } },
      order: { createdAt: "DESC" },
    })

    // Combine and format payments
    const payments: PaymentHistoryItemDto[] = []

    // Add withdrawals as expenses
    withdrawals.forEach((withdrawal) => {
      payments.push({
        id: withdrawal.id,
        amount: Number(withdrawal.amount), // Negative for withdrawals
        date: withdrawal.createdAt.toISOString(),
        status: withdrawal.status.toLowerCase(),
      })
    })

    // Sort by date descending
    payments.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    )

    return {
      payments,
      total: payments.length,
    }
  }

  /**
   * Get seller statistics by telegram ID
   */
  async getStatisticsByTelegram(
    telegramId: string,
    period: string = "daily"
  ): Promise<StatisticsResponseDto> {
    const seller = await this.validateSellerByTelegramId(telegramId)

    // Calculate date range based on period
    const now = new Date()
    let periodStart: Date
    let periodEnd: Date = new Date(now)

    switch (period) {
      case "daily":
        periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        break
      case "yesterday":
        const yesterday = new Date(now)
        yesterday.setDate(yesterday.getDate() - 1)
        periodStart = new Date(
          yesterday.getFullYear(),
          yesterday.getMonth(),
          yesterday.getDate()
        )
        periodEnd = new Date(
          yesterday.getFullYear(),
          yesterday.getMonth(),
          yesterday.getDate(),
          23,
          59,
          59,
          999
        )
        break
      case "weekly":
        periodStart = new Date(now)
        periodStart.setDate(now.getDate() - 7)
        break
      case "monthly":
        periodStart = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      default:
        periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    }

    // Get order items for this seller in the period
    const orderItems = await this.orderItemRepo
      .createQueryBuilder("orderItem")
      .leftJoin("orderItem.referralLink", "referralLink")
      .leftJoin("orderItem.order", "order")
      .leftJoin("orderItem.product", "product")
      .where("referralLink.sellerId = :sellerId", { sellerId: seller.id })
      .andWhere("order.createdAt >= :periodStart", { periodStart })
      .andWhere("order.createdAt <= :periodEnd", { periodEnd })
      .getMany()
    const referralLinks = await this.referralLinkRepo.find({
      where: { seller: { id: seller.id } },
    })
    // Calculate statistics
    const visits = referralLinks.reduce((sum, link) => sum + link.clickCount, 0)
    const newOrders = orderItems.filter(
      (item) => item.order.status === OrderStatus.NEW
    ).length
    const delivered = orderItems.filter(
      (item) => item.order.status === OrderStatus.DELIVERED
    ).length
    const delivering = orderItems.filter(
      (item) => item.order.status === OrderStatus.DELIVERING
    ).length
    const cancelled = orderItems.filter(
      (item) => item.order.status === OrderStatus.REJECTED
    ).length
    const totalAmount = orderItems
      .filter(
        (item) =>
          item.order.status === OrderStatus.DELIVERED
      )
      .reduce((sum, item) => sum + Number(item.price) , 0)

    return {
      period,
      periodStart: periodStart.toISOString(),
      periodEnd: periodEnd.toISOString(),
      visits,
      newOrders,
      delivered,
      delivering,
      cancelled,
      totalAmount,
    }
  }

  /**
   * Get enhanced seller statistics by telegram ID with visits, order counts by status, and total amount
   */
  async getEnhancedStatisticsByTelegram(
    telegramId: string,
    period: string = "daily"
  ): Promise<EnhancedStatisticsResponseDto> {
    this.logger.debug(
      `[getEnhancedStatisticsByTelegram] Called with telegramId=${telegramId}, period=${period}`
    )
    this.logger.debug(
      `[getEnhancedStatisticsByTelegram] Period details: type=${typeof period}, length=${period?.length}, value="${period}"`
    )
    const seller = await this.validateSellerByTelegramId(telegramId)

    // Calculate date range based on period
    const now = new Date()
    let periodStart: Date
    let periodEnd: Date = new Date(now)
    switch (period) {
      case "daily":
        periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        break
      case "yesterday":
        const yesterday = new Date(now)
        yesterday.setDate(yesterday.getDate() - 1)
        periodStart = new Date(
          yesterday.getFullYear(),
          yesterday.getMonth(),
          yesterday.getDate()
        )
        periodEnd = new Date(
          yesterday.getFullYear(),
          yesterday.getMonth(),
          yesterday.getDate(),
          23,
          59,
          59,
          999
        )
        break
      case "weekly":
        periodStart = new Date(now)
        periodStart.setDate(now.getDate() - 7)
        break
      case "monthly":
        periodStart = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      default:
        periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    }

    // Use new tracking for daily/weekly, old method for monthly
    let visits = 0

    if (period === "daily" || period === "weekly" || period === "yesterday") {
      // Use new tracking system for daily/weekly/yesterday
      visits = await this.referralLinkClickRepo
        .createQueryBuilder("click")
        .innerJoin("click.referralLink", "referralLink")
        .innerJoin("referralLink.seller", "seller")
        .where("seller.id = :sellerId", { sellerId: seller.id })
        .andWhere("click.clickedAt >= :periodStart", { periodStart })
        .andWhere("click.clickedAt <= :periodEnd", { periodEnd })
        .getCount()

      this.logger.debug(
        `[getEnhancedStatisticsByTelegram] Using tracking system for ${period}: ${periodStart.toISOString()} to ${periodEnd.toISOString()}, visits=${visits}`
      )
    } else if (period === "monthly") {
      // Use old method for monthly (filter by referral link creation date)
      const referralLinks = await this.referralLinkRepo.find({
        where: {
          seller: { id: seller.id },
          createdAt: Between(periodStart, periodEnd),
        },
      })

      // Calculate total visits (sum of clickCount from all referral links)
      visits = referralLinks.reduce((sum, link) => sum + link.clickCount, 0)

      this.logger.debug(
        `[getEnhancedStatisticsByTelegram] Using old method for monthly: ${periodStart.toISOString()} to ${periodEnd.toISOString()}, links=${referralLinks.length}, visits=${visits}`
      )
    } else {
      // Default: use new tracking system
      visits = await this.referralLinkClickRepo
        .createQueryBuilder("click")
        .innerJoin("click.referralLink", "referralLink")
        .innerJoin("referralLink.seller", "seller")
        .where("seller.id = :sellerId", { sellerId: seller.id })
        .andWhere("click.clickedAt >= :periodStart", { periodStart })
        .andWhere("click.clickedAt <= :periodEnd", { periodEnd })
        .getCount()

      this.logger.debug(
        `[getEnhancedStatisticsByTelegram] Default tracking for ${period}: ${periodStart.toISOString()} to ${periodEnd.toISOString()}, visits=${visits}`
      )
    }

    // Get order IDs that have items with this seller's referral links
    const orderIdsResult = await this.orderRepo
      .createQueryBuilder("order")
      .leftJoin("order.items", "orderItem")
      .leftJoin("orderItem.referralLink", "referralLink")
      .select("DISTINCT order.id", "id")
      .where("referralLink.sellerId = :sellerId", { sellerId: seller.id })
      .andWhere("order.createdAt >= :periodStart", { periodStart })
      .andWhere("order.createdAt <= :periodEnd", { periodEnd })
      .getRawMany()

    const orderIds = orderIdsResult
      .map((row) => row.id)
      .filter((id) => id !== null)

    // Get full orders with all their items
    const orders =
      orderIds.length > 0
        ? await this.orderRepo.find({
            where: { id: In(orderIds) },
            relations: ["items"],
          })
        : []
    // Count orders by status
    const newOrders = orders.filter(
      (order) => order.status === OrderStatus.NEW
    ).length
    const delivered = orders.filter(
      (order) => order.status === OrderStatus.DELIVERED
    ).length
    const delivering = orders.filter(
      (order) => order.status === OrderStatus.DELIVERING
    ).length
    const readyForDelivery = orders.filter(
      (order) => order.status === OrderStatus.READY_FOR_DELIVERY
    ).length
    const cancelled = orders.filter(
      (order) => order.status === OrderStatus.REJECTED
    ).length
    const hold = orders.filter(
      (order) => order.status === OrderStatus.HOLD
    ).length
    const archived = orders.filter(
      (order) => order.status === OrderStatus.ARCHIVED
    ).length
    const callback = orders.filter(
      (order) => order.status === OrderStatus.CALLBACK
    ).length
    const returned = orders.filter(
      (order) => order.status === OrderStatus.RETURNED
    ).length

    // Calculate total amount
    let totalAmount = orders
      .filter((order) => order.status === OrderStatus.DELIVERED)
      .reduce((sum, order) => {
        // Use order.totalPrice; ensure it's a valid number
        const orderTotalPrice = Number(order.items.reduce((sum, item) => sum + Number(item.commissionAmount), 0) || 0)
        if (isNaN(orderTotalPrice)) {
          this.logger.warn(
            `[getEnhancedStatisticsByTelegram] Order ${order.id} has invalid totalPrice: ${order.totalPrice}`
          )
          return sum
        }
        return sum + orderTotalPrice
      }, 0)
    totalAmount = Math.round(totalAmount)
    return {
      period,
      visits,
      newOrders,
      readyForDelivery,
      delivered,
      delivering,
      cancelled,
      hold,
      archived,
      callback,
      returned,
      totalAmount,
    }
  }
}
