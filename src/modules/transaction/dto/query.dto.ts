import { ApiProperty } from "@nestjs/swagger"
import { Transform } from "class-transformer"
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator"
import { WithdrawStatus } from "../entities/withdraw-request.entity"

export class ListQueryDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  page: number = 1

  @ApiProperty({ required: false, default: 10 })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(100)
  limit: number = 10

  @ApiProperty({ required: false, enum: ["ASC", "DESC"], default: "DESC" })
  @IsOptional()
  @IsString()
  order: "ASC" | "DESC" = "DESC"
}

export class WithdrawListQueryDto extends ListQueryDto {
  @ApiProperty({ required: false, enum: WithdrawStatus })
  @IsOptional()
  @IsEnum(WithdrawStatus)
  status?: WithdrawStatus
}
