import { ApiProperty } from "@nestjs/swagger"
import { OrderItemResponseDto } from "src/modules/order-item/dto/order-item-responce.dto"

export class OrderResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string

  @ApiProperty({ example: "Qabul qilindi" })
  status: string

  @ApiProperty({ example: 199.99 })
  totalPrice: number

  @ApiProperty({ type: () => [OrderItemResponseDto] })
  items: OrderItemResponseDto[]

  @ApiProperty({ example: "2025-08-26T00:00:00.000Z" })
  createdAt: Date
}
