import { ApiProperty } from "@nestjs/swagger"

export class PaymentHistoryItemDto {
  @ApiProperty({
    description: "Payment ID",
    example: "uuid-string",
  })
  id: string

  @ApiProperty({
    description: "Payment amount",
    example: 200000,
  })
  amount: number

  @ApiProperty({
    description: "Payment date in ISO format",
    example: "2023-10-25T10:30:00.000Z",
  })
  date: string

  @ApiProperty({
    description: "Payment status",
    example: "paid",
    enum: ["paid", "pending", "failed"],
  })
  status: string
}

export class PaymentHistoryResponseDto {
  @ApiProperty({
    description: "List of payment history items",
    type: [PaymentHistoryItemDto],
  })
  payments: PaymentHistoryItemDto[]

  @ApiProperty({
    description: "Total number of payments",
    example: 15,
  })
  total: number
}
