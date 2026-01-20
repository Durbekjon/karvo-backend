import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Post,
  UseGuards,
} from "@nestjs/common"
import { AddressService } from "./address.service"
import { SaveAddressDto } from "./dto/save-address.dto"
import type { Lang } from "./region.constants"
import { ApiTags } from "@nestjs/swagger"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { I18nLang } from "nestjs-i18n"

@ApiTags("Addresses (Manzillar)")
@Controller("addresses")
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @Get("regions")
  listRegions(@Headers("x-lang") lang: Lang = "uz") {
    return this.addressService.listRegions(lang)
  }

  @Post()
  @UseGuards(JwtAuthGuard) // AuthGuard
  save(
    @Headers("x-client-id") clientId: string,
    @I18nLang() lang: Lang = "uz",
    @Body() dto: SaveAddressDto
  ) {
    if (!clientId)
      throw new BadRequestException("x-client-id header is required")
    return this.addressService.save(clientId, dto, lang)
  }
}
