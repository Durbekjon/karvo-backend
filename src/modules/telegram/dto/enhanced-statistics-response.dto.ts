import { ApiProperty } from "@nestjs/swagger"

export class EnhancedStatisticsResponseDto {
  @ApiProperty({
    description: "Statistics period",
    example: "monthly",
  })
  period: string

  @ApiProperty({
    description: "Total referral link visits (clickCount)",
    example: 3274,
  })
  visits: number

  @ApiProperty({
    description: "Count of orders with NEW status",
    example: 1,
  })
  newOrders: number

  @ApiProperty({
    description: "Count of orders with DELIVERED status",
    example: 86,
  })
  delivered: number

  @ApiProperty({
    description: "Count of orders with DELIVERING status",
    example: 15,
  })
  delivering: number
  @ApiProperty({
    description: "Count of orders with READY_FOR_DELIVERY status",
    example: 15,
  })
  readyForDelivery: number

  @ApiProperty({
    description: "Count of orders with REJECTED status",
    example: 69,
  })
  cancelled: number

  @ApiProperty({
    description: "Total amount of all orders in the period",
    example: 2516000,
  })
  totalAmount: number

  @ApiProperty({
    description: "Count of orders with HOLD status",
    example: 1,
  })
  hold: number

  @ApiProperty({
    description: "Count of orders with ARCHIVED status",
    example: 1,
  })
  archived: number

  @ApiProperty({
    description: "Count of orders with CALLBACK status",
    example: 1,
  })
  callback: number
  @ApiProperty({
    description: "Count of orders with RETURNED status",
    example: 1,
  })
  returned: number
}
