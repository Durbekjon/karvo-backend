import { Body, Controller, Post } from "@nestjs/common"
import { ApiOperation, ApiBody, ApiResponse } from "@nestjs/swagger"
import { OrderService } from "../order.service"
import { GuestOrderDto } from "../dto/guest-order.dto"
import { I18nLang } from "nestjs-i18n"
import { LoginResponseDto } from "@modules/auth/dto/auth-response.dto"

@Controller("guest")
export class GuestController {
  constructor(private readonly orderService: OrderService) {}

  @Post("order/one-click")
  @ApiOperation({ summary: "Create a one-click guest order" })
  @ApiBody({ type: GuestOrderDto })
  @ApiResponse({ type: LoginResponseDto })
  async createGuestOrder(@Body() dto: GuestOrderDto, @I18nLang() lang: string) {
    return this.orderService.createGuestOrder(dto, lang)
  }
}
