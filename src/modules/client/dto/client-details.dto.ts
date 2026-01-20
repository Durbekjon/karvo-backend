import { ApiProperty } from "@nestjs/swagger"
import { OrderResponseDto } from "src/modules/order/dto/order-responce.dto"

export class ClientDetailsDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string

  @ApiProperty({ example: "John Smith" })
  name: string

  @ApiProperty({ example: "+998 99 842 79 79" })
  phone: string

  @ApiProperty({ example: "@johnsmith", required: false })
  telegramHandle?: string

  @ApiProperty({ example: "john@example.com", required: false })
  email?: string

  @ApiProperty({ example: "1990-01-15", required: false })
  birthDate?: Date

  @ApiProperty({ example: "male", enum: ["male", "female"], required: false })
  gender?: "male" | "female"

  @ApiProperty({ example: true })
  isActive: boolean

  @ApiProperty({ example: 5 })
  totalOrders: number

  @ApiProperty({ example: true })
  isVip: boolean

  @ApiProperty({ type: () => [OrderResponseDto] })
  orders: OrderResponseDto[]

  @ApiProperty({ example: "2025-08-26T00:00:00.000Z" })
  createdAt: Date

  @ApiProperty({ example: "2025-08-26T00:00:00.000Z" })
  updatedAt: Date
}
