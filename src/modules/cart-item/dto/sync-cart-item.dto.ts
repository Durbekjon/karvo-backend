// dto/sync-cart.dto.ts
import {
  IsArray,
  IsUUID,
  IsInt,
  Min,
  ValidateNested,
  IsBoolean,
  IsDateString,
  IsOptional,
} from "class-validator"
import { Type } from "class-transformer"
import { ApiProperty } from "@nestjs/swagger"

export class SyncCartItemDto {
  @ApiProperty()
  @IsUUID()
  productId: string

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID("4", { each: true })
  propertyValueIds?: string[]

  @ApiProperty()
  @IsInt()
  @Min(1)
  quantity: number

  // @ApiProperty()
  // @IsDateString()
  // lastModified: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  deleted?: boolean
}

export class SyncCartDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SyncCartItemDto)
  items: SyncCartItemDto[]
}
