import { ApiProperty } from "@nestjs/swagger"
import { IsInt, IsOptional, IsString, Length, Max, Min } from "class-validator"
import { Type } from "class-transformer"

export class OrdersByTelegramQueryDto {
  @ApiProperty({ description: "Seller telegram user id", example: "123456789" })
  @IsString()
  @Length(1, 50)
  telegramId: string

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1

  @ApiProperty({ required: false, default: 7 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 7
}

export class OrderByTelegramParamDto {
  @ApiProperty()
  @IsString()
  id: string
}

export class OrderByTelegramQueryDto {
  @ApiProperty({ description: "Seller telegram user id", example: "123456789" })
  @IsString()
  @Length(1, 50)
  telegramId: string
}
