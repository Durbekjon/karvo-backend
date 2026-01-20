import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { OrderRequest } from "./entities/order-request.entity"
import { OrderRequestService } from "./order-request.service"
import { OrderRequestMigrationService } from "./order-request-migration.service"
import { OrderRequestInitService } from "./order-request-init.service"
import { Order } from "src/modules/order/entities/order.entity"
import { OrderItem } from "src/modules/order-item/entities/order-item.entity"
import { Seller } from "src/modules/seller/entities/seller.entity"

@Module({
  imports: [TypeOrmModule.forFeature([OrderRequest, Order, OrderItem, Seller])],
  providers: [OrderRequestService, OrderRequestMigrationService, OrderRequestInitService],
  exports: [OrderRequestService, OrderRequestMigrationService],
})
export class OrderRequestModule {}
