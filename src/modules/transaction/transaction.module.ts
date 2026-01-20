import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { TransactionService } from "./transaction.service"
import { TransactionController } from "./transaction.controller"
import { WithdrawRequest } from "./entities/withdraw-request.entity"
import { Transaction } from "./entities/transaction.entity"
import { Seller } from "@modules/seller/entities/seller.entity"
import { User } from "@modules/user/entities/user.entity"
import { UserModule } from "@modules/user/user.module"

@Module({
  imports: [
    TypeOrmModule.forFeature([WithdrawRequest, Transaction, Seller, User]),
    UserModule,
  ],
  controllers: [TransactionController],
  providers: [TransactionService],
})
export class TransactionModule {}
