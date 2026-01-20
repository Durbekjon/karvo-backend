import { Controller, Get, Query, UseGuards } from "@nestjs/common"
import { StreamStatsService } from "./stream-stats.service"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { RoleGuard } from "src/guards/role.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { Role } from "src/types/Role"
import {
  StreamStatsQueryDto,
  StreamStatsResponseDto,
} from "./dtos/stream-stats.dto"
import { User as UserDecorator } from "src/common/decorators/user.decorator"
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"
import { PerformanceMonitor } from "@common/decorators/performance-monitor.decorator"

@ApiTags("Stream Statistics (Oqim Statistikasi)")
@ApiExtraModels(StreamStatsResponseDto)
@ApiBearerAuth("access-token")
@Controller("stats/stream")
export class StreamStatsController {
  constructor(private readonly streamStatsService: StreamStatsService) {}
  // recheck
  @Get()
  @PerformanceMonitor("stream-stats")
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN, Role.OPERATOR, Role.SELLER)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Get stream statistics with pagination",
    description:
      "Retrieve paginated stream statistics showing profit, visits, and order counts for each referral link (stream)",
  })
  @ApiResponse({
    status: 200,
    description: "Stream statistics retrieved successfully",
    type: StreamStatsResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: "Unauthorized",
  })
  @ApiResponse({
    status: 403,
    description: "Forbidden - Client or Operator role required",
  })
  async getStreamStatistics(
    @Query() query: StreamStatsQueryDto,
    @UserDecorator() user: any
  ): Promise<StreamStatsResponseDto> {
    return this.streamStatsService.getStreamStatistics(query, user)
  }
}
