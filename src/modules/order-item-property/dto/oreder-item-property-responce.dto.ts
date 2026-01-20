import { ApiProperty } from "@nestjs/swagger"

export class OrderItemPropertyResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string

  @ApiProperty({ example: "Red" })
  value: string // you may map from PropertyValue.name or similar
}
