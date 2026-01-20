import { ApiProperty } from "@nestjs/swagger"
import { AddressResponseDto } from "@modules/address/dto/address-responce.dto"
import { CartResponseDto } from "@modules/cart/dto/cart.dto"
import { OrderResponseDto } from "@modules/order/dto/order-responce.dto"

export class ClientResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string

  @ApiProperty({ example: "John Doe" })
  name: string

  @ApiProperty({ example: "+998901234567" })
  phone: string

  @ApiProperty({ example: "john@example.com", required: false })
  email?: string

  @ApiProperty({
    example: "Toshkent shahar, Yunusobod tumani",
    required: false,
  })
  defaultAddress?: string

  @ApiProperty({ example: "+998901234568", required: false })
  secondaryPhone?: string

  @ApiProperty({ example: "1990-01-15", required: false })
  birthDate?: Date

  @ApiProperty({ example: "male", enum: ["male", "female"], required: false })
  gender?: "male" | "female"

  @ApiProperty({ example: true })
  isActive: boolean

  @ApiProperty({ type: () => [OrderResponseDto] })
  orders: OrderResponseDto[]

  @ApiProperty({ type: () => [AddressResponseDto] })
  addresses: AddressResponseDto[]

  @ApiProperty({ type: () => CartResponseDto })
  cart: CartResponseDto

  @ApiProperty({ example: 3 })
  totalOrders: number

  @ApiProperty({ example: true })
  isVip: boolean

  @ApiProperty({ example: "2025-08-26T00:00:00.000Z" })
  createdAt: Date

  @ApiProperty({ example: "2025-08-26T00:00:00.000Z" })
  updatedAt: Date
}
