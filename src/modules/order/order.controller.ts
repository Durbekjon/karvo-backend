import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  Req,
  UseInterceptors,
  Param,
  Patch,
  Put,
} from "@nestjs/common"
import { ApiOperation, ApiResponse } from "@nestjs/swagger"
import { OrderService } from "./order.service"
import { CreateOrderDto } from "./dto/create-order.dto"
import { ReferralOrderDto } from "./dto/referral-order.dto"
import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { AuthenticatedRequest } from "src/types/AuthentificatedRequest"
import { Role } from "src/types/Role"
import { RoleGuard } from "src/guards/role.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { Paginated } from "src/common/decorators/paginator.decorator"
import { PaginationInterceptor } from "src/interceptors/pagination/pagination.interceptor"
import { I18nLang } from "nestjs-i18n"
// import { OrdersChartResponseDto } from "src/stats/dtos/stats.dto"
import { Role as UserRole } from "src/types/Role"
import { OrderDetailResponseDto } from "./dto/order-detail.dto"
import { UpdateOrderCommentDto } from "./dto/update-order-comment.dto"
import { UpdateOrderStatusDto } from "./dto/update-status.dto"
import { BatchUpdateOrderStatusDto } from "./dto/batch-update-status.dto"
import { UpdateOrderQuantityDto } from "./dto/update-order.dto"
import { UpdateOrderDistrictDto } from "./dto/update-order-district.dto"
import { OrderStatus } from "@/types/order-status.enum"
import { Lang } from "@/types/Lang"
import { Request } from "express"
@ApiTags("Orders (Buyurtmalar)")
@Controller("order")
@ApiBearerAuth("access-token")
@UseGuards(JwtAuthGuard, RoleGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  create(@Body() dto: CreateOrderDto, @Req() req: AuthenticatedRequest) {
    const user = { id: req.user.userId }
    return this.orderService.create(dto, user)
  }

  @Patch(":id/comment")
  @ApiOperation({ summary: "Update order comment (admin/operator only)" })
  @ApiResponse({
    status: 200,
    description: "Update order comment",
    type: OrderDetailResponseDto,
  })
  @Roles(Role.ADMIN, Role.OPERATOR)
  async updateComment(
    @Param("id") id: string,
    @Body() updateCommentDto: UpdateOrderCommentDto,
    @Req() req: AuthenticatedRequest
  ): Promise<OrderDetailResponseDto> {
    return this.orderService.updateComment(id, updateCommentDto.comment, {
      id: req.user.userId,
      role: req.user.role,
    })
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "Update order status (admin/operator only)" })
  @ApiResponse({
    status: 200,
    description: "Update order status",
    type: OrderDetailResponseDto,
  })
  @Roles(Role.ADMIN, Role.OPERATOR)
  async updateOrderStatus(
    @Param("id") id: string,
    @Body() updateStatusDto: UpdateOrderStatusDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.orderService.updateOrderStatusByAdmin(
      id,
      updateStatusDto.status,
      {
        id: req.user.userId,
        role: req.user.role,
      }
    )
  }

  @Patch(":id/district")
  @Roles(Role.ADMIN, Role.OPERATOR)
  async updateOrderDistrict(
    @Param("id") id: string,
    @Body() dto: UpdateOrderDistrictDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.orderService.updateOrderDistrict(
      id,
      dto.regionId,
      dto.districtId
    )
  }
  @Patch(":id/:itemId/quantity")
  @Roles(Role.ADMIN, Role.OPERATOR)
  async updateOrder(
    @Param("id") id: string,
    @Param("itemId") itemId: string,
    @Body() dto: UpdateOrderQuantityDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.orderService.updateOrderQuantity(id, itemId, dto, {
      id: req.user.userId,
      role: req.user.role,
    })
  }

  @Put("batch-status")
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: "Batch update order statuses (admin only)" })
  @ApiResponse({ status: 200, description: "Batch updated" })
  async batchUpdate(
    @Body() dto: BatchUpdateOrderStatusDto,
    @Req() req: AuthenticatedRequest
  ) {
    const user = { id: req.user.userId, role: req.user.role }
    return this.orderService.batchUpdateOrderStatuses(dto, user)
  }

  @UseInterceptors(PaginationInterceptor)
  @Paginated()
  @ApiQuery({
    name: "sortBy",
    required: false,
    type: String,
    description: "Field to sort by",
  })
  @ApiQuery({
    name: "sortOrder",
    required: false,
    enum: ["asc", "desc"],
    description: "Sort order (asc or desc)",
  })
  @ApiQuery({
    name: "page",
    required: false,
    type: Number,
    description: "Page number for pagination",
  })
  @ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    description: "Number of items per page",
  })
  @ApiQuery({
    name: "status",
    required: false,
    enum: [...Object.values(OrderStatus), "all"],
    description:
      "Order status to filter by. Use 'all' to get all orders regardless of status.",
  })
  @ApiQuery({
    name: "search",
    required: false,
    type: String,
    description:
      "Search by orderNumber, clientName, clientPhone, sellerName, sellerPhone, region (any language), or status (any language)",
    example: "Kutilmoqda",
  })
  @ApiQuery({
    name: "startDate",
    required: false,
    type: String,
    description: "Filter orders created after this ISO date",
    example: "2025-01-01T00:00:00.000Z",
  })
  @ApiQuery({
    name: "endDate",
    required: false,
    type: String,
    description: "Filter orders created before this ISO date",
    example: "2025-01-31T23:59:59.999Z",
  })
  @ApiQuery({
    name: "lang",
    required: false,
    enum: ["uz", "ru", "en"],
    description: "Language for responses (default: uz)",
    example: "uz",
  })
  @Get()
  getOrders(
    @Req() req: AuthenticatedRequest,
    @Query("sortBy") sortBy?: string,
    @Query("sortOrder") sortOrder?: "asc" | "desc",
    @Query("page") page?: number,
    @Query("limit") limit?: number,
    @Query("status") status?: string,
    @Query("search") search?: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
    @Query("lang") lang?: string
  ) {
    const isOperator = req.user.role === "operator"
    return this.orderService.getOrders({
      sortBy,
      sortOrder,
      page,
      limit,
      status,
      search,
      startDate,
      isOperator,
      endDate,
      lang,
    })
  }
  @Get(":id")
  @ApiOperation({ summary: "Get order detail by id (admin/operator/seller)" })
  @ApiResponse({ status: 200, type: OrderDetailResponseDto })
  async getOrderDetail(
    @Param("id") id: string,
    @Req() req: AuthenticatedRequest
  ): Promise<OrderDetailResponseDto> {
    const user = { id: req.user.userId, role: req.user.role as UserRole }
    return this.orderService.getOrderDetailById(id, user)
  }

  @Get("statuses")
  @ApiOperation({
    summary: "Get available order statuses",
    description: "Returns all available order status values for filtering",
  })
  @ApiResponse({
    status: 200,
    description: "Available order statuses",
    schema: {
      type: "object",
      properties: {
        statuses: {
          type: "array",
          items: { type: "string" },
          example: [
            "new",
            "pending",
            "delivering",
            "delivered",
            "rejected",
            "archived",
            "callback",
          ],
        },
      },
    },
  })
  getOrderStatuses() {
    return {
      statuses: Object.values(OrderStatus),
    }
  }

  // ✅ Operator's orders (paginated)
  @UseInterceptors(PaginationInterceptor)
  @Paginated()
  @Get("operator")
  @ApiQuery({
    name: "lang",
    required: false,
    enum: ["uz", "ru", "en"],
    description: "Language for status translations (default: uz)",
    example: "uz",
  })
  @ApiQuery({
    name: "search",
    required: false,
    type: String,
    description:
      "Search by orderNumber, clientName, clientPhone, sellerName, sellerPhone, region (any language), or status (any language)",
    example: "Kutilmoqda",
  })
  @ApiQuery({
    name: "regionId",
    required: false,
    type: Number,
    description: "Region ID to filter orders by",
    example: 1,
  })
  @ApiQuery({
    name: "startDate",
    required: false,
    type: String,
    description: "Filter orders created after this ISO date",
    example: "2025-01-01T00:00:00.000Z",
  })
  @ApiQuery({
    name: "endDate",
    required: false,
    type: String,
    description: "Filter orders created before this ISO date",
    example: "2025-01-31T23:59:59.999Z",
  })
  async getMyOperatorOrders(
    @Req() req: AuthenticatedRequest,
    @Query("page") page?: number,
    @Query("limit") limit?: number,
    @Query("lang") lang?: string,
    @Query("search") search?: string,
    @Query("regionId") regionId?: number,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    const user = { id: req.user.userId }
    const langEnum = lang ? (lang as Lang) : Lang.uz
    if (regionId) regionId = Number(regionId)
    if (startDate) startDate = new Date(startDate).toISOString()
    if (endDate) endDate = new Date(endDate).toISOString()
    return this.orderService.getOrdersByOperator(user, {
      page,
      limit,
      lang: langEnum,
      search,
      regionId,
      startDate,
      endDate,
    })
  }

  // ✅ Delivery man’s orders (paginated)
  @UseInterceptors(PaginationInterceptor)
  @Paginated()
  @Get("my-delivery-orders")
  async getMyDeliveryOrders(
    @Req() req: AuthenticatedRequest,
    @Query("page") page?: number,
    @Query("limit") limit?: number
  ) {
    const user = { id: req.user.userId }
    return this.orderService.getOrdersByDelivery(user, { page, limit })
  }

  // ✅ Operator takes an order
  @Post(":id/take")
  @Roles(Role.OPERATOR)
  async takeOrder(
    @Req() req: AuthenticatedRequest,
    @Param("id") orderId: string
  ) {
    const user = { id: req.user.userId }
    return this.orderService.assignOperator(orderId, user)
  }

  // ✅ Delivery updates order status
  @Post(":id/status")
  @Roles(Role.DELIVERY)
  async updateStatus(
    @Req() req: AuthenticatedRequest,
    @Param("id") orderId: string,
    @Body("status") status: OrderStatus
  ) {
    const user = { id: req.user.userId, role: req.user.role }
    return this.orderService.updateOrderStatusByAdmin(orderId, status, user)
  }
}

