import { ApiProperty } from "@nestjs/swagger"
import { IsOptional } from "class-validator"

export class CreateProductPropertyValueDto {
  @ApiProperty({
    description: "ID of the Property",
    example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    required: false,
  })
  @IsOptional()
  propertyId?: string

  @ApiProperty({
    description: "ID of the selected PropertyValue",
    example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    required: false,
  })
  @IsOptional()
  valueId?: string
}
