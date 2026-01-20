import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { TelegramController } from "./telegram.controller"
import { TelegramService } from "./telegram.service"
import { ConfigModule } from "@nestjs/config"
import { Seller } from "@modules/seller/entities/seller.entity"
import { User } from "@modules/user/entities/user.entity"
import { Transaction } from "@modules/transaction/entities/transaction.entity"
import { WithdrawRequest } from "@modules/transaction/entities/withdraw-request.entity"
import { OrderItem } from "@modules/order-item/entities/order-item.entity"
import { Order } from "@modules/order/entities/order.entity"
import { TelegramBotConnection } from "@modules/account-link/entities/telegram-bot-connection.entity"
import { ReferralLink } from "@modules/referral-link/entities/referral-link.entity"
import { ReferralLinkClick } from "@modules/referral-link/entities/referral-link-click.entity"

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([
      Seller,
      User,
      Transaction,
      WithdrawRequest,
      OrderItem,
      Order,
      TelegramBotConnection,
      ReferralLink,
      ReferralLinkClick,
    ]),
  ],
  controllers: [TelegramController],
  providers: [TelegramService],
  exports: [TelegramService],
})
export class TelegramModule {}
