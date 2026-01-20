import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsUUID, ValidateNested, IsArray, IsString } from "class-validator"
import { CartItemDto } from "@modules/cart-item/dto/cart-item.dto"
import { CartItem } from "@modules/cart-item/entities/cart-item.entity"
import { User } from "@modules/user/entities/user.entity"

export class CartResponseDto {
  @ApiProperty({ example: "uuid-cart-123" })
  @IsUUID()
  id: string

  @ApiProperty()
  @ValidateNested()
  @Type(() => User)
  user: User

  @ApiProperty({ type: () => [CartItemDto] })
  @ValidateNested({ each: true })
  @IsArray()
  items: CartItemDto[]

  @ApiProperty({ example: "2025-08-11T12:00:00.000Z" })
  @IsString()
  createdAt: string

  @ApiProperty({ example: 3 })
  totalItems: number

  @ApiProperty({ example: 16500000.0 })
  totalPrice: number

  @ApiProperty({ example: "2025-08-11T12:00:00.000Z" })
  @IsString()
  updatedAt: string
}
