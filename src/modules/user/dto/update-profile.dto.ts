import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsOptional, IsString, Length } from "class-validator"

export class UpdateProfileDto {
  @ApiPropertyOptional({ description: "Full name" })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  name?: string

  @ApiPropertyOptional({ description: "Phone number" })
  @IsOptional()
  @IsString()
  phone?: string

  @ApiPropertyOptional({ description: "Telegram ID" })
  @IsOptional()
  @IsString()
  @Length(0, 50)
  telegramId?: string
}