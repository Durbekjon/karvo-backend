import { ApiProperty } from "@nestjs/swagger"

export class SellerDetailsDto {
  @ApiProperty({ example: "uuid", description: "Seller ID" })
  id: string

  @ApiProperty({ example: "John Doe", description: "Seller full name" })
  name: string

  @ApiProperty({
    example: "@username",
    description: "Seller telegram username",
    nullable: true,
  })
  telegramUsername: string | null

  @ApiProperty({
    example: "+998 99 123 45 67",
    description: "Seller phone number",
  })
  phone: string

  @ApiProperty({ example: 500000, description: "Current balance" })
  balance: number

  @ApiProperty({
    example: 1000000,
    description: "Total amount of completed withdraw requests",
  })
  payed: number

  @ApiProperty({
    example: 250000,
    description: "Total amount of pending withdraw requests",
  })
  pending: number

  @ApiProperty({
    example: 150,
    description: "Total amount of coins",
  })
  coins: number
}
