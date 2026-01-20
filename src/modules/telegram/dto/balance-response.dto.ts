import { ApiProperty } from "@nestjs/swagger"

export class BalanceResponseDto {
  @ApiProperty({
    description: "Current seller balance",
    example: 3239000,
  })
  balance: number
}
