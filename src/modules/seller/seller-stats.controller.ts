import {
  Controller,
  Get,
  Param,
  Query,
  Req,
  UseGuards,
  ForbiddenException,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from "@nestjs/swagger"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { RoleGuard } from "src/guards/role.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { Role } from "src/types/Role"
import { AuthenticatedRequest } from "src/types/AuthentificatedRequest"
import { SellerStatsService } from "./seller-stats.service"
import { SellerStatsStatusesQueryDto, SellerStatsRegionsQueryDto } from "./dto/seller-stats.dto"

@ApiTags("Seller Stats")
@ApiBearerAuth("access-token")
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(Role.ADMIN, Role.SELLER)
@Controller("seller/stats")
export class SellerStatsController {
  constructor(private readonly statsService: SellerStatsService) {}

  @Get("statuses")
  @ApiOperation({ summary: "Counts grouped by order status for a seller" })
  @ApiQuery({ name: "from", required: false, description: "ISO date" })
  @ApiQuery({ name: "to", required: false, description: "ISO date" })
  @ApiQuery({ name: "includeZeroes", required: false, type: Boolean })
  @ApiQuery({
    name: "lang",
    required: false,
    description: "Language code",
    enum: ["uz", "ru", "en"],
  })
  @ApiResponse({ status: 200, description: "status + count list" })
  async getStatuses(
    @Query() query: SellerStatsStatusesQueryDto,
    @Req() req: AuthenticatedRequest
  ) {
    const userId = req.user.userId
    return this.statsService.getOrderStatusCounts(userId, query, req.user)
  }

  @Get("regions")
  @ApiOperation({
    summary: "Counts grouped by buyer region (city) for a seller",
  })
  @ApiQuery({ name: "from", required: false, description: "ISO date" })
  @ApiQuery({ name: "to", required: false, description: "ISO date" })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "sort", required: false, enum: ["asc", "desc"] })
  @ApiQuery({
    name: "lang",
    required: false,
    description: "Language code",
    enum: ["uz", "ru", "en"],
  })
  @ApiResponse({ status: 200, description: "region + count list" })
  async getRegions(
    @Query() query: SellerStatsRegionsQueryDto,
    @Req() req: AuthenticatedRequest
  ) {
    const userId = req.user.userId
    return this.statsService.getRegionCounts(userId, query)
  }
}
