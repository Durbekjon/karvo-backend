import { ApiProperty } from "@nestjs/swagger";
import { IsInt, Min } from "class-validator";

export class UpdateOrderQuantityDto {
  @ApiProperty({
    example: 2,
    description: "Quantity of the order",
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  quantity:number
}
