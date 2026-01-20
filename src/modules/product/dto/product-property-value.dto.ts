import { ApiProperty } from "@nestjs/swagger"
import { IsOptional, IsUUID } from "class-validator"

export class ProductPropertyValueDto {
  @ApiProperty({
    example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    description: "Property ID",
    required: false,
  })
  @IsOptional()
  @IsUUID()
  propertyId?: string

  @ApiProperty({
    example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    description: "Property Value ID",
    required: false,
  })
  @IsOptional()
  @IsUUID()
  valueId?: string
}
