import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsArray, ValidateNested, IsInt, Min } from "class-validator"

export function PaginationDtoFactory<T>(ItemClass: new () => T) {
  // Create unique class name based on ItemClass name to avoid Swagger duplicate DTO warnings
  const className = `Paginated${ItemClass.name}Dto`

  class PaginatedDto {
    @ApiProperty({ type: [ItemClass] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ItemClass)
    data: T[]

    @ApiProperty()
    @IsInt()
    @Min(0)
    total: number

    @ApiProperty()
    @IsInt()
    @Min(1)
    page: number

    @ApiProperty()
    @IsInt()
    @Min(1)
    limit: number

    @ApiProperty()
    @IsInt()
    @Min(1)
    lastPage: number
  }

  // Rename the class to avoid duplicate DTO warnings in Swagger
  Object.defineProperty(PaginatedDto, "name", { value: className })

  return PaginatedDto
}
