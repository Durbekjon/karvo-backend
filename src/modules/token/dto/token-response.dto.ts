import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

export class TokenResponseDto {
  @ApiProperty({
    description: "Token unique identifier",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string

  @ApiProperty({
    description: "Telegram bot token",
    example: "1234567890:ABCdefGHIjklMNOpqrsTUVwxyz",
  })
  token: string

  @ApiProperty({
    description: "Whether this token is active",
    example: true,
  })
  isActive: boolean

  @ApiPropertyOptional({
    description: "Description for the token",
    example: "Production bot token",
  })
  description?: string

  @ApiProperty({
    description: "Token creation timestamp",
    example: "2024-01-15T10:30:00.000Z",
  })
  createdAt: Date

  @ApiProperty({
    description: "Token last update timestamp",
    example: "2024-01-15T10:30:00.000Z",
  })
  updatedAt: Date
}
