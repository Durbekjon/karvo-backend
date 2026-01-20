import { ApiProperty, ApiExtraModels } from "@nestjs/swagger"
import { IsOptional, IsString, IsNumber, IsEnum } from "class-validator"
import { Transform } from "class-transformer"

export class StreamStatsItemDto {
  @ApiProperty({
    example: "iPhone 15 Pro",
    description: "Stream name (Oqim) - Referral link title or product name",
  })
  stream: string

  @ApiProperty({
    example: 1500000,
    description: "Profit amount (Foyda)",
  })
  profit: number

  @ApiProperty({
    example: 1250,
    description: "Visit count (Tashrif)",
  })
  visits: number

  @ApiProperty({
    example: 45,
    description: "New orders count (Yangi)",
  })
  newOrders: number

  @ApiProperty({
    example: 38,
    description: "Accepted orders count (Qabul qilindi)",
  })
  acceptedOrders: number

  @ApiProperty({
    example: 25,
    description: "Orders being delivered (Yetkazil-moqda)",
  })
  deliveringOrders: number

  @ApiProperty({
    example: 30,
    description: "Delivered orders count (Yetqazib berildi)",
  })
  deliveredOrders: number

  @ApiProperty({
    example: 3,
    description: "Returned orders count (Qaytib keldi)",
  })
  returnedOrders: number

  @ApiProperty({
    example: 5,
    description: "Orders on hold (HOLD)",
  })
  holdOrders: number

  @ApiProperty({
    example: 2,
    description: "Archived orders count (Arxivlandi)",
  })
  archivedOrders: number
}

@ApiExtraModels()
export class StreamStatsResponseDto {
  @ApiProperty({
    type: [StreamStatsItemDto],
    description: "Array of stream statistics",
  })
  data: StreamStatsItemDto[]

  @ApiProperty({
    example: 274,
    description: "Total number of pages",
  })
  pages: number

  @ApiProperty({
    example: 1,
    description: "Current page number",
  })
  page: number

  @ApiProperty({
    example: 10,
    description: "Number of items per page",
  })
  limit: number

  @ApiProperty({
    example: 2734,
    description: "Total number of items",
  })
  total: number
}

export class StreamStatsQueryDto {
  @ApiProperty({
    example: 1,
    description: "Page number",
    required: false,
    default: 1,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  page?: number = 1

  @ApiProperty({
    example: 10,
    description: "Items per page",
    required: false,
    default: 10,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  limit?: number = 10

  @ApiProperty({
    example: "iPhone",
    description:
      "Search term for stream name (referral link title, product name, or code)",
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string

  @ApiProperty({
    example: "DESC",
    description: "Sort order (ASC or DESC)",
    required: false,
    default: "DESC",
  })
  @IsOptional()
  @IsEnum(["ASC", "DESC"])
  order?: "ASC" | "DESC" = "DESC"
}
