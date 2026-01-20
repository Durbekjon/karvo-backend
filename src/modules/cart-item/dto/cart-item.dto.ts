import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsUUID,
  IsNumber,
  IsOptional,
  ValidateNested,
  IsArray,
} from "class-validator"
import { CartItemPropertyDto } from "@modules/cart-item-property/dto/cart-item-property.dto"
import { Product } from "@modules/product/entities/product.entity"
import { ReferralLink } from "@modules/referral-link/entities/referral-link.entity"

export class CartItemDto {
  @ApiProperty({ example: "uuid-cartitem-1" })
  @IsUUID()
  id: string

  @ApiProperty({ example: 2 })
  @IsNumber()
  quantity: number

  @ApiProperty({ example: "199.99", required: false })
  @IsOptional()
  priceSnapshot?: string

  @ApiProperty()
  @ValidateNested()
  @Type(() => Product)
  product: Product

  @ApiProperty({ required: false })
  @ValidateNested()
  @Type(() => ReferralLink)
  @IsOptional()
  referralLink?: ReferralLink

  @ApiProperty({ type: [CartItemPropertyDto] })
  @ValidateNested({ each: true })
  @Type(() => CartItemPropertyDto)
  @IsArray()
  properties: CartItemPropertyDto[]
}
