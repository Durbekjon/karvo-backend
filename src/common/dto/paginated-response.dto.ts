import { ApiProperty } from "@nestjs/swagger"
import { Lang } from "src/types/Lang"

export class PaginatedResponseDto<T = any> {
  @ApiProperty({
    description: "Ma'lumotlar ro'yxati",
    example: [],
  })
  data: T[]

  @ApiProperty({
    description: "Jami elementlar soni",
    example: 100,
  })
  total: number

  @ApiProperty({
    description: "Joriy sahifa raqami",
    example: 1,
  })
  page: number

  @ApiProperty({
    description: "Har sahifadagi elementlar soni",
    example: 10,
  })
  limit: number

  @ApiProperty({
    description: "Jami sahifalar soni",
    example: 10,
  })
  totalPages: number

  @ApiProperty({
    description: "Keyingi sahifa bormi",
    example: true,
  })
  hasNext: boolean

  @ApiProperty({
    description: "Oldingi sahifa bormi",
    example: false,
  })
  hasPrev: boolean

  @ApiProperty({
    description: "Muvaffaqiyat xabari",
    example: "success",
  })
  message: string

  @ApiProperty({
    description: "Til",
    enum: Lang,
    example: Lang.uz,
  })
  lang: Lang

  @ApiProperty({
    description: "Vaqt belgisi",
    example: "2025-08-29T12:00:00.000Z",
  })
  timestamp: string

  constructor(
    data: T[],
    total: number,
    page: number,
    limit: number,
    lang: Lang,
    message: string = "success"
  ) {
    this.data = data
    this.total = total
    this.page = page
    this.limit = limit
    this.totalPages = Math.ceil(total / limit)
    this.hasNext = page < this.totalPages
    this.hasPrev = page > 1
    this.message = message
    this.lang = lang
    this.timestamp = new Date().toISOString()
  }
}
