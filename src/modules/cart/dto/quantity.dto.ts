import { ApiProperty } from "@nestjs/swagger"
import { IsInt, Min } from "class-validator"

export class QuantityDto {
  @ApiProperty({
    description: "Quantity of the product to remove",
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  quantity: number
}
