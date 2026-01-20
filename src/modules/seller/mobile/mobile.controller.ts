import {
  Body,
  Controller,
  Get,
  Put,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { RoleGuard } from "src/guards/role.guard"
import { AuthenticatedRequest } from "src/types/AuthentificatedRequest"
import { Role } from "src/types/Role"
import { SellerResponseDto } from "../dto/seller-response.dto"
import { TransactionHistoryQueryDto } from "../dto/transaction-history.dto"
import { SellerService } from "../seller.service"

@ApiBearerAuth("access-token")
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(Role.SELLER)
@ApiTags("Mobile Seller")
@Controller("mobile")
export class MobileController {
  constructor(private readonly sellerService: SellerService) {}

  private async getSellerIdFromUser(req: AuthenticatedRequest) {
    const userId = req.user?.userId
    return this.sellerService.getSellerIdByUserId(userId)
  }

  @Get("dashboard")
  async getDashboard(@Req() req: AuthenticatedRequest) {
    const sellerId = await this.getSellerIdFromUser(req)
    return this.sellerService.getSellerEarnings(sellerId)
  }

  @Get("transaction-history")
  async getTransactionHistory(
    @Req() req: AuthenticatedRequest,
    @Query() query: TransactionHistoryQueryDto
  ) {
    const sellerId = await this.getSellerIdFromUser(req)
    return this.sellerService.getSellerTransactionHistory(sellerId, query)
  }

  @Get("referral-links")
  async getReferralLinks(
    @Req() req: AuthenticatedRequest,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 10
  ) {
    const sellerId = await this.getSellerIdFromUser(req)
    return this.sellerService.getSellerProducts(sellerId, page, limit)
  }

  @Get("sales")
  async getSales(
    @Req() req: AuthenticatedRequest,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 10
  ) {
    const sellerId = await this.getSellerIdFromUser(req)
    return this.sellerService.getSellerSales(sellerId, page, limit)
  }

  @Put()
  async updateSeller(
    @Req() req: AuthenticatedRequest,
    @Body() updateSellerDto: Partial<SellerResponseDto>
  ) {
    const sellerId = await this.getSellerIdFromUser(req)
    return this.sellerService.updateSeller(sellerId, updateSellerDto)
  }

  @Get("sales/by-status")
  @ApiOperation({ summary: "Get seller sales grouped by status" })
  async getSalesByStatus(@Req() req: AuthenticatedRequest) {
    const sellerId = await this.getSellerIdFromUser(req)
    return this.sellerService.getSellerSalesByStatus(sellerId)
  }
  @Get("orders/by-region-status")
  @ApiOperation({ summary: "Get seller orders grouped by region and status" })
  async getOrdersByRegionAndStatus(@Req() req: AuthenticatedRequest) {
    const sellerId = await this.getSellerIdFromUser(req)
    return this.sellerService.getSellerOrdersByRegionAndStatus(sellerId)
  }
}
