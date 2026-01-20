import { ApiProperty } from "@nestjs/swagger"
import {
  IsInt,
  Min,
  IsUUID,
  IsOptional,
  IsArray,
  ArrayUnique,
} from "class-validator"

export class AddLineDto {
  @ApiProperty({ example: "a6a5f6e3-9d7b-4f7f-8f8e-3c2b8f0a6a6a" })
  @IsUUID()
  productId: string

  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  qty: number

  @ApiProperty({
    required: false,
    type: [String],
    description: "ProductPropertyValue ID lar ro‘yxati (variantlar)",
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID("4", { each: true })
  propValueIds?: string[]

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  referralLinkId?: string
}
