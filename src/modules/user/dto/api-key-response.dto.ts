//@modules/user/dto/api-key-response.dto.ts
import { ApiProperty } from "@nestjs/swagger"

export class ApiKeyResponseDto {
  @ApiProperty({
    description: "User API key",
    example: "api_1234567890abcdef",
  })
  apiKey: string

  @ApiProperty({
    description: "User role",
    example: "SELLER",
  })
  role: string

  @ApiProperty({
    description: "User ID",
    example: "uuid-string",
  })
  userId: string
}
