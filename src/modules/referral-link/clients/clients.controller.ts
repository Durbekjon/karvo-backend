import { Controller, Get, Param, Req, UseGuards } from "@nestjs/common"
import { ReferralLinkService } from "../referral-link.service"
import { I18nLang } from "nestjs-i18n"
import { Lang } from "src/types/Lang"
import { ApiBearerAuth } from "@nestjs/swagger"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { AuthenticatedRequest } from "src/types/AuthentificatedRequest"

@Controller("clients")
@ApiBearerAuth("access-token")
@UseGuards(JwtAuthGuard)
export class ClientsController {
  constructor(private readonly referralLinkService: ReferralLinkService) {}

  @Get("/:linkId")
  getLink(@Param("linkId") linkId: string, @I18nLang() lang: Lang) {
    return this.referralLinkService.findLinkForClient(linkId, lang)
  }
}
