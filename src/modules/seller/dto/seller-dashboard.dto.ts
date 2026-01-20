import { ApiProperty } from "@nestjs/swagger"

export class SellerDashboardDto {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Seller ID",
  })
  id: string

  @ApiProperty({
    example: "John Smith",
    description: "Sotuvchi ismi",
  })
  name: string

  @ApiProperty({
    example: "@johnsmith",
    description: "Telegram username",
  })
  telegramUsername?: string

  @ApiProperty({
    example: "+998 99 842 79 79",
    description: "Telefon raqami",
  })
  phone: string

  @ApiProperty({
    example: 1657000,
    description: "Jarayonda bo'lgan summa (so'm)",
  })
  inProgress: number

  @ApiProperty({
    example: 1657000,
    description: "Balans (so'm)",
  })
  balance: number

  @ApiProperty({
    example: 6500000,
    description: "To'lab berilgan summa (so'm)",
  })
  totalPaid: number

  @ApiProperty({
    example: 25,
    description: "Jami sotuvlar soni",
  })
  totalSales: number

  @ApiProperty({
    example: "My Store",
    description: "Do'kon nomi",
    required: false,
  })
  storeName?: string

  @ApiProperty({
    example: "2023-12-01T10:00:00Z",
    description: "Ro'yxatdan o'tgan vaqt",
  })
  createdAt: Date
}
