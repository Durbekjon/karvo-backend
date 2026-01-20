import { ApiPropertyOptional } from "@nestjs/swagger"
import {
  IsBooleanString,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
} from "class-validator"
import { Lang } from "src/types/Lang"

export class SellerStatsStatusesQueryDto {
  @ApiPropertyOptional({ description: "ISO date start" })
  @IsOptional()
  @IsDateString()
  from?: string

  @ApiPropertyOptional({ description: "ISO date end" })
  @IsOptional()
  @IsDateString()
  to?: string

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @IsBooleanString()
  includeZeroes?: string

  @ApiPropertyOptional({
    description: "Language code",
    enum: Lang,
    example: "uz",
  })
  @IsOptional()
  @IsEnum(Lang)
  lang?: Lang
}

export class SellerStatsRegionsQueryDto {
  @ApiPropertyOptional({ description: "ISO date start" })
  @IsOptional()
  @IsDateString()
  from?: string

  @ApiPropertyOptional({ description: "ISO date end" })
  @IsOptional()
  @IsDateString()
  to?: string

  @ApiPropertyOptional({ enum: ["asc", "desc" as const] })
  @IsOptional()
  @IsEnum(["asc", "desc"] as any)
  sort?: "asc" | "desc"

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @IsInt()
  @IsPositive()
  limit?: number

  @ApiPropertyOptional({
    description: "Language code",
    enum: Lang,
    example: "uz",
  })
  @IsOptional()
  @IsEnum(Lang)
  lang?: Lang
}


