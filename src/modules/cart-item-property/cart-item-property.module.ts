import { Module } from "@nestjs/common"
import { CartItemPropertyService } from "./cart-item-property.service"
import { CartItemPropertyController } from "./cart-item-property.controller"

@Module({
  controllers: [CartItemPropertyController],
  providers: [CartItemPropertyService],
})
export class CartItemPropertyModule {}
