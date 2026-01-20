// @modules/stats/stats-cache.service.ts
import { Injectable, Inject } from "@nestjs/common"
import { CACHE_SERVICE, ICacheService } from "@common/cache/cache.module"
import { UserGrowthChartResponseDto, SalesChartResponseDto, OrdersChartResponseDto } from "./dtos/stats.dto"
import { StreamStatsResponseDto } from "./dtos/stream-stats.dto"

@Injectable()
export class StatsCacheService {
  private readonly CACHE_TTL = {
    // Short TTL for real-time data
    HOURS: 300, // 5 minutes
    DAYS: 900, // 15 minutes  
    MONTHS: 1800, // 30 minutes
    
    // Longer TTL for less frequently changing data
    STREAM_STATS: 600, // 10 minutes
    SUMMARY: 1200, // 20 minutes
  }

  private readonly CACHE_PREFIX = {
    USER_GROWTH: "stats:user_growth:",
    SALES: "stats:sales:",
    ORDERS: "stats:orders:",
    CLIENTS: "stats:clients:",
    SELLERS: "stats:sellers:",
    REVENUE: "stats:revenue:",
    STREAM_STATS: "stats:stream:",
    STREAM_SUMMARY: "stats:stream_summary:",
  }

  constructor(
    @Inject(CACHE_SERVICE)
    private readonly cacheService: ICacheService
  ) {}

