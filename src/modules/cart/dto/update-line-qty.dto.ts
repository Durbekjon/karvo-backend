import { ApiProperty } from "@nestjs/swagger"
import { IsInt, Min } from "class-validator"

export class UpdateLineQtyDto {
  @ApiProperty({
    example: 2,
    minimum: 0,
    description: "0 bo‘lsa liniya o‘chiriladi",
  })
  @IsInt()
  @Min(0)
  qty: number
}
