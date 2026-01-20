import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  Query,
  UseInterceptors,
} from "@nestjs/common"
import { ReferralLinkService } from "./referral-link.service"
import { CreateReferralLinkDto } from "./dto/create-referral-link.dto"
import { UpdateReferralLinkDto } from "./dto/update-referral-link.dto"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { RoleGuard } from "src/guards/role.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { Role } from "src/types/Role"
import { User } from "src/common/decorators/user.decorator"
import {
  ApiBearerAuth,
  ApiResponse,
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiParam,
} from "@nestjs/swagger"
import { ReferralLink } from "./entities/referral-link.entity"
import { AuthenticatedRequest } from "src/types/AuthentificatedRequest"
import { Paginated } from "src/common/decorators/paginator.decorator"
import { PaginationInterceptor } from "src/interceptors/pagination/pagination.interceptor"
import { I18nLang } from "nestjs-i18n"
import { Lang } from "src/types/Lang"

@ApiTags("Referral Links")
@Controller("referral-link")
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(Role.ADMIN, Role.SELLER)
@ApiBearerAuth("access-token")
export class ReferralLinkController {
  constructor(private readonly referralLinkService: ReferralLinkService) {}

  @Roles(Role.SELLER)
  @ApiOperation({ description: "Telegram bot orqali reklama postini olish" })
  @ApiParam({
    name: "refId",
    required: true,
    description: "Referral link ID",
    type: String,
  })
  @Post(":refId/ads")
  getAds(@Param("refId") refId: string, @Req() req: AuthenticatedRequest, @Query("lang") lang: Lang) {
    const user = req.user.userId
    return this.referralLinkService.sentADtoTelegramBot(user, refId, lang ?? Lang.UZ)
  }

  @Post()
  @ApiOperation({
    summary: "Referral link yaratish",
    description: "Yangi referral link yaratish",
  })
  @ApiResponse({
    description: "created referal link",
    type: ReferralLink,
    status: 201,
  })
  create(
    @Body() createReferralLinkDto: CreateReferralLinkDto,
    @Req() req: AuthenticatedRequest,
    @Query("lang") lang?: Lang
  ) {
    const user = req.user
    return this.referralLinkService.create(createReferralLinkDto, user, lang ?? Lang.uz)
  }
  // // @Roles(Role.ADMIN)
  @Get("/admin")
  @ApiOperation({
    summary: "Barcha referral link'lar (Admin)",
    description: "Admin uchun barcha referral link'lar ro'yxati",
  })
  @ApiQuery({
    name: "lang",
    required: false,
    description: "Til (uz, ru, en) - agar berilmasa 3 ta tilda qaytaradi",
    example: "uz",
  })
  findAll(@Query("lang") lang?: string) {
    return this.referralLinkService.findAll(lang)
  }

  @Roles(Role.SELLER)
  @Get()
  @UseInterceptors(PaginationInterceptor)
  @Paginated(ReferralLink)
  @ApiOperation({ summary: "Get my referral links (Seller)" })
  @ApiQuery({ name: "page", required: false, type: Number, example: 1 })
  @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
  findManagerLinks(
    @User() user: { userId: string; role: Role },
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 10
  ) {
    return this.referralLinkService.findManagerLink(user, page, limit)
  }

  @Get("/admin/:sellerId")
  @Roles(Role.ADMIN)
  @Paginated()
  findSellerLinks(
    @Param("sellerId") sellerId: string,
    @I18nLang() lang: string,
    @Query("page") page: number,
    @Query("limit") limit: number
  ) {
    return this.referralLinkService.findBySellerId(sellerId, lang, page, limit)
  }

  @Roles(Role.ADMIN, Role.SELLER)
  @Get(":id")
  findOne(
    @Param("id") id: string,
    @User() user: { userId: string; role: Role }
  ) {
    return this.referralLinkService.findOne(id, user)
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() updateReferralLinkDto: UpdateReferralLinkDto,
    @User() user: { userId: string; role: Role }
  ) {
    return this.referralLinkService.update(id, updateReferralLinkDto, user)
  }
  @Delete("/admin/:id")
  @Roles(Role.ADMIN)
  deleteByAdmin(@Param("id") id: string) {
    return this.referralLinkService.deleteReferralLinkAsAdminById(id)
  }
  @Delete(":id")
  remove(
    @Param("id") id: string,
    @User() user: { userId: string; role: Role }
  ) {
    return this.referralLinkService.remove(id, user)
  }
}
