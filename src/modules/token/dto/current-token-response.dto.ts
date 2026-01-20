import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

export class CurrentTokenResponseDto {
  @ApiProperty({
    description: "Current active token",
    example: "1234567890:ABCdefGHIjklMNOpqrsTUVwxyz",
  })
  token: string

  @ApiPropertyOptional({
    description: "Token description",
    example: "Production bot token",
  })
  description?: string

  @ApiProperty({
    description: "Token ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  tokenId: string
}
