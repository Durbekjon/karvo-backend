import { ApiProperty } from "@nestjs/swagger"
import { IsOptional, IsPositive, Min, Max } from "class-validator"
import { Type } from "class-transformer"

export class PaginationDto {
  @ApiProperty({
    example: 1,
    description: "Sahifa raqami (1 dan boshlanadi)",
    minimum: 1,
    default: 1,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsPositive()
  @Min(1)
  page?: number = 1

  @ApiProperty({
    example: 10,
    description: "Har bir sahifadagi elementlar soni",
    minimum: 1,
    maximum: 100,
    default: 10,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsPositive()
  @Min(1)
  @Max(100)
  limit?: number = 10
}

export class PaginatedResponseDto<T> {
  @ApiProperty({ description: "Ma'lumotlar ro'yxati" })
  data: T[]

  @ApiProperty({ example: 1, description: "Joriy sahifa" })
  page: number

  @ApiProperty({
    example: 10,
    description: "Har bir sahifadagi elementlar soni",
  })
  limit: number

  @ApiProperty({ example: 25, description: "Jami elementlar soni" })
  total: number

  @ApiProperty({ example: 3, description: "Jami sahifalar soni" })
  totalPages: number

  @ApiProperty({ example: true, description: "Keyingi sahifa mavjudmi" })
  hasNext: boolean

  @ApiProperty({ example: false, description: "Oldingi sahifa mavjudmi" })
  hasPrev: boolean
}
