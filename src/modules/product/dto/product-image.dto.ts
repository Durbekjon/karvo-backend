import { ApiProperty } from "@nestjs/swagger"
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsNumber,
  Min,
} from "class-validator"

export class ProductImageDto {
  @ApiProperty({
    example: "https://example.com/images/product1.jpg",
    description: "Rasm URL manzili",
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  url?: string

  @ApiProperty({
    example: "MacBook Pro front view",
    description: "Rasm tavsifi (SEO uchun)",
    required: false,
  })
  @IsOptional()
  @IsString()
  altText?: string

  @ApiProperty({
    example: 0,
    description: "Rasmlar tartibi (0 - birinchi)",
    required: false,
    default: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sortOrder?: number
}
