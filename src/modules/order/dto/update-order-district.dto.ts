import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsNumber } from "class-validator"

export class UpdateOrderDistrictDto {
  @ApiProperty({
    example: 1,
    description: "Region ID",
  })
  @IsNumber()
  regionId: number

  @ApiProperty({
    example: 1,
    description: "District ID",
  })
  @IsNumber()
  districtId: number
}