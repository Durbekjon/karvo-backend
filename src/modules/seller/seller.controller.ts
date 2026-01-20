import { PaginationDto } from "./../client/dto/pagination.dto"
import {
  Controller,
  Get,
  UseGuards,
  Req,
  Param,
  Query,
  UseInterceptors,
  Body,
  Put,
  ParseUUIDPipe,
  Patch,
} from "@nestjs/common"
import { SellerService } from "./seller.service"
// import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
// import { RoleGuard } from "src/guards/role.guard"
// import { Roles } from "src/common/decorators/roles.decorator"
// import { Role } from "src/types/Role"
import { AuthenticatedRequest } from "src/types/AuthentificatedRequest"
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from "@nestjs/swagger"
import { SellerResponseDto } from "./dto/seller-response.dto"
import { SellerDashboardDto } from "./dto/seller-dashboard.dto"
import { SellerProductDto } from "./dto/seller-product.dto"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { RoleGuard } from "src/guards/role.guard"
import { Role } from "src/types/Role"
import { Paginated } from "src/common/decorators/paginator.decorator"
import { PaginationDtoFactory } from "src/common/dto/pagination-factory.dto"
import { PaginationInterceptor } from "src/interceptors/pagination/pagination.interceptor"
import { OrderItem } from "src/modules/order-item/entities/order-item.entity"
import {
  AdminSellersListDto,
  AdminSellersListResponseDto,
} from "./dto/admin-sellers-list.dto"
import { SellerDetailsDto } from "./dto/seller-details.dto"
import {
  TransactionHistoryQueryDto,
  TransactionHistoryResponseDto,
} from "./dto/transaction-history.dto"
import { IsNumber, IsOptional } from "class-validator"
import { OrderStatus } from "@/types/order-status.enum"

// DTO: Admin adjust seller
export class AdminAdjustSellerDto {
  @IsOptional()
  @IsNumber()
  balance?: number

  @IsOptional()
  @IsNumber()
  coins?: number
}

@ApiBearerAuth("access-token")
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(Role.ADMIN, Role.SELLER)
@ApiTags("Seller (Sotuvchi)")
@Controller("seller")
export class SellerController {
  constructor(private readonly sellerService: SellerService) {}

  @Get("me/api-key")
  @Roles(Role.SELLER)
  @ApiOperation({ summary: "Get current seller API key" })
  @ApiResponse({ status: 200, description: "Returns seller's API key" })
  @ApiResponse({ status: 404, description: "Seller not found" })
  getOwnApiKey(@Req() req: AuthenticatedRequest) {
    const userId = req.user?.userId
    return this.sellerService.getOwnApiKey(userId)
  }

  @Get("me/order-requests")
  @Roles(Role.SELLER)
  @ApiOperation({
    summary: "Get current seller order requests",
    description: "Get paginated list of order requests for the current seller",
  })
  @ApiQuery({
    name: "lang",
    required: false,
    enum: ["uz", "ru", "en"],
    description: "Language for translations (default: uz)",
  })
  @ApiQuery({
      name: 'status',
      required: false,
      enum: OrderStatus,
      description: 'Order status filter'
    })
  
  @ApiResponse({ status: 404, description: "Seller not found" })
  getOrderRequests(
    @Query() query: PaginationDto,
    @Req() req: AuthenticatedRequest,
    @Query("status") status?: OrderStatus,
    @Query("lang") lang: string = "uz"
  ) {
    const { userId } = req.user
    return this.sellerService.getOrderRequests(
      userId,
      query.page,
      query.limit,
      status,
      lang
    )
  }

  @Get("me/transaction/info")
  @Roles(Role.SELLER)
  @ApiOperation({ summary: "Get current seller transaction infos" })
  @ApiResponse({
    status: 200,
    description: "Returns seller's transaction infos",
  })
  @ApiResponse({ status: 404, description: "Seller not found" })
  getTransactionInfo(@Req() req: AuthenticatedRequest) {
    const userId = req.user?.userId
    return this.sellerService.getSellerTransactionInfo(userId)
  }

  @Get("admin/list")
  @Roles(Role.ADMIN, Role.OPERATOR)
  @ApiOperation({
    summary: "Get all sellers list for admin with pagination and search",
  })
  @ApiResponse({
    status: 200,
    description: "Sellers list returned successfully",
    type: AdminSellersListResponseDto,
  })
  getAdminSellersList(@Query() dto: AdminSellersListDto) {
    return this.sellerService.getAdminSellersList(dto)
  }

