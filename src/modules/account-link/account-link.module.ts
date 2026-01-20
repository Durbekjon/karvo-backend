import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { AccountLinkService } from "./account-link.service"
import { AccountLinkController } from "./account-link.controller"
import { TelegramBotConnection } from "./entities/telegram-bot-connection.entity"
import { UserModule } from "@modules/user/user.module"
import { Seller } from "@modules/seller/entities/seller.entity"
import { User } from "@modules/user/entities/user.entity"

@Module({
  imports: [
    TypeOrmModule.forFeature([TelegramBotConnection, Seller, User]),
    UserModule,
  ],
  controllers: [AccountLinkController],
  providers: [AccountLinkService],
  exports: [AccountLinkService],
})
export class AccountLinkModule {}
