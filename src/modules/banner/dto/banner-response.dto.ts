// src/banner/dto/banner-response.dto.ts
import { ApiProperty, ApiExtraModels } from "@nestjs/swagger"
import { Banner } from "../entities/banner.entity"

export class BannerResponseDto {
  @ApiProperty() id: string
  @ApiProperty({ required: false, nullable: true }) url?: string | null
  @ApiProperty({ required: false, nullable: true }) desktopImageUrl?:
    | string
    | null
  @ApiProperty({ required: false, nullable: true }) tabletImageUrl?:
    | string
    | null
  @ApiProperty({ required: false, nullable: true }) mobileImageUrl?:
    | string
    | null
  @ApiProperty() sortOrder: number
  @ApiProperty() isActive: boolean
  @ApiProperty() createdAt: Date
  @ApiProperty() updatedAt: Date

  static fromEntity(e: Banner): BannerResponseDto {
    const d = new BannerResponseDto()
    d.id = e.id
    d.url = e.url ?? null
    d.desktopImageUrl = e.desktopImageUrl ?? null
    d.tabletImageUrl = e.tabletImageUrl ?? null
    d.mobileImageUrl = e.mobileImageUrl ?? null
    d.sortOrder = e.sortOrder
    d.isActive = e.isActive
    d.createdAt = e.createdAt
    d.updatedAt = e.updatedAt
    return d
  }
}

@ApiExtraModels()
export class BannerListResponseDto {
  @ApiProperty({ type: [BannerResponseDto] }) data: BannerResponseDto[]
  @ApiProperty() total: number
  @ApiProperty() page: number
  @ApiProperty() limit: number
  @ApiProperty() totalPages: number
}
