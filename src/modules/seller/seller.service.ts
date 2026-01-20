import { Injectable, NotFoundException } from "@nestjs/common"
import { CreateSellerDto } from "./dto/create-seller.dto"
import { UpdateSellerDto } from "./dto/update-seller.dto"
import { InjectRepository } from "@nestjs/typeorm"
import { Seller } from "./entities/seller.entity"
import { Repository, Like } from "typeorm"
import { OrderItem } from "src/modules/order-item/entities/order-item.entity"
import { TranslatableException } from "@/utils/exception"
import { randomBytes } from "crypto"
import { SellerDashboardDto } from "./dto/seller-dashboard.dto"
import { SellerProductDto } from "./dto/seller-product.dto"
import { ReferralLink } from "src/modules/referral-link/entities/referral-link.entity"
import { OrderStatus } from "src/types/order-status.enum"
import {
  AdminSellersListDto,
  AdminSellersListResponseDto,
  AdminSellerItemDto,
} from "./dto/admin-sellers-list.dto"
import { SellerDetailsDto } from "./dto/seller-details.dto"
import {
  WithdrawRequest,
  WithdrawStatus,
} from "@/modules/transaction/entities/withdraw-request.entity"
import {
  Transaction,
  TransactionCategory,
} from "@/modules/transaction/entities/transaction.entity"
import {
  TransactionHistoryQueryDto,
  TransactionHistoryResponseDto,
  TransactionHistoryItemDto,
  TransactionType,
  TransactionStatus,
} from "./dto/transaction-history.dto"
import { OrderRequestService } from "@modules/order-request/order-request.service"
import { DataSource } from "typeorm"
import {
  getTranslatedOrderStatus,
  getLanguage,
} from "src/utils/multilingual.utils"
import { findRegionById } from "src/modules/address/region.constants"

@Injectable()
export class SellerService {
  constructor(
    @InjectRepository(Seller) private readonly sellerRepo: Repository<Seller>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(ReferralLink)
    private readonly referralLinkRepo: Repository<ReferralLink>,
    @InjectRepository(WithdrawRequest)
    private readonly withdrawRequestRepo: Repository<WithdrawRequest>,
    @InjectRepository(Transaction)
    private readonly transactionRepo: Repository<Transaction>,
    private readonly orderRequestService: OrderRequestService,
    private readonly dataSource: DataSource
  ) {}
  async getSellerIdByUserId(userId: string): Promise<string> {
    const seller = await this.sellerRepo.findOne({
      where: { user: { id: userId } },
    })

    if (!seller) {
      throw new NotFoundException("Seller not found for this user")
    }

    return seller.id
  }

  async adminAdjustSeller(
    sellerId: string,
    body: { balance?: number; coins?: number }
  ) {
    const seller = await this.sellerRepo.findOne({ where: { id: sellerId } })
    if (!seller) throw new NotFoundException("Seller not found")

    const nextBalance =
      typeof body.balance === "number" && !Number.isNaN(body.balance)
        ? body.balance
        : undefined
    const nextCoins =
      typeof body.coins === "number" && !Number.isNaN(body.coins)
        ? Math.trunc(body.coins)
        : undefined

    if (nextBalance !== undefined) seller.balance = nextBalance as any
    if (nextCoins !== undefined) seller.coins = nextCoins

    const saved = await this.sellerRepo.save(seller)
    return {
      sellerId,
      balance: Number(saved.balance || 0),
      coins: saved.coins || 0,
    }
  }
  async getSellerSalesByStatus(sellerId: string) {
    const rows = await this.orderItemRepo
      .createQueryBuilder("oi")
      .innerJoin("oi.referralLink", "rl")
      .innerJoin("rl.seller", "s")
      .innerJoin("oi.order", "o")
      .select("o.status", "status")
      .addSelect("COUNT(oi.id)", "count")
      .where("s.id = :sellerId", { sellerId })
      .groupBy("o.status")
      .getRawMany()

    // Ensure zeros for all statuses
    const allStatuses = [
      OrderStatus.NEW,
      OrderStatus.PENDING,
      OrderStatus.DELIVERING,
      OrderStatus.DELIVERED,
      OrderStatus.REJECTED,
      OrderStatus.CALLBACK,
      OrderStatus.ARCHIVED,
      OrderStatus.RETURNED,
    ]

    const map: Record<string, number> = {}
    for (const st of allStatuses) map[st] = 0
    for (const r of rows) map[r.status] = parseInt(r.count) || 0

    return allStatuses.map((st) => ({ status: st, count: map[st] }))
  }

