import { ApiProperty } from "@nestjs/swagger"

export class NewsTranslationResponseDto {
  @ApiProperty({ example: "uz", description: "Til kodi" })
  lang: string

  @ApiProperty({ example: "Yangi yangilik", description: "Yangilik sarlavhasi" })
  title: string

  @ApiProperty({ example: "Yangilik tavsifi...", description: "Yangilik tavsifi" })
  description: string
}

export class NewsResponseDto {
  @ApiProperty({ example: "123e4567-e89b-12d3-a456-426614174000", description: "Yangilik ID" })
  id: string

  @ApiProperty({ example: "https://example.com/image.jpg", description: "Rasm URL" })
  imageUrl: string

  @ApiProperty({ example: "PUBLISHED", description: "Yangilik holati" })
  status: string

  @ApiProperty({ example: "2024-01-01T00:00:00.000Z", description: "Nashr qilingan vaqt" })
  publishedAt: Date

  @ApiProperty({ example: "2024-01-01T00:00:00.000Z", description: "Yaratilgan vaqt" })
  createdAt: Date

  @ApiProperty({ example: "2024-01-01T00:00:00.000Z", description: "Yangilangan vaqt" })
  updatedAt: Date

  // For single language response
  @ApiProperty({ example: "Yangi yangilik", description: "Yangilik sarlavhasi (bitta tilda)", required: false })
  title?: string

  @ApiProperty({ example: "Yangilik tavsifi...", description: "Yangilik tavsifi (bitta tilda)", required: false })
  description?: string

  // For multi-language response
  @ApiProperty({ type: [NewsTranslationResponseDto], description: "Tarjimalar (3 tilda)", required: false })
  translations?: NewsTranslationResponseDto[]
}
