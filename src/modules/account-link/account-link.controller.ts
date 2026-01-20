import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common"
import { ApiExcludeController, ApiTags } from "@nestjs/swagger"
import { AccountLinkService } from "./account-link.service"
import { ConnectAccountDto } from "./dto/connect-account.dto"
@ApiExcludeController()
@Controller("account-link")
export class AccountLinkController {
  constructor(private readonly accountLinkService: AccountLinkService) {}

  @Post("connect")
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  connect(@Body() dto: ConnectAccountDto) {
    return this.accountLinkService.connect(dto)
  }
}
