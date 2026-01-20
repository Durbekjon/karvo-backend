import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
  Req,
  Patch,
  Param,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger"
import { TransactionService } from "./transaction.service"
import { CreateWithdrawDto } from "./dto/create-withdraw.dto"
import { WithdrawListQueryDto, ListQueryDto } from "./dto/query.dto"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { RoleGuard } from "src/guards/role.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { Role } from "src/types/Role"
import { Paginated } from "src/common/decorators/paginator.decorator"
import { PaginationInterceptor } from "src/interceptors/pagination/pagination.interceptor"
import { WithdrawStatusParamDto } from "./dto/update-withdraw.dto"

@ApiTags("Transactions")
@Controller("transaction")
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @ApiOperation({ summary: "Create withdraw request (Seller)" })
  @ApiBearerAuth("access-token")
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SELLER)
  @Post("withdraw")
  createWithdraw(@Body() dto: CreateWithdrawDto, @Req() req: any) {
    const uid = req?.user?.userId
    return this.transactionService.createWithdraw(uid, dto)
  }

  @ApiOperation({ summary: "Get all withdraw requests" })
  @ApiBearerAuth("access-token")
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN, Role.OPERATOR, Role.SELLER)
  @UseInterceptors(PaginationInterceptor)
  @Paginated()
  @Get("withdraw")
  getWithdraws(@Query() query: WithdrawListQueryDto, @Req() req: any) {
    const user = req?.user as { userId: string; role: Role }
    return this.transactionService.listWithdraws(query, user)
  }

  @ApiOperation({ summary: "Get transaction history" })
  @ApiBearerAuth("access-token")
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN, Role.OPERATOR, Role.SELLER)
  @UseInterceptors(PaginationInterceptor)
  @Paginated()
  @Get("history")
  getHistory(@Query() query: ListQueryDto, @Req() req: any) {
    const user = req?.user as { userId: string; role: Role }
    return this.transactionService.listHistory(query, user)
  }

  @ApiOperation({ summary: "Get seller's withdrawals (admin/operator)" })
  @ApiBearerAuth("access-token")
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN, Role.OPERATOR)
  @Get("withdraw/:sellerId")
  getWithdrawsBySellerId(@Param("sellerId") sellerId: string) {
    return this.transactionService.getWithdrawsBySellerId(sellerId)
  }

  @ApiOperation({ summary: "Update withdraw status (admin/operator)" })
  @ApiBearerAuth("access-token")
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN, Role.OPERATOR)
  @Patch("withdraw/:id/:status")
  updateWithdraw(@Param() params: WithdrawStatusParamDto) {
    return this.transactionService.updateWithdrawStatus(
      params.id,
      params.status
    )
  }
}
