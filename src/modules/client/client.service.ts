import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common"
import { LoggerService } from "@common/logger/logger.service"
import { TranslatableException } from "@/utils/exception"
import { InjectRepository } from "@nestjs/typeorm"
import { Client } from "./entities/client.entity"
import { Repository } from "typeorm"
import { UpdateAddressDto } from "@modules/address/dto/update-address.dto"
import { Address } from "@modules/address/entities/address.entity"
import { SaveAddressDto } from "@modules/address/dto/save-address.dto"
import { AddressService } from "@modules/address/address.service"
import { Lang } from "@modules/address/region.constants"
import { PaginationDto } from "./dto/pagination.dto"
import {
  AdminClientsListDto,
  AdminClientsListResponseDto,
  AdminClientItemDto,
} from "./dto/admin-clients-list.dto"
import { Role } from "src/types/Role"
import { OrderStatus } from "@/types/order-status.enum"
import { Order } from "@modules/order/entities/order.entity"

@Injectable()
export class ClientService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    private readonly addressService: AddressService,
    private readonly logger: LoggerService
  ) {}

  getClientOrders(user: { id: string }, lang: string) {
    return (
      this.clientRepo
        .createQueryBuilder("client")
        // join user relation
        .leftJoin("client.user", "user")
        // join orders and their items
        .leftJoinAndSelect("client.orders", "order")
        .leftJoinAndSelect("order.items", "orderItem")
        // join product and its translations
        .leftJoinAndSelect("orderItem.product", "product")
        .leftJoinAndSelect(
          "product.translations",
          "translation",
          "translation.lang = :lang",
          { lang }
        )
        // filter by user.id
        .where("user.id = :id", { id: user.id })
        .getOne()
    )
  }

  async createAddress(
    user: { id: string },
    dto: SaveAddressDto
  ): Promise<Address> {
    // 1️⃣ Load the client with existing addresses
    const client = await this.clientRepo.findOne({
      where: { user: { id: user.id } },
      relations: { addresses: true },
    })

    if (!client)
      throw new TranslatableException("errors.client.not_found", null, 404)
    if (client.addresses.length > 0)
      throw new TranslatableException(
        "errors.client.already_has_address",
        null,
        400
      )
    // // 2️⃣ Create new address instance
    // const newAddress = this.clientRepo.manager.create(Address, {
    //   ...dto,
    //   client, // associate address to this client
    // })

    // // 3️⃣ Push to client's addresses array (cascade insert will handle save)
    // client.addresses.push(newAddress)

    // // 4️⃣ Save client (cascades the new address)
    // await this.clientRepo.save(client)
    const newAddress = await this.addressService.save(client.id, dto)
    return newAddress
  }

  async getClientAddresses(user: { id: string }) {
    const client = await this.clientRepo.findOne({
      where: { user: { id: user.id } },
      relations: {
        addresses: true,
        user: true,
      },
    })
    if (client && client.user) {
      // Remove password field if present
      const { password, ...userWithoutPassword } = client.user
      return {
        ...client,
        user: userWithoutPassword,
      }
    }
    return client
  }

  async updateAddress(
    user: { id: string },
    addressId: string,
    dto: UpdateAddressDto,
    lang: Lang
  ) {
    // Load client with addresses
    const client = await this.clientRepo.findOne({
      where: { user },
      relations: { addresses: true },
    })

    if (!client)
      throw new TranslatableException("errors.client.not_found", null, 404)

    return this.addressService.update(addressId, client.id, dto, lang)
  }
  async deleteAddress(user: { id: string }, addressId: string) {
    // Load client with addresses
    const client = await this.clientRepo.findOne({
      where: { user },
      relations: { addresses: true },
    })

    if (!client)
      throw new TranslatableException("errors.client.not_found", null, 404)
    return this.addressService.delete(addressId, client.id)
  }
  getClientAddressById(user: { id: string }, id: string) {
    return this.clientRepo.findOne({
      where: { user: { id: user.id }, addresses: { id } },
      relations: {
        addresses: true,
        user: true,
        cart: false,
      },
    })
  }

  async getClientDetails(
    clientId: string,
    lang: string,
    pagination?: PaginationDto,
    user?: { id: string; role: Role }
  ) {
    const client = await this.clientRepo.findOne({
      where: { id: clientId },
      relations: {
        user: true,
        addresses: true,
      },
    })

    if (!client) {
      throw new NotFoundException("Client not found")
    }

    // Get pagination parameters
    const page = Number(pagination?.page) || 1
    const limit = Number(pagination?.limit) || 10
    const skip = (page - 1) * limit

    // ✅ FIXED: Query from Order side directly with database-level pagination
    // This is much more efficient than loading all orders and paginating in memory

    // Build query for orders count
    let totalOrdersQuery = this.orderRepo
      .createQueryBuilder("order")
      .where("order.clientId = :clientId", { clientId })

    // If operator, only count orders assigned to this operator
    if (user?.role === Role.OPERATOR) {
      totalOrdersQuery = totalOrdersQuery
        .innerJoin("order.assignedOperator", "assignedOperator")
        .andWhere("assignedOperator.id = :operatorId", {
          operatorId: user.id,
        })
        .andWhere("order.status != :archivedStatus", {
          archivedStatus: OrderStatus.ARCHIVED,
        })
    }

    const totalOrders = await totalOrdersQuery.getCount()

    // Build query for orders with proper pagination at database level
    let ordersQuery = this.orderRepo
      .createQueryBuilder("order")
      .leftJoinAndSelect("order.items", "orderItem")
      .leftJoinAndSelect("orderItem.product", "product")
      .leftJoinAndSelect(
        "product.translations",
        "translation",
        "translation.lang = :lang",
        { lang }
      )
      .where("order.clientId = :clientId", { clientId })

    // If operator, only get orders assigned to this operator
    if (user?.role === Role.OPERATOR) {
      ordersQuery = ordersQuery
        .innerJoin("order.assignedOperator", "assignedOperator")
        .andWhere("assignedOperator.id = :operatorId", {
          operatorId: user.id,
        })
        .andWhere("order.status != :archivedStatus", {
          archivedStatus: OrderStatus.ARCHIVED,
        })
    }

    // ✅ Apply pagination at database level (not in memory)
    const orders = await ordersQuery
      .orderBy("order.createdAt", "DESC")
      .skip(skip)
      .take(limit)
      .getMany()

    // No need for in-memory pagination anymore
    const paginatedOrders = orders

    // Format orders with proper structure
    const formattedOrders =
      paginatedOrders?.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalPrice: order.totalPrice,
        deliveryPrice: order.deliveryPrice,
        discountAmount: order.discountAmount,
        finalPrice: order.finalPrice,
        paymentMethod: order.paymentMethod,
        isPaid: order.isPaid,
        notes: order.notes,
        deliveryTime: order.deliveryTime,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        items:
          order.items?.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price,
            product: {
              id: item.product?.id,
              name:
                item.product?.translations?.find((t) => t.lang === lang)
                  ?.title || "Product",
            },
          })) || [],
      })) || []

    // Calculate pagination info
    const totalPages = Math.ceil(totalOrders / limit)
    const hasNext = page < totalPages
    const hasPrev = page > 1

    return {
      id: client.id,
      name: client.user?.name || "",
      phone: client.user?.phone || "",
      telegramUsername: client.user?.telegramId
        ? `@${client.user?.telegramId}`
        : null,
      isActive: client.isActive,
      totalOrders: client.totalOrders,
      isVip: client.isVip,
      orders: formattedOrders,
      pagination: {
        page,
        limit,
        total: totalOrders,
        totalPages,
        hasNext,
        hasPrev,
      },
      createdAt: client.createdAt,
      updatedAt: client.updatedAt,
    }
  }

  async getAdminClientsList(
    dto: AdminClientsListDto,
    user: { id: string; role: Role }
  ): Promise<AdminClientsListResponseDto> {
    const page = Number(dto.page) || 1
    const limit = Number(dto.limit) || 10
    const skip = (page - 1) * limit
    const search = dto.search?.trim()
    const isActive = dto.isActive
    // Build query for clients with their order totals
    let query = this.clientRepo
      .createQueryBuilder("client")
      .leftJoin("client.user", "user")
      .leftJoin("client.orders", "order")
      .select([
        "client.id",
        "client.createdAt",
        "user.id",
        "user.name",
        "user.phone",
        "user.telegramId",
        "user.isActive",
        "COUNT(DISTINCT order.id) as totalOrders",
        "COALESCE(SUM(order.totalPrice), 0) as totalPurchasesAmount",
      ])
      .groupBy("client.id, user.id, client.createdAt")

    // Only include delivered orders in aggregates
    // query = query.andWhere("order.status = :deliveredStatus", {
    //   deliveredStatus: OrderStatus.DELIVERED,
    // })

    // Apply isActive filter if specified
    if (isActive !== undefined) {
      query = query.where("user.isActive = :isActive", { isActive })
    }

    // If current user is OPERATOR, restrict to clients with orders assigned to this operator
    if (user.role === Role.OPERATOR) {
      query = query
        .innerJoin("order.assignedOperator", "assignedOperator")
        .andWhere("assignedOperator.id = :operatorId", { operatorId: user.id })
        .andWhere("order.status != :archivedStatus", {
          archivedStatus: OrderStatus.ARCHIVED,
        })
    }

    // Add search functionality
    if (search) {
      query = query.andWhere(
        "(LOWER(user.name) LIKE LOWER(:search) OR user.phone LIKE :search OR (user.telegramId IS NOT NULL AND LOWER(user.telegramId) LIKE LOWER(:search)))",
        { search: `%${search}%` }
      )
    }

    // Get total count for pagination
    let totalQuery = this.clientRepo
      .createQueryBuilder("client")
      .leftJoin("client.user", "user")

    // Apply isActive filter to count query as well
    if (isActive !== undefined) {
      totalQuery = totalQuery.andWhere("user.isActive = :isActive", {
        isActive,
      })
    }

    if (user.role === Role.OPERATOR) {
      totalQuery = totalQuery
        .innerJoin("client.orders", "order")
        .innerJoin("order.assignedOperator", "assignedOperator")
        .andWhere("assignedOperator.id = :operatorId", { operatorId: user.id })
        .andWhere("order.status != :archivedStatus", {
          archivedStatus: OrderStatus.ARCHIVED,
        })
    }

    if (search) {
      totalQuery = totalQuery.andWhere(
        "(LOWER(user.name) LIKE LOWER(:search) OR user.phone LIKE :search OR (user.telegramId IS NOT NULL AND LOWER(user.telegramId) LIKE LOWER(:search)))",
        { search: `%${search}%` }
      )
    }

    const total = await totalQuery.getCount()

    // Apply pagination and ordering
    const clients = await query
      .orderBy("totalPurchasesAmount", "DESC")
      .addOrderBy("client.createdAt", "DESC")
      .offset(skip)
      .limit(limit)
      .getRawMany()
    this.logger.debug("Admin clients list fetched", { count: clients.length })

    // Format the response
    const formattedClients: AdminClientItemDto[] = clients.map((client) => {
      // Handle totalPurchasesAmount - it could be a string or number from the database
      const totalPurchasesAmount = client.totalpurchasesamount
      const totalPurchases =
        typeof totalPurchasesAmount === "string"
          ? parseFloat(totalPurchasesAmount.split(".")[0]) || 0
          : Number(totalPurchasesAmount) || 0

      return {
        id: client.client_id,
        user: {
          id: client.user_id,
          isActive: client.user_isActive,
        },
        name: client.user_name || "",
        phone: client.user_phone || "",
        telegramUsername: client.user_telegramId
          ? `@${client.user_telegramId}`
          : null,
        totalPurchases,
        totalOrders: parseInt(client.totalorders) || 0,
        createdAt: client.client_createdAt,
      }
    })

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit)
    const hasNext = page < totalPages
    const hasPrev = page > 1

    return {
      clients: formattedClients,
      page,
      limit,
      total,
      totalPages,
      hasNext,
      hasPrev,
    }
  }
}
