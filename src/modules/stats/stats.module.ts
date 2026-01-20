import { Module } from "@nestjs/common"
import { StatsService } from "./stats.service"
import { StatsController } from "./stats.controller"
import { StreamStatsService } from "./stream-stats.service"
import { StreamStatsController } from "./stream-stats.controller"
import { StatsCacheService } from "./stats-cache.service"

import { UserModule } from "@modules/user/user.module"
import { TypeOrmModule } from "@nestjs/typeorm"
import { User } from "@modules/user/entities/user.entity"
import { Order } from "@modules/order/entities/order.entity"
import { Product } from "@modules/product/entities/product.entity"
import { OrderItem } from "@modules/order-item/entities/order-item.entity"
import { ReferralLink } from "@modules/referral-link/entities/referral-link.entity"
import { Client } from "@modules/client/entities/client.entity"
import { Seller } from "@modules/seller/entities/seller.entity"

@Module({
  controllers: [StatsController, StreamStatsController],
  providers: [StatsService, StreamStatsService, StatsCacheService],
  imports: [
    TypeOrmModule.forFeature([
      User,
      Order,
      Product,
      OrderItem,
      ReferralLink,
      Client,
      Seller,
    ]),
    UserModule,
  ],
  exports: [StatsService, StreamStatsService, StatsCacheService],
})
export class StatsModule {}
