import { ApiProperty } from "@nestjs/swagger"
import { UserResponseDto } from "@modules/user/dto/user-responce.dto"

export class SellerResponseDto {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Seller unique ID'si",
  })
  id: string

  @ApiProperty({
    type: () => UserResponseDto,
    description: "User ma'lumotlari",
  })
  user: UserResponseDto

  @ApiProperty({
    example: 1500000.5,
    description: "Seller balansi",
  })
  balance: number

  @ApiProperty({
    example: "My Store",
    description: "Do'kon nomi",
    required: false,
  })
  storeName?: string

  @ApiProperty({
    example: 25,
    description: "Jami sotuvlar soni",
  })
  totalSales: number

  @ApiProperty({
    example: 3,
    description: "Referral bilan bog'liq faoliyat uchun yig'ilgan tangalar",
  })
  coins: number

  @ApiProperty({
    example: "api_abc123def456ghi789",
    description: "API key",
    required: false,
  })
  apiKey?: string

  @ApiProperty({
    example: "act_123456789",
    description: "Facebook Ad Account ID",
    required: false,
  })
  facebookAdAccountId?: string

  @ApiProperty({
    example: "2025-09-03T14:19:14.062Z",
    description: "Yaratilgan vaqt",
  })
  createdAt: Date

  @ApiProperty({
    example: "2025-09-03T14:19:14.062Z",
    description: "Yangilangan vaqt",
  })
  updatedAt: Date
}
