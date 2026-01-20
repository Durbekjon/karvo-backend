import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { In, Repository } from "typeorm"
import { Order } from "./entities/order.entity"
import { OrderStatus } from "@/types/order-status.enum"
import { OrderItem } from "@modules/order-item/entities/order-item.entity"
import { ReferralLink } from "@modules/referral-link/entities/referral-link.entity"
import { ReferralLinkClick } from "@modules/referral-link/entities/referral-link-click.entity"
import { Client } from "@modules/client/entities/client.entity"
import { Product } from "@modules/product/entities/product.entity"
import { plainToInstance } from "class-transformer"
import { TranslatableException } from "@/utils/exception"
import { User } from "@modules/user/entities/user.entity"
import { Role } from "@/types/Role"
import { UserStatus } from "@/types/User"
import { findRegionById } from "@modules/address/region.constants"
import { CreateOrderDto } from "./dto/create-order.dto"
import { GuestOrderDto } from "./dto/guest-order.dto"
import { ReferralOrderDto } from "./dto/referral-order.dto"
import { Address } from "@modules/address/entities/address.entity"
import { OrderGateway } from "@modules/order/gateways/order.gateway"
import { forwardRef, Inject } from "@nestjs/common"
import { OrderDetailResponseDto, OrderItemRowDto } from "./dto/order-detail.dto"
import { BatchUpdateOrderStatusDto } from "./dto/batch-update-status.dto"
import { Seller } from "@modules/seller/entities/seller.entity"
import { Settings } from "@modules/settings/entities/settings.entity"
import { Operator } from "@modules/operator/entities/operator.entity"
import { TelegramBotConnection } from "@modules/account-link/entities/telegram-bot-connection.entity"
import { SettingsService } from "../settings/settings.service"
import { UpdateOrderQuantityDto } from "./dto/update-order.dto"
import { DataSource } from "typeorm"
import { TelegramApiService } from "@modules/telegram-api/telegram-api.service"
import { OrderRequestService } from "@modules/order-request/order-request.service"
import { CompetitionIntegrationService } from "@modules/competition/services/competition-integration.service"
import { StatsCacheService } from "@modules/stats/stats-cache.service"
import { OrderLogsService } from "@modules/order-logs/order-logs.service"
import { LogActionPayload } from "@modules/order-logs/entities/log.entity"
import {
  getLanguage,
  getTranslatedOrderStatus,
  getMultilingualOrderStatus,
  findMatchingOrderStatuses,
  findMatchingRegions,
} from "@/utils/multilingual.utils"
import { Lang } from "@/types/Lang"
@Injectable()
export class OrderService {
  // Queue to serialize status updates per order ID (prevents concurrent updates)
  private readonly statusUpdateQueues = new Map<string, Promise<Order>>()
  private readonly requestQueue = new Map<string, any>()

  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Client)
    private clientRepo: Repository<Client>,
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
    @InjectRepository(ReferralLink)
    private referralRepo: Repository<ReferralLink>,
    @InjectRepository(ReferralLinkClick)
    private referralLinkClickRepo: Repository<ReferralLinkClick>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @Inject(forwardRef(() => OrderGateway))
    private orderGateway: OrderGateway,
    // private orderEventsGateway: OrderEventsGateway,
    @InjectRepository(Seller)
    private sellerRepository: Repository<Seller>,
    @InjectRepository(Address)
    private addressRepo: Repository<Address>,
    @InjectRepository(TelegramBotConnection)
    private telegramBotConnectionRepository: Repository<TelegramBotConnection>,
    @InjectRepository(Operator)
    private readonly operatorRepository: Repository<Operator>,
    private readonly settingsService: SettingsService,
    private dataSource: DataSource,
    private readonly telegramApiService: TelegramApiService,
    private readonly orderRequestService: OrderRequestService,
    @Inject(forwardRef(() => CompetitionIntegrationService))
    private readonly competitionIntegrationService: CompetitionIntegrationService,
    private readonly statsCacheService: StatsCacheService,
    private readonly orderLogsService: OrderLogsService
  ) {}
  /**
   * Handle order status change events for WebSocket broadcasting
   */
  private async handleOrderStatusChangeEvent(
    order: Order,
    newStatus: OrderStatus,
    previousStatus: OrderStatus
  ) {
    try {
      // Only trigger events for specific statuses
      if (
        newStatus !== OrderStatus.READY_FOR_DELIVERY &&
        newStatus !== OrderStatus.DELIVERED &&
        newStatus !== OrderStatus.RETURNED
      ) {
        return
      }

      // If delivered, process settlement transactionally exactly once
      if (
        newStatus === OrderStatus.DELIVERED &&
        previousStatus !== OrderStatus.DELIVERED
      ) {
        console.debug(
          "[OrderService] Starting delivered settlement for order",
          {
            orderId: order.id,
            previousStatus,
            newStatus,
          }
        )
        await this.orderRepository.manager.transaction(async (em) => {
          const lockedOrder = await em
            .createQueryBuilder(Order, "o")
            .setLock("pessimistic_write")
            .where("o.id = :id", { id: order.id })
            .getOne()
          if (!lockedOrder) {
            console.warn(
              "[OrderService] Settlement skipped: order not found under lock",
              { orderId: order.id }
            )
            return
          }
          if ((lockedOrder as any).settlementApplied) {
            console.debug(
              "[OrderService] Settlement already applied, skipping",
              { orderId: lockedOrder.id }
            )
            return
          }

          // Load required relations separately (avoid joins under lock)
          const orderItems = await em.find(OrderItem, {
            where: { order: { id: lockedOrder.id } },
            relations: ["referralLink", "referralLink.seller", "product"],
          })
          const orderWithOperator = await em.findOne(Order, {
            where: { id: lockedOrder.id },
            relations: ["assignedOperator"],
          })

          // Apply seller updates per item with referral link
          for (const item of orderItems || []) {
            const sellerId = item.referralLink?.seller?.id
            if (!sellerId) {
              console.debug(
                "[OrderService] Skipping seller increment: no sellerId on referral link",
                { orderId: lockedOrder.id, orderItemId: item.id }
              )
              continue
            }
            console.debug(
              "[OrderService] Incrementing seller coins for delivered item",
              {
                orderId: lockedOrder.id,
                sellerId,
                productId: item.product?.id,
              }
            )
            // Read seller state before increment
            const sellerBefore = await em.findOne(Seller, {
              where: { id: sellerId },
            })
            const coinsBefore = Number(sellerBefore?.coins ?? 0)
            await em.increment(Seller, { id: sellerId }, "coins", 1)
            const sellerAfterCoins = await em.findOne(Seller, {
              where: { id: sellerId },
            })
            const coinsAfter = Number(sellerAfterCoins?.coins ?? 0)
            console.debug("[OrderService] Seller coins increment check", {
              sellerId,
              before: coinsBefore,
              after: coinsAfter,
              success: coinsAfter === coinsBefore + 1,
            })
            const commission = Number(item.commissionAmount || 0)
            if (commission > 0) {
              console.debug(
                "[OrderService] Adding seller commission to balance",
                {
                  sellerId,
                  commission,
                  quantity: item.quantity,
                  unitCommission: item.commissionAmount,
                }
              )
              const balanceBefore = Number(
                sellerAfterCoins?.balance ?? sellerBefore?.balance ?? 0
              )
              await em.increment(
                Seller,
                { id: sellerId },
                "balance",
                commission
              )
              const sellerAfterBalance = await em.findOne(Seller, {
                where: { id: sellerId },
              })
              const balanceAfter = Number(sellerAfterBalance?.balance ?? 0)
              console.debug("[OrderService] Seller balance increment check", {
                sellerId,
                before: balanceBefore,
                after: balanceAfter,
                expectedIncrease: commission,
                success: balanceAfter === balanceBefore + commission,
              })
            } else {
              console.debug(
                "[OrderService] No commission for item, skipping seller balance",
                { sellerId, commission }
              )
            }
          }

          // Apply operator fee if assigned
          if (orderWithOperator?.assignedOperator?.id) {
            const settings = await em.findOne(Settings, { where: { id: 1 } })
            const operatorFee = settings ? Number(settings.operatorFee || 0) : 0
            console.debug("[OrderService] Operator fee check", {
              orderId: lockedOrder.id,
              operatorId: orderWithOperator.assignedOperator.id,
              operatorFee,
            })
            if (operatorFee > 0) {
              // Resolve Operator entity by related user id
              const operatorEntity = await em.findOne(Operator, {
                where: { user: { id: orderWithOperator.assignedOperator.id } },
                relations: ["user"],
              })
              if (!operatorEntity) {
                console.warn(
                  "[OrderService] Operator entity not found for user",
                  {
                    userId: orderWithOperator.assignedOperator.id,
                  }
                )
              }
              const operatorBefore = operatorEntity
              const opBalanceBefore = Number(operatorBefore?.balance ?? 0)
              if (operatorEntity?.id) {
                await em.increment(
                  Operator,
                  { id: operatorEntity.id },
                  "balance",
                  operatorFee
                )
              }
              const operatorAfter = operatorEntity?.id
                ? await em.findOne(Operator, {
                    where: { id: operatorEntity.id },
                  })
                : undefined
              const opBalanceAfter = Number(operatorAfter?.balance ?? 0)
              console.debug("[OrderService] Operator balance incremented", {
                operatorId: operatorEntity?.id || null,
                operatorFee,
                before: opBalanceBefore,
                after: opBalanceAfter,
                success: opBalanceAfter === opBalanceBefore + operatorFee,
              })
            } else {
              console.debug(
                "[OrderService] Operator fee is zero or not configured; skipping"
              )
            }
          }

          // Guard against duplicate settlements
          await em.update(
            Order,
            { id: lockedOrder.id },
            { settlementApplied: true, returnSettlementApplied: false }
          )
          console.debug("[OrderService] Settlement applied and flagged", {
            orderId: lockedOrder.id,
          })
        })
      }

      // If returned, process return settlement transactionally exactly once
      if (
        newStatus === OrderStatus.RETURNED &&
        previousStatus === OrderStatus.DELIVERED
      ) {
        console.debug("[OrderService] Starting returned settlement for order", {
          orderId: order.id,
          previousStatus,
          newStatus,
        })
        await this.orderRepository.manager.transaction(async (em) => {
          const lockedOrder = await em
            .createQueryBuilder(Order, "o")
            .setLock("pessimistic_write")
            .where("o.id = :id", { id: order.id })
            .getOne()
          if (!lockedOrder) {
            console.warn(
              "[OrderService] Return settlement skipped: order not found under lock",
              { orderId: order.id }
            )
            return
          }
          // Check if return settlement already applied
          if ((lockedOrder as any).returnSettlementApplied) {
            console.debug(
              "[OrderService] Return settlement already applied, skipping",
              { orderId: lockedOrder.id }
            )
            return
          }

          // ⚠️ IMPORTANT: Check if settlement was already refunded
          // If settlementApplied is false, it means refund was already processed
          // and we should not process return settlement again
          if (!lockedOrder.settlementApplied) {
            console.debug(
              "[OrderService] Return settlement skipped: settlement already refunded",
              {
                orderId: lockedOrder.id,
                settlementApplied: lockedOrder.settlementApplied,
                returnSettlementApplied: lockedOrder.returnSettlementApplied,
              }
            )
            // Still set the return settlement flag to prevent future attempts
            await em.update(
              Order,
              { id: lockedOrder.id },
              { returnSettlementApplied: true }
            )
            return
          }

          // Load required relations separately (avoid joins under lock)
          const orderItems = await em.find(OrderItem, {
            where: { order: { id: lockedOrder.id } },
            relations: ["referralLink", "referralLink.seller", "product"],
          })
          const orderWithOperator = await em.findOne(Order, {
            where: { id: lockedOrder.id },
            relations: ["assignedOperator"],
          })

          // Return seller updates per item with referral link
          for (const item of orderItems || []) {
            const sellerId = item.referralLink?.seller?.id
            if (!sellerId) {
              console.debug(
                "[OrderService] Skipping seller return: no sellerId on referral link",
                { orderId: lockedOrder.id, orderItemId: item.id }
              )
              continue
            }
            console.debug(
              "[OrderService] Returning seller coins for returned item",
              {
                orderId: lockedOrder.id,
                sellerId,
                productId: item.product?.id,
              }
            )
            // Read seller state before decrement
            const sellerBefore = await em.findOne(Seller, {
              where: { id: sellerId },
            })
            const coinsBefore = Number(sellerBefore?.coins ?? 0)
            // Decrement coins (return 1 coin)
            await em.decrement(Seller, { id: sellerId }, "coins", 1)
            const sellerAfterCoins = await em.findOne(Seller, {
              where: { id: sellerId },
            })
            const coinsAfter = Number(sellerAfterCoins?.coins ?? 0)
            console.debug("[OrderService] Seller coins return check", {
              sellerId,
              before: coinsBefore,
              after: coinsAfter,
              success: coinsAfter === coinsBefore - 1,
            })
            const commission = Number(item.commissionAmount || 0)
            if (commission > 0) {
              console.debug(
                "[OrderService] Returning seller commission from balance",
                {
                  sellerId,
                  commission,
                  quantity: item.quantity,
                  unitCommission: item.commissionAmount,
                }
              )
              const balanceBefore = Number(
                sellerAfterCoins?.balance ?? sellerBefore?.balance ?? 0
              )
              // Decrement balance (return commission)
              await em.decrement(
                Seller,
                { id: sellerId },
                "balance",
                commission
              )
              const sellerAfterBalance = await em.findOne(Seller, {
                where: { id: sellerId },
              })
              const balanceAfter = Number(sellerAfterBalance?.balance ?? 0)
              console.debug("[OrderService] Seller balance return check", {
                sellerId,
                before: balanceBefore,
                after: balanceAfter,
                expectedDecrease: commission,
                success: balanceAfter === balanceBefore - commission,
              })
            } else {
              console.debug(
                "[OrderService] No commission for item, skipping seller balance return",
                { sellerId, commission }
              )
            }
          }

          // Return operator fee if assigned
          if (orderWithOperator?.assignedOperator?.id) {
            const settings = await em.findOne(Settings, { where: { id: 1 } })
            const operatorFee = settings ? Number(settings.operatorFee || 0) : 0
            console.debug("[OrderService] Operator fee return check", {
              orderId: lockedOrder.id,
              operatorId: orderWithOperator.assignedOperator.id,
              operatorFee,
            })
            if (operatorFee > 0) {
              // Resolve Operator entity by related user id
              const operatorEntity = await em.findOne(Operator, {
                where: { user: { id: orderWithOperator.assignedOperator.id } },
                relations: ["user"],
              })
              if (!operatorEntity) {
                console.warn(
                  "[OrderService] Operator entity not found for user",
                  {
                    userId: orderWithOperator.assignedOperator.id,
                  }
                )
              }
              const operatorBefore = operatorEntity
              const opBalanceBefore = Number(operatorBefore?.balance ?? 0)
              if (operatorEntity?.id) {
                // Decrement balance (return operator fee)
                await em.decrement(
                  Operator,
                  { id: operatorEntity.id },
                  "balance",
                  operatorFee
                )
              }
              const operatorAfter = operatorEntity?.id
                ? await em.findOne(Operator, {
                    where: { id: operatorEntity.id },
                  })
                : undefined
              const opBalanceAfter = Number(operatorAfter?.balance ?? 0)
              console.debug("[OrderService] Operator balance returned", {
                operatorId: operatorEntity?.id || null,
                operatorFee,
                before: opBalanceBefore,
                after: opBalanceAfter,
                success: opBalanceAfter === opBalanceBefore - operatorFee,
              })
            } else {
              console.debug(
                "[OrderService] Operator fee is zero or not configured; skipping return"
              )
            }
          }

          // Guard against duplicate return settlements
          await em.update(
            Order,
            { id: lockedOrder.id },
            { returnSettlementApplied: true, settlementApplied: false }
          )
          console.debug(
            "[OrderService] Return settlement applied and flagged",
            {
              orderId: lockedOrder.id,
            }
          )
        })
      }

      // Get order with all necessary relations
      const orderWithRelations = await this.orderRepository.findOne({
        where: { id: order.id },
        relations: [
          "items",
          "items.product",
          "items.product.translations",
          "items.referralLink",
          "items.referralLink.seller",
          "deliveryAddress",
        ],
      })

      if (!orderWithRelations) {
        return
      }

      // Get the first item's seller through referral link
      const firstItem = orderWithRelations.items[0]
      if (!firstItem?.referralLink?.seller) {
        return
      }

      const seller = firstItem.referralLink.seller

      // Query telegram bot connection for this seller
      const telegramConnection =
        await this.telegramBotConnectionRepository.findOne({
          where: { seller: { id: seller.id } },
        })

      if (!telegramConnection?.telegramId) {
        return
      }

      const telegramId = telegramConnection.telegramId

      // Get product name from translations (first available translation)
      const getRefItem = orderWithRelations.items.find(
        (item) => item.referralLink?.seller?.id === seller.id
      )

      const productLang = getRefItem?.product?.translations?.find(
        (t) => t.lang === "uz"
      )
      const product = getRefItem?.product
      const productName = productLang?.title || "Product"
      const productCommission = product?.commissionAmount || 0
      // Get region from delivery address (use city as region)
      const region = orderWithRelations.deliveryAddress?.city || ""
      // Prepare event payload
      const eventPayload: {
        telegramId: string
        orderId: string
        productName: string
        region: string
        status: string
        amount?: number
      } = {
        telegramId,
        orderId: order.orderNumber?.toString() || order.id,
        productName,
        region,
        status: String(newStatus),
        ...(newStatus === OrderStatus.DELIVERED && {
          amount: productCommission,
        }),
      }

      // Send Bot event
      if (
        newStatus === OrderStatus.DELIVERED ||
        newStatus === OrderStatus.READY_FOR_DELIVERY
      ) {
        await this.sendOrderStatusToTelegram(telegramId, eventPayload)
      }

      // Handle competition integration
      await this.competitionIntegrationService.handleOrderStatusChange(
        order.id,
        newStatus,
        previousStatus
      )

      // Invalidate stream stats cache when order status changes affect referral link stats
      // The stream stats are calculated based on order statuses, so any status change needs cache invalidation
      await this.statsCacheService.invalidateStreamStatsCache()
    } catch (error) {
      console.error("Failed to handle order status change event:", error)
    }
  }

  private async sendOrderStatusToTelegram(
    telegramId: string,
    eventPayload: any
  ) {
    return await this.telegramApiService.sendOrderStatusUpdate({
      telegramId,
      orderId: eventPayload.orderId,
      status: eventPayload.status,
      amount: eventPayload?.amount,
      deliveryAddress: eventPayload.region,
      estimatedDelivery: eventPayload.estimatedDelivery,
      productName: eventPayload.productName,
    })
  }

  private buildAction(details: {
    uz: string
    ru: string
    en: string
  }): LogActionPayload {
    return details
  }

  private buildStatusChangeAction(
    previousStatus: OrderStatus,
    currentStatus: OrderStatus
  ): LogActionPayload {
    const prev = getMultilingualOrderStatus(previousStatus)
    const curr = getMultilingualOrderStatus(currentStatus)
    return this.buildAction({
      uz: `Buyurtma holati "${prev.uz}"dan "${curr.uz}"ga o'zgartirildi`,
      ru: `Статус заказа изменён с «${prev.ru}» на «${curr.ru}»`,
      en: `Order status changed from "${prev.en}" to "${curr.en}"`,
    })
  }

  private async recordSystemLog(params: {
    orderId: string
    category: string
    action: LogActionPayload
    message?: string
    diff?: Record<string, any>
    byUserId?: string
  }) {
    try {
      await this.orderLogsService.createSystemLog(params)
    } catch (error) {
      console.error("[OrderService] Failed to persist order log", {
        orderId: params.orderId,
        category: params.category,
        error,
      })
    }
  }

  private async recordUserLog(params: {
    orderId: string
    category: string
    action: LogActionPayload
    message: string
    byUserId: string
  }) {
    try {
      await this.orderLogsService.createUserLog({
        orderId: params.orderId,
        category: params.category,
        action: params.action,
        message: params.message,
        diff: undefined,
        byUserId: params.byUserId,
      })
    } catch (error) {
      console.error("[OrderService] Failed to persist user log", {
        orderId: params.orderId,
        category: params.category,
        error,
      })
    }
  }

  private async getDeliveryPriceByRegionId(regionId?: number): Promise<number> {
    if (regionId && [1, 9, 13].includes(regionId)) {
      return 40000
    } else {
      const settings = await this.settingsService.getDeliveryPrice()
      return Number(settings.deliveryPrice)
    }
  }

  async createGuestOrder(data: GuestOrderDto, lang: string = "uz") {
    const { address } = data
    const regionId = address?.regionId ? Number(address.regionId) : undefined
    const deliveryPrice = await this.getDeliveryPriceByRegionId(regionId)
    const productIds = Array.from(new Set(data.items.map((i) => i.productId)))
    const referralCodes = Array.from(
      new Set(
        data.items
          .map((i) => i.referralCode)
          .filter((c): c is string => Boolean(c))
      )
    )
    const referralIds = data.items
      .map((i) => i.referralLinkId)
      .filter((c): c is string => Boolean(c))

    let createdUserId = ""
    const savedOrder = await this.dataSource.transaction(async (em) => {
      const userRepo = em.getRepository(User)
      const clientRepo = em.getRepository(Client)
      const addressRepo = em.getRepository(Address)
      const productRepo = em.getRepository(Product)
      const referralRepo = em.getRepository(ReferralLink)
      const orderRepo = em.getRepository(Order)

      // 1) Find or create user as CLIENT (with addresses)
      // Lock only the user row to avoid outer-join FOR UPDATE errors
      let user = await userRepo.findOne({
        where: { phone: data.phone },
        lock: { mode: "pessimistic_write" },
      })

      if (!user) {
        user = userRepo.create({
          name: data.name,
          phone: data.phone,
          role: Role.CLIENT,
          status: UserStatus.GUEST,
          client: clientRepo.create({ addresses: [] }),
        })
        await userRepo.save(user)
      } else if (user.role !== Role.CLIENT) {
        throw new ForbiddenException(
          "User with this phone number exists but is not a client"
        )
      }

      // Reload with relations (without lock) to work with client/addresses
      user = await userRepo.findOne({
        where: { id: user.id },
        relations: { client: { addresses: true } },
      })
      if (!user) {
        throw new TranslatableException("errors.user.not_found", null, 404)
      }

      if (!user.client) {
        user.client = clientRepo.create({ addresses: [] })
        await userRepo.save(user)
      }
      createdUserId = user.id

      // 2) Upsert delivery address (reuse last address)
      let dbDeliveryAddress: Address | null = null
      if (address) {
        const region = findRegionById(Number(address.regionId))
        if (!region)
          throw new TranslatableException(
            "errors.resource_not_found",
            { resource: "Region" },
            404
          )

        if (user.client.addresses.length === 0) {
          const a = addressRepo.create({
            city: region.name[lang] ?? region.name.uz,
            regionId: address.regionId,
            isPrimary: true,
            client: user.client,
          })
          await addressRepo.save(a)
          user.client.addresses.push(a as Address)
          dbDeliveryAddress = a
        } else {
          const lastAddress =
            user.client.addresses[user.client.addresses.length - 1]
          lastAddress.city = region.name[lang] ?? region.name.uz
          lastAddress.regionId = address.regionId
          dbDeliveryAddress = lastAddress
          await addressRepo.save(lastAddress)
        }
      }

      // 3) Preload referral links in bulk (by code and by id)
      const referralLinksByCode =
        referralCodes.length > 0
          ? await referralRepo.find({
              where: { code: In(referralCodes) },
              relations: ["product", "seller"],
            })
          : []
      const referralLinksById =
        referralIds.length > 0
          ? await referralRepo.find({
              where: { id: In(referralIds) },
              relations: ["product", "seller"],
            })
          : []

      // 4) Preload products in bulk
      const products = await productRepo
        .createQueryBuilder("product")
        .where("product.id IN (:...ids)", { ids: productIds })
        .setLock("pessimistic_write")
        .getMany()
      const productMap = new Map(products.map((p) => [p.id, p]))

      let totalPrice = 0
      const orderItems: OrderItem[] = []

      for (const itemDto of data.items) {
        const product = productMap.get(itemDto.productId)
        if (!product) {
          throw new TranslatableException(
            "errors.resource_not_found",
            { resource: "Product" },
            404
          )
        }
        if (product.quantity < itemDto.quantity) {
          throw new TranslatableException(
            "errors.product.not_enough_stock",
            { productId: product.id },
            400
          )
        }

        // Resolve referral link from id or code (already loaded)
        let referralLink: ReferralLink | undefined = undefined
        if (itemDto.referralLinkId) {
          referralLink = referralLinksById.find(
            (r) =>
              r.id === itemDto.referralLinkId &&
              r.product?.id === itemDto.productId
          )
        } else if (itemDto.referralCode) {
          referralLink = referralLinksByCode.find(
            (r) =>
              r.code === itemDto.referralCode &&
              r.product?.id === itemDto.productId
          )
        }

        const price = Number(product.price)
        const subtotal = price * itemDto.quantity
        const commissionAmount = Number(product.commissionAmount)

        totalPrice += subtotal

        orderItems.push(
          plainToInstance(OrderItem, {
            product,
            quantity: itemDto.quantity,
            price,
            subtotal,
            commissionAmount,
            promotion: product.promotion,
            referralLink,
          })
        )

        // Decrement stock atomically
        await productRepo.decrement(
          { id: product.id },
          "quantity",
          itemDto.quantity
        )
        product.quantity -= itemDto.quantity
      }

      const order = orderRepo.create({
        client: user.client,
        items: orderItems,
        totalPrice: Number(totalPrice) + Number(deliveryPrice),
        deliveryPrice,
        deliveryAddress: dbDeliveryAddress ?? undefined,
      })

      return orderRepo.save(order)
    })

    // Create order requests for items with referral links (outside txn)
    for (const item of savedOrder.items) {
      if (item.referralLink?.seller) {
        await this.orderRequestService.createOrderRequest(
          savedOrder,
          item.referralLink.seller
        )
      }
    }

    // Broadcast new order via WebSocket
    void this.orderGateway
      .broadcastNewOrder(savedOrder.id)
      .catch((error) =>
        console.error("Failed to broadcast new guest order:", error)
      )

    const guestItemsCount = savedOrder.items?.length ?? 0
    const guestTotal = Number(savedOrder.totalPrice)
    const guestDelivery = Number(savedOrder.deliveryPrice)

    await this.recordSystemLog({
      orderId: savedOrder.id,
      category: "order_created",
      action: this.buildAction({
        uz: `Mehmon buyurtmasi yaratildi: ${guestItemsCount} ta mahsulot, umumiy summa ${guestTotal} so'm (yetkazish ${guestDelivery} so'm).`,
        ru: `Создан гостьевой заказ: ${guestItemsCount} товар(ов), сумма ${guestTotal} сум (доставка ${guestDelivery} сум).`,
        en: `Guest order created: ${guestItemsCount} items, total ${guestTotal} UZS (delivery ${guestDelivery} UZS).`,
      }),
      message: `Telefon ${data.phone} raqami uchun mehmon buyurtmasi yaratildi.`,
      diff: {
        totals: {
          totalPrice: guestTotal,
          deliveryPrice: guestDelivery,
        },
        itemsCount: guestItemsCount,
        guestCheckout: true,
      },
      byUserId: createdUserId,
    })

    return savedOrder
  }

  getStatuses() {
    return Object.values(OrderStatus)
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: [
        "client",
        "client.user",
        "items",
        "items.product",
        "items.referralLink",
        "items.referralLink.seller",
        "items.referralLink.seller.user",
        "assignedOperator",
        "assignedDeliveryMan",
        "deliveryAddress",
      ],
    })

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`)
    }
    const settings = await this.settingsService.getDeliveryPrice()
    order.deliveryPrice = Number(settings.deliveryPrice)

    // Attach seller info directly on each order item if it was purchased via referral link
    try {
      order.items = (order.items || []).map((it) => {
        const sellerEntity = it?.referralLink?.seller
        const sellerUser = sellerEntity?.user
        if (sellerEntity && sellerUser) {
          ;(it as any).seller = {
            id: sellerEntity.id,
            name: sellerUser.name,
            phone: sellerUser.phone,
            userId: sellerUser.id,
          }
        } else {
          ;(it as any).seller = null
        }
        return it
      })
    } catch {}

    return order
  }

  /**
   * Return order details formatted for admin/operator UI.
   * Allows sellers to access only if the order contains at least one item
   * whose referral link belongs to that seller.
   */
  async getOrderDetailById(
    orderId: string,
    requester: { id: string; role: Role }
  ): Promise<OrderDetailResponseDto> {
    const isValidId = /^[0-9a-fA-F-]{36}$/.test(orderId)
    if (!isValidId) {
      throw new TranslatableException(
        "errors.order.invalid_id_format",
        null,
        400
      )
    }

    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: [
        "client",
        "client.user",
        "items",
        "items.product",
        "items.product.translations",
        "items.referralLink",
        "items.referralLink.seller",
        "items.referralLink.seller.user",
        "deliveryAddress",
        "assignedOperator",
        "assignedOperator.operator",
      ],
    })
    if (!order)
      throw new TranslatableException("errors.order.not_found", null, 404)

    // Access control
    const user = await this.userRepository.findOne({
      where: { id: requester.id },
    })
    if (!user)
      throw new TranslatableException("errors.user_not_found", null, 404)
    const isSystem = [Role.ADMIN].includes(user.role)
    if (user.role === Role.OPERATOR) {
      if (order.assignedOperator?.id !== user.id) {
        throw new TranslatableException("errors.order.not_found", null, 404)
      }
    }
    let isSellerOwner = false
    if (user.role === Role.SELLER) {
      const seller = await this.sellerRepository.findOne({
        where: { user: { id: user.id } },
      })
      if (!seller)
        throw new TranslatableException("errors.seller.not_found", null, 404)
      isSellerOwner = order.items?.some(
        (it) => it.referralLink?.seller?.user?.id === user.id
      )
    }
    const isOrderOperator = order.assignedOperator?.id === user.id
    if (!isSystem && !isSellerOwner && !isOrderOperator) {
      throw new TranslatableException("errors.order.not_found", null, 404)
    }

    const buyer = {
      id: order.client?.id,
      userId: order.client?.user?.id,
      clientId: order.client?.id,
      name: order.client?.user?.name ?? "",
      phone: order.client?.user?.phone,
    }
    const items: OrderItemRowDto[] = order.items.map((it) => {
      const sellerEntity = it?.referralLink?.seller
      const sellerUser = sellerEntity?.user
      const title =
        it.product?.translations?.find((t) => t.lang === "uz")?.title ??
        "Product"
      const seller =
        sellerEntity && sellerUser
          ? {
              id: sellerEntity.id,
              name: sellerUser.name,
              phone: sellerUser.phone,
              userId: sellerUser.id,
            }
          : null
      return {
        id: it.product?.id ?? "",
        itemId: it.id,
        title,
        commissionAmount: it.commissionAmount,
        quantity: it.quantity,
        price: Number(it.price),
        promotion: it.promotion,
        streamCode: it.referralLink?.code ?? null,
        // Extend response with seller info for referral items
        // @ts-ignore - extra field for consumer UIs
        seller,
      } as any
    })

    const itemsAmount = order.totalPrice - order.deliveryPrice
    const totals = {
      totalItems: order.itemsCount,
      itemsAmount,
      deliveryPrice: Number(order.deliveryPrice || 0),
      discountAmount: Number(order.discountAmount || 0),
      finalAmount: Number(order.totalPrice || 0),
    }
    let operator: any = null
    if (user.role == Role.OPERATOR || user.role == Role.ADMIN) {
      operator = {
        id: order.assignedOperator?.id,
        name: order.assignedOperator?.name,
        phone: order.assignedOperator?.phone,
        operatorNumber: order.assignedOperator?.operator?.operatorNumber,
      }
    }

    return {
      orderNumber: order.orderNumber?.toString(),
      createdAt: order.createdAt.toISOString(),
      status: order.status,
      buyer,
      items,
      comment: order.comment,
      deliveryAddress: {
        ...order.deliveryAddress,
        regionId: Number(order.deliveryAddress?.regionId),
      },
      totals,
      operator,
    }
  }

  async create(address: CreateOrderDto, user: { id: string }): Promise<Order> {
    // 1️⃣ Fetch client
    const client = await this.clientRepo.findOne({
      where: { user: { id: user.id } },
      relations: { user: true },
    })
    if (!client) {
      throw new TranslatableException("errors.client.not_found", null, 403)
    }
    let totalPrice = 0
    const orderItems: OrderItem[] = []
    const deliveryAddress = await this.addressRepo.findOne({
      where: { id: address.addressId },
    })
    if (!deliveryAddress) {
      throw new TranslatableException("errors.address.not_found", null, 404)
    }
    // Get delivery price based on region
    const regionId = deliveryAddress.regionId
      ? Number(deliveryAddress.regionId)
      : undefined
    const deliveryPrice = await this.getDeliveryPriceByRegionId(regionId)
    // 2️⃣ Process each item
    for (const itemDto of address.items) {
      const product = await this.productRepo.findOneOrFail({
        where: { id: itemDto.productId },
      })

      // Check stock
      if (product.quantity < itemDto.quantity) {
        throw new TranslatableException(
          "errors.product.not_enough_stock",
          { productId: product.id },
          400
        )
      }

      const price = Number(product.price)
      const subtotal = price * itemDto.quantity
      const commissionAmount = Number(product.commissionAmount) || 0
      // Initialize referral fields
      let referralLink: ReferralLink | undefined = undefined

      if (itemDto.referralLinkId || itemDto.referralCode) {
        if (itemDto.referralCode) {
          const r = await this.referralRepo.findOne({
            where: { code: itemDto.referralCode, product: { id: product.id } },
          })
          if (r) itemDto.referralLinkId = r.id
        }
        referralLink =
          (await this.referralRepo.findOne({
            where: { id: itemDto.referralLinkId, product: { id: product.id } },
          })) ?? undefined
      }

      totalPrice += subtotal

      // Create order item
      const orderItem: OrderItem = plainToInstance(OrderItem, {
        product,
        quantity: itemDto.quantity,
        price,
        subtotal,
        promotion: product.promotion,
        commissionAmount,
        referralLink,
      })

      orderItems.push(orderItem)

      // Update product stock
      product.quantity -= itemDto.quantity
      await this.productRepo.save(product)
    }
    // 3️⃣ Create and save order (cascade saves items & item properties)
    const order = this.orderRepository.create({
      client: client,
      items: orderItems,
      totalPrice: totalPrice + deliveryPrice,
      deliveryPrice,
      deliveryAddress,
    })

    const savedOrder = await this.orderRepository.save(order)

    for (const item of savedOrder.items) {
      if (item.referralLink?.seller) {
        try {
            await this.orderRequestService.createOrderRequest(
              savedOrder,
              item.referralLink.seller
            )
        } catch (error) {
          console.error(
            "❌ Failed to create OrderRequest for regular order item:",
            error
          )
        }
      }
    }

    // Competition points are awarded via status change handler when the order is delivered

    const itemsCount = savedOrder.items?.length ?? 0
    const deliveryPriceNum = Number(savedOrder.deliveryPrice)

    await this.recordSystemLog({
      orderId: savedOrder.id,
      category: "order_created",
      action: this.buildAction({
        uz: `Buyurtma yaratildi: ${itemsCount} ta mahsulot, umumiy summa ${totalPrice} so'm (yetkazish ${deliveryPriceNum} so'm).`,
        ru: `Создан заказ: ${itemsCount} товар(ов), общая сумма ${totalPrice} сум (доставка ${deliveryPriceNum} сум).`,
        en: `Order created: ${itemsCount} items, total ${totalPrice} UZS (delivery ${deliveryPriceNum} UZS).`,
      }),
      message: `Buyurtma foydalanuvchi ${client.user?.name} tomonidan yaratildi.`,
      diff: {
        totals: {
          totalPrice,
          deliveryPrice: deliveryPriceNum,
        },
        itemsCount,
      },
      byUserId: user.id,
    })

    return savedOrder
  }

  async getOrders(options: {
    status?: string
    sortBy?: string
    sortOrder?: "asc" | "desc"
    page?: number
    limit?: number
    search?: string
    regionId?: number
    isOperator: boolean
    lang?: string
    startDate?: string
    endDate?: string
  }) {
    const DEFAULT_LIMIT = 10
    const MAX_LIMIT = 10000

    let {
      sortBy,
      sortOrder,
      page = 1,
      limit = DEFAULT_LIMIT,
      status,
      search,
      isOperator,
      regionId,
      startDate,
      endDate,
    } = options

    page = Number.isFinite(page) ? Math.max(1, Math.floor(page)) : 1
    limit = Number.isFinite(limit)
      ? Math.max(1, Math.min(Math.floor(limit), MAX_LIMIT))
      : DEFAULT_LIMIT

    const query = this.orderRepository
      .createQueryBuilder("order")
      .distinct(true)
      .leftJoinAndSelect("order.client", "client")
      .leftJoinAndSelect("client.user", "clientUser")
      .leftJoinAndSelect("order.items", "items")
      .leftJoinAndSelect("items.referralLink", "referralLink")
      .leftJoinAndSelect("referralLink.seller", "seller")
      .leftJoinAndSelect("seller.user", "sellerUser")
      .leftJoinAndSelect("items.product", "product")
      .leftJoinAndSelect("order.assignedOperator", "opAssignedOperator")
      .leftJoinAndSelect("order.assignedDeliveryMan", "opAssignedDeliveryMan")
      .leftJoinAndSelect("order.assignedOperator", "assignedOperator")
      .leftJoinAndSelect("order.deliveryAddress", "deliveryAddress")

    // If requester is operator, restrict to NEW and unassigned orders
    if (isOperator) {
      query.andWhere("order.status = :newStatus", {
        newStatus: OrderStatus.NEW,
      })
      query.andWhere("assignedOperator.id IS NULL")
    }
    if (regionId) {
      query.andWhere("deliveryAddress.regionId = :regionId", { regionId })
    }

    let parsedStartDate: Date | undefined
    let parsedEndDate: Date | undefined

    if (startDate) {
      const date = new Date(startDate)
      if (!Number.isNaN(date.getTime())) {
        parsedStartDate = date
      }
    }

    if (endDate) {
      const date = new Date(endDate)
      if (!Number.isNaN(date.getTime())) {
        parsedEndDate = date
      }
    }

    if (parsedStartDate && parsedEndDate && parsedStartDate > parsedEndDate) {
      const temp = parsedStartDate
      parsedStartDate = parsedEndDate
      parsedEndDate = temp
    }
    if (parsedStartDate) {
      query.andWhere("order.createdAt >= :startDate", {
        startDate: parsedStartDate.toISOString(),
      })
    }

    if (parsedEndDate) {
      query.andWhere("order.createdAt <= :endDate", {
        endDate: parsedEndDate.toISOString(),
      })
    }

    // Advanced multilingual search functionality
    if (search) {
      const trimmedSearch = search.trim()
      if (trimmedSearch.length > 0) {
        const searchLower = trimmedSearch.toLowerCase()
        const uuidRegex =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

        if (uuidRegex.test(trimmedSearch)) {
          query.andWhere("order.id = :searchId", { searchId: trimmedSearch })
        } else if (trimmedSearch.startsWith("#")) {
          const orderNumberSearch = trimmedSearch.slice(1)
          if (orderNumberSearch.length > 0) {
            query.andWhere(
              "CAST(order.orderNumber AS TEXT) ILIKE :orderNumber",
              {
                orderNumber: `%${orderNumberSearch}%`,
              }
            )
          }
        } else if (/^\d+$/.test(trimmedSearch)) {
          const lastDigits = trimmedSearch.slice(-4)
          query.andWhere(
            `EXISTS (
              SELECT 1 FROM order_item oi 
              JOIN referral_link rl ON oi."referralLinkId" = rl.id 
              JOIN seller s ON rl."sellerId" = s.id 
              JOIN "user" seller_user ON s."userId" = seller_user.id 
              WHERE oi."orderId" = order.id 
              AND RIGHT(REGEXP_REPLACE(seller_user.phone, '\\\\D', '', 'g'), :sellerSuffixLen) = :sellerSuffixDigits
            )`,
            {
              sellerSuffixDigits: lastDigits,
              sellerSuffixLen: Math.min(4, lastDigits.length),
            }
          )
        } else {
          const matchingStatuses = findMatchingOrderStatuses(searchLower)

          const regionMap: Record<
            number,
            { uz?: string; ru?: string; en?: string }
          > = {}
          const knownRegionIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
          knownRegionIds.forEach((regionId) => {
            const region = findRegionById(regionId)
            if (region) {
              regionMap[regionId] = region.name
              region.districts?.forEach((district) => {
                regionMap[district.id] = district.name
              })
            }
          })
          const matchingRegionIds = findMatchingRegions(searchLower, regionMap)

          const searchConditions: string[] = []
          const searchParams: Record<string, any> = {
            searchTerm: `%${trimmedSearch}%`,
          }

          searchConditions.push(
            "CAST(order.orderNumber AS TEXT) ILIKE :searchTerm"
          )
          searchConditions.push("clientUser.name ILIKE :searchTerm")
          searchConditions.push("clientUser.phone ILIKE :searchTerm")
          searchConditions.push(
            `EXISTS (
              SELECT 1 FROM order_item oi 
              JOIN referral_link rl ON oi."referralLinkId" = rl.id 
              JOIN seller s ON rl."sellerId" = s.id 
              JOIN "user" seller_user ON s."userId" = seller_user.id 
              WHERE oi."orderId" = order.id 
              AND (seller_user.name ILIKE :searchTerm OR seller_user.phone ILIKE :searchTerm)
            )`
          )
          searchConditions.push("assignedOperator.phone ILIKE :searchTerm")

          if (matchingStatuses.length > 0) {
            searchConditions.push("order.status IN (:...matchingStatuses)")
            searchParams.matchingStatuses = matchingStatuses
          }

          if (matchingRegionIds.length > 0) {
            searchConditions.push(
              "deliveryAddress.regionId IN (:...matchingRegionIds)"
            )
            searchParams.matchingRegionIds = matchingRegionIds
          }

          if (searchConditions.length > 0) {
            query.andWhere(`(${searchConditions.join(" OR ")})`, searchParams)
          }
        }
      }
    }

    // Handle status filtering - ignore "all" and invalid statuses
    if (!isOperator && status && status !== "all") {
      // Validate status against enum values
      const validStatuses = Object.values(OrderStatus)
      if (validStatuses.includes(status as OrderStatus)) {
        // Use andWhere so we don't overwrite existing search/region conditions
        query.andWhere("order.status = :status", { status })
      } else {
        // Log invalid status for debugging
        console.warn(
          `Invalid order status provided: ${status}. Valid statuses are: ${validStatuses.join(", ")}`
        )
      }
      // If invalid status provided, ignore it (don't filter)
    }

    // Apply sorting if provided
    if (sortBy) {
      const orderDirection =
        sortOrder?.toUpperCase() === "DESC" ? "DESC" : "ASC"
      query.orderBy(`order.${sortBy}`, orderDirection)
    } else {
      query.orderBy("order.updatedAt", "DESC") // Default sorting
    }

    // Pagination
    query.skip((page - 1) * limit).take(limit)

    const [data, total] = await query.getManyAndCount()
    const transformedData = data.map((order) => {
      return {
        ...order,
        totalPrice: order.totalPrice - order.deliveryPrice,
      }
    })
    return { data: transformedData, total, page, limit }
  }

  /**
   * Get paginated & searchable orders assigned to an Operator.
   * Supports multi-field search by order Number, client name/phone, seller name/phone,
   * status (any language), region (any language), and operator phone.
   */
  async getOrdersByOperator(
    user: { id: string },
    opts?: {
      page?: number
      limit?: number
      lang: Lang
      search?: string
      regionId?: number
      startDate?: string
      endDate?: string
    }
  ) {
    const {
      search,
      page: rawPage,
      limit: rawLimit,
      lang,
      regionId,
      startDate,
      endDate,
    } = opts ?? {}
    // 1. Check operator rights
    const isOperator = await this.userRepository.findOne({
      where: { id: user.id, role: Role.OPERATOR },
    })
    if (!isOperator) {
      throw new TranslatableException(
        "errors.seller.not_operator_role",
        null,
        403
      )
    }

    // 2. Build base query with assignedOperator
    const qb = this.orderRepository
      .createQueryBuilder("order")
      .leftJoinAndSelect("order.client", "client")
      .leftJoinAndSelect("client.user", "clientUser")
      .leftJoinAndSelect("order.items", "items")
      .leftJoinAndSelect("order.assignedOperator", "assignedOperator")
      .leftJoinAndSelect("order.assignedDeliveryMan", "assignedDeliveryMan")
      .leftJoinAndSelect("order.deliveryAddress", "deliveryAddress")
      .where("assignedOperator.id = :id", { id: user.id })
      .andWhere("order.status != :archivedStatus", {
        archivedStatus: OrderStatus.ARCHIVED,
      })
      .orderBy("order.updatedAt", "DESC")

    if (regionId) {
      qb.andWhere("deliveryAddress.regionId = :regionId", { regionId })
    }

    if (startDate) {
      qb.andWhere("order.createdAt >= :startDate", { startDate })
    }

    if (endDate) {
      qb.andWhere("order.createdAt <= :endDate", { endDate })
    }

    // 3. Search logic
    if (typeof search === "string" && search.trim().length > 0) {
      const trimmedSearch = search.trim()
      const searchLower = trimmedSearch.toLowerCase()

      // Check for plain UUID (order id)
      if (trimmedSearch.startsWith("#")) {
        // #123 - orderNumber
        const orderNumberSearch = trimmedSearch.slice(1)
        if (orderNumberSearch.length > 0) {
          qb.andWhere("CAST(order.orderNumber AS TEXT) ILIKE :orderNumber", {
            orderNumber: `%${orderNumberSearch}%`,
          })
        }
      } else if (/^\d+$/.test(trimmedSearch)) {
        // Only digits - search seller phone "ends with"
        const lastDigits = trimmedSearch.slice(-4)
        qb.andWhere(
          `EXISTS (
            SELECT 1 FROM order_item oi 
            JOIN referral_link rl ON oi."referralLinkId" = rl.id 
            JOIN seller s ON rl."sellerId" = s.id 
            JOIN "user" seller_user ON s."userId" = seller_user.id 
            WHERE oi."orderId" = order.id 
            AND RIGHT(REGEXP_REPLACE(seller_user.phone, '\\\\D', '', 'g'), :sellerSuffixLen) = :sellerSuffixDigits
          )`,
          {
            sellerSuffixDigits: lastDigits,
            sellerSuffixLen: Math.min(4, lastDigits.length),
          }
        )
      } else {
        // Multi-field fuzzy search: status, region (all languages), etc.
        const matchingStatuses = findMatchingOrderStatuses(searchLower)

        // Build region/district map for fuzzy region search
        const regionMap: Record<
          number,
          { uz?: string; ru?: string; en?: string }
        > = {}
        const knownRegionIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
        knownRegionIds.forEach((regionId) => {
          const region = findRegionById(regionId)
          if (region) {
            regionMap[regionId] = region.name
            region.districts?.forEach((district) => {
              regionMap[district.id] = district.name
            })
          }
        })
        const matchingRegionIds = findMatchingRegions(searchLower, regionMap)

        // Main search conditions
        const searchConditions: string[] = []
        const searchParams: Record<string, any> = {
          searchTerm: `%${trimmedSearch}%`,
        }

        // Match orderNumber, client name, client phone, operator phone, seller (name/phone), etc.
        searchConditions.push(
          "CAST(order.orderNumber AS TEXT) ILIKE :searchTerm"
        )
        searchConditions.push("clientUser.name ILIKE :searchTerm")
        searchConditions.push("clientUser.phone ILIKE :searchTerm")
        searchConditions.push(
          `EXISTS (
            SELECT 1 FROM order_item oi 
            JOIN referral_link rl ON oi."referralLinkId" = rl.id 
            JOIN seller s ON rl."sellerId" = s.id 
            JOIN "user" seller_user ON s."userId" = seller_user.id 
            WHERE oi."orderId" = order.id 
            AND (seller_user.name ILIKE :searchTerm OR seller_user.phone ILIKE :searchTerm)
          )`
        )
        searchConditions.push("assignedOperator.phone ILIKE :searchTerm")

        // Match status (in any language) if detected
        if (matchingStatuses.length > 0) {
          searchConditions.push("order.status IN (:...matchingStatuses)")
          searchParams.matchingStatuses = matchingStatuses
        }

        // Match region/district by id if detected by fuzzy search
        if (matchingRegionIds.length > 0) {
          searchConditions.push(
            "deliveryAddress.regionId IN (:...matchingRegionIds)"
          )
          searchParams.matchingRegionIds = matchingRegionIds
        }

        // Compose final WHERE for all conditions (OR-ed)
        if (searchConditions.length > 0) {
          qb.andWhere(`(${searchConditions.join(" OR ")})`, searchParams)
        }
      }
    }

    // 4. Pagination
    const page = Math.max(1, Number(rawPage) || 1)
    const limit = Math.max(1, Math.min(100, Number(rawLimit) || 10))
    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount()

    // 5. Transform with translated and multilingual status for each order
    const transformedData = data.map((order) => ({
      ...order,
      assignedOperator: order.assignedOperator
        ? {
            id: order.assignedOperator.id,
            name: order.assignedOperator.name,
            phone: order.assignedOperator.phone,
          }
        : undefined,
      status: order.status,
      client: {
        ...order.client,
        user:
          order.client && order.client.user
            ? {
                id: order.client.user.id,
                name: order.client.user.name,
                phone: order.client.user.phone,
              }
            : undefined,
      },
      totalPrice: Number(order.totalPrice) - Number(order.deliveryPrice),
    }))

    return { data: transformedData, total, page, limit }
  }

  async getOrdersByDelivery(
    user: { id: string },
    opts?: { page?: number; limit?: number }
  ) {
    const isDelivery = await this.userRepository.findOne({
      where: { id: user.id, role: Role.DELIVERY },
    })
    if (!isDelivery) {
      throw new TranslatableException(
        "errors.seller.not_delivery_role",
        null,
        403
      )
    }
    const qb = this.orderRepository
      .createQueryBuilder("order")
      .leftJoinAndSelect("order.client", "client")
      .leftJoinAndSelect("order.items", "items")
      .leftJoinAndSelect("order.assignedOperator", "assignedOperator")
      .leftJoinAndSelect("order.assignedDeliveryMan", "assignedDeliveryMan")
      .leftJoinAndSelect("order.deliveryAddress", "deliveryAddress")
      .where("assignedDeliveryMan.id = :id", { id: user.id })
      .orderBy("order.updatedAt", "DESC")

    return qb // PaginationInterceptor will apply `skip`/`take`
  }

  async getOrdersByClient(user: { id: string }) {
    const qb = this.orderRepository
      .createQueryBuilder("order")
      .leftJoinAndSelect("order.client", "client")
      .leftJoinAndSelect("order.items", "items")
      .leftJoinAndSelect("order.assignedOperator", "assignedOperator")
      .leftJoinAndSelect("order.assignedDeliveryMan", "assignedDeliveryMan")
      .leftJoinAndSelect("order.deliveryAddress", "deliveryAddress")
      .leftJoinAndSelect("client.user", "user")
      .where("user.id = :id", { id: user.id })
      .orderBy("order.createdAt", "DESC")

    return qb // PaginationInterceptor will apply `skip`/`take`
  }

  async assignOperator(orderId: string, operator: { id: string }) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: [
        "assignedOperator",
        "assignedDeliveryMan",
        "client",
        "client.user",
        "deliveryAddress",
      ],
    })
    if (!order)
      throw new TranslatableException("errors.order.not_found", null, 404)

    if (order.assignedOperator) {
      throw new TranslatableException(
        "errors.order.already_taken_by_operator",
        null,
        400
      )
    }
    order.assignedOperator = operator as User
    // Ensure status moves to PENDING when operator takes the order
    order.status = OrderStatus.PENDING
    const updatedOrder = await this.orderRepository.save(order)

    // Broadcast assignment update via WebSocket
    try {
      await this.orderGateway.broadcastOrderAssignmentUpdate({
        orderId: updatedOrder.id,
        assignedOperator: operator.id,
        assignedDeliveryMan: updatedOrder.assignedDeliveryMan?.id,
        updatedBy: operator.id,
        updatedAt: new Date(),
      })
      // Also broadcast status update to reflect transition to PENDING
      await this.orderGateway.broadcastOrderStatusUpdate({
        orderId: updatedOrder.id,
        status: updatedOrder.status,
        updatedBy: operator.id,
        updatedAt: new Date(),
        message: `Status changed to ${updatedOrder.status} when operator took the order`,
      })
    } catch (error) {
      console.error("Failed to broadcast order assignment:", error)
    }

    return updatedOrder
  }

  async updateOrderStatusByAdmin(
    orderId: string,
    status: OrderStatus,
    user: { id: string; role: Role }
  ) {
    // Queue status updates per order ID to prevent concurrent updates
    const existingQueue = this.statusUpdateQueues.get(orderId)
    const requestKey = `${orderId}-${status}-${user.id}`
    const request = this.requestQueue.get(requestKey)
    if (request) return;
    this.requestQueue.set(requestKey, {
      orderId,
      status,
      user,
    })
    const updatePromise = existingQueue
      ? existingQueue.then(() =>
          this.executeStatusUpdate(orderId, status, user)
        )
      : this.executeStatusUpdate(orderId, status, user)

    this.statusUpdateQueues.set(orderId, updatePromise)
    
    try {
      return await updatePromise
    } finally {
      // Clean up queue after completion
      if (this.statusUpdateQueues.get(orderId) === updatePromise) {
        this.statusUpdateQueues.delete(orderId)
      }
      this.requestQueue.delete(requestKey)
    }
  }

  /**
   * Execute the actual status update (called serially per order ID)
   */
  private async executeStatusUpdate(
    orderId: string,
    status: OrderStatus,
    user: { id: string; role: Role }
  ): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: [
        "assignedDeliveryMan",
        "assignedOperator",
        "client",
        "client.user",
        "deliveryAddress",
      ],
    })

    if (!order) {
      throw new TranslatableException("errors.notFound")
    }

    const previousStatus = order.status

    // Map string status to OrderStatus enum
    order.status = status

    // Operatorlar uchun umumiy himoya: faqat o'ziga tayinlangan orderlarni o'zgartira oladi
    if (user.role === Role.OPERATOR) {
      // Agar order allaqachon boshqa operatorga tayinlangan bo'lsa
      if (order.assignedOperator && order.assignedOperator.id !== user.id) {
        throw new TranslatableException(
          "errors.order.already_taken_by_operator",
          null,
          400
        )
      }
    }
    if (
      user.role === Role.OPERATOR &&
      previousStatus === OrderStatus.DELIVERING
    ) {
      throw new TranslatableException(
        "errors.order.invalid_status_transition",
        null,
        400
      )
    }
    // Agar admin o'zgartirsa DELIVERED dan boshqa statusga
    // ⚠️ IMPORTANT: Skip refund if changing to RETURNED - return settlement will handle it
    if (
      previousStatus === OrderStatus.DELIVERED &&
      status !== OrderStatus.DELIVERED &&
      status !== OrderStatus.RETURNED
    ) {
      // Load order items with relations before refunding
      if (!order.items || order.items.length === 0) {
        const orderWithItems = await this.orderRepository.findOne({
          where: { id: order.id },
          relations: [
            "items",
            "items.referralLink",
            "items.referralLink.seller",
            "assignedOperator",
          ],
        })
        if (orderWithItems) {
          order.items = orderWithItems.items
          order.assignedOperator = orderWithItems.assignedOperator
        }
      }

      // Pulni qaytarish funksiyasini chaqiramiz
      await this.refundDeliveredOrder(order)

      // Flags are already set to false in refundDeliveredOrder, but ensure consistency
      order.returnSettlementApplied = false
      order.settlementApplied = false
    }

    // Agar status NEW bo'lsa, assignedlarni tozalaymiz
    if (status === OrderStatus.NEW) {
      order.assignedOperator = null as any
      order.assignedDeliveryMan = null as any
    }

    // Operator uchun ruxsat berilgan statuslar
    const operatorStatuses = [
      OrderStatus.NEW,
      OrderStatus.PENDING,
      OrderStatus.READY_FOR_DELIVERY,
      OrderStatus.CALLBACK,
      OrderStatus.REJECTED,
    ]

    if (user.role === Role.OPERATOR && !operatorStatuses.includes(status)) {
      throw new TranslatableException(
        "errors.order.invalid_status_transition",
        null,
        403
      )
    }

    // Operator o'zi PENDING qilsa assignedOperator tayinlanadi
    // Faqat agar order hali tayinlanmagan bo'lsa
    if (
      previousStatus === OrderStatus.NEW &&
      status === OrderStatus.PENDING &&
      user.role === Role.OPERATOR &&
      !order.assignedOperator
    ) {
      const operator = await this.userRepository.findOne({
        where: { id: user.id },
        relations: ["operator"],
      })
      if (operator) {
        const { password, ...operatorWithoutPassword } = operator
        order.assignedOperator = operatorWithoutPassword as User
      }
    }

    if (status === OrderStatus.READY_FOR_DELIVERY) {
      order.createdAt = new Date()
    }

    const updatedOrder = await this.orderRepository.save(order)

    // Broadcast status update via WebSocket
    try {
      await this.orderGateway.broadcastOrderStatusUpdate({
        orderId: order.id,
        status: order.status,
        updatedBy: user.id,
        updatedAt: new Date(),
        message: `Status changed from ${previousStatus} to ${order.status}`,
      })
    } catch (error) {
      console.error("Failed to broadcast order status update:", error)
    }

    // Handle order status change event for seller notifications
    await this.handleOrderStatusChangeEvent(
      updatedOrder,
      status,
      previousStatus
    )

    const prevStatusNames = getMultilingualOrderStatus(previousStatus)
    const currentStatusNames = getMultilingualOrderStatus(status)
    const operatorAssignmentLogs: Promise<void>[] = []

    if (
      previousStatus === OrderStatus.NEW &&
      status === OrderStatus.PENDING &&
      user.role === Role.OPERATOR &&
      updatedOrder.assignedOperator
    ) {
      const operatorName = updatedOrder.assignedOperator.name
      const operatorNumber = (
        updatedOrder.assignedOperator as User & {
          operator?: Operator
        }
      )?.operator?.operatorNumber
      const operatorLabel = operatorName
        ? operatorName
        : operatorNumber
          ? `#${operatorNumber}`
          : "Operator"
      const orderNumber =
        updatedOrder.orderNumber?.toString() ?? updatedOrder.id

      operatorAssignmentLogs.push(
        this.recordSystemLog({
          orderId: updatedOrder.id,
          category: "operator_assignment",
          action: this.buildAction({
            uz: `Buyurtma #${orderNumber} ${operatorLabel} ga biriktirildi.`,
            ru: `Заказ №${orderNumber} закреплён за ${operatorLabel}.`,
            en: `Order #${orderNumber} assigned to ${operatorLabel}.`,
          }),
          message: `Buyurtma ${operatorLabel} operatoriga biriktirildi.`,
          diff: {
            assignment: {
              operatorId: updatedOrder.assignedOperator.id,
              operatorName: operatorLabel,
            },
          },
          byUserId: user.id,
        })
      )
    }
    const dbUser = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ["operator"],
    })
    await this.recordSystemLog({
      orderId: updatedOrder.id,
      category: "status_update",
      action: this.buildStatusChangeAction(previousStatus, status),
      message: `Holat ${prevStatusNames.uz} dan ${currentStatusNames.uz} ga ${user.role === Role.OPERATOR ? "operator" : "admin"}: ${dbUser?.role === Role.OPERATOR ? "#" + dbUser?.operator?.operatorNumber : ""} ${dbUser?.name} tomonidan o'zgartirildi.`,
      diff: {
        status: {
          previous: previousStatus,
          current: status,
        },
      },
      byUserId: user.id,
    })

    await Promise.all(operatorAssignmentLogs)

    return updatedOrder
  }

  // Pulni qaytarish logikasi
  private async refundDeliveredOrder(
    order: Order,
    entityManager?: any
  ): Promise<void> {
    // Check if settlement was actually applied before refunding
    if (!order.settlementApplied && !order.returnSettlementApplied) {
      console.debug("[OrderService] Refund skipped: settlement not applied", {
        orderId: order.id,
        settlementApplied: order.settlementApplied,
        returnSettlementApplied: order.returnSettlementApplied,
      })
      return
    }

    // Use provided entity manager or create new transaction
    const executeRefund = async (em: any) => {
      // Use pessimistic lock to prevent race conditions
      const lockedOrder = await em
        .createQueryBuilder(Order, "o")
        .setLock("pessimistic_write")
        .where("o.id = :id", { id: order.id })
        .getOne()

      if (!lockedOrder) {
        console.warn(
          "[OrderService] Refund skipped: order not found under lock",
          { orderId: order.id }
        )
        return
      }

      // Double-check settlement flags after lock
      if (
        !lockedOrder.settlementApplied &&
        !lockedOrder.returnSettlementApplied
      ) {
        console.debug(
          "[OrderService] Refund skipped: settlement not applied (checked after lock)",
          { orderId: lockedOrder.id }
        )
        return
      }

      // Load order items with relations if not already loaded
      let orderItems = Array.isArray(order.items) ? order.items : []
      const hasRelations = orderItems.some(
        (item) => item.referralLink?.seller?.id
      )

      if (!hasRelations || orderItems.length === 0) {
        orderItems = await em.find(OrderItem, {
          where: { order: { id: lockedOrder.id } },
          relations: ["referralLink", "referralLink.seller"],
        })
      }

      // Refund operator fee if applicable
      if (lockedOrder.assignedOperator?.id) {
        const operator = await em.findOne(Operator, {
          where: { user: { id: lockedOrder.assignedOperator.id } },
        })
        if (operator) {
          const { operatorFee } = await this.settingsService.getOperatorFee()
          const fee = Number(operatorFee || 0)
          if (fee > 0) {
            const balanceBefore = Number(operator.balance || 0)
            operator.balance = balanceBefore - fee
            await em.save(operator)
            console.debug("[OrderService] Operator fee refunded", {
              operatorId: operator.id,
              fee,
              balanceBefore,
              balanceAfter: operator.balance,
            })
          }
        }
      }

      // Aggregate seller refunds for referral-based items
      const referralItems = orderItems.filter(
        (i) => i?.referralLink?.seller?.id && i?.commissionAmount != null
      )

      if (referralItems.length === 0) {
        console.debug("[OrderService] No referral items to refund", {
          orderId: lockedOrder.id,
        })
        // Still update flags even if no items to refund
        lockedOrder.returnSettlementApplied = false
        lockedOrder.settlementApplied = false
        await em.save(lockedOrder)
        return
      }

      const sellerAdjustments = new Map<
        string,
        { coinsDelta: number; balanceDelta: number }
      >()

      for (const item of referralItems) {
        const sellerId = item.referralLink!.seller.id
        const commission = Number(item.commissionAmount || 0)
        const current = sellerAdjustments.get(sellerId) || {
          coinsDelta: 0,
          balanceDelta: 0,
        }
        current.coinsDelta -= 1
        current.balanceDelta -= commission
        sellerAdjustments.set(sellerId, current)
      }

      // Apply seller refunds
      for (const [sellerId, delta] of sellerAdjustments.entries()) {
        const seller = await em.findOne(Seller, {
          where: { id: sellerId },
        })
        if (!seller) {
          console.warn("[OrderService] Seller not found for refund", {
            sellerId,
            orderId: lockedOrder.id,
          })
          continue
        }

        const coinsBefore = Number(seller.coins || 0)
        const balanceBefore = Number(seller.balance || 0)

        seller.coins = coinsBefore + delta.coinsDelta
        seller.balance = balanceBefore + delta.balanceDelta

        await em.save(seller)

        console.debug("[OrderService] Seller refund applied", {
          sellerId,
          coinsDelta: delta.coinsDelta,
          balanceDelta: delta.balanceDelta,
          coinsBefore,
          coinsAfter: seller.coins,
          balanceBefore,
          balanceAfter: seller.balance,
        })
      }

      // Update settlement flags
      lockedOrder.returnSettlementApplied = false
      lockedOrder.settlementApplied = false
      await em.save(lockedOrder)

      console.debug("[OrderService] Refund completed and flags reset", {
        orderId: lockedOrder.id,
      })
    }

    // Use provided entity manager or create new transaction
    if (entityManager) {
      await executeRefund(entityManager)
    } else {
      await this.orderRepository.manager.transaction(executeRefund)
    }
  }

  async batchUpdateOrderStatuses(
    dto: BatchUpdateOrderStatusDto,
    user: { id: string; role: Role }
  ): Promise<{ orderIDs: string[]; status: OrderStatus }> {
    if (user.role !== Role.ADMIN) {
      throw new TranslatableException("errors.order.no_access", null, 403)
    }

    const validStatuses = Object.values(OrderStatus)
    if (!validStatuses.includes(dto.status)) {
      throw new TranslatableException(
        "errors.order.invalid_status_transition",
        null,
        400
      )
    }

    const batchStatusLogs: Array<{
      orderId: string
      previous: OrderStatus
      current: OrderStatus
    }> = []

    await this.orderRepository.manager.transaction(async (em) => {
      const orders = await em.find(Order, {
        where: dto.orderIDs.map((id) => ({ id })),
        relations: [
          "assignedOperator",
          "assignedDeliveryMan",
          "client",
          "client.user",
          "deliveryAddress",
          "items", // ✅ Load items
          "items.referralLink", // ✅ Load referral links
          "items.referralLink.seller", // ✅ Load sellers
        ],
      })

      if (orders.length !== dto.orderIDs.length) {
        throw new TranslatableException("errors.order.not_found", null, 404)
      }

      for (const order of orders) {
        const previousStatus = order.status
        const statusEnum = dto.status

        order.status = statusEnum

        // Handle refund when changing to NEW status
        if (statusEnum === OrderStatus.NEW) {
          order.assignedOperator = null as any
          order.assignedDeliveryMan = null as any

          // ✅ Check BEFORE resetting flags
          const needsRefund =
            order.settlementApplied || order.returnSettlementApplied

          // Reset flags
          order.returnSettlementApplied = false
          order.settlementApplied = false

          // ✅ Refund if settlement was applied (using same transaction)
          if (needsRefund) {
            await this.refundDeliveredOrder(order, em)
          }
        } else if (statusEnum === OrderStatus.READY_FOR_DELIVERY) {
          order.createdAt = new Date()
        }

        await em.save(order)

        // Reuse existing event flow for delivered/ready_to_ship
        await this.handleOrderStatusChangeEvent(
          order,
          statusEnum,
          previousStatus
        )

        batchStatusLogs.push({
          orderId: order.id,
          previous: previousStatus,
          current: statusEnum,
        })
      }
    })

    for (const log of batchStatusLogs) {
      const prevNames = getMultilingualOrderStatus(log.previous)
      const currNames = getMultilingualOrderStatus(log.current)
      await this.recordSystemLog({
        orderId: log.orderId,
        category: "status_update",
        action: this.buildStatusChangeAction(log.previous, log.current),
        message: `Holat ${prevNames.uz} dan ${currNames.uz} ga ommaviy tartibda o'zgartirildi.`,
        diff: {
          status: {
            previous: log.previous,
            current: log.current,
          },
          batch: true,
        },
        byUserId: user.id,
      })
    }

    try {
      // Broadcast aggregated event via gateway if available
      if (
        this.orderGateway &&
        typeof this.orderGateway.server?.emit === "function"
      ) {
        this.orderGateway.server.emit("orders.batchUpdated", {
          orderIDs: dto.orderIDs,
          status: dto.status,
        })
      }
    } catch {}

    return { orderIDs: dto.orderIDs, status: dto.status }
  }

  async updateOrderQuantity(
    id: string,
    itemId: string,
    dto: UpdateOrderQuantityDto,
    user: { id: string; role: Role }
  ) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ["items", "items.product"],
    })

    if (!order)
      throw new TranslatableException("errors.order.not_found", null, 404)

    const queryRunner = this.dataSource.createQueryRunner()
    await queryRunner.connect()
    await queryRunner.startTransaction()

    try {
      const item = order.items.find((i) => i.id === itemId)
      if (!item)
        throw new TranslatableException(
          "errors.order.item_not_found",
          null,
          404
        )

      const previousQuantity = item.quantity
      const previousTotalPrice = Number(order.totalPrice)
      const diff = dto.quantity - item.quantity

      // agar yangi quantity ko‘proq bo‘lsa — zaxiradan kamaytiramiz
      if (diff > 0) {
        if (item.product.quantity < diff)
          throw new TranslatableException(
            "errors.order.not_enough_stock",
            null,
            400
          )
        item.product.quantity -= diff
      } else if (diff < 0) {
        // agar kamaygan bo‘lsa — zaxiraga qaytaramiz
        item.product.quantity += Math.abs(diff)
      }

      item.quantity = dto.quantity

      // totalPrice qayta hisoblash
      order.totalPrice =
        order.items.reduce((sum, i) => sum + i.price * i.quantity, 0) +
        Number(order.deliveryPrice)

      await queryRunner.manager.save(item.product)
      await queryRunner.manager.save(order)

      await queryRunner.commitTransaction()

      await this.recordSystemLog({
        orderId: order.id,
        category: "quantity_update",
        action: this.buildAction({
          uz: `Mahsulot (#${item.product.productNumber}) miqdori ${previousQuantity} dan ${dto.quantity} ga o'zgartirildi.`,
          ru: `Количество товара (#${item.product.productNumber}) изменено с ${previousQuantity} на ${dto.quantity}.`,
          en: `Item (#${item.product.productNumber}) quantity changed from ${previousQuantity} to ${dto.quantity}.`,
        }),
        message: `Mahsulot #${item.product.productNumber} miqdori ${previousQuantity} dan ${dto.quantity} ga yangilandi.`,
        diff: {
          itemId,
          productId: item.product.productNumber,
          quantity: {
            previous: previousQuantity,
            current: dto.quantity,
          },
          totalPrice: {
            previous: previousTotalPrice,
            current: Number(order.totalPrice),
          },
        },
        byUserId: user.id,
      })

      return order
    } catch (err) {
      await queryRunner.rollbackTransaction()
      throw err
    } finally {
      await queryRunner.release()
    }
  }

  async updateOrderDistrict(
    orderId: string,
    regionId: number,
    districtId: number,
    lang: string = "uz"
  ) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ["deliveryAddress", "client"],
    })
    if (!order)
      throw new TranslatableException("errors.order.not_found", null, 404)

    if (!order.client)
      throw new TranslatableException("errors.client.not_found", null, 404)

    const previousRegionId = order.deliveryAddress?.regionId ?? null
    const previousDistrictId = order.deliveryAddress?.districtId ?? null
    const previousDeliveryPrice = Number(order.deliveryPrice || 0)

    const region = findRegionById(regionId)
    if (!region)
      throw new TranslatableException("errors.region.not_found", null, 404)

    const district = region.districts?.find((d) => d.id === districtId)
    if (!district)
      throw new TranslatableException("errors.district.not_found", null, 404)

    // Store old delivery price for recalculation
    const oldDeliveryPrice = order.deliveryPrice || 0

    // Create delivery address if it doesn't exist
    if (!order.deliveryAddress) {
      order.deliveryAddress = this.addressRepo.create({
        client: order.client,
        city: region.name[lang] ?? region.name.uz,
        district: district.name[lang] ?? district.name.uz,
        districtId: String(districtId),
        regionId: String(regionId),
        isPrimary: false,
        isActive: true,
      })
    } else {
      // Update existing address
      order.deliveryAddress.district = district.name[lang] ?? district.name.uz
      order.deliveryAddress.districtId = String(districtId)
      order.deliveryAddress.regionId = String(regionId)
      order.deliveryAddress.city = region.name[lang] ?? region.name.uz
    }

    // Recalculate delivery price based on new region
    const newDeliveryPrice = await this.getDeliveryPriceByRegionId(regionId)

    // Recalculate totalPrice: subtract old delivery price and add new one
    const subtotalWithoutDelivery = order.totalPrice - oldDeliveryPrice
    order.deliveryPrice = newDeliveryPrice
    order.totalPrice = subtotalWithoutDelivery + newDeliveryPrice

    const savedAddress = await this.addressRepo.save(order.deliveryAddress)
    order.deliveryAddress = savedAddress
    const updatedOrder = await this.orderRepository.save(order)

    const regionNames = region.name
    const districtNames = district.name

    await this.recordSystemLog({
      orderId: updatedOrder.id,
      category: "region_update",
      action: this.buildAction({
        uz: `Yetkazib berish hududi ${regionNames.uz} / ${districtNames.uz} sifatida o'zgartirildi.`,
        ru: `Регион доставки обновлён на ${regionNames.ru} / ${districtNames.ru}.`,
        en: `Delivery region changed to ${regionNames.en} / ${districtNames.en}.`,
      }),
      message: `Yetkazib berish hududi ${regionNames.uz} / ${districtNames.uz} deb yangilandi.`,
      diff: {
        regionId: {
          previous: previousRegionId,
          current: String(regionId),
        },
        districtId: {
          previous: previousDistrictId,
          current: String(districtId),
        },
        deliveryPrice: {
          previous: previousDeliveryPrice,
          current: Number(newDeliveryPrice),
        },
      },
      byUserId: order.client?.user?.id,
    })

    return updatedOrder
  }

  async rejectOrderByClientCallBack(options: {
    orderId: string
    clientUserId?: string
  }): Promise<Order> {
    const { orderId, clientUserId } = options
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: [
        "assignedOperator",
        "assignedDeliveryMan",
        "client",
        "client.user",
        "deliveryAddress",
      ],
    })
    if (!order)
      throw new TranslatableException("errors.order.not_found", null, 404)

    // Ensure the requester is the owner client when provided
    if (
      clientUserId &&
      (!order.client?.user?.id || order.client.user.id !== clientUserId)
    ) {
      throw new TranslatableException("errors.order.not_owner", null, 403)
    }

    const previousStatus = order.status
    order.status = OrderStatus.CALLBACK
    // clear operator assignment
    order.assignedOperator = null as any

    const saved = await this.orderRepository.save(order)

    // Broadcast status update via WebSocket
    try {
      await this.orderGateway.broadcastOrderStatusUpdate({
        orderId: saved.id,
        status: saved.status,
        updatedBy: order.client?.user?.id || "client",
        updatedAt: new Date(),
        message: `Status changed from ${previousStatus} to ${saved.status} by client callback`,
      })
      await this.orderGateway.broadcastOrderAssignmentUpdate({
        orderId: saved.id,
        assignedOperator: undefined,
        assignedDeliveryMan: saved.assignedDeliveryMan?.id,
        updatedBy: order.client?.user?.id || "client",
        updatedAt: new Date(),
      })
    } catch (error) {
      console.error("Failed to broadcast callback rejection:", error)
    }

    return saved
  }

  async createReferralOrder(data: ReferralOrderDto, lang: string = "uz") {
    // 1️⃣ Validate API key and get client

    const seller = await this.userRepository.findOne({
      where: {
        seller: {
          apiKey: data.api_key,
        },
      },
      relations: ["seller"],
    })

    if (!seller) {
      throw new TranslatableException(
        "errors.seller.invalid_api_key",
        null,
        400
      )
    }

    // 2️⃣ Get referral link by code
    const referralLink = await this.referralRepo.findOne({
      where: { code: data.stream_id.toString() },
      relations: ["product", "seller", "seller.user"],
    })

    if (!referralLink) {
      throw new TranslatableException(
        "errors.referral.not_found",
        { code: data.stream_id },
        400
      )
    }

    // 4️⃣ Check if product exists and has stock
    const product = referralLink.product
    if (!product) {
      throw new TranslatableException(
        "errors.product.not_found_for_referral",
        null,
        400
      )
    }

    if (product.quantity < 1) {
      throw new TranslatableException("errors.product.out_of_stock", null, 400)
    }

    const validatedPhone = this.validatePhoneNumber(data.customer_phone)
    if (!validatedPhone) {
      throw new TranslatableException("errors.phone.invalid", null, 400)
    }
    // 5️⃣ Find or create user
    let user = await this.userRepository.findOne({
      where: { phone: validatedPhone },
      relations: {
        client: {
          addresses: true,
        },
      },
    })

    if (!user) {
      // Create new user
      user = this.userRepository.create({
        name: data.client_full_name,
        phone: validatedPhone,
        role: Role.CLIENT,
        status: UserStatus.GUEST,
        client: this.clientRepo.create({ addresses: [] }),
      })

      await this.userRepository.save(user)
    }

    if (!user.client) {
      user.client = this.clientRepo.create({
        addresses: [],
      })
      await this.userRepository.save(user)
    }

    // 6️⃣ Calculate pricing
    const price = Number(product.price)
    const quantity = 1 // Default quantity for referral orders
    const subtotal = Number(price) * Number(quantity)

    // Get delivery address and calculate delivery price based on region
    const deliveryPrice = await this.getDeliveryPriceByRegionId()
    const finalSubtotal = Number(subtotal) + Number(deliveryPrice)
    const commissionAmount = Number(product.commissionAmount) || 0
    // 7️⃣ Create order item
    const orderItem: OrderItem = plainToInstance(OrderItem, {
      product,
      quantity,
      price,
      promotion: product.promotion,
      subtotal,
      referralLink,
      commissionAmount,
    })
    // 8️⃣ Create order
    const order = this.orderRepository.create({
      client: user.client,
      items: [orderItem],
      totalPrice: finalSubtotal,
      deliveryPrice: deliveryPrice,
    })

    const savedOrder = await this.orderRepository.save(order)

    if (referralLink?.seller) {
      try {
        await this.orderRequestService.createOrderRequest(
          savedOrder,
          referralLink.seller
        )
      } catch (error) {}
    } else {
      console.warn(
        "⚠️ No seller found on referral link, skipping OrderRequest creation"
      )
    }

    // 9️⃣ Update product stock
    product.quantity -= quantity
    await this.productRepo.save(product)

    // 🔟 Update referral link click count
    // Increment clickCount (backward compatibility)
    referralLink.clickCount += 1
    await this.referralRepo.save(referralLink)

    // Log click to tracking table (for period-based statistics)
    const click = this.referralLinkClickRepo.create({
      referralLinkId: referralLink.id,
      referralLink: referralLink,
    })
    await this.referralLinkClickRepo.save(click)

    // 1️⃣2️⃣ Broadcast new order via WebSocket
    try {
      await Promise.all([
        this.orderGateway.broadcastNewOrder(savedOrder.id),
        this.recordSystemLog({
          orderId: savedOrder.id,
          category: "order_created",
          action: this.buildAction({
            uz: `Referral orqali buyurtma yaratildi: ${savedOrder.items?.length} ta mahsulot, umumiy summa ${savedOrder.totalPrice} so'm (yetkazish ${savedOrder.deliveryPrice} so'm).`,
            ru: `Создан реферальный заказ: ${savedOrder.items?.length} товар(ов), общая сумма ${savedOrder.totalPrice} сум (доставка ${savedOrder.deliveryPrice} сум).`,
            en: `Referral order created: ${savedOrder.items?.length} items, total ${savedOrder.totalPrice} UZS (delivery ${savedOrder.deliveryPrice} UZS).`,
          }),
          message: `Referral order created: ${savedOrder.items?.length} items, total ${savedOrder.totalPrice} UZS (delivery ${savedOrder.deliveryPrice} UZS).`,
          diff: {
            totals: {
              totalPrice: savedOrder.totalPrice,
              deliveryPrice: savedOrder.deliveryPrice,
            },
            itemsCount: savedOrder.items?.length,
          },
        }),
      ])
    } catch (error) {
      console.error("Failed to broadcast new referral order:", error)
    }

    // 1️⃣3️⃣ Competition points handled when this order reaches DELIVERED

    return {
      ok: true,
      id: savedOrder.id,
    }
  }

  validatePhoneNumber(phone: string): string | null {
    if (phone.length < 8) return null
    if (!phone.startsWith("+")) {
      phone = `+998${phone}`
    }
    if (phone.includes("(") && phone.includes(")")) {
      phone = phone.replaceAll("(", "").replaceAll(")", "")
    }
    if (phone.includes(" ")) {
      phone = phone.replaceAll(" ", "")
    }
    if (phone.includes("-")) {
      phone = phone.replaceAll("-", "")
    }

    return phone
  }

  async updateComment(
    orderId: string,
    comment: string,
    jwtUser: { id: string; role: Role }
  ): Promise<OrderDetailResponseDto> {
    // Verify user role
    if (![Role.ADMIN, Role.OPERATOR].includes(jwtUser.role)) {
      throw new ForbiddenException(
        "Only admins and operators can update order comments"
      )
    }

    // Validate UUID format
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(orderId)) {
      console.error("Invalid order ID format:", orderId, comment)

      throw new TranslatableException(
        "errors.order.invalid_id_format",
        { orderId },
        400
      )
    }
    const [user, order] = await Promise.all([
      this.userRepository.findOne({ where: { id: jwtUser.id } }),
      this.orderRepository.findOne({
        where: { id: orderId },
        relations: ["assignedOperator", "client", "client.user"],
      }),
    ])
    if (!user) {
      throw new TranslatableException("errors.user.not_found", null, 404)
    }
    if (!order) {
      throw new TranslatableException("errors.order.not_found", null, 404)
    }

    order.comment = comment
    await this.orderRepository.save(order)

    await this.recordUserLog({
      orderId: order.id,
      category: "comment_update",
      action: this.buildAction({
        uz: comment,
        ru: comment,
        en: comment,
      }),
      message: `${user.name} izoh qoldirdi`,
      byUserId: user.id,
    })

    // Broadcast update via WebSocket
    // try {
    //   await this.orderGateway.broadcastOrderAssignmentUpdate({
    //     orderId: order.id,
    //     assignedOperator: order.assignedOperator?.id,
    //     assignedDeliveryMan: order.assignedDeliveryMan?.id,
    //     updatedBy: user.id,
    //     updatedAt: new Date(),
    //   })
    // } catch (error) {
    //   console.error("Failed to broadcast comment update:", error)
    // }

    // Transform to OrderDetailResponseDto
    const orderDetail = await this.getOrderDetailById(orderId, user)
    return orderDetail
  }
}
