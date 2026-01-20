import { ApiProperty } from "@nestjs/swagger"
import { IsUUID } from "class-validator"

export class CreateOrderItemPropertyDto {
  @ApiProperty({
    example: "uuid",
    description: "Property value ID (e.g., Color: Red)",
  })
  @IsUUID()
  valueId: string
}
