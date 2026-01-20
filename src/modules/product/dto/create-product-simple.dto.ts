import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsOptional } from "class-validator"

export class CreateProductTranslationSimpleDto {
  @ApiProperty({ example: "uz", required: false })
  @IsOptional()
  lang?: string

  @ApiProperty({ example: "Mahsulot nomi", required: false })
  @IsOptional()
  title?: string

  @ApiProperty({ example: "Mahsulot tavsifi", required: false })
  @IsOptional()
  description?: string
}

export class CreateProductImageSimpleDto {
  @ApiProperty({ example: "https://example.com/image.jpg", required: false })
  @IsOptional()
  url?: string

  @ApiProperty({ example: "Image description", required: false })
  @IsOptional()
  altText?: string

  @ApiProperty({ example: 0, required: false })
  @IsOptional()
  sortOrder?: number
}

export class CreateProductPropertyValueSimpleDto {
  @ApiProperty({ example: "property-uuid", required: false })
  @IsOptional()
  propertyId?: string

  @ApiProperty({ example: "value-uuid", required: false })
  @IsOptional()
  valueId?: string
}

export class CreateProductSimpleDto {
  @ApiProperty({
    type: [CreateProductTranslationSimpleDto],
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
  @Type(() => CreateProductTranslationSimpleDto)
  translations?: CreateProductTranslationSimpleDto[]

  @ApiProperty({
    example: "452d2daa-d180-41e7-a273-9ee5ae89e014",
    required: false,
    description: "Subcategory ID (ixtiyoriy)",
  })
  @IsOptional()
  subcategoryId?: string

  @ApiProperty({
    example: 49.99,
    required: false,
    description: "Product price (ixtiyoriy, default: 0)",
  })
  @IsOptional()
  price?: number

  @ApiProperty({
    example: 100,
    required: false,
    description: "Product quantity (ixtiyoriy, default: 0)",
  })
  @IsOptional()
  quantity?: number

  @ApiProperty({
    example: 39.99,
    required: false,
    description: "Discount price (ixtiyoriy)",
  })
  @IsOptional()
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
    type: [CreateProductPropertyValueSimpleDto],
    required: false,
    example: [],
    description: "Product properties (ixtiyoriy)",
  })
  @IsOptional()
  @Type(() => CreateProductPropertyValueSimpleDto)
  propertyValues?: CreateProductPropertyValueSimpleDto[]

  @ApiProperty({
    example: 5.0,
    required: false,
    description: "Commission amount (ixtiyoriy, default: 0)",
  })
  @IsOptional()
  commissionAmount?: number

  @ApiProperty({
    example: 2.0,
    required: false,
    description: "Max discount from commission (ixtiyoriy, default: 0)",
  })
  @IsOptional()
  maxDiscountFromCommission?: number

  @ApiProperty({
    type: [CreateProductImageSimpleDto],
    required: false,
    description: "Array of product images (ixtiyoriy)",
  })
  @IsOptional()
  @Type(() => CreateProductImageSimpleDto)
  images?: CreateProductImageSimpleDto[]

  @ApiProperty({
    example: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    description: "YouTube video URL (ixtiyoriy)",
    required: false,
  })
  @IsOptional()
  youtubeVideoUrl?: string
}
