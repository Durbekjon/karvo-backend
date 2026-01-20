//src/order/order.module.ts
import { Module, forwardRef } from "@nestjs/common"
import { OrderService } from "./order.service"

import { TypeOrmModule } from "@nestjs/typeorm"
import { Order } from "./entities/order.entity"
import { Client } from "@modules/client/entities/client.entity"
import { Product } from "src/modules/product/entities/product.entity"
import { ReferralLink } from "@modules/referral-link/entities/referral-link.entity"
import { ReferralLinkClick } from "@modules/referral-link/entities/referral-link-click.entity"
import { User } from "@modules/user/entities/user.entity"
import { OrderItem } from "@modules/order-item/entities/order-item.entity"
import { OrderController, PublicOrderController } from "./order.controller"
import { UserModule } from "@modules/user/user.module"
import { GuestController } from "./guest/guest.controller"
import { AuthModule } from "@modules/auth/auth.module"
import { GatewaysModule } from "src/gateways/gateways.module"
import { Seller } from "@modules/seller/entities/seller.entity"
import { OrderEventsGateway } from "./order-events.gateway"
import { TelegramBotConnection } from "@modules/account-link/entities/telegram-bot-connection.entity"
import { Address } from "@modules/address/entities/address.entity"
import { Settings } from "src/modules/settings/entities/settings.entity"
import { Operator } from "src/modules/operator/entities/operator.entity"
import { SettingsModule } from "src/modules/settings/settings.module"
import { OrderRepository } from "./repositories/order.repository"
import { OrderStatusService } from "./services/order-status.service"
import { OrderSettlementService } from "./services/order-settlement.service"
import { OrderReadService } from "./services/order-read.service"
import { TransactionHelper } from "@/common/transaction/transaction.helper"
import { TelegramApiModule } from "@modules/telegram-api/telegram-api.module"
import { OrderRequestModule } from "@modules/order-request/order-request.module"
import { CompetitionModule } from "@modules/competition/competition.module"
import { StatsModule } from "@modules/stats/stats.module"
import { OrderLogsModule } from "@modules/order-logs/order-logs.module"
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      Client,
      ReferralLink,
      ReferralLinkClick,
      Product,
      User,
      OrderItem,
      Seller,
      TelegramBotConnection,
      Address,
      Settings,
      Operator,
    ]),
    UserModule,
    AuthModule,
    forwardRef(() => GatewaysModule),
    SettingsModule,
    TelegramApiModule,
    OrderRequestModule,
    forwardRef(() => CompetitionModule),
    StatsModule,
    OrderLogsModule,
  ],
  controllers: [OrderController, PublicOrderController, GuestController],
  providers: [
    OrderService,
    OrderEventsGateway,
    OrderRepository,
    OrderStatusService,
    OrderSettlementService,
    OrderReadService,
    TransactionHelper,
  ],
  exports: [OrderService, OrderEventsGateway, OrderRepository],
})
export class OrderModule {}
