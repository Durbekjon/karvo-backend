import { Module, OnModuleInit } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Settings } from './entities/settings.entity'
import { SettingsService } from './settings.service'
import { SettingsController } from "./settings.controller"
import { AuthModule } from "../auth/auth.module"
import { UserService } from "../user/user.service"
import { User } from "../user/entities/user.entity"
import { Seller } from "../seller/entities/seller.entity"
import { Client } from "../client/entities/client.entity"
import { Operator } from "../operator/entities/operator.entity"
import { FacebookModule } from "../facebook/facebook.module"

@Module({
  imports: [
    TypeOrmModule.forFeature([Settings, User, Seller, Client, Operator]),
    AuthModule,
    FacebookModule,
  ],
  controllers: [SettingsController],
  providers: [SettingsService, UserService],
  exports: [SettingsService],
})
export class SettingsModule implements OnModuleInit {
  constructor(private readonly settingsService: SettingsService) {}
  async onModuleInit() {
    await this.settingsService.ensureSingleton()
  }
}


