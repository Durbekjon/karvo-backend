import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Seller } from "./entities/seller.entity"
import { OrderItem } from "src/modules/order-item/entities/order-item.entity"
import { SellerStatsRegionsQueryDto, SellerStatsStatusesQueryDto } from "./dto/seller-stats.dto"
import { Role } from "src/types/Role"
import { I18nService } from "nestjs-i18n"
import { Lang } from "src/types/Lang"
import { OrderStatus } from "src/types/order-status.enum"

@Injectable()
export class SellerStatsService {
  constructor(
    @InjectRepository(Seller) private readonly sellerRepo: Repository<Seller>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    private readonly i18n: I18nService<Record<string, unknown>>
  ) {}

  private async resolveSellerOrThrow(userId: string) {
    const seller = await this.sellerRepo.findOne({
      where: { user: { id: userId } },
      relations: ["user"],
    })
    if (!seller)
      throw new NotFoundException({
        code: "seller_not_found",
        message: "Seller not found",
      })
    return seller
  }

  private validateDates(from?: string, to?: string) {
    const fromDate = from ? new Date(from) : undefined
    const toDate = to ? new Date(to) : undefined
    if (
      (from && isNaN(fromDate!.getTime())) ||
      (to && isNaN(toDate!.getTime()))
    ) {
      throw new BadRequestException({
        code: "invalid_date",
        message: "Invalid from/to date",
      })
    }
    return { fromDate, toDate }
  }

  private buildDateRangeWhere(alias: string, fromDate?: Date, toDate?: Date) {
    const where: string[] = []
    if (fromDate) where.push(`${alias}.createdAt >= :from`)
    if (toDate) where.push(`${alias}.createdAt <= :to`)
    return where.length ? where.join(" AND ") : "1=1"
  }

  private async translateOrderStatus(
    status: string,
    lang: Lang
  ): Promise<string> {
    try {
      const translated = await this.i18n.translate(
        `common.orderStatus.${status}`,
        { lang }
      )
      if (translated && translated !== `common.orderStatus.${status}`) {
        return translated as string
      }
    } catch (error) {
      // Fallback to original status if translation fails
    }
    return status
  }

  async getOrderStatusCounts(
    userId: string,
    dto: SellerStatsStatusesQueryDto,
    user?: { userId?: string; roles?: Role[] }
  ) {
    const seller = await this.resolveSellerOrThrow(userId)
    const isAdmin = user?.roles?.includes?.(Role.ADMIN)
    if (!isAdmin && user?.userId !== seller.user?.id) {
      throw new BadRequestException({ code: "forbidden", message: "Forbidden" })
    }

    const { fromDate, toDate } = this.validateDates(dto.from, dto.to)
    const whereDate = this.buildDateRangeWhere("o", fromDate, toDate)

    const qb = this.orderItemRepo
      .createQueryBuilder("oi")
      .innerJoin("oi.referralLink", "rl")
      .innerJoin("rl.seller", "s")
      .innerJoin("oi.order", "o")
      .where("s.id = :sellerId", { sellerId: seller.id })
      .andWhere(whereDate, { from: fromDate, to: toDate })
      .select("o.status", "status")
      .addSelect("COUNT(DISTINCT o.id)", "count")
      .groupBy("o.status")

    const rows: Array<{ status: string; count: string }> = await qb.getRawMany()

    // Create a map of status counts from query results
    const statusCountMap = new Map<string, number>()
    rows.forEach((r) => {
      statusCountMap.set(r.status, Number(r.count))
    })

    // Get all possible order statuses
    const allStatuses = Object.values(OrderStatus)

    // Translate statuses based on language and include all statuses
    const lang = dto.lang || Lang.uz
    const data = await Promise.all(
      allStatuses.map(async (status) => ({
        status: await this.translateOrderStatus(status, lang),
        count: statusCountMap.get(status) || 0,
      }))
    )

    const result = {
      sellerId: seller.id,
      from: fromDate?.toISOString() || null,
      to: toDate?.toISOString() || null,
      data,
    }
    return result
  }

  async getRegionCounts(userId: string, dto: SellerStatsRegionsQueryDto) {
    const seller = await this.resolveSellerOrThrow(userId)

    const { fromDate, toDate } = this.validateDates(dto.from, dto.to)
    const whereDate = this.buildDateRangeWhere("o", fromDate, toDate)

    const qb = this.orderItemRepo
      .createQueryBuilder("oi")
      .innerJoin("oi.referralLink", "rl")
      .innerJoin("rl.seller", "s")
      .innerJoin("oi.order", "o")
      .leftJoin("o.client", "c")
      .leftJoin("o.deliveryAddress", "addr")
      .where("s.id = :sellerId", { sellerId: seller.id })
      .andWhere(whereDate, { from: fromDate, to: toDate })
      .select("COALESCE(addr.city, 'Boshqa')", "region")
      .addSelect("COUNT(DISTINCT o.id)", "count")
      .groupBy("addr.city")

    const sort = dto.sort === "asc" ? "ASC" : "DESC"
    qb.orderBy("count", sort)
    if (dto.limit) qb.limit(Number(dto.limit))

    const rows: Array<{ region: string; count: string }> = await qb.getRawMany()
    const data = rows.map((r) => ({ region: r.region, count: Number(r.count) }))

    const result = {
      sellerId: seller.id,
      from: fromDate?.toISOString() || null,
      to: toDate?.toISOString() || null,
      data,
    }
    return result
  }
}
