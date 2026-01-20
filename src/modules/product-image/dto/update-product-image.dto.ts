import { ApiProperty, PartialType } from "@nestjs/swagger"
import { CreateProductImageDto } from "./create-product-image.dto"
import { IsOptional, IsString } from "class-validator"

export class UpdateProductImageDto extends PartialType(CreateProductImageDto) {
  @ApiProperty({ example: "Id of existing images", required: false })
  @IsOptional()
  @IsString()
  id?: string
}
