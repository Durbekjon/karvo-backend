import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsUUID,
  IsArray,
  ValidateNested,
  IsNumber,
  IsOptional,
} from "class-validator"
import { CreateOrderItemDto } from "src/modules/order-item/dto/create-order-item.dto"

export class CreateOrderDto {
  // @ApiProperty({ example: "uuid", description: "Client ID placing the order" })
  // @IsUUID()
  // clientId: string

  @ApiProperty({
    type: [CreateOrderItemDto],
    description: "List of order items",
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[]

  @ApiProperty({
    example: 199.99,
    description:
      "Total price of the order. Optional: can be auto-calculated from items.",
    required: false,
  })
  @IsNumber()
  @IsOptional()
  totalPrice?: number

  @ApiProperty({
    example: "uuid",
    description: "Address ID for the order delivery",
  })
  @IsUUID()
  addressId: string
}
