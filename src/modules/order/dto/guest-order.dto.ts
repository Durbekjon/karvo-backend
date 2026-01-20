import { ApiProperty } from "@nestjs/swagger"
import { IsString, IsOptional, IsArray, ValidateNested } from "class-validator"
import { Type } from "class-transformer"
import { SaveAddressDto } from "@modules/address/dto/save-address.dto"
import { CreateOrderItemDto } from "src/modules/order-item/dto/create-order-item.dto"

export class GuestOrderDto {
  @ApiProperty({
    example: "John Doe",
    description: "Foydalanuvchi to'liq ismi",
  })
  @IsString()
  name: string

  @ApiProperty({
    example: "+998901234567",
    description: "Foydalanuvchi telefon raqami",
  })
  @IsString()
  phone: string

  @ApiProperty({
    type: SaveAddressDto,
    required: false,
    description: "Yetkazib berish manzili (ixtiyoriy, agar mavjud bo'lsa)",
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => SaveAddressDto)
  address?: SaveAddressDto

  @ApiProperty({
    type: [CreateOrderItemDto],
    description: "Buyurtma qilinadigan mahsulotlar ro'yxati",
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[]
}
