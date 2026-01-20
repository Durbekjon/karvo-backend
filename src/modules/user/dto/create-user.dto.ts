// @modules/user/dto/create-user.dto.ts
import { ApiProperty } from "@nestjs/swagger"
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  Matches,
  MinLength,
} from "class-validator"
import { Role } from "@/types/Role"
import { UserStatus } from "@/types/User"

export class CreateUserDto {
  @ApiProperty({
    example: "+998901234567",
    description: "Telefon raqami xalqaro formatda (OTP uchun)",
    required: true,
  })
  @IsNotEmpty({ message: "Telefon raqami bo'sh bo'lmasligi kerak" })
  @IsString({ message: "Telefon raqami matn bo'lishi kerak" })
  @IsPhoneNumber("UZ", {
    message: "Telefon raqami noto'g'ri formatda (+998XXXXXXXXX)",
  })
  @Matches(/^\+998[0-9]{9}$/, {
    message: "Telefon raqami +998XXXXXXXXX formatida bo'lishi kerak",
  })
  phone: string

  @ApiProperty({
    example: "John",
    description: "Foydalanuvchi ismi",
    required: true,
  })
  @IsNotEmpty({ message: "Ism bo'sh bo'lmasligi kerak" })
  @IsString({ message: "Ism matn bo'lishi kerak" })
  @MinLength(3, { message: "Ism kamida 3 ta belgidan iborat bo'lishi kerak" })
  name: string

  @ApiProperty({
    example: "mysecretpassword",
    description: "Foydalanuvchi paroli (auth user uchun)",
  })
  @IsOptional() // Guestlarda bo‘lmaydi
  @IsString()
  @MinLength(6, { message: "Parol kamida 6 ta belgidan iborat bo'lishi kerak" })
  password?: string

  @ApiProperty({
    enum: Role,
    example: Role.CLIENT,
    description: "Foydalanuvchi roli (faqat auth user uchun)",
  })
  @IsOptional()
  @IsEnum(Role)
  role?: Role

  @ApiProperty({
    enum: UserStatus,
    example: UserStatus.GUEST,
    description: "Foydalanuvchi statusi: guest yoki auth",
    required: true,
  })
  @IsNotEmpty({ message: "Status bo'sh bo'lmasligi kerak" })
  @IsEnum(UserStatus, { message: "Status guest yoki auth bo'lishi kerak" })
  status: UserStatus

  @ApiProperty({
    example: "345678901",
    description: "Telegram ID — agar mavjud bo‘lsa",
  })
  @IsOptional()
  @IsString()
  telegramId?: string
}
