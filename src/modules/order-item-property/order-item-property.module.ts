import { Module } from "@nestjs/common"
import { OrderItemPropertyService } from "./order-item-property.service"
import { OrderItemPropertyController } from "./order-item-property.controller"

@Module({
  controllers: [OrderItemPropertyController],
  providers: [OrderItemPropertyService],
})
export class OrderItemPropertyModule {}
