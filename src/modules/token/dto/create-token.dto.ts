import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  Length,
} from "class-validator"
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

export class CreateTokenDto {
  @ApiProperty({
    description: "Telegram bot token",
    example: "1234567890:ABCdefGHIjklMNOpqrsTUVwxyz",
    minLength: 10,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @Length(10, 100)
  token: string

  @ApiPropertyOptional({
    description: "Description for the token",
    example: "Production bot token",
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @Length(0, 255)
  description?: string

  @ApiPropertyOptional({
    description: "Whether this token should be active",
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}
