import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsUUID, ValidateNested } from "class-validator"
import { PropertyValueDto } from "src/modules/property-value/dto/property-value.dto"
import { PropertyValue } from "src/modules/property-value/entities/property-value.entity"

export class CartItemPropertyDto {
  @ApiProperty({ example: "uuid-cartitemprop-1" })
  @IsUUID()
  id: string

  @ApiProperty({ example: "Color" })
  @ValidateNested()
  @Type(() => PropertyValueDto)
  value: PropertyValueDto
}
