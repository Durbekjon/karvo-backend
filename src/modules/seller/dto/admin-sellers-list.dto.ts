import { ApiProperty } from "@nestjs/swagger"
import { IsBoolean, IsOptional, IsString } from "class-validator"
import { Transform } from "class-transformer"
import { PaginationDto } from "src/modules/client/dto/pagination.dto"

export class AdminSellersListDto extends PaginationDto {
  @ApiProperty({
    example: "John",
    description:
      "Search by seller name, phone, telegram username, or store name",
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string

  @ApiProperty({ description: "Is Active" })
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

export class AdminSellerItemDto {
  @ApiProperty({ example: "uuid", description: "Seller ID" })
  id: string

  @ApiProperty({ example: "John Doe", description: "Seller full name" })
  name: string

  @ApiProperty({
    example: "+998 99 123 45 67",
    description: "Seller phone number",
  })
  phone: string

  @ApiProperty({
    example: "@username",
    description: "Seller telegram username",
    nullable: true,
  })
  telegramUsername: string | null

  @ApiProperty({
    example: true,
    description: "Whether seller is connected with Telegram",
  })
  isConnectedWithTelegram: boolean

  @ApiProperty({
    example: "My Store",
    description: "Store name",
    nullable: true,
  })
  storeName: string | null

  @ApiProperty({ example: 1050000, description: "Total sales amount" })
  totalSales: number

  @ApiProperty({ example: 500000, description: "Current balance" })
  balance: number

  @ApiProperty({ example: 7, description: "Total referral coins" })
  coins: number

  @ApiProperty({ example: 15, description: "Total number of sales" })
  totalSalesCount: number

  @ApiProperty({
    example: "2024-01-15T10:30:00Z",
    description: "Seller registration date",
  })
  createdAt: Date
}

export class AdminSellersListResponseDto {
  @ApiProperty({ type: [AdminSellerItemDto], description: "List of sellers" })
  sellers: AdminSellerItemDto[]

  @ApiProperty({ example: 1, description: "Current page" })
  page: number

  @ApiProperty({ example: 10, description: "Items per page" })
  limit: number

  @ApiProperty({ example: 25, description: "Total sellers count" })
  total: number

  @ApiProperty({ example: 3, description: "Total pages" })
  totalPages: number

  @ApiProperty({ example: true, description: "Has next page" })
  hasNext: boolean

  @ApiProperty({ example: false, description: "Has previous page" })
  hasPrev: boolean
}
