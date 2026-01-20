import { PartialType } from "@nestjs/swagger"
import { CreateCartItemPropertyDto } from "./create-cart-item-property.dto"

export class UpdateCartItemPropertyDto extends PartialType(
  CreateCartItemPropertyDto
) {}
