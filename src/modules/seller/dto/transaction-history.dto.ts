import { ApiProperty } from "@nestjs/swagger"
import { IsOptional, IsEnum, IsString } from "class-validator"
import { PaginationDto } from "src/modules/client/dto/pagination.dto"
import { TransactionCategory } from "@/modules/transaction/entities/transaction.entity"
import { WithdrawStatus } from "@/modules/transaction/entities/withdraw-request.entity"

export class TransactionHistoryQueryDto extends PaginationDto {
  @ApiProperty({
    example: "kirim",
    description:
      "Filter by transaction type: kirim (income), chiqim (expense), or all",
    required: false,
    enum: ["kirim", "chiqim", "all"],
  })
  @IsOptional()
  @IsString()
  type?: "kirim" | "chiqim" | "all"
}

export enum TransactionType {
  INCOME = "kirim",
  EXPENSE = "chiqim",
}

export enum TransactionStatus {
  CONFIRMED = "tasdiqlangan",
  PENDING = "kutilmoqda",
  REJECTED = "rad_etilgan",
}

export class TransactionHistoryItemDto {
  @ApiProperty({ example: "uuid", description: "Transaction ID" })
  id: string

  @ApiProperty({ example: 1000000, description: "Transaction amount" })
  amount: number

  @ApiProperty({
    example: "tasdiqlangan",
    description: "Transaction status",
    enum: TransactionStatus,
  })
  status: TransactionStatus

  @ApiProperty({
    example: "kirim",
    description: "Transaction type (income or expense)",
    enum: TransactionType,
  })
  type: TransactionType

  @ApiProperty({
    example: "25.09.2025",
    description: "Transaction date in DD.MM.YYYY format",
  })
  date: string

  @ApiProperty({
    example: "2025-09-25T10:30:00Z",
    description: "Full transaction date",
  })
  createdAt: Date

  @ApiProperty({
    example: "1234567890123456",
    description: "Card number",
  })
  cardNumber: string
}

export class TransactionHistoryResponseDto {
  @ApiProperty({
    type: [TransactionHistoryItemDto],
    description: "List of transactions",
  })
  transactions: TransactionHistoryItemDto[]

  @ApiProperty({ example: 1, description: "Current page" })
  page: number

  @ApiProperty({ example: 10, description: "Items per page" })
  limit: number

  @ApiProperty({ example: 25, description: "Total transactions count" })
  total: number

  @ApiProperty({ example: 3, description: "Total pages" })
  totalPages: number

  @ApiProperty({ example: true, description: "Has next page" })
  hasNext: boolean

  @ApiProperty({ example: false, description: "Has previous page" })
  hasPrev: boolean
}
