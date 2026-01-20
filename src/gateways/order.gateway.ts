import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from "@nestjs/websockets"
import { Server, Socket } from "socket.io"
import { Injectable, Logger, Inject, forwardRef } from "@nestjs/common"
import { JwtService } from "@nestjs/jwt"
import { OrderService } from "@modules/order/order.service"
import { UserService } from "@modules/user/user.service"
import { Role } from "@/types/Role"
import { OrderStatus } from "@/types/order-status.enum"
import { PaginationUpdateDto } from "@modules/order/gateways/dto/pagination-update.dto"
import { BatchUpdateOrderStatusDto } from "@modules/order/dto/batch-update-status.dto"
import { TranslatableException } from "@/utils/exception"

interface PaginationState {
  page: number
  limit: number
  status?: string
  search?: string
  startDate?: string
  endDate?: string
  lastPage?: number
  searchField?: "orderNumber" | "id"
  lastUpdated: Date
  regionId?: number
}

interface AuthenticatedSocket extends Socket {
  userId?: string
  userRole?: Role
  userPhone?: string
  paginationState?: PaginationState
}

interface OrderStatusUpdate {
  orderId: string
  status: OrderStatus
  updatedBy: string
  updatedAt: Date
  message?: string
}

interface OrderAssignmentUpdate {
  orderId: string
  assignedOperator?: string
  assignedDeliveryMan?: string
  updatedBy: string
  updatedAt: Date
}

