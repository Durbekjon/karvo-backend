import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsUUID,
  IsInt,
  Min,
  IsNumber,
  IsOptional,
  IsArray,
  ValidateNested,
} from "class-validator"
import { CreateOrderItemPropertyDto } from "src/modules/order-item-property/dto/create-order-item-property.dto"

export class CreateOrderItemDto {
  @ApiProperty({ example: "uuid", description: "Product ID" })
  @IsUUID()
  productId: string

  @ApiProperty({ example: 2, description: "Quantity of this product" })
  @IsInt()
  @Min(1)
  quantity: number

  // @ApiProperty({ example: 99.99, description: "Unit price at time of order" })
  // @IsNumber()
  // price: number

  @ApiProperty({
    example: "uuid",
    required: false,
    description: "Referral link ID if purchased via referral",
  })
  @IsUUID()
  @IsOptional()
  referralLinkId?: string


  @ApiProperty({
    example: "134567",
    required: false,
    description: "Referral code if purchased via referral",
  })
  @IsOptional()
  referralCode?: string

  @ApiProperty({
    type: [CreateOrderItemPropertyDto],
    required: false,
    description: "Chosen property values (e.g., size, color)",
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemPropertyDto)
  @IsOptional()
  properties?: CreateOrderItemPropertyDto[]
}
