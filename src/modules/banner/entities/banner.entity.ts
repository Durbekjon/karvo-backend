// src/banner/entities/banner.entity.ts
import { ApiProperty } from "@nestjs/swagger"
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm"
import { ImageContainer } from "src/common/services/image-deletion.service"
import { DirectImageMixin } from "src/common/mixins/image.mixin"

@Entity({ name: "banners" })
@Index("IDX_BANNERS_ACTIVE_CREATED", ["isActive", "createdAt"])
@Index("IDX_BANNERS_SORT_ORDER", ["sortOrder"])
export class Banner implements ImageContainer {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Banner ID",
  })
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({
    example: "https://example.com/product/123",
    description: "Banner bosilganda yo'naltiriladigan URL manzil",
    required: false,
  })
  @Column({ type: "text", nullable: true })
  url?: string | null

  @ApiProperty({
    example: "https://ik.imagekit.io/karvo/banner-desktop.jpg",
    description: "Desktop uchun banner rasmi URL",
    required: false,
  })
  @Column({ type: "text", nullable: true })
  desktopImageUrl?: string | null

  @ApiProperty({
    example: "https://ik.imagekit.io/karvo/banner-tablet.jpg",
    description: "Tablet uchun banner rasmi URL",
    required: false,
  })
  @Column({ type: "text", nullable: true })
  tabletImageUrl?: string | null

  @ApiProperty({
    example: "https://ik.imagekit.io/karvo/banner-mobile.jpg",
    description: "Mobile uchun banner rasmi URL",
    required: false,
  })
  @Column({ type: "text", nullable: true })
  mobileImageUrl?: string | null

  @ApiProperty({
    example: 1,
    description: "Ko'rsatilish tartibi (kichik raqam yuqorida)",
  })
  @Column({ type: "int", default: 0 })
  sortOrder: number

  @ApiProperty({ example: true, description: "Faol holat" })
  @Column({ type: "boolean", default: true })
  isActive: boolean

  @ApiProperty({
    example: "2025-09-01T10:00:00.000Z",
    description: "Yaratilgan vaqt",
  })
  @CreateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date

  @ApiProperty({
    example: "2025-09-01T10:00:00.000Z",
    description: "Yangilangan vaqt",
  })
  @UpdateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date

  /**
   * Extract image URLs from banner entity
   * Implements ImageContainer interface for automatic image deletion
   */
  getImageUrls(): string[] {
    return DirectImageMixin.getImageUrls(this)
  }
}
