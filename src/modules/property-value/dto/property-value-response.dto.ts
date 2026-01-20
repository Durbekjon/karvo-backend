import { ApiProperty } from "@nestjs/swagger"
import { PropertyInputType } from "src/modules/property/entities/property.entity"

export class PropertyValueTranslationResponseDto {
  @ApiProperty({ example: "uz", description: "Til kodi" })
  lang: string

  @ApiProperty({ example: "Qizil", description: "Property value qiymati" })
  value: string
}

export class PropertyInValueTranslationResponseDto {
  @ApiProperty({ example: "uz", description: "Til kodi" })
  lang: string

  @ApiProperty({ example: "Rang", description: "Property nomi" })
  name: string
}

export class PropertyInValueResponseDto {
  @ApiProperty({ example: "uuid-property-id", description: "Property ID" })
  id: string

  @ApiProperty({ enum: PropertyInputType, description: "Property input turi" })
  inputType: PropertyInputType

  @ApiProperty({
    type: [PropertyInValueTranslationResponseDto],
    description: "Property tarjimalari (3 tilda format)",
  })
  translations: PropertyInValueTranslationResponseDto[]
}

export class PropertyInValueSingleLangResponseDto {
  @ApiProperty({ example: "uuid-property-id", description: "Property ID" })
  id: string

  @ApiProperty({ enum: PropertyInputType, description: "Property input turi" })
  inputType: PropertyInputType

  @ApiProperty({ example: "Rang", description: "Property nomi" })
  name: string
}

export class PropertyValueResponseDto {
  @ApiProperty({
    example: "uuid-property-value-id",
    description: "Property Value ID",
  })
  id: string

  @ApiProperty({
    type: [PropertyValueTranslationResponseDto],
    description: "Property value tarjimalari (3 tilda format)",
  })
  translations: PropertyValueTranslationResponseDto[]

  @ApiProperty({
    type: PropertyInValueResponseDto,
    description: "Property ma'lumotlari (3 tilda format)",
    required: false,
  })
  property?: PropertyInValueResponseDto
}

export class PropertyValueSingleLangResponseDto {
  @ApiProperty({
    example: "uuid-property-value-id",
    description: "Property Value ID",
  })
  id: string

  @ApiProperty({ example: "Qizil", description: "Property value qiymati" })
  value: string

  @ApiProperty({
    type: PropertyInValueSingleLangResponseDto,
    description: "Property ma'lumotlari (bitta tilda format)",
    required: false,
  })
  property?: PropertyInValueSingleLangResponseDto
}

export class PropertyValueListResponseDto {
  @ApiProperty({ example: true })
  success: boolean

  @ApiProperty({
    type: [PropertyValueResponseDto],
    description: "Property value'lar ro'yxati (3 tilda format)",
  })
  data: PropertyValueResponseDto[]
}

export class PropertyValueSingleLangListResponseDto {
  @ApiProperty({ example: true })
  success: boolean

  @ApiProperty({
    type: [PropertyValueSingleLangResponseDto],
    description: "Property value'lar ro'yxati (bitta tilda format)",
  })
  data: PropertyValueSingleLangResponseDto[]
}
