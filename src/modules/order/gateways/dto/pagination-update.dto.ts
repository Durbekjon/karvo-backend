import { ApiProperty } from "@nestjs/swagger"
import { IsInt, IsOptional, IsString, Min, Max, IsIn } from "class-validator"
import { Type } from "class-transformer"

export class PaginationUpdateDto {
  @ApiProperty({
    required: false,
    minimum: 1,
    description: "Page number for pagination",
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number

  @ApiProperty({
    required: false,
    minimum: -1,
    maximum: 10000,
    description:
      "Number of items per page. Use -1 for unlimited access (admin only)",
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(-1)
  @Max(10000)
  limit?: number

  @ApiProperty({
    required: false,
    description: "Order status to filter by",
  })
  @IsOptional()
  @IsString()
  status?: string

  @ApiProperty({
    required: false,
    description: "Search term for filtering orders",
  })
  @IsOptional()
  @IsString()
  search?: string

  @ApiProperty({
    required: false,
    description: "Filter orders created after this ISO date",
    example: "2025-01-01T00:00:00.000Z",
  })
  @IsOptional()
  @IsString()
  startDate?: string

  @ApiProperty({
    required: false,
    description: "Filter orders created before this ISO date",
    example: "2025-01-31T23:59:59.999Z",
  })
  @IsOptional()
  @IsString()
  endDate?: string

  @ApiProperty({
    required: false,
    enum: ["orderNumber", "id"],
    description: "Field to search in",
  })
  @IsOptional()
  @IsString()
  @IsIn(["orderNumber", "id"])
  searchField?: "orderNumber" | "id"

  @ApiProperty({
    required: false,
    description: "Region ID to filter by",
  })
  @IsOptional()
  @IsInt()
  regionId?: number
}

export class PaginationStateDto {
  @ApiProperty({ description: "Current page number" })
  page: number

  @ApiProperty({ description: "Number of items per page" })
  limit: number

  @ApiProperty({ required: false, description: "Current status filter" })
  status?: string

  @ApiProperty({ required: false, description: "Current search term" })
  search?: string

  @ApiProperty({ required: false, description: "Current start date filter" })
  startDate?: string

  @ApiProperty({ required: false, description: "Current end date filter" })
  endDate?: string

  @ApiProperty({ required: false, description: "Current search field" })
  searchField?: "orderNumber" | "id"

  @ApiProperty({ description: "Last updated timestamp" })
  lastUpdated: Date
}

export class PaginationUpdatedResponseDto {
  @ApiProperty({ description: "Success message" })
  message: string

  @ApiProperty({
    type: PaginationStateDto,
    description: "Current pagination state",
  })
  pagination: PaginationStateDto
}


