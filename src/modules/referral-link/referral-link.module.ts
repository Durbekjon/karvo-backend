import { Module } from "@nestjs/common"
import { ReferralLinkService } from "./referral-link.service"
import { ReferralLinkController } from "./referral-link.controller"
import { ProductModule } from "src/modules/product/product.module"
import { TypeOrmModule } from "@nestjs/typeorm"
import { ReferralLink } from "./entities/referral-link.entity"
import { ReferralLinkClick } from "./entities/referral-link-click.entity"
import { Product } from "src/modules/product/entities/product.entity"
import { User } from "@modules/user/entities/user.entity"
import { UserModule } from "@modules/user/user.module"
import { ClientsController } from "./clients/clients.controller"
import { Seller } from "@modules/seller/entities/seller.entity"
import { TelegramBotConnection } from "@modules/account-link/entities/telegram-bot-connection.entity"
import { OrderEventsGateway } from "@modules/order/order-events.gateway"
import { TelegramApiModule } from "@modules/telegram-api/telegram-api.module"
import { StatsModule } from "@modules/stats/stats.module"

@Module({
  controllers: [ReferralLinkController, ClientsController],
  providers: [ReferralLinkService, OrderEventsGateway],
  imports: [
    ProductModule,
    UserModule,
    TelegramApiModule,
    StatsModule,
    TypeOrmModule.forFeature([
      ReferralLink,
      ReferralLinkClick,
      Product,
      Seller,
      User,
      TelegramBotConnection,
    ]),
  ],
  exports: [ReferralLinkService],
})
export class ReferralLinkModule {}
