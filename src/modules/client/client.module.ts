import { Module } from "@nestjs/common"
import { ClientService } from "./client.service"
import { ClientController } from "./client.controller"
import { Client } from "./entities/client.entity"
import { User } from "@modules/user/entities/user.entity"
import { TypeOrmModule } from "@nestjs/typeorm"
import { AddressModule } from "@modules/address/address.module"
import { UserModule } from "@modules/user/user.module"
import { Order } from "@modules/order/entities/order.entity"

@Module({
  controllers: [ClientController],
  providers: [ClientService],
  imports: [
    TypeOrmModule.forFeature([Client, User, Order]),
    AddressModule,
    UserModule,
  ],
})
export class ClientModule {}
