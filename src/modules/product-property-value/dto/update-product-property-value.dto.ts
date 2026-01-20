import { PartialType } from "@nestjs/swagger"
import { CreateProductPropertyValueDto } from "./create-product-property-value.dto"

export class UpdateProductPropertyValueDto extends PartialType(
  CreateProductPropertyValueDto
) {
  id?: string
}
