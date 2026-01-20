import { ApiProperty } from "@nestjs/swagger"

export class AddressResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string

  @ApiProperty({ example: "Toshkent shahar" })
  city: string

  @ApiProperty({ example: "Yunusobod tumani", required: false })
  district?: string

  @ApiProperty({ example: "Chilonzor ko'chasi 12", required: false })
  street?: string

  @ApiProperty({ example: "100000", required: false })
  postalCode?: string

  @ApiProperty({ example: true })
  isPrimary: boolean

  @ApiProperty({ example: "2025-08-26T00:00:00.000Z" })
  createdAt: Date

  @ApiProperty({ example: "2025-08-26T00:00:00.000Z" })
  updatedAt: Date
}