// Separate controller for public endpoints (no authentication required)
@ApiTags("Public Orders")
@Controller("orders")
export class PublicOrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post("referal")
  @ApiOperation({
    summary: "Create referral order",
    description: "Create an order through referral link without authentication",
  })
  @ApiResponse({
    status: 201,
    description: "Referral order created successfully",
  })
  @ApiResponse({
    status: 400,
    description: "Invalid API key, referral code, or validation error",
  })
  async createReferralOrder(
    @Body() dto: ReferralOrderDto,
    @I18nLang() lang: string
  ) {
    // Normalize phone to avoid duplicate user creation due to formatting
    if (dto?.customer_phone) {
      const normalized = this.orderService.validatePhoneNumber(
        dto.customer_phone
      )
      if (!normalized) {
        // Let service throw translated error for consistency
        dto.customer_phone = dto.customer_phone
      } else {
        dto.customer_phone = normalized
      }
    }
    return this.orderService.createReferralOrder(dto, lang)
  }

  @Post(":id/call-back")
  @ApiOperation({
    summary: "Client requested callback and rejected order",
    description:
      "Marks order as rejected by client via callback and clears operator assignment",
  })
  @ApiResponse({ status: 200, description: "Order marked rejected" })
  @ApiBearerAuth("access-token")
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.CLIENT)
  async callBackReject(
    @Param("id") orderId: string,
    @Req() req: AuthenticatedRequest
  ) {
    const clientUserId = req.user.userId
    return this.orderService.rejectOrderByClientCallBack({
      orderId,
      clientUserId,
    })
  }
}
