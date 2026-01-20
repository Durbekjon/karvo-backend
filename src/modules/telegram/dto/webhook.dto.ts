import { IsObject, IsOptional, IsString, IsNumber } from "class-validator"
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

export class TelegramUserDto {
  @ApiProperty({ description: "User ID" })
  @IsNumber()
  id: number

  @ApiProperty({ description: "User first name" })
  @IsString()
  first_name: string

  @ApiPropertyOptional({ description: "User last name" })
  @IsOptional()
  @IsString()
  last_name?: string

  @ApiPropertyOptional({ description: "Username" })
  @IsOptional()
  @IsString()
  username?: string
}

export class TelegramChatDto {
  @ApiProperty({ description: "Chat ID" })
  @IsNumber()
  id: number

  @ApiProperty({ description: "Chat type" })
  @IsString()
  type: string

  @ApiPropertyOptional({ description: "Chat title" })
  @IsOptional()
  @IsString()
  title?: string

  @ApiPropertyOptional({ description: "Chat username" })
  @IsOptional()
  @IsString()
  username?: string
}

export class TelegramMessageDto {
  @ApiProperty({ description: "Message ID" })
  @IsNumber()
  message_id: number

  @ApiProperty({ description: "Message sender" })
  @IsObject()
  from: TelegramUserDto

  @ApiProperty({ description: "Chat information" })
  @IsObject()
  chat: TelegramChatDto

  @ApiProperty({ description: "Message date" })
  @IsNumber()
  date: number

  @ApiProperty({ description: "Message text" })
  @IsString()
  text: string
}

export class TelegramUpdateDto {
  @ApiProperty({ description: "Update ID" })
  @IsNumber()
  update_id: number

  @ApiPropertyOptional({ description: "Message data" })
  @IsOptional()
  @IsObject()
  message?: TelegramMessageDto
}

export class WebhookDto {
  @ApiProperty({ description: "Telegram webhook update" })
  @IsObject()
  update: TelegramUpdateDto
}
