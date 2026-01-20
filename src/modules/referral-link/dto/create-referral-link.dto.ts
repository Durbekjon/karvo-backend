import { ApiProperty } from "@nestjs/swagger"
import {
  IsNotEmpty,
  IsNumber,
  ValidateNested,
  IsString,
  IsOptional,
} from "class-validator"
import { Type } from "class-transformer"
import { ObjectWithId } from "src/types/IdInterface"

export class CreateReferralLinkDto {
  @ApiProperty({
    type: () => ObjectWithId,
    description: "Product object with ID",
    example: { id: "uuid-product-id" },
  })
  @ValidateNested()
  @Type(() => ObjectWithId)
  product: ObjectWithId

  @ApiProperty({
    example: "Special Discount Link",
    description: "Referral link title",
  })
  @IsNotEmpty()
  title: string

  @ApiProperty({
    example: 5000,
    description: "Discount amount applied via this referral link",
  })
  @IsNumber()
  discountApplied: number

  @ApiProperty({
    example: "https://karvo.uz/oqim/379053",
    description: "The referral link URL (auto-generated if not provided)",
    required: false,
  })
  @IsString()
  @IsOptional()
  link?: string

  @ApiProperty({
    example: "379053",
    description:
      "Unique referral code for this link (auto-generated if not provided)",
    required: false,
  })
  @IsString()
  @IsOptional()
  code?: string

  // @ApiProperty({
  //   example: 150.0,
  //   description: "Total earned amount by manager from this link",
  // })
  // earnedAmount: number

  // @ApiProperty({
  //   example: 100.0,
  //   description: "Amount already paid to the manager",
  // })
  // paidAmount: number

  // @ApiProperty({
  //   example: "2024-01-01T00:00:00Z",
  //   description: "When the referral link was created",
  // })
  // createdAt: Date
}
