import { ApiProperty } from "@nestjs/swagger"
import { PropertyInputType } from "../entities/property.entity"

export class PropertyTranslationResponseDto {
  @ApiProperty({ example: "uz", description: "Til kodi" })
  lang: string

  @ApiProperty({ example: "Rang", description: "Property nomi" })
  name: string
}

export class SubcategoryInPropertyTranslationResponseDto {
  @ApiProperty({ example: "uz", description: "Til kodi" })
  lang: string

  @ApiProperty({ example: "Telefonlar", description: "Subkategoriya nomi" })
  name: string
}

export class SubcategoryInPropertyResponseDto {
  @ApiProperty({
    example: "uuid-subcategory-id",
    description: "Subkategoriya ID",
  })
  id: string

  @ApiProperty({
    type: [SubcategoryInPropertyTranslationResponseDto],
    description: "Subkategoriya tarjimalari (3 tilda format)",
  })
  translations: SubcategoryInPropertyTranslationResponseDto[]
}

export class SubcategoryInPropertySingleLangResponseDto {
  @ApiProperty({
    example: "uuid-subcategory-id",
    description: "Subkategoriya ID",
  })
  id: string

  @ApiProperty({ example: "Telefonlar", description: "Subkategoriya nomi" })
  name: string
}

export class PropertyResponseDto {
  @ApiProperty({ example: "uuid-property-id", description: "Property ID" })
  id: string

  @ApiProperty({ enum: PropertyInputType, description: "Property input turi" })
  inputType: PropertyInputType

  @ApiProperty({
    type: [PropertyTranslationResponseDto],
    description: "Property tarjimalari (3 tilda format)",
  })
  translations: PropertyTranslationResponseDto[]

  @ApiProperty({
    type: SubcategoryInPropertyResponseDto,
    description: "Subkategoriya ma'lumotlari (3 tilda format)",
    required: false,
  })
  subcategory?: SubcategoryInPropertyResponseDto
}

export class PropertySingleLangResponseDto {
  @ApiProperty({ example: "uuid-property-id", description: "Property ID" })
  id: string

  @ApiProperty({ enum: PropertyInputType, description: "Property input turi" })
  inputType: PropertyInputType

  @ApiProperty({ example: "Rang", description: "Property nomi" })
  name: string

  @ApiProperty({
    type: SubcategoryInPropertySingleLangResponseDto,
    description: "Subkategoriya ma'lumotlari (bitta tilda format)",
    required: false,
  })
  subcategory?: SubcategoryInPropertySingleLangResponseDto
}

export class PropertyListResponseDto {
  @ApiProperty({ example: true })
  success: boolean

  @ApiProperty({
    type: [PropertyResponseDto],
    description: "Property'lar ro'yxati (3 tilda format)",
  })
  data: PropertyResponseDto[]
}

export class PropertySingleLangListResponseDto {
  @ApiProperty({ example: true })
  success: boolean

  @ApiProperty({
    type: [PropertySingleLangResponseDto],
    description: "Property'lar ro'yxati (bitta tilda format)",
  })
  data: PropertySingleLangResponseDto[]
}
