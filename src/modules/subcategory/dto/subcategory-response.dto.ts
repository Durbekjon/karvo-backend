import { ApiProperty } from "@nestjs/swagger"

export class SubcategoryTranslationResponseDto {
  @ApiProperty({ example: "uz", description: "Til kodi" })
  lang: string

  @ApiProperty({ example: "Telefonlar", description: "Subkategoriya nomi" })
  name: string
}

export class CategoryInSubcategoryTranslationResponseDto {
  @ApiProperty({ example: "uz", description: "Til kodi" })
  lang: string

  @ApiProperty({ example: "Elektronika", description: "Kategoriya nomi" })
  name: string
}

export class CategoryInSubcategoryResponseDto {
  @ApiProperty({ example: "uuid-category-id", description: "Kategoriya ID" })
  id: string

  @ApiProperty({
    example: "https://example.com/icon.png",
    description: "Kategoriya ikonka URL",
  })
  iconUrl: string

  @ApiProperty({
    type: [CategoryInSubcategoryTranslationResponseDto],
    description: "Kategoriya tarjimalari (3 tilda format)",
  })
  translations: CategoryInSubcategoryTranslationResponseDto[]
}

export class CategoryInSubcategorySingleLangResponseDto {
  @ApiProperty({ example: "uuid-category-id", description: "Kategoriya ID" })
  id: string

  @ApiProperty({
    example: "https://example.com/icon.png",
    description: "Kategoriya ikonka URL",
  })
  iconUrl: string

  @ApiProperty({ example: "Elektronika", description: "Kategoriya nomi" })
  name: string
}

export class SubcategoryResponseDto {
  @ApiProperty({
    example: "uuid-subcategory-id",
    description: "Subkategoriya ID",
  })
  id: string

  @ApiProperty({
    type: [SubcategoryTranslationResponseDto],
    description: "Subkategoriya tarjimalari (3 tilda format)",
  })
  translations: SubcategoryTranslationResponseDto[]

  @ApiProperty({
    type: CategoryInSubcategoryResponseDto,
    description: "Kategoriya ma'lumotlari (3 tilda format)",
    required: false,
  })
  category?: CategoryInSubcategoryResponseDto
}

export class SubcategorySingleLangResponseDto {
  @ApiProperty({
    example: "uuid-subcategory-id",
    description: "Subkategoriya ID",
  })
  id: string

  @ApiProperty({ example: "Telefonlar", description: "Subkategoriya nomi" })
  name: string

  @ApiProperty({
    type: CategoryInSubcategorySingleLangResponseDto,
    description: "Kategoriya ma'lumotlari (bitta tilda format)",
    required: false,
  })
  category?: CategoryInSubcategorySingleLangResponseDto
}

export class SubcategoryListResponseDto {
  @ApiProperty({ example: true })
  success: boolean

  @ApiProperty({
    type: [SubcategoryResponseDto],
    description: "Subkategoriyalar ro'yxati (3 tilda format)",
  })
  data: SubcategoryResponseDto[]
}

export class SubcategorySingleLangListResponseDto {
  @ApiProperty({ example: true })
  success: boolean

  @ApiProperty({
    type: [SubcategorySingleLangResponseDto],
    description: "Subkategoriyalar ro'yxati (bitta tilda format)",
  })
  data: SubcategorySingleLangResponseDto[]
}
