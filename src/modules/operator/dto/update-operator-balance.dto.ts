import { ApiProperty } from '@nestjs/swagger'
import { IsNumber } from 'class-validator'

export class UpdateOperatorBalanceDto {
  @ApiProperty({ example: 15000, description: 'New operator balance amount' })
  @IsNumber()
  amount: number
}


