import { ApiProperty } from "@nestjs/swagger"
import { IsOptional, IsString, MaxLength } from "class-validator"

export class ProductTranslationDto {
  @ApiProperty({
    example: "uz",
    description: "Til kodi (uz, ru, en)",
    enum: ["uz", "ru", "en"],
    required: false,
  })
  @IsOptional()
  @IsString()
  lang?: string

  @ApiProperty({
    example: "MacBook Pro 16 inch",
    description: "Mahsulot nomi",
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string

  @ApiProperty({
    example: "Eng yangi MacBook Pro 16 dyuymli model",
    description: "Mahsulot tavsifi",
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string
}