@Injectable()
@WebSocketGateway({
  cors: {
    origin:
      process.env.NODE_ENV === "production"
        ? process.env.ALLOWED_ORIGINS?.split(",") || false
        : true,
    credentials: true,
  },
  namespace: "/orders",
})
export class OrderGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server

  private readonly logger = new Logger(OrderGateway.name)
  private connectedUsers = new Map<string, AuthenticatedSocket>()

  constructor(
    private readonly jwtService: JwtService,
    @Inject(forwardRef(() => OrderService))
    private readonly orderService: OrderService,
    private readonly userService: UserService
  ) {}

  /**
   * Get default pagination state for new connections
   */
  private getDefaultPaginationState(): PaginationState {
    return {
      page: 1,
      limit: 10,
      lastUpdated: new Date(),
    }
  }

  /**
   * Clamp page values to a safe positive integer
   */
  private sanitizePage(page?: number): number {
    if (typeof page !== "number" || !Number.isFinite(page)) {
      return this.getDefaultPaginationState().page
    }
    return Math.max(1, Math.floor(page))
  }

  /**
   * Clamp limit values. We intentionally ignore -1 (unlimited) to keep backend pagination
   */
  private sanitizeLimit(limit?: number): number {
    const defaultLimit = this.getDefaultPaginationState().limit
    if (typeof limit !== "number" || !Number.isFinite(limit)) {
      return defaultLimit
    }
    if (limit === -1) {
      return defaultLimit
    }
    const maxLimit = 10000
    return Math.max(1, Math.min(Math.floor(limit), maxLimit))
  }

  /**
   * Normalize date strings into ISO strings, returning undefined if invalid/empty
   */
  private normalizeDateInput(value?: string): string | undefined {
    if (typeof value !== "string") {
      return undefined
    }
    const trimmed = value.trim()
    if (!trimmed) {
      return undefined
    }
    const parsed = new Date(trimmed)
    if (Number.isNaN(parsed.getTime())) {
      return undefined
    }
    return parsed.toISOString()
  }

  /**
   * Normalize pagination payload before saving it in the socket state
   */
  private buildPaginationUpdates(
    client: AuthenticatedSocket,
    data: PaginationUpdateDto
  ): Partial<PaginationState> {
    const updates: Partial<PaginationState> = {}

    if (typeof data.page === "number") {
      updates.page = this.sanitizePage(data.page)
    }

    if (typeof data.limit === "number") {
      updates.limit = this.sanitizeLimit(data.limit)
    }

    if (data.status !== undefined) {
      updates.status = data.status || undefined
    }

    if (data.search !== undefined) {
      const trimmed = data.search?.trim() || ""
      updates.search = trimmed.length > 0 ? trimmed : undefined
    }

    if (data.searchField !== undefined) {
      updates.searchField = data.searchField
    }

    if (data.regionId !== undefined) {
      updates.regionId =
        typeof data.regionId === "number" && Number.isFinite(data.regionId)
          ? data.regionId
          : undefined
    }

    if (data.startDate !== undefined) {
      updates.startDate = this.normalizeDateInput(data.startDate)
    }

    if (data.endDate !== undefined) {
      updates.endDate = this.normalizeDateInput(data.endDate)
    }

    return updates
  }

  private sanitizeBatchUpdatePayload(
    payload: Partial<BatchUpdateOrderStatusDto>
  ): BatchUpdateOrderStatusDto | null {
    if (!payload) {
      return null
    }

    const rawIds = Array.isArray(payload.orderIDs) ? payload.orderIDs : []
    const normalizedIds = rawIds
      .filter((id): id is string => typeof id === "string")
      .map((id) => id.trim())
      .filter((id) => id.length > 0)
    const uniqueIds = Array.from(new Set(normalizedIds))
    if (!uniqueIds.length) {
      return null
    }

    const statusValue =
      typeof payload.status === "string" ? payload.status.trim() : ""
    if (!statusValue) {
      return null
    }
    const normalizedStatus = statusValue.toLowerCase()
    if (!(Object.values(OrderStatus) as string[]).includes(normalizedStatus)) {
      return null
    }

    return {
      orderIDs: uniqueIds,
      status: normalizedStatus as OrderStatus,
    }
  }

  /**
   * Update pagination state for a socket
   */
  private updatePaginationState(
    client: AuthenticatedSocket,
    updates: Partial<PaginationState>
  ): void {
    const currentState =
      client.paginationState || this.getDefaultPaginationState()
    const nextState: PaginationState = {
      ...currentState,
      ...updates,
      lastUpdated: new Date(),
    }

    if (nextState.startDate && nextState.endDate) {
      if (nextState.startDate > nextState.endDate) {
        if (updates.startDate && !updates.endDate) {
          nextState.endDate = nextState.startDate
        } else if (!updates.startDate && updates.endDate) {
          nextState.startDate = nextState.endDate
        } else {
          nextState.endDate = nextState.startDate
        }
      }
    }

    client.paginationState = nextState
  }

  /**
   * Get pagination state for a socket, with fallback to defaults
   */
  private getPaginationState(client: AuthenticatedSocket): PaginationState {
    return client.paginationState || this.getDefaultPaginationState()
  }

  /**
   * Validate and adjust pagination state to handle edge cases
   */
  private validatePaginationState(
    state: PaginationState,
    totalItems: number
  ): PaginationState {
    const totalPages = Math.ceil(totalItems / state.limit)
    const lastPage = Math.max(1, totalPages)
    const adjustedPage = Math.min(Math.max(1, state.page), lastPage)

    return {
      ...state,
      page: adjustedPage,
      lastPage,
    }
  }

  /**
   * Get all user IDs that should receive order updates
   */
  private getAffectedUserIds(order: any): string[] {
    const affectedUserIds = new Set<string>()

    // Add admin and operator users
    Array.from(this.connectedUsers.entries())
      .filter(([, socket]) =>
        [Role.ADMIN, Role.OPERATOR].includes(socket.userRole || Role.CLIENT)
      )
      .forEach(([userId]) => affectedUserIds.add(userId))

    // Add delivery man if assigned
    if (order?.assignedDeliveryMan?.id) {
      affectedUserIds.add(order.assignedDeliveryMan.id)
    }

    // Add client if exists
    if (order?.client?.user?.id) {
      affectedUserIds.add(order.client.user.id)
    }

    // TODO: Add seller logic based on referrals

    return Array.from(affectedUserIds)
  }

  afterInit(server: Server) {
    this.logger.log("Order WebSocket Gateway initialized")
  }

  @SubscribeMessage("get_orders")
  async handleGetOrders(
    @MessageBody() data: PaginationUpdateDto,
    @ConnectedSocket() client: AuthenticatedSocket
  ) {
    if (!client.userId) {
      client.emit("error", { message: "Not authenticated" })
      return
    }

    try {
      const paginationUpdates = this.buildPaginationUpdates(client, data)
      if (Object.keys(paginationUpdates).length > 0) {
        this.updatePaginationState(client, paginationUpdates)
      }

      await this.getPaginatedOrdersForSocket(client)
    } catch (error) {
      this.logger.error("get_orders error:", error)
      client.emit("error", { message: "Failed to load orders" })
    }
  }

  /**
   * Get paginated orders for a specific socket using its stored pagination state
   */
  private async getPaginatedOrdersForSocket(client: AuthenticatedSocket) {
    const paginationState = this.getPaginationState(client)
    let { page, limit, status, search, regionId, startDate, endDate } =
      paginationState

    const normalizedPage = this.sanitizePage(page)
    const normalizedLimit = this.sanitizeLimit(limit)

    if (normalizedPage !== page || normalizedLimit !== limit) {
      this.updatePaginationState(client, {
        page: normalizedPage,
        limit: normalizedLimit,
      })
      page = normalizedPage
      limit = normalizedLimit
    }

    const stateForValidation: PaginationState = {
      ...paginationState,
      page,
      limit,
    }

    try {
      if (
        [Role.ADMIN, Role.OPERATOR].includes(client.userRole || Role.CLIENT)
      ) {
        const result = await this.orderService.getOrders({
          page,
          limit,
          status,
          sortBy: "createdAt",
          sortOrder: "desc",
          search,
          isOperator: client.userRole === Role.OPERATOR ? true : false,
          regionId,
          startDate,
          endDate,
        })

        // Validate pagination state against actual data
        const validatedState = this.validatePaginationState(
          stateForValidation,
          result.total
        )

        if (
          validatedState.page !== paginationState.page ||
          validatedState.lastPage !== paginationState.lastPage ||
          result.limit !== paginationState.limit
        ) {
          this.updatePaginationState(client, {
            page: validatedState.page,
            lastPage: validatedState.lastPage,
            limit: result.limit,
          })
        }

        client.emit("orders_page", {
          data: result.data.map((o: any) => this.mapOrderToListItem(o)),
          total: result.total,
          page: validatedState.page,
          limit: result.limit,
          lastPage: validatedState.lastPage,
        })
        return
      }

      const user = {
        id: client.userId,
        role: client.userRole,
        phone: client.userPhone,
      }

      const ordersResult = await this.getOrdersForUser(
        user,
        limit,
        search,
        startDate,
        endDate
      )
      let orders: any[] = []
      let total = 0

      if (Array.isArray(ordersResult)) {
        orders = ordersResult
        total = ordersResult.length
      } else if (
        ordersResult &&
        typeof ordersResult === "object" &&
        "getMany" in ordersResult
      ) {
        orders = await ordersResult.getMany()
        total = orders.length
      }

      // Apply status filter
      let filtered = status ? orders.filter((o) => o.status === status) : orders

      if (startDate || endDate) {
        const start = startDate ? new Date(startDate) : undefined
        const end = endDate ? new Date(endDate) : undefined
        filtered = filtered.filter((order) => {
          const created = new Date(order.createdAt)
          if (start && created < start) {
            return false
          }
          if (end && created > end) {
            return false
          }
          return true
        })
      }
      const filteredTotal = filtered.length

      // Validate pagination state
      const validatedState = this.validatePaginationState(
        stateForValidation,
        filteredTotal
      )
      if (
        validatedState.page !== paginationState.page ||
        validatedState.lastPage !== paginationState.lastPage ||
        validatedState.limit !== paginationState.limit
      ) {
        this.updatePaginationState(client, {
          page: validatedState.page,
          lastPage: validatedState.lastPage,
          limit: validatedState.limit,
        })
      }

      // Apply pagination
      const start = (validatedState.page - 1) * validatedState.limit
      const paged = filtered.slice(start, start + validatedState.limit)

      client.emit("orders_page", {
        data: paged.map((o) => this.mapOrderToListItem(o)),
        total: filteredTotal,
        page: validatedState.page,
        limit: validatedState.limit,
        lastPage: validatedState.lastPage,
      })
    } catch (error) {
      this.logger.error("getPaginatedOrdersForSocket error:", error)
      client.emit("error", { message: "Failed to load paginated orders" })
    }
  }

  private getStatusMeta(status: OrderStatus) {
    let color: "green" | "blue" | "orange" | "gray"
    switch (status) {
      case OrderStatus.DELIVERED:
        color = "blue"
        break
      case OrderStatus.DELIVERING:
        color = "green"
        break
      case OrderStatus.PENDING:
      case OrderStatus.NEW:
        color = "orange"
        break
      case OrderStatus.REJECTED:
        color = "gray"
        break
      case OrderStatus.HOLD:
        color = "orange"
        break
      case OrderStatus.ARCHIVED:
        color = "gray"
        break
      case OrderStatus.CALLBACK:
        color = "orange"
        break
      default:
        color = "orange"
    }
    return { label: status, color }
  }

  private mapOrderToListItem(order: any) {
    const itemsCount = Array.isArray(order.items)
      ? order.items.length
      : order.itemsCount || 0

    const clientUser = order.client?.user
    const clientName = clientUser?.name || order.client?.name || ""
    const clientPhone = clientUser?.phone || order.client?.phone || ""
    const initials = clientName
      ? clientName
          .split(" ")
          .map((p: string) => p[0])
          .slice(0, 2)
          .join("")
          .toUpperCase()
      : clientPhone?.slice(-2) || ""

    // Determine seller from referral-linked items (first matched)
    let seller: any = null
    try {
      const referralItem = Array.isArray(order.items)
        ? order.items.find((it: any) => it?.referralLink?.seller)
        : null
      const sellerEntity = referralItem?.referralLink?.seller
      const sellerUser = sellerEntity?.user
      seller =
        sellerEntity && sellerUser
          ? {
              id: sellerEntity.id,
              name: sellerUser.name,
              phone: sellerUser.phone,
              userId: sellerUser.id,
            }
          : null
    } catch {}

    const statusMeta = this.getStatusMeta(order.status as OrderStatus)
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,

      status: {
        value: order.status,
        label: statusMeta.label,
        color: statusMeta.color,
      },
      totalPrice: Number(order.totalPrice),
      itemsCount,
      seller,
      client: {
        name: clientName,
        phone: clientPhone,
        initials,
      },
      operator: order.assignedOperator
        ? {
            id: order.assignedOperator.id,
            name: order.assignedOperator.name,
            phone: order.assignedOperator.phone,
          }
        : null,
      deliveryMan: order.assignedDeliveryMan
        ? {
            id: order.assignedDeliveryMan.id,
            name: order.assignedDeliveryMan.name,
            phone: order.assignedDeliveryMan.phone,
          }
        : null,
      deliveryAddress: order.deliveryAddress,
    }
  }

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = this.extractTokenFromSocket(client)
      if (!token) {
        this.logger.warn(`Client ${client.id} connected without token`)
        client.emit("error", { message: "Authentication required" })
        client.disconnect()
        return
      }

      const payload = await this.jwtService.verifyAsync(token)
      const user = await this.userService.findOne(payload.sub)

      if (!user) {
        this.logger.warn(`Client ${client.id} connected with invalid user`)
        client.emit("error", { message: "Invalid user" })
        client.disconnect()
        return
      }

      client.userId = user.id
      client.userRole = user.role
      client.userPhone = user.phone

      // Initialize with default pagination state
      this.updatePaginationState(client, this.getDefaultPaginationState())

      this.connectedUsers.set(user.id, client)

      await this.joinUserToRooms(client, user)

      this.logger.log(
        `User ${user.phone} (${user.role}) connected with socket ${client.id}`
      )

      client.emit("connected", {
        message: "Successfully connected to order updates",
        user: {
          id: user.id,
          phone: user.phone,
          role: user.role,
        },
      })

      // Load initial orders using the socket's pagination state
      await this.getPaginatedOrdersForSocket(client)
    } catch (error) {
      this.logger.error(`Connection error for client ${client.id}:`, error)
      client.emit("error", { message: "Authentication failed" })
      client.disconnect()
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      this.connectedUsers.delete(client.userId)
      // Clear pagination state
      client.paginationState = undefined
      this.logger.log(`User ${client.userPhone} disconnected`)
    }
  }

  private extractTokenFromSocket(client: Socket): string | null {
    const authHeader = client.handshake.headers.authorization
    if (authHeader && authHeader.startsWith("Bearer ")) {
      return authHeader.substring(7)
    }
    const token = client.handshake.query.token as string
    return token || null
  }

  private async joinUserToRooms(client: AuthenticatedSocket, user: any) {
    client.join(`user:${user.id}`)
    switch (user.role) {
      case Role.ADMIN:
        client.join("admin:all")
        client.join("admin:orders")
        break
      case Role.OPERATOR:
        client.join("operator:all")
        client.join("operator:orders")
        break
      case Role.DELIVERY:
        client.join("delivery:all")
        client.join("delivery:orders")
        break
      case Role.SELLER:
        client.join("seller:all")
        client.join(`seller:${user.id}`)
        break
      case Role.CLIENT:
        client.join("client:all")
        client.join(`client:${user.id}`)
        break
    }
  }

  @SubscribeMessage("subscribe_order")
  async handleSubscribeOrder(
    @MessageBody() data: { orderId: string },
    @ConnectedSocket() client: AuthenticatedSocket
  ) {
    if (!client.userId) {
      client.emit("error", { message: "Not authenticated" })
      return
    }
    try {
      const { orderId } = data
      const hasAccess = await this.verifyOrderAccess(
        client.userId,
        client.userRole || Role.CLIENT,
        orderId
      )
      if (!hasAccess) {
        client.emit("access_denied", {
          message: "Access denied to this order",
          orderId,
          currentRole: client.userRole,
        })
        return
      }
      client.join(`order:${orderId}`)
      client.emit("subscribed", {
        orderId,
        message: "Subscribed to order updates",
      })
      this.logger.log(`User ${client.userPhone} subscribed to order ${orderId}`)
    } catch (error) {
      this.logger.error("Subscribe order error:", error)
      client.emit("error", { message: "Failed to subscribe to order" })
    }
  }

  @SubscribeMessage("unsubscribe_order")
  async handleUnsubscribeOrder(
    @MessageBody() data: { orderId: string },
    @ConnectedSocket() client: AuthenticatedSocket
  ) {
    const { orderId } = data
    client.leave(`order:${orderId}`)
    client.emit("unsubscribed", {
      orderId,
      message: "Unsubscribed from order updates",
    })
  }

  @SubscribeMessage("update_pagination")
  async handleUpdatePagination(
    @MessageBody() data: PaginationUpdateDto,
    @ConnectedSocket() client: AuthenticatedSocket
  ) {
    if (!client.userId) {
      client.emit("error", { message: "Not authenticated" })
      return
    }

    // Validate unlimited access - only admins can use limit: -1
    if (data.limit === -1 && client.userRole !== Role.ADMIN) {
      client.emit("error", {
        message: "Unlimited access is only available for administrators",
        code: "ADMIN_ONLY_UNLIMITED_ACCESS",
      })
      return
    }

    try {
      const paginationUpdates = this.buildPaginationUpdates(client, data)
      if (Object.keys(paginationUpdates).length > 0) {
        this.updatePaginationState(client, paginationUpdates)
      }

      // Refresh orders with new pagination
      await this.getPaginatedOrdersForSocket(client)

      client.emit("pagination_updated", {
        message: "Pagination updated successfully",
        pagination: this.getPaginationState(client),
      })
    } catch (error) {
      this.logger.error("Update pagination error:", error)
      client.emit("error", { message: "Failed to update pagination" })
    }
  }

  @SubscribeMessage("update_order_status")
  async handleUpdateOrderStatus(
    @MessageBody()
    data: { orderId: string; status: OrderStatus; message?: string },
    @ConnectedSocket() client: AuthenticatedSocket
  ) {
    if (!client.userId) {
      client.emit("error", { message: "Not authenticated" })
      return
    }
    try {
      const { orderId, status, message } = data
      const hasPermission = await this.verifyOrderUpdatePermission(
        client.userId,
        client.userRole || Role.CLIENT,
        orderId
      )
      if (!hasPermission) {
        client.emit("permission_denied", {
          message: "Insufficient permissions to update order status",
          requiredRole: "ADMIN, OPERATOR, or assigned DELIVERY",
          currentRole: client.userRole,
        })
        return
      }
      const validStatuses = Object.values(OrderStatus)
      if (!validStatuses.includes(status as OrderStatus)) {
        client.emit("error", {
          message: "Invalid status value",
          validStatuses,
          providedStatus: status,
        })
        return
      }
      let updatedOrder
      if ([Role.ADMIN, Role.OPERATOR].includes(client.userRole as Role)) {
        updatedOrder = await this.orderService.updateOrderStatusByAdmin(
          orderId,
          status,
          { id: client.userId, role: client.userRole as Role }
        )
      } else if (client.userRole === Role.DELIVERY) {
        return
      } else {
        client.emit("permission_denied", {
          message: "Invalid role for status update",
          currentRole: client.userRole,
        })
        return
      }
      if (!updatedOrder) {
        client.emit("error", { message: "Order not found or update failed" })
        return
      }
      // Fetch the freshly updated, fully populated order before emitting
      const fullOrder = await this.orderService.findOne(updatedOrder.id)
      await this.broadcastOrderStatusUpdate({
        orderId: fullOrder.id,
        status: fullOrder.status,
        updatedBy: client.userId,
        updatedAt: new Date(),
        message: message || `Status updated to ${status}`,
      })
      this.server.to(`user:${client.userId}`).emit("order_status_updated", {
        orderId: fullOrder.id,
        status: fullOrder.status,
        order: fullOrder,
        orderListItem: this.mapOrderToListItem(fullOrder),
        message: "Order status updated successfully",
      })

      // Refresh the current user's orders using their pagination state
      await this.getPaginatedOrdersForSocket(client)

      this.logger.log(
        `User ${client.userPhone} updated order ${orderId} status to ${status}`
      )
    } catch (error) {
      this.logger.error("Update order status error:", error)

      // Handle TranslatableException properly
      if (error instanceof TranslatableException) {
        client.emit("error", {
          key: error.key || "errors.unknown",
          args: error.args || null,
          statusCode: error.statusCode || 400,
          message: error.message,
        })
        return
      }

      // Generic error fallback
      client.emit("error", { message: "Failed to update order status" })
    }
  }

  private async getOrdersForUser(
    user: any,
    limit: number = 10,
    search?: string,
    startDate?: string,
    endDate?: string
  ) {
    try {
      if (user.role === Role.ADMIN || user.role === Role.OPERATOR) {
        return await this.orderService.getOrders({
          limit,
          sortBy: "createdAt",
          sortOrder: "desc",
          search,
          isOperator: user.role === Role.OPERATOR ? true : false,
          startDate,
          endDate,
        })
      }
      if (user.role === Role.DELIVERY) {
        return await this.orderService.getOrdersByDelivery(user.id)
      }
      if (user.role === Role.CLIENT) {
        return await this.orderService.getOrdersByClient(user.id)
      }
      if (user.role === Role.SELLER) {
        // TODO: Filter by seller referrals
        return await this.orderService.getOrders({
          limit,
          sortBy: "createdAt",
          sortOrder: "desc",
          isOperator: user.role === Role.OPERATOR ? true : false,
          startDate,
          endDate,
        })
      }
      return []
    } catch (error) {
      this.logger.error(`Error getting orders for user ${user.id}:`, error)
      return []
    }
  }

  async broadcastOrderStatusUpdate(update: OrderStatusUpdate) {
    const { orderId, status } = update
    const order = await this.orderService.findOne(orderId)
    if (!order) {
      this.logger.warn(`Order ${orderId} not found for status update broadcast`)
      return
    }
    order.totalPrice = Number(order.totalPrice) - Number(order.deliveryPrice)

    const broadcastData = {
      ...update,
      order, // full order object for detailed views/state replacement
      orderListItem: this.mapOrderToListItem(order), // lightweight for lists
    }

    // Send status update to specific rooms and users
    this.server
      .to(`order:${orderId}`)
      .emit("order_status_update", broadcastData)
    this.server.to("admin:orders").emit("order_status_update", broadcastData)
    // this.server.to("operator:orders").emit("order_status_update", broadcastData)

    if (order.assignedDeliveryMan) {
      this.server
        .to(`user:${order.assignedDeliveryMan.id}`)
        .emit("order_status_update", broadcastData)
    }
    if (order.assignedOperator) {
      this.server
        .to(`user:${order.assignedOperator.id}`)
        .emit("order_status_update", broadcastData)
    }
    // if (order.client?.user) {
    //   this.server
    //     .to(`user:${order.client.user.id}`)
    //     .emit("order_status_update", broadcastData)
    // }
    // TODO: Add referral tracking logic for sellers

    // Get all users who should see the updated orders list
    const affectedUserIds = this.getAffectedUserIds(order)

    // Update orders list for affected users only
    if (affectedUserIds.length > 0) {
      await this.broadcastUpdatedOrdersListToUsers(affectedUserIds)
    }

    this.logger.log(
      `Broadcasted order status update for order ${orderId} to status ${status}`
    )
  }

  async broadcastOrderAssignmentUpdate(update: OrderAssignmentUpdate) {
    const { orderId, assignedOperator, assignedDeliveryMan } = update
    const order = await this.orderService.findOne(orderId)
    const broadcastData = {
      ...update,
      orderId,
      order: order || undefined, // full order
      orderListItem: order ? this.mapOrderToListItem(order) : undefined,
      operator: order?.assignedOperator
        ? {
            id: order.assignedOperator.id,
            name: order.assignedOperator.name,
            phone: order.assignedOperator.phone,
          }
        : assignedOperator
          ? { id: assignedOperator }
          : undefined,
    }

    // Send assignment notifications to specific users
    if (assignedOperator) {
      this.server
        .to(`user:${assignedOperator}`)
        .emit("order_assigned", broadcastData)
    }
    if (assignedDeliveryMan) {
      this.server
        .to(`user:${assignedDeliveryMan}`)
        .emit("order_assigned", broadcastData)
    }

    // Send to admin and operator rooms
    this.server
      .to("admin:orders")
      .emit("order_assignment_update", broadcastData)
    this.server
      .to("operator:orders")
      .emit("order_assignment_update", broadcastData)

    // Get affected users for orders list update
    const affectedUserIds = this.getAffectedUserIds(order)

    // Add assigned users if they're not already included
    if (assignedOperator && !affectedUserIds.includes(assignedOperator)) {
      affectedUserIds.push(assignedOperator)
    }
    if (assignedDeliveryMan && !affectedUserIds.includes(assignedDeliveryMan)) {
      affectedUserIds.push(assignedDeliveryMan)
    }

    // Update orders list for affected users only
    if (affectedUserIds.length > 0) {
      await this.broadcastUpdatedOrdersListToUsers(affectedUserIds)
    }

    this.logger.log(`Broadcasted order assignment update for order ${orderId}`)
  }

  /**
   * Broadcast updated orders list to all connected users using their individual pagination states
   */
  private async broadcastUpdatedOrdersList() {
    try {
      const updatePromises = Array.from(this.connectedUsers.entries()).map(
        async ([userId, socket]) => {
          try {
            await this.getPaginatedOrdersForSocket(socket)
          } catch (error) {
            this.logger.error(
              `Error updating orders for user ${userId}:`,
              error
            )
            socket.emit("error", { message: "Failed to refresh orders list" })
          }
        }
      )

      await Promise.all(updatePromises)
      this.logger.log("Broadcasted updated orders list to all connected users")
    } catch (error) {
      this.logger.error("Error broadcasting updated orders list:", error)
    }
  }

  /**
   * Broadcast updated orders list to specific users only (for targeted updates)
   */
  private async broadcastUpdatedOrdersListToUsers(userIds: string[]) {
    try {
      const updatePromises = userIds
        .map((userId) => this.connectedUsers.get(userId))
        .filter((socket): socket is AuthenticatedSocket => socket !== undefined)
        .map(async (socket) => {
          try {
            await this.getPaginatedOrdersForSocket(socket)
          } catch (error) {
            this.logger.error(
              `Error updating orders for user ${socket.userId}:`,
              error
            )
            socket.emit("error", { message: "Failed to refresh orders list" })
          }
        })

      await Promise.all(updatePromises)
      this.logger.log(
        `Broadcasted updated orders list to ${userIds.length} specific users`
      )
    } catch (error) {
      this.logger.error(
        "Error broadcasting updated orders list to specific users:",
        error
      )
    }
  }

  async broadcastNewOrder(orderId: string) {
    const order = await this.orderService.findOne(orderId)
    if (!order) {
      this.logger.warn(`Order ${orderId} not found for new order broadcast`)
      return
    }

    order.totalPrice = Number(order.totalPrice) - Number(order.deliveryPrice)
    const broadcastData = this.mapOrderToListItem(order)

    // Send new order notification to relevant rooms
    this.server.to("admin:orders").emit("new_order", broadcastData)
    this.server.to("operator:orders").emit("new_order", broadcastData)

    // Only update orders list for admin and operator users
    const adminAndOperatorUserIds = Array.from(this.connectedUsers.entries())
      .filter(([, socket]) =>
        [Role.ADMIN, Role.OPERATOR].includes(socket.userRole || Role.CLIENT)
      )
      .map(([userId]) => userId)

    if (adminAndOperatorUserIds.length > 0) {
      await this.broadcastUpdatedOrdersListToUsers(adminAndOperatorUserIds)
    }

    this.logger.log(`Broadcasted new order ${orderId} to operators and admins`)
  }

  @SubscribeMessage("orders.batchUpdate")
  async handleBatchUpdate(
    @MessageBody() dto: BatchUpdateOrderStatusDto,
    @ConnectedSocket() client: AuthenticatedSocket
  ) {
    try {
      if (!client.userId || client.userRole !== Role.ADMIN) {
        client.emit("error", { message: "Forbidden" })
        return
      }
      const sanitizedPayload = this.sanitizeBatchUpdatePayload(dto)
      if (!sanitizedPayload) {
        client.emit("error", { message: "Invalid batch update payload" })
        return
      }
      const result = await this.orderService.batchUpdateOrderStatuses(
        sanitizedPayload,
        {
          id: client.userId,
          role: client.userRole,
        }
      )
      // Broadcast a dedicated event
      this.server.emit("orders.batchUpdated", result)
      // Refresh lists for all connected users (admins/operators)
      await this.broadcastUpdatedOrdersList()
      client.emit("orders.batchUpdated", result)
    } catch (error) {
      this.logger.error("Batch update error:", error)

      // Handle TranslatableException properly
      if (error instanceof TranslatableException) {
        client.emit("error", {
          key: error.key || "errors.unknown",
          args: error.args || null,
          statusCode: error.statusCode || 400,
          message: error.message,
        })
        return
      }

      // Generic error fallback
      client.emit("error", { message: "Failed to batch update" })
    }
  }

  getConnectedUsersCount(): Record<string, number> {
    const counts: Record<string, number> = {}
    for (const [, socket] of this.connectedUsers) {
      const role = socket.userRole || "unknown"
      counts[role] = (counts[role] || 0) + 1
    }
    return counts
  }

  private async verifyOrderAccess(
    userId: string,
    userRole: Role,
    orderId: string
  ): Promise<boolean> {
    try {
      if (userRole === Role.ADMIN) {
        return true
      }
      if (userRole === Role.OPERATOR) {
        const order = await this.orderService.findOne(orderId)
        if (!order.assignedOperator) return true
        return order.assignedOperator.id === userId
      }
      if (userRole === Role.DELIVERY) {
        const order = await this.orderService.findOne(orderId)
        return order?.assignedDeliveryMan?.id === userId
      }
      if (userRole === Role.CLIENT) {
        const order = await this.orderService.findOne(orderId)
        return order?.client?.user?.id === userId
      }
      if (userRole === Role.SELLER) {
        // TODO: Implement referral-based access check
        return false
      }
      return false
    } catch (error) {
      this.logger.error(`Error verifying order access:`, error)
      return false
    }
  }

  private async verifyOrderUpdatePermission(
    userId: string,
    userRole: Role,
    orderId: string
  ): Promise<boolean> {
    try {
      if (userRole === Role.ADMIN) {
        return true
      }
      if (userRole === Role.OPERATOR) {
        const order = await this.orderService.findOne(orderId)
        if (!order.assignedOperator) return true
        return order.assignedOperator.id === userId
      }
      if (userRole === Role.DELIVERY) {
        const order = await this.orderService.findOne(orderId)
        return order?.assignedDeliveryMan?.id === userId
      }
      return false
    } catch (error) {
      this.logger.error(`Error verifying order update permission:`, error)
      return false
    }
  }
}