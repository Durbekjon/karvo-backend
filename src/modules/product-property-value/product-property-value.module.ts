import { Module } from "@nestjs/common"
import { ProductPropertyValueService } from "./product-property-value.service"
import { ProductPropertyValueController } from "./product-property-value.controller"

@Module({
  controllers: [ProductPropertyValueController],
  providers: [ProductPropertyValueService],
})
export class ProductPropertyValueModule {}
