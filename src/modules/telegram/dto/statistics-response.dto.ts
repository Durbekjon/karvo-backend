import { ApiProperty } from "@nestjs/swagger"

export class StatisticsResponseDto {
  @ApiProperty({
    description: "Statistics period",
    example: "daily",
  })
  period: string
  visits: number
  newOrders: number
  delivered: number
  delivering: number
  cancelled: number
  totalAmount: number

  @ApiProperty({
    description: "Period start date",
    example: "2023-10-25T00:00:00.000Z",
  })
  periodStart: string

  @ApiProperty({
    description: "Period end date",
    example: "2023-10-25T23:59:59.999Z",
  })
  periodEnd: string
}
