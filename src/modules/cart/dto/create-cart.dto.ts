import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import {
  IsString,
  IsUUID,
  IsInt,
  Min,
  IsOptional,
  IsArray,
  ArrayNotEmpty,
  ArrayUnique,
} from "class-validator"

export class AddToCartDto {
  @ApiProperty({
    description: "ID of the product to add",
    example: "uuid-product-123",
  })
  @IsUUID()
  productId: string

  @ApiProperty({
    description: "Quantity of the product to add",
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  quantity: number

  @ApiPropertyOptional({
    description: "Referral link ID if any",
    example: "uuid-referral-456",
  })
  @IsOptional()
  @IsUUID()
  referralLinkId?: string

  // @ApiPropertyOptional({
  //   description: "Referral link ID if any",
  //   example: "uuid-referral-456",
  // })
  // @IsOptional()
  // lastModified?: string

  @ApiPropertyOptional({
    description: "Array of selected property value IDs for the product",
    example: ["uuid-propval-1", "uuid-propval-2"],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID("all", { each: true })
  propertyValueIds?: string[]
}
