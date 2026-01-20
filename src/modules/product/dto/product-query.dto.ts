import { ApiProperty } from "@nestjs/swagger"
import {
  IsOptional,
  IsString,
  IsBoolean,
  IsUUID,
  IsNumber,
  Min,
  Max,
} from "class-validator"
import { Transform } from "class-transformer"

export class ProductQueryDto {
  @ApiProperty({
    example: "MacBook",
    description: "Qidiruv so'zi",
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string

  @ApiProperty({
    example: "b6455683-5180-4ac5-aba2-a68b10b2cf09",
    description: "Category ID bo'yicha filter",
    required: false,
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string

  @ApiProperty({
    example: "24312c65-61c6-4de3-a94a-7244dac8822d",
    description: "Subcategory ID bo'yicha filter",
    required: false,
  })
  @IsOptional()
  @IsUUID()
  subcategoryId?: string

  @ApiProperty({
    example: true,
    description: "Faqat yangi mahsulotlar",
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === "true")
  @IsBoolean()
  isNew?: boolean

  @ApiProperty({
    example: true,
    description: "Faqat mashhur mahsulotlar",
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === "true")
  @IsBoolean()
  isPopular?: boolean

  @ApiProperty({
    example: true,
    description: "Faqat tavsiya etiladigan mahsulotlar",
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === "true")
  @IsBoolean()
  isFeatured?: boolean

  @ApiProperty({
    example: 1,
    description: "Sahifa raqami",
    required: false,
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  page?: number = 1

  @ApiProperty({
    example: 10,
    description: "Sahifadagi elementlar soni",
    required: false,
    default: 10,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10

  @ApiProperty({
    example: "uz",
    description: "Til kodi (uz, ru, en)",
    required: false,
    default: "uz",
    enum: ["uz", "ru", "en"],
  })
  @IsOptional()
  @IsString()
  lang?: string = "uz"
}
