import { Module } from "@nestjs/common"
import { SellerService } from "./seller.service"
import { SellerController } from "./seller.controller"
import { SellerStatsController } from "./seller-stats.controller"
import { SellerStatsService } from "./seller-stats.service"
import { User } from "src/common/decorators/user.decorator"
import { UserModule } from "@modules/user/user.module"
import { Seller } from "./entities/seller.entity"
import { TypeOrmModule } from "@nestjs/typeorm"
import { Or } from "typeorm"
import { Order } from "src/modules/order/entities/order.entity"
import { OrderItem } from "src/modules/order-item/entities/order-item.entity"
import { ReferralLink } from "src/modules/referral-link/entities/referral-link.entity"
import { WithdrawRequest } from "@/modules/transaction/entities/withdraw-request.entity"
import { Transaction } from "@/modules/transaction/entities/transaction.entity"
import { MobileController } from "./mobile/mobile.controller"
import { OrderRequestModule } from "@modules/order-request/order-request.module"

@Module({
  controllers: [SellerController, SellerStatsController, MobileController],
  providers: [SellerService, SellerStatsService],
  imports: [
    UserModule,
    OrderRequestModule,
    TypeOrmModule.forFeature([
      Seller,
      OrderItem,
      ReferralLink,
      WithdrawRequest,
      Transaction,
    ]),
  ],
})
export class SellerModule {}
