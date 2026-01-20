import { ApiProperty } from "@nestjs/swagger"
import { IsBoolean, IsOptional, IsString } from "class-validator"
import { Transform } from "class-transformer"
import { PaginationDto } from "./pagination.dto"

export class AdminClientsListDto extends PaginationDto {
  @ApiProperty({
    example: "John",
    description: "Search by client name, phone, or telegram username",
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string

  @ApiProperty({
    example: true,
    description:
      "Filter by active status. If not provided, returns all clients regardless of status",
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value, obj, key }) => {
    const source = obj?.[key] ?? value
    if (source === undefined || source === null || source === "")
      return undefined
    if (typeof source === "boolean") return source
    const v = String(source).toLowerCase().trim()
    if (v === "true") return true
    if (v === "false") return false
    return undefined
  })
  isActive?: boolean
}

export class AdminClientItemDto {
  @ApiProperty({ example: "uuid", description: "Client ID" })
  id: string

  @ApiProperty({
    description: "Linked user info",
    example: { id: "uuid", isActive: true },
  })
  user: { id: string; isActive: boolean }

  @ApiProperty({ example: "John Doe", description: "Client full name" })
  name: string

  @ApiProperty({
    example: "+998 99 123 45 67",
    description: "Client phone number",
  })
  phone: string

  @ApiProperty({
    example: "@username",
    description: "Client telegram username",
    nullable: true,
  })
  telegramUsername: string | null

  @ApiProperty({
    example: 1050000,
    description: "Total purchases amount in number",
  })
  totalPurchases: number

  @ApiProperty({ example: 5, description: "Total number of orders" })
  totalOrders: number

  @ApiProperty({
    example: "2024-01-15T10:30:00Z",
    description: "Client registration date",
  })
  createdAt: Date
}

export class AdminClientsListResponseDto {
  @ApiProperty({ type: [AdminClientItemDto], description: "List of clients" })
  clients: AdminClientItemDto[]

  @ApiProperty({ example: 1, description: "Current page" })
  page: number

  @ApiProperty({ example: 10, description: "Items per page" })
  limit: number

  @ApiProperty({ example: 25, description: "Total clients count" })
  total: number

  @ApiProperty({ example: 3, description: "Total pages" })
  totalPages: number

  @ApiProperty({ example: true, description: "Has next page" })
  hasNext: boolean

  @ApiProperty({ example: false, description: "Has previous page" })
  hasPrev: boolean
}
