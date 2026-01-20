import { ApiOperation, ApiProperty } from "@nestjs/swagger"
import { IsNumber, IsOptional } from "class-validator"

export class UpdateSettingsDto {
  @ApiProperty({ description: "amount of fee", required: false })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  amount?: number

  @ApiProperty({ description: "delivery price", required: false })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  deliveryPrice?: number
}