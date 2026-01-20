import { Controller, Get, Query, Req, UseGuards } from "@nestjs/common"
import { StatsService } from "./stats.service"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { RoleGuard } from "src/guards/role.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { Role } from "src/types/Role"
import { AuthenticatedRequest } from "src/types/AuthentificatedRequest"
import {
  UserGrowthChartResponseDto,
  SalesChartResponseDto,
  OrdersChartResponseDto,
} from "./dtos/stats.dto"
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
} from "@nestjs/swagger"
import { PerformanceMonitor } from "@common/decorators/performance-monitor.decorator"

// @Roles(Role.ADMIN)
@UseGuards(JwtAuthGuard, RoleGuard)
@ApiBearerAuth("access-token")
@Controller("stats")
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  // Frontend Friendly Chart Endpoints
  @Get("users-count")
  @PerformanceMonitor("user-growth-chart")
  @ApiOperation({
    summary: "Get user growth statistics (V2 - Frontend Friendly)",
  })
  @ApiQuery({
    name: "periodType",
    enum: ["hours", "days", "months"],
    required: true,
    description: "The type of period to aggregate by (hours, days, months)",
  })
  @ApiQuery({
    name: "amount",
    type: Number,
    required: true,
    description:
      "How many units of periodType to include (e.g. days=7, months=12)",
  })
  @ApiResponse({
    status: 200,
    description: "User growth data in frontend-friendly format",
    type: UserGrowthChartResponseDto,
  })
  @Roles(Role.ADMIN)
  async getUserGrowth(
    @Query("periodType") periodType: "hours" | "days" | "months" = "days",
    @Query("amount") amount: number = 30
  ): Promise<UserGrowthChartResponseDto> {
    return this.statsService.getUserGrowthChart(periodType, amount)
  }

  @Get("sales")
  @PerformanceMonitor("sales-chart")
  @ApiOperation({ summary: "Get sales statistics (Frontend Friendly)" })
  @ApiQuery({
    name: "periodType",
    enum: ["hours", "days", "months"],
    required: true,
    description: "The type of period to aggregate by (hours, days, months)",
  })
  @ApiQuery({
    name: "amount",
    type: Number,
    required: true,
    description:
      "How many units of periodType to include (e.g. days=7, months=12)",
  })
  @ApiResponse({
    status: 200,
    description: "Sales data in frontend-friendly format",
    type: SalesChartResponseDto,
  })
  @Roles(Role.ADMIN, Role.OPERATOR)
  async getSales(
    @Query("periodType") periodType: "hours" | "days" | "months" = "days",
    @Query("amount") amount: number = 30,
    @Req() req: any
  ): Promise<SalesChartResponseDto> {
    const user = req?.user as { userId: string; role: Role }

    return this.statsService.getSalesGrowthChart(periodType, amount, user)
  }

  @Get("orders")
  @PerformanceMonitor("orders-chart")
  @ApiOperation({ summary: "Get orders statistics (Frontend Friendly)" })
  @ApiQuery({
    name: "periodType",
    enum: ["hours", "days", "months"],
    required: true,
    description: "The type of period to aggregate by (hours, days, months)",
  })
  @ApiQuery({
    name: "amount",
    type: Number,
    required: true,
    description:
      "How many units of periodType to include (e.g. days=7, months=12)",
  })
  @ApiResponse({
    status: 200,
    description: "Orders data in frontend-friendly format",
    type: OrdersChartResponseDto,
  })
  @Roles(Role.ADMIN, Role.OPERATOR)
  async getOrders(
    @Query("periodType") periodType: "hours" | "days" | "months" = "days",
    @Query("amount") amount: number = 30,
    @Req() req: AuthenticatedRequest
  ): Promise<OrdersChartResponseDto> {
    return this.statsService.getOrdersGrowthChart(periodType, amount, {
      id: req.user.userId,
      role: req.user.role,
    })
  }

  // Revenue (Savdo)
  @Get("revenue")
  @ApiOperation({
    summary: "Get revenue (sales) statistics (Frontend Friendly)",
  })
  @ApiQuery({
    name: "periodType",
    enum: ["hours", "days", "months"],
    required: true,
  })
  @ApiQuery({ name: "amount", type: Number, required: true })
  @ApiQuery({
    name: "cumulative",
    required: false,
    type: Boolean,
    description: "Return running total if true",
  })
  @ApiResponse({
    status: 200,
    description: "Revenue data in frontend-friendly format",
    type: SalesChartResponseDto,
  })
  async getRevenue(
    @Query("periodType") periodType: "hours" | "days" | "months" = "days",
    @Query("amount") amount: number = 30,
    @Query("cumulative") cumulative?: string
  ): Promise<SalesChartResponseDto> {
    return this.statsService.getRevenueChart(periodType, amount, {
      cumulative: cumulative === "true",
    })
  }

  @Get("clients")
  @ApiOperation({
    summary: "Get clients growth statistics (Frontend Friendly)",
  })
  @ApiQuery({
    name: "periodType",
    enum: ["hours", "days", "months"],
    required: true,
    description: "The type of period to aggregate by (hours, days, months)",
  })
  @ApiQuery({
    name: "amount",
    type: Number,
    required: true,
    description:
      "How many units of periodType to include (e.g. days=7, months=12)",
  })
  @ApiResponse({
    status: 200,
    description: "Clients data in frontend-friendly format",
    type: UserGrowthChartResponseDto,
  })
  async getClients(
    @Query("periodType") periodType: "hours" | "days" | "months" = "days",
    @Query("amount") amount: number = 30
  ): Promise<UserGrowthChartResponseDto> {
    return this.statsService.getClientGrowthChart(periodType, amount)
  }

  @Get("sellers")
  @ApiOperation({
    summary: "Get sellers growth statistics (Frontend Friendly)",
  })
  @ApiQuery({
    name: "periodType",
    enum: ["hours", "days", "months"],
    required: true,
    description: "The type of period to aggregate by (hours, days, months)",
  })
  @ApiQuery({
    name: "amount",
    type: Number,
    required: true,
    description:
      "How many units of periodType to include (e.g. days=7, months=12)",
  })
  @ApiResponse({
    status: 200,
    description: "Sellers data in frontend-friendly format",
    type: UserGrowthChartResponseDto,
  })
  async getSellers(
    @Query("periodType") periodType: "hours" | "days" | "months" = "days",
    @Query("amount") amount: number = 30
  ): Promise<UserGrowthChartResponseDto> {
    return this.statsService.getSellerGrowthChart(periodType, amount)
  }
}