  async getSellerOrdersByRegionAndStatus(sellerId: string) {
    return this.orderItemRepo
      .createQueryBuilder("oi")
      .innerJoin("oi.referralLink", "rl")
      .innerJoin("rl.seller", "s")
      .innerJoin("oi.order", "o")
      .select("o.region", "region")
      .addSelect("o.status", "status")
      .addSelect("COUNT(oi.id)", "count") // count items, not orders
      .where("s.id = :sellerId", { sellerId })
      .groupBy("o.region")
      .addGroupBy("o.status")
      .getRawMany()
  }

  /**
   * Generate API key for seller
   */
  private generateApiKey(): string {
    return `api_${randomBytes(16).toString("hex")}`
  }

  /**
   * Create seller with auto-generated API key
   */
  async createSeller(sellerData: Partial<Seller>): Promise<Seller> {
    const seller = this.sellerRepo.create({
      ...sellerData,
      apiKey: this.generateApiKey(),
    })
    return this.sellerRepo.save(seller)
  }

  /**
   * Return current seller's API key by authenticated user id.
   * If the seller exists but apiKey is missing, generate and persist one.
   */
  async getOwnApiKey(userId: string): Promise<{ apiKey: string }> {
    const seller = await this.sellerRepo.findOne({
      where: { user: { id: userId } },
      relations: ["user"],
    })
    if (!seller) {
      throw new TranslatableException("error.notFound", null, 404)
    }
    if (!seller.apiKey) {
      seller.apiKey = this.generateApiKey()
      await this.sellerRepo.save(seller)
    }
    return { apiKey: seller.apiKey }
  }

