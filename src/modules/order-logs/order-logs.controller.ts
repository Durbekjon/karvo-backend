import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
  Patch,
} from "@nestjs/common"

import { GetOrderLogsQueryDto } from "./dto/get-order-logs-query.dto"
import { OrderLogDto, OrderLogsResponseDto } from "./dto/order-log-response.dto"
import { OrderLogsService } from "./order-logs.service"
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiQuery,
  ApiBody,
} from "@nestjs/swagger"
import { RoleGuard } from "@/guards/role.guard"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { Roles } from "@/common/decorators/roles.decorator"
import { Role } from "@/types/Role"
import { AuthenticatedRequest } from "@/types/AuthentificatedRequest"
import { PaginationInterceptor } from "@/interceptors/pagination/pagination.interceptor"
import { Paginated } from "@/common/decorators/paginator.decorator"

@ApiTags("Order Logs (Buyurtma loyhatlari)")
@ApiBearerAuth("access-token")
@UseGuards(JwtAuthGuard, RoleGuard)
@Controller("order-logs")
export class OrderLogsController {
  constructor(private readonly orderLogsService: OrderLogsService) {}

  @Get(":orderId")
  @Roles(Role.ADMIN, Role.OPERATOR)
  @UseInterceptors(PaginationInterceptor)
  @Paginated()
  @ApiOperation({
    summary: "Buyurtma loglarini olish (admin/operator faoliyatlarini ko'rish)",
  })
  @ApiQuery({
    name: "page",
    required: false,
    type: Number,
    description: "Page number for pagination",
    example: 1,
  })
  @ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    description: "Number of items per page",
    example: 20,
  })
  @ApiResponse({
    status: 200,
    description: "Order logs",
    type: OrderLogsResponseDto,
  })
  async getOrderLogs(
    @Param("orderId") orderId: string,
    @Query() query: GetOrderLogsQueryDto,
    @Req() req: AuthenticatedRequest
  ): Promise<OrderLogsResponseDto> {
    const { page, limit } = query
    const user = { id: req.user.userId, role: req.user.role }
    const { data, total } = await this.orderLogsService.getOrderLogs(
      orderId,
      page,
      limit,
      user
    )

    return OrderLogsResponseDto.fromEntities(data, page, limit, total)
  }
}