  @Get(":sellerId")
  @ApiOperation({
    summary: "Get seller details with balance and withdrawal information",
  })
  @ApiResponse({
    status: 200,
    description: "Seller details returned successfully",
    type: SellerDetailsDto,
  })
  @ApiResponse({
    status: 404,
    description: "Seller not found",
  })
  @ApiParam({ name: "sellerId", required: true, type: String })
  getSellerDetails(
    @Param("sellerId", new ParseUUIDPipe({ version: "4" })) sellerId: string
  ) {
    return this.sellerService.getSellerDetails(sellerId)
  }

  @Get(":sellerId/transaction-history")
  @ApiOperation({
    summary: "Get seller transaction history with filtering and pagination",
  })
  @ApiResponse({
    status: 200,
    description: "Transaction history returned successfully",
    type: TransactionHistoryResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: "Seller not found",
  })
  @ApiParam({ name: "sellerId", required: true, type: String })
  @ApiQuery({
    name: "page",
    required: false,
    type: Number,
    example: 1,
    description: "Page number",
  })
  @ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    example: 10,
    description: "Items per page",
  })
  @ApiQuery({
    name: "type",
    required: false,
    type: String,
    enum: ["kirim", "chiqim", "all"],
    example: "all",
    description:
      "Filter by transaction type: kirim (income), chiqim (expense), or all",
  })
  getSellerTransactionHistory(
    @Param("sellerId", new ParseUUIDPipe({ version: "4" })) sellerId: string,
    @Query() query: TransactionHistoryQueryDto
  ) {
    return this.sellerService.getSellerTransactionHistory(sellerId, query)
  }

  @Get(":sellerId/referral-links")
  @UseInterceptors(PaginationInterceptor)
  @Paginated(SellerProductDto)
  @ApiOperation({ summary: "Get seller products with referral links" })
  @ApiResponse({
    status: 200,
    description: "Returns a paginated list of seller products",
    type: PaginationDtoFactory(SellerProductDto),
  })
  @ApiParam({ name: "sellerId", required: true, type: String })
  @ApiQuery({ name: "page", required: false, type: Number, example: 1 })
  @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
  getSellerReferralLinks(
    @Param("sellerId", new ParseUUIDPipe({ version: "4" })) sellerId: string,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 10
  ) {
    return this.sellerService.getSellerProducts(sellerId, page, limit)
  }

  @Get(":sellerId/sales")
  @UseInterceptors(PaginationInterceptor)
  @Paginated(OrderItem) // Assuming each item is of type OrderItem
  @ApiOperation({
    summary: "Get seller sales (order items via referral links)",
  })
  @ApiResponse({
    status: 200,
    description: "Returns a paginated list of order items sold by the seller",
    type: PaginationDtoFactory(OrderItem),
  })
  @ApiParam({ name: "sellerId", required: true, type: String })
  @ApiQuery({
    name: "page",
    required: false,
    type: Number,
    example: 1,
    description: "Page number",
  })
  @ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    example: 10,
    description: "Items per page",
  })
  getSellerSales(
    @Param("sellerId", new ParseUUIDPipe({ version: "4" })) sellerId: string,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 10
  ) {
    return this.sellerService.getSellerSales(sellerId, page, limit)
  }

  @Get(":sellerId/dashboard")
  @ApiOperation({ summary: "Get seller dashboard data" })
  @ApiResponse({
    status: 200,
    description: "Returns seller dashboard data",
    type: SellerDashboardDto,
  })
  @ApiParam({ name: "sellerId", required: true, type: String })
  getSellerDashboard(
    @Param("sellerId", new ParseUUIDPipe({ version: "4" })) sellerId: string
  ) {
    return this.sellerService.getSellerEarnings(sellerId)
  }

  @Put(":sellerId")
  @ApiOperation({ summary: "Update seller information" })
  @ApiResponse({
    status: 200,
    description: "Returns the updated seller",
    type: SellerResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: "Seller not found",
  })
  @ApiParam({ name: "sellerId", required: true, type: String })
  @ApiBody({ type: SellerResponseDto })
  updateSeller(
    @Param("sellerId", new ParseUUIDPipe({ version: "4" })) sellerId: string,
    @Body() updateSellerDto: Partial<SellerResponseDto>
  ) {
    return this.sellerService.updateSeller(sellerId, updateSellerDto)
  }

  @Patch("admin/:sellerId/adjust")
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: "Admin adjusts seller balance and coins" })
  @ApiResponse({ status: 200, description: "Adjustment applied" })
  @ApiParam({ name: "sellerId", required: true, type: String })
  adjustSellerByAdmin(
    @Param("sellerId", new ParseUUIDPipe({ version: "4" })) sellerId: string,
    @Body() body: AdminAdjustSellerDto
  ) {
    return this.sellerService.adminAdjustSeller(sellerId, body)
  }
}