  async getSellerSoldItems(userId: string, page = 1, limit = 10) {
    // 1️⃣ Find seller ID by user ID
    const seller = await this.sellerRepo.findOne({
      where: { user: { id: userId } },
      select: ["id"], // only fetch ID for performance
    })

    if (!seller) throw new TranslatableException("error.notFound", null, 404)

    // 2️⃣ Fetch referral links and sold items for this seller with pagination
    const [soldItems, total] = await this.orderItemRepo
      .createQueryBuilder("orderItem")
      .leftJoinAndSelect("orderItem.product", "product")
      .leftJoinAndSelect("orderItem.order", "order")
      .leftJoinAndSelect("orderItem.referralLink", "referralLink")
      .where("referralLink.sellerId = :sellerId", { sellerId: seller.id })
      .orderBy("orderItem.createdAt", "DESC")
      .skip((page - 1) * limit) // ⬅️ pagination
      .take(limit) // ⬅️ pagination
      .getManyAndCount()

    // 3️⃣ Group by referralLink using Map
    const map = new Map<string, OrderItem[]>()
    soldItems.forEach((item) => {
      if (!item.referralLink?.id) return
      const cur = map.get(item.referralLink.id)
      if (cur) {
        cur.push(item)
        map.set(item.referralLink.id, cur)
      } else {
        map.set(item.referralLink.id, [item])
      }
    })

    // 4️⃣ Convert map to array of { referralLink, items }
    const data = Array.from(map, ([referralLinkId, items]) => ({
      referralLink: items[0].referralLink,
      items: items.map((i) => ({ ...i, referralLink: undefined })),
    }))

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    }
  }
  /**
   * Get seller dashboard data
   */
  async getSellerDashboard(sellerId: string): Promise<SellerDashboardDto> {
    const seller = await this.sellerRepo.findOne({
      where: { id: sellerId },
      relations: ["user"],
    })

    if (!seller) {
      throw new TranslatableException("error.notFound", null, 404)
    }

    // Calculate statistics (mock data for now)
    const inProgress = 1657000 // This should be calculated from pending orders
    const totalPaid = 6500000 // This should be calculated from completed payments

    return {
      id: seller.id,
      name: seller.user.name,
      telegramUsername: seller.user.telegramId
        ? `@${seller.user.telegramId}`
        : undefined,
      phone: seller.user.phone,
      inProgress,
      balance: Number(seller.balance),
      totalPaid,
      totalSales: seller.totalSales,
      storeName: seller.storeName,
      createdAt: seller.createdAt,
    }
  }

  /**
   * Get sellers list for admin
   */
  async getSellersList(
    page: number = 1,
    limit: number = 10,
    search?: string
  ): Promise<any> {
    const queryBuilder = this.sellerRepo
      .createQueryBuilder("seller")
      .leftJoinAndSelect("seller.user", "user")
      .orderBy("seller.createdAt", "DESC")

    if (search) {
      queryBuilder.where(
        "user.name ILIKE :search OR user.phone ILIKE :search OR user.telegramId ILIKE :search",
        { search: `%${search}%` }
      )
    }

    const [sellers, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount()

    const data = sellers.map((seller) => ({
      id: seller.id,
      name: seller.user.name,
      telegramUsername: seller.user.telegramId
        ? `@${seller.user.telegramId}`
        : "@username",
      phone: seller.user.phone,
      totalPurchases: Number(seller.balance), // Mock calculation
      balance: Number(seller.balance),
      totalSales: seller.totalSales,
      storeName: seller.storeName,
      createdAt: seller.createdAt,
    }))

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  /**
   * Get sellers statistics
   */
  async getSellersStatistics(): Promise<any> {
    const totalSellers = await this.sellerRepo.count()

    // Mock growth calculation (should be calculated from actual data)
    const growthPercentage = 3.2

    return {
      totalSellers,
      growthPercentage,
      period: "O'tgan oyga nisbatan",
    }
  }

  /**
   * Get seller products with referral links
   */
  async getSellerProducts(
    sellerId: string,
    page: number = 1,
    limit: number = 10
  ) {
    // 1️⃣ Verify seller exists
    const sellerExists = await this.sellerRepo.findOne({
      where: { id: sellerId },
      select: ["id"],
    })
    if (!sellerExists) {
      throw new TranslatableException("error.notFound", null, 404)
    }

    // 2️⃣ Query referral links with pagination using query builder
    const [referralLinks, total] = await this.referralLinkRepo
      .createQueryBuilder("referralLink")
      .leftJoinAndSelect("referralLink.product", "product")
      .leftJoinAndSelect("product.images", "images")
      .leftJoinAndSelect("product.translations", "translations")
      .where("referralLink.sellerId = :sellerId", { sellerId })
      .orderBy("referralLink.createdAt", "DESC")
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount()
    // 3️⃣ Map referral links to products DTO
    const products: SellerProductDto[] = referralLinks.map((link) => ({
      id: link.product.id,
      title: link.product.translations?.[0]?.title || "No title",
      imageUrl: link.product.images?.[0]?.url || "",
      profit: Number(link.product.commissionAmount), // TODO: calculate from actual sales
      price: Number(link.product.price),
      soldQuantity: 0, // TODO: calculate from order items
      referralLink: link.link,
      // acceptRegionalRequests: true, // TODO: fetch from seller settings
      // acceptWithoutOperator: false, // TODO: fetch from seller settings
      createdAt: link.createdAt,
    }))

    // 4️⃣ Return paginated result
    return {
      data: products,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  async getSellerSales(sellerId: string, page = 1, limit = 10) {
    const seller = await this.sellerRepo.findOne({ where: { id: sellerId } })
    if (!seller) throw new TranslatableException("error.notFound", null, 404)

    const [data, total] = await this.orderItemRepo.findAndCount({
      where: {
        referralLink: {
          seller: { id: sellerId },
        },
      },
      take: limit,
      skip: (page - 1) * limit,
      // order: { createdAt: "DESC" },
      relations: ["product", "order", "referralLink"],
    })
    // 2️⃣ Build query builder
    // const qb = this.orderItemRepo
    // .createQueryBuilder("oi")
    // .innerJoinAndSelect("oi.referralLink", "rl")
    // .innerJoinAndSelect("oi.product", "p")
    // .innerJoinAndSelect("oi.order", "o")
    // .where("rl.sellerId = :sellerId", { sellerId })
    // .orderBy("oi.createdAt", "DESC") // sort by creation date
    // .skip((page - 1) * limit)
    // .take(limit)

    // 3️⃣ Execute query
    // const data = await qb.getMany()
    // const total = await qb.getCount() // separate count to avoid TypeORM eager join bug

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  async getSellerEarnings(sellerId: string) {
    const seller = await this.sellerRepo
      .createQueryBuilder("seller")
      .select("seller.balance", "balance")
      .addSelect("seller.id", "id")
      .where("seller.id = :sellerId", { sellerId })
      .getRawOne()

    if (!seller) throw new TranslatableException("error.notFound", null, 404)

    // Get pending balance from orders with specific statuses
    const pendingBalanceResult = await this.orderItemRepo
      .createQueryBuilder("oi")
      .innerJoin("oi.referralLink", "rl")
      .innerJoin("rl.seller", "s")
      .innerJoin("oi.order", "o")
      .innerJoin("oi.product", "product")
      .where("s.id = :sellerId", { sellerId })
      .andWhere("o.status IN (:...statuses)", {
        statuses: [
          OrderStatus.NEW,
          OrderStatus.PENDING,
          OrderStatus.DELIVERING,
        ],
      })
      .select(
        "COALESCE(SUM(oi.commissionAmount), 0)::float",
        "pendingBalance"
      )
      .getRawOne()

    // Get lifetime earnings from completed withdrawals
    const lifetimeEarningsResult = await this.withdrawRequestRepo
      .createQueryBuilder("withdraw")
      .where("withdraw.sellerId = :sellerId", { sellerId })
      .andWhere("withdraw.status = :status", {
        status: WithdrawStatus.COMPLETED,
      })
      .select("COALESCE(SUM(withdraw.amount), 0)", "lifetimeEarnings")
      .getRawOne()

    // Get items sold count from orders
    const itemsSoldResult = await this.orderItemRepo
      .createQueryBuilder("oi")
      .innerJoin("oi.referralLink", "rl")
      .innerJoin("rl.seller", "s")
      .innerJoin("oi.order", "o")
      .where("s.id = :sellerId", { sellerId })
      .select("COUNT(oi.id)", "itemsSold")
      .getRawOne()

    const result = {
      lifetimeEarnings: lifetimeEarningsResult?.lifetimeEarnings || 0,
      itemsSold: itemsSoldResult?.itemsSold || 0,
    }
    return {
      availableBalance: Number(seller?.balance) || 0,
      pendingBalance: Number(pendingBalanceResult?.pendingBalance) || 0,
      lifetimeEarnings: Number(result.lifetimeEarnings) || 0,
      itemsSold: Number(result.itemsSold) || 0,
    }
  }

  /**
   * Get Order Requests for seller
   */
  async getOrderRequests(
    userId: string,
    page: number = 1,
    limit: number = 10,
    status?: OrderStatus,
    lang?: string
  ) {
    const seller = await this.sellerRepo.findOne({
      where: { user: { id: userId } },
    })
    if (!seller) throw new TranslatableException("error.notFound", null, 404)

    // Normalize language parameter
    const normalizedLang = getLanguage(lang)

    // Use the new OrderRequestService to get order requests
    const result = await this.orderRequestService.getOrderRequestsBySeller(
      seller.id,
      page,
      limit,
      status
    )

    // Helper to mask the phone number as: +9989******97
    function maskPhoneNumber(phoneNumber?: string): string | undefined {
      if (!phoneNumber) return undefined
      // Ensure at least 4 first and 2 last characters
      if (phoneNumber.length < 7) return phoneNumber
      // Mask all digits after first 5, except last 2
      const visibleStart = phoneNumber.slice(0, 6)
      const visibleEnd = phoneNumber.slice(-2)
      const masked = "*".repeat(phoneNumber.length - 8)
      return `${visibleStart}${masked}${visibleEnd}`
    }

    // Transform the data to maintain the same response structure
    const transformedData = result.data
      .map((orderRequest: any) => {
        // Extract the first order item with referral link for backward compatibility
        const orderItem = orderRequest.order?.items?.find(
          (item: any) => item.referralLink
        )

        if (!orderItem) {
          return null // Skip if no referral link item found
        }

        return this.transformOrderRequest(
          orderRequest,
          orderItem,
          normalizedLang
        )
      })
      .filter((item) => item !== null)
      .map((item: any) => {
        // Mask phone number after transformation
        if (item?.client?.phone) {
          item.client.phone = maskPhoneNumber(item.client.phone)
        }
        return item
      })

    return {
      data: transformedData,
      total: result.total,
      page: result.page,
      limit: result.limit,
    }
  }

  /**
   * update seller
   */
  async updateSeller(
    id: string,
    updateData: Partial<UpdateSellerDto>
  ): Promise<Seller> {
    const seller = await this.sellerRepo.findOne({ where: { id } })
    if (!seller) {
      throw new TranslatableException("error.notFound", null, 404)
    }
    Object.assign(seller, updateData)
    return this.sellerRepo.save(seller)
  }

  async getAdminSellersList(
    dto: AdminSellersListDto
  ): Promise<AdminSellersListResponseDto> {
    const page = Number(dto.page) || 1
    const limit = Number(dto.limit) || 10
    const skip = (page - 1) * limit
    const search = dto.search?.trim()
    const isActive = dto.isActive
    // Build base query for sellers
    let query = this.sellerRepo
      .createQueryBuilder("seller")
      .leftJoinAndSelect("seller.user", "user")

    // Add search functionality
    if (search) {
      query = query.where(
        "(LOWER(user.name) LIKE LOWER(:search) OR user.phone LIKE :search OR LOWER(user.telegramId) LIKE LOWER(:search) OR LOWER(seller.storeName) LIKE LOWER(:search))",
        { search: `%${search}%` }
      )
    }
    if (isActive !== undefined) {
      query = query.andWhere("user.isActive = :isActive", {
        isActive,
      })
    }

    // Get total count for pagination
    const total = await query.getCount()

    // Get sellers with pagination
    const sellers = await query
      .orderBy("seller.createdAt", "DESC")
      .offset(skip)
      .limit(limit)
      .getMany()

    // Get sales statistics for each seller
    const formattedSellers: AdminSellerItemDto[] = await Promise.all(
      sellers.map(async (seller) => {
        // Get sales count and amount for this seller
        // First, let's check if there are ANY order items with referral links for this seller (regardless of status)
        const allSalesStats = await this.orderItemRepo
          .createQueryBuilder("orderItem")
          .leftJoin("orderItem.referralLink", "referralLink")
          .leftJoin("orderItem.order", "order")
          .where("referralLink.sellerId = :sellerId", { sellerId: seller.id })
          .select([
            "COUNT(DISTINCT orderItem.id) as totalSalesCount",
            "SUM(orderItem.subtotal) as totalAmount",
          ])
          .getRawOne()

        // Now let's see what statuses exist
        const statusStats = await this.orderItemRepo
          .createQueryBuilder("orderItem")
          .leftJoin("orderItem.referralLink", "referralLink")
          .leftJoin("orderItem.order", "order")
          .where("referralLink.sellerId = :sellerId", { sellerId: seller.id })
          .select([
            "order.status as orderStatus",
            "COUNT(DISTINCT orderItem.id) as count",
            "SUM(orderItem.subtotal) as amount",
          ])
          .groupBy("order.status")
          .getRawMany()

        const salesStats = await this.orderItemRepo
          .createQueryBuilder("orderItem")
          .leftJoin("orderItem.referralLink", "referralLink")
          .leftJoin("orderItem.order", "order")
          .where("referralLink.sellerId = :sellerId", { sellerId: seller.id })
          .andWhere("order.status = 'delivered'")
          .select([
            "COUNT(DISTINCT orderItem.id) as totalSalesCount",
            "COALESCE(SUM(orderItem.price * orderItem.quantity), 0) as totalsalesamount",
          ])
          .getRawOne()

        const totalSalesCount = parseInt(salesStats?.totalsalescount) || 0
        const totalSalesAmount = parseFloat(salesStats?.totalsalesamount) || 0

        return {
          id: seller.id,
          user: {
            id: seller.user?.id || "",
            isActive: seller.user?.isActive ?? false,
          },
          name: seller.user?.name || "",
          phone: seller.user?.phone || "",
          telegramUsername: seller.user?.telegramId
            ? `${seller.user.telegramId}`
            : null,
          isConnectedWithTelegram: !!seller.user?.telegramId,
          storeName: seller.storeName || null,
          totalSales: totalSalesAmount,
          balance: Number(seller.balance) || 0,
          coins: seller.coins ?? 0,
          totalSalesCount,
          createdAt: seller.createdAt,
        }
      })
    )

    // Sort by total sales amount (descending)
    formattedSellers.sort((a, b) => b.totalSales - a.totalSales)

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit)
    const hasNext = page < totalPages
    const hasPrev = page > 1

    return {
      sellers: formattedSellers,
      page,
      limit,
      total,
      totalPages,
      hasNext,
      hasPrev,
    }
  }

  async getSellerDetails(sellerId: string): Promise<SellerDetailsDto> {
    // Get seller with user information
    const seller = await this.sellerRepo.findOne({
      where: { id: sellerId },
      relations: ["user"],
    })

    if (!seller) {
      throw new NotFoundException("Seller not found")
    }

    // Get withdrawal statistics
    const [completedWithdrawals, pendingWithdrawals] = await Promise.all([
      // Get total amount of completed withdrawals
      this.withdrawRequestRepo
        .createQueryBuilder("withdraw")
        .where("withdraw.sellerId = :sellerId", { sellerId })
        .andWhere("withdraw.status = :status", {
          status: WithdrawStatus.COMPLETED,
        })
        .select("COALESCE(SUM(withdraw.amount), 0)", "total")
        .getRawOne(),

      // Get total amount of pending withdrawals
      this.withdrawRequestRepo
        .createQueryBuilder("withdraw")
        .where("withdraw.sellerId = :sellerId", { sellerId })
        .andWhere("withdraw.status = :status", {
          status: WithdrawStatus.PENDING,
        })
        .select("COALESCE(SUM(withdraw.amount), 0)", "total")
        .getRawOne(),
    ])

    const payed = parseInt(completedWithdrawals?.total) || 0
    const pending = parseInt(pendingWithdrawals?.total) || 0

    return {
      id: seller.id,
      name: seller.user?.name || "",
      telegramUsername: seller.user?.telegramId
        ? `@${seller.user.telegramId}`
        : null,
      phone: seller.user?.phone || "",
      balance: Number(seller.balance) || 0,
      payed,
      pending,
      coins: seller.coins ?? 0,
    }
  }

  async getSellerTransactionInfo(userId: string) {
    const seller = await this.sellerRepo.findOne({
      where: { user: { id: userId } },
    })
    if (!seller) throw new TranslatableException("error.notFound", null, 404)

    const withdrawals = await this.withdrawRequestRepo.find({
      where: { seller: { id: seller.id } },
    })
    const balance = seller.balance
    const coins = seller.coins
    // Calculate pendingWithdrawals as sum of product.commissionAmount for order items with seller's referral link and pending order statuses
    const pendingOrderSumResult = await this.orderItemRepo
      .createQueryBuilder("oi")
      .innerJoin("oi.referralLink", "rl")
      .innerJoin("rl.seller", "s")
      .innerJoin("oi.order", "o")
      .innerJoin("oi.product", "product")
      .where("rl.sellerId = :sellerId", { sellerId: seller.id })
      .andWhere("o.status IN (:...statuses)", {
        statuses: [
          OrderStatus.DELIVERING,
          OrderStatus.READY_FOR_DELIVERY,
        ],
      })
      .select(
        "COALESCE(SUM(oi.commissionAmount)::float) as pendingBalance",
      )
      .getRawOne()
    
    console.error("pendingOrderSumResult", pendingOrderSumResult)
    const pendingWithdrawals =
      parseFloat(pendingOrderSumResult.pendingbalance) || 0

    const id = seller.id
    const completedWithdrawals = withdrawals
      .filter((withdrawal) => withdrawal.status === WithdrawStatus.COMPLETED)
      .reduce(
        (acc, withdrawal) => acc + parseFloat(withdrawal.amount as any),
        0
      )

    return {
      id,
      balance,
      coins,
      pendingWithdrawals,
      completedWithdrawals,
    }
  }

  async getSellerTransactionHistory(
    sellerId: string,
    query: TransactionHistoryQueryDto
  ): Promise<TransactionHistoryResponseDto> {
    const page = Number(query.page) || 1
    const limit = Number(query.limit) || 10
    const skip = (page - 1) * limit
    const type = query.type || "all"

    // Verify seller exists
    const seller = await this.sellerRepo.findOne({
      where: { id: sellerId },
      select: ["id"],
    })

    if (!seller) {
      throw new NotFoundException("Seller not found")
    }

    // Get withdrawal requests (expense)
    const withdrawQuery = this.withdrawRequestRepo
      .createQueryBuilder("withdraw")
      .where("withdraw.sellerId = :sellerId", { sellerId })
      .select([
        "withdraw.id",
        "withdraw.amount",
        "withdraw.status",
        "withdraw.createdAt",
        "withdraw.cardNumber",
      ])

    // Apply type filter for withdrawals (only completed withdrawals count as expenses)
    if (type === "kirim") {
      // Income only - exclude withdrawals
      withdrawQuery.andWhere("1 = 0") // This will exclude all withdrawals
    } else if (type === "chiqim") {
      // Expense only - only completed withdrawals
      withdrawQuery.andWhere("withdraw.status = :status", {
        status: WithdrawStatus.COMPLETED,
      })
    } else {
      // All - include completed withdrawals as expenses
      withdrawQuery.andWhere("withdraw.status = :status", {
        status: WithdrawStatus.COMPLETED,
      })
    }

    // Execute both queries
    const withdrawals = await withdrawQuery.getMany()

    // Combine and format the results
    const allTransactions: TransactionHistoryItemDto[] = []

    // Add completed withdrawals (expense) completed withdrawals create outcome transactions, so exclude COMPLETED to avoid duplicates
    withdrawals.forEach((withdraw) => {
      allTransactions.push({
        id: withdraw.id,
        amount: Number(withdraw.amount),
        status: this.mapWithdrawStatus(withdraw.status),
        type: TransactionType.EXPENSE,
        date: this.formatDate(withdraw.createdAt),
        createdAt: withdraw.createdAt,
        cardNumber: withdraw.cardNumber,
      })
    })

    // Sort by creation date (newest first)
    allTransactions.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    )

    // Apply pagination
    const total = allTransactions.length
    const paginatedTransactions = allTransactions.slice(skip, skip + limit)

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit)
    const hasNext = page < totalPages
    const hasPrev = page > 1

    return {
      transactions: paginatedTransactions,
      page,
      limit,
      total,
      totalPages,
      hasNext,
      hasPrev,
    }
  }

  private formatDate(date: Date): string {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date)
  }

  private mapWithdrawStatus(status: WithdrawStatus): TransactionStatus {
    switch (status) {
      case WithdrawStatus.COMPLETED:
        return TransactionStatus.CONFIRMED
      case WithdrawStatus.PENDING:
        return TransactionStatus.PENDING
      case WithdrawStatus.REJECTED:
        return TransactionStatus.REJECTED
      default:
        return TransactionStatus.PENDING
    }
  }

  private transformOrderRequest(
    orderRequest: any,
    orderItem: any,
    lang: "uz" | "ru" | "en" = "uz"
  ): any {
    const operator = orderRequest.order.assignedOperator
      ? `#${orderRequest.order.assignedOperator?.operator?.operatorNumber}`
      : "-"

    // Get product title in requested language
    const productTranslation =
      orderItem.product?.translations?.find((t: any) => t.lang === lang) ||
      orderItem.product?.translations?.find((t: any) => t.lang === "uz") ||
      orderItem.product?.translations?.[0]
    const productTitle = productTranslation?.title || "Noma'lum mahsulot"

    // Translate order status
    const translatedStatus = getTranslatedOrderStatus(
      orderRequest.order.status,
      lang
    )

    // Translate region/city name
    let translatedRegion = orderRequest.order.deliveryAddress?.city || "-"
    if (orderRequest.order.deliveryAddress?.regionId) {
      const region = findRegionById(
        Number(orderRequest.order.deliveryAddress.regionId)
      )
      if (region) {
        translatedRegion = region.name[lang] || region.name.uz
      }
    }

    // Create delivery address with translated city if regionId exists
    let translatedDeliveryAddress = orderRequest.order.deliveryAddress
    if (translatedDeliveryAddress && translatedDeliveryAddress.regionId) {
      const region = findRegionById(Number(translatedDeliveryAddress.regionId))
      if (region) {
        translatedDeliveryAddress = {
          ...translatedDeliveryAddress,
          city: region.name[lang] || region.name.uz,
        }
        // Translate district if available
        if (translatedDeliveryAddress.districtId && region.districts) {
          const district = region.districts.find(
            (d) => d.id === Number(translatedDeliveryAddress.districtId)
          )
          if (district) {
            translatedDeliveryAddress = {
              ...translatedDeliveryAddress,
              district: district.name[lang] || district.name.uz,
            }
          }
        }
      }
    }

    return {
      id: orderItem.id,
      orderNumber: orderRequest.order.orderNumber,
      operator,
      product: {
        id: orderItem.product?.id || null,
        title: productTitle,
        productNumber: orderItem.product?.productNumber || null,
        price: orderItem.product?.price || null,
        commissionAmount: orderItem.commissionAmount || null,
      },
      stream: {
        id: orderItem.referralLink?.id || null,
        title: orderItem.referralLink?.title || null,
        link: orderItem.referralLink?.link || null,
        code: orderItem.referralLink?.code || null,
      },
      client: {
        id: orderRequest.order.client?.id || null,
        name: orderRequest.order.client?.user?.name || "-",
        phone: orderRequest.order.client?.user?.phone || "-",
      },
      region: translatedRegion,
      deliveryAddress: translatedDeliveryAddress,
      status: translatedStatus,
      comment: orderRequest.order.comment,
      quantity: orderItem.quantity,
    }
  }

  private transformOrderRequests(data: any[]): any[] {
    // Check if data is empty or if the first item has the required structure
    if (!data || data.length === 0 || !data[0]?.order) {
      return []
    }

    const operator = data[0].order.assignedOperator
      ? `#${data[0].order.assignedOperator?.operator?.operatorNumber}`
      : "-"

    return data
      .map((item) => {
        // Add null checks for each item
        if (!item || !item.order) {
          return null
        }

        return {
          id: item.id,
          operator,
          product: {
            id: item.product?.id || null,
            title:
              item.product?.translations?.find((t: any) => t.lang === "uz")
                ?.title || "Noma'lum mahsulot",
            productNumber: item.product?.productNumber || null,
            price: item.product?.price || null,
            commissionAmount: item.commissionAmount || null,
          },
          stream: {
            id: item.referralLink?.id || null,
            title: item.referralLink?.title || null,
            link: item.referralLink?.link || null,
            code: item.referralLink?.code || null,
          },
          client: {
            id: item.order.client?.id || null,
            name: item.order.client?.user?.name || "-",
            phone: item.order.client?.user?.phone || "-",
          },
          region: item.order.deliveryAddress?.city || "-",
          deliveryAddress: item.order.deliveryAddress,
          status: item.order.status,
          comment: item.order.comment,
          quantity: item.quantity,
        }
      })
      .filter((item) => item !== null) // Remove null items
  }
}
