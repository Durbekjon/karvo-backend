import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
} from "@nestjs/common"
import { CoinsService } from "./coins.service"
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { Role } from "@/types/Role"
import { RoleGuard } from "@/guards/role.guard"
import { Roles } from "@/common/decorators/roles.decorator"

@ApiTags("Coins")
@Controller("coins")
@UseGuards(JwtAuthGuard, RoleGuard)
@ApiBearerAuth("access-token")
export class CoinsController {
  constructor(private readonly coinsService: CoinsService) {}

  @Patch(":sellerId")
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: "Set coins of a seller by ID" })
  async setSellerCoins(
    @Param("sellerId") sellerId: string,
    @Body() body: { coins: number }
  ) {
    const updated = await this.coinsService.setSellerCoins(
      sellerId,
      body?.coins ?? 0
    )
    return { id: updated.id, coins: updated.coins }
  }

  @Get("top")
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: "Get top sellers by coins" })
  async getTopSellers(@Query("limit") limit?: string) {
    const parsed = limit ? parseInt(limit) : undefined
    const sellers = await this.coinsService.getTopSellersByCoins(parsed)
    return sellers.map((s) => ({
      id: s.id,
      name: s.user?.name,
      phone: s.user?.phone,
      coins: s.coins,
      createdAt: s.createdAt,
    }))
  }
}
