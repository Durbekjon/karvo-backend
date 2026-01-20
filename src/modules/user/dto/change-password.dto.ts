//@modules/user/dto/change-password.dto.ts
import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsString, MinLength } from "class-validator"

export class ChangePasswordDto {
  @ApiProperty({ example: "old_password_123", description: "Eski parol" })
  @IsString()
  @IsNotEmpty()
  currentPassword: string

  @ApiProperty({
    example: "new_password_123",
    description: "Yangi parol (kamida 6 belgi)",
  })
  @IsString()
  @MinLength(6, { message: "Parol kamida 6 ta belgidan iborat bo‘lishi kerak" })
  newPassword: string
}