  /**
   * Generate cache key for chart data
   */
  private generateChartCacheKey(
    prefix: string,
    periodType: "hours" | "days" | "months",
    amount: number,
    userId?: string,
    role?: string,
    additionalParams?: Record<string, any>
  ): string {
    const params = {
      periodType,
      amount,
      ...(userId && { userId }),
      ...(role && { role }),
      ...additionalParams,
    }
    
    const paramString = Object.entries(params)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}:${value}`)
      .join(":")
    
    return `${prefix}${paramString}`
  }

  /**
   * Generate cache key for stream stats
   */
  private generateStreamCacheKey(
    query: Record<string, any>,
    userId?: string,
    role?: string
  ): string {
    const params = {
      ...query,
      ...(userId && { userId }),
      ...(role && { role }),
    }
    
    const paramString = Object.entries(params)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}:${value}`)
      .join(":")
    
    return `${this.CACHE_PREFIX.STREAM_STATS}${paramString}`
  }

  /**
   * Cache user growth chart data
   */
  async cacheUserGrowthChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    data: UserGrowthChartResponseDto
  ): Promise<void> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.USER_GROWTH,
      periodType,
      amount
    )
    const ttl = this.getTTLForPeriod(periodType)
    await this.cacheService.set(key, data, ttl)
  }

  /**
   * Get cached user growth chart data
   */
  async getCachedUserGrowthChart(
    periodType: "hours" | "days" | "months",
    amount: number
  ): Promise<UserGrowthChartResponseDto | null> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.USER_GROWTH,
      periodType,
      amount
    )
    const result = await this.cacheService.get(key)
    return result || null
  }

  /**
   * Cache sales chart data
   */
  async cacheSalesChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    data: SalesChartResponseDto,
    userId?: string,
    role?: string
  ): Promise<void> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.SALES,
      periodType,
      amount,
      userId,
      role
    )
    const ttl = this.getTTLForPeriod(periodType)
    await this.cacheService.set(key, data, ttl)
  }

  /**
   * Get cached sales chart data
   */
  async getCachedSalesChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    userId?: string,
    role?: string
  ): Promise<SalesChartResponseDto | null> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.SALES,
      periodType,
      amount,
      userId,
      role
    )
    const result = await this.cacheService.get(key)
    return result || null
  }

  /**
   * Cache orders chart data
   */
  async cacheOrdersChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    data: OrdersChartResponseDto,
    userId?: string,
    role?: string
  ): Promise<void> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.ORDERS,
      periodType,
      amount,
      userId,
      role
    )
    const ttl = this.getTTLForPeriod(periodType)
    await this.cacheService.set(key, data, ttl)
  }

  /**
   * Get cached orders chart data
   */
  async getCachedOrdersChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    userId?: string,
    role?: string
  ): Promise<OrdersChartResponseDto | null> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.ORDERS,
      periodType,
      amount,
      userId,
      role
    )
    const result = await this.cacheService.get(key)
    return result || null
  }

  /**
   * Cache clients chart data
   */
  async cacheClientsChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    data: UserGrowthChartResponseDto
  ): Promise<void> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.CLIENTS,
      periodType,
      amount
    )
    const ttl = this.getTTLForPeriod(periodType)
    await this.cacheService.set(key, data, ttl)
  }

  /**
   * Get cached clients chart data
   */
  async getCachedClientsChart(
    periodType: "hours" | "days" | "months",
    amount: number
  ): Promise<UserGrowthChartResponseDto | null> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.CLIENTS,
      periodType,
      amount
    )
    const result = await this.cacheService.get(key)
    return result || null
  }

  /**
   * Cache sellers chart data
   */
  async cacheSellersChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    data: UserGrowthChartResponseDto
  ): Promise<void> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.SELLERS,
      periodType,
      amount
    )
    const ttl = this.getTTLForPeriod(periodType)
    await this.cacheService.set(key, data, ttl)
  }

  /**
   * Get cached sellers chart data
   */
  async getCachedSellersChart(
    periodType: "hours" | "days" | "months",
    amount: number
  ): Promise<UserGrowthChartResponseDto | null> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.SELLERS,
      periodType,
      amount
    )
    const result = await this.cacheService.get(key)
    return result || null
  }

  /**
   * Cache revenue chart data
   */
  async cacheRevenueChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    data: SalesChartResponseDto,
    cumulative?: boolean
  ): Promise<void> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.REVENUE,
      periodType,
      amount,
      undefined,
      undefined,
      { cumulative }
    )
    const ttl = this.getTTLForPeriod(periodType)
    await this.cacheService.set(key, data, ttl)
  }

  /**
   * Get cached revenue chart data
   */
  async getCachedRevenueChart(
    periodType: "hours" | "days" | "months",
    amount: number,
    cumulative?: boolean
  ): Promise<SalesChartResponseDto | null> {
    const key = this.generateChartCacheKey(
      this.CACHE_PREFIX.REVENUE,
      periodType,
      amount,
      undefined,
      undefined,
      { cumulative }
    )
    const result = await this.cacheService.get(key)
    return result || null
  }

  /**
   * Cache stream statistics
   */
  async cacheStreamStats(
    query: Record<string, any>,
    data: StreamStatsResponseDto,
    userId?: string,
    role?: string
  ): Promise<void> {
    const key = this.generateStreamCacheKey(query, userId, role)
    await this.cacheService.set(key, data, this.CACHE_TTL.STREAM_STATS)
  }

  /**
   * Get cached stream statistics
   */
  async getCachedStreamStats(
    query: Record<string, any>,
    userId?: string,
    role?: string
  ): Promise<StreamStatsResponseDto | null> {
    const key = this.generateStreamCacheKey(query, userId, role)
    const result = await this.cacheService.get(key)
    return result || null
  }

  /**
   * Cache stream summary
   */
  async cacheStreamSummary(data: any): Promise<void> {
    const key = `${this.CACHE_PREFIX.STREAM_SUMMARY}summary`
    await this.cacheService.set(key, data, this.CACHE_TTL.SUMMARY)
  }

  /**
   * Get cached stream summary
   */
  async getCachedStreamSummary(): Promise<any | null> {
    const key = `${this.CACHE_PREFIX.STREAM_SUMMARY}summary`
    return await this.cacheService.get(key)
  }

  /**
   * Get TTL based on period type
   */
  private getTTLForPeriod(periodType: "hours" | "days" | "months"): number {
    switch (periodType) {
      case "hours":
        return this.CACHE_TTL.HOURS
      case "days":
        return this.CACHE_TTL.DAYS
      case "months":
        return this.CACHE_TTL.MONTHS
      default:
        return this.CACHE_TTL.DAYS
    }
  }

  /**
   * Invalidate cache for specific chart type
   */
  async invalidateChartCache(chartType: string): Promise<void> {
    const prefix = this.CACHE_PREFIX[chartType.toUpperCase()]
    if (prefix) {
      await this.cacheService.delPrefix(prefix)
    }
  }

  /**
   * Invalidate all stats cache
   */
  async invalidateAllStatsCache(): Promise<void> {
    const prefixes = Object.values(this.CACHE_PREFIX)
    for (const prefix of prefixes) {
      await this.cacheService.delPrefix(prefix)
    }
  }

  /**
   * Invalidate cache for specific user (when user-specific data changes)
   */
  async invalidateUserCache(userId: string): Promise<void> {
    const prefixes = Object.values(this.CACHE_PREFIX)
    for (const prefix of prefixes) {
      await this.cacheService.delPrefix(`${prefix}userId:${userId}`)
    }
  }

  /**
   * Invalidate all stream stats cache
   * Should be called when referral links are created, updated, deleted, or their stats change
   */
  async invalidateStreamStatsCache(): Promise<void> {
    await this.cacheService.delPrefix(this.CACHE_PREFIX.STREAM_STATS)
  }

  /**
   * Invalidate stream summary cache
   */
  async invalidateStreamSummaryCache(): Promise<void> {
    await this.cacheService.delPrefix(this.CACHE_PREFIX.STREAM_SUMMARY)
  }
}
