import { Type } from "class-transformer"
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from "class-validator"
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

import { LogActionDto } from "./log-action.dto"

export class CreateCustomUserLogDto {
  @ApiProperty({ description: "Order ID that log belongs to" })
  @IsString()
  @IsNotEmpty()
  orderId: string

  @ApiPropertyOptional({ description: "Custom log category", example: "operator_comment" })
  @IsOptional()
  @IsString()
  category?: string

  @ApiPropertyOptional({ type: LogActionDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LogActionDto)
  action?: LogActionDto

  @ApiProperty({ description: "Message/comment written by operator/admin" })
  @IsString()
  @IsNotEmpty()
  message: string
}

export class UpdateCustomUserLogDto {
  @ApiProperty({ description: "Updated message" })
  @IsString()
    @IsNotEmpty()
  message: string
}


