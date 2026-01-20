import { ApiProperty } from "@nestjs/swagger"
import { IsNumber, IsString, Length, Matches, Max, Min } from "class-validator"

export class CreateWithdrawDto {
  @ApiProperty({
    example: "8600123456789012",
    description: "16-raqamli karta raqami",
  })
  @IsString()
  @Length(16, 16)
  @Matches(/^\d{16}$/)
  cardNumber: string

  @ApiProperty({
    example: 588000,
    description: "So'mda summa (<= 999,999,999), minimum 10,000 so'm",
    minimum: 10000,
  })
  @IsNumber()
  @Min(10000, { message: "Summa 10,000 so'm dan kam bo'lmasligi kerak" })
  @Max(999999999, { message: "Summa 999,999,999 dan oshmasligi kerak" })
  amount: number
}
