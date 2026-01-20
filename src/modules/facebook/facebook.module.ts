import { Module, forwardRef } from "@nestjs/common"
import { FacebookService } from "./facebook.service"
import { FacebookController } from "./facebook.controller"
import { FacebookWebhookController } from "./facebook-webhook.controller"
import { FacebookLeadsController } from "./facebook-leads.controller"
import { FacebookWebhookService } from "./facebook-webhook.service"
import { FacebookLeadsService } from "./facebook-leads.service"
import { TypeOrmModule } from "@nestjs/typeorm"
import { Seller } from "@modules/seller/entities/seller.entity"
import { FacebookLead } from "./entities/facebook-lead.entity"
import { ReferralLink } from "src/modules/referral-link/entities/referral-link.entity"
import { ConfigModule } from "@nestjs/config"
import { UserModule } from "@modules/user/user.module"

@Module({
  imports: [
    TypeOrmModule.forFeature([Seller, FacebookLead, ReferralLink]),
    ConfigModule,
    forwardRef(() => UserModule),
  ],
  controllers: [
    FacebookController,
    FacebookWebhookController,
    FacebookLeadsController,
  ],
  providers: [FacebookService, FacebookWebhookService, FacebookLeadsService],
  exports: [FacebookService, FacebookWebhookService, FacebookLeadsService],
})
export class FacebookModule {}
