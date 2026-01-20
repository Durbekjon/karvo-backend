import { ApiProperty } from "@nestjs/swagger"

export class CategoryTranslationResponseDto {
  @ApiProperty({ example: "uz", description: "Til kodi" })
  lang: string

  @ApiProperty({ example: "Elektronika", description: "Kategoriya nomi" })
  name: string
}

export class SubcategoryTranslationResponseDto {
  @ApiProperty({ example: "uz", description: "Til kodi" })
  lang: string

  @ApiProperty({ example: "Telefonlar", description: "Subkategoriya nomi" })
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
}

export class SubcategorySingleLangResponseDto {
  @ApiProperty({
    example: "uuid-subcategory-id",
    description: "Subkategoriya ID",
  })
  id: string

  @ApiProperty({ example: "Telefonlar", description: "Subkategoriya nomi" })
  name: string
}

export class CategoryResponseDto {
  @ApiProperty({ example: "uuid-category-id", description: "Kategoriya ID" })
  id: string

  @ApiProperty({
    example: "https://example.com/icon.png",
    description: "Kategoriya ikonka URL",
  })
  iconUrl: string

  @ApiProperty({
    type: [CategoryTranslationResponseDto],
    description: "Kategoriya tarjimalari (3 tilda format)",
  })
  translations: CategoryTranslationResponseDto[]

  @ApiProperty({
    type: [SubcategoryResponseDto],
    description: "Subkategoriyalar (3 tilda format)",
    required: false,
  })
  subcategories?: SubcategoryResponseDto[]
}

export class CategorySingleLangResponseDto {
  @ApiProperty({ example: "uuid-category-id", description: "Kategoriya ID" })
  id: string

  @ApiProperty({
    example: "https://example.com/icon.png",
    description: "Kategoriya ikonka URL",
  })
  iconUrl: string

  @ApiProperty({ example: "Elektronika", description: "Kategoriya nomi" })
  name: string

  @ApiProperty({
    type: [SubcategorySingleLangResponseDto],
    description: "Subkategoriyalar (bitta tilda format)",
    required: false,
  })
  subcategories?: SubcategorySingleLangResponseDto[]
}

export class CategoryListResponseDto {
  @ApiProperty({ example: true })
  success: boolean

  @ApiProperty({
    type: [CategoryResponseDto],
    description: "Kategoriyalar ro'yxati (3 tilda format)",
  })
  data: CategoryResponseDto[]

  @ApiProperty({ example: 25, description: "Jami kategoriyalar soni" })
  total: number

  @ApiProperty({ example: 1, description: "Joriy sahifa" })
  page: number

  @ApiProperty({ example: 10, description: "Sahifadagi elementlar soni" })
  limit: number

  @ApiProperty({ example: 3, description: "Oxirgi sahifa" })
  lastPage: number
}

export class CategorySingleLangListResponseDto {
  @ApiProperty({ example: true })
  success: boolean

  @ApiProperty({
    type: [CategorySingleLangResponseDto],
    description: "Kategoriyalar ro'yxati (bitta tilda format)",
  })
  data: CategorySingleLangResponseDto[]

  @ApiProperty({ example: 25, description: "Jami kategoriyalar soni" })
  total: number

  @ApiProperty({ example: 1, description: "Joriy sahifa" })
  page: number

  @ApiProperty({ example: 10, description: "Sahifadagi elementlar soni" })
  limit: number

  @ApiProperty({ example: 3, description: "Oxirgi sahifa" })
  lastPage: number
}
