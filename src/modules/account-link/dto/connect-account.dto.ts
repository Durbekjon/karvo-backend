import { ApiProperty } from "@nestjs/swagger"
import { IsOptional, IsString, Length, MaxLength } from "class-validator"

export class ConnectAccountDto {
  @ApiProperty({ description: "Seller API key provided to the bot" })
  @IsString()
  @Length(10, 255)
  apiKey: string

  @ApiProperty({ description: "Telegram user ID of the bot user" })
  @IsString()
  @Length(1, 50)
  telegramId: string

  @ApiProperty({ required: false, description: "Telegram bot username" })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  botUsername?: string

  @ApiProperty({ required: false, description: "Arbitrary metadata from bot" })
  @IsOptional()
  metadata?: any
}
