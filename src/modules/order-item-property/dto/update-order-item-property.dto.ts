import { PartialType } from "@nestjs/swagger"
import { CreateOrderItemPropertyDto } from "./create-order-item-property.dto"

export class UpdateOrderItemPropertyDto extends PartialType(
  CreateOrderItemPropertyDto
) {}
