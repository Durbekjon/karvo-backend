import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Req,
  UseGuards,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { Role } from "src/types/Role"
import { RoleGuard } from "src/guards/role.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { UpdateOperatorBalanceDto } from "./dto/update-operator-balance.dto"
import { OperatorService } from "./operator.service"

@ApiTags("Operator")
@Controller({ path: "operator" })
@UseGuards(JwtAuthGuard, RoleGuard)
@ApiBearerAuth("access-token")
export class OperatorController {
  constructor(private readonly operatorService: OperatorService) {}

  @Get("me/balance")
  @Roles(Role.OPERATOR)
  @ApiOperation({ summary: "Get my balance (operator only)" })
  async getMyBalance(@Req() req: any) {
    const userId = req.user?.userId
    return this.operatorService.getMyBalance(userId)
  }

  @Patch(":id/balance")
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: "Update operator balance (admin only)" })
  async updateBalance(
    @Param("id") userId: string,
    @Body() dto: UpdateOperatorBalanceDto
  ) {
    const updated = await this.operatorService.updateBalance(
      userId,
      dto.amount
    )
    return { id: updated.id, balance: updated.balance }
  }

  @Get("me")
  @Roles(Role.OPERATOR)
  @ApiOperation({ summary: "Get my information (operator only)" })
  async getMyInformation(@Req() req: any) {
    const userId = req.user?.userId
    return this.operatorService.getMyInformation(userId)
  }
}
