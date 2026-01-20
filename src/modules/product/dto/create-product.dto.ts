import { ApiProperty, PartialType } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
  ValidateNested,
  IsUUID,
} from "class-validator"

import { CreateProductImageDto } from "src/modules/product-image/dto/create-product-image.dto"
import { CreateProductPropertyValueDto } from "src/modules/product-property-value/dto/create-product-property-value.dto"
import { CreateProductTranslationDto } from "src/modules/product-translation/dto/create-product-translation.dto"

export class BaseProductDto {
  @ApiProperty({
    type: [CreateProductTranslationDto],
    required: false,
    example: [
      { lang: "uz", title: "Mahsulot nomi", description: "Mahsulot tavsifi" },
      {
        lang: "ru",
        title: "Название продукта",
        description: "Описание продукта",
      },
      { lang: "en", title: "Product name", description: "Product description" },
    ],
    description:
      "Tarjimalar (ixtiyoriy). Agar berilmasa, barcha tillar uchun default yaratiladi.",
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductTranslationDto)
  translations?: CreateProductTranslationDto[]
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    required: false,
    description: "Subcategory ID",
  })
  @IsOptional()
  @IsUUID("4")
  subcategoryId?: string

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    required: false,
    description: "Category ID",
  })
  @IsOptional()
  @IsUUID("4")
  categoryId?: string

  @ApiProperty({
    example: 49.99,
    required: true,
    description: "Product price",
  })
  @IsNumber()
  price: number

  @ApiProperty({
    example: 100,
    required: true,
    description: "Product quantity",
  })
  @IsInt()
  @Min(0)
  quantity: number

  @ApiProperty({
    example: 39.99,
    required: false,
    description: "Discount price (optional, must be less than price)",
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPrice?: number

  @ApiProperty({
    example: false,
    required: false,
    description: "Is this a new product?",
  })
  @IsOptional()
  isNew?: boolean

  @ApiProperty({
    example: false,
    required: false,
    description: "Is this a popular product?",
  })
  @IsOptional()
  isPopular?: boolean

  @ApiProperty({
    example: false,
    required: false,
    description: "Is this a featured product?",
  })
  @IsOptional()
  isFeatured?: boolean

  @ApiProperty({
    example: false,
    required: false,
    description: "Is this product archived?",
  })
  @IsOptional()
  isArchived?: boolean

  @ApiProperty({
    type: [CreateProductPropertyValueDto],
    required: false,
    example: [],
    description: "Product properties (ixtiyoriy)",
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductPropertyValueDto)
  propertyValues?: CreateProductPropertyValueDto[]

  @ApiProperty({
    example: 5.0,
    required: false,
    description:
      "Fixed commission amount manager receives per sale (optional, default: 0)",
  })
  @IsOptional()
  @IsNumber()
  commissionAmount?: number

  @ApiProperty({
    example: 2.0,
    required: false,
    description:
      "Max discount manager can give from their commission (optional, default: 0)",
  })
  @IsOptional()
  @IsNumber()
  maxDiscountFromCommission?: number

  @ApiProperty({
    type: [CreateProductImageDto],
    required: false,
    description: "Array of product images (ixtiyoriy)",
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductImageDto)
  images?: CreateProductImageDto[]

  @ApiProperty({
    example: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    description: "YouTube video URL for product advertisement",
    required: false,
  })
  @IsOptional()
  @IsString()
  @Matches(/^(https?:\/\/)?(www\.)?(youtube\.com\/.+|youtu\.be\/.+)$/)
  youtubeVideoUrl?: string

  @ApiProperty({
    example: "Summer Sale 2024",
    description: "Product promotion",
    required: false,
  })
  @IsOptional()
  @IsString()
  promotion?: string

  @ApiProperty({
    example: ["550e8400-e29b-41d4-a716-446655440000"],
    required: false,
    description: "List of seller IDs attached to this product",
  })
  @IsOptional()
  @IsArray()
  @IsUUID("4", { each: true })
  sellerIds?: string[]
}

export class CreateProductDto extends BaseProductDto {}

export class UpdateProductDto extends PartialType(CreateProductDto) {}
