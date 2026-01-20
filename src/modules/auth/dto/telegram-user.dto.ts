import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator"

export class TelegramUserDto {
  @ApiProperty({ description: "Telegram numeric user id", example: 123456789 })
  @IsNumber()
  id: number

  @ApiProperty({ example: "John" })
  @IsString()
  @IsNotEmpty()
  first_name: string

  @ApiPropertyOptional({ example: "Doe" })
  @IsOptional()
  @IsString()
  last_name?: string

  @ApiPropertyOptional({ example: "johndoe" })
  @IsOptional()
  @IsString()
  username?: string

  @ApiPropertyOptional({ example: "https://t.me/i/userpic.jpg" })
  @IsOptional()
  @IsString()
  photo_url?: string

  @ApiProperty({ description: "Unix time (seconds)", example: 1728392012 })
  @IsInt()
  auth_date: number

  @ApiProperty({ description: "Telegram provided HMAC hash", example: "a1b2c3..." })
  @IsString()
  hash: string

  @ApiProperty({ enum: ["client", "seller"], example: "client" })
  @IsString()
  @IsEnum({ client: "client", seller: "seller" })
  role: "client" | "seller"
}


