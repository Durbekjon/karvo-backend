import { Type } from "class-transformer"
import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator"
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"

import { LogActionDto } from "./log-action.dto"

class BaseOrderLogDto {
  @ApiProperty({ description: "Order ID being logged", example: "a7b5f6ad-1234-4567-89ab-12cdef456789" })
  @IsString()
  @IsNotEmpty()
  orderId: string

}

export class CreateSystemLogDto extends BaseOrderLogDto {
  @ApiProperty({ description: "Log category identifier", example: "status_update" })
  @IsString()
  @IsNotEmpty()
  category: string

  @ApiPropertyOptional({ type: LogActionDto, description: "Multilingual short action text" })
  @IsOptional()
  @ValidateNested()
  @Type(() => LogActionDto)
  action?: LogActionDto

  @ApiPropertyOptional({ description: "Human-readable message" })
  @IsOptional()
  @IsString()
  message?: string

  @ApiPropertyOptional({ description: "Structured diff payload" })
  @IsOptional()
  @IsObject()
  diff?: Record<string, any>

  @ApiPropertyOptional({ description: "User ID responsible for the log" })
  @IsOptional()
  @IsString()
  byUserId?: string
}

export class CreateUserLogDto extends BaseOrderLogDto {
  @ApiPropertyOptional({ description: "Optional user log category", example: "user_note" })
  @IsOptional()
  @IsString()
  category?: string

  @ApiPropertyOptional({ type: LogActionDto })
  @ValidateNested()
  @Type(() => LogActionDto)
  @IsOptional()
  action?: LogActionDto

  @ApiProperty({ description: "User comment or message" })
  @IsString()
  @IsNotEmpty()
  message: string

  @ApiProperty({ description: "Author user ID" })
  @IsString()
  @IsNotEmpty()
  byUserId: string

  @ApiPropertyOptional({ description: "Structured diff payload" })
  @IsOptional()
  @IsObject()
  diff?: Record<string, any>
}


