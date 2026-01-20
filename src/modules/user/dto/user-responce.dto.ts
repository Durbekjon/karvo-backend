//@modules/user/dto/user-response.dto.ts
import { ApiProperty } from "@nestjs/swagger"
import { Role } from "@/types/Role"
import { UserStatus } from "@/types/User"

export class UserResponseDto {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Foydalanuvchi unique ID'si",
  })
  id: string

  @ApiProperty({
    example: "+998901234567",
    description: "Telefon raqami",
  })
  phone: string

  @ApiProperty({
    example: "Dilmurod Karimov",
    description: "Foydalanuvchi to'liq ismi",
  })
  name: string

  @ApiProperty({
    enum: Role,
    example: Role.CLIENT,
  })
  role: Role

  @ApiProperty({
    enum: UserStatus,
    example: UserStatus.AUTH,
  })
  status: UserStatus

  @ApiProperty({
    example: "1234567890",
    description: "Telegram ID",
    required: false,
  })
  telegramId?: string

  @ApiProperty({
    example: true,
    description: "Foydalanuvchi faolmi",
  })
  isActive: boolean

  @ApiProperty({
    example: "api_abc123def456ghi789",
    description: "API key (faqat seller lar uchun)",
    required: false,
  })
  apiKey?: string

  @ApiProperty({ description: "Yaratilgan vaqt" })
  createdAt: Date

  @ApiProperty({ description: "Yangilangan vaqt" })
  updatedAt: Date
}
