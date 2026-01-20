import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { CompetitionService } from "./competition.service"
import { CompetitionController } from "./competition.controller"
import { CompetitionIntegrationService } from "./services/competition-integration.service"
import { CompetitionSchedulerService } from "./services/competition-scheduler.service"
import { Competition } from "./entities/competition.entity"
import { CompetitionPrize } from "./entities/competition-prize.entity"
import { CompetitionParticipant } from "./entities/competition-participant.entity"
import { Seller } from "@modules/seller/entities/seller.entity"
import { Order } from "@modules/order/entities/order.entity"
import { OrderItem } from "@modules/order-item/entities/order-item.entity"
import { UserModule } from "@modules/user/user.module"

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Competition,
      CompetitionPrize,
      CompetitionParticipant,
      Seller,
      Order,
      OrderItem,
    ]),
    UserModule,
  ],
  controllers: [CompetitionController],
  providers: [
    CompetitionService,
    CompetitionIntegrationService,
    CompetitionSchedulerService,
  ],
  exports: [CompetitionService, CompetitionIntegrationService],
})
export class CompetitionModule {}
