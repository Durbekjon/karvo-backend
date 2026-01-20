import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { CoinsController } from "./coins.controller"
import { CoinsService } from "./coins.service"
import { Seller } from "@modules/seller/entities/seller.entity"
import { UserModule } from '@modules/user/user.module';
import { AuthModule } from "@modules/auth/auth.module"

@Module({
  imports: [UserModule, AuthModule, TypeOrmModule.forFeature([Seller])],
  controllers: [CoinsController],
  providers: [CoinsService],
  exports: [CoinsService],
})
export class CoinsModule {}
