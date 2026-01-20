import { Injectable } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { User } from "@modules/user/entities/user.entity"
import { MoreThan, Repository } from "typeorm"
// import { UserGrowthChartDto } from "./dtos/stats.dto"
import { Order } from "src/modules/order/entities/order.entity"
import { OrderStatus } from "src/types/order-status.enum"
import { Client } from "src/modules/client/entities/client.entity"
import {
  ChartDataPointDto,
  ChartMetadataDto,
  UserGrowthChartResponseDto,
  SalesChartResponseDto,
  OrdersChartResponseDto,
} from "./dtos/stats.dto"
import { Seller } from "@modules/seller/entities/seller.entity"
import { Role } from "src/types/Role"
import { StatsCacheService } from "./stats-cache.service"

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    @InjectRepository(Seller)
    private readonly sellerRepository: Repository<Seller>,
    private readonly statsCacheService: StatsCacheService
  ) {}

  /**
   * Improved growth calculation that handles all edge cases
   * @param currentTotal Current period total
   * @param previousTotal Previous period total
   * @returns Growth percentage (can be negative, very high, or 0)
   */
  private calculateGrowthPercentage(
    currentTotal: number,
    previousTotal: number
  ): number {
    if (previousTotal !== 0) {
      // Standard growth calculation: ((current - previous) / |previous|) * 100
      // Use absolute value to handle negative previous values correctly
      const growth =
        ((currentTotal - previousTotal) / Math.abs(previousTotal)) * 100

      // Cap extremely high values at 10000% to avoid infinity display issues
      // but still show it's very high growth
      return Math.min(Math.max(growth, -10000), 10000)
    } else if (currentTotal > 0) {
      // Previous was 0, current > 0: treat as 100% growth for UX
      return 100
    } else if (currentTotal < 0) {
      // Previous was 0, current < 0: treat as -100% for UX
      return -100
    }
    // If both are 0, growth remains 0
    return 0
  }
  /**
   * Calculate precise date ranges to avoid off-by-one errors and month length issues
   */
  private calculateDateRanges(
    periodType: "hours" | "days" | "months",
    amount: number,
    alias: string
  ) {
    const now = new Date()
    let currentStart: Date
    let currentEnd: Date
    let previousStart: Date
    let previousEnd: Date
    let groupBy: string
    let periodLabel: string

    switch (periodType) {
      case "hours":
        // Include current hour in the range
        currentEnd = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          now.getHours() + 1,
          0,
          0,
          0
        )
        currentStart = new Date(currentEnd.getTime() - amount * 60 * 60 * 1000)
        previousEnd = new Date(currentStart)
        previousStart = new Date(
          currentStart.getTime() - amount * 60 * 60 * 1000
        )
        groupBy = `DATE_TRUNC('hour', "${alias}"."createdAt")`
        periodLabel = `${amount} soat`
        break
      case "days":
        // Include current day in the range
        currentEnd = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + 1,
          0,
          0,
          0,
          0
        )
        currentStart = new Date(
          currentEnd.getTime() - amount * 24 * 60 * 60 * 1000
        )
        previousEnd = new Date(currentStart)
        previousStart = new Date(
          currentStart.getTime() - amount * 24 * 60 * 60 * 1000
        )
        groupBy = `DATE("${alias}"."createdAt")`
        periodLabel = `${amount} kun`
        break
      case "months":
        // Include current month in the range
        // For "last 12 months", include current month and go back exactly 12 months
        currentEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1) // First day of next month
        currentStart = new Date(
          now.getFullYear(),
          now.getMonth() - amount + 1,
          1
        ) // First day of month 'amount' months ago
        previousEnd = new Date(currentStart)
        previousStart = new Date(
          currentStart.getFullYear(),
          currentStart.getMonth() - amount,
          1
        )
        groupBy = `DATE_TRUNC('month', "${alias}"."createdAt")`
        periodLabel = `${amount} oy`
        break
      default:
        throw new Error("Invalid periodType")
    }

    return {
      currentStart,
      currentEnd,
      previousStart,
      previousEnd,
      groupBy,
      periodLabel,
    }
  }

  /**
   * Generate complete date buckets for the given period
   */
  private generateDateBuckets(
    periodType: "hours" | "days" | "months",
    start: Date,
    end: Date,
    amount: number
  ): string[] {
    const buckets: string[] = []
    const current = new Date(start)

    if (periodType === "months") {
      // For months, generate exactly 'amount' buckets starting from currentStart
      // But we need to include the current month, so we start from currentStart and go forward
      for (let i = 0; i < amount + 1; i++) {
        const key = new Date(
          Date.UTC(
            current.getUTCFullYear(),
            current.getUTCMonth(),
            1,
            0,
            0,
            0,
            0
          )
        ).toISOString()
        buckets.push(key)
        // Use setMonth instead of setUTCMonth to avoid timezone issues
        current.setMonth(current.getMonth() + 1)
      }
      return buckets
    }

    // For hours and days, generate exactly 'amount' buckets
    for (let i = 0; i < amount; i++) {
      let key: string
      switch (periodType) {
        case "hours":
          key = new Date(current).toISOString().slice(0, 13) + ":00:00.000Z"
          current.setHours(current.getHours() + 1)
          break
        case "days":
          key = new Date(
            Date.UTC(
              current.getUTCFullYear(),
              current.getUTCMonth(),
              current.getUTCDate()
            )
          ).toISOString()
          current.setUTCDate(current.getUTCDate() + 1)
          break
      }
      buckets.push(key!)
    }

    return buckets
  }

  /**
   * Fill missing data points with zero values
   */
  private fillMissingDataPoints(
    rawData: { date: string; count?: string; amount?: string }[],
    dateBuckets: string[],
    valueField: "count" | "amount" = "count",
    periodType: "hours" | "days" | "months" = "months"
  ): ChartDataPointDto[] {
    const dataMap = new Map<string, number>()

    // Map existing data - normalize dates for comparison
    rawData.forEach((item) => {
      const value =
        valueField === "count"
          ? Number(item.count || 0)
          : Number(item.amount || 0)

      // Normalize the date based on period type
      const normalizedDate = new Date(item.date)
      let normalizedKey: string

      switch (periodType) {
        case "hours":
          normalizedKey =
            new Date(normalizedDate).toISOString().slice(0, 13) + ":00:00.000Z"
          break
        case "days":
          normalizedKey = new Date(
            Date.UTC(
              normalizedDate.getUTCFullYear(),
              normalizedDate.getUTCMonth(),
              normalizedDate.getUTCDate()
            )
          ).toISOString()
          break
        case "months":
          normalizedKey = new Date(
            Date.UTC(
              normalizedDate.getUTCFullYear(),
              normalizedDate.getUTCMonth(),
              1,
              0,
              0,
              0,
              0
            )
          ).toISOString()
          break
      }

      dataMap.set(normalizedKey, value)
    })

    // Generate complete chart data
    return dateBuckets.map((date, index) => {
      // Also normalize the bucket date for comparison
      const normalizedBucketDate = new Date(date)
      let normalizedBucketKey: string

      switch (periodType) {
        case "hours":
          normalizedBucketKey =
            new Date(normalizedBucketDate).toISOString().slice(0, 13) +
            ":00:00.000Z"
          break
        case "days":
          normalizedBucketKey = new Date(
            Date.UTC(
              normalizedBucketDate.getUTCFullYear(),
              normalizedBucketDate.getUTCMonth(),
              normalizedBucketDate.getUTCDate()
            )
          ).toISOString()
          break
        case "months":
          normalizedBucketKey = new Date(
            Date.UTC(
              normalizedBucketDate.getUTCFullYear(),
              normalizedBucketDate.getUTCMonth(),
              1,
              0,
              0,
              0,
              0
            )
          ).toISOString()
          break
      }

      return {
        name: (index + 1).toString(),
        value: dataMap.get(normalizedBucketKey) || 0,
        date: date,
      }
    })
  }

  async getClientGrowthChart(
    periodType: "hours" | "days" | "months",
    amount: number
  ): Promise<UserGrowthChartResponseDto> {
    // Try to get from cache first
    const cachedData = await this.statsCacheService.getCachedClientsChart(
      periodType,
      amount
    )
    if (cachedData) {
      return cachedData
    }

    const {
      currentStart,
      currentEnd,
      previousStart,
      previousEnd,
      groupBy,
      periodLabel,
    } = this.calculateDateRanges(periodType, amount, "client")

    // Generate complete date buckets for the current period
    const dateBuckets = this.generateDateBuckets(
      periodType,
      currentStart,
      currentEnd,
      amount
    )

    // Optimized: Get both current and previous period data in parallel
    const [currentData, previousData] = await Promise.all([
      this.clientRepository
        .createQueryBuilder("client")
        .select(`${groupBy}`, "date")
        .addSelect("COUNT(*)", "count")
        .where(
          `"client"."createdAt" >= :currentStart AND "client"."createdAt" < :currentEnd`,
          {
            currentStart,
            currentEnd,
          }
        )
        .groupBy(groupBy)
        .orderBy(groupBy, "ASC")
        .getRawMany<{ date: string; count: string }>(),

      this.clientRepository
        .createQueryBuilder("client")
        .select(`${groupBy}`, "date")
        .addSelect("COUNT(*)", "count")
        .where(
          `"client"."createdAt" >= :previousStart AND "client"."createdAt" < :previousEnd`,
          {
            previousStart,
            previousEnd,
          }
        )
        .groupBy(groupBy)
        .orderBy(groupBy, "ASC")
        .getRawMany<{ date: string; count: string }>(),
    ])

    const total = currentData.reduce((sum, r) => sum + Number(r.count), 0)
    const chartData = this.fillMissingDataPoints(
      currentData,
      dateBuckets,
      "count",
      periodType
    )

    const prevTotal = previousData.reduce((sum, r) => sum + Number(r.count), 0)
    const growth = this.calculateGrowthPercentage(total, prevTotal)

    const result = {
      data: chartData,
      metadata: {
        total: chartData.reduce((sum, item) => sum + item.value, 0),
        growth: Number(growth.toFixed(1)),
        period: periodLabel,
        periodDescription: `so'nggi ${amount} ${periodType === "hours" ? "soat" : periodType === "days" ? "kun" : "oy"} ichida`,
      },
    }

    // Cache the result
    await this.statsCacheService.cacheClientsChart(periodType, amount, result)

    return result
  }

  async getSellerGrowthChart(
    periodType: "hours" | "days" | "months",
    amount: number
  ): Promise<UserGrowthChartResponseDto> {
    // Try to get from cache first
    const cachedData = await this.statsCacheService.getCachedSellersChart(
      periodType,
      amount
    )
    if (cachedData) {
      return cachedData
    }

    const {
      currentStart,
      currentEnd,
      previousStart,
      previousEnd,
      groupBy,
      periodLabel,
    } = this.calculateDateRanges(periodType, amount, "seller")

    // Generate complete date buckets for the current period
    const dateBuckets = this.generateDateBuckets(
      periodType,
      currentStart,
      currentEnd,
      amount
    )

    // Optimized: Get both current and previous period data in parallel
    const [currentData, previousData] = await Promise.all([
      this.sellerRepository
        .createQueryBuilder("seller")
        .select(`${groupBy}`, "date")
        .addSelect("COUNT(*)", "count")
        .where(
          `"seller"."createdAt" >= :currentStart AND "seller"."createdAt" < :currentEnd`,
          {
            currentStart,
            currentEnd,
          }
        )
        .groupBy(groupBy)
        .orderBy(groupBy, "ASC")
        .getRawMany<{ date: string; count: string }>(),

      this.sellerRepository
        .createQueryBuilder("seller")
        .select(`${groupBy}`, "date")
        .addSelect("COUNT(*)", "count")
        .where(
          `"seller"."createdAt" >= :previousStart AND "seller"."createdAt" < :previousEnd`,
          {
            previousStart,
            previousEnd,
          }
        )
        .groupBy(groupBy)
        .orderBy(groupBy, "ASC")
        .getRawMany<{ date: string; count: string }>(),
    ])

    const total = currentData.reduce((sum, r) => sum + Number(r.count), 0)
    const chartData = this.fillMissingDataPoints(
      currentData,
      dateBuckets,
      "count",
      periodType
    )

    const prevTotal = previousData.reduce((sum, r) => sum + Number(r.count), 0)
    const growth = this.calculateGrowthPercentage(total, prevTotal)

    const result = {
      data: chartData,
      metadata: {
        total: chartData.reduce((sum, item) => sum + item.value, 0),
        growth: Number(growth.toFixed(1)),
        period: periodLabel,
        periodDescription: `so'nggi ${amount} ${periodType === "hours" ? "soat" : periodType === "days" ? "kun" : "oy"} ichida`,
      },
    }

    // Cache the result
    await this.statsCacheService.cacheSellersChart(periodType, amount, result)

    return result
  }
  async getUserGrowthChart(
    periodType: "hours" | "days" | "months",
    amount: number
  ): Promise<UserGrowthChartResponseDto> {
    // Try to get from cache first
    const cachedData = await this.statsCacheService.getCachedUserGrowthChart(
      periodType,
      amount
    )
    if (cachedData) {
      return cachedData
    }

    const {
      currentStart,
      currentEnd,
      previousStart,
      previousEnd,
      groupBy,
      periodLabel,
    } = this.calculateDateRanges(periodType, amount, "user")

    // Generate complete date buckets for the current period
    const dateBuckets = this.generateDateBuckets(
      periodType,
      currentStart,
      currentEnd,
      amount
    )

    // Optimized: Get both current and previous period data in parallel
    const [currentData, previousData] = await Promise.all([
      this.userRepository
        .createQueryBuilder("user")
        .select(`${groupBy}`, "date")
        .addSelect("COUNT(*)", "count")
        .where(
          `"user"."createdAt" >= :currentStart AND "user"."createdAt" < :currentEnd`,
          {
            currentStart,
            currentEnd,
          }
        )
        .groupBy(groupBy)
        .orderBy(groupBy, "ASC")
        .getRawMany<{ date: string; count: string }>(),

      this.userRepository
        .createQueryBuilder("user")
        .select(`${groupBy}`, "date")
        .addSelect("COUNT(*)", "count")
        .where(
          `"user"."createdAt" >= :previousStart AND "user"."createdAt" < :previousEnd`,
          {
            previousStart,
            previousEnd,
          }
        )
        .groupBy(groupBy)
        .orderBy(groupBy, "ASC")
        .getRawMany<{ date: string; count: string }>(),
    ])

    // Calculate total for metadata
    const total = currentData.reduce((sum, r) => sum + Number(r.count), 0)
    const chartData = this.fillMissingDataPoints(
      currentData,
      dateBuckets,
      "count",
      periodType
    )

    const prevTotal = previousData.reduce((sum, r) => sum + Number(r.count), 0)

    // Use improved growth calculation
    const growth = this.calculateGrowthPercentage(total, prevTotal)

    const result = {
      data: chartData,
      metadata: {
        total: chartData.reduce((sum, item) => sum + item.value, 0),
        growth: Number(growth.toFixed(1)),
        period: periodLabel,
        periodDescription: `so'nggi ${amount} ${periodType === "hours" ? "soat" : periodType === "days" ? "kun" : "oy"} ichida`,
      },
    }

    // Cache the result
    await this.statsCacheService.cacheUserGrowthChart(
      periodType,
      amount,
      result
    )

    return result
  }

  async getSalesGrowthChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    user: { userId: string; role: Role }
  ): Promise<SalesChartResponseDto> {
    // Try to get from cache first
    const cachedData = await this.statsCacheService.getCachedSalesChart(
      periodType,
      amount,
      user.userId,
      user.role
    )
    if (cachedData) {
      return cachedData
    }

    const {
      currentStart,
      currentEnd,
      previousStart,
      previousEnd,
      groupBy,
      periodLabel,
    } = this.calculateDateRanges(periodType, amount, "o")

    const isOperator = user.role === Role.OPERATOR

    // Generate complete date buckets for the current period
    const dateBuckets = this.generateDateBuckets(
      periodType,
      currentStart,
      currentEnd,
      amount
    )

    // Optimized: Get both current and previous period data in parallel
    const [currentData, previousData] = await Promise.all([
      this.getSalesDataForPeriod(
        currentStart,
        currentEnd,
        groupBy,
        isOperator,
        user.userId
      ),
      this.getSalesDataForPeriod(
        previousStart,
        previousEnd,
        groupBy,
        isOperator,
        user.userId
      ),
    ])

    // Calculate total for metadata
    const total = currentData.reduce((sum, r) => sum + Number(r.amount), 0)
    const chartData = this.fillMissingDataPoints(
      currentData,
      dateBuckets,
      "amount",
      periodType
    )

    const prevTotal = previousData.reduce((sum, r) => sum + Number(r.amount), 0)

    // Use improved growth calculation
    const growth = this.calculateGrowthPercentage(total, prevTotal)

    const result = {
      data: chartData,
      metadata: {
        total: chartData.reduce((sum, item) => sum + item.value, 0),
        growth: Number(growth.toFixed(1)),
        period: periodLabel,
        periodDescription: `so'nggi ${amount} ${periodType === "hours" ? "soat" : periodType === "days" ? "kun" : "oy"} ichida`,
      },
    }

    // Cache the result
    await this.statsCacheService.cacheSalesChart(
      periodType,
      amount,
      result,
      user.userId,
      user.role
    )

    return result
  }

  /**
   * Helper method to get sales data for a specific period
   */
  private async getSalesDataForPeriod(
    start: Date,
    end: Date,
    groupBy: string,
    isOperator: boolean,
    userId: string
  ): Promise<{ date: string; amount: string }[]> {
    const queryBuilder = this.orderRepository
      .createQueryBuilder("o")
      .select(`${groupBy}`, "date")
      .addSelect("SUM(o.totalPrice)", "amount")
      .where(`o."createdAt" >= :start AND o."createdAt" < :end`, {
        start,
        end,
      })
      .andWhere(`o."status" = :status`, { status: OrderStatus.DELIVERED })

    if (isOperator) {
      queryBuilder.andWhere(`o."assignedOperatorId" = :operatorId`, {
        operatorId: userId,
      })
    }

    return await queryBuilder
      .groupBy(groupBy)
      .orderBy(groupBy, "ASC")
      .getRawMany<{ date: string; amount: string }>()
  }

  async getOrdersGrowthChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    user?: { id: string; role: Role }
  ): Promise<OrdersChartResponseDto> {
    // Try to get from cache first
    const cachedData = await this.statsCacheService.getCachedOrdersChart(
      periodType,
      amount,
      user?.id,
      user?.role
    )
    if (cachedData) {
      return cachedData
    }

    const {
      currentStart,
      currentEnd,
      previousStart,
      previousEnd,
      groupBy,
      periodLabel,
    } = this.calculateDateRanges(periodType, amount, "o")

    const isOperator = user?.role === Role.OPERATOR

    // Generate complete date buckets for the current period
    const dateBuckets = this.generateDateBuckets(
      periodType,
      currentStart,
      currentEnd,
      amount
    )

    // Optimized: Get both current and previous period data in parallel
    const [currentPeriodData, previousPeriodData] = await Promise.all([
      this.getOrdersDataForPeriod(
        currentStart,
        currentEnd,
        groupBy,
        isOperator,
        user?.id
      ),
      this.getOrdersDataForPeriod(
        previousStart,
        previousEnd,
        groupBy,
        isOperator,
        user?.id
      ),
    ])

    // Calculate totals and growth
    const currentTotal = currentPeriodData.reduce(
      (sum, r) => sum + Number(r.count),
      0
    )
    const previousTotal = previousPeriodData.reduce(
      (sum, r) => sum + Number(r.count),
      0
    )
    const growthPercentage = this.calculateGrowthPercentage(
      currentTotal,
      previousTotal
    )

    // Format chart data for the response
    const formattedData = this.fillMissingDataPoints(
      currentPeriodData,
      dateBuckets,
      "count",
      periodType
    )

    const result = {
      data: formattedData,
      metadata: {
        total: formattedData.reduce((sum, item) => sum + item.value, 0),
        growth: Number(growthPercentage.toFixed(1)),
        period: periodLabel,
        periodDescription: `so'nggi ${amount} ${periodType === "hours" ? "soat" : periodType === "days" ? "kun" : "oy"} ichida`,
      },
    }

    // Cache the result
    await this.statsCacheService.cacheOrdersChart(
      periodType,
      amount,
      result,
      user?.id,
      user?.role
    )

    return result
  }

  /**
   * Helper method to get orders data for a specific period
   */
  private async getOrdersDataForPeriod(
    start: Date,
    end: Date,
    groupBy: string,
    isOperator: boolean,
    userId?: string
  ): Promise<{ date: string; count: string }[]> {
    const query = this.orderRepository
      .createQueryBuilder("o")
      .select(`${groupBy}`, "date")
      .addSelect("COUNT(*)", "count")
      .where(`o."createdAt" >= :start AND o."createdAt" < :end`, {
        start,
        end,
      })

    if (isOperator && userId) {
      query.andWhere(`o."assignedOperatorId" = :operatorId`, {
        operatorId: userId,
      })
    }

    return await query
      .groupBy(`${groupBy}`)
      .orderBy(`${groupBy}`, "ASC")
      .getRawMany<{
        date: string
        count: string
      }>()
  }

  /**
   * Revenue chart (Savdo) with optional cumulative series and filled buckets
   */
  async getRevenueChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    opts?: { cumulative?: boolean }
  ): Promise<SalesChartResponseDto> {
    const cumulative = !!opts?.cumulative

    // Try to get from cache first
    const cachedData = await this.statsCacheService.getCachedRevenueChart(
      periodType,
      amount,
      cumulative
    )
    if (cachedData) {
      return cachedData
    }

    const {
      currentStart,
      currentEnd,
      previousStart,
      previousEnd,
      groupBy,
      periodLabel,
    } = this.calculateDateRanges(periodType, amount, "o")

    // Optimized: Get both current and previous period data in parallel
    const [raw, prevRaw] = await Promise.all([
      this.orderRepository
        .createQueryBuilder("o")
        .select(`${groupBy}`, "date")
        .addSelect("SUM(o.totalPrice)", "amount")
        .where(
          `o."createdAt" >= :currentStart AND o."createdAt" < :currentEnd`,
          {
            currentStart,
            currentEnd,
          }
        )
        .andWhere(`o."status" = :status`, { status: OrderStatus.DELIVERED })
        .groupBy(groupBy)
        .orderBy(groupBy, "ASC")
        .getRawMany<{ date: string; amount: string }>(),

      this.orderRepository
        .createQueryBuilder("o")
        .select(`${groupBy}`, "date")
        .addSelect("SUM(o.totalPrice)", "amount")
        .where(
          `o."createdAt" >= :previousStart AND o."createdAt" < :previousEnd`,
          {
            previousStart,
            previousEnd,
          }
        )
        .andWhere(`o."status" = :status`, { status: OrderStatus.DELIVERED })
        .groupBy(groupBy)
        .orderBy(groupBy, "ASC")
        .getRawMany<{ date: string; amount: string }>(),
    ])

    // Build filled buckets and optional cumulative series
    const map = new Map<string, number>()
    for (const r of raw) map.set(r.date, Number(r.amount))

    // Generate buckets using the same logic as generateDateBuckets
    const bucketDates = this.generateDateBuckets(
      periodType,
      currentStart,
      currentEnd,
      amount
    )

    let running = 0
    const chartData: ChartDataPointDto[] = bucketDates.map((d, idx) => {
      const v = map.get(d) || 0
      running = cumulative ? running + v : v
      return { name: (idx + 1).toString(), value: running, date: d }
    })

    const total = raw.reduce((s, r) => s + Number(r.amount), 0)
    const prevTotal = prevRaw.reduce((s, r) => s + Number(r.amount), 0)
    const growth = this.calculateGrowthPercentage(total, prevTotal)

    const result = {
      data: chartData,
      metadata: {
        total,
        growth: Number(growth.toFixed(1)),
        period: periodLabel,
        periodDescription: `so'nggi ${amount} ${periodType === "hours" ? "soat" : periodType === "days" ? "kun" : "oy"} ichida`,
      },
    }

    // Cache the result
    await this.statsCacheService.cacheRevenueChart(
      periodType,
      amount,
      result,
      cumulative
    )

    return result
  }
}
