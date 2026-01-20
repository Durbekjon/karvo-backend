import { Module, forwardRef } from "@nestjs/common"
import { UserService } from "./user.service"
import { UserController } from "./user.controller"
import { TypeOrmModule } from "@nestjs/typeorm"
import { User } from "./entities/user.entity"
import { Seller } from "@modules/seller/entities/seller.entity"
import { Client } from "@modules/client/entities/client.entity"
import { FacebookModule } from "@modules/facebook/facebook.module"
import { AuthUtilsService } from "@modules/auth/auth-utils.service"
import { Operator } from "@modules/operator/entities/operator.entity"

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Seller, Client, Operator]),
    forwardRef(() => FacebookModule),
  ],
  controllers: [UserController],
  providers: [UserService, AuthUtilsService],
  exports: [UserService],
})
export class UserModule {}
