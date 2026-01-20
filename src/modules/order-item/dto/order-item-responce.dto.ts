import { ApiProperty } from "@nestjs/swagger"
import { OrderItemPropertyResponseDto } from "src/modules/order-item-property/dto/oreder-item-property-responce.dto"

export class OrderItemResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string

  @ApiProperty({ example: "02793b4d-a6dc-4b9d-b242-573bf46be53e" })
  productId: string

  @ApiProperty({ example: 2 })
  quantity: number

  @ApiProperty({ example: 5500000.0 })
  price: number

  @ApiProperty({ example: 11000000.0 })
  subtotal: number

  @ApiProperty({ type: () => [OrderItemPropertyResponseDto] })
  properties: OrderItemPropertyResponseDto[]

  @ApiProperty({
    example: "21eeffda-5e42-4bb9-af60-205f5ccd62c8",
    required: false,
  })
  referralLinkId?: string
}
