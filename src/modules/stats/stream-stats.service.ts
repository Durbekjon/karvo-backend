import { ForbiddenException, Injectable } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { In, Repository } from "typeorm"
import { ReferralLink } from "src/modules/referral-link/entities/referral-link.entity"
import { Order } from "src/modules/order/entities/order.entity"
import { OrderItem } from "src/modules/order-item/entities/order-item.entity"
import { OrderStatus } from "src/types/order-status.enum"
import {
  StreamStatsResponseDto,
  StreamStatsQueryDto,
} from "./dtos/stream-stats.dto"
import { Seller } from "@modules/seller/entities/seller.entity"
import { Role } from "src/types/Role"

@Injectable()
export class StreamStatsService {
  constructor(
    @InjectRepository(ReferralLink)
    private readonly referralLinkRepository: Repository<ReferralLink>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Seller)
    private readonly sellerRepository: Repository<Seller>
  ) {}

  async getStreamStatistics(
    query: StreamStatsQueryDto,
    user?: any
  ): Promise<StreamStatsResponseDto> {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        order = "DESC",
      } = query
      const offset = (page - 1) * limit

      let whereClause = ""
      const params: any[] = []
      let paramIndex = 1
      const conditions: string[] = []

      // Doim archived bo'lmaganlarni olish
      conditions.push(`"isArchived" = false`)

      // Agar user SELLER bo'lsa, faqat o'z streamlarini ko'rishi kerak
      let sellerId: string | undefined
      if (user?.role === Role.SELLER) {
        const seller = await this.sellerRepository
          .createQueryBuilder("seller")
          .select(["seller.id"])
          .where('seller."userId" = :userId', { userId: user.userId })
          .getOne()

        if (!seller) {
          throw new ForbiddenException(
            "Seller profile not found for current user"
          )
        }

        sellerId = seller.id
        conditions.push(`"sellerId" = $${paramIndex}`)
        params.push(seller.id)
        paramIndex += 1
      }

      // Search bo'lsa, title yoki code bo'yicha qidirish
      if (search) {
        conditions.push(
          `(LOWER(title) LIKE LOWER($${paramIndex}) OR LOWER(code) LIKE LOWER($${
            paramIndex + 1
          }))`
        )
        params.push(`%${search}%`, `%${search}%`)
        paramIndex += 2
      }

      if (conditions.length > 0) {
        whereClause = `WHERE ${conditions.join(" AND ")}`
      }

      // Optimized: Get count and data in parallel
      const [countResult, referralLinks] = await Promise.all([
        this.referralLinkRepository.query(
          `SELECT COUNT(*) as total FROM referral_link ${whereClause}`,
          params
        ),
        this.getReferralLinksWithPagination(
          whereClause,
          params,
          order,
          limit,
          offset
        ),
      ])

      const totalItems = parseInt(countResult[0].total)

      // Statistikalarni hisoblash
      const referralLinkIds = referralLinks.map((rl) => rl.id)
      const allStats = await this.calculateAllReferralLinkStats(referralLinkIds)

      const streamStatsItems = referralLinks.map((referralLink: any) => {
        const stats = allStats[referralLink.id] || {
          profit: 0,
          newOrders: 0,
          acceptedOrders: 0,
          deliveringOrders: 0,
          deliveredOrders: 0,
          returnedOrders: 0,
          callbackOrders: 0,
          rejectedOrders: 0,
          holdOrders: 0,
          archivedOrders: 0,
        }

        return {
          stream: referralLink.title || `Stream ${referralLink.code}`,
          profit: stats.deliveredOrders,
          visits: referralLink.clickCount,
          newOrders: stats.newOrders,
          acceptedOrders: stats.acceptedOrders,
          deliveringOrders: stats.deliveringOrders,
          deliveredOrders: stats.deliveredOrders,
          returnedOrders: stats.returnedOrders,
          rejectedOrders: stats.rejectedOrders,
          callbackOrders: stats.callbackOrders,
          holdOrders: stats.holdOrders,
          archivedOrders: stats.archivedOrders,
        }
      })

      const result = {
        data: streamStatsItems,
        pages: Math.ceil(totalItems / limit),
        page,
        limit,
        total: totalItems,
      }

      return result
    } catch (error) {
      throw new Error("Failed to fetch stream statistics")
    }
  }

  /**
   * Helper method to get referral links with pagination
   */
  private async getReferralLinksWithPagination(
    whereClause: string,
    params: any[],
    order: string,
    limit: number,
    offset: number
  ): Promise<any[]> {
    const orderClause = `ORDER BY "createdAt" ${order}`
    const limitClause = `LIMIT ${limit} OFFSET ${offset}`

    const selectQuery = `
      SELECT id, title, code, "clickCount", "earnedAmount", "paidAmount", 
             "discountApplied", "createdAt"
      FROM referral_link 
      ${whereClause}
      ${orderClause}
      ${limitClause}
    `

    return await this.referralLinkRepository.query(selectQuery, params)
  }

  private async calculateAllReferralLinkStats(
    referralLinkIds: string[]
  ): Promise<Record<string, any>> {
    if (referralLinkIds.length === 0) return {}

    // Get all order items for all referral links (matching telegram.service.ts approach)
    const orderItems = await this.orderItemRepository
      .createQueryBuilder("orderItem")
      .leftJoinAndSelect("orderItem.referralLink", "referralLink")
      .leftJoinAndSelect("orderItem.order", "order")
      .where("orderItem.referralLinkId IN (:...referralLinkIds)", {
        referralLinkIds,
      })
      .getMany()

    // Get all referral links for profit calculation
    const referralLinks = await this.referralLinkRepository.find({
      where: { id: In(referralLinkIds) },
    })
    const referralLinkMap = referralLinks.reduce((acc, rl) => {
      acc[rl.id] = rl
      return acc
    }, {})

    // Process statistics for each referral link
    const statsMap: Record<string, any> = {}

    referralLinkIds.forEach((id) => {
      statsMap[id] = {
        profit: 0,
        newOrders: 0,
        acceptedOrders: 0,
        deliveringOrders: 0,
        deliveredOrders: 0,
        returnedOrders: 0,
        callbackOrders: 0,
        rejectedOrders: 0,
        holdOrders: 0,
        archivedOrders: 0,
      }
    })

    // Group order items by referral link ID
    const orderItemsByReferralLink: Record<string, typeof orderItems> = {}
    orderItems.forEach((item) => {
      const referralLinkId = item.referralLink?.id
      if (referralLinkId) {
        if (!orderItemsByReferralLink[referralLinkId]) {
          orderItemsByReferralLink[referralLinkId] = []
        }
        orderItemsByReferralLink[referralLinkId].push(item)
      }
    })

    // Calculate statistics for each referral link (matching telegram.service.ts approach)
    Object.keys(orderItemsByReferralLink).forEach((referralLinkId) => {
      const items = orderItemsByReferralLink[referralLinkId]
      const referralLink = referralLinkMap[referralLinkId]

      // Count order items by filtering by order.status (same as telegram.service.ts)
      statsMap[referralLinkId].newOrders = items.filter(
        (item) => item.order?.status === OrderStatus.NEW
      ).length

      statsMap[referralLinkId].acceptedOrders = items.filter(
        (item) => item.order?.status === OrderStatus.READY_FOR_DELIVERY
      ).length

      statsMap[referralLinkId].deliveringOrders = items.filter(
        (item) => item.order?.status === OrderStatus.DELIVERING
      ).length

      statsMap[referralLinkId].deliveredOrders = items.filter(
        (item) => item.order?.status === OrderStatus.DELIVERED
      ).length

      statsMap[referralLinkId].returnedOrders = items.filter(
        (item) => item.order?.status === OrderStatus.RETURNED
      ).length

      statsMap[referralLinkId].rejectedOrders = items.filter(
        (item) => item.order?.status === OrderStatus.REJECTED
      ).length

      statsMap[referralLinkId].holdOrders = items.filter(
        (item) => item.order?.status === OrderStatus.HOLD
      ).length

      statsMap[referralLinkId].archivedOrders = items.filter(
        (item) => item.order?.status === OrderStatus.ARCHIVED
      ).length

      statsMap[referralLinkId].callbackOrders = items.filter(
        (item) => item.order?.status === OrderStatus.CALLBACK
      ).length

      // Calculate profit from earnedAmount (same as telegram.service.ts)
      statsMap[referralLinkId].profit = Math.round(
        Number(referralLink?.earnedAmount) || 0
      )
    })

    return statsMap
  }

  async getStreamStatisticsSummary() {
    try {
      // Get overall summary statistics using raw SQL
      const summaryQuery = `
        SELECT 
          (SELECT COUNT(*) FROM referral_link) as total_streams,
          (SELECT COUNT(*) FROM "order") as total_orders,
          (SELECT COALESCE(SUM("earnedAmount"), 0) FROM referral_link) as total_profit,
          (SELECT COALESCE(SUM("clickCount"), 0) FROM referral_link) as total_visits
      `

      const result = await this.referralLinkRepository.query(summaryQuery)
      const summary = result[0]

      return {
        totalStreams: parseInt(summary.total_streams),
        totalOrders: parseInt(summary.total_orders),
        totalProfit: Math.round(parseFloat(summary.total_profit)),
        totalVisits: parseInt(summary.total_visits),
      }
    } catch (error) {
      throw new Error("Failed to fetch stream statistics summary")
    }
  }
}
