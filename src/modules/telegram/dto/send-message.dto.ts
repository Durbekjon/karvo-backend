import { IsString, IsNotEmpty, IsOptional } from "class-validator"
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

export class SendMessageDto {
  @ApiProperty({
    description: "Chat ID to send message to",
    example: "123456789",
  })
  @IsString()
  @IsNotEmpty()
  chatId: string

  @ApiProperty({
    description: "Message text to send",
    example: "Hello from Telegram bot!",
  })
  @IsString()
  @IsNotEmpty()
  text: string

  @ApiPropertyOptional({
    description: "Parse mode for the message",
    enum: ["HTML", "Markdown", "MarkdownV2"],
    default: "HTML",
  })
  @IsOptional()
  @IsString()
  parseMode?: string
}
